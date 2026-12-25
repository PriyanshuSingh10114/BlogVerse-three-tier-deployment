import React, { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

import Nav from './Components/Nav';
import Footer from './Components/Footer';
import Seo from './Components/Seo';
import { useApi } from './api';

const Index = React.lazy(() => import('./Components/Index'));
const Blog = React.lazy(() => import('./Components/Blog/Blog'));
const BlogDetails = React.lazy(() => import('./Components/Blog/BlogDetails'));
const Categories = React.lazy(() => import('./Components/Categories'));
const LatestPosts = React.lazy(() => import('./Components/LatestPosts'));
const Tags = React.lazy(() => import('./Components/Tags'));
const TagRSS = React.lazy(() => import('./Components/TagRSS'));
const Newsletter = React.lazy(() => import('./Components/Newsletter'));
const Bookmarks = React.lazy(() => import('./Components/Bookmarks'));

function Home() {
  const stories = useApi('blogs');
  return (
    <>
      <Seo />
      <Index blogs={stories.data || []} />
      <Blog stories={stories} />
    </>
  );
}

class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="p-20 text-center">
        <a href="/" className="underline font-semibold">
          Something went wrong. Return home
        </a>
      </div>
    ) : (
      this.props.children
    );
  }
}

function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <div className="bg-white dark:bg-black text-black dark:text-white min-h-screen transition duration-300">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100000] focus:px-4 focus:py-2 focus:rounded focus:bg-black focus:text-white dark:focus:bg-white dark:focus:text-black"
      >
        Skip to content
      </a>

      <Boundary>
        <Nav isDark={isDark} toggleTheme={toggleTheme} />

        <main id="main-content" className="pt-20">
          <React.Suspense fallback={<p className="p-16 text-center">Loading...</p>}>
            <Routes>
              <Route path="/newsletter" element={<Newsletter />} />
              <Route path="/" element={<Home />} />
              <Route path="/blog/:id" element={<BlogDetails />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/:category" element={<LatestPosts />} />
              <Route path="/latest" element={<LatestPosts />} />
              <Route path="/tags" element={<Tags />} />
              <Route path="/tags/:tag" element={<TagRSS />} />
              <Route path="/bookmarks" element={<Bookmarks />} />
              <Route
                path="*"
                element={
                  <div className="text-center py-40 px-4">
                    <Seo title="404 — Page Not Found | BlogVerse" noindex={true} />
                    <h1 className="text-6xl font-bold font-bricolage mb-4">404</h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">Page not found</p>
                    <Link
                      to="/"
                      className="inline-block px-6 py-2.5 rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold"
                    >
                      Return Home
                    </Link>
                  </div>
                }
              />
            </Routes>
          </React.Suspense>
        </main>

        <footer>
          <Footer />
        </footer>
      </Boundary>
    </div>
  );
}

export default App;
