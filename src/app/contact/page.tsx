import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "./ContactForm";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact — Random Pokémon Picker",
  description:
    "Spotted a mistake in the data, found a bug, or have an idea for a new tool or game? Send us a message.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact — Random Pokémon Picker",
    description: "Spotted a mistake in the data, found a bug, or have an idea for a new tool or game? Send us a message.",
    type: "website",
    url: "/contact",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/contact.jpg`,
        width: 1200,
        height: 630,
        alt: "Contact — Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/contact.jpg`,
        width: 1200,
        height: 630,
        alt: "Contact — Random Pokémon Picker",
      },
    ],
    title: "Contact — Random Pokémon Picker",
    description: "Spotted a mistake in the data, found a bug, or have an idea for a new tool or game? Send us a message.",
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
        { "@type": "ListItem", position: 2, name: "Contact", item: `${base}/contact` },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${base}/contact`,
      url: `${base}/contact`,
      name: "Contact — Random Pokémon Picker",
      description: "Spotted a mistake in the data, found a bug, or have an idea for a new tool or game? Send us a message.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchemaJsonLd) }}
      />
      <nav aria-label="breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">contact</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">contact</h1>
      <h2 className="mt-6 text-xl font-bold text-slate-900 dark:text-slate-100">
        how to reach us
      </h2>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        spotted a mistake in the data, found a bug, or have an idea for a new
        tool or game? send us a message. the form opens your own mail client —
        nothing is stored on this site.
      </p>

      <h2 className="mt-8 text-xl font-bold text-slate-900 dark:text-slate-100">
        what to include in your message
      </h2>
      <ContactForm />
    </div>
  );
}
