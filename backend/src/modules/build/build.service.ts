import { Injectable } from '@nestjs/common';
import { newId } from '@atoms/shared';
import type { TaskKind } from '@prisma/client';
import { PrismaService } from '../../infra/db/prisma.service';
import { ApiError } from '../../http/api-error';
import type { SessionUser } from '../auth/session';
import { WorkspaceService } from '../workspace/workspace.service';
import { TaskEventBus } from '../../infra/events/task-event.bus';
import { AtomsQueueService } from '../../infra/queue/atoms-queue.service';
import { needsClarify, policyDenied } from './brief';

/** Enqueue generate/iterate — never updates live_*. */
@Injectable()
export class BuildService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workspace: WorkspaceService,
    private readonly bus: TaskEventBus,
    private readonly queue: AtomsQueueService,
  ) {}

  async generate(
    user: SessionUser,
    projectId: string,
    body: {
      brief?: string;
      clientRequestId?: string;
      audience?: string;
      offer?: string;
      cta?: string;
    },
  ) {
    return this.enqueue(user, projectId, 'generate', body);
  }

  async iterate(
    user: SessionUser,
    projectId: string,
    body: { message?: string; clientRequestId?: string },
  ) {
    const { project } = await this.workspace.requireMembership(
      user,
      projectId,
      'editor',
    );
    if (!project.previewRevisionId) {
      throw new ApiError('NO_PREVIEW', 'Generate a preview first');
    }
    return this.enqueue(user, projectId, 'iterate', {
      brief: body.message ?? '',
      clientRequestId: body.clientRequestId,
    });
  }

  async stop(user: SessionUser, projectId: string) {
    await this.workspace.requireMembership(user, projectId, 'editor');
    const task = await this.prisma.task.findFirst({
      where: { projectId, status: 'running' },
    });
    if (!task) {
      return { task: { status: 'idle' } };
    }
    const updated = await this.prisma.task.update({
      where: { id: task.id },
      data: { status: 'stopping' },
    });
    this.bus.publish(task.id, { kind: 'status', status: 'stopping' });
    return {
      task: {
        id: updated.id,
        status: updated.status,
      },
    };
  }

  async current(user: SessionUser, projectId: string) {
    await this.workspace.requireMembership(user, projectId, 'viewer');
    const task = await this.prisma.task.findFirst({
      where: {
        projectId,
        status: { in: ['running', 'stopping'] },
      },
    });
    if (!task) {
      return { task: { status: 'idle' as const } };
    }
    return {
      task: {
        id: task.id,
        status: task.status,
        kind: task.kind,
        errorCode: task.errorCode,
      },
    };
  }

  private async enqueue(
    user: SessionUser,
    projectId: string,
    kind: TaskKind,
    body: {
      brief?: string;
      clientRequestId?: string;
      audience?: string;
      offer?: string;
      cta?: string;
    },
  ) {
    if (user.role === 'viewer') {
      throw new ApiError('FORBIDDEN', 'Editors only');
    }
    const { project } = await this.workspace.requireMembership(
      user,
      projectId,
      'editor',
    );
    if (project.kind !== 'web') {
      throw new ApiError('INVALID_KIND', 'Only web projects');
    }

    const limits = await this.prisma.platformLimits.upsert({
      where: { id: 1 },
      create: { id: 1 },
      update: {},
    });
    if (limits.killGenerate) {
      throw new ApiError('KILL_GENERATE', '暂时无法生成');
    }

    const inflight = await this.prisma.task.count({
      where: { status: { in: ['running', 'stopping'] } },
    });
    if (inflight >= limits.inflightBuilds) {
      throw new ApiError('KILL_GENERATE', '暂时无法生成', {
        retryable: true,
      });
    }

    const text = (body.brief ?? '').trim();
    if (policyDenied(text)) {
      throw new ApiError('POLICY_DENIED', 'Request rejected by policy');
    }

    if (kind === 'generate' && needsClarify(text, body)) {
      const clarifyCount = project.clarifyCount + 1;
      await this.prisma.project.update({
        where: { id: projectId },
        data: { clarifyCount, briefText: text || project.briefText },
      });
      if (clarifyCount > 3) {
        throw new ApiError(
          'CLARIFY_REQUIRED',
          '仍缺三要素，不再生成',
          { extra: { clarifyPrompt: '请补充：给谁 / 提供什么 / 下一步' } },
        );
      }
      throw new ApiError('CLARIFY_REQUIRED', '请补充三要素', {
        extra: {
          clarifyPrompt: '给谁、提供什么、访客下一步（可分三行）',
          clarifyCount,
        },
      });
    }

    const clientRequestId = body.clientRequestId?.trim() || newId();
    const existing = await this.prisma.task.findUnique({
      where: {
        projectId_clientRequestId: { projectId, clientRequestId },
      },
    });
    if (existing) {
      return { taskId: existing.id };
    }

    const busy = await this.prisma.task.findFirst({
      where: { projectId, activeSlot: projectId },
    });
    if (busy) {
      throw new ApiError('TASK_BUSY', 'A build is already running');
    }

    const taskId = newId();
    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.task.create({
          data: {
            id: taskId,
            projectId,
            kind,
            status: 'running',
            clientRequestId,
            activeSlot: projectId,
            startedAt: new Date(),
            briefOrMessage: text,
          },
        });
        if (kind === 'generate' && text) {
          await tx.project.update({
            where: { id: projectId },
            data: { briefText: text, clarifyCount: 0 },
          });
        }
        await tx.message.create({
          data: {
            id: newId(),
            projectId,
            role: 'user',
            body: text,
          },
        });
        await tx.message.create({
          data: {
            id: newId(),
            projectId,
            role: 'assistant',
            body: '计划：读取 brief → 写出多页静态站 → 宿主验收预览',
          },
        });
      });
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'code' in err &&
        (err as { code: string }).code === 'P2002'
      ) {
        throw new ApiError('TASK_BUSY', 'A build is already running');
      }
      throw err;
    }

    await this.queue.enqueueBuild({ taskId, projectId, kind });
    this.bus.publish(taskId, { kind: 'plan', text: '短计划已落库' });
    this.bus.publish(taskId, { kind: 'status', status: 'running' });
    return { taskId };
  }
}
