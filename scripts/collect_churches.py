#!/usr/bin/env python3
"""Collect the public-domain Catholic and Orthodox Bibles, and Haydock.

Catholic text: Douay-Rheims, Challoner revision (1752), from the
scrollmapper public-domain corpus. This is the English Bible Catholics
read for two centuries. The NABRE, the one in parishes now, is copyrighted.

Orthodox text: Sir Lancelot Brenton's English Septuagint (1851), from
eBible, public domain. The Orthodox Old Testament is the Greek Septuagint,
not the Hebrew. The Orthodox Study Bible and the Eastern Orthodox Bible
are copyrighted and are not included. Brenton has no New Testament.

Catholic commentary: George Leo Haydock's notes (1859 edition), public
domain, from the Internet Archive epubs. He wrote them for the Douay.
"""

from __future__ import annotations

import html
import json
import re
import urllib.request
import zipfile
from io import BytesIO
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BIBLE = ROOT / "public" / "bible"
COMMENTARY = ROOT / "public" / "commentary"
AGENT = {"User-Agent": "StrataStudy/1.0 (educational)"}

DRC_URL = "https://raw.githubusercontent.com/scrollmapper/bible_databases/master/sources/en/DRC/DRC.json"
BRENTON_URL = "https://ebible.org/Scriptures/eng-Brenton_usfx.zip"
HAYDOCK = "https://archive.org/download/TheHaydockBible"

# Douay-Rheims book title -> our id. Appendix books that are not Catholic
# or Greek-Orthodox scripture (2 Esdras, Laodiceans) are left out.
DRC_NAME = {
    "Genesis": "gen",
    "Exodus": "exo",
    "Leviticus": "lev",
    "Numbers": "num",
    "Deuteronomy": "deu",
    "Joshua": "jos",
    "Judges": "jdg",
    "Ruth": "rut",
    "I Samuel": "sa1",
    "II Samuel": "sa2",
    "I Kings": "kg1",
    "II Kings": "kg2",
    "I Chronicles": "ch1",
    "II Chronicles": "ch2",
    "Ezra": "ezr",
    "Nehemiah": "neh",
    "Tobit": "tob",
    "Judith": "jdt",
    "Esther": "est",
    "Job": "job",
    "Psalms": "psa",
    "Proverbs": "pro",
    "Ecclesiastes": "ecc",
    "Song of Solomon": "sng",
    "Wisdom": "wis",
    "Sirach": "sir",
    "Isaiah": "isa",
    "Jeremiah": "jer",
    "Lamentations": "lam",
    "Baruch": "bar",
    "Ezekiel": "ezk",
    "Daniel": "dan",
    "Hosea": "hos",
    "Joel": "jol",
    "Amos": "amo",
    "Obadiah": "oba",
    "Jonah": "jon",
    "Micah": "mic",
    "Nahum": "nam",
    "Habakkuk": "hab",
    "Zephaniah": "zep",
    "Haggai": "hag",
    "Zechariah": "zec",
    "Malachi": "mal",
    "I Maccabees": "ma1",
    "II Maccabees": "ma2",
    "Matthew": "mat",
    "Mark": "mrk",
    "Luke": "luk",
    "John": "jhn",
    "Acts": "act",
    "Romans": "rom",
    "I Corinthians": "co1",
    "II Corinthians": "co2",
    "Galatians": "gal",
    "Ephesians": "eph",
    "Philippians": "php",
    "Colossians": "col",
    "I Thessalonians": "th1",
    "II Thessalonians": "th2",
    "I Timothy": "ti1",
    "II Timothy": "ti2",
    "Titus": "tit",
    "Philemon": "phm",
    "Hebrews": "heb",
    "James": "jas",
    "I Peter": "pe1",
    "II Peter": "pe2",
    "I John": "jn1",
    "II John": "jn2",
    "III John": "jn3",
    "Jude": "jud",
    "Revelation of John": "rev",
    "Prayer of Manasses": "man",
    "I Esdras": "es1",
}

