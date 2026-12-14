import { Global, Module } from '@nestjs/common';
import { TaskEventBus } from './task-event.bus';

@Global()
@Module({
  providers: [TaskEventBus],
  exports: [TaskEventBus],
})
export class EventsModule {}
