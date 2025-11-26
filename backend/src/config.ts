import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string().min(16),
  ROUND_DURATION: z.coerce.number().positive().default(60),
  COOLDOWN_DURATION: z.coerce.number().positive().default(30),
  PORT: z.coerce.number().positive().default(3000),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = parsed.data;
