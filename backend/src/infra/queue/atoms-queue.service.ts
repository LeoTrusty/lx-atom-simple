import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import { RedisService } from '../redis/redis.service';
import {
  ATOMS_QUEUE,
  JOB_BUILD,
  JOB_PUBLISH,
  buildJobId,
  publishJobId,
  type BuildJobPayload,
  type PublishJobPayload,
} from './job-names';

/** Producer side — API enqueues build/publish jobs onto BullMQ. */
@Injectable()
export class AtomsQueueService implements OnModuleDestroy {
  private readonly log = new Logger(AtomsQueueService.name);
  private queue: Queue | null = null;

  constructor(private readonly redis: RedisService) {}

  private getQueue(): Queue {
    if (!this.queue) {
      this.queue = new Queue(ATOMS_QUEUE, {
        connection: this.redis.bullConnection(),
        defaultJobOptions: {
          removeOnComplete: 200,
          removeOnFail: 50,
          attempts: 1,
        },
      });
      this.log.log(`BullMQ queue ready: ${ATOMS_QUEUE}`);
    }
    return this.queue;
  }

  async enqueueBuild(payload: BuildJobPayload): Promise<void> {
    await this.getQueue().add(JOB_BUILD, payload, {
      jobId: buildJobId(payload.taskId),
    });
  }

  async enqueuePublish(payload: PublishJobPayload): Promise<void> {
    await this.getQueue().add(JOB_PUBLISH, payload, {
      jobId: publishJobId(payload.publishJobId),
    });
  }

  async onModuleDestroy() {
    await this.queue?.close().catch(() => undefined);
    this.queue = null;
  }
}
