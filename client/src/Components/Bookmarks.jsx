import React, { useState } from "react";
import { Link } from "react-router-dom";
import { formatBlogDate, getBlogId, getBookmarks, toggleBookmark } from "../utils/blogHelpers";
import SmartImage from "./SmartImage";
import Seo from "./Seo";

export default function Bookmarks() {
  const [items, setItems] = useState(() => getBookmarks());

  const handleRemove = (blog) => {
    toggleBookmark(blog);
    setItems(getBookmarks());
  };

  return (
    <section className="px-4 sm:px-6 lg:px-[12%] py-16 sm:py-20 min-h-[60vh]">
      <Seo
        title="Saved Bookmarks | BlogVerse"
        description="Your saved BlogVerse articles for later reading."
        noindex={true}
      />
      <div className="max-w-3xl mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-bricolage mb-3 text-black dark:text-white">
          Saved Articles
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Articles you bookmarked on this device for quick offline-friendly reference.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="border border-gray-200 dark:border-zinc-800 rounded-2xl p-10 text-center bg-gray-50/50 dark:bg-zinc-900/50">
          <i className="bi bi-bookmark text-4xl text-gray-400 mb-3 block"></i>
          <h2 className="text-xl font-bold font-bricolage mb-2">No saved articles yet</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Open any article and click Bookmark to save it here.
          </p>
          <Link
            to="/latest"
            className="inline-block px-6 py-2.5 rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold"
          >
            Browse Latest Posts
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((blog) => {
            const blogId = getBlogId(blog);
            return (
              <div
                key={blogId}
                className="flex flex-col border border-gray-200 dark:border-zinc-700 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 hover:shadow-lg transition"
              >
                <Link to={`/blog/${blogId}`} className="overflow-hidden shrink-0">
                  <SmartImage
                    src={blog.image}
                    alt={blog.imageAlt || blog.title}
                    className="h-48 w-full object-cover hover:scale-105 transition duration-300"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-xs font-semibold text-yellow-800 dark:text-yellow-500 uppercase tracking-wide mb-2">
                    {blog.category || blog.tags?.[0] || "Article"}
                  </span>
                  <h2 className="text-lg font-bold font-bricolage mb-2">
                    <Link to={`/blog/${blogId}`} className="hover:text-yellow-700 dark:hover:text-yellow-400 transition">
                      {blog.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-1 line-clamp-3">
                    {blog.excerpt}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-zinc-800 text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      {formatBlogDate(blog)} · {blog.readingTime || 4} min read
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(blog)}
                      className="text-red-600 dark:text-red-400 hover:underline font-medium"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