BRENTON_CODE = {
    "GEN": "gen",
    "EXO": "exo",
    "LEV": "lev",
    "NUM": "num",
    "DEU": "deu",
    "JOS": "jos",
    "JDG": "jdg",
    "RUT": "rut",
    "1SA": "sa1",
    "2SA": "sa2",
    "1KI": "kg1",
    "2KI": "kg2",
    "1CH": "ch1",
    "2CH": "ch2",
    "JOB": "job",
    "PSA": "psa",
    "PRO": "pro",
    "ECC": "ecc",
    "SNG": "sng",
    "ISA": "isa",
    "JER": "jer",
    "LAM": "lam",
    "EZK": "ezk",
    "HOS": "hos",
    "JOL": "jol",
    "AMO": "amo",
    "OBA": "oba",
    "JON": "jon",
    "MIC": "mic",
    "NAM": "nam",
    "HAB": "hab",
    "ZEP": "zep",
    "HAG": "hag",
    "ZEC": "zec",
    "MAL": "mal",
    "TOB": "tob",
    "JDT": "jdt",
    "ESG": "est",
    "WIS": "wis",
    "SIR": "sir",
    "BAR": "bar",
    "LJE": "lje",
    "DAG": "dan",
    "1MA": "ma1",
    "2MA": "ma2",
    "1ES": "es1",
    "MAN": "man",
    "3MA": "ma3",
    "4MA": "ma4",
}

HAYDOCK_FILES = {
    "Haydock_GENESIS.epub": "gen",
    "Haydock_EXODUS.epub": "exo",
    "Haydock_LEVITICUS.epub": "lev",
    "Haydock_NUMBERS.epub": "num",
    "Haydock_DEUTERONOMY.epub": "deu",
    "Haydock_JOSHUA.epub": "jos",
    "Haydock_JUDGES.epub": "jdg",
    "Haydock_RUTH.epub": "rut",
    "Haydock_1_SAMUEL.epub": "sa1",
    "Haydock_2_SAMUEL.epub": "sa2",
    "Haydock_1_KINGS.epub": "kg1",
    "Haydock_2_KINGS.epub": "kg2",
    "Haydock_1_CHRONICLES.epub": "ch1",
    "Haydock_2_CHRONICLES.epub": "ch2",
    "Haydock_EZRA.epub": "ezr",
    "Haydock_NEHEMIAH.epub": "neh",
    "Haydock_TOBIT.epub": "tob",
    "Haydock_JUDITH.epub": "jdt",
    "Haydock_ESTHER.epub": "est",
    "Haydock_JOB.epub": "job",
    "Haydock_PSALMS_1_54.epub": "psa",
    "Haydock_PSALMS_55_101.epub": "psa",
    "Haydock_PSALMS_102_150.epub": "psa",
    "Haydock_PROVERBS.epub": "pro",
    "Haydock_ECCLESIASTES.epub": "ecc",
    "Haydock_SONG_OF_SONGS.epub": "sng",
    "Haydock_WISDOM.epub": "wis",
    "Haydock_ECCLESIASTICUS.epub": "sir",
    "Haydock_ISAIAH.epub": "isa",
    "Haydock_JEREMIAH.epub": "jer",
    "Haydock_LAMENTATIONS.epub": "lam",
    "Haydock_BARUCH.epub": "bar",
    "Haydock_EZECKIEL.epub": "ezk",
    "Haydock_DANIEL.epub": "dan",
    "Haydock_HOSEA.epub": "hos",
    "Haydock_JOEL.epub": "jol",
    "Haydock_AMOS.epub": "amo",
    "Haydock_OBADIAH.epub": "oba",
    "Haydock_JONAH.epub": "jon",
    "Haydock_MICAH.epub": "mic",
    "Haydock_NAHUM.epub": "nam",
    "Haydock_HABAKKUK.epub": "hab",
    "Haydock_ZEPHANIAH.epub": "zep",
    "Haydock_HAGGAI.epub": "hag",
    "Haydock_ZACHARIAH.epub": "zec",
    "Haydock_MALACHAI.epub": "mal",
    "Haydock_1_MACHABEES.epub": "ma1",
    "Haydock_2_MACHABEES.epub": "ma2",
    "Haydock_ST_MATTHEW.epub": "mat",
    "Haydock_ST_MARK.epub": "mrk",
    "Haydock_ST_LUKE.epub": "luk",
    "Haydock_ST_JOHN.epub": "jhn",
    "Haydock_ACTS.epub": "act",
    "Haydock_ROMANS.epub": "rom",
    "Haydock_1_CORINTHIANS.epub": "co1",
    "Haydock_2_CORINTHIANS.epub": "co2",
    "Haydock_GALATIANS.epub": "gal",
    "Haydock_EPHESIANS.epub": "eph",
    "Haydock_PHILIPPIANS.epub": "php",
    "Haydock_COLOSSIANS.epub": "col",
    "Haydock_1_THESSALONIANS.epub": "th1",
    "Haydock_2_THESSALONIANS.epub": "th2",
    "Haydock_1_TIMOTHY.epub": "ti1",
    "Haydock_2_TIMOTHY.epub": "ti2",
    "Haydock_TITUS.epub": "tit",
    "Haydock_PHILEMON.epub": "phm",
    "Haydock_HEBREWS.epub": "heb",
    "Haydock_JAMES.epub": "jas",
    "Haydock_1_PETER.epub": "pe1",
    "Haydock_2_Peter.epub": "pe2",
    "Haydock_1_JOHN.epub": "jn1",
    "Haydock_2_JOHN.epub": "jn2",
    "Haydock_3_JOHN.epub": "jn3",
    "Haydock_JUDE.epub": "jud",
    "Haydock_APOCALYPSE.epub": "rev",
}

