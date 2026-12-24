import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { digest } from './jwt.js';
import { fail } from '../middlewares/error.middleware.js';
const Subscription = mongoose.model(
  'Subscription',
  new mongoose.Schema({
    email: { type: String, unique: true },
    code: String,
    active: Boolean,
    expires: { type: Date, expires: 0 },
  })
);
export const mail = env.EMAIL_USER
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
      connectionTimeout: 5000,
      socketTimeout: 10000,
    })
  : null;
const router = Router();
router.post('/subscribe', async (req, res) => {
  const { email } = z
    .strictObject({ email: z.string().trim().toLowerCase().pipe(z.email().max(254)) })
    .parse(req.body);
  const transport = req.app.locals.mail ?? mail;
  if (!transport) fail(503);
  const token = randomBytes(32).toString('hex'),
    code = digest(token);
  try {
    await Subscription.create({
      email,
      code,
      active: false,
      expires: new Date(Date.now() + 86400000),
    });
  } catch (error) {
    if (error.code === 11000) return res.status(202).json({ success: true });
    throw error;
  }
  const url = env.CLIENT_URL + '/newsletter#';
  try {
    const receipt = await transport.sendMail({
      from: env.EMAIL_USER,
      to: email,
      subject: 'BlogVerse subscription',
      text: 'Confirm ' + url + 'confirm/' + token + '\nUnsubscribe ' + url + 'unsubscribe/' + token,
    });
    if (!receipt.accepted?.length) fail(503);
  } catch {
    await Subscription.deleteOne({ email, code, active: false });
    fail(503);
  }
  res.status(202).json({ success: true });
});
for (const action of ['confirm', 'unsubscribe'])
  router.post('/' + action, async (req, res) => {
    const code = digest(
      z
        .string()
        .regex(/^[a-f0-9]{64}$/)
        .parse(req.body?.token)
    );
    if (action === 'confirm') {
      const result = await Subscription.updateOne(
        { code, expires: { $gt: new Date() } },
        { $set: { active: true }, $unset: { expires: 1 } }
      );
      if (!result.matchedCount) fail(404);
    } else await Subscription.deleteOne({ code });
    res.json({ success: true });
  });
export default router;
