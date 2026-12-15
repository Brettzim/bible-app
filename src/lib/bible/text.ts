import { bookById } from "@/lib/bible/canon";

export type Chapter = (string | null)[];

const cache = new Map<string, Promise<Chapter[] | null>>();

function unwrap(data: unknown): Chapter[] | null {
  const chapters = Array.isArray(data)
    ? data
    : data && typeof data === "object" && Array.isArray((data as { chapters?: unknown }).chapters)
      ? (data as { chapters: unknown[] }).chapters
      : null;
  if (!chapters) return null;
  return chapters.map((chapter) => {
    if (!Array.isArray(chapter)) return [];
    return chapter.map((verse) => (typeof verse === "string" && verse.trim() ? verse : null));
  });
}

export function loadVersion(version: "kjv" | "jps" | "dra" | "lxx", bookId: string): Promise<Chapter[] | null> {
  const file = bookById(bookId).file;
  const key = `${version}:${file}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const pending = fetch(`/bible/${version}/${file}.json`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => unwrap(data))
    .catch(() => null);
  cache.set(key, pending);
  return pending;
}

export type SearchRow = [string, number, number, string];

let searchOnce: Promise<SearchRow[]> | null = null;

export function loadSearchIndex(): Promise<SearchRow[]> {
  if (!searchOnce) {
    searchOnce = fetch("/bible/kjv-index.json")
      .then((res) => (res.ok ? (res.json() as Promise<SearchRow[]>) : []))
      .catch(() => []);
  }
  return searchOnce;
}

export function verseAt(chapters: Chapter[] | null, chapter: number, verse: number): string | null {
  const row = chapters?.[chapter - 1]?.[verse - 1];
  return row ?? null;
}