ROMAN = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
CHAPTER = re.compile(r"CHAPTER\s+([IVXLCDM]+|\d+)\b", re.I)
PSALM = re.compile(r"PSALM\s+([IVXLCDM]+|\d+)\b", re.I)
VERSE = re.compile(r"Ver\.\s+(\d+(?:\s*(?:,|and|-|–)\s*\d+)*)\.")
TAG = re.compile(r"<[^>]+>")
SPACE = re.compile(r"[ \t]+")
GAP = re.compile(r"\n{3,}")


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers=AGENT)
    with urllib.request.urlopen(req, timeout=180) as res:
        return res.read()


def clean(text: str) -> str:
    text = html.unescape(text).replace("\xa0", " ")
    text = text.replace("—", " ").replace("–", " ")
    lines = [SPACE.sub(" ", line).strip() for line in text.splitlines()]
    return GAP.sub("\n\n", "\n".join(line for line in lines if line)).strip()


def write_book(version: str, book_id: str, chapters: list[list[str | None]]) -> None:
    dest = BIBLE / version / f"{book_id}.json"
    dest.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "id": book_id,
        "version": version,
        "chapters": chapters,
    }
    dest.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def verses_of(chapters: list[dict]) -> list[list[str]]:
    rows = []
    for chapter in chapters:
        verses = chapter.get("verses") or []
        by_number: dict[int, str] = {}
        for verse in verses:
            text = clean(verse.get("text") or "")
            if text:
                by_number[int(verse["verse"])] = text
        last = max(by_number, default=0)
        rows.append([by_number.get(n) for n in range(1, last + 1)])
    return rows


def collect_douay() -> dict[str, list[list[str | None]]]:
    data = json.loads(fetch(DRC_URL))
    books: dict[str, list[list[str | None]]] = {}
    for book in data["books"]:
        book_id = DRC_NAME.get(book["name"])
        if not book_id:
            print("skip douay", book["name"])
            continue
        chapters = verses_of(book["chapters"])
        write_book("dra", book_id, chapters)
        books[book_id] = chapters
        print(f"dra {book_id} chapters={len(chapters)}", flush=True)
    return books


def plain_verse(fragment: str) -> str:
    fragment = re.sub(r"<f\b[^>]*>.*?</f>", " ", fragment, flags=re.S)
    fragment = re.sub(r"<x\b[^>]*>.*?</x>", " ", fragment, flags=re.S)
    fragment = re.sub(r"<note\b[^>]*>.*?</note>", " ", fragment, flags=re.S)
    fragment = TAG.sub(" ", fragment)
    return clean(fragment)


