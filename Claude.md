# Data collection

The app does not paraphrase commentators. A note in the margin is a passage from a named edition, or the panel says that no note was filed. Copyrighted Bibles and copyrighted commentaries are left out even when they are the ones in parish use.

Three scripts rebuild the later corpora. They are safe to re-run: each one writes the JSON it owns and merges `public/commentary/manifest.json` without deleting the other commentators.

```bash
python3 scripts/collect_commentary.py   # Rashi, Ibn Ezra, Ramban
python3 scripts/collect_christian.py    # Henry and JFB
python3 scripts/collect_churches.py     # Douay-Rheims, Brenton, Haydock
```

The King James and the 1917 JPS were imported as public-domain verse arrays. There is no fetch script for them in this repo. Do not replace them with the 1985 JPS.

## Verse alignment

Every edition of a shared book uses the same book id (`gen`, `exo`, `sa1`). Chapter and verse numbers are the edition's own numbers, not a silent renumbering.

That matters. The shepherd psalm is Psalm 23 in the King James and Psalm 22 in the Douay-Rheims. Joel has 4 chapters in the Hebrew and 3 in the King James and the Douay. Esther has 10 chapters in the King James and 16 in the Douay, because the Vulgate prints the additions as extra chapters. Brenton's Greek Esther stays in 10 chapters. Greek Daniel's Susanna and Bel, which Brenton prints as their own books, are stored here as Daniel 13 and 14 so they sit next to the Douay.

A commentary file is padded or trimmed to the verse count of the Bible it was written for: JPS for the rabbis, King James for Henry and JFB, Douay-Rheims for Haydock. A missing verse is `[]`, not a made-up sentence. If Sefaria's chapter is longer or shorter than the JPS chapter, the mismatch is recorded in the manifest and the file is still saved.

## Jewish commentary

`scripts/collect_commentary.py` reads the Sefaria texts API.

1. Ask `https://www.sefaria.org/api/texts/versions/<Work>` for the English versions.
2. Keep a version only when its title starts with the preferred edition and its license is one of: Public Domain, CC0, CC-BY, CC-BY-SA, CC-BY-NC.
3. Fetch the chapter with `context=0` and `pad=0`, and with `ven` set to that version title.
4. Clean the HTML. Footnotes marked `<i class="footnote">` are lifted into parentheses. Tags are stripped. Entities are unescaped.
5. Cache each chapter under `scripts/.commentary-cache` so a stopped run can resume. That cache is not committed.

Preferred editions:

| Commentator | Scope | Edition | License |
|---|---|---|---|
| Rashi | Torah | Rosenbaum and Silbermann, 1929–1934 | Public domain |
| Rashi | Joshua–Kings | Metsudah Tanach series | CC-BY |
| Rashi | The rest of the Prophets and Writings | A. J. Rosenberg, Judaica Press | CC-BY |
| Ibn Ezra | Torah | Strickman and Silver | CC-BY-NC |
| Ramban | Torah | Charles B. Chavel | CC-BY |

Sefaria sometimes returns a chapter longer than the book. Exodus 23 came back with hundreds of items; only the first 33, matching the JPS verse count, are kept. An empty verse is real. Rashi often has nothing on Genesis 1:3 because his remark on the light is attached to 1:4.

## Protestant commentary

`scripts/collect_christian.py` downloads two public-domain files from the Christian Classics Ethereal Library and splits them on the King James verse markers.

- Jamieson, Fausset, and Brown, *Commentary Critical and Explanatory on the Whole Bible* (1871): `https://ccel.org/ccel/j/jamieson/jfb/cache/jfb.txt`
- Matthew Henry, *Concise Commentary*: `https://ccel.org/ccel/h/henry/mhcc/cache/mhcc.txt`

JFB is the large one, about 235 MB after it is split into a file per book. The notes follow King James verse numbers.

## Catholic and Orthodox

`scripts/collect_churches.py` does three fetches.

**Douay-Rheims, Challoner revision.** The public-domain JSON corpus at `scrollmapper/bible_databases`, file `sources/en/DRC/DRC.json`. Seventy-three Catholic books, plus 1 Esdras and the Prayer of Manasseh from the Vulgate appendix. 2 Esdras and the Epistle to the Laodiceans are in that file and are skipped. They are not Catholic or Greek Orthodox scripture.

**Brenton Septuagint, 1851.** The public-domain USFX from eBible, `https://ebible.org/Scriptures/eng-Brenton_usfx.zip`. Footnotes and cross-references inside `<f>` and `<x>` are dropped. Brenton prints Ezra and Nehemiah as one Greek book; it is split after chapter 10, and Nehemiah 1:1 is checked (`The words of Neemias`). Susanna and Bel are appended as Daniel 13 and 14. The Letter of Jeremiah, 3 Maccabees, and 4 Maccabees stay their own books. Fourth Maccabees is an appendix in the Greek church, not a liturgical book.

**Haydock, 1859.** The public-domain epubs at `https://archive.org/details/TheHaydockBible`, one epub per book (Psalms is three). HTML is stripped, chapters are taken from the `CHAPTER` or `PSALM` heading, and a note is cut at each `Ver. N.` marker. A range such as `Ver. 3-5` is copied onto each verse in the range. The scan dropped occasional letters (`al eternity` for `all eternity`). Those gaps are left as they are rather than guessed.

There is no public-domain English of the Orthodox New Testament. The official text is the 1904 Patriarchal Greek edition. The English ones in parish use are copyrighted, so the Septuagint edition in this app has no New Testament. The classical Orthodox commentary is the homilies of Basil, Chrysostom, and Theodoret. Those are books, not a note under each verse, and no reliable verse-aligned English set of them is filed here.

## What the collector must not do

- Do not fetch the 1985 JPS, the NABRE, the RSV or NRSV Catholic editions, the Jerusalem Bible, the Orthodox Study Bible, or the Eastern Orthodox Bible.
- Do not invent a commentator's sentence when the source is empty or the license is missing.
- Do not drop the `edition`, `license`, `source`, and `via` fields. The margin prints them.
- Do not renumber a psalm or a deuterocanonical chapter to match the King James. Show the edition's own number, and let the Translation tab say why the other Bible differs.
