import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { newId, type PublishIntent } from '@atoms/shared';
import type { PublishIntent as PrismaIntent } from '@prisma/client';
import { PrismaService } from '../../infra/db/prisma.service';
import type { Env } from '../../config/env';
import { ApiError } from '../../http/api-error';
import type { SessionUser } from '../auth/session';
import { WorkspaceService } from '../workspace/workspace.service';
import { AtomsQueueService } from '../../infra/queue/atoms-queue.service';

/** Only module allowed to mutate live_* pointers (via runner). */
@Injectable()
export class PublishService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workspace: WorkspaceService,
    private readonly queue: AtomsQueueService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async start(
    user: SessionUser,
    projectId: string,
    body: { intent?: PublishIntent; idempotencyKey?: string },
  ) {
    if (user.role !== 'owner') {
      throw new ApiError('FORBIDDEN', 'Owner only');
    }
    const { project } = await this.workspace.requireMembership(
      user,
      projectId,
      'owner',
    );

    const limits = await this.prisma.platformLimits.upsert({
      where: { id: 1 },
      create: { id: 1 },
      update: {},
    });
    if (limits.killPublish) {
      throw new ApiError('KILL_PUBLISH', '暂时无法发布');
    }

    const intent = (body.intent ?? 'publish') as PrismaIntent;
    if (intent !== 'unpublish' && !project.previewRevisionId) {
      throw new ApiError('NO_PREVIEW', 'Need a ready preview');
    }
    if (intent === 'unpublish' && project.liveStatus === 'never') {
      throw new ApiError('NO_PREVIEW', 'Never published');
    }
    if (
      intent === 'update' &&
      project.previewRevisionId === project.liveRevisionId &&
      project.liveStatus === 'public'
    ) {
      throw new ApiError('LIVE_ALREADY_CURRENT', 'Live already matches preview');
    }

    const idempotencyKey = body.idempotencyKey?.trim() || newId();
    const existing = await this.prisma.publishJob.findUnique({
      where: {
        projectId_idempotencyKey: { projectId, idempotencyKey },
      },
    });
    if (existing) {
      return { jobId: existing.id };
    }

    const jobId = newId();
    await this.prisma.publishJob.create({
      data: {
        id: jobId,
        projectId,
        intent,
        idempotencyKey,
        status: 'queued',
        fromRevision: project.previewRevisionId,
      },
    });
    await this.queue.enqueuePublish({ publishJobId: jobId, projectId });
    return { jobId };
  }

  async getJob(user: SessionUser, projectId: string, jobId: string) {
    await this.workspace.requireMembership(user, projectId, 'owner');
    const job = await this.prisma.publishJob.findFirst({
      where: { id: jobId, projectId },
    });
    if (!job) throw new ApiError('NOT_FOUND', 'Publish job not found');
    const project = await this.prisma.project.findUniqueOrThrow({
      where: { id: projectId },
    });
    // Beachhead: same openable path as studio (CDN subdomain later).
    const apiBase = this.config
      .get('PUBLIC_API_BASE', { infer: true })
      .replace(/\/$/, '');
    return {
      status: job.status,
      error: job.error,
      live:
        job.status === 'succeeded'
          ? {
              status: project.liveStatus,
              revisionId: project.liveRevisionId,
              publicUrl:
                project.liveStatus === 'public' && project.liveSlug
                  ? `${apiBase}/hosting/live/${project.liveSlug}/index.html`
                  : null,
              hasUnpublishedChanges:
                project.previewRevisionId !== project.liveRevisionId &&
                project.liveStatus !== 'never',
            }
          : undefined,
    };
  }
}
