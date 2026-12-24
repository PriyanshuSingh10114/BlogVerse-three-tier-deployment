import { authenticate, rotate } from '../services/auth.service.js';
import { verify } from '../utils/jwt.js';
import { revoke } from '../repositories/user.repository.js';
import { env } from '../config/env.js';
const cookie = {
  httpOnly: true,
  sameSite: 'strict',
  secure: env.NODE_ENV === 'production',
  path: '/api/auth',
};
function respond(res, { accessToken, refreshToken, user }, status = 200) {
  res
    .cookie('jwt', refreshToken, { ...cookie, maxAge: 604800000 })
    .status(status)
    .set('Cache-Control', 'no-store')
    .json({ success: true, data: { user, accessToken } });
}
export const register = async (req, res) => respond(res, await authenticate(req.body, true), 201);
export const login = async (req, res) => respond(res, await authenticate(req.body, false));
export const refresh = async (req, res) => respond(res, await rotate(req.cookies.jwt));
export async function logout(req, res) {
  res.clearCookie('jwt', cookie);
  if (req.cookies.jwt) await revoke(verify(req.cookies.jwt, 'refresh'));
  res.json({ success: true });
}
