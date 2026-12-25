import Blog from '../models/Blog.js';
import Interaction from '../models/Interaction.js';
export const visible = { status: 'published', isDeleted: false };
export const fields =
  'title excerpt image imageAlt tags category slug author byline publishedAt updatedContentAt readingTime seoTitle metaDescription createdAt viewsCount status';
export async function present(row) {
  return (await summarize([row]))[0];
}
async function summarize(rows) {
  const groups = await Interaction.aggregate([
    { $match: { blog: { $in: rows.map((b) => b._id) } } },
    { $group: { _id: { blog: '$blog', type: '$type' }, total: { $sum: 1 } } },
  ]).option({ maxTimeMS: 2000 });
  const counts = new Map(groups.map((g) => [g._id.blog + ':' + g._id.type, g.total]));
  return rows.map((row) => ({
    ...row,
    author: row.byline || row.author?.name || 'BlogVerse',
    publishedAt: row.publishedAt || row.createdAt,
    likesCount: counts.get(row._id + ':like') || 0,
    bookmarksCount: counts.get(row._id + ':bookmark') || 0,
  }));
}
export const read = (query) =>
  Blog.findOne(query)
    .select(fields + ' content')
    .populate('author', 'name')
    .lean()
    .maxTimeMS(2000);
export async function list({ tag, category, search, page, limit }) {
  const query = {
    ...visible,
    ...(tag && { tags: tag }),
    ...(category && { category }),
    ...(search && { $text: { $search: search } }),
  };
  const rows = await Blog.find(query)
    .sort({ publishedAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit + 1)
    .select(fields)
    .populate('author', 'name')
    .lean()
    .maxTimeMS(2500);
  return {
    data: await summarize(rows.slice(0, limit)),
    page,
    hasMore: rows.length > limit,
  };
}
