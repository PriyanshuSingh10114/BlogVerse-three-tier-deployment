import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApi } from '../api';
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
    <section className="px-[8%] py-16">
      <title>{heading + ' | BlogVerse'}</title>
      <h1 className="text-4xl font-bold mb-8">{heading}</h1>
      <p role="status">
        {error || (loading ? 'Loading...' : !data.length ? 'No stories yet.' : '')}
      </p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((b) => (
          <Link key={b._id} to={'/blog/' + b._id} className="rounded-xl border p-4">
            <img
              loading="lazy"
              width="640"
              height="360"
              className="w-full aspect-video object-cover rounded-lg"
              alt=""
              src={b.image}
            />
            <h2 className="my-3 font-bold text-xl">{b.title}</h2>
            {b.author} · {new Date(b.publishedAt).toLocaleDateString()}
            <p>{b.excerpt}</p>
          </Link>
        ))}
      </div>
      {page > 1 && (
        <button className="p-4" onClick={() => set({ page: page - 1 })}>
          Previous
        </button>
      )}
      {hasMore && (
        <button className="p-4" onClick={() => set({ page: page + 1 })}>
          Next
        </button>
      )}
    </section>
  );
}
