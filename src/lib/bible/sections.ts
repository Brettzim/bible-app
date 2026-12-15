import { notesInBook } from "@/lib/notes";

export type Pericope = {
  v1: number;
  v2: number;
  title: string;
  kicker?: string;
};

const CURATED: Record<string, Pericope[]> = {
  "gen:1": [
    { v1: 1, v2: 5, title: "Light & darkness", kicker: "The beginning" },
    { v1: 6, v2: 25, title: "Sky, land & life", kicker: "The orders of the world" },
    { v1: 26, v2: 31, title: "Humankind", kicker: "The image" },
  ],
};

export function pericopes(bookId: string, chapter: number, verseCount: number): Pericope[] {
  const curated = CURATED[`${bookId}:${chapter}`];
  if (curated) {
    if (verseCount <= 0) return curated;
    return curated
      .map((item) => ({ ...item, v2: Math.min(item.v2, verseCount) }))
      .filter((item) => item.v1 <= verseCount);
  }
  if (verseCount <= 0) return [{ v1: 1, v2: 1, title: "This chapter" }];
  const fromNotes = notesInBook(bookId)
    .filter((note) => note.scope === "passage" && note.c1 === chapter)
    .sort((a, b) => a.v1 - b.v1)
    .map((note) => ({
      v1: note.v1,
      v2: note.c2 === chapter ? Math.min(note.v2, verseCount) : verseCount,
      title: note.title,
    }))
    .filter((item) => item.v1 <= item.v2);
  if (fromNotes.length > 0) return fromNotes;
  return [{ v1: 1, v2: verseCount, title: "This chapter" }];
}
