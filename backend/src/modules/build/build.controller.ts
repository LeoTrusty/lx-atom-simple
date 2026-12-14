import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { BuildService } from './build.service';
import { TaskEventsService } from './task-events.service';
import { SessionGuard } from '../auth/session.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SessionUser } from '../auth/session';
import { WorkspaceService } from '../workspace/workspace.service';

@Controller('projects')
@UseGuards(SessionGuard)
export class BuildController {
  constructor(
    private readonly build: BuildService,
    private readonly events: TaskEventsService,
    private readonly workspace: WorkspaceService,
  ) {}

  @Post(':id/generate')
  generate(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
    @Body()
    body: {
      brief?: string;
      clientRequestId?: string;
      audience?: string;
      offer?: string;
      cta?: string;
    },
  ) {
    return this.build.generate(user, id, body);
  }

  @Post(':id/iterate')
  iterate(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
    @Body() body: { message?: string; clientRequestId?: string },
  ) {
    return this.build.iterate(user, id, body);
  }

  @Post(':id/tasks/current/stop')
  stop(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.build.stop(user, id);
  }

  @Get(':id/tasks/current')
  current(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.build.current(user, id);
  }

  @Get(':id/tasks/:taskId/events')
  async eventsStream(
    @CurrentUser() user: SessionUser,
    @Param('id') projectId: string,
    @Param('taskId') taskId: string,
    @Headers('last-event-id') lastEventId: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    await this.workspace.requireMembership(user, projectId, 'viewer');
    this.events.streamToResponse(res, {
      projectId,
      taskId,
      lastEventId,
    });
  }
}
