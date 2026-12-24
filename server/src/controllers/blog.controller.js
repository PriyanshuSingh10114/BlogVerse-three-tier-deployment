import Blog from '../models/Blog.js';
import { list, read, present, visible } from '../repositories/blog.repository.js';
import { article, pagination, id, owned, slug, toggle } from '../services/blog.service.js';
import { fail } from '../middlewares/error.middleware.js';
export async function getAllBlogs(req, res) {
  const result = await list(pagination.parse(req.query));
  res.json(req.baseUrl === '/api/posts' ? result.data : { success: true, ...result });
}
export async function facets(_, res) {
  const data = await Blog.aggregate([
    { $match: visible },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 100 },
  ]).option({ maxTimeMS: 2500 });
  res.json({ success: true, data });
}
async function send(res, blog) {
  if (!blog) fail(404);
  res.json({ success: true, data: await present(blog) });
}
export async function getBlogBySlug(req, res) {
  const key = req.params.slug;
  if (key.length > 200) fail(400);
  const query = id.safeParse(key).success ? { _id: key } : { slug: key };
  await send(res, await read({ ...visible, ...query }));
}
export async function createBlog(req, res) {
  const data = article.parse(req.body);
  const blog = await Blog.create({
    ...data,
    slug: slug(data.title),
    author: req.user.id,
    publishedAt: data.status === 'published' ? new Date() : null,
  });
  await send(res.status(201), await read({ _id: blog.id }));
}
export async function privateBlog(req, res) {
  await send(res, await owned(req));
}
export async function updateBlog(req, res) {
  const blog = await owned(req);
  const changes = article.partial().parse(req.body);
  if (changes.status === 'published' && blog.status !== 'published')
    changes.publishedAt = new Date();
  await Blog.updateOne({ _id: blog._id, isDeleted: false }, { $set: changes });
  await send(res, await read({ _id: blog._id }));
}
export async function deleteBlog(req, res) {
  const blog = await owned(req);
  await Blog.updateOne({ _id: blog._id }, { $set: { isDeleted: true, deletedAt: new Date() } });
  res.json({ success: true });
}
export async function toggleInteraction(req, res) {
  res.json({ success: true, action: await toggle(req) });
}
