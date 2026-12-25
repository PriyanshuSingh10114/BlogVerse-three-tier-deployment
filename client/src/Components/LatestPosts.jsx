import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApi } from '../api';
import Seo from './Seo';
import SmartImage from './SmartImage';
import { formatBlogDate, getReadingTime } from '../utils/blogHelpers';

export default function LatestPosts() {
  const { category } = useParams(),
    [params, set] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const {
    data = [],
    error,
    loading,
    hasMore,
  } = useApi('blogs?' + new URLSearchParams({ page, ...(category && { tag: category }) }));
  const heading = category || 'Latest Posts';

  return (
    <section className="px-4 sm:px-[8%] lg:px-[12%] py-16">
      <Seo
        title={`${heading} | BlogVerse`}
        description={`Browse ${heading} articles on BlogVerse.`}
      />
      <h1 className="text-4xl font-bricolage font-bold mb-8">{heading}</h1>
      <p role="status" className="text-gray-600 dark:text-gray-400 mb-4">
        {error || (loading ? 'Loading...' : !data.length ? 'No stories yet.' : '')}
      </p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((b) => (
          <Link
            key={b._id}
            to={'/blog/' + b._id}
            className="group flex flex-col rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden hover:shadow-lg transition"
          >
            <div className="overflow-hidden shrink-0">
              <SmartImage
                width="640"
                height="360"
                className="w-full aspect-video object-cover group-hover:scale-105 transition duration-300"
                alt={b.imageAlt || b.title}
                src={b.image}
              />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
                <span className="font-semibold uppercase text-yellow-800 dark:text-yellow-500">
                  {b.category || b.tags?.[0] || 'Article'}
                </span>
                <span>{getReadingTime(b)} min read</span>
              </div>
              <h2 className="mb-2 font-bold font-bricolage text-xl">{b.title}</h2>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 flex-1 line-clamp-3">
                {b.excerpt}
              </p>
              <span className="text-xs text-gray-600 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-zinc-800">
                {b.author} · {formatBlogDate(b)}
              </span>
            </div>
          </Link>
        ))}
      </div>
      <div className="flex gap-4 mt-10">
        {page > 1 && (
          <button
            type="button"
            className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-zinc-700 font-semibold hover:bg-gray-100 dark:hover:bg-zinc-800"
            onClick={() => set({ page: page - 1 })}
          >
            Previous
          </button>
        )}
        {hasMore && (
          <button
            type="button"
            className="px-5 py-2.5 rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold hover:opacity-90"
            onClick={() => set({ page: page + 1 })}
          >
            Next
          </button>
        )}
      </div>
    </section>
  );
}
