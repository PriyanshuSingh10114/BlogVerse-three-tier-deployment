import { request } from '../api';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);

    try {
      await request('newsletter/subscribe', { email });
      setMessage('Check your inbox for a confirmation link if eligible.');
      setEmail('');
    } catch (err) {
      setMessage(err.message);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div>
        <div
          id="newsletter"
          className="newsletter py-16 sm:py-20 px-4 flex items-center justify-center flex-col"
        >
          <h2 className="text-3xl sm:text-5xl text-center mb-3 font-bricolage">
            Subscribe to our Newsletter
          </h2>

          <p className="text-center mb-6 text-gray-700 dark:text-gray-300 max-w-xl">
            Subscribe to our email newsletter to get the latest posts delivered right to your email.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="w-full max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 bg-[#1e1e1e] rounded-xl p-2 shadow-inner"
          >
            <input
              aria-label="Newsletter email"
              maxLength={254}
              type="email"
              placeholder="Enter Your Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="min-w-0 flex-1 bg-transparent text-white placeholder-gray-400 px-4 py-2 outline-none"
            />

            <button
              type="submit"
              disabled={loading}
              className="font-semibold text-white bg-white/15 hover:bg-white/25 transition rounded py-3 px-5 disabled:opacity-50"
            >
              {loading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {message && (
            <p
              role="status"
              className={`mt-4 text-sm font-medium ${
                isError
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-emerald-800 dark:text-emerald-400'
              }`}
            >
              {message}
            </p>
          )}
        </div>

        <div className="footer pt-[50px] border-t border-[#83838380]">
          <div className="px-4 sm:px-[8%] lg:px-[12%] py-10">
            <div className="flex flex-wrap pb-7 gap-y-8 justify-between">
              <div className="w-full lg:w-2/3">
                <div className="flex items-center space-x-2">
                  <div className="bg-gray-800 p-2 px-3 rounded-lg">
                    <i className="bi bi-substack text-white text-2xl"></i>
                  </div>
                  <Link to="/">
                    <h1 className="text-xl sm:text-3xl font-bricolage tracking-wide font-bold text-black dark:text-white">
                      Blog<span className="text-yellow-800 dark:text-[#f4e005]">Verse</span>
                    </h1>
                  </Link>
                </div>
                <p className="mt-4 mb-5 text-gray-700 dark:text-gray-300 max-w-md">
                  Welcome to the ultimate source for fresh perspectives! Explore curated content to
                  enlighten, entertain and engage global readers.
                </p>
              </div>
              <nav aria-label="Footer" className="flex flex-col gap-3 text-gray-700 dark:text-gray-300">
                <Link to="/latest" className="hover:text-yellow-700 dark:hover:text-yellow-400">
                  Latest Posts
                </Link>
                <Link to="/categories" className="hover:text-yellow-700 dark:hover:text-yellow-400">
                  Categories
                </Link>
                <Link to="/tags" className="hover:text-yellow-700 dark:hover:text-yellow-400">
                  Tags
                </Link>
                <Link to="/bookmarks" className="hover:text-yellow-700 dark:hover:text-yellow-400">
                  Bookmarks
                </Link>
              </nav>
            </div>
            <p className="text-center border-t border-[#83838380] p-5 text-gray-700 dark:text-gray-300">
              © Copyright 2025. All Rights Reserved by{' '}
              <Link to="/" className="text-yellow-800 dark:text-yellow-400 font-bold">
                Priyanshu Singh
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Footer;
