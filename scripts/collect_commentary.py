#!/usr/bin/env python3
"""Collect rabbinic commentary from Sefaria into public/commentary.

Only versions whose license is on the allow-list are saved. The preferred
English for each commentator is the widely used scholarly translation, not
an anonymous community draft.

  Rashi, Torah     M. Rosenbaum and A. M. Silbermann, 1929-1934 (public domain)
  Rashi, Prophets  A. J. Rosenberg, Judaica Press (CC-BY)
  and Writings
  Ibn Ezra, Torah  H. Norman Strickman and Arthur M. Silver (CC-BY-NC)
  Ramban, Torah    Charles B. Chavel (CC-BY, as licensed on Sefaria)

Verse numbers follow the edition Sefaria serves, which matches the JPS files
in this project for the Torah. A chapter whose length differs is still saved,
and the mismatch is written into the manifest.
"""

from __future__ import annotations

import html
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "commentary"
CACHE = ROOT / "scripts" / ".commentary-cache"
JPS = ROOT / "public" / "bible" / "jps"

ALLOW = {"Public Domain", "CC0", "CC-BY", "CC-BY-SA", "CC-BY-NC"}
AGENT = "StrataStudy/1.0 (personal study reader; educational)"

TORAH = [
    ("gen", "Genesis"),
    ("exo", "Exodus"),
    ("lev", "Leviticus"),
    ("num", "Numbers"),
    ("deu", "Deuteronomy"),
]
NAKH = [
    ("jos", "Joshua"),
    ("jdg", "Judges"),
    ("sa1", "I Samuel"),
    ("sa2", "II Samuel"),
    ("kg1", "I Kings"),
    ("kg2", "II Kings"),
    ("isa", "Isaiah"),
    ("jer", "Jeremiah"),
    ("ezk", "Ezekiel"),
    ("hos", "Hosea"),
    ("jol", "Joel"),
    ("amo", "Amos"),
    ("oba", "Obadiah"),
    ("jon", "Jonah"),
    ("mic", "Micah"),
    ("nam", "Nahum"),
    ("hab", "Habakkuk"),
    ("zep", "Zephaniah"),
    ("hag", "Haggai"),
    ("zec", "Zechariah"),
    ("mal", "Malachi"),
    ("psa", "Psalms"),
    ("pro", "Proverbs"),
    ("job", "Job"),
    ("sng", "Song of Songs"),
    ("rut", "Ruth"),
    ("lam", "Lamentations"),
    ("ecc", "Ecclesiastes"),
    ("est", "Esther"),
    ("dan", "Daniel"),
    ("ezr", "Ezra"),
    ("neh", "Nehemiah"),
    ("ch1", "I Chronicles"),
    ("ch2", "II Chronicles"),
]

JOBS = [
    {
        "id": "rashi",
        "name": "Rashi",
        "books": TORAH,
        "prefer": "Pentateuch with Rashi's commentary by M. Rosenbaum",
    },
    {
        "id": "rashi",
        "name": "Rashi",
        "books": [("jos", "Joshua")],
        "prefer": "The Book of Joshua, Metsudah",
    },
    {
        "id": "rashi",
        "name": "Rashi",
        "books": [
            ("jdg", "Judges"),
            ("sa1", "I Samuel"),
            ("sa2", "II Samuel"),
            ("kg1", "I Kings"),
            ("kg2", "II Kings"),
        ],
        "prefer": "The Metsudah Tanach series",
    },
    {
        "id": "ibn-ezra",
        "name": "Ibn Ezra",
        "books": TORAH,
        "prefer": "Ibn Ezra's commentary on the Pentateuch",
    },
    {
        "id": "rashi",
        "name": "Rashi",
        "books": NAKH,
        "prefer": "The Judaica Press complete Tanach with Rashi",
    },
    {
        "id": "ramban",
        "name": "Ramban",
        "books": TORAH,
        "prefer": "Commentary on the Torah by Ramban",
    },
]

TAG = re.compile(r"<[^>]+>")
GAP = re.compile(r"\n{3,}")
SPACE = re.compile(r"[ \t]+")


