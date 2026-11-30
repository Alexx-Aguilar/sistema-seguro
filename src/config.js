import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1),
  DATABASE_SSL: z.enum(['true', 'false']).default('false'),
  SESSION_SECRET: z.string().min(32),
  DATA_ENCRYPTION_KEY: z.string().min(1),
  ALLOWED_ORIGIN: z.string().url(),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info')
}).superRefine((value, ctx) => {
  try {
    if (Buffer.from(value.DATA_ENCRYPTION_KEY, 'base64').length !== 32) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['DATA_ENCRYPTION_KEY'], message: 'Must decode to exactly 32 bytes' });
    }
  } catch { ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['DATA_ENCRYPTION_KEY'], message: 'Must be valid base64' }); }
});

export const config = schema.parse(process.env);