def chapters_from_usfx(body: str) -> list[list[str | None]]:
    parts = re.split(r'<c id="(\d+)"\s*/>', body)
    # parts[0] is preface, then id, chunk, id, chunk...
    numbered: dict[int, list[str | None]] = {}
    for index in range(1, len(parts), 2):
        chapter = int(parts[index])
        chunk = parts[index + 1]
        verses = re.split(r'<v id="(\d+)"[^>]*/>', chunk)
        by_number: dict[int, str] = {}
        for verse_index in range(1, len(verses), 2):
            number = int(verses[verse_index])
            text = plain_verse(verses[verse_index + 1].split("<ve")[0])
            if text:
                by_number[number] = text
        last = max(by_number, default=0)
        numbered[chapter] = [by_number.get(n) for n in range(1, last + 1)]
    if not numbered:
        return []
    last_chapter = max(numbered)
    return [numbered.get(n, []) for n in range(1, last_chapter + 1)]


def collect_brenton() -> None:
    blob = fetch(BRENTON_URL)
    xml = zipfile.ZipFile(BytesIO(blob)).read("eng-Brenton_usfx.xml").decode("utf-8-sig")
    pieces = re.split(r'<book id="([A-Z0-9]+)"', xml)
    combined: dict[str, str] = {}
    for index in range(1, len(pieces), 2):
        combined[pieces[index]] = pieces[index + 1]
    ezra = chapters_from_usfx(combined.get("EZR", ""))
    # The Greek book is Ezra and Nehemiah together. Nehemiah begins at
    # chapter 11 in Brenton's numbering of that book.
    if len(ezra) >= 23:
        write_book("lxx", "ezr", ezra[:10])
        write_book("lxx", "neh", ezra[10:])
        print(f"lxx ezr chapters=10 (of {len(ezra)})", flush=True)
        print(f"lxx neh chapters={len(ezra) - 10}", flush=True)
        probe = ezra[10][0] if ezra[10] else ""
        print("  neh 1:1", (probe or "")[:80])
    for code, book_id in BRENTON_CODE.items():
        chapters = chapters_from_usfx(combined.get(code, ""))
        if not chapters:
            print("missing brenton", code)
            continue
        write_book("lxx", book_id, chapters)
        print(f"lxx {book_id} chapters={len(chapters)}", flush=True)


def roman(value: str) -> int:
    if value.isdigit():
        return int(value)
    total = 0
    prev = 0
    for char in reversed(value.upper()):
        current = ROMAN[char]
        total = total - current if current < prev else total + current
        prev = max(prev, current)
    return total


def html_text(raw: str) -> str:
    raw = re.sub(r"<script\b.*?</script>", " ", raw, flags=re.S)
    raw = re.sub(r"<style\b.*?</style>", " ", raw, flags=re.S)
    raw = re.sub(r"<br\s*/?>", "\n", raw, flags=re.I)
    raw = re.sub(r"</p>", "\n", raw, flags=re.I)
    raw = re.sub(r"</h[1-6]>", "\n", raw, flags=re.I)
    return clean(TAG.sub(" ", raw))


def notes_from_epub(blob: bytes) -> dict[int, dict[int, str]]:
    archive = zipfile.ZipFile(BytesIO(blob))
    files = [name for name in archive.namelist() if name.endswith(".html")]
    chunks: list[tuple[int, str]] = []
    loose: list[str] = []
    for name in files:
        text = html_text(archive.read(name).decode("utf-8", errors="replace"))
        match = CHAPTER.search(text) or PSALM.search(text)
        if not match:
            loose.append(text)
            continue
        chunks.append((roman(match.group(1)), text))
    chunks.sort(key=lambda item: item[0])
    notes: dict[int, dict[int, str]] = {}
    for chapter, text in chunks:
        pieces = VERSE.split(text)
        # pieces[0] is the chapter heading, then spec, body, spec, body...
        bucket = notes.setdefault(chapter, {})
        for index in range(1, len(pieces), 2):
            spec = pieces[index]
            body = clean(pieces[index + 1]) if index + 1 < len(pieces) else ""
            if not body:
                continue
            numbers = [int(n) for n in re.findall(r"\d+", spec)]
            if len(numbers) == 2 and numbers[1] > numbers[0] and re.search(r"-|–", spec):
                numbers = list(range(numbers[0], numbers[1] + 1))
            for number in numbers:
                previous = bucket.get(number)
                bucket[number] = f"{previous}\n\n{body}" if previous else body
    return notes


