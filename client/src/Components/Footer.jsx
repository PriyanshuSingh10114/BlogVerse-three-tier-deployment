import { request } from '../api';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await request('newsletter/subscribe', { email });
      setMessage('Check your inbox for a confirmation link if eligible.');
      setEmail('');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <div>
        <div id="newsletter" className="newsletter py-20 flex items-center justify-center flex-col">
          <h2 className="text-3xl sm:text-5xl text-center mb-3 font-bricolage">Subscribe to our Newsletter</h2>

          <p className="text-center mb-6">
            Subscribe to our email newsletter to get the latest posts delivered
            <br /> right to your email.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="w-[80%] md:w-[45%] flex items-center bg-[#1e1e1e] rounded-xl p-2 shadow-inner"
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
              className="font-semibold text-white bg-gray-50/10 hover:bg-gray-50/20 transition rounded py-3 px-4 disabled:opacity-50"
            >
              {loading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {message && (
            <p role="status" className="mt-4 text-sm">
              {message}
            </p>
          )}
        </div>

        <div className="footer pt-[50px] border-t border-[#83838380]">
          <div className="px-[8%] lg:px-[12%] py-10">
            <div className="flex flex-wrap pb-7">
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
                <p className="mt-4 mb-5">
                  Welcome to ultimate source for fresh perspectives! Explore <br /> curated content
                  to enlighten, entertain and engage global <br /> readers.
                </p>
              </div>
              <nav aria-label="Footer" className="flex flex-col gap-4">
                <Link to="/latest">Latest Posts</Link>
                <Link to="/categories">Categories</Link>
                <Link to="/tags">Tags</Link>
              </nav>
            </div>{' '}
            <p className="text-center border-t border-[#83838380] p-5">
              © Copyright 2025. All Rights Reserved by{' '}
              <a href="/" className="text-yellow-800 dark:text-yellow-400 font-bold">
                Priyanshu Singh
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Footer;
