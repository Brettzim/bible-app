export type Shelf = "torah" | "neviim" | "ketuvim" | "deutero" | "nt";
export type Church =
  | "law"
  | "history"
  | "wisdom"
  | "prophets"
  | "deuterocanon"
  | "gospels"
  | "letters"
  | "revelation";

export type Book = {
  id: string;
  name: string;
  abbr: string;
  chapters: number;
  shelf: Shelf;
  church: Church;
  testament: "ot" | "nt";
  aliases: string[];
  file: string;
};

const RAW: Array<[string, string, string, number, Shelf, Church, string[]]> = [
  ["gen", "Genesis", "Gen", 50, "torah", "law", ["ge", "gn"]],
  ["exo", "Exodus", "Exod", 40, "torah", "law", ["ex", "exod"]],
  ["lev", "Leviticus", "Lev", 27, "torah", "law", ["le", "lv"]],
  ["num", "Numbers", "Num", 36, "torah", "law", ["nu", "nm"]],
  ["deu", "Deuteronomy", "Deut", 34, "torah", "law", ["dt", "deut"]],
  ["jos", "Joshua", "Josh", 24, "neviim", "history", ["josh"]],
  ["jdg", "Judges", "Judg", 21, "neviim", "history", ["judg", "jg"]],
  ["rut", "Ruth", "Ruth", 4, "ketuvim", "history", ["ru"]],
  ["sa1", "1 Samuel", "1 Sam", 31, "neviim", "history", ["1 sam", "1samuel", "i samuel", "1sa"]],
  ["sa2", "2 Samuel", "2 Sam", 24, "neviim", "history", ["2 sam", "2samuel", "ii samuel", "2sa"]],
  ["kg1", "1 Kings", "1 Kgs", 22, "neviim", "history", ["1 kgs", "1kings", "i kings", "1ki"]],
  ["kg2", "2 Kings", "2 Kgs", 25, "neviim", "history", ["2 kgs", "2kings", "ii kings", "2ki"]],
  ["ch1", "1 Chronicles", "1 Chr", 29, "ketuvim", "history", ["1 chr", "1chronicles", "i chronicles"]],
  ["ch2", "2 Chronicles", "2 Chr", 36, "ketuvim", "history", ["2 chr", "2chronicles", "ii chronicles"]],
  ["ezr", "Ezra", "Ezra", 10, "ketuvim", "history", ["ezra"]],
  ["neh", "Nehemiah", "Neh", 13, "ketuvim", "history", ["ne"]],
  ["est", "Esther", "Esth", 16, "ketuvim", "history", ["esth"]],
  ["job", "Job", "Job", 42, "ketuvim", "wisdom", ["jb"]],
  ["psa", "Psalms", "Ps", 151, "ketuvim", "wisdom", ["ps", "psalm", "psalms", "psa"]],
  ["pro", "Proverbs", "Prov", 31, "ketuvim", "wisdom", ["prv", "prov"]],
  ["ecc", "Ecclesiastes", "Eccl", 12, "ketuvim", "wisdom", ["eccl", "qohelet", "qoheleth"]],
  ["sng", "Song of Songs", "Song", 8, "ketuvim", "wisdom", ["song", "song of solomon", "canticles", "sos"]],
  ["isa", "Isaiah", "Isa", 66, "neviim", "prophets", ["is"]],
  ["jer", "Jeremiah", "Jer", 52, "neviim", "prophets", ["je"]],
  ["lam", "Lamentations", "Lam", 5, "ketuvim", "prophets", ["la"]],
  ["ezk", "Ezekiel", "Ezek", 48, "neviim", "prophets", ["ez", "ezek"]],
  ["dan", "Daniel", "Dan", 14, "ketuvim", "prophets", ["da", "dn"]],
  ["hos", "Hosea", "Hos", 14, "neviim", "prophets", ["ho"]],
  ["jol", "Joel", "Joel", 4, "neviim", "prophets", ["jl"]],
  ["amo", "Amos", "Amos", 9, "neviim", "prophets", ["am"]],
  ["oba", "Obadiah", "Obad", 1, "neviim", "prophets", ["ob", "obad"]],
  ["jon", "Jonah", "Jonah", 4, "neviim", "prophets", ["jnh"]],
  ["mic", "Micah", "Mic", 7, "neviim", "prophets", ["mi"]],
  ["nam", "Nahum", "Nah", 3, "neviim", "prophets", ["na"]],
  ["hab", "Habakkuk", "Hab", 3, "neviim", "prophets", ["hb"]],
  ["zep", "Zephaniah", "Zeph", 3, "neviim", "prophets", ["zep", "zep"]],
  ["hag", "Haggai", "Hag", 2, "neviim", "prophets", ["hg"]],
  ["zec", "Zechariah", "Zech", 14, "neviim", "prophets", ["zech", "zc"]],
  ["mal", "Malachi", "Mal", 4, "neviim", "prophets", ["ml"]],
  ["tob", "Tobit", "Tob", 14, "deutero", "deuterocanon", ["tobit"]],
  ["jdt", "Judith", "Jdt", 16, "deutero", "deuterocanon", ["judith"]],
  ["wis", "Wisdom", "Wis", 19, "deutero", "deuterocanon", ["wisdom of solomon"]],
  ["sir", "Sirach", "Sir", 51, "deutero", "deuterocanon", ["ecclesiasticus", "ben sira"]],
  ["bar", "Baruch", "Bar", 6, "deutero", "deuterocanon", ["baruch"]],
  ["ma1", "1 Maccabees", "1 Macc", 16, "deutero", "deuterocanon", ["1 maccabees"]],
  ["ma2", "2 Maccabees", "2 Macc", 15, "deutero", "deuterocanon", ["2 maccabees"]],
  ["es1", "1 Esdras", "1 Esd", 9, "deutero", "deuterocanon", ["esdras", "3 ezra"]],
  ["man", "Prayer of Manasseh", "Man", 1, "deutero", "deuterocanon", ["manasses", "manasseh"]],
  ["lje", "Letter of Jeremiah", "Ep Jer", 1, "deutero", "deuterocanon", ["epistle of jeremy"]],
  ["ma3", "3 Maccabees", "3 Macc", 7, "deutero", "deuterocanon", ["3 maccabees"]],
  ["ma4", "4 Maccabees", "4 Macc", 18, "deutero", "deuterocanon", ["4 maccabees"]],
  ["mat", "Matthew", "Matt", 28, "nt", "gospels", ["mt", "matt"]],
  ["mrk", "Mark", "Mark", 16, "nt", "gospels", ["mk", "mrk"]],
  ["luk", "Luke", "Luke", 24, "nt", "gospels", ["lk", "luk"]],
  ["jhn", "John", "John", 21, "nt", "gospels", ["jn", "joh"]],
  ["act", "Acts", "Acts", 28, "nt", "gospels", ["ac"]],
  ["rom", "Romans", "Rom", 16, "nt", "letters", ["ro"]],
  ["co1", "1 Corinthians", "1 Cor", 16, "nt", "letters", ["1 cor", "1corinthians", "i corinthians"]],
  ["co2", "2 Corinthians", "2 Cor", 13, "nt", "letters", ["2 cor", "2corinthians", "ii corinthians"]],
  ["gal", "Galatians", "Gal", 6, "nt", "letters", ["ga"]],
  ["eph", "Ephesians", "Eph", 6, "nt", "letters", ["ep"]],
  ["php", "Philippians", "Phil", 4, "nt", "letters", ["phil", "php"]],
  ["col", "Colossians", "Col", 4, "nt", "letters", ["co"]],
  ["th1", "1 Thessalonians", "1 Thess", 5, "nt", "letters", ["1 thess", "1thessalonians", "i thessalonians"]],
  ["th2", "2 Thessalonians", "2 Thess", 3, "nt", "letters", ["2 thess", "2thessalonians", "ii thessalonians"]],
  ["ti1", "1 Timothy", "1 Tim", 6, "nt", "letters", ["1 tim", "1timothy", "i timothy"]],
  ["ti2", "2 Timothy", "2 Tim", 4, "nt", "letters", ["2 tim", "2timothy", "ii timothy"]],
  ["tit", "Titus", "Titus", 3, "nt", "letters", ["ti"]],
  ["phm", "Philemon", "Phlm", 1, "nt", "letters", ["phm", "philem"]],
  ["heb", "Hebrews", "Heb", 13, "nt", "letters", ["he"]],
  ["jas", "James", "Jas", 5, "nt", "letters", ["jm", "jas"]],
  ["pe1", "1 Peter", "1 Pet", 5, "nt", "letters", ["1 pet", "1peter", "i peter"]],
  ["pe2", "2 Peter", "2 Pet", 3, "nt", "letters", ["2 pet", "2peter", "ii peter"]],
  ["jn1", "1 John", "1 John", 5, "nt", "letters", ["1 jn", "1jn", "i john"]],
  ["jn2", "2 John", "2 John", 1, "nt", "letters", ["2 jn", "2jn", "ii john"]],
  ["jn3", "3 John", "3 John", 1, "nt", "letters", ["3 jn", "3jn", "iii john"]],
  ["jud", "Jude", "Jude", 1, "nt", "letters", ["jde"]],
  ["rev", "Revelation", "Rev", 22, "nt", "revelation", ["revelation", "apocalypse", "revelation of john"]],
];

