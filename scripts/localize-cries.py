#!/usr/bin/env python3
"""Localize the PokeAPI cry audio pool for the Random Pokemon Picker replica.

Downloads every cry referenced in data/pokemon-index.json from
raw.githubusercontent.com/PokeAPI/cries (jsDelivr mirror as fallback)
and stores them under public/pokemon-cries/ keyed by numeric Pokemon ID:

  public/pokemon-cries/<id>.ogg

Entries with no cryUrl are skipped (never invented). Audio is kept as
downloaded (no conversion); each file is validated as real audio —
genuine OGG (OggS magic) or MP3 data (ID3 / MPEG frame sync), since the
source repo stores 92 cries as MP3 bytes under a .ogg filename — and
stored byte-identical under its numeric-ID .ogg name.
Usage:
  python3 scripts/localize-cries.py download   # download + validate
  python3 scripts/localize-cries.py rewrite    # rewrite cryUrl fields in both data files
  python3 scripts/localize-cries.py verify     # verify on-disk files vs data
  python3 scripts/localize-cries.py diff       # prove only cryUrl changed vs backups
Writes scripts/localize-cries-manifest.json with counts/failures/fallbacks.
"""
import io
import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(ROOT, "data", "pokemon-index.json")
FULL_PATH = os.path.join(ROOT, "data", "pokemon.json")
OUT_DIR = os.path.join(ROOT, "public", "pokemon-cries")
MANIFEST_PATH = os.path.join(ROOT, "scripts", "localize-cries-manifest.json")

GITHUB_PREFIX = "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/"
JSDELIVR_PREFIX = "https://cdn.jsdelivr.net/gh/PokeAPI/cries@main/cries/pokemon/latest/"

CRY_RE = re.compile(r"^https://raw\.githubusercontent\.com/PokeAPI/cries/main/cries/pokemon/latest/(\d+)\.ogg$")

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


def validate_bytes(data: bytes) -> bool:
    """Audio files are valid if non-empty and either genuine OGG (OggS
    magic) or MP3 audio (ID3 tag or MPEG frame sync). The PokeAPI cries
    repo stores 92 cries as MP3 data under a .ogg filename (verified by
    probing every failing URL); the original site serves those exact bytes
    the same way, so they are stored byte-identical, not transcoded."""
    if not data:
        return False
    if data[:4] == b"OggS":
        return True
    if data[:3] == b"ID3":
        return True
    return len(data) > 1 and data[0] == 0xFF and (data[1] & 0xE0) == 0xE0


def audio_format(data: bytes) -> str:
    if data[:4] == b"OggS":
        return "ogg"
    return "mp3"


def process_one(job):
    cry_id, url = job
    dest = os.path.join(OUT_DIR, f"{cry_id}.ogg")
    if os.path.exists(dest):
        # Already downloaded in a previous run: validate in place.
        with open(dest, "rb") as f:
            raw = f.read()
        if validate_bytes(raw):
            return (cry_id, "cached", "local", audio_format(raw))
        os.remove(dest)
    data, source, info = fetch(url)
    if data is None:
        return (cry_id, "failed", str(info), None)
    if not validate_bytes(data):
        return (cry_id, "failed", "validation failed after download (not audio)", None)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "wb") as f:
        f.write(data)
    return (cry_id, "ok", source, audio_format(data))


def load_index():
    with open(INDEX_PATH) as f:
        return json.load(f)


def build_jobs(entries):
    jobs = []
    for e in entries:
        url = e.get("cryUrl")
        if not url:
            continue
        m = CRY_RE.match(url)
        if not m:
            raise ValueError(f"unexpected cryUrl pattern for {e.get('slug')}: {url}")
        jobs.append((int(m.group(1)), url))
    return jobs


