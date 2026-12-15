export type CommentaryBook = {
  commentator: string;
  work: string;
  edition: string;
  license: string;
  source: string;
  via: string;
  chapters: string[][][];
};

export type CommentatorInfo = {
  id: string;
  name: string;
  books: string[];
  tradition?: "jewish" | "protestant" | "catholic" | "orthodox" | "christian";
};

export type CommentaryManifest = {
  via: string;
  commentators: CommentatorInfo[];
  notes?: string[];
  mismatches?: { commentator: string; book: string; chapter: number; sefaria: number; jps: number }[];
};

const manifestCache: { current: Promise<CommentaryManifest | null> | null } = { current: null };
const bookCache = new Map<string, Promise<CommentaryBook | null>>();

export function loadManifest(): Promise<CommentaryManifest | null> {
  if (!manifestCache.current) {
    manifestCache.current = fetch("/commentary/manifest.json")
      .then((res) => (res.ok ? (res.json() as Promise<CommentaryManifest>) : null))
      .catch(() => null);
  }
  return manifestCache.current;
}

export function loadCommentary(id: string, bookId: string): Promise<CommentaryBook | null> {
  const key = `${id}:${bookId}`;
  const hit = bookCache.get(key);
  if (hit) return hit;
  const pending = fetch(`/commentary/${id}/${bookId}.json`)
    .then((res) => {
      if (!res.ok) {
        bookCache.delete(key);
        return null;
      }
      return res.json() as Promise<CommentaryBook>;
    })
    .catch(() => {
      bookCache.delete(key);
      return null;
    });
  bookCache.set(key, pending);
  return pending;
}

export function commentsAt(book: CommentaryBook | null, chapter: number, verse: number): string[] | null {
  if (!book) return null;
  return book.chapters[chapter - 1]?.[verse - 1] ?? [];
}
