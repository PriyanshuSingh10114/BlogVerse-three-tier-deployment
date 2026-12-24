import { Link } from 'react-router-dom';
import { useApi } from '../api';
export default function Tags() {
  const { data = [], error, loading } = useApi('blogs/tags/counts');
  return (
    <section className="px-[8%] py-16">
      <h1 className="text-4xl font-bold mb-8">Tags</h1>
      <p role="status">{error || (loading ? 'Loading...' : '')}</p>
      <div className="grid gap-6 md:grid-cols-3">
        {['Business', 'Technology', 'Startups', 'Sports', 'News', 'Trends', 'Management'].map(
          (name) => (
            <div key={name} className="p-6 border rounded-xl">
              <Link className="text-xl font-bold" to={'/tags/' + name.toLowerCase()}>
                #{name} · RSS
              </Link>
              {!error && !loading && (
                <Link className="block underline mt-4" to={'/categories/' + name}>
                  {data.find((t) => t._id === name)?.count || 0} local stories
                </Link>
              )}
            </div>
          )
        )}
      </div>
    </section>
  );
}
