import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infra/db/prisma.service';
import { ApiError } from '../../http/api-error';
import type { SessionUser } from '../auth/session';
import type { MembershipRole } from '@prisma/client';

@Injectable()
export class WorkspaceService {
  constructor(private readonly prisma: PrismaService) {}

  async requireMembership(
    user: SessionUser,
    projectId: string,
    minRole: MembershipRole = 'viewer',
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new ApiError('NOT_FOUND', 'Project not found');
    }
    const membership = await this.prisma.membership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: project.workspaceId,
          userId: user.userId,
        },
      },
    });
    if (!membership) {
      throw new ApiError('FORBIDDEN', 'Not a workspace member');
    }
    if (!roleAtLeast(membership.role, minRole)) {
      throw new ApiError('FORBIDDEN', `Requires ${minRole}`);
    }
    return { project, membership };
  }
}

const ORDER: MembershipRole[] = ['viewer', 'editor', 'owner'];

function roleAtLeast(have: MembershipRole, need: MembershipRole): boolean {
  return ORDER.indexOf(have) >= ORDER.indexOf(need);
}