export const BOOKS: Book[] = RAW.map(([id, name, abbr, chapters, shelf, church, aliases]) => ({
  id,
  name,
  abbr,
  chapters,
  shelf,
  church,
  testament: shelf === "nt" ? "nt" : "ot",
  aliases: [name.toLowerCase(), abbr.toLowerCase(), id, ...aliases],
  file: id,
}));

const BY_ID = new Map(BOOKS.map((b) => [b.id, b]));

export function bookById(id: string): Book {
  const book = BY_ID.get(id);
  if (!book) throw new Error(`Unknown book ${id}`);
  return book;
}

const TANAKH = [
  "gen", "exo", "lev", "num", "deu",
  "jos", "jdg", "sa1", "sa2", "kg1", "kg2", "isa", "jer", "ezk",
  "hos", "jol", "amo", "oba", "jon", "mic", "nam", "hab", "zep", "hag", "zec", "mal",
  "psa", "job", "pro", "rut", "sng", "ecc", "lam", "est", "dan", "ezr", "neh", "ch1", "ch2",
  "mat", "mrk", "luk", "jhn", "act", "rom", "co1", "co2", "gal", "eph", "php", "col",
  "th1", "th2", "ti1", "ti2", "tit", "phm", "heb", "jas", "pe1", "pe2", "jn1", "jn2", "jn3", "jud", "rev",
];

