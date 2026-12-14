import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { SESSION_COOKIE } from './../src/modules/auth/session';

const GOOD_BRIEF = [
  '给本地咖啡店路过的访客',
  '展示今日特调与简短菜单',
  '点击按钮预约到店时间',
].join('\n');

describe('v1 API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    // Same Nest process also runs BullMQ consumer (Redis required).
    process.env.ATOMS_ROLE = 'worker';
    process.env.DEEPSEEK_API_KEY = '';
    process.env.GEMINI_API_KEY = '';
    process.env.REDIS_URL =
      process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    app.use(cookieParser(process.env.COOKIE_SECRET ?? 'dev-change-me'));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function signIn(email: string) {
    const start = await request(app.getHttpServer())
      .post('/v1/auth/magic-link')
      .send({ email })
      .expect(201);

    expect(start.body.ok).toBe(true);
    expect(typeof start.body.stubUrl).toBe('string');
    const token = new URL(start.body.stubUrl as string).searchParams.get(
      'token',
    );
    expect(token).toBeTruthy();

    const agent = request.agent(app.getHttpServer());
    const consumed = await agent
      .post('/v1/auth/magic-link/consume')
      .send({ token })
      .expect(201);

    expect(consumed.body.me.email).toBe(email);
    expect(consumed.headers['set-cookie']?.join(';')).toContain(SESSION_COOKIE);
    return agent;
  }

  async function waitUntil(
    fn: () => Promise<boolean>,
    opts: { timeoutMs?: number; intervalMs?: number } = {},
  ) {
    const timeoutMs = opts.timeoutMs ?? 60_000;
    const intervalMs = opts.intervalMs ?? 400;
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await fn()) return;
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    throw new Error('waitUntil timeout');
  }

  it('GET /v1/healthz', async () => {
    await request(app.getHttpServer()).get('/v1/healthz').expect(200);
  });

  it('rejects unauthenticated /me', async () => {
    const res = await request(app.getHttpServer()).get('/v1/me').expect(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it(
    'magic-link → me → project → studio → generate → worker → publish → hosting',
    async () => {
    const email = `e2e-${Date.now()}@example.com`;
    const agent = await signIn(email);

    const me = await agent.get('/v1/me').expect(200);
    expect(me.body.email).toBe(email);
    expect(me.body.userId).toBeTruthy();

    const empty = await agent
      .get('/v1/workspaces/current/projects')
      .expect(200);
    expect(Array.isArray(empty.body.items)).toBe(true);

    const created = await agent
      .post('/v1/workspaces/current/projects')
      .send({ brief: GOOD_BRIEF })
      .expect(201);
    const projectId = created.body.projectId as string;
    expect(projectId).toBeTruthy();

    const list = await agent.get('/v1/workspaces/current/projects').expect(200);
    expect(list.body.items.some((p: { id: string }) => p.id === projectId)).toBe(
      true,
    );

    const studio = await agent.get(`/v1/projects/${projectId}/studio`).expect(200);
    expect(studio.body.membership.role).toBe('owner');
    expect(studio.body.preview.status).toBe('none');
    expect(studio.body.capabilities.canPublish).toBe(true);

    const clarify = await agent
      .post(`/v1/projects/${projectId}/generate`)
      .send({ brief: '太短', clientRequestId: `clarify-${Date.now()}` })
      .expect(400);
    expect(clarify.body.error.code).toBe('CLARIFY_REQUIRED');

    const noPreviewIterate = await agent
      .post(`/v1/projects/${projectId}/iterate`)
      .send({ message: '改一下配色', clientRequestId: `iter-early-${Date.now()}` })
      .expect(409);
    expect(noPreviewIterate.body.error.code).toBe('NO_PREVIEW');

    const clientRequestId = `gen-${Date.now()}`;
    const accepted = await agent
      .post(`/v1/projects/${projectId}/generate`)
      .send({ brief: GOOD_BRIEF, clientRequestId })
      .expect(201);
    expect(accepted.body.taskId).toBeTruthy();
    const taskId = accepted.body.taskId as string;

    const replay = await agent
      .post(`/v1/projects/${projectId}/generate`)
      .send({ brief: GOOD_BRIEF, clientRequestId })
      .expect(201);
    expect(replay.body.taskId).toBe(taskId);

    // Stub builds can finish before the next GET; accept running or already idle.
    const busy = await agent.get(`/v1/projects/${projectId}/tasks/current`).expect(200);
    expect(['running', 'idle', 'stopping']).toContain(busy.body.task.status);

    await waitUntil(async () => {
      const studio = await agent.get(`/v1/projects/${projectId}/studio`);
      return studio.body.preview?.status === 'ready';
    });

    const afterBuild = await agent
      .get(`/v1/projects/${projectId}/studio`)
      .expect(200);
    expect(afterBuild.body.preview.status).toBe('ready');
    expect(afterBuild.body.preview.revisionId).toBeTruthy();
    expect(afterBuild.body.preview.previewUrl).toContain('/v1/hosting/preview/');

    const messages = await agent
      .get(`/v1/projects/${projectId}/messages`)
      .expect(200);
    expect(messages.body.items.length).toBeGreaterThanOrEqual(2);

    const previewHtml = await request(app.getHttpServer())
      .get(`/v1/hosting/preview/${afterBuild.body.preview.revisionId}?path=index.html`)
      .expect(200);
    expect(String(previewHtml.text)).toMatch(/html/i);

    const noPreviewPublishBlocked = afterBuild.body.preview.revisionId;
    expect(noPreviewPublishBlocked).toBeTruthy();

    const published = await agent
      .post(`/v1/projects/${projectId}/publish`)
      .send({ intent: 'publish', idempotencyKey: `pub-${Date.now()}` })
      .expect(201);
    expect(published.body.jobId).toBeTruthy();

    await waitUntil(async () => {
      const job = await agent.get(
        `/v1/projects/${projectId}/publish-jobs/${published.body.jobId}`,
      );
      return job.body.status === 'succeeded' || job.body.status === 'failed';
    });

    const job = await agent
      .get(`/v1/projects/${projectId}/publish-jobs/${published.body.jobId}`)
      .expect(200);
    expect(job.body.status).toBe('succeeded');
    expect(job.body.live.status).toBe('public');
    expect(job.body.live.publicUrl).toBeTruthy();

    const liveStudio = await agent
      .get(`/v1/projects/${projectId}/studio`)
      .expect(200);
    expect(liveStudio.body.live.status).toBe('public');
    expect(liveStudio.body.live.publicUrl).toContain('/v1/hosting/live/');

    const slug = liveStudio.body.live.publicUrl.match(
      /\/hosting\/live\/([^/?]+)/,
    )?.[1];
    expect(slug).toBeTruthy();

    const liveHtml = await request(app.getHttpServer())
      .get(`/v1/hosting/live/${slug}?path=index.html`)
      .expect(200);
    expect(String(liveHtml.text)).toMatch(/html/i);
  },
    90_000,
  );
});

