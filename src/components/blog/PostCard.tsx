import Link from "next/link";
import {
  blogCategories,
  categorySlug,
  coverEntries,
  formatPostDate,
  type BlogPost,
} from "@/lib/blog";

/**
 * Shared blog card: the whole card links to the post, with a cover banner
 * built from the post's featured Pokémon artwork (official artwork, same
 * remote source as the rest of the site) on a per-category gradient.
 * The cover art is an original composition — not the original site's
 * illustrations.
 */

const CATEGORY_STYLE: Record<string, { badge: string; gradient: string; pill: string }> = {
  guides: {
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    gradient:
      "from-amber-100 via-orange-100 to-rose-100 dark:from-amber-900/50 dark:via-orange-900/40 dark:to-rose-900/40",
    pill: "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:hover:bg-amber-900/60",
  },
  "rankings-data": {
    badge: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
    gradient:
      "from-green-100 via-emerald-100 to-teal-100 dark:from-green-900/50 dark:via-emerald-900/40 dark:to-teal-900/40",
    pill: "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-200 dark:hover:bg-green-900/60",
  },
  "news-updates": {
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
    gradient:
      "from-blue-100 via-indigo-100 to-sky-100 dark:from-blue-900/50 dark:via-indigo-900/40 dark:to-sky-900/40",
    pill: "bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-200 dark:hover:bg-blue-900/60",
  },
};

const FALLBACK = {
  badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  gradient:
    "from-slate-100 via-slate-200 to-slate-100 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800",
  pill: "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700",
};

function styleFor(post: BlogPost) {
  return CATEGORY_STYLE[categorySlug(post.category)] ?? FALLBACK;
}

export function PostCover({ post }: { post: BlogPost }) {
  if (post.ogImage) {
    return (
      <div className="aspect-[1200/630] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={post.ogImage}
          alt={post.title}
          width={1200}
          height={630}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }
  const entries = coverEntries(post);
  const style = styleFor(post);
  return (
    <div
      className={`flex h-44 items-end justify-center gap-1 overflow-hidden bg-gradient-to-br ${style.gradient}`}
    >
      {entries.map((entry, i) => (
        <img
          key={entry.slug}
          src={entry.sprites.official ?? entry.sprites.front ?? ""}
          alt={entry.name}
          width={144}
          height={144}
          loading="lazy"
          className={`h-36 w-36 object-contain drop-shadow-md ${
            i === 1 ? "-translate-y-2 scale-110" : ""
          }`}
        />
      ))}
    </div>
  );
}

/** "Browse by category:" pills. Active pill is `active` (a category slug) or "all". */
export function CategoryPills({ active = "all" }: { active?: string }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-medium text-slate-700 dark:text-slate-200">
        Browse by category:
      </span>
      <Link
        href="/blog"
        aria-current={active === "all" ? "page" : undefined}
        className={`rounded-full px-3 py-1 font-medium transition ${
          active === "all"
            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        }`}
      >
        All
      </Link>
      {blogCategories.map((c) => {
        const style = CATEGORY_STYLE[c.slug] ?? FALLBACK;
        const isActive = active === c.slug;
        return (
          <Link
            key={c.slug}
            href={`/blog/category/${c.slug}`}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-full px-3 py-1 font-medium transition ${style.pill} ${
              isActive ? "ring-2 ring-slate-900 dark:ring-white" : ""
            }`}
          >
            {c.name}
          </Link>
        );
      })}
    </p>
  );
}

export default function PostCard({ post }: { post: BlogPost }) {
  const style = styleFor(post);
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <PostCover post={post} />
      <div className="p-5">
        <p className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-1 font-medium ${style.badge}`}>
            {post.category}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            {formatPostDate(post.date)} · {post.readingMinutes} min read
          </span>
        </p>
        <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900 group-hover:underline dark:text-white">
          {post.title}
        </h2>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {post.excerpt}
        </p>
      </div>
    </Link>
  );
}
