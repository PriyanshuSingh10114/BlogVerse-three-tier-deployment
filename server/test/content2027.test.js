import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { articles2027, getCategoryDistribution } from '../src/data/articles2027.js';
import { article } from '../src/services/blog.service.js';

test('2027 content library has 50 unique validated articles matching strict Zod schema', () => {
  assert.equal(articles2027.length, 50);
  const slugs = new Set(articles2027.map((a) => a.slug));
  assert.equal(slugs.size, 50);

  const dist = getCategoryDistribution();
  assert.equal(Object.keys(dist).length, 8);
  assert.equal(
    Object.values(dist).reduce((sum, n) => sum + n, 0),
    50
  );

  for (const row of articles2027) {
    const parsed = article.safeParse({
      title: row.title,
      excerpt: row.excerpt,
      content: row.content,
      image: row.image,
      tags: row.tags,
      status: 'published',
      category: row.category,
      imageAlt: row.imageAlt,
      readingTime: row.readingTime,
      seoTitle: row.seoTitle,
      metaDescription: row.metaDescription,
    });
    assert.equal(
      parsed.success,
      true,
      `Schema validation failed for ${row.slug}: ${JSON.stringify(parsed.error?.issues)}`
    );

    const imgFile = path.resolve(process.cwd(), '../client/public', row.image.replace(/^\//, ''));
    assert.equal(fs.existsSync(imgFile), true, `Missing image file: ${imgFile}`);
  }
});

test('sitemap.xml and robots.txt exist and reference valid structure', () => {
  const robots = fs.readFileSync(path.resolve(process.cwd(), '../client/public/robots.txt'), 'utf8');
  const sitemap = fs.readFileSync(
    path.resolve(process.cwd(), '../client/public/sitemap.xml'),
    'utf8'
  );
  assert.match(robots, /Sitemap:/);
  assert.match(sitemap, /<urlset/);
  assert.ok((sitemap.match(/<url>/g) || []).length >= 50);
});
