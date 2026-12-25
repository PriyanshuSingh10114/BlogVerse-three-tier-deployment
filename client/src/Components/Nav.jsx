import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api';
import { formatBlogDate } from '../utils/blogHelpers';

function Nav({ isDark, toggleTheme }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollToNewsletter = () => {
    setIsMobileMenuOpen(false);
    const section = document.getElementById('newsletter');
    section?.scrollIntoView({ behavior: 'smooth' });
  };

  const dialog = useRef(null);
  const {
    data: filteredBlogs = [],
    loading,
    error,
  } = useApi(
    showSearchModal && searchQuery.trim()
      ? 'blogs?search=' + encodeURIComponent(searchQuery.trim())
      : null,
    250
  );

  return (
    <>
      <nav className="w-full px-4 sm:px-[6%] xl:px-[12%] py-4 sm:py-5 flex items-center justify-between gap-2 bg-white dark:bg-black text-black dark:text-white border-b border-gray-200/70 dark:border-zinc-800/80 transition fixed top-0 left-0 z-[9999]">
        <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="shrink-0">
          <div className="flex items-center space-x-2">
            <div className="bg-gray-800 p-1.5 px-2.5 sm:p-2 sm:px-3 rounded-lg">
              <i className="bi bi-substack text-white text-xl sm:text-2xl"></i>
            </div>
            <h1 className="text-xl sm:text-3xl font-bricolage tracking-wide font-bold text-black dark:text-white whitespace-nowrap">
              Blog<span className="text-yellow-800 dark:text-[#f4e005]">Verse</span>
            </h1>
          </div>
        </Link>

        <ul className="hidden nav-menu lg:flex items-center space-x-4 xl:space-x-6 text-sm font-medium text-black dark:text-white">
          <li className="hover:text-yellow-600 dark:hover:text-yellow-400 text-base xl:text-lg whitespace-nowrap">
            <Link to="/" className="flex items-center">
              <i className="bi bi-house-door-fill mr-1"></i>
              Home
            </Link>
          </li>

          <li className="hover:text-yellow-600 dark:hover:text-yellow-400 text-base xl:text-lg whitespace-nowrap">
            <Link to="/tags" className="flex items-center">
              <i className="bi bi-tags-fill mr-1"></i>
              Tags
            </Link>
          </li>

          <li className="hover:text-yellow-600 dark:hover:text-yellow-400 text-base xl:text-lg whitespace-nowrap">
            <Link to="/categories" className="flex items-center">
              <i className="bi bi-list-ul mr-1"></i>
              Categories
            </Link>
          </li>

          <li className="hover:text-yellow-600 dark:hover:text-yellow-400 text-base xl:text-lg whitespace-nowrap">
            <Link to="/latest" className="flex items-center">
              <i className="bi bi-clock-history mr-1"></i>
              Latest Posts
            </Link>
          </li>
        </ul>

        <div className="flex items-center space-x-3 sm:space-x-4 shrink-0">
          <Link
            to="/bookmarks"
            aria-label="Saved bookmarks"
            className="hidden sm:inline-flex text-lg text-black dark:text-white hover:text-yellow-600 dark:hover:text-yellow-400 transition p-1"
          >
            <i className="bi bi-bookmark"></i>
          </Link>

          <button
            type="button"
            aria-label="Search"
            className="bi bi-search text-lg cursor-pointer text-black dark:text-white p-1"
            onClick={() => {
              setShowSearchModal(true);
              dialog.current.showModal();
            }}
          />

          <button
            type="button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="bg-gray-800 flex items-center p-1.5 rounded-full cursor-pointer"
          >
            {isDark ? (
              <i className="bi bi-sun text-yellow-400 text-sm mx-0.5"></i>
            ) : (
              <i className="bi bi-moon text-white text-sm mx-0.5"></i>
            )}
          </button>

          <button
            type="button"
            onClick={scrollToNewsletter}
            className="hidden sm:block nav-btn font-semibold px-4 xl:px-5 py-2 rounded border transition-all duration-300 shadow-sm bg-black text-white border-black dark:bg-white dark:text-black dark:border-white whitespace-nowrap"
          >
            Subscribe
          </button>

          <button
            type="button"
            className="text-black dark:text-white text-2xl lg:hidden p-1"
            aria-label="Menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <i className={`bi ${isMobileMenuOpen ? 'bi-x' : 'bi-list'}`}></i>
          </button>
        </div>
      </nav>

      <dialog
        aria-label="Search blogs"
        ref={dialog}
        onClose={() => setShowSearchModal(false)}
        className="m-auto bg-transparent w-full max-w-lg backdrop:bg-black/60 p-4"
      >
        <div className="bg-white dark:bg-zinc-950 text-black dark:text-white border border-gray-300 dark:border-zinc-700 shadow-2xl rounded-xl p-6 w-full relative transition-all duration-300 animate-fadeInUp">
          <button
            type="button"
            aria-label="Close"
            className="absolute top-3 right-4 text-xl text-black dark:text-white"
            onClick={() => dialog.current.close()}
          >
            <i className="bi bi-x-lg"></i>
          </button>

          <h2 className="text-xl font-semibold font-bricolage mb-4">Search Blogs</h2>

          <input
            aria-label="Search articles"
            maxLength={100}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type your search..."
            className="w-full p-3 rounded-md border border-gray-300 dark:border-zinc-600 bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:border-yellow-500"
          />

          <div className="mt-4 space-y-3 max-h-60 overflow-y-auto">
            {searchQuery.trim() !== '' ? (
              loading ? (
                <p>Searching...</p>
              ) : error ? (
                <p>{error}</p>
              ) : filteredBlogs.length > 0 ? (
                filteredBlogs.map((blog) => (
                  <Link
                    to={`/blog/${blog._id}`}
                    key={blog._id}
                    className="flex items-center gap-4 p-3 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 transition border border-gray-200 dark:border-zinc-700"
                    onClick={() => dialog.current.close()}
                  >
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="w-16 h-16 object-cover rounded-md shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <p className="font-medium line-clamp-1">{blog.title}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatBlogDate(blog)}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No results found.</p>
              )
            ) : null}
          </div>
        </div>
      </dialog>

      {isMobileMenuOpen && (
        <ul className="lg:hidden fixed top-[64px] sm:top-[76px] left-0 right-0 z-[9998] bg-white dark:bg-black text-black dark:text-white px-6 py-5 space-y-4 border-b border-gray-200 dark:border-zinc-800 shadow-lg">
          {Object.entries({
            Home: '/',
            Categories: '/categories',
            'Latest Posts': '/latest',
            Tags: '/tags',
            Bookmarks: '/bookmarks',
          }).map(([text, to]) => (
            <li key={to}>
              <Link
                className="block text-lg hover:text-yellow-600 dark:hover:text-yellow-400"
                onClick={() => setIsMobileMenuOpen(false)}
                to={to}
              >
                {text}
              </Link>
            </li>
          ))}
          <li className="pt-2 sm:hidden">
            <button
              type="button"
              onClick={scrollToNewsletter}
              className="w-full font-semibold px-5 py-2.5 rounded bg-black text-white dark:bg-white dark:text-black"
            >
              Subscribe
            </button>
          </li>
        </ul>
      )}
    </>
  );
}

export default Nav;
