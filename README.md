# Bible app

A reader for four public-domain English Bibles, with the commentary that belongs to each one. Open a verse and the margin changes with the edition.

| Edition | What you are reading | Commentary |
|---|---|---|
| JPS 1917 | The Hebrew Bible, in the Jewish verse numbers | Rashi, Ibn Ezra, Ramban |
| King James, 1769 | The Protestant Bible | Matthew Henry, Jamieson–Fausset–Brown |
| Douay-Rheims, 1752 | The Catholic Bible, from the Latin Vulgate | Haydock (1859) |
| Brenton Septuagint, 1851 | The Orthodox Old Testament, from the Greek | Not filed verse by verse |

The modern parish Bibles are not here. The 1985 JPS, the New American Bible, and the Orthodox Study Bible are still in copyright.

## Run it

```bash
npm install
npm run dev
```

The dev server listens on port 8080. `npm run typecheck` checks the TypeScript.

## Where the text lives

Scripture is `public/bible/<edition>/<book>.json`. A book is an array of chapters, and a chapter is an array of verse strings. `null` means that edition has no sentence at that number.

Commentary is `public/commentary/<commentator>/<book>.json`. A verse is an array of comment strings, so an empty array means the commentator skipped it. `public/commentary/manifest.json` says which books each commentator covers, and which tradition they belong to.

Book ids, names, and the order of the library are in `src/lib/bible/canon.ts`. The edition switcher only offers a Bible that actually contains the book you have open.

## How big it is

About 310 MB of text, not counting `node_modules`. No file is over GitHub's 100 MB limit. Jamieson–Fausset–Brown is most of the weight.

| Folder | Size |
|---|---|
| JPS | 3.2 MB |
| King James, plus the search index | 8.7 MB |
| Douay-Rheims | 4.7 MB |
| Brenton Septuagint | 3.9 MB |
| Rashi | 6.5 MB |
| Ibn Ezra (Torah) | 3.6 MB |
| Ramban (Torah) | 5.8 MB |
| Matthew Henry | 32 MB |
| Jamieson–Fausset–Brown | 235 MB |
| Haydock | 5.1 MB |

## Licenses

The four Bibles, Matthew Henry, Jamieson–Fausset–Brown, and Haydock are in the public domain. Rashi on the Torah (Rosenbaum and Silbermann) is public domain. Rashi on the Prophets and Writings (Rosenberg, and Metsudah where that edition is the one on the license list) is CC-BY. Ramban (Chavel) is CC-BY. Ibn Ezra (Strickman and Silver) is CC-BY-NC, so do not sell it. Each commentary file names its edition and license. Keep that attribution if you copy a file out.

How the files were fetched, cleaned, and lined up with the verses is in [Claude.md](Claude.md).
