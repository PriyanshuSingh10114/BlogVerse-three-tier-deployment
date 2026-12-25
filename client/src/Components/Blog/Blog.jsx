import { Link } from 'react-router-dom';
import { useApi } from '../../api';
import about from '../../assets/about.png';
import figma from '../../assets/figma.png';
import notion from '../../assets/notion.png';
import ps from '../../assets/ps.png';
import AI from '../../assets/AI.png';
import SmartImage from '../SmartImage';
import { formatBlogDate, getReadingTime } from '../../utils/blogHelpers';

function Blog({ stories }) {
  const { data: blogs = [], loading, error, hasMore } = stories;
  const { data: topics = [] } = useApi('blogs/tags/counts');

  return (
    <div className="px-4 sm:px-[8%] lg:px-[12%] py-10">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-8/12 p-2 sm:p-4 rounded-lg">
          {loading && (
            <div className="space-y-8" aria-label="Loading stories">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex flex-col md:flex-row gap-6 animate-pulse">
                  <div className="w-full md:w-1/2 h-[240px] rounded-xl bg-gray-200 dark:bg-zinc-800" />
                  <div className="w-full md:w-1/2 space-y-3 py-4">
                    <div className="h-4 w-28 rounded bg-gray-200 dark:bg-zinc-800" />
                    <div className="h-6 w-3/4 rounded bg-gray-200 dark:bg-zinc-800" />
                    <div className="h-4 w-full rounded bg-gray-200 dark:bg-zinc-800" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div role="alert" className="text-sm text-red-700 dark:text-red-400 mb-6 font-medium">
              {error}
            </div>
          )}

          {!loading && !error && !blogs.length && (
            <p className="text-gray-600 dark:text-gray-400 py-8">No stories yet.</p>
          )}

          {blogs.map((blog) => (
            <article
              key={blog._id}
              className="flex flex-col md:flex-row items-center gap-6 mb-10"
            >
              <div className="w-full md:w-1/2 overflow-hidden rounded-xl bg-gray-100 dark:bg-zinc-900">
                <Link to={`/blog/${blog._id}`}>
                  <SmartImage
                    width="600"
                    height="360"
                    src={blog.image}
                    alt={blog.imageAlt || blog.title}
                    className="rounded-xl w-full blog-img object-cover h-[240px] sm:h-[260px] transform transition-transform duration-500 ease-in-out hover:scale-105 cursor-pointer"
                  />
                </Link>
              </div>

              <div className="w-full md:w-1/2">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {blog.tags?.slice(0, 3).map((tag, _id) => (
                    <Link
                      key={_id}
                      to={`/categories/${encodeURIComponent(tag)}`}
                      className="bg-gray-100 dark:bg-gray-50/10 border border-[#83838380] text-xs font-semibold px-3 py-1 rounded-full text-gray-800 dark:text-gray-100 hover:border-yellow-600 transition"
                    >
                      {tag}
                    </Link>
                  ))}
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {getReadingTime(blog)} min read
                  </span>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                  <span className="font-semibold text-black dark:text-white">{blog.author}</span> on{' '}
                  {formatBlogDate(blog)}
                </p>

                <h2 className="text-xl font-bold font-bricolage mb-3">
                  <Link
                    to={`/blog/${blog._id}`}
                    className="hover:text-yellow-700 dark:hover:text-yellow-400 transition"
                  >
                    {blog.title}
                  </Link>
                </h2>

                <p className="mb-4 text-gray-700 dark:text-gray-300 line-clamp-3">{blog.excerpt}</p>

                <Link
                  to={`/blog/${blog._id}`}
                  className="inline-block px-6 py-2 rounded-lg bg-transparent border border-[#83838380] hover:bg-gray-100 dark:hover:bg-gray-50/15 font-medium transition duration-300 ease-in-out shadow-sm hover:shadow-md"
                >
                  Discover More
                </Link>
              </div>
            </article>
          ))}

          {hasMore && (
            <div className="pt-4">
              <Link
                to="/latest?page=2"
                className="inline-block px-7 py-2.5 rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold hover:opacity-90 transition"
              >
                More stories
              </Link>
            </div>
          )}
        </div>

        <aside className="w-full lg:w-4/12 p-2 sm:p-4 lg:sticky lg:top-[96px] h-full">
          {/* Box 1 */}
          <div className="bg-gray-50/70 dark:bg-gray-50/10 rounded-lg shadow-lg border border-[#83838380] p-4">
            <span className="uppercase text-[14px] text-gray-700 dark:text-gray-300">About</span>
            <div className="flex items-center my-3 gap-2">
              <img src={about} className="w-16 h-16 object-cover rounded-full p-1" alt="" />
              <div>
                <h3 className="font-bold">Ethan Caldwell</h3>
                <p className="uppercase text-[13px] text-gray-600 dark:text-gray-400">
                  Reflective Blogger
                </p>
              </div>
            </div>
            <p className="text-gray-700 dark:text-gray-300">
              Ethan Caldwell shares thoughtful insights and reflections on life, culture, and
              personal growth. His work explores the intersections of creativity and experience,
              offering readers unique perspectives.
            </p>
            <p className="font-bold my-3">
              <i className="bi bi-geo-alt-fill"></i> Paris, France
            </p>
          </div>

          <h2 className="uppercase my-5 font-bold font-bricolage">Featured Posts</h2>
          <div className="space-y-4">
            {blogs.slice(0, 3).map((b) => (
              <Link
                className="mini-slide block p-4 flex flex-col justify-end shadow-md"
                key={b._id}
                to={'/blog/' + b._id}
              >
                <img
                  src={b.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="hero-overlay absolute inset-0" aria-hidden="true" />
                <div className="relative text-white">
                  <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-black/55 mb-2">
                    {b.category || b.tags?.[0] || 'Featured'}
                  </span>
                  <p className="font-bold font-bricolage text-lg leading-snug">{b.title}</p>
                </div>
              </Link>
            ))}
          </div>

          {topics.length > 0 && (
            <div className="bg-gray-50/70 dark:bg-gray-50/10 rounded-lg shadow-lg border border-[#83838380] p-4 mt-8">
              <h2 className="uppercase text-[14px] tracking-wide text-gray-700 dark:text-gray-300 mb-3">
                Trending Topics
              </h2>
              {topics.slice(0, 6).map((t) => (
                <Link
                  className="flex justify-between py-2 border-b border-[#83838340] last:border-b-0 hover:text-yellow-700 dark:hover:text-yellow-400 transition"
                  key={t._id}
                  to={'/categories/' + encodeURIComponent(t._id)}
                >
                  <span>{t._id}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">({t.count})</span>
                </Link>
              ))}
            </div>
          )}

          {/* Box 3 */}
          <div className="bg-gray-50/70 dark:bg-gray-50/10 rounded-lg shadow-lg border border-[#83838380] p-4 mt-8">
            <span className="uppercase text-[14px] text-gray-700 dark:text-gray-300">
              Technologies
            </span>

            <div className="flex items-center gap-3 my-5">
              <img src={figma} className="w-11 rounded-lg" alt="" loading="lazy" />
              <div>
                <h2 className="font-bold text-lg">Figma</h2>
                <p className="font-[300] text-sm text-gray-700 dark:text-gray-300">
                  Collaborate and design interfaces in real-time.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 my-5">
              <img src={notion} className="w-11 rounded-lg" alt="" loading="lazy" />
              <div>
                <h2 className="font-bold text-lg">Notion</h2>
                <p className="font-[300] text-sm text-gray-700 dark:text-gray-300">
                  Organize, track, and collaborate on projects easily.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 my-5">
              <img src={ps} className="w-11 rounded-lg" alt="" loading="lazy" />
              <div>
                <h2 className="font-bold text-lg">Photoshop</h2>
                <p className="font-[300] text-sm text-gray-700 dark:text-gray-300">
                  Professional image and graphic editing tool.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 my-5">
              <img src={AI} className="w-11 rounded-lg" alt="" loading="lazy" />
              <div>
                <h2 className="font-bold text-lg">Illustrator</h2>
                <p className="font-[300] text-sm text-gray-700 dark:text-gray-300">
                  Create precise vector graphics and illustrations.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Blog;
