import { env } from './src/config/env.js';
import mongoose from 'mongoose';
import Blog from './src/models/Blog.js';
import { article } from './src/services/blog.service.js';
import sample from './src/data/blogs.json' with { type: 'json' };
import { articles2027 } from './src/data/articles2027.js';
import { digest } from './src/utils/jwt.js';

export async function seed(legacy = false) {
  const rows = legacy ? mongoose.connection.collection('posts').find({}).batchSize(100) : sample;
  let skipped = 0;
  for await (const row of rows) {
    const publishedAt = new Date(row.publishedAt || row.date || row.createdAt);
    const parsed = article.safeParse({
      title: row.title,
      content: row.content || (!legacy ? row.excerpt : undefined),
      excerpt: row.excerpt,
      image: row.image?.replace?.('../Images/', '/Images/'),
      tags: row.tags,
      status: legacy ? 'draft' : 'published',
    });
    if (!parsed.success || !Number.isFinite(+publishedAt) || row.isDeleted) {
      skipped++;
      continue;
    }
    const slug = (legacy ? 'legacy-' : 'sample-') + digest(String(row._id || row.title));
    const byline = typeof row.author === 'string' ? row.author.slice(0, 80) : 'BlogVerse';
    await Blog.updateOne(
      { slug },
      {
        $setOnInsert: {
          ...parsed.data,
          slug,
          byline,
          author: new mongoose.Types.ObjectId(digest(byline).slice(0, 24)),
          publishedAt,
          createdAt: publishedAt,
          updatedAt: new Date(),
        },
      },
      { upsert: true, timestamps: false }
    );
  }
  return { skipped };
}

export async function seed2027(dryRun = false) {
  let inserted = 0;
  let existing = 0;
  let skipped = 0;
  for (const row of articles2027) {
    const publishedAt = new Date(row.publishedAt);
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
    if (!parsed.success || !Number.isFinite(+publishedAt)) {
      skipped++;
      continue;
    }
    if (dryRun) {
      inserted++;
      continue;
    }
    const byline = String(row.authorName || 'BlogVerse Editorial').slice(0, 80);
    const res = await Blog.updateOne(
      { slug: row.slug },
      {
        $setOnInsert: {
          ...parsed.data,
          slug: row.slug,
          byline,
          author: new mongoose.Types.ObjectId(digest(byline).slice(0, 24)),
          publishedAt,
          updatedContentAt: row.updatedContentAt ? new Date(row.updatedContentAt) : null,
          isDemo: true,
          isDeleted: false,
          createdAt: publishedAt,
          updatedAt: new Date(),
        },
      },
      { upsert: true, timestamps: false }
    );
    if (res.upsertedCount > 0) inserted++;
    else existing++;
  }
  return { inserted, existing, skipped, total: articles2027.length };
}

if (import.meta.main) {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  if (args.has('--2027') && dryRun) {
    console.log({ dryRun: true, ...(await seed2027(true)) });
  } else {
    if (
      env.NODE_ENV === 'production' ||
      !/^mongodb:\/\/(localhost|127\.0\.0\.1)[:/]/.test(env.MONGODB_URI)
    )
      throw Error('Local database only');
    await mongoose.connect(env.MONGODB_URI);
    try {
      await Blog.init();
      console.log(args.has('--2027') ? await seed2027(false) : await seed(args.has('--legacy')));
    } finally {
      await mongoose.disconnect();
    }
  }
}
