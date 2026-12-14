import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1).default('redis://127.0.0.1:6379'),
  PORT: z.coerce.number().int().positive().default(4000),
  COOKIE_SECRET: z.string().min(1).default('dev-change-me'),
  APP_ORIGIN: z.string().url().default('http://localhost:3000'),
  /** Browser-facing API prefix (/v1). Must match NEXT_PUBLIC_API_BASE when tunneled. */
  PUBLIC_API_BASE: z.string().url().default('http://localhost:4000/v1'),
  PREVIEW_ORIGIN: z.string().url().default('http://localhost:5173'),
  SITES_HOST_SUFFIX: z.string().min(1).default('sites.localhost'),
  BLOB_ENDPOINT: z.string().optional().default(''),
  BLOB_ACCESS_KEY_ID: z.string().optional().default(''),
  BLOB_SECRET_ACCESS_KEY: z.string().optional().default(''),
  BLOB_BUCKET: z.string().min(1).default('atoms-sites'),
  MAIL_DRIVER: z.enum(['stub', 'resend']).default('stub'),
  MODEL_PROVIDER: z.enum(['deepseek', 'gemini']).default('deepseek'),
  DEEPSEEK_API_KEY: z.string().optional().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  return envSchema.parse(config);
}
