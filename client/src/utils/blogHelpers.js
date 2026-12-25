import { useEffect, useState } from "react";

export function getBlogId(blog) {
  return blog?.slug || blog?._id || blog?.id || "";
}

export function getAuthorName(blog) {
  return (
    blog?.authorName ||
    blog?.author?.name ||
    blog?.authorDetails?.name ||
    (typeof blog?.author === "string" ? blog.author : "") ||
    "BlogVerse Editorial"
  );
}

export function formatBlogDate(blog, preferredField = "publishedAt") {
  const raw =
    blog?.[preferredField] ||
    blog?.publishedAt ||
    blog?.createdAt ||
    blog?.date;
  if (!raw) return "Recent";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return typeof blog?.date === "string" ? blog.date : "Recent";
  }
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getReadingTime(blog) {
  if (Number.isFinite(blog?.readingTime) && blog.readingTime > 0) {
    return blog.readingTime;
  }
  const text = `${blog?.excerpt || ""} ${blog?.content || ""}`.trim();
  if (!text) return 4;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

export function slugifyHeading(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function extractHeadings(markdown = "") {
  const lines = String(markdown).split("\n");
  const headings = [];
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (m) {
      const text = m[2].trim();
      headings.push({ level: m[1].length, text, id: slugifyHeading(text) });
    }
  }
  return headings;
}

export function useDebouncedValue(value, delayMs = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

const BOOKMARK_KEY = "blogverse_bookmarks_v1";

export function getBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isBookmarked(slugOrId) {
  return getBookmarks().some((b) => getBlogId(b) === slugOrId);
}

export function toggleBookmark(blog) {
  const key = getBlogId(blog);
  const current = getBookmarks();
  const exists = current.some((b) => getBlogId(b) === key);
  const next = exists
    ? current.filter((b) => getBlogId(b) !== key)
    : [
        {
          slug: blog.slug,
          _id: blog._id,
          id: blog.id,
          title: blog.title,
          excerpt: blog.excerpt,
          image: blog.image,
          imageAlt: blog.imageAlt,
          category: blog.category,
          tags: blog.tags,
          authorName: getAuthorName(blog),
          publishedAt: blog.publishedAt || blog.date,
          readingTime: getReadingTime(blog),
        },
        ...current,
      ].slice(0, 100);
  try {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return !exists;
}
