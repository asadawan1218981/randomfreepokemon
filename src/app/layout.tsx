import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { siteUrl } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // metadataBase makes every relative canonical / OG URL resolve to an
  // absolute URL against NEXT_PUBLIC_SITE_URL (default http://localhost:3000).
  metadataBase: new URL(siteUrl),
  title: "Random Pokémon Picker",
  description:
    "Generate random Pokémon with custom filters and explore new team possibilities. Filter by type, generation, region, stats, nature and more.",
  // Site-wide default social image (audit P1): the homepage banner.
  // Every page that defines its own openGraph.images replaces this
  // default wholesale (Next.js metadata merges shallowly), so a page's
  // own image is the first/only og:image on that page. Pages without
  // their own openGraph (e.g. blog category pages) fall back to this.
  openGraph: {
    title: "Random Pokémon Picker",
    description:
      "Generate random Pokémon with custom filters and explore new team possibilities. Filter by type, generation, region, stats, nature and more.",
    type: "website",
    url: "/",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/homepage.jpg`,
        width: 1200,
        height: 630,
        alt: "Random Pokémon Generator & Picker | Generate Random Pokémon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Random Pokémon Picker",
    description:
      "Generate random Pokémon with custom filters and explore new team possibilities. Filter by type, generation, region, stats, nature and more.",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/homepage.jpg`,
        width: 1200,
        height: 630,
        alt: "Random Pokémon Generator & Picker | Generate Random Pokémon",
      },
    ],
  },
};

// Shared site-level structured data, emitted once in the root layout so
// every page carries it: Organization + WebSite in a single @graph block.
// No SearchAction: the site search runs entirely client-side over local
// data, it is not a searchable endpoint. No sameAs: the site links to
// generic service homepages, not real profiles. No logo: no brand logo
// file exists.
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Random Pokémon Picker",
      url: siteUrl.replace(/\/+$/, ""),
    },
    {
      "@type": "WebSite",
      name: "Random Pokémon Picker",
      url: siteUrl.replace(/\/+$/, ""),
      description:
        "Roll random Pokémon with the filters you choose — type, generation, region, stats, nature, ability and more. Free, no sign-up, works right in your browser.",
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved theme before first paint to avoid a flash. The
            Header toggle writes "dark" | "light" to localStorage key rpp-theme
            and toggles the .dark class on <html>. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('rpp-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
