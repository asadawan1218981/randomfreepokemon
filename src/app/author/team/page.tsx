import type { Metadata } from "next";
import Link from "next/link";
import { allBlogPosts, formatPostDate } from "@/lib/blog";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Random Pokémon Picker Team — Author",
  description:
    "Posts by the Random Pokémon Picker Team — the fans behind the picker, the Pokédex and the blog.",
  alternates: { canonical: "/author/team" },
  openGraph: {
    title: "Random Pokémon Picker Team — Author",
    description: "Posts by the Random Pokémon Picker Team — the fans behind the picker, the Pokédex and the blog.",
    type: "website",
    url: "/author/team",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/author-team.jpg`,
        width: 1200,
        height: 630,
        alt: "Random Pokémon Picker Team — Author",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/author-team.jpg`,
        width: 1200,
        height: 630,
        alt: "Random Pokémon Picker Team — Author",
      },
    ],
    title: "Random Pokémon Picker Team — Author",
    description: "Posts by the Random Pokémon Picker Team — the fans behind the picker, the Pokédex and the blog.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const pageSchemaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
        { "@type": "ListItem", position: 2, name: "Team", item: `${base}/author/team` },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${base}/author/team`,
      url: `${base}/author/team`,
      name: "Random Pokémon Picker Team — Author",
      description: "Posts by the Random Pokémon Picker Team — the fans behind the picker, the Pokédex and the blog.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};

export default function AuthorTeamPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchemaJsonLd) }}
      />
      <nav aria-label="breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          home
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href="/blog" className="hover:underline">
          blog
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">random pokémon picker team</span>
      </nav>

      <header className="mt-6 flex items-center gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <span
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-red-500 text-2xl font-bold text-white"
        >
          R
        </span>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            random pokémon picker team
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {/* TODO: site owner — replace this placeholder bio with the team's real bio. */}
            [placeholder bio — the site owner should replace this text with a
            short description of the team behind the site.]
          </p>
        </div>
      </header>

      <h2 className="mt-8 text-xl font-bold">
        posts by the team ({allBlogPosts.length})
      </h2>
      <ul className="mt-4 space-y-4">
        {allBlogPosts.map((post) => (
          <li
            key={post.slug}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {post.category} · {formatPostDate(post.date)} ·{" "}
              {post.readingMinutes} min read
            </p>
            <h3 className="mt-2 text-lg font-bold leading-snug">
              <Link href={`/blog/${post.slug}`} className="hover:underline">
                {post.title}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {post.excerpt}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
