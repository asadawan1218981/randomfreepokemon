import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and Conditions — Random Pokémon Picker",
  description:
    "Terms and conditions for the Random Pokémon Picker: non-commercial use of a free fan-made tool. Provided as-is, not affiliated with Nintendo or Game Freak.",
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Terms and Conditions — Random Pokémon Picker",
    description: "Terms and conditions for the Random Pokémon Picker: non-commercial use of a free fan-made tool. Provided as-is, not affiliated with Nintendo or Game Freak.",
    type: "website",
    url: "/terms",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/terms.jpg`,
        width: 1200,
        height: 630,
        alt: "Terms and Conditions — Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/terms.jpg`,
        width: 1200,
        height: 630,
        alt: "Terms and Conditions — Random Pokémon Picker",
      },
    ],
    title: "Terms and Conditions — Random Pokémon Picker",
    description: "Terms and conditions for the Random Pokémon Picker: non-commercial use of a free fan-made tool. Provided as-is, not affiliated with Nintendo or Game Freak.",
  },
  robots: { index: true, follow: true },
};

const linkClass = "text-blue-600 underline dark:text-blue-400";
const externalLinkClass = "text-blue-600 underline dark:text-blue-400";

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={externalLinkClass}
    >
      {children}
    </a>
  );
}

const base = siteUrl.replace(/\/+$/, "");

const pageSchemaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
        { "@type": "ListItem", position: 2, name: "Terms and Conditions", item: `${base}/terms` },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${base}/terms`,
      url: `${base}/terms`,
      name: "Terms and Conditions — Random Pokémon Picker",
      description: "Terms and conditions for the Random Pokémon Picker: non-commercial use of a free fan-made tool. Provided as-is, not affiliated with Nintendo or Game Freak.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};

export default function TermsPage() {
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
        <span aria-current="page">terms and conditions</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">terms and conditions</h1>
      <p className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400">
        Last updated: November 8, 2026
      </p>

      <div className="mt-8 space-y-8 leading-relaxed text-slate-600 dark:text-slate-300">
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            1. Agreement to Terms
          </h2>
          <p className="mt-3">
            By accessing or using Random Pokémon Picker (&ldquo;the Website&rdquo;,
            &ldquo;the Service&rdquo;), you agree to these Terms and Conditions and accept
            responsibility for complying with any applicable laws where you
            live. If you don&rsquo;t agree, please don&rsquo;t use the site.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            2. Use License
          </h2>
          <p className="mt-3">
            You&rsquo;re welcome to use the Service for personal, non-commercial
            purposes — browsing, playing the games, planning Pokémon teams,
            sharing links to specific pages, and so on. While using the site
            you agree not to:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Scrape, mirror, or republish substantial portions of the
              site&rsquo;s data or pages
            </li>
            <li>
              Use the site or any of its content for a commercial purpose
              without permission
            </li>
            <li>
              Attempt to decompile or reverse-engineer the software running
              the site
            </li>
            <li>
              Remove copyright notices or other proprietary markings from the
              site
            </li>
            <li>
              Send automated traffic that degrades the Service for others
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            3. Disclaimer
          </h2>
          <p className="mt-3">
            The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
            basis, without warranties of any kind, express or implied. We do
            not guarantee that the Service will be uninterrupted, error-free,
            secure, or available at any specific time.
          </p>
          <p className="mt-3">
            Random Pokémon Picker disclaims all implied warranties including,
            without limitation, warranties of merchantability, fitness for a
            particular purpose, non-infringement, and accuracy of information.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            4. Limitations
          </h2>
          <p className="mt-3">
            To the maximum extent permitted by applicable law, in no event
            shall Random Pokémon Picker or its operator be liable for any
            indirect, incidental, special, consequential, or punitive damages
            — including, without limitation, lost profits, lost data, or
            business interruption — arising out of or in connection with your
            use of (or inability to use) the Service, even if we have been
            advised of the possibility of such damages.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            5. Accuracy of Materials
          </h2>
          <p className="mt-3">
            The materials on Random Pokémon Picker&rsquo;s website may contain
            technical, typographical, or photographic errors. We don&rsquo;t
            warrant that the materials are accurate, complete, or current, and
            we may update or correct content at any time without notice. Where
            the site relies on third-party data (e.g. Pokédex stats, type
            matchups), that data is provided in good faith but isn&rsquo;t
            guaranteed to be authoritative.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            6. Third-Party Links
          </h2>
          <p className="mt-3">
            The Service may link to third-party websites, including social
            platforms (Discord) and data sources (
            <ExternalLink href="https://pokeapi.co">PokéAPI</ExternalLink>,{" "}
            <ExternalLink href="https://pokemonshowdown.com">
              Pokémon Showdown
            </ExternalLink>
            ). We don&rsquo;t control those sites, haven&rsquo;t reviewed all of their
            content, and aren&rsquo;t responsible for what they do or say. Following
            any external link is at your own risk and subject to that
            site&rsquo;s own terms and privacy policy.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            7. Service Changes &amp; Advertising
          </h2>
          <p className="mt-3">
            We may add features, remove features, or change how the Service
            works at any time. The Service currently shows no advertisements
            and contains no sponsored content or affiliate links. Continuing to
            use the Service after a change means you accept the change.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            8. Modifications to These Terms
          </h2>
          <p className="mt-3">
            We may revise these Terms and Conditions from time to time. The
            current version is always available on this page, and the
            &ldquo;Last updated&rdquo; date at the top reflects the most recent
            revision. By continuing to use the Service after we post a change,
            you accept the updated terms. For substantive changes we&rsquo;ll try
            to flag the update visibly for a reasonable period.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            9. Pokémon Trademark
          </h2>
          <p className="mt-3">
            Pokémon and all related names, images, and content are registered
            trademarks of Nintendo, Game Freak, and Creatures Inc. This
            website is an independent fan project. It is not affiliated with,
            endorsed by, sponsored by, or specifically approved by Nintendo,
            Game Freak, or Creatures Inc. The Service is intended for
            informational and entertainment purposes only.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            10. Contact
          </h2>
          <p className="mt-3">
            Questions about these Terms and Conditions? Reach out through the{" "}
            <Link href="/contact" className={linkClass}>
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
