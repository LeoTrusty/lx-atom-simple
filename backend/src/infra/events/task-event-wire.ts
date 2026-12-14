import type { TaskStatus } from '@atoms/shared';

export type TaskBusEvent =
  | { kind: 'text-delta'; text: string }
  | { kind: 'plan'; text: string }
  | { kind: 'tool'; name: string; detail?: string }
  | { kind: 'status'; status: TaskStatus }
  | { kind: 'error'; message: string };

/** Postgres NOTIFY channel — keep payloads under PG's ~8KB limit. */
export const TASK_EVENTS_CHANNEL = 'atoms_task_events';

export function truncateForNotify(event: TaskBusEvent): TaskBusEvent {
  if (event.kind === 'text-delta' && event.text.length > 4000) {
    return { ...event, text: `${event.text.slice(0, 4000)}…` };
  }
  if (event.kind === 'plan' && event.text.length > 4000) {
    return { ...event, text: `${event.text.slice(0, 4000)}…` };
  }
  if (event.kind === 'error' && event.message.length > 2000) {
    return { ...event, message: `${event.message.slice(0, 2000)}…` };
  }
  if (event.kind === 'tool' && (event.detail?.length ?? 0) > 2000) {
    return {
      ...event,
      detail: `${event.detail!.slice(0, 2000)}…`,
    };
  }
  return event;
}
