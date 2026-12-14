import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { HostingService } from './hosting.service';
import {
  hostingMountPath,
  rewriteRootAbsoluteUrls,
} from './rewrite-urls';

@Controller('hosting')
export class HostingController {
  constructor(private readonly hosting: HostingService) {}

  /** Path style: /hosting/preview/:revisionId/index.html (CSS/JS resolve). */
  @Get('preview/:revisionId/*path')
  async previewPath(
    @Param('revisionId') revisionId: string,
    @Param('path') path: string | string[],
    @Res() res: Response,
  ) {
    return this.sendPreview(res, revisionId, joinPath(path));
  }

  /** Query style (compat): /hosting/preview/:revisionId?path=index.html */
  @Get('preview/:revisionId')
  async previewQuery(
    @Param('revisionId') revisionId: string,
    @Query('path') objectPath: string | undefined,
    @Res() res: Response,
  ) {
    return this.sendPreview(res, revisionId, objectPath || 'index.html');
  }

  @Get('live/:slug/*path')
  async livePath(
    @Param('slug') slug: string,
    @Param('path') path: string | string[],
    @Res() res: Response,
  ) {
    return this.sendLive(res, slug, joinPath(path));
  }

  @Get('live/:slug')
  async liveQuery(
    @Param('slug') slug: string,
    @Query('path') objectPath: string | undefined,
    @Res() res: Response,
  ) {
    return this.sendLive(res, slug, objectPath || 'index.html');
  }

  private async sendPreview(
    res: Response,
    revisionId: string,
    objectPath: string,
  ) {
    const file = await this.hosting.readPreview(revisionId, objectPath);
    const body = maybeRewrite(file.body, file.contentType, hostingMountPath('preview', revisionId));
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(body);
  }

  private async sendLive(res: Response, slug: string, objectPath: string) {
    const file = await this.hosting.readLive(slug, objectPath);
    const body = maybeRewrite(
      file.body,
      file.contentType,
      hostingMountPath('live', slug),
    );
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.send(body);
  }
}

function joinPath(path: string | string[] | undefined): string {
  if (!path) return 'index.html';
  const raw = Array.isArray(path) ? path.join('/') : String(path);
  return raw.replace(/^\/+/, '') || 'index.html';
}

function maybeRewrite(
  body: Buffer | string,
  contentType: string,
  mount: string,
): Buffer | string {
  const text = typeof body === 'string' ? body : body.toString('utf8');
  if (
    contentType.includes('text/html') ||
    contentType.includes('text/css')
  ) {
    return rewriteRootAbsoluteUrls(text, mount);
  }
  return body;
}
