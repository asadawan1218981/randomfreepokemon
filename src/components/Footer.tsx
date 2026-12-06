import Link from "next/link";
import { GAME_LINKS, MORE_LINKS, TOOL_LINKS } from "@/lib/nav";

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Credits", href: "/credits" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Type Chart", href: "/type-chart" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-bold lowercase tracking-tight text-slate-900 dark:text-white">
              random pokémon picker
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Generate random Pokémon with custom filters and explore new team
              possibilities. Catch &apos;em all with style!
            </p>
          </div>
          <nav aria-label="Explore">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-white">
              Explore
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-red-600 hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Tools">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-white">
              Tools
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {TOOL_LINKS.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="hover:text-red-600 hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Play">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-white">
              Play
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {GAME_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-red-600 hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
              {MORE_LINKS.filter((l) => l.label === "Know Your Pokémon").map(
                (link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-red-600 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-sm dark:border-slate-800">
          <p>
            © 2026 Random Pokémon Picker. Made with ♥ for trainers everywhere.
            Pokémon images &amp; names are property of Nintendo / Game Freak.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            This is a fan-made project and is not affiliated with, endorsed by,
            or connected to Nintendo, Game Freak, or The Pokémon Company.
          </p>
        </div>
      </div>
    </footer>
  );
}
