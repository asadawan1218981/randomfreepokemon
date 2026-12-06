// Verify index-based baseKeyOf == full-based baseKeyOf over all slugs.
// Extracts FORM_SUFFIXES + strip logic from src/lib/data.ts source so the
// comparison uses the exact production logic, only varying the dataset
// used to build defaultSlugs.
const fs = require("fs");
const src = fs.readFileSync("src/lib/data.ts", "utf8");
const m = src.match(/const FORM_SUFFIXES = (\[[\s\S]*?\])\.sort/);
if (!m) { console.error("FORM_SUFFIXES not found"); process.exit(1); }
const FORM_SUFFIXES = eval(m[1]).sort((a, b) => b.length - a.length);

function stripFormSuffixes(slug) {
  let stem = slug, stripped = true;
  while (stripped) {
    stripped = false;
    for (const suffix of FORM_SUFFIXES) {
      if (stem.endsWith(suffix) && stem.length > suffix.length) {
        stem = stem.slice(0, -suffix.length);
        stripped = true;
        break;
      }
    }
  }
  return stem;
}

const full = JSON.parse(fs.readFileSync("data/pokemon.json", "utf8"));
const index = JSON.parse(fs.readFileSync("data/pokemon-index.json", "utf8"));

function makeBaseKeyOf(data) {
  const defaultSlugs = data.filter((p) => p.isDefault).map((p) => p.slug)
    .sort((a, b) => b.length - a.length);
  return (slug) => {
    const stem = stripFormSuffixes(slug);
    for (const base of defaultSlugs) {
      if (stem === base || stem.startsWith(base + "-")) return base;
    }
    return stem;
  };
}

const fullKey = makeBaseKeyOf(full);
const indexKey = makeBaseKeyOf(index);

// Sanity: same length, same slug order, same isDefault flags
console.log("full entries:", full.length, "index entries:", index.length);
let orderMismatch = 0, flagMismatch = 0;
for (let i = 0; i < full.length; i++) {
  if (full[i].slug !== index[i].slug) orderMismatch++;
  if (full[i].isDefault !== index[i].isDefault) flagMismatch++;
}
console.log("slug order mismatches:", orderMismatch, "| isDefault mismatches:", flagMismatch);
// Sanity: index lacks only moves/evolutionChain/evolvesFrom
const fullKeys = new Set(Object.keys(full[0]));
const indexKeys = new Set(Object.keys(index[0]));
const onlyFull = [...fullKeys].filter((k) => !indexKeys.has(k));
const onlyIndex = [...indexKeys].filter((k) => !fullKeys.has(k));
console.log("fields only in full:", onlyFull, "| fields only in index:", onlyIndex);
let fieldDiff = 0;
for (let i = 0; i < full.length; i++) {
  for (const k of fullKeys) {
    if (k === "moves" || k === "evolutionChain" || k === "evolvesFrom") continue;
    if (JSON.stringify(full[i][k]) !== JSON.stringify(index[i][k])) { fieldDiff++; break; }
  }
}
console.log("entries with any other-field difference:", fieldDiff);

let mismatches = [];
for (const p of full) {
  const a = fullKey(p.slug), b = indexKey(p.slug);
  if (a !== b) mismatches.push([p.slug, a, b]);
}
console.log("baseKeyOf mismatches:", mismatches.length);
if (mismatches.length) console.log(mismatches.slice(0, 20));
process.exit(mismatches.length || orderMismatch || flagMismatch || fieldDiff ? 1 : 0);
