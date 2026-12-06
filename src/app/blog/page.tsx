import type { Metadata } from "next";
import Link from "next/link";
import PostCard, { CategoryPills } from "@/components/blog/PostCard";
import { allBlogPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog — Random Pokémon Picker",
  description:
    "Guides, rankings and news from the Random Pokémon Picker team: breeding guides, IVs and EVs explained, stat rankings and Pokédex updates.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog — Random Pokémon Picker",
    description: "Guides, rankings and news from the Random Pokémon Picker team: breeding guides, IVs and EVs explained, stat rankings and Pokédex updates.",
    type: "website",
    url: "/blog",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/blog.jpg`,
        width: 1200,
        height: 630,
        alt: "Blog — Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/blog.jpg`,
        width: 1200,
        height: 630,
        alt: "Blog — Random Pokémon Picker",
      },
    ],
    title: "Blog — Random Pokémon Picker",
    description: "Guides, rankings and news from the Random Pokémon Picker team: breeding guides, IVs and EVs explained, stat rankings and Pokédex updates.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Blog", item: `${base}/blog` },
  ],
};


const blogJsonLd = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "Random Pokémon Picker Blog",
  url: `${base}/blog`,
  blogPost: allBlogPosts.map((post) => ({
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: `${base}/blog/${post.slug}`,
    datePublished: post.date,
    author: { "@type": "Organization", name: post.author },
  })),
};

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Blog — Random Pokémon Picker",
      url: `${base}/blog`,
    },
    {
      "@type": "WebPage",
      name: "Blog — Random Pokémon Picker",
      url: `${base}/blog`,
    },
  ],
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <nav aria-label="breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">blog</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">blog</h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        guides, rankings and news from the team — how to breed and train
        better pokémon, what the numbers really mean, and what is new in the
        pokédex.
      </p>

      <div className="mt-6">
        <CategoryPills />
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {allBlogPosts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