def footnote_text(note: str) -> str:
    note = TAG.sub("", note)
    note = html.unescape(note).replace("\xa0", " ")
    return SPACE.sub(" ", note).strip()


def lift_footnotes(value: str) -> str:
    marker = re.compile(r'<sup class="footnote-marker">[^<]*</sup>\s*')
    out = []
    index = 0
    while True:
        found = marker.search(value, index)
        if not found:
            out.append(value[index:])
            break
        out.append(value[index : found.start()])
        index = found.end()
        opener = '<i class="footnote">'
        if not value.startswith(opener, index):
            continue
        index += len(opener)
        depth = 1
        start = index
        while index < len(value) and depth:
            if value.startswith("<i", index):
                depth += 1
                index += 2
            elif value.startswith("</i>", index):
                depth -= 1
                if depth == 0:
                    out.append(" (" + footnote_text(value[start:index]) + ")")
                    index += 4
                    break
                index += 4
            else:
                index += 1
    return "".join(out)


def clean(value: str) -> str:
    text = lift_footnotes(value)
    text = text.replace("<br>", "\n").replace("<br/>", "\n").replace("<br />", "\n")
    text = text.replace("</p>", "\n\n").replace("<p>", "")
    text = TAG.sub("", text)
    text = html.unescape(text).replace("\xa0", " ")
    lines = [SPACE.sub(" ", line).strip() for line in text.splitlines()]
    return GAP.sub("\n\n", "\n".join(lines)).strip()


def get_json(url: str):
    last = None
    for attempt in range(5):
        req = urllib.request.Request(url, headers={"User-Agent": AGENT})
        try:
            with urllib.request.urlopen(req, timeout=90) as res:
                return json.load(res)
        except urllib.error.HTTPError as err:
            last = err
            if err.code == 404:
                return None
            time.sleep(2 ** attempt)
        except Exception as err:  # noqa: BLE001 — retry network faults
            last = err
            time.sleep(2 ** attempt)
    raise RuntimeError(f"failed {url}: {last}")


def versions_of(work: str):
    data = get_json("https://www.sefaria.org/api/texts/versions/" + work.replace(" ", "_"))
    time.sleep(0.2)
    return data if isinstance(data, list) else []


def choose_version(work: str, prefer: str):
    for item in versions_of(work):
        title = item.get("versionTitle") or ""
        license_name = item.get("license") or ""
        if item.get("language") == "en" and title.startswith(prefer) and license_name in ALLOW:
            return title, license_name
    return None, None


def verse_counts(book_id: str) -> list[int]:
    with (JPS / f"{book_id}.json").open(encoding="utf-8") as handle:
        data = json.load(handle)
    chapters = data["chapters"] if isinstance(data, dict) else data
    return [len(chapter) for chapter in chapters]


def comments_of(text) -> list[str]:
    if isinstance(text, str):
        cleaned = clean(text)
        return [cleaned] if cleaned else []
    if not isinstance(text, list):
        return []
    out = []
    for item in text:
        if isinstance(item, str):
            cleaned = clean(item)
            if cleaned:
                out.append(cleaned)
        elif isinstance(item, list):
            out.extend(comments_of(item))
    return out


def fetch_chapter(work: str, chapter: int, ven: str):
    ref = f"{work}.{chapter}"
    url = "https://www.sefaria.org/api/texts/" + ref.replace(" ", "_") + "?context=0&pad=0&ven=" + urllib.parse.quote(ven)
    data = get_json(url)
    time.sleep(0.25)
    if not data or data.get("error"):
        return None
    if data.get("versionTitle") != ven:
        raise RuntimeError(f"{ref} returned {data.get('versionTitle')!r}, wanted {ven!r}")
    if data.get("license") not in ALLOW:
        raise RuntimeError(f"{ref} license {data.get('license')!r} is not allowed")
    text = data.get("text") or []
    source = data.get("versionSource") or ""
    return [comments_of(verse) for verse in text], source


