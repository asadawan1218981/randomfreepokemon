#!/usr/bin/env python3
"""Localize the PokeAPI sprite pool for the Random Pokemon Picker replica.

Downloads every sprite referenced in data/pokemon-index.json from
raw.githubusercontent.com/PokeAPI/sprites (jsDelivr mirror as fallback),
converts PNGs to WebP (quality 85) and stores them under
public/pokemon-sprites/ keyed by entry slug:

  public/pokemon-sprites/official/<slug>.webp
  public/pokemon-sprites/front/<slug>.webp
  public/pokemon-sprites/front-shiny/<slug>.webp
  public/pokemon-sprites/animated/<slug>.gif   (kept as GIF)
  public/pokemon-sprites/dream-world/<slug>.svg (kept as SVG)

Entries with no sprite URL for a kind are skipped (never invented).
Usage:
  python3 scripts/localize-sprites.py download   # download + convert + validate
  python3 scripts/localize-sprites.py rewrite    # rewrite sprite URLs in both data files
  python3 scripts/localize-sprites.py verify     # verify on-disk files vs data
Writes scripts/localize-sprites-manifest.json with counts/failures/fallbacks.
"""
import io
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(ROOT, "data", "pokemon-index.json")
FULL_PATH = os.path.join(ROOT, "data", "pokemon.json")
OUT_DIR = os.path.join(ROOT, "public", "pokemon-sprites")
MANIFEST_PATH = os.path.join(ROOT, "scripts", "localize-sprites-manifest.json")

# (data field, subdir, extension, convert-to-webp?)
KINDS = [
    ("official", "official", ".webp", True),
    ("front", "front", ".webp", True),
    ("frontShiny", "front-shiny", ".webp", True),
    ("animated", "animated", ".gif", False),
    ("dreamWorld", "dream-world", ".svg", False),
]

GITHUB_PREFIX = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"
JSDELIVR_PREFIX = "https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/"

WORKERS = 16
MAX_ATTEMPTS = 3


def to_jsdelivr(url: str) -> str:
    if url.startswith(GITHUB_PREFIX):
        return JSDELIVR_PREFIX + url[len(GITHUB_PREFIX):]
    return url


def fetch(url: str):
    """GET with retries; tries GitHub first, then the jsDelivr mirror."""
    last_err = None
    for attempt in range(MAX_ATTEMPTS):
        try:
            r = requests.get(url, timeout=30)
            if r.status_code == 200 and r.content:
                return r.content, "github", attempt + 1
            last_err = f"HTTP {r.status_code}"
        except Exception as e:  # noqa: BLE001 - network errors are expected
            last_err = str(e)
        time.sleep(0.5 * (attempt + 1))
    mirror = to_jsdelivr(url)
    if mirror != url:
        for attempt in range(MAX_ATTEMPTS):
            try:
                r = requests.get(mirror, timeout=30)
                if r.status_code == 200 and r.content:
                    return r.content, "jsdelivr", attempt + 1
                last_err = f"mirror HTTP {r.status_code}"
            except Exception as e:  # noqa: BLE001
                last_err = str(e)
            time.sleep(0.5 * (attempt + 1))
    return None, None, last_err


def validate_bytes(data: bytes, ext: str) -> bool:
    if ext == ".webp":
        try:
            with Image.open(io.BytesIO(data)) as im:
                im.verify()
            return True
        except Exception:
            return False
    if ext == ".gif":
        return data[:6] in (b"GIF87a", b"GIF89a")
    if ext == ".svg":
        head = data.lstrip()[:200]
        return head.startswith(b"<?xml") or head.startswith(b"<svg")
    return False


def process_one(job):
    slug, field, subdir, ext, to_webp, url = job
    dest = os.path.join(OUT_DIR, subdir, slug + ext)
    if os.path.exists(dest):
        # Already downloaded in a previous run: validate in place.
        with open(dest, "rb") as f:
            raw = f.read()
        if validate_bytes(raw, ext):
            return (slug, field, "cached", None)
        os.remove(dest)
    data, source, info = fetch(url)
    if data is None:
        return (slug, field, "failed", str(info))
    if to_webp:
        try:
            with Image.open(io.BytesIO(data)) as im:
                im = im.convert("RGBA")
                buf = io.BytesIO()
                im.save(buf, format="WEBP", quality=85, method=6)
                data = buf.getvalue()
        except Exception as e:  # noqa: BLE001
            return (slug, field, "failed", f"webp-convert: {e}")
    if not validate_bytes(data, ext):
        return (slug, field, "failed", "validation failed after download")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "wb") as f:
        f.write(data)
    return (slug, field, "ok", source)