def cmd_download():
    entries = load_index()
    jobs = build_jobs(entries)
    print(f"entries: {len(entries)}, jobs: {len(jobs)}")
    results = {"ok": 0, "cached": 0, "failed": [], "jsdelivr_fallback": [],
               "mp3_content": []}
    done = 0
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = {pool.submit(process_one, j): j for j in jobs}
        for fut in as_completed(futs):
            cry_id, status, info, fmt = fut.result()
            done += 1
            if status == "ok":
                results["ok"] += 1
                if info == "jsdelivr":
                    results["jsdelivr_fallback"].append(str(cry_id))
                if fmt == "mp3":
                    results["mp3_content"].append(str(cry_id))
            elif status == "cached":
                results["cached"] += 1
                if fmt == "mp3":
                    results["mp3_content"].append(str(cry_id))
            else:
                results["failed"].append(f"{cry_id} ({info})")
            if done % 250 == 0:
                print(f"  ... {done}/{len(jobs)} done "
                      f"(ok={results['ok']} cached={results['cached']} "
                      f"failed={len(results['failed'])})", flush=True)
    print(f"done: ok={results['ok']} cached={results['cached']} "
          f"failed={len(results['failed'])} "
          f"jsdelivr_fallback={len(results['jsdelivr_fallback'])} "
          f"mp3_content={len(results['mp3_content'])}")
    for f in results["failed"]:
        print("  FAILED:", f)
    for f in results["jsdelivr_fallback"]:
        print("  JSDELIVR:", f)
    with open(MANIFEST_PATH, "w") as f:
        json.dump(results, f, indent=2)
    return 0 if not results["failed"] else 1


def local_path(cry_id: int) -> str:
    return f"/pokemon-cries/{cry_id}.ogg"


def rewrite_file(path: str):
    with open(path) as f:
        data = json.load(f)
    changed = 0
    for e in data:
        url = e.get("cryUrl")
        if not url:
            continue
        m = CRY_RE.match(url)
        if not m:
            raise ValueError(f"unexpected cryUrl pattern for {e.get('slug')}: {url}")
        new = local_path(int(m.group(1)))
        if url != new:
            e["cryUrl"] = new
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
        print(f"rewrote {path}: {n} entries, {changed} cryUrl -> local")
    return 0


def cmd_verify():
    entries = load_index()
    missing = []
    expected = 0
    for e in entries:
        url = e.get("cryUrl")
        if not url:
            continue
        expected += 1
        m = re.match(r"^/pokemon-cries/(\d+)\.ogg$", url)
        if not m:
            missing.append(f"{e.get('slug')}: not a local path ({url})")
            continue
        if not os.path.exists(os.path.join(OUT_DIR, f"{m.group(1)}.ogg")):
            missing.append(f"{e.get('slug')}: file missing")
    print("expected local cry files:", expected)
    print("missing/invalid:", len(missing))
    for m in missing[:20]:
        print("  MISSING:", m)
    # No remote cry URLs should remain in either data file.
    for path in (INDEX_PATH, FULL_PATH):
        with open(path) as f:
            text = f.read()
        print(f"{path}: raw.githubusercontent cry refs left:",
              text.count("raw.githubusercontent.com/PokeAPI/cries"))
    return 0 if not missing else 1


def cmd_diff():
    """Prove the rewrite changed ONLY cryUrl values vs the .bak backups."""
    bad = []
    for path in (INDEX_PATH, FULL_PATH):
        bak = path + ".bak"
        if not os.path.exists(bak):
            print(f"no backup for {path}; skipping diff")
            continue
        with open(bak) as f:
            old = json.load(f)
        with open(path) as f:
            new = json.load(f)
        assert len(old) == len(new), f"{path}: entry count changed!"
        for o, n in zip(old, new):
            o2 = dict(o)
            n2 = dict(n)
            o_cry = o2.pop("cryUrl", None)
            n_cry = n2.pop("cryUrl", None)
            if o2 != n2:
                bad.append(f"{path} slug={o.get('slug')}: non-cryUrl fields differ")
            if o_cry == n_cry:
                bad.append(f"{path} slug={o.get('slug')}: cryUrl unchanged")
            elif n_cry is not None and not re.match(r"^/pokemon-cries/\d+\.ogg$", n_cry):
                bad.append(f"{path} slug={o.get('slug')}: new cryUrl not local ({n_cry})")
    print("non-cryUrl differences:", len(bad))
    for b in bad[:20]:
        print("  BAD:", b)
    return 0 if not bad else 1


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "download"
    if cmd == "download":
        sys.exit(cmd_download())
    if cmd == "rewrite":
        sys.exit(cmd_rewrite())
    if cmd == "verify":
        sys.exit(cmd_verify())
    if cmd == "diff":
        sys.exit(cmd_diff())
    print("usage: localize-cries.py [download|rewrite|verify|diff]")
    sys.exit(2)
