import { Link } from 'react-router-dom';
import { useApi } from '../api';
export default function Categories() {
  const { data = [], loading, error } = useApi('blogs/tags/counts');
  return (
    <section className="px-[8%] py-16">
      <h1 className="text-4xl font-bold mb-8">Categories</h1>
      <p role="status">
        {error || (loading ? 'Loading...' : !data.length ? 'No categories yet.' : '')}
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        {data.map(({ _id, count }) => (
          <Link
            className="p-6 rounded-xl border text-xl hover:text-yellow-600"
            key={_id}
            to={'/categories/' + encodeURIComponent(_id)}
          >
            {_id} ({count})
          </Link>
        ))}
      </div>
    </section>
  );
}
