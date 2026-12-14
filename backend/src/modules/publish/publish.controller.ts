import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import type { PublishIntent } from '@atoms/shared';
import { PublishService } from './publish.service';
import { SessionGuard } from '../auth/session.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SessionUser } from '../auth/session';

@Controller('projects')
@UseGuards(SessionGuard)
export class PublishController {
  constructor(private readonly publish: PublishService) {}

  @Post(':id/publish')
  start(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
    @Body() body: { intent?: PublishIntent; idempotencyKey?: string },
  ) {
    return this.publish.start(user, id, body);
  }

  @Get(':id/publish-jobs/:jobId')
  job(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
    @Param('jobId') jobId: string,
  ) {
    return this.publish.getJob(user, id, jobId);
  }
}
