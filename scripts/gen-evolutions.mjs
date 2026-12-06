// One-off generator: builds data/evolutions.json from data/pokemon.json.
// Maps each species slug to the slugs it can evolve into, using the
// `evolvesFrom` field (exact, including branches: Eevee -> all 8).
// Run once with: node scripts/gen-evolutions.mjs
import { readFileSync, writeFileSync } from "node:fs";

const full = JSON.parse(readFileSync("data/pokemon.json", "utf8"));
const bySlug = new Map(full.map((p) => [p.slug, p]));

const next = {};
for (const p of full) {
  if (!p.evolvesFrom) continue;
  if (!next[p.evolvesFrom]) next[p.evolvesFrom] = [];
  next[p.evolvesFrom].push(p.slug);
}
for (const key of Object.keys(next)) {
  next[key] = [...new Set(next[key])].sort(
    (a, b) => (bySlug.get(a)?.id ?? 0) - (bySlug.get(b)?.id ?? 0),
  );
}

writeFileSync("data/evolutions.json", JSON.stringify(next, null, 1) + "\n");
console.log("evolution sources:", Object.keys(next).length);
console.log(
  "total evolution links:",
  Object.values(next).reduce((n, arr) => n + arr.length, 0),
);
