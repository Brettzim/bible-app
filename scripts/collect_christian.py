#!/usr/bin/env python3
"""Collect the commentaries that belong with the King James.

Both texts are public domain and come from the Christian Classics Ethereal
Library. Verse numbers follow the King James, which is the Bible these
notes were written on.

  JFB     Jamieson, Fausset, and Brown, Commentary Critical and
          Explanatory on the Whole Bible (1871). The note on the words.
  Henry   Matthew Henry's Concise Commentary. The pastoral reading
          English Protestants kept beside this Bible.
"""

from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "commentary"
KJV = ROOT / "public" / "bible" / "kjv"
CACHE = Path("/tmp")

JFB_URL = "https://ccel.org/ccel/j/jamieson/jfb/cache/jfb.txt"
HENRY_URL = "https://ccel.org/ccel/h/henry/mhcc/cache/mhcc.txt"

# Protestant order, matching the King James files in this project.
BOOKS = [
    ("gen", "Genesis", "Ge"),
    ("exo", "Exodus", "Ex"),
    ("lev", "Leviticus", "Le"),
    ("num", "Numbers", "Nu"),
    ("deu", "Deuteronomy", "De"),
    ("jos", "Joshua", "Jos"),
    ("jdg", "Judges", "Jud"),
    ("rut", "Ruth", "Ru"),
    ("sa1", "1 Samuel", "1Sa"),
    ("sa2", "2 Samuel", "2Sa"),
    ("kg1", "1 Kings", "1Ki"),
    ("kg2", "2 Kings", "2Ki"),
    ("ch1", "1 Chronicles", "1Ch"),
    ("ch2", "2 Chronicles", "2Ch"),
    ("ezr", "Ezra", "Ezr"),
    ("neh", "Nehemiah", "Ne"),
    ("est", "Esther", "Es"),
    ("job", "Job", "Job"),
    ("psa", "Psalms", "Ps"),
    ("pro", "Proverbs", "Pr"),
    ("ecc", "Ecclesiastes", "Ec"),
    ("sng", "Song of Songs", "So"),
    ("isa", "Isaiah", "Isa"),
    ("jer", "Jeremiah", "Jer"),
    ("lam", "Lamentations", "La"),
    ("ezk", "Ezekiel", "Eze"),
    ("dan", "Daniel", "Da"),
    ("hos", "Hosea", "Ho"),
    ("jol", "Joel", "Joe"),
    ("amo", "Amos", "Am"),
    ("oba", "Obadiah", "Ob"),
    ("jon", "Jonah", "Jon"),
    ("mic", "Micah", "Mic"),
    ("nam", "Nahum", "Na"),
    ("hab", "Habakkuk", "Hab"),
    ("zep", "Zephaniah", "Zep"),
    ("hag", "Haggai", "Hag"),
    ("zec", "Zechariah", "Zec"),
    ("mal", "Malachi", "Mal"),
    ("mat", "Matthew", "Mt"),
    ("mrk", "Mark", "Mr"),
    ("luk", "Luke", "Lu"),
    ("jhn", "John", "Joh"),
    ("act", "Acts", "Ac"),
    ("rom", "Romans", "Ro"),
    ("co1", "1 Corinthians", "1Co"),
    ("co2", "2 Corinthians", "2Co"),
    ("gal", "Galatians", "Ga"),
    ("eph", "Ephesians", "Eph"),
    ("php", "Philippians", "Php"),
    ("col", "Colossians", "Col"),
    ("th1", "1 Thessalonians", "1Th"),
    ("th2", "2 Thessalonians", "2Th"),
    ("ti1", "1 Timothy", "1Ti"),
    ("ti2", "2 Timothy", "2Ti"),
    ("tit", "Titus", "Tit"),
    ("phm", "Philemon", "Phm"),
    ("heb", "Hebrews", "Heb"),
    ("jas", "James", "Jas"),
    ("pe1", "1 Peter", "1Pe"),
    ("pe2", "2 Peter", "2Pe"),
    ("jn1", "1 John", "1Jo"),
    ("jn2", "2 John", "2Jo"),
    ("jn3", "3 John", "3Jo"),
    ("jud", "Jude", "Jude"),
    ("rev", "Revelation", "Re"),
]

