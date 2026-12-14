import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { taskStreamKey } from '../queue/job-names';
import {
  truncateForNotify,
  type TaskBusEvent,
} from './task-event-wire';

export type { TaskBusEvent } from './task-event-wire';
export { TASK_EVENTS_CHANNEL, truncateForNotify } from './task-event-wire';

const STREAM_TTL_SECONDS = 60 * 60;

/**
 * Task fan-out via Redis Stream (Perplexica-style).
 * Worker XADD → API SSE XREAD. Local listeners kept for same-process tests.
 */
@Injectable()
export class TaskEventBus {
  private readonly log = new Logger(TaskEventBus.name);
  private readonly listeners = new Map<
    string,
    Set<(event: TaskBusEvent) => void>
  >();

  constructor(private readonly redis: RedisService) {}

  subscribe(taskId: string, listener: (event: TaskBusEvent) => void): () => void {
    let set = this.listeners.get(taskId);
    if (!set) {
      set = new Set();
      this.listeners.set(taskId, set);
    }
    set.add(listener);
    return () => {
      set!.delete(listener);
      if (set!.size === 0) this.listeners.delete(taskId);
    };
  }

  publish(taskId: string, event: TaskBusEvent): void {
    const safe = truncateForNotify(event);
    this.deliverLocal(taskId, safe);
    void this.xadd(taskId, safe);
  }

  streamKey(taskId: string): string {
    return taskStreamKey(taskId);
  }

  private deliverLocal(taskId: string, event: TaskBusEvent): void {
    const set = this.listeners.get(taskId);
    if (!set) return;
    for (const listener of set) listener(event);
  }

  private async xadd(taskId: string, event: TaskBusEvent): Promise<void> {
    const key = taskStreamKey(taskId);
    try {
      const client = this.redis.client;
      await client.xadd(key, '*', 'e', JSON.stringify(event));
      if (event.kind === 'status') {
        const terminal = new Set(['succeeded', 'failed', 'rejected', 'idle']);
        if (terminal.has(event.status)) {
          await client.expire(key, STREAM_TTL_SECONDS);
        }
      }
    } catch (err) {
      this.log.warn(
        `XADD ${key} failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }
}
