import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { HostingService } from './hosting.service';

@Controller('hosting')
export class HostingController {
  constructor(private readonly hosting: HostingService) {}

  @Get('preview/:revisionId')
  async preview(
    @Param('revisionId') revisionId: string,
    @Query('path') objectPath: string | undefined,
    @Res() res: Response,
  ) {
    const file = await this.hosting.readPreview(
      revisionId,
      objectPath || 'index.html',
    );
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(file.body);
  }

  @Get('live/:slug')
  async live(
    @Param('slug') slug: string,
    @Query('path') objectPath: string | undefined,
    @Res() res: Response,
  ) {
    const file = await this.hosting.readLive(slug, objectPath || 'index.html');
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.send(file.body);
  }
}