ABBR = {abbr: book_id for book_id, _name, abbr in BOOKS}
NAME = {book_id: name for book_id, name, _abbr in BOOKS}
HENRY_TITLE = {name: book_id for book_id, name, _abbr in BOOKS}
HENRY_TITLE["Song of Solomon"] = "sng"

JFB_STD = re.compile(
    r"^([1-3]?[A-Za-z]{2,6}) (\d+):(\d+)(?:\s*[-–,]\s*(\d+))?\.\s*(.*)$"
)
JFB_SHORT = re.compile(r"^([1-3]?[A-Za-z]{2,6}) (\d+)-(\d+)\.\s*(.*)$")
HENRY_ALT = re.compile(
    r"^([A-Za-z][A-Za-z.]*)\s+(\d+):(\d+(?:\s*[-–,]\s*\d+)*)\s*(.*)$"
)
RULE = re.compile(r"^_+$")
BANNER = re.compile(r"^(CHAPTER \d+|PSALM \d+)$")


def fetch(url: str, dest: Path) -> str:
    if dest.exists() and dest.stat().st_size > 1000:
        return dest.read_text(encoding="utf-8", errors="replace")
    req = urllib.request.Request(url, headers={"User-Agent": "StrataStudy/1.0 (educational)"})
    with urllib.request.urlopen(req, timeout=180) as res:
        data = res.read()
    dest.write_bytes(data)
    return data.decode("utf-8", errors="replace")


def verse_counts(book_id: str) -> list[int]:
    with (KJV / f"{book_id}.json").open(encoding="utf-8") as handle:
        data = json.load(handle)
    chapters = data["chapters"] if isinstance(data, dict) else data
    return [len(chapter) for chapter in chapters]


def unwrap(lines: list[str]) -> str:
    paragraphs: list[str] = []
    current: list[str] = []
    for line in lines:
        stripped = line.strip()
        if not stripped or RULE.fullmatch(stripped) or BANNER.fullmatch(stripped):
            if current:
                paragraphs.append(" ".join(current))
                current = []
            continue
        if stripped.isupper() and len(stripped) > 18:
            if current:
                paragraphs.append(" ".join(current))
                current = []
            continue
        current.append(stripped)
    if current:
        paragraphs.append(" ".join(current))
    return "\n\n".join(paragraphs).strip()


def parse_jfb(text: str) -> dict[str, dict[int, dict[int, list[str]]]]:
    start = text.find("Ge 1:1, 2. The Creation of Heaven and Earth.")
    if start < 0:
        raise SystemExit("JFB: could not find Genesis 1:1")
    notes: dict[str, dict[int, dict[int, list[str]]]] = {}
    unknown: set[str] = set()
    current = None
    body: list[str] = []

    def flush():
        nonlocal body
        if current is None:
            body = []
            return
        book_id, chapter, v1, v2, title = current
        comment = unwrap(body)
        body = []
        if title:
            comment = f"{title}\n\n{comment}" if comment else title
        if not comment:
            return
        book = notes.setdefault(book_id, {})
        chapter_notes = book.setdefault(chapter, {})
        for verse in range(v1, v2 + 1):
            chapter_notes.setdefault(verse, []).append(comment)

    for raw in text[start:].splitlines():
        line = raw.strip()
        match = JFB_STD.match(line)
        short = JFB_SHORT.match(line) if match is None else None
        if match and match.group(1) in ABBR:
            flush()
            abbr, chapter, v1, v2, title = match.groups()
            first = int(v1)
            last = int(v2) if v2 else first
            if last < first:
                last = first
            current = (ABBR[abbr], int(chapter), first, last, title.strip())
            continue
        if short and short.group(1) in ABBR:
            flush()
            abbr, v1, v2, title = short.groups()
            first, last = int(v1), int(v2)
            if last < first:
                first, last = last, first
            current = (ABBR[abbr], 1, first, last, title.strip())
            continue
        if (match or short) and (match or short).group(1) not in ABBR:
            unknown.add((match or short).group(1))
        body.append(raw)
    flush()
    if unknown:
        print("JFB unknown abbreviations:", ", ".join(sorted(unknown)))
    return notes