const CHURCH = BOOKS.map((b) => b.id);

const SHELF_LABEL: Record<Shelf, string> = {
  torah: "Torah",
  neviim: "Nevi'im",
  ketuvim: "Ketuvim",
  deutero: "Deuterocanon",
  nt: "New Testament",
};

const CHURCH_LABEL: Record<Church, string> = {
  law: "Law",
  history: "History",
  wisdom: "Wisdom",
  prophets: "Prophets",
  deuterocanon: "Deuterocanon",
  gospels: "Gospels and Acts",
  letters: "Letters",
  revelation: "Revelation",
};

export function divisionLabel(book: Book, order: "tanakh" | "church") {
  return order === "church" ? CHURCH_LABEL[book.church] : SHELF_LABEL[book.shelf];
}

export function orderIds(order: "tanakh" | "church"): string[] {
  return order === "tanakh" ? TANAKH : CHURCH;
}

export function shelves(order: "tanakh" | "church"): { label: string; books: Book[] }[] {
  const ids = orderIds(order);
  const groups: { label: string; books: Book[] }[] = [];
  for (const id of ids) {
    const book = bookById(id);
    const label = order === "tanakh" ? SHELF_LABEL[book.shelf] : CHURCH_LABEL[book.church];
    const last = groups[groups.length - 1];
    if (!last || last.label !== label) groups.push({ label, books: [book] });
    else last.books.push(book);
  }
  return groups;
}

export function flatBooks(order: "tanakh" | "church"): Book[] {
  return orderIds(order).map(bookById);
}

export function stepBook(order: "tanakh" | "church", id: string, dir: -1 | 1): Book | null {
  const list = flatBooks(order);
  const i = list.findIndex((b) => b.id === id);
  return list[i + dir] ?? null;
}

export const NUMBERING: Record<string, string> = {
  jol: "Joel is divided differently. In the JPS, the promise of the spirit is chapter 3 (KJV 2:28–32), and the judgment of the nations is chapter 4 (KJV chapter 3).",
  mal: "Malachi is divided differently. The JPS keeps the ending inside chapter 3. KJV 4:1–6 is JPS 3:19–24.",
  psa: "Psalm numbers often slip. The JPS sometimes gives a musical superscription its own verse, or folds into one verse a line the King James numbers separately.",
};

const ALIAS_INDEX: { alias: string; id: string }[] = BOOKS.flatMap((b) =>
  b.aliases.map((alias) => ({ alias, id: b.id })),
).sort((a, b) => b.alias.length - a.alias.length);

export function matchBook(raw: string): string | null {
  const q = raw.trim().toLowerCase().replace(/\./g, "");
  const hit = ALIAS_INDEX.find((a) => a.alias === q);
  return hit?.id ?? null;
}

export function parseRef(query: string): { book: string; chapter: number; verse?: number } | null {
  const s = query.trim().toLowerCase().replace(/\./g, "");
  if (!s) return null;
  const m = s.match(/^(.*?)(?:\s+(\d+))?(?::(\d+))?$/);
  if (!m) return null;
  const id = matchBook(m[1] ?? "");
  if (!id) return null;
  const book = bookById(id);
  const chapter = m[2] ? Number(m[2]) : 1;
  if (!Number.isFinite(chapter) || chapter < 1 || chapter > book.chapters) return null;
  const verse = m[3] ? Number(m[3]) : undefined;
  if (verse !== undefined && (!Number.isFinite(verse) || verse < 1)) return null;
  return { book: id, chapter, verse };
}
