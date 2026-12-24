import { env } from './config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { Registry, collectDefaultMetrics, Histogram, Gauge } from '@prometheus-io/client';
import blogs from './routes/blog.routes.js';
import auth from './routes/auth.routes.js';
import newsletter from './utils/newsletter.js';
import rss from './routes/rss.routes.js';
import errorHandler from './middlewares/error.middleware.js';
const app = express();
const registry = new Registry();
collectDefaultMetrics({ register: registry });
const duration = new Histogram({
  name: 'http_seconds',
  help: 'Request duration',
  labelNames: ['status'],
  registers: [registry],
});
const ready = () => !app.locals.draining && mongoose.connection.readyState === 1;
new Gauge({
  name: 'mongodb_ready',
  help: 'Connected',
  registers: [registry],
  collect() {
    this.set(Number(ready()));
  },
});
app.set('trust proxy', env.NODE_ENV === 'production' ? 1 : false);
app.use(helmet());
app.get('/metrics', async (_, res) =>
  res.type(registry.contentType).send(await registry.metrics())
);
app.get('/live', (_, res) => res.json({ alive: true }));
app.get(['/health', '/api/health', '/ready'], (_, res) =>
  res.status(ready() ? 200 : 503).json({ ready: ready() })
);
app.use((req, res, next) => {
  const requestId = randomUUID(),
    end = duration.startTimer();
  res.set('X-Request-ID', requestId);
  res.once('finish', () => {
    const status = res.statusCode,
      seconds = end({ status });
    if (env.NODE_ENV !== 'test')
      console.log(JSON.stringify({ requestId, status, seconds, method: req.method }));
  });
  if (
    (req.headers.origin && req.headers.origin !== env.CLIENT_URL) ||
    (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      req.headers['sec-fetch-site'] === 'cross-site')
  )
    return res.status(403).json({ success: false, message: 'Forbidden' });
  next();
});
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
const limit = (limit) =>
  rateLimit({
    windowMs: 900000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests' },
  });
app.use('/api', limit(200));
app.use(express.json({ limit: '50kb' }), cookieParser());
app.use('/api/auth/login', limit(10));
app.use('/api/auth/register', limit(8));
app.use('/api/auth', auth);
app.use('/api/newsletter/subscribe', limit(5));
app.use('/api/newsletter', newsletter);
app.use('/api/rss', limit(30), rss);
app.use(['/api/blogs', '/api/posts'], blogs);
app.use((_, res) => res.status(404).json({ success: false, message: 'Not found' }));
app.use(errorHandler);
export default app;
