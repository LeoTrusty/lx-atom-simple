import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import type { Env } from '../../config/env';

/** Dual Redis clients: commands (BullMQ/XADD) vs SSE XREAD (blocking). */
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(RedisService.name);
  private commandClient: Redis | null = null;
  private readonly url: string;

  constructor(private readonly config: ConfigService<Env, true>) {
    this.url = this.config.get('REDIS_URL', { infer: true });
  }

  onModuleInit() {
    this.commandClient = this.createClient('command');
    this.log.log(`Redis command client → ${sanitizeRedisUrl(this.url)}`);
  }

  async onModuleDestroy() {
    await this.commandClient?.quit().catch(() => undefined);
    this.commandClient = null;
  }

  /** Shared non-blocking client (publish / expire / bull connection opts). */
  get client(): Redis {
    if (!this.commandClient) {
      this.commandClient = this.createClient('command');
    }
    return this.commandClient;
  }

  /** Fresh connection for BLOCK XREAD (must not share with command client). */
  createSubscriberClient(): Redis {
    return this.createClient('sse-xread');
  }

  /** Options object for BullMQ Queue/Worker (not a shared ioredis instance). */
  bullConnection(): {
    host: string;
    port: number;
    password?: string;
    maxRetriesPerRequest: null;
  } {
    const u = new URL(this.url);
    return {
      host: u.hostname || '127.0.0.1',
      port: Number(u.port || 6379),
      ...(u.password ? { password: decodeURIComponent(u.password) } : {}),
      maxRetriesPerRequest: null,
    };
  }

  private createClient(label: string): Redis {
    const client = new Redis(this.url, {
      maxRetriesPerRequest: null,
      enableReadyCheck: true,
      lazyConnect: false,
    });
    client.on('error', (err) => {
      this.log.warn(`Redis(${label}) error: ${err.message}`);
    });
    return client;
  }
}

function sanitizeRedisUrl(url: string): string {
  try {
    const u = new URL(url);
    if (u.password) u.password = '***';
    return u.toString();
  } catch {
    return 'redis://…';
  }
}
