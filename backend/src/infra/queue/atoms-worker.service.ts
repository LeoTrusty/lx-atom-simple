import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Worker, type Job } from 'bullmq';
import { RedisService } from '../redis/redis.service';
import { BuildRunnerService } from '../../modules/build/build-runner.service';
import { PublishRunnerService } from '../../modules/publish/publish-runner.service';
import {
  ATOMS_QUEUE,
  JOB_BUILD,
  JOB_PUBLISH,
  type BuildJobPayload,
  type PublishJobPayload,
} from './job-names';

/** Consumer side — Worker process runs BullMQ jobs. */
@Injectable()
export class AtomsWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(AtomsWorkerService.name);
  private worker: Worker | null = null;

  constructor(
    private readonly redis: RedisService,
    private readonly builds: BuildRunnerService,
    private readonly publishes: PublishRunnerService,
  ) {}

  onModuleInit() {
    // Only start polling when this Nest context is the worker entry.
    if (process.env.ATOMS_ROLE !== 'worker') return;
    this.worker = new Worker(
      ATOMS_QUEUE,
      async (job: Job) => this.dispatch(job),
      {
        connection: this.redis.bullConnection(),
        concurrency: 2,
        lockDuration: 10 * 60 * 1000,
      },
    );
    this.worker.on('failed', (job, err) => {
      this.log.error(`job ${job?.id} failed: ${err.message}`);
    });
    this.log.log(`BullMQ worker listening on ${ATOMS_QUEUE}`);
  }

  async onModuleDestroy() {
    await this.worker?.close().catch(() => undefined);
    this.worker = null;
  }

  private async dispatch(job: Job): Promise<void> {
    if (job.name === JOB_BUILD) {
      const payload = job.data as BuildJobPayload;
      await this.builds.runBuildJob(payload);
      return;
    }
    if (job.name === JOB_PUBLISH) {
      const payload = job.data as PublishJobPayload;
      await this.publishes.runPublishJob(payload);
      return;
    }
    throw new Error(`Unknown job name: ${job.name}`);
  }
}
