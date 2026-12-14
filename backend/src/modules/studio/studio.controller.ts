import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { StudioService } from './studio.service';
import { SessionGuard } from '../auth/session.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SessionUser } from '../auth/session';

@Controller('projects')
@UseGuards(SessionGuard)
export class StudioController {
  constructor(private readonly studio: StudioService) {}

  @Get(':id/studio')
  bootstrap(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.studio.bootstrap(user, id);
  }

  @Get(':id/messages')
  messages(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.studio.listMessages(user, id, cursor);
  }

  @Get(':id/preview')
  preview(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.studio.previewMeta(user, id);
  }

  @Get(':id/live')
  live(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.studio.liveMeta(user, id);
  }
}
