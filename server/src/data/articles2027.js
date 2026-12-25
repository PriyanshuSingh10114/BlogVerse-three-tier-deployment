import { technologyArticles } from "./2027/technology.js";
import { aiArticles } from "./2027/ai.js";
import { cybersecurityCloudArticles } from "./2027/cybersecurity-cloud.js";
import { businessStartupsArticles } from "./2027/business-startups.js";
import { managementProductivityArticles } from "./2027/management-productivity.js";
import { lifestyleSportsEducationArticles } from "./2027/lifestyle-sports-education.js";

function estimateReadingTime(text = "") {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

const rawArticles = [
  ...technologyArticles,
  ...aiArticles,
  ...cybersecurityCloudArticles,
  ...businessStartupsArticles,
  ...managementProductivityArticles,
  ...lifestyleSportsEducationArticles,
];

// Validate uniqueness at module load time
const seenSlugs = new Set();
export const articles2027 = rawArticles.map((article) => {
  if (!article.slug || seenSlugs.has(article.slug)) {
    throw new Error(`Duplicate or missing slug in 2027 dataset: ${article.slug}`);
  }
  seenSlugs.add(article.slug);
  return {
    ...article,
    readingTime: article.readingTime || estimateReadingTime(article.content),
    status: "published",
    isDemo: true,
    isDeleted: false,
  };
});

export function getCategoryDistribution() {
  const counts = {};
  for (const a of articles2027) {
    counts[a.category] = (counts[a.category] || 0) + 1;
  }
  return counts;
}
