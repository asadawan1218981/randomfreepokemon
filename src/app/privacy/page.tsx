import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy — Random Pokémon Picker",
  description:
    "Privacy policy: the Random Pokémon Picker has no accounts, collects no personal data, runs no ads and uses no trackers. Your settings stay in your own browser.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy Policy — Random Pokémon Picker",
    description: "Privacy policy: the Random Pokémon Picker has no accounts, collects no personal data, runs no ads and uses no trackers. Your settings stay in your own browser.",
    type: "website",
    url: "/privacy",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/privacy.jpg`,
        width: 1200,
        height: 630,
        alt: "Privacy Policy — Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/privacy.jpg`,
        width: 1200,
        height: 630,
        alt: "Privacy Policy — Random Pokémon Picker",
      },
    ],
    title: "Privacy Policy — Random Pokémon Picker",
    description: "Privacy policy: the Random Pokémon Picker has no accounts, collects no personal data, runs no ads and uses no trackers. Your settings stay in your own browser.",
  },
  robots: { index: true, follow: true },
};

const linkClass = "text-blue-600 underline dark:text-blue-400";

const base = siteUrl.replace(/\/+$/, "");

const pageSchemaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
        { "@type": "ListItem", position: 2, name: "Privacy Policy", item: `${base}/privacy` },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${base}/privacy`,
      url: `${base}/privacy`,
      name: "Privacy Policy — Random Pokémon Picker",
      description: "Privacy policy: the Random Pokémon Picker has no accounts, collects no personal data, runs no ads and uses no trackers. Your settings stay in your own browser.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};

export default function PrivacyPage() {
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
        <span aria-current="page">privacy policy</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">privacy policy</h1>
      <p className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400">
        Last updated: November 8, 2026
      </p>

      <div className="mt-8 space-y-8 leading-relaxed text-slate-600 dark:text-slate-300">
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Overview
          </h2>
          <p className="mt-3">
            Random Pokémon Picker (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) operates
            this website (the &ldquo;Service&rdquo;). This policy explains what data the
            Service collects, why, and which third-party providers handle that
            data on our behalf.
          </p>
          <p className="mt-3">
            We&rsquo;ve tried to keep this short and honest. If anything is unclear,
            please reach out via the{" "}
            <Link href="/contact" className={linkClass}>
              Contact page
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            What We Collect
          </h2>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            Browsing &amp; usage data
          </h3>
          <p className="mt-2">
            The site itself collects nothing about you. The hosting platform that
            serves the site may receive standard technical information when you
            visit — your IP address, browser and device type, the pages you
            visit, the referring site, and timestamps. That is used for basic
            operations and security (keeping the site up and stopping abuse).
            We run no analytics of our own, so no browsing profile is built.
          </p>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            Pokémon votes
          </h3>
          <p className="mt-2">
            When you tap &ldquo;Smash&rdquo; or &ldquo;Pass&rdquo; in the Smash or Pass game, your
            vote is saved only in your own browser&rsquo;s local storage, on your
            device. Votes are never sent to a server, and they are not tied to
            any account or identifier — there are no accounts on this site, and
            no leaderboards leave your device.
          </p>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            Contact form
          </h3>
          <p className="mt-2">
            The form on the{" "}
            <Link href="/contact" className={linkClass}>
              Contact page
            </Link>{" "}
            opens your own mail client — the site does not submit or store your
            message itself. If you send it, we receive the name, email address,
            subject, and message you wrote. We use it solely to read and reply.
            We do not add you to a mailing list and we do not share it.
          </p>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            Problem reports
          </h3>
          <p className="mt-2">
            There is no &ldquo;Report a problem&rdquo; feature on this site yet, so no
            problem report is collected and nothing about your device, game
            settings, or game state is sent for that purpose. If such a
            feature is added later, this section will be updated to say
            exactly what it sends.
          </p>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            On-device storage
          </h3>
          <p className="mt-2">
            Several features (Favorites picker, Smash or Pass history, Pokémon
            Wordle and Who&rsquo;s That Pokémon stats, picker settings) save their
            state to your browser&rsquo;s <strong>localStorage</strong>. It&rsquo;s only
            used to remember your progress between visits, and it stays on your
            device. You can clear it any time through your browser&rsquo;s site-data
            controls.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Third-Party Services We Use
          </h2>
          <p className="mt-3">
            The Service is built on the providers below. Each one receives a
            specific slice of your data to perform its function:
          </p>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            GitHub (sprites &amp; cries)
          </h3>
          <p className="mt-2">
            Pokémon sprites and cries are loaded from public hosting on GitHub&rsquo;s
            servers. When your browser loads them, GitHub receives the standard
            technical information of any file request (your IP address and
            browser type). No account or personal data is sent with those
            requests.
          </p>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            Hosting provider
          </h3>
          <p className="mt-2">
            The site is served by a hosting platform chosen by the site owner.
            That provider may keep server logs with standard technical data
            (IP address, pages requested, timestamps) to keep the site running
            and secure. How long those logs are kept depends on the
            provider&rsquo;s own policy.
          </p>

          <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-slate-100">
            What we do not use
          </h3>
          <p className="mt-2">
            This site currently runs no analytics, no advertisements, no
            CAPTCHA or bot-check service, no database, and no email-delivery
            service. That means it does not use the providers named on the
            original site&rsquo;s policy — no Google Analytics, no Cloudflare
            Turnstile, no Supabase database, no Upstash rate limiting, and no
            email-delivery service such as Purelymail. If any of these are
            added later — for example when user data is stored through a
            hosting platform — this page will be updated to name them and say
            what data each one receives.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Cookies
          </h2>
          <p className="mt-3">
            We do not set any tracking cookies of our own. Any cookies set on
            this site come only from the hosting platform serving it — for
            example a security cookie to detect malicious traffic. We run no
            analytics, so no analytics cookies are set.
          </p>
          <p className="mt-3">
            You can refuse or delete cookies from your browser settings. Doing
            so will not break the Service&rsquo;s core features because we keep all
            interactive state in localStorage on your device, not in cookies.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Data Retention
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Game stats and votes:</strong> kept only on your device,
              until you clear them.
            </li>
            <li>
              <strong>Contact form messages:</strong> retained for as long as
              needed to respond and follow up; otherwise deletable on request.
            </li>
            <li>
              <strong>localStorage on your device:</strong> stays until you
              clear it.
            </li>
            <li>
              <strong>Hosting logs (if any):</strong> kept according to the
              hosting provider&rsquo;s own policy.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Your Rights
          </h2>
          <p className="mt-3">
            Depending on where you live (e.g. GDPR for the EU/UK, CCPA for
            California), you may have the right to:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Request a copy of any personal data we hold about you (in
              practice, this is usually limited to contact-form messages
              you&rsquo;ve sent).
            </li>
            <li>Ask us to delete that data.</li>
            <li>
              Ask us to correct anything inaccurate, or to stop using your data
              for analytics.
            </li>
            <li>
              Lodge a complaint with your local data-protection authority if you
              believe we&rsquo;ve mishandled your data.
            </li>
          </ul>
          <p className="mt-3">
            To exercise any of these, email us via the{" "}
            <Link href="/contact" className={linkClass}>
              Contact page
            </Link>{" "}
            with a brief description of your request.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Children&rsquo;s Privacy
          </h2>
          <p className="mt-3">
            The Service is not directed to children under 13. We do not
            knowingly collect personal data from children under 13 — in fact,
            we collect no personal data from any visitor. If you believe a child
            has submitted information through the contact form, please let us
            know and we&rsquo;ll delete it.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Policy Updates
          </h2>
          <p className="mt-3">
            We&rsquo;ll revise this page if our data practices change — e.g. if we
            add or remove a third-party provider. The &ldquo;Last updated&rdquo; date at
            the top of the page reflects the most recent revision. For
            significant changes, we&rsquo;ll also try to flag the change visibly
            (e.g. via a notice on the homepage) for a reasonable period.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Contact
          </h2>
          <p className="mt-3">
            Questions, requests, or feedback about this Privacy Policy? Reach
            out through the{" "}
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
