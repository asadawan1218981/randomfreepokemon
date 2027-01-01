import type { MetadataRoute } from "next";
import { allPokemon } from "@/lib/data-full";
import { allBlogPosts, blogCategories } from "@/lib/blog";
import { siteUrl } from "@/lib/site";
import meta from "../../data/meta.json";

const base = siteUrl.replace(/\/+$/, "");

/**
 * lastmod values are honest, per-page dates — never one build timestamp
 * stamped across the whole sitemap:
 * - blog posts: their real publish date (data/blog.json)
 * - Pokémon / generation / tool / game / content pages: the date the local
 *   data snapshot they were generated from was baked (data/meta.json
 *   fetchedAt, date only). These pages genuinely come from that snapshot.
 */
const bakeDate = meta.fetchedAt.slice(0, 10); // e.g. "2026-11-07"

const TOOL_SLUGS = [
  "breeding-calculator",
  "compare-pokemon",
  "favorite-picker",
  "fusion-generator",
  "iv-calculator",
  "nickname-generator",
  "pokemon-alphabet",
  "pokemon-wheel",
  "random-type-generator",
  "team-planner",
] as const;

const GAME_SLUGS = [
  "pokemon-roulette",
  "pokemon-wordle",
  "smash-or-pass",
  "whos-that-pokemon",
  "football-pokemon-picker",
  "cricket-pokemon-picker",
  "basketball-pokemon-picker",
  "ice-hockey-pokemon-picker",
  "school-girl-game",
  "pokemon-picture-puzzle",
  "animal-pokemon-game",
  "daily-pokemon-challenge",
] as const;

const CONTENT_PATHS = [
  "/about",
  "/contact",
  "/credits",
  "/privacy",
  "/terms",
  "/type-chart",
  "/nature-chart",
  "/author/team",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}`, lastModified: bakeDate, changeFrequency: "weekly", priority: 1 },
    {
      url: `${base}/know-your-pokemon`,
      lastModified: bakeDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    { url: `${base}/tools`, lastModified: bakeDate, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/games`, lastModified: bakeDate, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/blog`, lastModified: allBlogPosts[0]?.date ?? bakeDate, changeFrequency: "weekly", priority: 0.8 },
  ];

  for (const p of allPokemon) {
    entries.push({
      url: `${base}/know-your-pokemon/${p.slug}`,
      lastModified: bakeDate,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (let n = 1; n <= 9; n++) {
    entries.push({
      url: `${base}/know-your-pokemon/generation/${n}`,
      lastModified: bakeDate,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const post of allBlogPosts) {
    entries.push({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.date,
      changeFrequency: "yearly",
      priority: 0.6,
    });
  }

  for (const category of blogCategories) {
    entries.push({
      url: `${base}/blog/category/${category.slug}`,
      lastModified: bakeDate,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  for (const slug of TOOL_SLUGS) {
    entries.push({
      url: `${base}/tools/${slug}`,
      lastModified: bakeDate,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const slug of GAME_SLUGS) {
    entries.push({
      url: `${base}/games/${slug}`,
      lastModified: bakeDate,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const path of CONTENT_PATHS) {
    entries.push({
      url: `${base}${path}`,
      lastModified: bakeDate,
      changeFrequency: "yearly",
      priority: 0.5,
    });
  }

  return entries;
}
