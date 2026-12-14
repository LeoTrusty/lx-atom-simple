import { Module, forwardRef } from '@nestjs/common';
import { BuildService } from './build.service';
import { BuildController } from './build.controller';
import { TaskEventsService } from './task-events.service';
import { BuildRunnerService } from './build-runner.service';
import { AuthModule } from '../auth/auth.module';
import { WorkspaceModule } from '../workspace/workspace.module';
import { QueueModule } from '../../infra/queue/queue.module';

@Module({
  imports: [AuthModule, WorkspaceModule, forwardRef(() => QueueModule)],
  controllers: [BuildController],
  providers: [BuildService, TaskEventsService, BuildRunnerService],
  exports: [BuildService, TaskEventsService, BuildRunnerService],
})
export class BuildModule {}
