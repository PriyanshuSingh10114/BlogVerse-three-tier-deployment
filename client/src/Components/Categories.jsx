import { Link } from 'react-router-dom';
import { useApi } from '../api';
import Seo from './Seo';

export default function Categories() {
  const { data = [], loading, error } = useApi('blogs/tags/counts');
  return (
    <section className="px-4 sm:px-[8%] lg:px-[12%] py-16">
      <Seo
        title="Categories | BlogVerse"
        description="Browse BlogVerse articles by topic and category."
      />
      <h1 className="text-4xl font-bricolage font-bold mb-8">Categories</h1>
      <p role="status" className="text-gray-600 dark:text-gray-400 mb-4">
        {error || (loading ? 'Loading...' : !data.length ? 'No categories yet.' : '')}
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map(({ _id, count }) => (
          <Link
            className="p-6 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:shadow-lg transition flex items-center justify-between text-xl font-semibold hover:text-yellow-700 dark:hover:text-yellow-400"
            key={_id}
            to={'/categories/' + encodeURIComponent(_id)}
          >
            <span>{_id}</span>
            <span className="text-sm font-normal text-gray-600 dark:text-gray-400">
              {count} {count === 1 ? 'post' : 'posts'}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
