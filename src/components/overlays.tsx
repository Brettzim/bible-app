import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { bookById, parseRef, shelves, type Book } from "@/lib/bible/canon";
import { resolveEdition } from "@/lib/bible/editions";
import { loadSearchIndex, loadVersion, type SearchRow } from "@/lib/bible/text";
import { useReading } from "@/lib/store";

export function Library({ open }: { open: boolean }) {
  const order = useReading((s) => s.order);
  const setOrder = useReading((s) => s.setOrder);
  const bookId = useReading((s) => s.bookId);
  const chapter = useReading((s) => s.chapter);
  const openAt = useReading((s) => s.openAt);
  const setLibrary = useReading((s) => s.setLibrary);
  const mode = useReading((s) => s.mode);
  const [picked, setPicked] = useState(bookId);
  const [chapters, setChapters] = useState(bookById(bookId).chapters);

  useEffect(() => {
    if (open) setPicked(bookId);
  }, [open, bookId]);

  const book = bookById(picked);
  const reading = resolveEdition(book, mode);

  useEffect(() => {
    let cancel = false;
    setChapters(book.chapters);
    loadVersion(reading, book.id).then((rows) => {
      if (!cancel && rows?.length) setChapters(rows.length);
    });
    return () => {
      cancel = true;
    };
  }, [book.id, book.chapters, reading]);

  if (!open) return null;
  const groups = shelves(order);

  return (
    <div className="fixed inset-0 z-50 flex">
      <button
        type="button"
        className="absolute inset-0 bg-fg/40"
        aria-label="Close the library"
        onClick={() => setLibrary(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Library"
        className="relative flex h-full w-full max-w-sm flex-col bg-surface"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 className="font-serif text-2xl">Library</h2>
          <button type="button" className="grid h-11 w-11 place-items-center" aria-label="Close" onClick={() => setLibrary(false)}>
            <X className="size-5" />
          </button>
        </div>
        <div className="flex gap-2 px-4 py-3">
          <OrderButton active={order === "tanakh"} onClick={() => setOrder("tanakh")}>
            Tanakh
          </OrderButton>
          <OrderButton active={order === "church"} onClick={() => setOrder("church")}>
            Church
          </OrderButton>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-2">
          <div className="scroller min-h-0 overflow-y-auto border-r border-line">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="px-4 pt-4 pb-1 font-sans text-xs tracking-widest text-muted uppercase">
                  {group.label}
                </p>
                {group.books.map((item) => {
                  const active = item.id === picked;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPicked(item.id)}
                      className={`flex h-11 w-full min-w-0 items-center px-3 text-left text-sm ${active ? "bg-gilt-soft text-fg" : "text-fg"}`}
                    >
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="scroller min-h-0 overflow-y-auto px-3 py-3">
            <p className="px-1 pb-2 font-serif text-lg">{book.name}</p>
            <div className="grid grid-cols-4 gap-1">
              {Array.from({ length: chapters }, (_, i) => {
                const n = i + 1;
                const active = book.id === bookId && n === chapter;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => openAt(book.id, n)}
                    className={`grid h-11 place-items-center font-sans text-sm tabular-nums ${active ? "bg-gilt text-on-gilt" : "text-fg"}`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-muted">
          Running text: JPS 1917, King James 1769, Douay-Rheims 1752, and Brenton's Septuagint 1851. The NABRE and the Orthodox Study Bible are still in copyright, so they are not loaded.
        </p>
      </div>
    </div>
  );
}

function OrderButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-11 px-3 font-sans text-sm ${active ? "text-gilt" : "text-muted"}`}
    >
      {children}
    </button>
  );
}

export function SearchOverlay({ open }: { open: boolean }) {
  const setSearch = useReading((s) => s.setSearch);
  const openAt = useReading((s) => s.openAt);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchRow[] | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancel = false;
    loadSearchIndex().then((rows) => {
      if (!cancel) setIndex(rows);
    });
    return () => {
      cancel = true;
    };
  }, [open]);

  const ref = parseRef(query);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!index || q.length < 2 || ref) return [];
    const out: SearchRow[] = [];
    for (const row of index) {
      if (row[3].toLowerCase().includes(q)) {
        out.push(row);
        if (out.length === 40) break;
      }
    }
    return out;
  }, [index, query, ref]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-fg/40 px-3 pt-10 sm:pt-20">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search scripture"
        className="flex max-h-5/6 w-full max-w-xl flex-col bg-surface"
      >
        <div className="flex items-center gap-2 border-b border-line px-3">
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search, or type John 3:16"
            className="h-14 min-w-0 flex-1 bg-transparent font-serif text-lg text-fg outline-none placeholder:text-muted"
            aria-label="Search the King James text"
          />
          <button type="button" className="grid h-11 w-11 place-items-center" aria-label="Close search" onClick={() => setSearch(false)}>
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {ref && (
            <ResultButton
              kicker="Go to"
              title={`${bookById(ref.book).name} ${ref.chapter}${ref.verse ? `:${ref.verse}` : ""}`}
              body="Open this reference"
              onClick={() => openAt(ref.book, ref.chapter, ref.verse)}
            />
          )}
          {!index && query.trim().length >= 2 && !ref && (
            <p className="px-4 py-6 text-sm text-muted">Opening the text…</p>
          )}
          {index && !ref && query.trim().length >= 2 && results.length === 0 && (
            <p className="px-4 py-6 text-sm text-muted">No verse contains that.</p>
          )}
          {results.map(([id, c, v, text]) => (
            <ResultButton
              key={`${id}-${c}-${v}`}
              kicker={`${bookById(id).abbr} ${c}:${v}`}
              title={text}
              onClick={() => openAt(id, c, v)}
            />
          ))}
          {query.trim().length < 2 && !ref && (
            <p className="px-4 py-6 text-sm leading-relaxed text-muted">
              Search is the King James text. A reference such as Gen 1:1 or Psalm 23 jumps directly.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultButton({
  kicker,
  title,
  body,
  onClick,
}: {
  kicker: string;
  title: string;
  body?: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="block w-full border-b border-line px-4 py-3 text-left">
      <span className="font-sans text-xs tracking-wide text-gilt">{kicker}</span>
      <span className="mt-1 block font-serif text-base leading-relaxed text-pretty">{title}</span>
      {body ? <span className="mt-1 block text-sm text-muted">{body}</span> : null}
    </button>
  );
}
