import { Injectable, Logger } from '@nestjs/common';
import {
  createUIMessageStream,
  pipeUIMessageStreamToResponse,
  type UIMessageStreamWriter,
} from 'ai';
import type { Response } from 'express';
import { newId } from '@atoms/shared';
import { RedisService } from '../../infra/redis/redis.service';
import type { TaskBusEvent } from '../../infra/events/task-event-wire';
import { taskStreamKey } from '../../infra/queue/job-names';

const TERMINAL = new Set(['succeeded', 'failed', 'rejected', 'idle']);
const HEARTBEAT_MS = 20_000;
const BLOCK_MS = 5000;

/** Redis Stream → AI SDK UI Message Stream SSE (Perplexica consumer shape). */
@Injectable()
export class TaskEventsService {
  private readonly log = new Logger(TaskEventsService.name);

  constructor(private readonly redis: RedisService) {}

  streamToResponse(
    res: Response,
    opts: {
      projectId: string;
      taskId: string;
      lastEventId?: string;
    },
  ): void {
    const messageId = newId();
    const textId = newId();
    let textStarted = false;
    const streamKey = taskStreamKey(opts.taskId);
    let cursor = opts.lastEventId?.trim() || '0-0';

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        writer.write({ type: 'start', messageId });

        const xreadClient = this.redis.createSubscriberClient();
        let stopped = false;
        const stop = async () => {
          if (stopped) return;
          stopped = true;
          clearInterval(heartbeat);
          try {
            await xreadClient.quit();
          } catch {
            xreadClient.disconnect();
          }
        };

        res.on('close', () => {
          void stop();
        });

        const heartbeat = setInterval(() => {
          if (res.writableEnded || res.destroyed) return;
          try {
            res.write(`: ping ${Date.now()}\n\n`);
          } catch {
            /* ignore */
          }
        }, HEARTBEAT_MS);

        try {
          while (!stopped && !res.writableEnded) {
            const result = (await xreadClient.xread(
              'BLOCK',
              BLOCK_MS,
              'STREAMS',
              streamKey,
              cursor,
            )) as [string, [string, string[]][]][] | null;

            if (!result) continue;

            for (const [, entries] of result) {
              for (const [id, fields] of entries) {
                cursor = id;
                const event = parseStreamFields(fields);
                if (!event) continue;
                writer.write({
                  type: 'data-stream-id',
                  data: { id },
                  transient: true,
                });
                this.writeEvent(writer, event, {
                  projectId: opts.projectId,
                  textId,
                  ensureTextStart: () => {
                    if (!textStarted) {
                      writer.write({ type: 'text-start', id: textId });
                      textStarted = true;
                    }
                  },
                });
                if (event.kind === 'status' && TERMINAL.has(event.status)) {
                  await stop();
                  if (textStarted) {
                    writer.write({ type: 'text-end', id: textId });
                  }
                  writer.write({ type: 'finish' });
                  return;
                }
              }
            }
          }
        } catch (err) {
          this.log.warn(
            `SSE XREAD ${streamKey}: ${err instanceof Error ? err.message : String(err)}`,
          );
        } finally {
          await stop();
        }

        if (textStarted) {
          writer.write({ type: 'text-end', id: textId });
        }
        writer.write({ type: 'finish' });
      },
    });

    pipeUIMessageStreamToResponse({
      response: res,
      stream,
    });
  }

  private writeEvent(
    writer: UIMessageStreamWriter,
    event: TaskBusEvent,
    ctx: {
      projectId: string;
      textId: string;
      ensureTextStart: () => void;
    },
  ): void {
    switch (event.kind) {
      case 'text-delta':
        ctx.ensureTextStart();
        writer.write({
          type: 'text-delta',
          id: ctx.textId,
          delta: event.text,
        });
        break;
      case 'plan':
        writer.write({
          type: 'data-plan',
          data: { text: event.text },
          transient: true,
        });
        break;
      case 'tool':
        writer.write({
          type: 'data-tool',
          data: { name: event.name, detail: event.detail ?? null },
          transient: true,
        });
        break;
      case 'status':
        writer.write({
          type: 'data-task-status',
          data: { status: event.status, projectId: ctx.projectId },
          transient: true,
        });
        break;
      case 'error':
        writer.write({ type: 'error', errorText: event.message });
        break;
    }
  }
}

function parseStreamFields(fields: string[]): TaskBusEvent | null {
  for (let i = 0; i < fields.length; i += 2) {
    if (fields[i] === 'e' && fields[i + 1]) {
      try {
        return JSON.parse(fields[i + 1]) as TaskBusEvent;
      } catch {
        return null;
      }
    }
  }
  return null;
}