def collect_haydock(douay: dict[str, list[list[str | None]]]) -> list[str]:
    grouped: dict[str, dict[int, dict[int, str]]] = {}
    for filename, book_id in HAYDOCK_FILES.items():
        print("haydock", filename, flush=True)
        parsed = notes_from_epub(fetch(f"{HAYDOCK}/{filename}"))
        dest = grouped.setdefault(book_id, {})
        for chapter, verses in parsed.items():
            slot = dest.setdefault(chapter, {})
            slot.update(verses)
    books = []
    for book_id, chapters in grouped.items():
        lengths = [len(row) for row in douay.get(book_id, [])]
        if not lengths:
            print("  no douay text for", book_id)
            continue
        rows = []
        kept = 0
        for number, count in enumerate(lengths, start=1):
            verse_notes = chapters.get(number, {})
            line = []
            for verse in range(1, count + 1):
                note = verse_notes.get(verse)
                line.append([note] if note else [])
                if note:
                    kept += 1
            rows.append(line)
        record = {
            "commentator": "Haydock",
            "work": "The Holy Bible, Douay and Rhemish Versions, with a Commentary",
            "edition": "George Leo Haydock, 1859 edition",
            "license": "Public Domain",
            "source": "https://archive.org/details/TheHaydockBible",
            "via": "Internet Archive",
            "chapters": rows,
        }
        dest = COMMENTARY / "haydock" / f"{book_id}.json"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(record, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        books.append(book_id)
        print(f"  wrote {book_id} notes={kept}", flush=True)
    return books


def merge_manifest(books: list[str]) -> None:
    path = COMMENTARY / "manifest.json"
    old = json.loads(path.read_text(encoding="utf-8"))
    commentators = []
    for item in old.get("commentators", []):
        if item.get("id") == "haydock":
            continue
        tradition = item.get("tradition")
        if tradition == "christian":
            item["tradition"] = "protestant"
        commentators.append(item)
    commentators.append(
        {
            "id": "haydock",
            "name": "Haydock",
            "tradition": "catholic",
            "books": books,
        }
    )
    notes = [
        "The JPS opens rabbinic commentary. The King James opens Protestant commentary.",
        "The Douay-Rheims opens Haydock's Catholic commentary (1859), public domain.",
        "Brenton's Septuagint is the Orthodox Old Testament in English. No public-domain verse commentary on that Bible is filed here.",
        "The NABRE and the Orthodox Study Bible are copyrighted and are not included.",
    ]
    path.write_text(
        json.dumps({"commentators": commentators, "notes": notes}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def main() -> None:
    douay = collect_douay()
    sample = douay["gen"][0][0] or ""
    if "heaven, and earth" not in sample:
        raise SystemExit("Douay Genesis 1:1 did not parse: " + sample)
    collect_brenton()
    lxx = json.loads((BIBLE / "lxx" / "gen.json").read_text(encoding="utf-8"))
    if "made the heaven" not in (lxx["chapters"][0][0] or ""):
        raise SystemExit("Brenton Genesis 1:1 did not parse")
    books = collect_haydock(douay)
    genesis = json.loads((COMMENTARY / "haydock" / "gen.json").read_text(encoding="utf-8"))
    note = genesis["chapters"][0][0]
    if not note or "Trinity" not in note[0] and "beginning" not in note[0].lower():
        raise SystemExit("Haydock Genesis 1:1 did not parse")
    merge_manifest(books)
    print("complete")


if __name__ == "__main__":
    main()
