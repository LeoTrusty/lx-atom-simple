import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infra/db/prisma.service';
import type { Env } from '../../config/env';
import type { SessionUser } from '../auth/session';
import { WorkspaceService } from '../workspace/workspace.service';
import { normalizeDesignSkillId } from '../project/design-skill';
import { normalizeSiteLocale } from '../project/site-locale';

/** In-process loader-join — read-only across modules. */
@Injectable()
export class StudioService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workspace: WorkspaceService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async bootstrap(user: SessionUser, projectId: string) {
    const { project, membership } = await this.workspace.requireMembership(
      user,
      projectId,
      'viewer',
    );

    const currentTask = await this.prisma.task.findFirst({
      where: {
        projectId,
        status: { in: ['running', 'stopping'] },
      },
      orderBy: { startedAt: 'desc' },
    });

    const idleOrLast =
      currentTask ??
      (await this.prisma.task.findFirst({
        where: { projectId },
        orderBy: { startedAt: 'desc' },
      }));

    const port = this.config.get('PORT', { infer: true });
    const apiBase = `http://localhost:${port}/v1`;
    const limits = await this.ensureLimits();

    const previewStatus = project.previewRevisionId
      ? 'ready'
      : ('none' as const);
    // Beachhead: openable App hosting paths (blob stub / S3). CDN subdomain later.
    const previewUrl = project.previewRevisionId
      ? `${apiBase}/hosting/preview/${project.previewRevisionId}/index.html`
      : null;

    const publicUrl =
      project.liveStatus === 'public'
        ? `${apiBase}/hosting/live/${project.liveSlug}/index.html`
        : null;

    const hasUnpublishedChanges =
      Boolean(project.previewRevisionId) &&
      project.liveStatus !== 'never' &&
      project.previewRevisionId !== project.liveRevisionId;

    return {
      project: {
        id: project.id,
        name: project.name,
        kind: project.kind,
        briefText: project.briefText,
        designSkillId: normalizeDesignSkillId(project.designSkillId),
        siteLocale: normalizeSiteLocale(project.siteLocale),
      },
      membership: { role: membership.role },
      currentTask: idleOrLast
        ? {
            id: idleOrLast.id,
            status: idleOrLast.status,
            kind: idleOrLast.kind,
            errorCode: idleOrLast.errorCode,
          }
        : { status: 'idle' },
      preview: {
        status: previewStatus,
        revisionId: project.previewRevisionId,
        previewUrl,
      },
      live: {
        status: project.liveStatus,
        revisionId: project.liveRevisionId,
        publicUrl,
        hasUnpublishedChanges,
      },
      capabilities: {
        killGenerate: limits.killGenerate,
        killPublish: limits.killPublish,
        canEdit: membership.role !== 'viewer',
        canPublish: membership.role === 'owner',
      },
    };
  }

  async listMessages(user: SessionUser, projectId: string, cursor?: string) {
    await this.workspace.requireMembership(user, projectId, 'viewer');
    const take = 50;
    const items = await this.prisma.message.findMany({
      where: { projectId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: take + 1,
      ...(cursor
        ? {
            cursor: { id: cursor },
            skip: 1,
          }
        : {}),
    });
    const hasMore = items.length > take;
    const page = hasMore ? items.slice(0, take) : items;
    return {
      items: page.map((m) => ({
        id: m.id,
        role: m.role,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
      })),
      nextCursor: hasMore ? page[page.length - 1]?.id : undefined,
    };
  }

  async previewMeta(user: SessionUser, projectId: string) {
    const boot = await this.bootstrap(user, projectId);
    return boot.preview;
  }

  async liveMeta(user: SessionUser, projectId: string) {
    const boot = await this.bootstrap(user, projectId);
    return boot.live;
  }

  private async ensureLimits() {
    return this.prisma.platformLimits.upsert({
      where: { id: 1 },
      create: { id: 1 },
      update: {},
    });
  }
}
