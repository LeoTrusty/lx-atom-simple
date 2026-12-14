import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  mkdir,
  writeFile,
  rm,
  readdir,
  readFile,
  rename,
  access,
} from 'node:fs/promises';
import * as path from 'node:path';
import * as os from 'node:os';
import {
  commitPreviewRevision,
  createImplementer,
  IMPLEMENTER_EXCLUDED_TOOLS,
} from '@atoms/agent';
import { newId, type ModelProvider } from '@atoms/shared';
import { PrismaService } from '../../infra/db/prisma.service';
import { BlobService } from '../../infra/blob/blob.service';
import { TaskEventBus } from '../../infra/events/task-event.bus';
import type { Env } from '../../config/env';

assertTools();

function assertTools() {
  const need = ['execute', 'task', 'delete'];
  for (const t of need) {
    if (!(IMPLEMENTER_EXCLUDED_TOOLS as readonly string[]).includes(t)) {
      throw new Error(`Agent misconfigured: missing excluded tool ${t}`);
    }
  }
}

@Injectable()
export class BuildRunnerService {
  private readonly log = new Logger(BuildRunnerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly blob: BlobService,
    private readonly bus: TaskEventBus,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async runBuildJob(payload: {
    taskId: string;
    projectId: string;
    kind: string;
  }): Promise<void> {
    const { taskId, projectId } = payload;
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task || task.status === 'stopping') {
      await this.failTask(taskId, 'stopped');
      return;
    }

    const taskRoot = path.join(os.tmpdir(), 'atoms-tasks', taskId);
    await mkdir(taskRoot, { recursive: true });

    this.bus.publish(taskId, {
      kind: 'text-delta',
      text: '开始构建预览…\n',
    });

    try {
      const project = await this.prisma.project.findUnique({
        where: { id: projectId },
      });
      if (payload.kind === 'iterate' && project?.previewRevisionId) {
        const rev = await this.prisma.revision.findUnique({
          where: { id: project.previewRevisionId },
        });
        if (rev?.blobPrefix) {
          const n = await this.seedTaskRootFromBlob(taskRoot, rev.blobPrefix);
          this.bus.publish(taskId, {
            kind: 'tool',
            name: 'seed_preview',
            detail: `restored ${n} files from preview`,
          });
        }
      }

      const provider = this.config.get('MODEL_PROVIDER', {
        infer: true,
      }) as ModelProvider;
      // Prefer process.env so e2e can force stub with empty keys (ConfigService
      // may still surface values from .env merge).
      const deepseekApiKey = (process.env.DEEPSEEK_API_KEY ?? '').trim();
      const geminiApiKey = (process.env.GEMINI_API_KEY ?? '').trim();
      const hasKey =
        provider === 'deepseek' ? Boolean(deepseekApiKey) : Boolean(geminiApiKey);

      if (!hasKey) {
        this.log.warn('No model API key — writing stub site (≥2 html)');
        await this.writeStubSite(taskRoot, task.briefOrMessage ?? '');
        this.bus.publish(taskId, {
          kind: 'tool',
          name: 'write_file',
          detail: 'stub index.html + about/index.html',
        });
      } else {
        const briefOrMessage =
          payload.kind === 'iterate'
            ? [
                'The current preview site is already in the workspace root (index.html etc.).',
                'Apply ONLY this change; keep ≥2 HTML pages; write files with virtual paths like /index.html (not OS absolute paths).',
                '',
                task.briefOrMessage ?? '',
              ].join('\n')
            : (task.briefOrMessage ?? '');
        const result = await createImplementer({
          taskId,
          projectId,
          taskRoot,
          briefOrMessage,
          designSkillId: project?.designSkillId,
          provider,
          keys: { deepseekApiKey, geminiApiKey },
          onEvent: (ev) => {
            if (ev.kind === 'text-delta') {
              this.bus.publish(taskId, { kind: 'text-delta', text: ev.text });
            } else if (ev.kind === 'tool') {
              this.bus.publish(taskId, {
                kind: 'tool',
                name: ev.name,
                detail: ev.detail,
              });
            } else if (ev.kind === 'plan') {
              this.bus.publish(taskId, { kind: 'plan', text: ev.text });
            }
          },
        });
        if (!result.ok) {
          await this.failTask(taskId, result.error ?? 'agent_failed');
          return;
        }
        await this.prisma.task.update({
          where: { id: taskId },
          data: { agentRunId: result.agentRunId },
        });
      }

      const refreshed = await this.prisma.task.findUnique({
        where: { id: taskId },
      });
      if (refreshed?.status === 'stopping') {
        await this.failTask(taskId, 'stopped');
        return;
      }

      await hoistNestedSiteRoot(taskRoot);

      const revisionId = newId();
      const receipt = await commitPreviewRevision({
        taskRoot,
        projectId,
        revisionId,
      });
      if (!receipt.ok || !receipt.blobPrefix) {
        await this.failTask(taskId, receipt.reason ?? 'receipt_failed');
        return;
      }

      await this.uploadTree(taskRoot, receipt.blobPrefix);

      await this.prisma.$transaction(async (tx) => {
        await tx.revision.create({
          data: {
            id: revisionId,
            projectId,
            taskId,
            blobPrefix: receipt.blobPrefix!,
            pageCount: receipt.pageCount,
          },
        });
        await tx.project.update({
          where: { id: projectId },
          data: { previewRevisionId: revisionId },
        });
        await tx.task.update({
          where: { id: taskId },
          data: {
            status: 'succeeded',
            activeSlot: null,
            endedAt: new Date(),
          },
        });
        await tx.message.create({
          data: {
            id: newId(),
            projectId,
            role: 'assistant',
            body: `预览就绪（${receipt.pageCount} 页）。尚未发布到公网。`,
          },
        });
      });

      this.bus.publish(taskId, {
        kind: 'text-delta',
        text: `\n预览就绪（${receipt.pageCount} 页）。\n`,
      });
      this.bus.publish(taskId, { kind: 'status', status: 'succeeded' });
    } catch (err) {
      this.log.error(err);
      await this.failTask(
        taskId,
        err instanceof Error ? err.message : String(err),
      );
    } finally {
      await rm(taskRoot, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  private async failTask(taskId: string, reason: string) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return;
    await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: 'failed',
        activeSlot: null,
        endedAt: new Date(),
        errorCode: reason.slice(0, 120),
      },
    });
    this.bus.publish(taskId, { kind: 'error', message: reason });
    this.bus.publish(taskId, { kind: 'status', status: 'failed' });
  }

  private async writeStubSite(root: string, brief: string) {
    const safe = brief.trim().slice(0, 200) || '演示业务';
    await writeFile(
      path.join(root, 'index.html'),
      `<!doctype html><html lang="zh"><head><meta charset="utf-8"/><title>${escapeHtml(safe)}</title></head><body><h1>${escapeHtml(safe)}</h1><p>给访客：了解业务并采取下一步。</p><p><a href="?path=about/index.html">关于</a></p><form onsubmit="event.preventDefault();alert('本期不保存');"><input name="email" placeholder="邮箱"/><button type="submit">提交</button></form><p>本期表单不保存。</p></body></html>`,
      'utf8',
    );
    await mkdir(path.join(root, 'about'), { recursive: true });
    await writeFile(
      path.join(root, 'about', 'index.html'),
      `<!doctype html><html lang="zh"><head><meta charset="utf-8"/><title>关于</title></head><body><h1>关于</h1><p>${escapeHtml(safe)}</p><p><a href="?path=index.html">首页</a></p></body></html>`,
      'utf8',
    );
  }

  private async uploadTree(root: string, prefix: string) {
    const files = await walkFiles(root);
    for (const file of files) {
      const rel = path.relative(root, file).split(path.sep).join('/');
      if (!rel || rel.includes('..')) continue;
      const body = await readFile(file);
      await this.blob.putObject(`${prefix}${rel}`, body);
    }
  }

  /** Copy preview revision objects into an empty task workspace for iterate. */
  private async seedTaskRootFromBlob(
    taskRoot: string,
    blobPrefix: string,
  ): Promise<number> {
    const keys = await this.blob.listKeys(blobPrefix);
    let n = 0;
    for (const key of keys) {
      if (!key.startsWith(blobPrefix)) continue;
      let rel = key.slice(blobPrefix.length);
      // Skip nested absolute-path leftovers from older buggy uploads.
      const absNest = rel.match(
        /(?:^|\/)(?:var\/folders|tmp|private\/var)\/.*?(?:atoms-tasks\/[^/]+\/)(.+)$/,
      );
      if (absNest?.[1]) rel = absNest[1];
      if (!rel || rel.endsWith('/') || rel.includes('..')) continue;
      const body = await this.blob.getObject(key);
      if (!body) continue;
      const dest = path.join(taskRoot, ...rel.split('/'));
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, body);
      n += 1;
    }
    return n;
  }
}

