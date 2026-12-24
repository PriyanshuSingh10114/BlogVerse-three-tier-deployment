import 'dotenv/config';
import { z } from 'zod';
import { randomBytes } from 'node:crypto';
const production = process.env.NODE_ENV === 'production';
const secret = z
  .string()
  .min(32)
  .refine((s) => new Set(s).size >= 12 && !/example|change.?me|placeholder|your.secret/i.test(s));
const config = z
  .object({
    NODE_ENV: z.enum(['production', 'development', 'test']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    CLIENT_URL: z
      .url()
      .refine(
        (s) =>
          new URL(s).origin === s &&
          (production ? /^https:\/\/(?!localhost|127\.|\[::1\])/ : /^https?:/).test(s)
      )
      .default(production ? '' : 'http://localhost:5173'),
    MONGODB_URI: z
      .string()
      .regex(/^mongodb(\+srv)?:\/\//)
      .refine((s) => !production || /^mongodb(\+srv)?:\/\/(?!root:|admin:)[^:/]+:[^@/]+@/i.test(s)),
    JWT_SECRET: secret,
    JWT_REFRESH_SECRET: secret,
    EMAIL_USER: z.email().optional(),
    EMAIL_PASS: z.string().min(1).optional(),
  })
  .refine((v) => v.JWT_SECRET !== v.JWT_REFRESH_SECRET && !!v.EMAIL_USER === !!v.EMAIL_PASS);
const ephemeral = () => randomBytes(48).toString('hex');
const result = config.safeParse({
  ...(!production && {
    JWT_SECRET: ephemeral(),
    JWT_REFRESH_SECRET: ephemeral(),
    MONGODB_URI: 'mongodb://127.0.0.1/blogverse',
  }),
  ...process.env,
});
if (!result.success || (production && !process.env.CLIENT_URL))
  throw Error('Invalid server configuration');
export const env = Object.freeze(result.data);
