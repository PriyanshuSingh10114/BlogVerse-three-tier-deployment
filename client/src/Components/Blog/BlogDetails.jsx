import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApi } from '../../api';
import Seo from '../Seo';
import SmartImage from '../SmartImage';
import MarkdownContent from '../MarkdownContent';
import {
  extractHeadings,
  formatBlogDate,
  getBlogId,
  getReadingTime,
  isBookmarked,
  toggleBookmark,
} from '../../utils/blogHelpers';

export default function BlogDetails() {
  const { id } = useParams();
  const { data, loading, error } = useApi('blogs/' + encodeURIComponent(id));
  const { data: allBlogs = [] } = useApi('blogs?limit=12');
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    if (data) {
      setBookmarked(isBookmarked(getBlogId(data)));
      window.scrollTo(0, 0);
    }
  }, [data]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headings = useMemo(() => extractHeadings(data?.content || ''), [data?.content]);

  const related = useMemo(() => {
    if (!data) return [];
    const currentId = String(data._id);
    const tagSet = new Set((data.tags || []).map((t) => t.toLowerCase()));
    return allBlogs
      .filter((item) => String(item._id) !== currentId)
      .map((item) => {
        let score = 0;
        if (data.category && item.category === data.category) score += 3;
        for (const t of item.tags || []) {
          if (tagSet.has(t.toLowerCase())) score += 1;
        }
        return { item, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.item);
  }, [allBlogs, data]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  if (!data) {
    return (
      <section className="p-16 text-center" role="status">
        {loading ? 'Loading article...' : error === 'Not found' ? 'Article not found' : error}{' '}
        <Link className="underline ml-2" to="/">
          Home
        </Link>
      </section>
    );
  }

  const readTime = getReadingTime(data);
  const canonicalUrl = `${location.origin}/blog/${data.slug || data._id}`;
  const absImg = new URL(data.image, location.origin).href;
  const shareUrl = encodeURIComponent(canonicalUrl);
  const shareTitle = encodeURIComponent(data.title);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: data.title,
        description: data.metaDescription || data.excerpt,
        image: absImg,
        datePublished: data.publishedAt,
        dateModified: data.updatedContentAt || data.publishedAt,
        author: { '@type': 'Person', name: data.author || 'BlogVerse' },
        publisher: { '@type': 'Organization', name: 'BlogVerse' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${location.origin}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: data.category || data.tags?.[0] || 'Articles',
            item: `${location.origin}/categories/${encodeURIComponent(
              data.category || data.tags?.[0] || 'Technology'
            )}`,
          },
          { '@type': 'ListItem', position: 3, name: data.title, item: canonicalUrl },
        ],
      },
    ],
  };

  return (
    <>
      <Seo
        title={data.seoTitle || `${data.title} | BlogVerse`}
        description={data.metaDescription || data.excerpt}
        image={data.image}
        type="article"
        canonical={canonicalUrl}
        jsonLd={jsonLd}
      />

      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="fixed top-0 left-0 h-1 bg-[#f4e005] z-[10000] transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          <Link to="/" className="hover:underline">
            Home
          </Link>
          <span className="mx-2">&gt;</span>
          <Link
            to={`/categories/${encodeURIComponent(data.category || data.tags?.[0] || 'Latest')}`}
            className="hover:underline"
          >
            {data.category || data.tags?.[0] || 'Articles'}
          </Link>
        </nav>

        <div className="flex flex-col lg:flex-row gap-10">
          <article className="w-full lg:flex-1 min-w-0 break-words">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bricolage font-bold leading-tight">
              {data.title}
            </h1>
            <p className="my-4 text-sm sm:text-base text-gray-600 dark:text-gray-400">
              <strong className="text-black dark:text-white">{data.author}</strong> ·{' '}
              {formatBlogDate(data)}
              {data.updatedContentAt && (
                <span> · Updated {formatBlogDate(data, 'updatedContentAt')}</span>
              )}{' '}
              · {readTime} min read
            </p>

            <SmartImage
              width="960"
              height="540"
              priority={true}
              src={data.image}
              alt={data.imageAlt || data.title}
              className="w-full aspect-video object-cover rounded-xl shadow-md mb-6"
            />

            <div className="flex flex-wrap items-center gap-3 mb-8">
              <button
                type="button"
                onClick={() => setBookmarked(toggleBookmark(data))}
                className={`px-4 py-2 rounded-lg border text-sm font-semibold inline-flex items-center gap-2 transition ${
                  bookmarked
                    ? 'bg-[#f4e005] text-black border-[#f4e005]'
                    : 'border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800'
                }`}
              >
                <i className={`bi ${bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`}></i>
                {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800 text-sm font-semibold inline-flex items-center gap-2 transition"
              >
                <i className={`bi ${copied ? 'bi-check2' : 'bi-link-45deg'}`}></i>
                {copied ? 'Link Copied' : 'Copy Link'}
              </button>

              <a
                href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800 text-sm inline-flex items-center gap-1.5"
              >
                <i className="bi bi-twitter-x"></i> Share
              </a>

              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800 text-sm inline-flex items-center gap-1.5"
              >
                <i className="bi bi-linkedin"></i> LinkedIn
              </a>
            </div>

            <div className="my-6">
              <MarkdownContent content={data.content} />
            </div>

            <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-zinc-800">
              {(data.tags || []).map((tag) => (
                <Link
                  key={tag}
                  className="px-3.5 py-1 rounded-full border border-gray-300 dark:border-zinc-700 text-sm hover:border-yellow-600 transition"
                  to={'/categories/' + encodeURIComponent(tag)}
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </article>

          {headings.length > 0 && (
            <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-[96px] h-full">
              <div className="rounded-xl border border-gray-200 dark:border-zinc-700 p-4 bg-gray-50/70 dark:bg-zinc-900/60">
                <h2 className="uppercase text-xs tracking-wider font-bold text-gray-700 dark:text-gray-300 mb-3">
                  On This Page
                </h2>
                <ul className="space-y-2 text-sm">
                  {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                      <a
                        href={`#${h.id}`}
                        className="text-gray-700 dark:text-gray-300 hover:text-yellow-700 dark:hover:text-yellow-400 transition"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>

        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-gray-200 dark:border-zinc-800">
            <h2 className="text-2xl font-bold font-bricolage mb-6">Related Articles</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item._id}
                  to={`/blog/${item._id}`}
                  className="group flex flex-col border border-gray-200 dark:border-zinc-700 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 hover:shadow-lg transition"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.imageAlt || item.title}
                    className="h-44 w-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-bold font-bricolage text-lg mb-2">{item.title}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-auto">
                      {formatBlogDate(item)} · {getReadingTime(item)} min read
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
