import { verify } from '../utils/jwt.js';
import User from '../models/User.js';
import { fail } from './error.middleware.js';
export async function protect(req, _res, next) {
  const { id, session } = verify(/^Bearer (\S+)$/.exec(req.headers.authorization)?.[1], 'access');
  req.user = await User.findOne({ _id: id, session }).select('name role');
  if (!req.user) fail(401);
  next();
}
export const authorize =
  (...roles) =>
  (req, _res, next) =>
    roles.includes(req.user.role) ? next() : fail(403);
