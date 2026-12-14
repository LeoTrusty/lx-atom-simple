import { Injectable } from '@nestjs/common';
import { newId } from '@atoms/shared';
import { PrismaService } from '../../infra/db/prisma.service';
import { ApiError } from '../../http/api-error';
import type { SessionUser } from '../auth/session';
import {
  DEFAULT_DESIGN_SKILL_ID,
  normalizeDesignSkillId,
  parseDesignSkillIdInput,
} from './design-skill';
import {
  DEFAULT_SITE_LOCALE,
  inferSiteLocaleFromText,
  normalizeSiteLocale,
  parseSiteLocaleInput,
} from './site-locale';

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
        designSkillId: normalizeDesignSkillId(p.designSkillId),
        siteLocale: normalizeSiteLocale(p.siteLocale),
      })),
    };
  }

  async create(
    user: SessionUser,
    brief: string,
    designSkillIdRaw?: unknown,
    siteLocaleRaw?: unknown,
  ) {
    if (user.role === 'viewer') {
      throw new ApiError('FORBIDDEN', 'Editors only');
    }
    const parsedSkill = parseDesignSkillIdInput(designSkillIdRaw);
    if (!parsedSkill.ok) {
      throw new ApiError('BAD_REQUEST', 'Invalid designSkillId');
    }
    let siteLocale: string = DEFAULT_SITE_LOCALE;
    if (siteLocaleRaw === undefined || siteLocaleRaw === null || siteLocaleRaw === '') {
      siteLocale = inferSiteLocaleFromText(brief);
    } else {
      const parsedLocale = parseSiteLocaleInput(siteLocaleRaw);
      if (!parsedLocale.ok) {
        throw new ApiError('BAD_REQUEST', 'Invalid siteLocale');
      }
      siteLocale = parsedLocale.value;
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
        designSkillId: parsedSkill.value,
        siteLocale,
        liveSlug: slug,
      },
    });
    return { projectId: project.id };
  }

  async update(
    user: SessionUser,
    projectId: string,
    body: { name?: string; designSkillId?: unknown; siteLocale?: unknown },
  ) {
    if (user.role === 'viewer') {
      throw new ApiError('FORBIDDEN', 'Editors only');
    }
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, workspaceId: user.workspaceId },
    });
    if (!project) throw new ApiError('NOT_FOUND', 'Project not found');

    const data: { name?: string; designSkillId?: string; siteLocale?: string } =
      {};
    if (body.name !== undefined) {
      data.name = body.name.trim().slice(0, 80) || project.name;
    }
    if (body.designSkillId !== undefined) {
      const parsed = parseDesignSkillIdInput(body.designSkillId);
      if (!parsed.ok) {
        throw new ApiError('BAD_REQUEST', 'Invalid designSkillId');
      }
      data.designSkillId = parsed.value;
    }
    if (body.siteLocale !== undefined) {
      const parsed = parseSiteLocaleInput(body.siteLocale);
      if (!parsed.ok) {
        throw new ApiError('BAD_REQUEST', 'Invalid siteLocale');
      }
      data.siteLocale = parsed.value;
    }
    if (!Object.keys(data).length) {
      return {
        project: {
          id: project.id,
          name: project.name,
          kind: project.kind,
          briefText: project.briefText,
          designSkillId: normalizeDesignSkillId(project.designSkillId),
          siteLocale: normalizeSiteLocale(project.siteLocale),
        },
      };
    }

    const updated = await this.prisma.project.update({
      where: { id: projectId },
      data,
    });
    return {
      project: {
        id: updated.id,
        name: updated.name,
        kind: updated.kind,
        briefText: updated.briefText,
        designSkillId: normalizeDesignSkillId(
          updated.designSkillId ?? DEFAULT_DESIGN_SKILL_ID,
        ),
        siteLocale: normalizeSiteLocale(
          updated.siteLocale ?? DEFAULT_SITE_LOCALE,
        ),
      },
    };
  }
}
