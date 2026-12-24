import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
process.env.NODE_ENV = 'test';
process.env.DOTENV_CONFIG_PATH = 'missing.test.env';
const { verify, issue } = await import('../src/utils/jwt.js');
const { pagination, article } = await import('../src/services/blog.service.js');
test('configuration rejects absent and reused production keys', () => {
  const key = randomUUID();
  for (const pair of [{}, { JWT_SECRET: key, JWT_REFRESH_SECRET: key }]) {
    const result = spawnSync(process.execPath, ['src/config/env.js'], {
      env: {
        ...pair,
        NODE_ENV: 'production',
        CLIENT_URL: 'https://example.org',
        MONGODB_URI: 'mongodb://app:' + randomUUID() + '@localhost/staging',
        DOTENV_CONFIG_PATH: 'missing.test.env',
      },
      encoding: 'utf8',
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Invalid server configuration/);
    assert.ok(!result.stderr.includes(key));
  }
});
test('access cannot substitute for refresh', () => {
  const { accessToken, refreshToken } = issue(randomUUID());
  assert.throws(() => verify(accessToken, 'refresh'), { status: 401 });
  assert.throws(() => verify(refreshToken, 'access'), { status: 401 });
});
test('strict article and bounded query contract', () => {
  for (const input of [
    { page: -1 },
    { limit: 1000 },
    { search: { $gt: 0 } },
    { status: 'published' },
  ])
    assert.equal(pagination.safeParse(input).success, false);
  const post = {
    title: 'A',
    image: 'https://example.org/a.png',
    tags: ['Tech'],
    excerpt: 'Intro',
    content: 'Story',
  };
  assert.ok(article.safeParse(post).success);
  for (const extra of [
    { image: 'javascript:invalid' },
    { author: 'someone' },
    { isDeleted: true },
    { likesCount: 4 },
  ])
    assert.equal(article.safeParse({ ...post, ...extra }).success, false);
});
