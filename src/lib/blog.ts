import blogData from "../../data/blog.json";
import { allPokemonIndex } from "./data";
import type { PokemonEntry } from "./pokemon-types";

export interface BlogPost {
  slug: string;
  title: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  category: string;
  date: string; // YYYY-MM-DD
  readingMinutes: number;
  excerpt: string;
  /** Slugs of the Pokémon shown on the card/post cover (official artwork). */
  coverPokemon: string[];
  author: string;
  content: string; // HTML string, written by the site team
}

export interface BlogCategory {
  name: string;
  slug: string;
  description: string;
}

export const blogCategories: BlogCategory[] = [
  {
    name: "Rankings & Data",
    slug: "rankings-data",
    description:
      "Rankings, stat breakdowns and data-driven lists from across the Pokédex.",
  },
  {
    name: "Guides",
    slug: "guides",
    description:
      "Step-by-step guides to breeding, training, battling and building better teams.",
  },
  {
    name: "News & Updates",
    slug: "news-updates",
    description:
      "News about the Pokédex, the site, and the world of Pokémon.",
  },
];

export function categorySlug(name: string): string {
  return blogCategories.find((c) => c.name === name)?.slug ?? "guides";
}

export function categoryBySlug(slug: string): BlogCategory | undefined {
  return blogCategories.find((c) => c.slug === slug);
}

const allPosts = blogData as BlogPost[];

/** All posts, newest first. */
export const allBlogPosts: BlogPost[] = [...allPosts].sort((a, b) =>
  b.date.localeCompare(a.date)
);

export function getPostBySlug(slug: string): BlogPost | undefined {
  return allPosts.find((p) => p.slug === slug);
}

export function getPostsByCategory(slug: string): BlogPost[] {
  return allBlogPosts.filter((p) => categorySlug(p.category) === slug);
}

export function formatPostDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Official-artwork entries for a post's cover, in listed order. */
export function coverEntries(post: BlogPost): PokemonEntry[] {
  const bySlug = new Map(allPokemonIndex.map((p) => [p.slug, p]));
  return post.coverPokemon
    .map((slug) => bySlug.get(slug))
    .filter((e): e is PokemonEntry => Boolean(e));
}
