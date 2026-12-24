import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api';
import { useRef } from 'react';

function Nav({ isDark, toggleTheme }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollToNewsletter = () => {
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
      <nav className="w-full text-white px-[8%] lg:px-[12%] py-5 flex items-center justify-between bg-white dark:bg-black transition fixed top-0 left-0 z-[9999]">
        <Link to="/">
          <div className="flex items-center space-x-2">
            <div className="bg-gray-800 p-2 px-3 rounded-lg">
              <i className="bi bi-substack text-white text-2xl"></i>
            </div>
            <h1 className="text-xl sm:text-3xl font-bricolage tracking-wide font-bold text-black dark:text-white">
              Blog<span className="text-yellow-800 dark:text-[#f4e005]">Verse</span>
            </h1>
          </div>
        </Link>

        <ul className="hidden nav-menu lg:flex items-center space-x-6 text-sm font-medium text-black dark:text-white">
          <li className="hover:text-yellow-400 text-lg cursor-pointer">
            <Link to="/" className="flex items-center">
              <i className="bi bi-house-door-fill mr-1"></i>
              Home
            </Link>
          </li>

          <li className="hover:text-yellow-400 text-lg cursor-pointer">
            <Link to="/tags" className="flex items-center">
              <i className="bi bi-tags-fill mr-1"></i>
              Tags
            </Link>
          </li>

          <li className="hover:text-yellow-400 text-lg cursor-pointer">
            <Link to="/categories" className="flex items-center">
              <i className="bi bi-list-ul mr-1"></i>
              Categories
            </Link>
          </li>

          <li className="hover:text-yellow-400 text-lg cursor-pointer">
            <Link to="/latest" className="flex items-center">
              <i className="bi bi-clock-history mr-1"></i>
              Latest Posts
            </Link>
          </li>
        </ul>

        <div className="flex items-center space-x-4">
          <button
            aria-label="Search"
            className="bi bi-search text-lg cursor-pointer text-black dark:text-white"
            onClick={() => {
              setShowSearchModal(true);
              dialog.current.showModal();
            }}
          />

          <button
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="bg-gray-800 flex items-center p-1 rounded-full cursor-pointer"
          >
            {isDark ? (
              <i className="bi bi-sun text-yellow-400 text-sm mx-1"></i>
            ) : (
              <i className="bi bi-moon text-white text-sm mx-1"></i>
            )}
          </button>
          <button
            onClick={scrollToNewsletter}
            className="hidden sm:block nav-btn font-semibold px-5 py-2 rounded border
                      transition-all duration-300 shadow-sm
                      bg-black text-white border-black
                      dark:bg-white dark:text-black dark:border-white"
          >
            Subscribe
          </button>

          <button
            className="text-black dark:text-white text-2xl lg:hidden"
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
        className="m-auto bg-transparent w-full max-w-lg backdrop:bg-black/60"
      >
        <div
          className="bg-white dark:bg-black text-black dark:text-white border
           border-black shadow dark:border-white rounded-lg p-6 w-[90%] max-w-lg relative transition-all duration-300 animate-fadeInUp"
        >
          <button
            aria-label="Close"
            className="absolute top-3 right-4 text-xl text-black dark:text-white"
            onClick={() => dialog.current.close()}
          >
            <i className="bi bi-x-lg"></i>
          </button>

          <h2 className="text-xl font-semibold mb-4">Search Blogs</h2>

          <input
            aria-label="Search articles"
            maxLength={100}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type your search..."
            className="w-full p-3 rounded-md border border-black dark:border-white bg-white dark:bg-black text-black
               dark:text-white focus:outline-none"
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
                    className="flex items-center gap-4 p-3 rounded-md hover:bg-gray-200 dark:hover:bg-gray-800 transition
                       border border-black"
                    onClick={() => dialog.current.close()}
                  >
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="w-16 h-16 object-cover rounded-md"
                    />

                    <div className="flex-1">
                      <p className="font-medium line-clamp-1">{blog.title}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(blog.publishedAt).toLocaleDateString()}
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
        <ul className="lg:hidden pt-24 px-8 space-y-4">
          {Object.entries({
            Home: '/',
            Categories: '/categories',
            'Latest Posts': '/latest',
            Tags: '/tags',
          }).map(([text, to]) => (
            <li key={to}>
              <Link onClick={() => setIsMobileMenuOpen(false)} to={to}>
                {text}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default Nav;