HENRY_ALIAS = {
    "gen": ["Ge", "Gen"],
    "exo": ["Ex", "Exod"],
    "lev": ["Lev"],
    "num": ["Nu", "Num"],
    "deu": ["De", "Deut"],
    "ecc": ["Eccl", "Ec"],
    "sng": ["Song", "So"],
    "isa": ["Is", "Isa"],
    "jer": ["Jer"],
    "lam": ["Lam"],
    "ezk": ["Eze", "Ezek"],
    "dan": ["Dan"],
    "hos": ["Hos"],
    "jol": ["Joel", "Joe"],
    "amo": ["Am", "Amos"],
    "oba": ["Ob", "Obad"],
    "jon": ["Jon"],
    "mic": ["Mic"],
    "nam": ["Na", "Nah"],
    "hab": ["Hab"],
    "zep": ["Zep", "Zeph"],
    "hag": ["Hag"],
    "zec": ["Zec", "Zech"],
    "mal": ["Mal"],
    "mat": ["Mt", "Matt"],
    "mrk": ["Mr", "Mk", "Mark"],
    "luk": ["Lu", "Lk", "Luke"],
    "jhn": ["Joh", "Jn", "John"],
    "psa": ["Ps", "Psa"],
}


def henry_alias(book_id: str, name: str) -> set[str]:
    aliases = set(HENRY_ALIAS.get(book_id, []))
    aliases.add(name.replace(" ", ""))
    aliases.add(name.split()[-1])
    return aliases


def parse_span(spec: str) -> list[int]:
    verses: list[int] = []
    for part in spec.split(","):
        part = part.strip().rstrip(".")
        if not part:
            continue
        match = re.fullmatch(r"(\d+)\s*[-–]\s*(\d+)", part)
        if match:
            first, last = int(match.group(1)), int(match.group(2))
            if last >= first:
                verses.extend(range(first, last + 1))
            continue
        if part.isdigit():
            verses.append(int(part))
    return verses


def parse_henry(text: str) -> dict[str, dict[int, dict[int, list[str]]]]:
    lines = text.splitlines()
    book_at: list[tuple[int, str]] = []
    for index, line in enumerate(lines):
        title = line.strip()
        if title == "Indexes":
            break
        if title in HENRY_TITLE and len(line) - len(line.lstrip()) > 8:
            book_at.append((index, HENRY_TITLE[title]))
    notes: dict[str, dict[int, dict[int, list[str]]]] = {}
    verse_header = re.compile(r"^Verses?\s+(.+)$")
    for pos, (start, book_id) in enumerate(book_at):
        end = book_at[pos + 1][0] if pos + 1 < len(book_at) else len(lines)
        chapter = 0
        current: list[int] | None = None
        body: list[str] = []

        def flush():
            nonlocal body
            if chapter and current:
                comment = unwrap(body)
                if comment:
                    book = notes.setdefault(book_id, {})
                    bucket = book.setdefault(chapter, {})
                    for verse in current:
                        bucket.setdefault(verse, []).append(comment)
            body = []

        for line in lines[start:end]:
            stripped = line.strip()
            chapter_match = re.fullmatch(r"Chapter (\d+)", stripped)
            if chapter_match:
                flush()
                chapter = int(chapter_match.group(1))
                current = None
                continue
            verse_match = verse_header.match(stripped)
            alt = HENRY_ALT.match(stripped)
            prefix = alt.group(1).rstrip(".") if alt else ""
            if verse_match and chapter:
                flush()
                current = parse_span(verse_match.group(1))
                continue
            if alt and chapter and prefix in henry_alias(book_id, NAME[book_id]):
                flush()
                current = parse_span(alt.group(3))
                body = [alt.group(4)] if alt.group(4) else []
                # chapter number in the header wins if the file repeats it
                chapter = int(alt.group(2))
                continue
            if current is not None:
                body.append(line)
        flush()
    return notes


