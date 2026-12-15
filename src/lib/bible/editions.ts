import type { Book } from "@/lib/bible/canon";
import type { Mode } from "@/lib/store";

export type Edition = "jps" | "kjv" | "dra" | "lxx";

const BOTH = new Set(["tob", "jdt", "wis", "sir", "bar", "ma1", "ma2", "es1", "man"]);
const LXX_ONLY = new Set(["lje", "ma3", "ma4"]);

export function editionsFor(book: Book): Edition[] {
  if (LXX_ONLY.has(book.id)) return ["lxx"];
  if (BOTH.has(book.id)) return ["dra", "lxx"];
  if (book.testament === "nt") return ["kjv", "dra"];
  return ["jps", "kjv", "dra", "lxx"];
}

export function resolveEdition(book: Book, mode: Mode): Edition {
  const options = editionsFor(book);
  const asked = mode === "both" ? "jps" : mode;
  return options.includes(asked) ? asked : options[0];
}

export function compareEdition(book: Book, reading: Edition): Edition | null {
  const options = editionsFor(book).filter((id) => id !== reading);
  const prefer: Record<Edition, Edition> = { jps: "kjv", kjv: "dra", dra: "lxx", lxx: "dra" };
  const wanted = prefer[reading];
  if (options.includes(wanted)) return wanted;
  return options[0] ?? null;
}

export type EditionInfo = {
  id: Edition;
  button: string;
  label: string;
  credit: string;
  blurb: string;
  kicker: string;
  history: string;
};

export const EDITIONS: Record<Edition, EditionInfo> = {
  jps: {
    id: "jps",
    button: "JPS",
    label: "JPS 1917",
    credit: "Jewish Publication Society · 1917",
    blurb: "From the Masoretic Hebrew",
    kicker: "This translation",
    history:
      "The Jewish Publication Society issued this English Tanakh in 1917. A committee of rabbis made it from the Masoretic Hebrew, and it was the synagogue Bible for most of the twentieth century. The New JPS Tanakh of 1985 replaced it in print and is still in copyright, so it is not the text here. The verse numbers are the Hebrew numbers.",
  },
  kjv: {
    id: "kjv",
    button: "KJV",
    label: "King James, 1769",
    credit: "King James · 1769",
    blurb: "The Protestant Bible",
    kicker: "This translation",
    history:
      "The King James Version was published in 1611 and revised at Oxford in 1769. That 1769 text is the one printed here. The Old Testament was translated from the Masoretic Hebrew, the New Testament from the Greek Textus Receptus. It is the Protestant Bible: the deuterocanon is not in it. Where a Catholic or Orthodox book is longer, the extra chapters are simply absent.",
  },
  dra: {
    id: "dra",
    button: "Douay",
    label: "Douay-Rheims, 1752",
    credit: "Douay-Rheims · Challoner 1752",
    blurb: "From the Latin Vulgate",
    kicker: "This translation",
    history:
      "English Catholics in exile translated their Bible from the Latin Vulgate, not from the Hebrew and Greek. Gregory Martin and the college at Rheims finished the New Testament in 1582. The Old Testament was finished at Douay in 1609–1610. The Council of Trent had named Jerome's Vulgate the Church's authentic edition, so this is a translation of a translation. Bishop Richard Challoner revised the English in 1749–1752 and moved the wording closer to the King James where the sense allowed. His revision is the text here, and it is the Catholic Bible in English until the twentieth century. The New American Bible, the one read in American parishes now, is copyrighted and is not included. The Douay keeps the books Trent kept: Tobit, Judith, Wisdom, Sirach, Baruch, and both books of Maccabees, with the additions inside Esther and Daniel. Psalm numbers follow the Vulgate, so the shepherd psalm is Psalm 22 here and Psalm 23 in the King James.",
  },
  lxx: {
    id: "lxx",
    button: "LXX",
    label: "Brenton Septuagint, 1851",
    credit: "Septuagint · Brenton 1851",
    blurb: "The Orthodox Old Testament",
    kicker: "This translation",
    history:
      "The Orthodox Old Testament is the Greek Septuagint, begun in Alexandria in the third century BCE, not the later Masoretic Hebrew. Sir Lancelot C. L. Brenton translated the Greek of Codex Vaticanus into English in 1844 and revised it in 1851. That revision is the text here. Genesis 1:1 says God made the heaven and the earth, which is what the Greek says. Brenton also has Tobit, Judith, Wisdom, Sirach, Baruch, the Letter of Jeremiah, 1 Esdras, the Prayer of Manasseh, and 3 and 4 Maccabees. Fourth Maccabees is a Greek appendix, not a book of the liturgy. Susanna and Bel and the Dragon, which Brenton prints under their own titles, are Daniel 13 and 14 here, where the Douay-Rheims puts them. The Orthodox New Testament is the Patriarchal Greek text of 1904. The English ones in parish use, the Orthodox Study Bible and the Eastern Orthodox Bible, are copyrighted, so this edition has no New Testament.",
  },
};

export function editionInfo(id: Edition): EditionInfo {
  return EDITIONS[id];
}
