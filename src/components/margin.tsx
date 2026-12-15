import * as Tabs from "@radix-ui/react-tabs";
import type { Book } from "@/lib/bible/canon";
import {
  compareAt,
  dossier,
  layersFor,
  notesInBook,
  type Note,
} from "@/lib/notes";
import { useReading, type MarginTab as TabName } from "@/lib/store";

function rangeLabel(book: Book, note: Note) {
  const start = `${book.abbr} ${note.c1}:${note.v1}`;
  if (note.c1 === note.c2 && note.v1 === note.v2) return start;
  if (note.c1 === note.c2) return `${start}–${note.v2}`;
  return `${start}–${note.c2}:${note.v2}`;
}

function kicker(note: Note | null) {
  if (!note) return "On this book";
  return note.scope === "passage" ? "On this passage" : "On this section";
}

export function Margin({
  book,
  chapter,
  verse,
  kjv,
  jps,
  onJump,
}: {
  book: Book;
  chapter: number;
  verse: number | null;
  kjv: string | null;
  jps: string | null;
  onJump: (chapter: number, verse: number) => void;
}) {
  const tab = useReading((s) => s.tab);
  const setTab = useReading((s) => s.setTab);
  const indexed = notesInBook(book.id).slice().sort((a, b) => a.c1 - b.c1 || a.v1 - b.v1);

  if (verse === null) {
    const d = dossier(book.id);
    return (
      <div className="flex h-full min-h-0 flex-col">
        <header className="border-b border-line px-5 py-4">
          <p className="font-sans text-xs tracking-widest text-gilt uppercase">The book</p>
          <h2 className="mt-1 font-serif text-2xl text-balance">{book.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Tap a verse to set the two translations side by side and open whatever note reaches that line.
          </p>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <Layer title="Theology" text={d.theology} />
          <Layer title="History" text={d.history} />
          {indexed.length > 0 && (
            <div className="mt-8">
              <h3 className="font-sans text-xs tracking-widest text-muted uppercase">Notes in this book</h3>
              <ul className="mt-2">
                {indexed.map((note) => (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => onJump(note.c1, note.v1)}
                      className="flex w-full items-baseline justify-between gap-3 border-b border-line py-3 text-left"
                    >
                      <span className="font-serif text-base">{note.title}</span>
                      <span className="shrink-0 font-sans text-xs text-gilt tabular-nums">
                        {rangeLabel(book, note)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  const { primary, wider } = layersFor(book.id, chapter, verse);
  const compare = compareAt(book.id, chapter, verse);
  const d = dossier(book.id);
  const theology = primary?.theology ?? d.theology;
  const history = primary?.history ?? d.history;
  const words = primary?.words;
  const shown: TabName = tab === "words" && !words ? "theology" : tab;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="px-5 pt-4">
        <p className="font-sans text-xs tracking-widest text-gilt uppercase">{kicker(primary)}</p>
        <h2 className="mt-1 font-serif text-2xl text-balance">
          {primary ? primary.title : book.name}
        </h2>
        <p className="mt-1 font-sans text-sm text-muted tabular-nums">
          {book.name} {chapter}:{verse}
          {primary ? ` · ${rangeLabel(book, primary)}` : ""}
        </p>
      </header>
      <Tabs.Root
        value={shown}
        onValueChange={(value) => setTab(value as TabName)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <Tabs.List className="mt-3 flex gap-4 overflow-x-auto border-b border-line px-5" aria-label="Commentary">
          <Tab value="versions">Versions</Tab>
          <Tab value="theology">Theology</Tab>
          <Tab value="history">History</Tab>
          {words ? <Tab value="words">Words</Tab> : null}
        </Tabs.List>
        <Tabs.Content value="versions" className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <Edition
            label="King James"
            year="1769"
            text={kjv}
            empty="No separate sentence at this number in the King James."
          />
          <Edition
            label="JPS"
            year="1917"
            text={book.testament === "nt" ? null : jps}
            empty={
              book.testament === "nt"
                ? "The JPS translation is the Tanakh. This chapter is in the New Testament."
                : "No separate sentence at this number in the JPS. Hebrew and English verse divisions sometimes join lines the other edition splits."
            }
          />
          {compare && <p className="mt-6 font-serif text-base leading-relaxed text-pretty text-muted">{compare.note}</p>}
          {!primary && (
            <p className="mt-6 text-sm leading-relaxed text-muted">
              No passage note on this verse. Theology and History open the book as a whole.
            </p>
          )}
        </Tabs.Content>
        <Tabs.Content value="theology" className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {!primary && (
            <p className="mb-4 text-sm leading-relaxed text-muted">
              No passage note on this verse. What follows is the book.
            </p>
          )}
          <p className="font-serif text-base leading-relaxed text-pretty">{theology}</p>
          {wider && <Wider note={wider} field="theology" />}
        </Tabs.Content>
        <Tabs.Content value="history" className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {!primary && (
            <p className="mb-4 text-sm leading-relaxed text-muted">
              No passage note on this verse. What follows is the book, with the anthropological setting in view.
            </p>
          )}
          <p className="font-serif text-base leading-relaxed text-pretty">{history}</p>
          {wider && <Wider note={wider} field="history" />}
        </Tabs.Content>
        {words ? (
          <Tabs.Content value="words" className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <p className="font-serif text-base leading-relaxed text-pretty">{words}</p>
          </Tabs.Content>
        ) : null}
      </Tabs.Root>
    </div>
  );
}

function Tab({ value, children }: { value: TabName; children: string }) {
  return (
    <Tabs.Trigger
      value={value}
      className="h-11 shrink-0 border-b-2 border-transparent font-sans text-sm text-muted data-[state=active]:border-gilt data-[state=active]:text-gilt"
    >
      {children}
    </Tabs.Trigger>
  );
}

function Edition({
  label,
  year,
  text,
  empty,
}: {
  label: string;
  year: string;
  text: string | null;
  empty: string;
}) {
  return (
    <section className="mb-6">
      <h3 className="font-sans text-xs tracking-widest text-muted uppercase">
        {label}
        <span className="ml-2 tabular-nums">{year}</span>
      </h3>
      {text ? (
        <p className="mt-2 font-serif text-lg leading-relaxed text-pretty">{text}</p>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-muted">{empty}</p>
      )}
    </section>
  );
}

function Layer({ title, text }: { title: string; text: string }) {
  if (!text) return null;
  return (
    <section className="mb-6">
      <h3 className="font-sans text-xs tracking-widest text-muted uppercase">{title}</h3>
      <p className="mt-2 font-serif text-base leading-relaxed text-pretty">{text}</p>
    </section>
  );
}

function Wider({ note, field }: { note: Note; field: "theology" | "history" }) {
  return (
    <details className="mt-8 border-t border-line pt-4">
      <summary className="text-sm text-muted">In the larger section · {note.title}</summary>
      <p className="mt-3 font-serif text-base leading-relaxed text-pretty">{note[field]}</p>
    </details>
  );
}

