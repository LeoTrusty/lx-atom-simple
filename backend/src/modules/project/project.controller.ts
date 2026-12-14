import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { SessionGuard } from '../auth/session.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SessionUser } from '../auth/session';

@Controller()
@UseGuards(SessionGuard)
export class ProjectController {
  constructor(private readonly projects: ProjectService) {}

  @Get('workspaces/current/projects')
  list(@CurrentUser() user: SessionUser) {
    return this.projects.listForCurrentWorkspace(user);
  }

  @Post('workspaces/current/projects')
  create(
    @CurrentUser() user: SessionUser,
    @Body()
    body: { brief?: string; designSkillId?: string; siteLocale?: string },
  ) {
    return this.projects.create(
      user,
      body.brief ?? '',
      body.designSkillId,
      body.siteLocale,
    );
  }

  @Patch('projects/:id')
  update(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
    @Body()
    body: { name?: string; designSkillId?: string; siteLocale?: string },
  ) {
    return this.projects.update(user, id, body);
  }
}
