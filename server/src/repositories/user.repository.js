import User from '../models/User.js';
import { digest } from '../utils/jwt.js';
export const revoke = ({ id, session }) =>
  User.updateOne({ _id: id, session }, { $unset: { refreshToken: 1, session: 1 } });
export const store = (filter, tokens) =>
  User.findOneAndUpdate(filter, {
    $set: { session: tokens.session, refreshToken: digest(tokens.refreshToken) },
  }).select('name role');