def emit(notes, commentator: str, work: str, edition: str):
    books_out = []
    for book_id, _name, _abbr in BOOKS:
        counts = verse_counts(book_id)
        book_notes = notes.get(book_id, {})
        chapters = []
        kept = 0
        for number, count in enumerate(counts, start=1):
            verse_notes = book_notes.get(number, {})
            rows = []
            for verse in range(1, count + 1):
                rows.append(verse_notes.get(verse, []))
                kept += len(verse_notes.get(verse, []))
            extra = [verse for verse in verse_notes if verse > count or verse < 1]
            if extra:
                print(f"  drop {commentator} {book_id} {number} verses {extra[:6]}")
            chapters.append(rows)
        missing_chapters = [n for n in book_notes if n > len(counts)]
        if missing_chapters:
            print(f"  drop {commentator} {book_id} chapters {missing_chapters[:6]}")
        record = {
            "commentator": commentator,
            "work": work,
            "edition": edition,
            "license": "Public Domain",
            "source": "https://ccel.org",
            "via": "CCEL",
            "chapters": chapters,
        }
        dest = PUBLIC / commentator.lower() / f"{book_id}.json"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(record, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        books_out.append(book_id)
        print(f"wrote {dest.relative_to(ROOT)} comments={kept}", flush=True)
    return books_out


def merge_manifest(blocks: list[dict]):
    path = PUBLIC / "manifest.json"
    old = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {"commentators": []}
    replacing = {block["id"] for block in blocks}
    jewish = []
    for item in old.get("commentators", []):
        if item.get("id") in replacing:
            continue
        item["tradition"] = item.get("tradition") or "jewish"
        if item["tradition"] == "jewish":
            jewish.append(item)
    payload = {
        "commentators": jewish + blocks,
        "notes": [
            "The JPS opens rabbinic commentary. The King James opens Christian commentary.",
            "Rabbinic notes are Rashi, Ibn Ezra, and Ramban, from Sefaria, under the licenses stored with each book.",
            "Christian notes are Jamieson-Fausset-Brown (1871) and Matthew Henry's Concise Commentary, both public domain, from CCEL.",
            "Rabbinic verse numbers follow the JPS. Christian verse numbers follow the King James.",
        ],
    }
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    jfb = parse_jfb(fetch(JFB_URL, CACHE / "jfb.txt"))
    henry = parse_henry(fetch(HENRY_URL, CACHE / "mhcc.txt"))
    sample = jfb.get("gen", {}).get(1, {}).get(1, [""])[0]
    if "beginning" not in sample.lower() or "plural" not in sample.lower():
        raise SystemExit("JFB Genesis 1:1 did not parse")
    if not jfb.get("jdg", {}).get(1, {}).get(1):
        raise SystemExit("JFB Judges did not parse")
    if not jfb.get("oba", {}).get(1, {}).get(1):
        raise SystemExit("JFB Obadiah did not parse")
    henry_sample = henry.get("gen", {}).get(1, {}).get(1, [""])[0]
    if "son of god" not in henry_sample.lower() and "creator" not in henry_sample.lower():
        raise SystemExit("Henry Genesis 1:1 did not parse: " + henry_sample[:180])
    if not henry.get("ecc", {}).get(1, {}).get(1):
        raise SystemExit("Henry Ecclesiastes did not parse")
    if not henry.get("isa", {}).get(1, {}).get(1):
        raise SystemExit("Henry Isaiah did not parse")
    print("JFB 1:1", sample[:140].replace("\n", " "))
    print("Henry 1:1", henry_sample[:140].replace("\n", " "))
    jfb_books = emit(
        jfb,
        "JFB",
        "Commentary Critical and Explanatory on the Whole Bible",
        "Robert Jamieson, A. R. Fausset, and David Brown, 1871",
    )
    henry_books = emit(
        henry,
        "Henry",
        "Matthew Henry's Concise Commentary on the Whole Bible",
        "Matthew Henry, Concise Commentary. Public-domain abridgment of the six-volume commentary",
    )
    merge_manifest(
        [
            {
                "id": "jfb",
                "name": "JFB",
                "tradition": "christian",
                "books": jfb_books,
            },
            {
                "id": "henry",
                "name": "Henry",
                "tradition": "christian",
                "books": henry_books,
            },
        ]
    )
    print("complete")


if __name__ == "__main__":
    main()
