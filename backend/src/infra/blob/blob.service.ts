import {
  CreateBucketCommand,
  GetObjectCommand,
  HeadBucketCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Env } from '../../config/env';

type BlobMode = 'memory' | 'fs' | 's3';

/**
 * Blob store for site revisions.
 * - empty BLOB_ENDPOINT → in-memory (not shared across API/Worker)
 * - file:///abs/path or file:./.data/blob → shared filesystem
 * - http(s)://… → S3-compatible (MinIO / R2)
 */
@Injectable()
export class BlobService implements OnModuleInit {
  private readonly log = new Logger(BlobService.name);
  private mode: BlobMode = 'memory';
  private client: S3Client | null = null;
  private bucket = 'atoms-sites';
  private fsRoot = '';
  private readonly memory = new Map<string, Buffer>();

  constructor(private readonly config: ConfigService<Env, true>) {}

  async onModuleInit() {
    const endpoint = this.config.get('BLOB_ENDPOINT', { infer: true })?.trim();
    this.bucket = this.config.get('BLOB_BUCKET', { infer: true });
    if (!endpoint) {
      this.mode = 'memory';
      this.log.warn('BLOB_ENDPOINT empty — blob writes use in-memory stub');
      return;
    }
    if (endpoint.startsWith('file:')) {
      this.mode = 'fs';
      this.fsRoot = resolveFileEndpoint(endpoint);
      await mkdir(this.fsRoot, { recursive: true });
      this.log.log(`blob fs → ${this.fsRoot}`);
      return;
    }
    this.mode = 's3';
    this.client = new S3Client({
      region: 'us-east-1',
      endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId: this.config.get('BLOB_ACCESS_KEY_ID', { infer: true }),
        secretAccessKey: this.config.get('BLOB_SECRET_ACCESS_KEY', {
          infer: true,
        }),
      },
    });
    await this.ensureBucket();
    this.log.log(`blob s3 → ${endpoint} bucket=${this.bucket}`);
  }

  async putObject(key: string, body: Buffer | string): Promise<void> {
    const bytes =
      typeof body === 'string' ? Buffer.from(body, 'utf8') : body;
    if (this.mode === 'memory') {
      this.memory.set(key, bytes);
      this.log.debug(`[blob stub] put ${key} (${bytes.byteLength} bytes)`);
      return;
    }
    if (this.mode === 'fs') {
      const full = this.fsPath(key);
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, bytes);
      return;
    }
    if (!this.client) throw new Error('blob s3 client missing');
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: bytes,
      }),
    );
  }

  async getObject(key: string): Promise<Buffer | null> {
    if (this.mode === 'memory') {
      return this.memory.get(key) ?? null;
    }
    if (this.mode === 'fs') {
      try {
        return await readFile(this.fsPath(key));
      } catch {
        return null;
      }
    }
    if (!this.client) return null;
    try {
      const out = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
      if (!out.Body) return null;
      const bytes = await out.Body.transformToByteArray();
      return Buffer.from(bytes);
    } catch {
      return null;
    }
  }

  /** List object keys under a prefix (no leading slash). */
  async listKeys(prefix: string): Promise<string[]> {
    const p = prefix.replace(/^\/+/, '');
    if (this.mode === 'memory') {
      return [...this.memory.keys()].filter((k) => k.startsWith(p));
    }
    if (this.mode === 'fs') {
      const root = this.fsPath(p.endsWith('/') ? p.slice(0, -1) : p);
      return (await walkFsFiles(root)).map((full) => {
        const rel = path.relative(this.fsRoot, full).split(path.sep).join('/');
        return rel;
      });
    }
    if (!this.client) return [];
    const keys: string[] = [];
    let token: string | undefined;
    do {
      const out = await this.client.send(
        new ListObjectsV2Command({
          Bucket: this.bucket,
          Prefix: p,
          ContinuationToken: token,
        }),
      );
      for (const obj of out.Contents ?? []) {
        if (obj.Key) keys.push(obj.Key);
      }
      token = out.IsTruncated ? out.NextContinuationToken : undefined;
    } while (token);
    return keys;
  }

  private fsPath(key: string): string {
    const normalized = key.replace(/^\/+/, '').split('/').join(path.sep);
    const full = path.resolve(this.fsRoot, normalized);
    if (!full.startsWith(path.resolve(this.fsRoot) + path.sep) && full !== path.resolve(this.fsRoot)) {
      throw new Error(`blob key escapes root: ${key}`);
    }
    return full;
  }

  private async ensureBucket(): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
      return;
    } catch {
      /* create below */
    }
    try {
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
      this.log.log(`created bucket ${this.bucket}`);
    } catch (err) {
      this.log.warn(
        `ensureBucket ${this.bucket}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }
}

function resolveFileEndpoint(endpoint: string): string {
  // file:///abs/path or file:./relative (relative to process cwd)
  if (endpoint.startsWith('file://')) {
    try {
      return fileURLToPath(endpoint);
    } catch {
      /* fall through */
    }
  }
  const stripped = endpoint.replace(/^file:/, '');
  return path.resolve(stripped);
}

/** Helper for docs / tests. */
export function fileBlobEndpoint(absDir: string): string {
  return pathToFileURL(absDir).href;
}

async function walkFsFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    const full = path.join(dir, name);
    const s = await stat(full).catch(() => null);
    if (!s) continue;
    if (s.isDirectory()) out.push(...(await walkFsFiles(full)));
    else out.push(full);
  }
  return out;
}
