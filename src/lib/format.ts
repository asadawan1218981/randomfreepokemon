// Small shared formatters for Pokémon data.

/** "mega-charizard-y" -> "Mega Charizard Y"; "mr-mime" -> "Mr Mime". */
export function prettyName(name: string): string {
  return name
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(" ");
}

/** PokéAPI height is in decimetres. */
export function formatHeight(decimetres: number): string {
  return `${(decimetres / 10).toFixed(1)} m`;
}

/** PokéAPI weight is in hectograms. */
export function formatWeight(hectograms: number): string {
  return `${(hectograms / 10).toFixed(1)} kg`;
}

/** "#025" style Pokédex number. */
export function formatDexNumber(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}
