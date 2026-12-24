import { env } from './src/config/env.js';
import mongoose from 'mongoose';
import Blog from './src/models/Blog.js';
import { article } from './src/services/blog.service.js';
import sample from './src/data/blogs.json' with { type: 'json' };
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
if (import.meta.main) {
  if (
    env.NODE_ENV === 'production' ||
    !/^mongodb:\/\/(localhost|127\.0\.0\.1)[:/]/.test(env.MONGODB_URI)
  )
    throw Error('Local database only');
  await mongoose.connect(env.MONGODB_URI);
  try {
    await Blog.init();
    console.log(await seed(process.argv.includes('--legacy')));
  } finally {
    await mongoose.disconnect();
  }
}
