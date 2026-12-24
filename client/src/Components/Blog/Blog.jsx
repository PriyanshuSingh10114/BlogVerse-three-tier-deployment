import { useApi } from '../../api';

import about from '../../assets/about.png';

import figma from '../../assets/figma.png';
import notion from '../../assets/notion.png';
import ps from '../../assets/ps.png';
import AI from '../../assets/AI.png';
import { Link } from 'react-router-dom';
function Blog({ stories }) {
  const { data: blogs = [], loading, error, hasMore } = stories;
  const { data: topics = [] } = useApi('blogs/tags/counts');
  return (
    <div className="px-[8%] lg:px-[12%] py-10">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-8/12 p-4 rounded-lg">
          {loading && <div className="text-center py-10 text-gray-400">Loading stories...</div>}
          {error && <div className="text-xs text-gray-500 mb-4 italic">{error}</div>}
          {!loading && !error && !blogs.length && <p>No stories yet.</p>}
          {blogs.map((blog) => (
            <div key={blog._id} className="flex flex-col md:flex-row items-center gap-6 mb-10">
              <div className="w-full md:w-1/2 overflow-hidden rounded-xl">
                <Link to={`/blog/${blog._id}`}>
                  <img
                    loading="lazy"
                    width="600"
                    height="360"
                    src={blog.image}
                    alt={blog.title}
                    className="rounded-xl w-full blog-img object-cover h-[270px] transform transition-transform duration-500 ease-in-out hover:scale-105 cursor-pointer"
                  />
                </Link>
              </div>

              <div className="w-full md:w-2/3">
                <div className="flex flex-wrap gap-2 mb-3">
                  {blog.tags?.map((tag, _id) => (
                    <span
                      key={_id}
                      className="bg-gray-50/10 border border-[#83838380] text-xs font-semibold px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                  <span className="font-semibold">{blog.author}</span> on{' '}
                  {new Date(blog.publishedAt).toLocaleDateString()}
                </p>

                <h2 className="text-xl font-bold mb-3">{blog.title}</h2>

                <p className=" mb-4">{blog.excerpt}</p>

                <Link to={`/blog/${blog._id}`}>
                  <span className="px-6 py-2 rounded-lg bg-transparent border border-[#83838380] hover:bg-gray-50/15 font-medium transition duration-300 ease-in-out shadow-sm hover:shadow-md">
                    Discover More
                  </span>
                </Link>
              </div>
            </div>
          ))}
          {hasMore && <Link to="/latest?page=2">More stories</Link>}
        </div>
        <div className=" w-full lg:w-4/12 p-4 sticky top-[80px] left-0 h-full">
          {/* Box 1 */}
          <div className="bg-gray-50/10 rounded-lg shadow-lg border border-[#83838380] p-4">
            <span className="uppercase text-[14px]">About</span>
            <div className="flex items-center my-3 gap-1">
              <img src={about} className="w-16 rounded-full p-1" alt="" />
              <div>
                <h3 className="font-bold">Ethan Caldwell</h3>
                <p className="uppercase text-[13px]">Reflective Blogger</p>
              </div>
            </div>
            <p>
              Ethan Caldwell shares thoughtful insights and reflections on life, culture, and
              personal growth. His work explores the intersections of creativity and experience,
              offering readers unique perspectives.
            </p>
            <p className="font-bold my-3">
              <i className="bi bi-geo-alt-fill"></i> Paris, France
            </p>
          </div>
          <h2 className="uppercase my-5 font-bold">Featured Posts</h2>
          {/* Mini Slider */}
          {blogs.slice(0, 3).map((b) => (
            <Link className="block border-b py-4" key={b._id} to={'/blog/' + b._id}>
              {b.title}
            </Link>
          ))}

          <h2 className="mt-8">Trending Topics</h2>
          {topics.slice(0, 5).map((t) => (
            <Link
              className="block py-2"
              key={t._id}
              to={'/categories/' + encodeURIComponent(t._id)}
            >
              {t._id} ({t.count})
            </Link>
          ))}
          {/* Box 3 */}
          <div className="bg-gray-50/10 rounded-lg shadow-lg border border-[#83838380] p-4 mt-10">
            <span className="uppercase text-[14px]">Technologies</span>

            <div className="flex items-center gap-3 my-6">
              <img src={figma} className="w-12 rounded-lg" alt="" />
              <div>
                <h2 className="font-bold text-xl">Figma</h2>
                <p className=" font-[300]">Collaborate and design interfaces in real-time.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 my-6">
              <img src={notion} className="w-12 rounded-lg" alt="" />
              <div>
                <h2 className="font-bold text-xl">Notion</h2>
                <p className=" font-[300]">Organize, track, and collaborate on projects easily.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 my-6">
              <img src={ps} className="w-12 rounded-lg" alt="" />
              <div>
                <h2 className="font-bold text-xl">Photoshop</h2>
                <p className=" font-[300]">Professional image and graphic editing tool.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 my-6">
              <img src={AI} className="w-12 rounded-lg" alt="" />
              <div>
                <h2 className="font-bold text-xl">Illustrator</h2>
                <p className=" font-[300]">Create precise vector graphics and illustrations.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Blog;