function escapeHtml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function walkFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  const names = await readdir(dir, { withFileTypes: true });
  for (const n of names) {
    const full = path.join(dir, n.name);
    if (n.isDirectory()) out.push(...(await walkFiles(full)));
    else out.push(full);
  }
  return out;
}

/**
 * Agent (FilesystemBackend virtualMode) sometimes writes under nested dirs
 * (`workspace/`, or even absolute-looking `var/folders/.../atoms-tasks/.../`).
 * Hosting expects index.html at blobPrefix root — hoist the shallowest site root.
 */
async function hoistNestedSiteRoot(taskRoot: string): Promise<void> {
  const rootIndex = path.join(taskRoot, 'index.html');
  try {
    await access(rootIndex);
    return;
  } catch {
    /* continue */
  }
  for (const nest of ['workspace', 'dist', 'site', 'public']) {
    const nestedIndex = path.join(taskRoot, nest, 'index.html');
    try {
      await access(nestedIndex);
    } catch {
      continue;
    }
    await hoistDirectoryContents(path.join(taskRoot, nest), taskRoot);
    return;
  }

  const htmlFiles = (await walkFiles(taskRoot)).filter((f) =>
    f.endsWith(`${path.sep}index.html`),
  );
  if (htmlFiles.length === 0) return;

  htmlFiles.sort(
    (a, b) =>
      path.relative(taskRoot, a).split(path.sep).length -
      path.relative(taskRoot, b).split(path.sep).length,
  );
  const nestedRoot = path.dirname(htmlFiles[0]!);
  if (path.resolve(nestedRoot) === path.resolve(taskRoot)) return;
  await hoistDirectoryContents(nestedRoot, taskRoot);
}

async function hoistDirectoryContents(
  fromRoot: string,
  taskRoot: string,
): Promise<void> {
  const names = await readdir(fromRoot);
  for (const name of names) {
    const from = path.join(fromRoot, name);
    const to = path.join(taskRoot, name);
    await rename(from, to);
  }
  // Remove emptied nest; may still have sibling junk under a shared ancestor.
  let cur = fromRoot;
  while (path.resolve(cur) !== path.resolve(taskRoot)) {
    const parent = path.dirname(cur);
    const left = await readdir(cur).catch(() => [] as string[]);
    if (left.length > 0) break;
    await rm(cur, { recursive: true, force: true }).catch(() => undefined);
    cur = parent;
  }
}
