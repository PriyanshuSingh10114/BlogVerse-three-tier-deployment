import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { seed } from './seed.js';
import app from './src/app.js';
if (process.env.NODE_ENV !== 'test') throw Error('Test only');
const db = await MongoMemoryServer.create({
  instance: { launchTimeout: 120000 },
  binary: { version: '8.0.12' },
});
await mongoose.connect(db.getUri('browser'));
await mongoose.models.Blog.init();
await seed();
app.locals.mail = {
  async sendMail({ to }) {
    return { accepted: [to] };
  },
};
app.locals.fetchFeed = async () =>
  '<rss version="2.0"><channel><item><title>Test headline</title><link>https://example.org</link><pubDate>2025-01-01</pubDate></item></channel></rss>';
const server = app.listen(5000, '127.0.0.1');
async function close() {
  server.close();
  await mongoose.disconnect();
  await db.stop();
  process.exit();
}
process.once('SIGTERM', close);
process.once('SIGINT', close);