def load_index():
    with open(INDEX_PATH) as f:
        return json.load(f)


def build_jobs(entries):
    jobs = []
    for e in entries:
        sprites = e.get("sprites") or {}
        for field, subdir, ext, to_webp in KINDS:
            url = sprites.get(field)
            if url:
                jobs.append((e["slug"], field, subdir, ext, to_webp, url))
    return jobs


def cmd_download():
    entries = load_index()
    slugs = [e["slug"] for e in entries]
    assert len(set(slugs)) == len(slugs), "slugs are not unique!"
    jobs = build_jobs(entries)
    print(f"entries: {len(entries)}, jobs: {len(jobs)}")
    results = {"ok": 0, "cached": 0, "failed": [], "jsdelivr_fallback": []}
    done = 0
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = {pool.submit(process_one, j): j for j in jobs}
        for fut in as_completed(futs):
            slug, field, status, info = fut.result()
            done += 1
            if status == "ok":
                results["ok"] += 1
                if info == "jsdelivr":
                    results["jsdelivr_fallback"].append(f"{slug}:{field}")
            elif status == "cached":
                results["cached"] += 1
            else:
                results["failed"].append(f"{slug}:{field} ({info})")
            if done % 500 == 0:
                print(f"  ... {done}/{len(jobs)} done "
                      f"(ok={results['ok']} cached={results['cached']} "
                      f"failed={len(results['failed'])})", flush=True)
    print(f"done: ok={results['ok']} cached={results['cached']} "
          f"failed={len(results['failed'])} "
          f"jsdelivr_fallback={len(results['jsdelivr_fallback'])}")
    for f in results["failed"]:
        print("  FAILED:", f)
    for f in results["jsdelivr_fallback"]:
        print("  JSDELIVR:", f)
    with open(MANIFEST_PATH, "w") as f:
        json.dump(results, f, indent=2)
    return 0 if not results["failed"] else 1


def local_path(field: str, slug: str) -> str:
    for f, subdir, ext, _ in KINDS:
        if f == field:
            return f"/pokemon-sprites/{subdir}/{slug}{ext}"
    raise ValueError(field)


def rewrite_file(path: str):
    with open(path) as f:
        data = json.load(f)
    changed = 0
    for e in data:
        sprites = e.get("sprites") or {}
        for field, _, _, _ in KINDS:
            if sprites.get(field):
                new = local_path(field, e["slug"])
                if sprites[field] != new:
                    sprites[field] = new
                    changed += 1
    with open(path, "w") as f:
        json.dump(data, f, separators=(",", ":"), ensure_ascii=False)
        f.write("\n")
    return len(data), changed


def cmd_rewrite():
    # Backups first (only if not already present from a previous run).
    for path in (INDEX_PATH, FULL_PATH):
        bak = path + ".bak"
        if not os.path.exists(bak):
            with open(path, "rb") as src, open(bak, "wb") as dst:
                dst.write(src.read())
            print(f"backup written: {bak}")
    for path in (INDEX_PATH, FULL_PATH):
        n, changed = rewrite_file(path)
        print(f"rewrote {path}: {n} entries, {changed} sprite URLs -> local")
    return 0


def cmd_verify():
    entries = load_index()
    missing = []
    counts = {subdir: 0 for _, subdir, _, _ in KINDS}
    for e in entries:
        sprites = e.get("sprites") or {}
        for field, subdir, ext, _ in KINDS:
            url = sprites.get(field)
            if not url:
                continue
            counts[subdir] += 1
            expected = os.path.join(OUT_DIR, subdir, e["slug"] + ext)
            if not os.path.exists(expected):
                missing.append(f"{e['slug']}:{field}")
    print("expected files per kind:", counts)
    print("missing files:", len(missing))
    for m in missing[:20]:
        print("  MISSING:", m)
    # No remote sprite URLs should remain in either data file.
    for path in (INDEX_PATH, FULL_PATH):
        with open(path) as f:
            text = f.read()
        print(f"{path}: raw.githubusercontent sprite refs left:",
              text.count("raw.githubusercontent.com/PokeAPI/sprites"))
    return 0 if not missing else 1


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "download"
    if cmd == "download":
        sys.exit(cmd_download())
    if cmd == "rewrite":
        sys.exit(cmd_rewrite())
    if cmd == "verify":
        sys.exit(cmd_verify())
    print("usage: localize-sprites.py [download|rewrite|verify]")
    sys.exit(2)
