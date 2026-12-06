import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostCard, { CategoryPills } from "@/components/blog/PostCard";
import { blogCategories, categoryBySlug, getPostsByCategory } from "@/lib/blog";

export function generateStaticParams() {
  return blogCategories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return { title: "Category not found — Blog" };
  return {
    title: `${category.name} — Blog`,
    description: category.description,
    alternates: { canonical: `/blog/category/${category.slug}` },
    openGraph: {
      title: `${category.name} — Blog`,
      description: category.description,
      type: "website",
      url: `/blog/category/${category.slug}`,
      siteName: "Random Pokémon Picker",
      images: [
        {
          url: `${siteUrl.replace(/\/+$/, "")}/og-images/blog.jpg`,
          width: 1200,
          height: 630,
          alt: `${category.name} — Blog`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} — Blog`,
      description: category.description,
      images: [
        {
          url: `${siteUrl.replace(/\/+$/, "")}/og-images/blog.jpg`,
          width: 1200,
          height: 630,
          alt: `${category.name} — Blog`,
        },
      ],
    },
    robots: { index: true, follow: true },
  };
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();
  const posts = getPostsByCategory(slug);

  const base = siteUrl.replace(/\/+$/, "");
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${base}/blog` },
      { "@type": "ListItem", position: 3, name: category.name, item: `${base}/blog/category/${category.slug}` },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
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
        <span aria-current="page">{category.name}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{category.name}</h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        {category.description}
      </p>

      <div className="mt-6">
        <CategoryPills active={slug} />
      </div>

      {posts.length === 0 ? (
        <p className="mt-8 text-slate-500 dark:text-slate-400">
          no posts in this category yet — check back soon.
        </p>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}

      <p className="mt-8 text-sm">
        <Link href="/blog" className="underline">
          ← all blog posts
        </Link>
      </p>
    </div>
  );
}