def write_manifest(entries: dict):
    PUBLIC.mkdir(parents=True, exist_ok=True)
    commentators: dict[str, dict] = {}
    for (cid, _book), meta in entries.items():
        slot = commentators.setdefault(
            cid, {"id": cid, "name": meta["name"], "tradition": "jewish", "books": []}
        )
        slot["books"].append(meta["book"])
    ours = set(commentators)
    kept = []
    path = PUBLIC / "manifest.json"
    if path.exists():
        old = json.loads(path.read_text(encoding="utf-8"))
        for item in old.get("commentators", []):
            if item.get("id") in ours:
                continue
            if "tradition" not in item:
                item["tradition"] = "christian"
            kept.append(item)
    payload = {
        "commentators": list(commentators.values()) + kept,
        "notes": [
            "Jewish commentaries are shown with the JPS. Christian commentaries are shown with the King James.",
            "English commentary is stored only where the license permits copying.",
            "Rabbinic verse numbers follow the JPS text. Christian verse numbers follow the King James.",
        ],
        "mismatches": [meta["mismatch"] for meta in entries.values() if meta.get("mismatch")],
    }
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def collect():
    CACHE.mkdir(parents=True, exist_ok=True)
    done: dict[tuple[str, str], dict] = {}
    manifest_path = CACHE / "done.json"
    if manifest_path.exists():
        done = {tuple(key.split("|", 1)): value for key, value in json.loads(manifest_path.read_text()).items()}

    for job in JOBS:
        for book_id, sefaria_name in job["books"]:
            key = (job["id"], book_id)
            if key in done:
                print(f"skip {job['id']} {book_id}", flush=True)
                continue
            work = f"{job['name']} on {sefaria_name}"
            ven, license_name = choose_version(work, job["prefer"])
            if not ven:
                print(f"NO VERSION {work} prefer={job['prefer']}", flush=True)
                continue
            expected = verse_counts(book_id)
            chapters: list[list[list[str]]] = []
            source = ""
            print(f"start {work} [{license_name}]", flush=True)
            for number in range(1, len(expected) + 1):
                cache_file = CACHE / job["id"] / book_id / f"{number}.json"
                if cache_file.exists():
                    cached = json.loads(cache_file.read_text(encoding="utf-8"))
                    chapters.append(cached["comments"])
                    source = cached.get("source") or source
                    continue
                got = fetch_chapter(work, number, ven)
                if got is None:
                    print(f"  missing chapter {number}", flush=True)
                    comments, chapter_source = [], ""
                else:
                    comments, chapter_source = got
                    source = chapter_source or source
                cache_file.parent.mkdir(parents=True, exist_ok=True)
                cache_file.write_text(
                    json.dumps({"comments": comments, "source": chapter_source}, ensure_ascii=False),
                    encoding="utf-8",
                )
                chapters.append(comments)
                print(f"  {book_id} {number}/{len(expected)} comments={sum(len(v) for v in comments)}", flush=True)

            mismatch = None
            padded = []
            for index, count in enumerate(expected):
                rows = chapters[index] if index < len(chapters) else []
                if len(rows) < count:
                    rows = rows + [[] for _ in range(count - len(rows))]
                elif len(rows) > count:
                    mismatch = {"commentator": job["id"], "book": book_id, "chapter": index + 1, "sefaria": len(rows), "jps": count}
                padded.append(rows[:count] if len(rows) > count else rows)
            record = {
                "commentator": job["name"],
                "work": work,
                "edition": ven,
                "license": license_name,
                "source": source,
                "via": "Sefaria",
                "chapters": padded,
            }
            out = PUBLIC / job["id"] / f"{book_id}.json"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(json.dumps(record, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            meta = {"name": job["name"], "book": book_id, "mismatch": mismatch}
            done[key] = meta
            manifest_path.write_text(
                json.dumps({f"{a}|{b}": value for (a, b), value in done.items()}, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
            write_manifest(done)
            comments = sum(len(verse) for chapter in padded for verse in chapter)
            print(f"wrote {out.relative_to(ROOT)} comments={comments}", flush=True)

    write_manifest(done)
    print("complete", flush=True)


if __name__ == "__main__":
    collect()
