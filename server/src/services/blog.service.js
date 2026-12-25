import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import Blog from '../models/Blog.js';
import Interaction from '../models/Interaction.js';
import { fail } from '../middlewares/error.middleware.js';
import { read, visible } from '../repositories/blog.repository.js';
const text = (n) => z.string().trim().min(1).max(n);
const image = text(2048).refine(
  (v) =>
    /^\/Images\/[a-z0-9-]+\.(webp|jpg|png)$/.test(v) ||
    z.url({ protocol: /^https$/ }).safeParse(v).success
);
export const article = z.strictObject({
  title: text(160),
  excerpt: text(500),
  content: text(40000),
  image,
  tags: z.array(text(40)).max(10),
  status: z.enum(['draft', 'published']).optional(),
  category: text(60).optional(),
  imageAlt: z.string().trim().max(240).optional(),
  readingTime: z.number().int().min(1).max(60).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  metaDescription: z.string().trim().max(240).optional(),
});
export const pagination = z.strictObject({
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(25).default(12),
  tag: text(40).optional(),
  category: text(60).optional(),
  search: text(100).optional(),
});
export const id = z.string().regex(/^[a-f\d]{24}$/i);
export const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + randomUUID();
export async function owned(req) {
  const blog = await read({ _id: id.parse(req.params.id) });
  if (!blog) fail(404);
  if (req.user.role !== 'admin' && String(blog.author?._id) !== req.user.id) fail(403);
  return blog;
}
export async function toggle(req) {
  const blog = id.parse(req.params.id);
  const { type } = z.strictObject({ type: z.enum(['like', 'bookmark']) }).parse(req.body);
  if (!(await Blog.exists({ ...visible, _id: blog }))) fail(404);
  const key = { user: req.user.id, blog, type };
  for (let attempt = 0; attempt < 5; attempt++) {
    if (await Interaction.findOneAndDelete(key)) return 'removed';
    try {
      await Interaction.create(key);
      return 'added';
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
  }
  fail(409);
}
