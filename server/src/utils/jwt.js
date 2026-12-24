import jwt from 'jsonwebtoken';
import { randomUUID, createHash } from 'node:crypto';
import { env } from '../config/env.js';
import { fail } from '../middlewares/error.middleware.js';
const options = { issuer: 'blogverse', audience: 'blogverse-api' };
const key = (purpose) => (purpose === 'access' ? env.JWT_SECRET : env.JWT_REFRESH_SECRET);
export const digest = (s) => createHash('sha256').update(s).digest('hex');
export function issue(id, session = randomUUID()) {
  const sign = (purpose, expiresIn) =>
    jwt.sign({ id, session, purpose }, key(purpose), {
      ...options,
      algorithm: 'HS256',
      expiresIn,
      jwtid: randomUUID(),
    });
  return { session, accessToken: sign('access', '15m'), refreshToken: sign('refresh', '7d') };
}
export function verify(token, purpose) {
  try {
    const claims = jwt.verify(token, key(purpose), { ...options, algorithms: ['HS256'] });
    if (claims.purpose === purpose && claims.exp && claims.session && claims.id) return claims;
  } catch {
    /* uniform response */
  }
  fail(401);
}
