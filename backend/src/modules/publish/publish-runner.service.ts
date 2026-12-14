import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../infra/db/prisma.service';

@Injectable()
export class PublishRunnerService {
  private readonly log = new Logger(PublishRunnerService.name);

  constructor(private readonly prisma: PrismaService) {}

  async runPublishJob(payload: {
    publishJobId: string;
    projectId: string;
  }): Promise<void> {
    const job = await this.prisma.publishJob.findUnique({
      where: { id: payload.publishJobId },
    });
    if (!job) {
      this.log.warn(`publish job missing ${payload.publishJobId}`);
      return;
    }

    await this.prisma.publishJob.update({
      where: { id: job.id },
      data: { status: 'running' },
    });

    try {
      const project = await this.prisma.project.findUniqueOrThrow({
        where: { id: payload.projectId },
      });

      if (job.intent === 'unpublish') {
        await this.prisma.project.update({
          where: { id: project.id },
          data: { liveStatus: 'unpublished' },
        });
      } else {
        if (!project.previewRevisionId) {
          throw new Error('NO_PREVIEW');
        }
        // Pointer cut only after "blob visible" — stub blob always ok.
        await this.prisma.project.update({
          where: { id: project.id },
          data: {
            liveStatus: 'public',
            liveRevisionId: project.previewRevisionId,
          },
        });
      }

      await this.prisma.publishJob.update({
        where: { id: job.id },
        data: { status: 'succeeded' },
      });
    } catch (err) {
      // Failure must not leave a half-applied pointer (transactional update above).
      await this.prisma.publishJob.update({
        where: { id: job.id },
        data: {
          status: 'failed',
          error: err instanceof Error ? err.message : String(err),
        },
      });
      throw err;
    }
  }
}
