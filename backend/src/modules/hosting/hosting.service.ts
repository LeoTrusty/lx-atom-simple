import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../infra/db/prisma.service';
import { BlobService } from '../../infra/blob/blob.service';
import { ApiError } from '../../http/api-error';

/** Preview / live origin reads from blob + pointers. */
@Injectable()
export class HostingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly blob: BlobService,
  ) {}

  async readPreview(revisionId: string, objectPath: string) {
    const rev = await this.prisma.revision.findUnique({
      where: { id: revisionId },
    });
    if (!rev) throw new ApiError('NOT_FOUND', 'Revision not found');
    const rel = objectPath.replace(/^\/+/, '') || 'index.html';
    const key = `${rev.blobPrefix}${rel}`;
    const body = await this.blob.getObject(key);
    if (!body) throw new ApiError('NOT_FOUND', 'Object not found');
    return { body, contentType: contentTypeFor(rel) };
  }

  async readLive(slug: string, objectPath: string) {
    const project = await this.prisma.project.findUnique({
      where: { liveSlug: slug },
    });
    if (!project || project.liveStatus !== 'public' || !project.liveRevisionId) {
      throw new ApiError('NOT_FOUND', 'Live site unavailable', {
        status: HttpStatus.GONE,
      });
    }
    return this.readPreview(project.liveRevisionId, objectPath);
  }
}

function contentTypeFor(path: string) {
  if (path.endsWith('.html')) return 'text/html; charset=utf-8';
  if (path.endsWith('.css')) return 'text/css; charset=utf-8';
  if (path.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (path.endsWith('.svg')) return 'image/svg+xml';
  return 'application/octet-stream';
}
