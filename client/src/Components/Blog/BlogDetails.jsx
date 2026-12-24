import { useParams, Link } from 'react-router-dom';
import { useApi } from '../../api';
export default function BlogDetails() {
  const { id } = useParams();
  const { data, loading, error } = useApi('blogs/' + encodeURIComponent(id));
  if (!data)
    return (
      <section className="p-16 text-center" role="status">
        {loading ? 'Loading article...' : error === 'Not found' ? 'Article not found' : error}{' '}
        <Link to="/">Home</Link>
      </section>
    );
  return (
    <article className="mx-auto max-w-3xl p-6 py-16 break-words">
      <meta property="og:image" content={new URL(data.image,location.origin).href}/><meta property="og:url" content={location.origin+"/blog/"+data.slug}/><title>{data.title + ' | BlogVerse'}</title>
      <link rel="canonical" href={location.origin + '/blog/' + data.slug} />
      <meta name="description" content={data.excerpt} />
      <h1 className="text-4xl font-bricolage font-bold">{data.title}</h1>
      <p className="my-5">
        {data.author} · {new Date(data.publishedAt).toLocaleDateString()}
      </p>
      <img width="960" height="540" src={data.image} alt="" className="w-full rounded-xl" />
      <p className="whitespace-pre-wrap text-lg leading-8 my-8">{data.content}</p>
      {data.tags.map((tag) => (
        <Link key={tag} className="mr-4 underline" to={'/categories/' + encodeURIComponent(tag)}>
          #{tag}
        </Link>
      ))}
    </article>
  );
}
