import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
process.env.NODE_ENV = 'test';
process.env.DOTENV_CONFIG_PATH = 'missing.test.env';
delete process.env.EMAIL_USER;
delete process.env.EMAIL_PASS;
const { default: app } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const { seed } = await import('../seed.js');
const pwd = randomUUID();
let mongo, http, url;
before(async () => {
  mongo = await MongoMemoryServer.create({
    instance: { launchTimeout: 120000 },
    binary: { version: '8.0.12' },
    auth: {
      enable: true,
      customRootPwd: randomUUID(),
      extraUsers: [{ createUser: 'app', pwd, database: 'isolated', roles: ['readWrite'] }],
    },
  });
  await mongoose.connect(mongo.getUri('isolated'), {
    user: 'app',
    pass: pwd,
    authSource: 'isolated',
  });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  http = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => http.once('listening', resolve));
  url = 'http://127.0.0.1:' + http.address().port;
});
after(async () => {
  http?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});
async function call(path, status, body, headers = {}, method = body ? 'POST' : 'GET') {
  const r = await fetch(url + '/api/' + path, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const json = await r.json();
  assert.equal(r.status, status, path + ' ' + r.status);
  return { ...json, cookie: r.headers.get('set-cookie')?.split(';')[0] };
}
const input = { email: 'One@example.com', name: 'One', password: randomUUID() };
const bearer = (r) => ({ authorization: 'Bearer ' + r.data.accessToken });
test('parser errors, throttling, mail consent and liveness', async () => {
  const subscribe = 'newsletter/subscribe';
  await call(subscribe, 400, { email: {} });
  await call(subscribe, 400, { email: 23 });
  await call(subscribe, 503, { email: input.email });
  let text;
  app.locals.mail = {
    async sendMail(message) {
      assert.equal(text, undefined);
      text = message.text;
      return { accepted: [message.to] };
    },
  };
  for (let i = 0; i < 2; i++) await call(subscribe, 202, { email: input.email });
  await call(subscribe, 429, { email: input.email });
  const token = text.split('#confirm/')[1].split('\n')[0];
  for (const action of ['confirm', 'unsubscribe'])
    await call('newsletter/' + action, 200, { token });
  await call('health', 200);
  assert.match(await (await fetch(url + '/metrics')).text(), /mongodb_ready 1/);
});
test('authentication, strict DTOs, private drafts, ownership and atomic session rotation', async () => {
  await call('auth/register', 400, { ...input, role: 'admin' });
  await call('auth/register', 400, { ...input, password: 'x'.repeat(73) });
  await call('auth/register', 201, input);
  await call('auth/register', 409, { ...input, email: input.email.toLowerCase() });
  const login = await call('auth/login', 200, { email: input.email, password: input.password });
  const owner = bearer(login);
  const other = bearer(await call('auth/register', 201, { ...input, email: 'two@example.com' }));
  const body = {
    title: 'Concurrency',
    excerpt: 'Intro',
    image: '/Images/blog-1.webp',
    tags: ['Code'],
    content: 'Actual body',
  };
  await call('blogs', 401, body);
  await call('blogs', 401, body, { authorization: 'Bearer broken' });
  const expired = jwt.sign(
    { id: randomUUID(), session: randomUUID(), purpose: 'access' },
    env.JWT_SECRET,
    { issuer: 'blogverse', audience: 'blogverse-api', expiresIn: -1 }
  );
  await call('blogs', 401, body, { authorization: 'Bearer ' + expired });
  await call('blogs', 400, { ...body, viewsCount: 90 }, owner);
  await call('blogs', 400, { ...body, title: { $ne: null } }, owner);
  const { data } = await call('blogs', 201, body, owner);
  const path = 'blogs/' + data._id;
  await call(path, 404);
  await call('blogs/' + data.slug, 404);
  await call('blogs?status=draft', 400);
  await call('blogs/mine/' + data._id, 403, undefined, other);
  await call('blogs/mine/' + data._id, 200, undefined, owner);
  await call(path, 403, undefined, other, 'DELETE');
  await call(path + '/interaction', 404, { type: 'like' }, owner);
  await call(path, 200, { status: 'published' }, owner, 'PATCH');
  assert.equal((await call('blogs?search=Concurrency&limit=1', 200)).data.length, 1);
  await Promise.all(
    [1, 2, 3, 4].map(() => call(path + '/interaction', 200, { type: 'like' }, owner))
  );
  assert.equal((await call(path, 200)).data.likesCount, 0);
  await call(path, 200, undefined, owner, 'DELETE');
  await call(path, 404);
  await call('auth/refresh', 403, {}, { cookie: login.cookie, origin: 'https://other.invalid' });
  const rotated = await call('auth/refresh', 200, {}, { cookie: login.cookie });
  assert.notEqual(login.cookie, rotated.cookie);
  await call('auth/refresh', 401, {}, { cookie: login.cookie });
  await call('auth/refresh', 401, {}, { cookie: rotated.cookie });
  await call('blogs', 401, body, owner);
  const again = await call('auth/login', 200, { email: input.email, password: input.password });
  await call('auth/logout', 200, {}, { cookie: again.cookie });
  await call('blogs', 401, body, bearer(again));
});
test('RSS allowlist, deduplication and failure', async () => {
  await call('rss/constructor', 404);
  app.locals.fetchFeed = async () =>
    '<rss version="2.0"><channel><item><title>T</title><link>https://example.org</link><pubDate>2025-01-01</pubDate></item></channel></rss>';
  assert.equal((await call('rss/news', 200)).items.length, 1);
  app.locals.fetchFeed = async () => {
    throw Error();
  };
  await call('rss/business', 503);
});
test('seed, index and bounded local read workload', async () => {
  await seed();
  const n = await call('posts', 200);
  await seed();
  assert.ok(n[0]._id);
  assert.deepEqual(await call('posts', 200), n);
  const plan = await mongoose.models.Blog.find({ status: 'published', isDeleted: false })
    .sort({ publishedAt: -1, _id: -1 })
    .limit(12)
    .explain('executionStats');
  console.log('plan', plan.executionStats.totalDocsExamined, plan.executionStats.totalKeysExamined);
  const times = [],
    start = performance.now(),
    cpu = process.cpuUsage();
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let i = 0; i < 20; i++) {
        const t = performance.now();
        await call('blogs?limit=5', 200);
        times.push(performance.now() - t);
      }
    })
  );
  times.sort((a, b) => a - b);
  console.log(
    'latency ms',
    times[39],
    times[75],
    times[79],
    'rps',
    80000 / (performance.now() - start),
    'cpu',
    process.cpuUsage(cpu),
    'rss',
    process.memoryUsage().rss
  );
  app.locals.draining = true;
  await call('health', 503);
});

test('readiness fails closed and authorized records survive restart', async () => {
  app.locals.draining = false;
  const count = await mongoose.models.Blog.countDocuments();
  assert.ok(count > 0);
  await mongoose.disconnect();
  await mongo.stop({ doCleanup: false, force: false });
  await call('health', 503);
  assert.equal((await fetch(url + '/live')).status, 200);
  await mongo.start(true);
  const uri = mongo.getUri('isolated');
  const anonymous = await mongoose.createConnection(uri, { autoCreate: false }).asPromise();
  try {
    await assert.rejects(anonymous.db.collection('blogs').findOne(), { code: 13 });
  } finally {
    await anonymous.close();
  }
  await mongoose.connect(uri, { user: 'app', pass: pwd, authSource: 'isolated' });
  await call('health', 200);
  assert.equal(await mongoose.models.Blog.countDocuments(), count);
});
