import { Module, forwardRef } from '@nestjs/common';
import { AtomsQueueService } from './atoms-queue.service';
import { AtomsWorkerService } from './atoms-worker.service';
import { BuildModule } from '../../modules/build/build.module';
import { PublishModule } from '../../modules/publish/publish.module';

@Module({
  imports: [forwardRef(() => BuildModule), forwardRef(() => PublishModule)],
  providers: [AtomsQueueService, AtomsWorkerService],
  exports: [AtomsQueueService, AtomsWorkerService],
})
export class QueueModule {}
