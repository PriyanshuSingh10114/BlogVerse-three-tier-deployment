import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import User from '../models/User.js';
import { issue, verify, digest } from '../utils/jwt.js';
import { store, revoke } from '../repositories/user.repository.js';
import { fail } from '../middlewares/error.middleware.js';
const password = z
  .string()
  .min(1)
  .refine((v) => Buffer.byteLength(v) <= 72);
const login = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password,
});
const registration = login.extend({
  name: z.string().trim().min(1).max(80),
  password: password.refine((v) => v.trim().length >= 12),
});
const dummy = bcrypt.hashSync(randomUUID(), 12);
export async function authenticate(body, register) {
  const input = (register ? registration : login).parse(body);
  const user = register
    ? await User.create(input)
    : await User.findOne({ email: input.email }).select('+password');
  if (!register && (!(await bcrypt.compare(input.password, user?.password ?? dummy)) || !user))
    fail(401);
  const tokens = issue(user.id);
  return { ...tokens, user: await store({ _id: user.id }, tokens) };
}
export async function rotate(token) {
  const claims = verify(token, 'refresh');
  const { id, session } = claims;
  const tokens = issue(id, session);
  const user = await store({ _id: id, session, refreshToken: digest(token) }, tokens);
  if (!user) {
    await revoke(claims);
    fail(401);
  }
  return { ...tokens, user };
}
