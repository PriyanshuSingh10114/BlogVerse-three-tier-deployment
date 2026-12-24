import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

import Nav from './Components/Nav';
const Index = React.lazy(() => import('./Components/Index'));
import Footer from './Components/Footer';
const Blog = React.lazy(() => import('./Components/Blog/Blog'));
const BlogDetails = React.lazy(() => import('./Components/Blog/BlogDetails'));
const Categories = React.lazy(() => import('./Components/Categories'));
const LatestPosts = React.lazy(() => import('./Components/LatestPosts'));
const Tags = React.lazy(() => import('./Components/Tags'));

const TagRSS = React.lazy(() => import('./Components/TagRSS'));

import { useApi } from './api';
function Home() {
  const stories = useApi('blogs');
  return (
    <>
      <meta name="description" content="Discover the latest BlogVerse articles on technology, business and culture."/><meta property="og:url" content={location.origin+"/"}/><meta property="og:image" content={location.origin+"/Images/blog-1.webp"}/><link rel="canonical" href={location.origin+"/"}/><Index blogs={stories.data || []} />
      <Blog stories={stories} />
    </>
  );
}
import Newsletter from './Components/Newsletter';
class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <a href="/">Something went wrong. Return home</a>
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
      <Boundary>
        <Nav isDark={isDark} toggleTheme={toggleTheme} />

        <main className="pt-20">
          <React.Suspense fallback={<p>Loading...</p>}>
            <Routes>
              <Route path="/newsletter" element={<Newsletter />} />
              <Route path="/" element={<Home />} />
              <Route path="/blog/:id" element={<BlogDetails />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/:category" element={<LatestPosts />} />
              <Route path="/latest" element={<LatestPosts />} />
              <Route path="/tags" element={<Tags />} />
              <Route path="/tags/:tag" element={<TagRSS />} />
              <Route
                path="*"
                element={
                  <div className="text-center py-40">
                    <h1 className="text-6xl font-bold font-bricolage mb-4">404</h1>
                    <p className="text-xl text-gray-500 mb-6">Page not found</p>
                    <a
                      href="/"
                      className="px-6 py-2 rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold"
                    >
                      Return Home
                    </a>
                  </div>
                }
              />
            </Routes>
          </React.Suspense>
        </main>

        <footer><Footer /></footer>
      </Boundary>
    </div>
  );
}

export default App;
