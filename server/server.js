import { env } from './src/config/env.js';
import mongoose from 'mongoose';
import app from './src/app.js';
try {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000, maxPoolSize: 20 });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  const http = app.listen(env.PORT, () => console.log(JSON.stringify({ event: 'listening' })));
  http.requestTimeout = 15000;
  http.headersTimeout = 10000;
  http.setTimeout(30000);
  function shutdown() {
    app.locals.draining = true;
    setTimeout(() => process.exit(1), 25000).unref();
    http.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  }
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, shutdown);
} catch {
  console.error('Database initialization failed');
  process.exit(1);
}
