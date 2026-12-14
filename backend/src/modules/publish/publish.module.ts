import { Module, forwardRef } from '@nestjs/common';
import { PublishService } from './publish.service';
import { PublishController } from './publish.controller';
import { PublishRunnerService } from './publish-runner.service';
import { AuthModule } from '../auth/auth.module';
import { WorkspaceModule } from '../workspace/workspace.module';
import { QueueModule } from '../../infra/queue/queue.module';

@Module({
  imports: [AuthModule, WorkspaceModule, forwardRef(() => QueueModule)],
  controllers: [PublishController],
  providers: [PublishService, PublishRunnerService],
  exports: [PublishService, PublishRunnerService],
})
export class PublishModule {}
