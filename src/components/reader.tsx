import { useEffect, useState, type ReactNode } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { bookById, divisionLabel, stepBook } from "@/lib/bible/canon";
import { compareEdition, editionInfo, editionsFor, resolveEdition } from "@/lib/bible/editions";
import { pericopes } from "@/lib/bible/sections";
import { loadVersion, type Chapter } from "@/lib/bible/text";
import { useReading } from "@/lib/store";
import { Insights, type InsightTab } from "@/components/insights";
import { Library, SearchOverlay } from "@/components/overlays";

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const apply = () => setWide(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return wide;
}

export function Reader() {
  const bookId = useReading((s) => s.bookId);
  const chapter = useReading((s) => s.chapter);
  const verse = useReading((s) => s.verse);
  const mode = useReading((s) => s.mode);
  const order = useReading((s) => s.order);
  const library = useReading((s) => s.library);
  const search = useReading((s) => s.search);
  const sheet = useReading((s) => s.sheet);
  const align = useReading((s) => s.align);
  const selectVerse = useReading((s) => s.selectVerse);
  const clearVerse = useReading((s) => s.clearVerse);
  const openAt = useReading((s) => s.openAt);
  const setMode = useReading((s) => s.setMode);
  const setLibrary = useReading((s) => s.setLibrary);
  const setSearch = useReading((s) => s.setSearch);
  const setSheet = useReading((s) => s.setSheet);

  const book = bookById(bookId);
  const wide = useWide();
  const [primary, setPrimary] = useState<Chapter[] | null>(null);
  const [compare, setCompare] = useState<Chapter[] | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [anchor, setAnchor] = useState(verse ?? 1);
  const [tab, setTab] = useState<InsightTab>("interpretation");

  const reading = resolveEdition(book, mode);
  const beside = compareEdition(book, reading);
  const info = editionInfo(reading);
  const otherInfo = beside ? editionInfo(beside) : null;

  useEffect(() => {
    document.title = `${book.name} ${chapter} · Scripture & Context`;
  }, [book.name, chapter]);

  useEffect(() => {
    let cancel = false;
    setStatus("loading");
    Promise.all([
      loadVersion(reading, book.id),
      beside ? loadVersion(beside, book.id) : Promise.resolve(null),
    ]).then(([main, other]) => {
      if (cancel) return;
      if (!main) {
        setStatus("error");
        return;
      }
      setPrimary(main);
      setCompare(other);
      setStatus("ready");
    });
    return () => {
      cancel = true;
    };
  }, [book.id, reading, beside]);

  const chapterCount = primary?.length || book.chapters;
  const count = primary?.[chapter - 1]?.length ?? 0;
  const sections = pericopes(book.id, chapter, status === "ready" ? count : 0);
  const active =
    sections.find((item) => verse != null && verse >= item.v1 && verse <= item.v2) ??
    sections.find((item) => anchor >= item.v1 && anchor <= item.v2) ??
    sections[0];

  useEffect(() => {
    if (status !== "ready" || !primary?.length) return;
    if (chapter > primary.length) openAt(book.id, primary.length);
  }, [status, primary, chapter, book.id, openAt]);

  useEffect(() => {
    if (verse == null) return;
    const id = `v-${bookId}-${chapter}-${verse}`;
    if (!align) return;
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "center" });
    });
    useReading.setState({ align: false });
  }, [bookId, chapter, verse, align, status]);

  function chooseSection(v1: number) {
    setAnchor(v1);
    clearVerse();
  }

  function go(dir: -1 | 1) {
    if (dir === 1 && chapter < chapterCount) {
      openAt(book.id, chapter + 1);
      setAnchor(1);
      return;
    }
    if (dir === -1 && chapter > 1) {
      openAt(book.id, chapter - 1);
      setAnchor(1);
      return;
    }
    const next = stepBook(order, book.id, dir);
    if (!next) return;
    openAt(next.id, dir === 1 ? 1 : next.chapters);
    setAnchor(1);
  }

  const lines = [];
  if (active && status === "ready") {
    for (let n = active.v1; n <= active.v2; n += 1) lines.push(n);
  }

  function textAt(source: Chapter[] | null, n: number) {
    const line = source?.[chapter - 1]?.[n - 1];
    return line ?? null;
  }

  const quote = verse ? textAt(primary, verse) : null;
  const other = verse && beside ? textAt(compare, verse) : null;

  const insights =
    verse != null ? (
      <Insights
        book={book}
        chapter={chapter}
        verse={verse}
        quote={quote}
        other={other}
        edition={info.label}
        mode={reading}
        otherEdition={otherInfo?.button ?? ""}
        tab={tab}
        onTab={setTab}
        onClose={clearVerse}
        onOpen={(nextChapter, nextVerse) => openAt(book.id, nextChapter, nextVerse)}
      />
    ) : null;

  return (
    <div className="flex h-dvh flex-col bg-bg text-fg">
      <header className="flex h-16 shrink-0 items-center gap-2 bg-header px-3 text-header-fg sm:px-4">
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-lg bg-header-track"
          aria-label="Open the library"
          onClick={() => setLibrary(true)}
        >
          <BookOpen className="size-5" />
        </button>
        <p className="hidden min-w-0 truncate font-serif text-lg sm:block">Scripture & Context</p>
        <p className="min-w-0 truncate font-serif text-lg sm:hidden">{book.name}</p>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center"
            aria-label="Search scripture"
            onClick={() => setSearch(true)}
          >
            <Search className="size-5" />
          </button>
          <span className="hidden font-sans text-xs tracking-widest text-header-fg uppercase md:inline">Translation</span>
          <div className="flex rounded-full bg-header-track p-1" role="group" aria-label="Translation">
            {editionsFor(book).map((id) => (
              <Toggle key={id} pressed={reading === id} onClick={() => setMode(id)}>
                {editionInfo(id).button}
              </Toggle>
            ))}
          </div>
        </div>
      </header>

      <div className="scroller flex gap-2 overflow-x-auto border-b border-line bg-rail px-3 py-2 xl:hidden">
        {sections.map((item) => {
          const on = item.v1 === active?.v1;
          const range = item.v1 === item.v2 ? `${chapter}:${item.v1}` : `${chapter}:${item.v1}–${item.v2}`;
          return (
            <button
              key={item.v1}
              type="button"
              onClick={() => chooseSection(item.v1)}
              className={`h-14 shrink-0 rounded-lg px-3 text-left ${on ? "bg-gilt-soft" : "bg-surface"}`}
            >
              <span className="block font-sans text-xs text-gilt tabular-nums">{range}</span>
              <span className="block max-w-40 truncate font-sans text-sm">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-rail xl:flex">
          <div className="px-5 pt-6">
            <p className="font-sans text-xs tracking-widest text-gilt uppercase">{info.blurb}</p>
            <h1 className="mt-2 font-serif text-4xl">{book.name}</h1>
            <p className="mt-1 font-sans text-sm text-muted">Chapter {chapter}</p>
          </div>
          <div className="mt-6 px-3">
            <p className="px-2 font-sans text-xs tracking-widest text-muted uppercase">In this chapter</p>
            <div className="mt-2">
              {sections.map((item) => {
                const on = item.v1 === active?.v1;
                return (
                  <button
                    key={item.v1}
                    type="button"
                    onClick={() => chooseSection(item.v1)}
                    className={`mb-1 flex w-full flex-col rounded-lg px-3 py-3 text-left ${on ? "bg-gilt-soft" : ""}`}
                  >
                    <span className="font-sans text-xs text-gilt tabular-nums">
                      {chapter}:{item.v1}–{item.v2}
                    </span>
                    <span className="font-sans text-sm">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-auto border-t border-line px-5 py-4">
            <p className="font-sans text-xs tracking-widest text-gilt uppercase">Reading edition</p>
            <p className="mt-2 font-sans text-sm">{info.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{info.blurb}</p>
          </div>
        </aside>

        <main className="scroller min-h-0 min-w-0 flex-1 overflow-y-auto">
          <article className="mx-auto max-w-2xl px-5 py-8 sm:px-8">
            <p className="font-sans text-xs tracking-widest text-gilt uppercase">
              {divisionLabel(book, order)} / {book.name} / Chapter {chapter}
            </p>
            <div className="mt-3 flex items-end justify-between gap-4">
              <h2 className="font-serif text-4xl sm:text-5xl">
                {book.name} {chapter}
              </h2>
            </div>
            {active?.kicker && (
              <div className="mt-2 flex items-baseline justify-between gap-4">
                <p className="font-serif text-xl text-muted italic">{active.kicker}</p>
                <p className="shrink-0 font-sans text-xs tracking-widest text-muted uppercase">
                  Verses {active.v1}–{active.v2}
                </p>
              </div>
            )}
            <div className="mt-6 border-t border-line" />
            {status === "loading" && (
              <div className="mt-8 space-y-4" aria-hidden="true">
                <div className="h-4 w-full animate-pulse bg-line" />
                <div className="h-4 w-11/12 animate-pulse bg-line" />
                <div className="h-4 w-4/5 animate-pulse bg-line" />
              </div>
            )}
            {status === "error" && <p className="mt-8 text-sm text-muted">The chapter could not be opened.</p>}
            {status === "ready" &&
              lines.map((n) => {
                const selected = verse === n;
                const line = textAt(primary, n);
                return (
                  <div id={`v-${book.id}-${chapter}-${n}`} key={n} className="scroll-mt-6">
                    <button
                      type="button"
                      onClick={() => selectVerse(n)}
                      aria-pressed={selected}
                      className={`mt-2 grid w-full grid-cols-[2.25rem_minmax(0,1fr)_1.25rem] items-start gap-3 rounded-lg px-2 py-3 text-left ${selected ? "bg-gilt-soft" : ""}`}
                    >
                      <span
                        className={`grid h-7 w-7 place-items-center rounded-md font-sans text-sm tabular-nums ${selected ? "bg-gilt text-on-gilt" : "text-muted"}`}
                      >
                        {n}
                      </span>
                      <span className="font-serif text-lg leading-relaxed text-pretty">
                        {line ?? <span className="text-sm text-muted not-italic">No separate sentence at this number.</span>}
                      </span>
                      <ChevronRight className="mt-1 size-4 text-muted" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            <p className="mt-8 flex items-center gap-2 border-t border-line pt-4 font-sans text-sm text-muted">
              <span className="grid h-5 w-5 place-items-center rounded-full border border-line text-xs">i</span>
              Select any verse to open its study notes.
            </p>
          </article>
        </main>

        {wide && verse != null && (
          <aside className="hidden w-96 shrink-0 flex-col border-l border-line xl:flex">{insights}</aside>
        )}
      </div>

      <footer className="flex h-12 shrink-0 items-center justify-between gap-2 border-t border-line bg-surface px-2 sm:px-4">
        <div className="flex min-w-0 items-center">
          <IconHit label="Previous chapter" onClick={() => go(-1)}>
            <ChevronLeft className="size-4" />
          </IconHit>
          <button
            type="button"
            className="h-11 truncate px-1 font-sans text-xs tracking-widest text-muted uppercase"
            onClick={() => setLibrary(true)}
          >
            {book.name} / Chapter {chapter}
          </button>
          <IconHit label="Next chapter" onClick={() => go(1)}>
            <ChevronRight className="size-4" />
          </IconHit>
        </div>
        {verse != null && !wide ? (
          <button type="button" className="h-11 shrink-0 px-3 font-sans text-sm text-gilt" onClick={() => setSheet(true)}>
            Notes
          </button>
        ) : (
          <p className="hidden truncate font-sans text-xs text-muted sm:block">{info.credit}</p>
        )}
      </footer>

      {!wide && sheet && verse != null && (
        <div className="fixed inset-0 z-40 xl:hidden">
          <button type="button" className="absolute inset-0 bg-fg/40" aria-label="Close notes" onClick={() => setSheet(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Verse insights"
            className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-2xl border-t border-line bg-surface"
          >
            <div className="flex justify-center py-2" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-line" />
            </div>
            <div className="min-h-0 flex-1">{insights}</div>
          </div>
        </div>
      )}

      <Library open={library} />
      <SearchOverlay open={search} />
    </div>
  );
}

function Toggle({
  pressed,
  disabled,
  onClick,
  children,
}: {
  pressed: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`h-9 rounded-full px-2 font-sans text-xs sm:h-11 sm:px-3 sm:text-sm ${pressed ? "bg-bg text-fg" : "text-header-fg"} disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

function IconHit({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid h-11 w-11 place-items-center text-muted">
      {children}
    </button>
  );
}
