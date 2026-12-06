import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allTypes, typeByName } from "@/lib/data";
import { allPokemon, getForms, getPokemonBySlug } from "@/lib/data-full";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { formatDexNumber, formatHeight, formatWeight, prettyName } from "@/lib/format";
import { typeBadgeClass, typeBgClass } from "@/lib/type-colors";
import { siteUrl } from "@/lib/site";
import CryButton from "./CryButton";

export function generateStaticParams() {
  return allPokemon.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getPokemonBySlug(slug);
  if (!entry) return { title: "Pokémon not found — Know Your Pokémon" };
  const name = prettyName(entry.name);
  return {
    title: `${name} — Know Your Pokémon`,
    description: entry.flavorText || `${name}, the ${entry.category}.`,
    alternates: { canonical: `/know-your-pokemon/${entry.slug}` },
    openGraph: {
      title: `${name} — Know Your Pokémon`,
      description: entry.flavorText || `${name}, the ${entry.category}.`,
      images: entry.sprites.official
        ? [{ url: entry.sprites.official, width: 475, height: 475 }]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — Know Your Pokémon`,
      description: entry.flavorText || `${name}, the ${entry.category}.`,
      images: entry.sprites.official ? [entry.sprites.official] : [],
    },
    robots: { index: true, follow: true },
  };
}

const STAT_LABELS: { key: keyof PokemonEntry["stats"]; label: string }[] = [
  { key: "hp", label: "hp" },
  { key: "attack", label: "attack" },
  { key: "defense", label: "defense" },
  { key: "specialAttack", label: "sp. attack" },
  { key: "specialDefense", label: "sp. defense" },
  { key: "speed", label: "speed" },
];

const ROMAN: Record<number, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
  5: "V",
  6: "VI",
  7: "VII",
  8: "VIII",
  9: "IX",
};

/** Effectiveness of an attacking type against this Pokémon's type(s). */
function effectivenessAgainst(attackingType: string, defendingTypes: string[]): number {
  const info = typeByName.get(attackingType);
  if (!info) return 1;
  let mult = 1;
  for (const def of defendingTypes) {
    if (info.noDamageTo.includes(def)) mult *= 0;
    else if (info.doubleDamageTo.includes(def)) mult *= 2;
    else if (info.halfDamageTo.includes(def)) mult *= 0.5;
  }
  return mult;
}

function genderText(genderRate: number): string {
  if (genderRate === -1) return "genderless";
  const female = (genderRate / 8) * 100;
  const male = 100 - female;
  return `${male}% male / ${female}% female`;
}

/** PokéAPI egg-group slugs -> the display names used in the games. */
const EGG_GROUP_NAMES: Record<string, string> = {
  monster: "Monster",
  bug: "Bug",
  dragon: "Dragon",
  fairy: "Fairy",
  flying: "Flying",
  ground: "Field",
  humanshape: "Human-Like",
  indeterminate: "Amorphous",
  mineral: "Mineral",
  plant: "Grass",
  water1: "Water 1",
  water2: "Water 2",
  water3: "Water 3",
  ditto: "Ditto",
  "no-eggs": "Undiscovered",
};

function eggGroupsText(groups: string[]): string {
  if (groups.length === 0) return "—";
  return groups.map((g) => EGG_GROUP_NAMES[g] ?? prettyName(g)).join(", ");
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default async function PokemonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getPokemonBySlug(slug);
  if (!entry) notFound();

  const name = prettyName(entry.name);
  const forms = getForms(entry);
  const defaults = allPokemon
    .filter((p) => p.isDefault)
    .sort((a, b) => a.id - b.id);
  const prev = [...defaults].reverse().find((p) => p.id < entry.id) ?? null;
  const next = defaults.find((p) => p.id > entry.id) ?? null;
  const genCount = defaults.filter((p) => p.generation === entry.generation).length;

  // Type defences: for each attacking type, the multiplier against this Pokémon.
  const defences = allTypes.map((t) => ({
    type: t.name,
    mult: effectivenessAgainst(t.name, entry.types),
  }));
  const weaknesses = defences.filter((d) => d.mult > 1);
  const resistances = defences.filter((d) => d.mult > 0 && d.mult < 1);
  const immunities = defences.filter((d) => d.mult === 0);

  const chain = (entry.evolutionChain ?? [])
    .map((s) => getPokemonBySlug(s))
    .filter((p): p is PokemonEntry => Boolean(p));

  const base = siteUrl.replace(/\/+$/, "");
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Know Your Pokémon",
        item: `${base}/know-your-pokemon`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: entry.region,
        item: `${base}/know-your-pokemon/generation/${entry.generation}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name,
        item: `${base}/know-your-pokemon/${entry.slug}`,
      },
    ],
  };

  const sprites: { label: string; url: string | null }[] = [
    { label: "official artwork", url: entry.sprites.official },
    { label: "animated", url: entry.sprites.animated },
    { label: "pixel", url: entry.sprites.front },
    { label: "shiny", url: entry.sprites.frontShiny },
    { label: "dream world", url: entry.sprites.dreamWorld },
  ].filter((s) => s.url);

  const trivia: string[] = [
    `one of ${genCount} pokémon introduced in generation ${ROMAN[entry.generation] ?? entry.generation} (${entry.region}).`,
    `the ${entry.category.toLowerCase()} — it stands ${formatHeight(entry.height)} tall and weighs ${formatWeight(entry.weight)}.`,
  ];
  if (entry.isLegendary) trivia.push("a legendary pokémon, one of the rarest kinds in the pokédex.");
  if (entry.isMythical) trivia.push("a mythical pokémon, originally only available through special events.");
  if (entry.isBaby) trivia.push("a baby pokémon.");
  if (entry.evolutionStage === 0 && chain.length > 1)
    trivia.push(`the first stage of a ${chain.length}-stage evolution chain.`);
  if (entry.evolutionStage === 2)
    trivia.push(`the final stage of its evolution chain.`);
  trivia.push(`its base stat total is ${entry.total}.`);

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
        <Link href="/know-your-pokemon" className="hover:underline">
          know your pokémon
        </Link>
        <span aria-hidden="true"> / </span>
        <Link
          href={`/know-your-pokemon/generation/${entry.generation}`}
          className="hover:underline"
        >
          {entry.region}
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{name}</span>
      </nav>

      {/* header */}
      <header className="mt-6 flex flex-col items-center gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start dark:border-slate-800 dark:bg-slate-900">
        {entry.sprites.official ? (
          <img
            src={entry.sprites.official}
            alt={name}
            width={240}
            height={240}
            className="h-60 w-60 object-contain"
          />
        ) : null}
        <div className="text-center sm:text-left">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {formatDexNumber(entry.id)} · generation {ROMAN[entry.generation] ?? entry.generation} ·{" "}
            {entry.region}
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{name}</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-300">{entry.category}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            {entry.types.map((t) => (
              <span
                key={t}
                className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${typeBadgeClass(t)}`}
              >
                {t}
              </span>
            ))}
            {entry.isLegendary ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                legendary
              </span>
            ) : null}
            {entry.isMythical ? (
              <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-800 dark:bg-violet-900 dark:text-violet-200">
                mythical
              </span>
            ) : null}
          </div>
          {entry.flavorText ? (
            <p className="mt-4 max-w-xl text-slate-600 italic dark:text-slate-300">
              “{entry.flavorText}”
            </p>
          ) : null}
          {entry.cryUrl ? (
            <div className="mt-4">
              <CryButton cryUrl={entry.cryUrl} name={name} />
            </div>
          ) : null}
        </div>
      </header>

      {/* forms */}
      {forms.length > 1 ? (
        <section aria-label="forms" className="mt-6">
          <h2 className="text-lg font-bold">forms</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {forms.map((f) => (
              <Link
                key={f.slug}
                href={`/know-your-pokemon/${f.slug}`}
                aria-current={f.slug === entry.slug ? "page" : undefined}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                  f.slug === entry.slug
                    ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {prettyName(f.name)}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* pokédex data */}
        <Section title="pokédex data">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {[
              ["height", formatHeight(entry.height)],
              ["weight", formatWeight(entry.weight)],
              ["category", entry.category],
              ["habitat", entry.habitat ? prettyName(entry.habitat) : "unknown"],
              ["shape", entry.shape ? prettyName(entry.shape) : "unknown"],
              ["color", entry.color ? prettyName(entry.color) : "unknown"],
              [
                "generation",
                `generation ${ROMAN[entry.generation] ?? entry.generation}`,
              ],
              ["region", entry.region],
              ["base experience", String(entry.baseExperience)],
              [
                "evolution stage",
                entry.evolutionStage === 0
                  ? "basic"
                  : entry.evolutionStage === 1
                    ? "stage 1"
                    : "stage 2",
              ],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-medium text-slate-500 capitalize dark:text-slate-400">
                  {k}
                </dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
        </Section>

        {/* base stats */}
        <Section title="base stats">
          <ul className="space-y-2.5">
            {STAT_LABELS.map(({ key, label }) => (
              <li key={key} className="flex items-center gap-3 text-sm">
                <span className="w-24 shrink-0 text-right font-medium text-slate-500 capitalize dark:text-slate-400">
                  {label}
                </span>
                <span className="w-8 shrink-0 text-right font-semibold tabular-nums">
                  {entry.stats[key]}
                </span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <span
                    className={`block h-full rounded-full ${typeBgClass(entry.types[0])}`}
                    style={{ width: `${Math.min(100, (entry.stats[key] / 255) * 100)}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              total
            </span>{" "}
            <span className="text-lg font-bold tabular-nums">{entry.total}</span>
          </p>
        </Section>

        {/* type defences */}
        <Section title="type defences">
          {[
            { label: "weak to", items: weaknesses, note: "takes extra damage" },
            { label: "resistant to", items: resistances, note: "takes less damage" },
            { label: "immune to", items: immunities, note: "takes no damage" },
          ].map(({ label, items, note }) => (
            <div key={label} className="mb-4 last:mb-0">
              <p className="text-sm font-medium text-slate-500 capitalize dark:text-slate-400">
                {label} <span className="font-normal normal-case">({note})</span>
              </p>
              {items.length === 0 ? (
                <p className="mt-1.5 text-sm text-slate-400">none</p>
              ) : (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {items.map(({ type, mult }) => (
                    <span
                      key={type}
                      title={`${mult}× damage`}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${typeBadgeClass(type)}`}
                    >
                      {type} · {mult}×
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </Section>

        {/* abilities */}
        <Section title="abilities">
          <ul className="space-y-2 text-sm">
            {entry.abilities.map((a) => (
              <li key={a.name} className="flex items-baseline gap-2">
                <span className="font-medium capitalize">
                  {prettyName(a.name)}
                </span>
                {a.isHidden ? (
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800 dark:bg-violet-900 dark:text-violet-200">
                    hidden ability
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            hidden abilities are rarer and usually only found on pokémon caught
            or bred in special ways.
          </p>
        </Section>

        {/* evolution */}
        <Section title="evolution chain">
          {chain.length <= 1 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {name} does not evolve.
            </p>
          ) : (
            <ol className="flex flex-wrap items-center gap-3">
              {chain.map((stage, i) => (
                <li key={stage.slug} className="flex items-center gap-3">
                  {i > 0 ? (
                    <span aria-hidden="true" className="text-slate-400">→</span>
                  ) : null}
                  <Link
                    href={`/know-your-pokemon/${stage.slug}`}
                    className={`flex flex-col items-center rounded-lg border p-2 text-center transition hover:shadow-md ${
                      stage.slug === entry.slug
                        ? "border-slate-900 dark:border-white"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {stage.sprites.official ? (
                      <img
                        src={stage.sprites.official}
                        alt={prettyName(stage.name)}
                        loading="lazy"
                        width={80}
                        height={80}
                        className="h-20 w-20 object-contain"
                      />
                    ) : null}
                    <span className="text-sm font-medium">
                      {prettyName(stage.name)}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatDexNumber(stage.id)}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
          {entry.evolvesFrom ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              evolves from{" "}
              <Link
                href={`/know-your-pokemon/${entry.evolvesFrom}`}
                className="font-medium text-slate-900 underline dark:text-white"
              >
                {prettyName(entry.evolvesFrom)}
              </Link>
            </p>
          ) : null}
        </Section>

        {/* breeding & training */}
        <Section title="breeding & training">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                gender ratio
              </dt>
              <dd className="mt-0.5">{genderText(entry.genderRate)}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                base experience
              </dt>
              <dd className="mt-0.5">{entry.baseExperience}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                egg groups
              </dt>
              <dd className="mt-0.5">{eggGroupsText(entry.eggGroups ?? [])}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            genderless pokémon can only breed with ditto. pokémon in the
            undiscovered egg group cannot breed.
          </p>
        </Section>

        {/* trivia */}
        <Section title="trivia">
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {trivia.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </Section>

        {/* sprites & cry */}
        <Section title="sprites & cry">
          <div className="flex flex-wrap items-end gap-4">
            {sprites.map((s) => (
              <figure key={s.label} className="text-center">
                {s.url ? (
                  <img
                    src={s.url}
                    alt={`${name} — ${s.label}`}
                    loading="lazy"
                    width={120}
                    height={120}
                    className="h-28 w-28 object-contain"
                  />
                ) : null}
                <figcaption className="mt-1 text-xs text-slate-500 capitalize dark:text-slate-400">
                  {s.label}
                </figcaption>
              </figure>
            ))}
          </div>
          {entry.cryUrl ? (
            <div className="mt-4">
              <CryButton cryUrl={entry.cryUrl} name={name} />
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              no cry available for this pokémon.
            </p>
          )}
        </Section>
      </div>

      {/* prev / next */}
      <nav
        aria-label="previous and next pokémon"
        className="mt-8 flex items-center justify-between gap-4"
      >
        {prev ? (
          <Link
            href={`/know-your-pokemon/${prev.slug}`}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span aria-hidden="true">←</span>
            <span>
              <span className="block text-xs text-slate-400">
                {formatDexNumber(prev.id)}
              </span>
              <span className="block font-medium">{prettyName(prev.name)}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/know-your-pokemon/${next.slug}`}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-right shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span>
              <span className="block text-xs text-slate-400">
                {formatDexNumber(next.id)}
              </span>
              <span className="block font-medium">{prettyName(next.name)}</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
