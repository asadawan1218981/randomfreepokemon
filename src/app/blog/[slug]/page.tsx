import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  allBlogPosts,
  categorySlug,
  formatPostDate,
  getPostBySlug,
} from "@/lib/blog";
import { siteUrl } from "@/lib/site";
import { PostCover } from "@/components/blog/PostCard";

export function generateStaticParams() {
  return allBlogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post not found — Blog" };
  const metaTitle = post.metaTitle ?? `${post.title} — Blog`;
  const ogTitle = post.metaTitle ?? post.title;
  const description = post.metaDescription ?? post.excerpt;
  const imageUrl = `${siteUrl.replace(/\/+$/, "")}${post.ogImage ?? `/og-images/${post.slug}.jpg`}`;
  return {
    title: metaTitle,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: ogTitle,
      description,
      type: "article",
      publishedTime: `${post.date}T00:00:00.000Z`,
      authors: [post.author],
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
      title: ogTitle,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const sorted = [...allBlogPosts].sort((a, b) => a.date.localeCompare(b.date));
  const idx = sorted.findIndex((p) => p.slug === post.slug);
  const prev = idx > 0 ? sorted[idx - 1] : null;
  const next = idx < sorted.length - 1 ? sorted[idx + 1] : null;

  const base = siteUrl.replace(/\/+$/, "");
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Organization", name: post.author },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${base}/blog/${post.slug}` },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${base}/blog` },
      { "@type": "ListItem", position: 3, name: post.category, item: `${base}/blog/category/${categorySlug(post.category)}` },
      { "@type": "ListItem", position: 4, name: post.title, item: `${base}/blog/${post.slug}` },
    ],
  };

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${base}/blog/${post.slug}`,
        url: `${base}/blog/${post.slug}`,
        name: post.metaTitle ?? `${post.title} — Blog`,
        description: post.metaDescription ?? post.excerpt,
        datePublished: post.date,
        isPartOf: {
          "@type": "WebSite",
          "@id": `${base}/`,
          name: "Random Pokémon Picker",
          url: `${base}/`,
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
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
        <Link
          href={`/blog/category/${categorySlug(post.category)}`}
          className="hover:underline"
        >
          {post.category}
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page" className="text-slate-700 dark:text-slate-200">
          {post.title}
        </span>
      </nav>

      <div className="mt-6 overflow-hidden rounded-2xl">
        <PostCover post={post} />
      </div>

      <article className="mt-6">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <Link
            href={`/blog/category/${categorySlug(post.category)}`}
            className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {post.category}
          </Link>
          <span className="ml-2">
            {formatPostDate(post.date)} · {post.readingMinutes} min read
          </span>
        </p>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          by{" "}
          <Link href="/author/team" className="font-medium underline">
            {post.author}
          </Link>
        </p>
        <p className="mt-4 text-lg text-slate-600 italic dark:text-slate-300">
          {post.excerpt}
        </p>
        <div
          className="blog-content mt-6 space-y-4 text-slate-700 leading-relaxed dark:text-slate-200 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:dark:text-slate-100 [&_p]:text-base"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      <nav
        aria-label="previous and next posts"
        className="mt-10 flex items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800"
      >
        {prev ? (
          <Link
            href={`/blog/${prev.slug}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="block text-xs text-slate-400">← previous post</span>
            <span className="block font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/blog/${next.slug}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-right shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="block text-xs text-slate-400">next post →</span>
            <span className="block font-medium">{next.title}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
