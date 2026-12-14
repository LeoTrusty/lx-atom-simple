import { Injectable } from '@nestjs/common';
import { newId } from '@atoms/shared';
import { PrismaService } from '../../infra/db/prisma.service';
import { ApiError } from '../../http/api-error';
import type { SessionUser } from '../auth/session';

@Injectable()
export class ProjectService {
  constructor(private readonly prisma: PrismaService) {}

  async listForCurrentWorkspace(user: SessionUser) {
    const items = await this.prisma.project.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    });
    return {
      items: items.map((p) => ({
        id: p.id,
        name: p.name,
        updatedAt: p.updatedAt.toISOString(),
        previewReady: Boolean(p.previewRevisionId),
        liveStatus: p.liveStatus,
      })),
    };
  }

  async create(user: SessionUser, brief: string) {
    if (user.role === 'viewer') {
      throw new ApiError('FORBIDDEN', 'Editors only');
    }
    const id = newId();
    const slug = id.slice(0, 10).toLowerCase();
    const name = brief.trim().slice(0, 40) || '未命名项目';
    const project = await this.prisma.project.create({
      data: {
        id,
        workspaceId: user.workspaceId,
        name,
        briefText: brief.trim() || null,
        liveSlug: slug,
      },
    });
    return { projectId: project.id };
  }

  async rename(user: SessionUser, projectId: string, name: string) {
    if (user.role === 'viewer') {
      throw new ApiError('FORBIDDEN', 'Editors only');
    }
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, workspaceId: user.workspaceId },
    });
    if (!project) throw new ApiError('NOT_FOUND', 'Project not found');
    const updated = await this.prisma.project.update({
      where: { id: projectId },
      data: { name: name.trim().slice(0, 80) || project.name },
    });
    return {
      project: {
        id: updated.id,
        name: updated.name,
        kind: updated.kind,
        briefText: updated.briefText,
      },
    };
  }
}
