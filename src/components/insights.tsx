import * as Tabs from "@radix-ui/react-tabs";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Book } from "@/lib/bible/canon";
import {
  commentsAt,
  loadCommentary,
  loadManifest,
  type CommentaryBook,
  type CommentatorInfo,
} from "@/lib/bible/commentary";
import { studyAt, type Alongside } from "@/lib/notes";
import { editionInfo, type Edition } from "@/lib/bible/editions";

export type InsightTab = "interpretation" | "history" | "translation";

const TABS: { id: InsightTab; label: string; kicker: string }[] = [
  { id: "interpretation", label: "Interpretation", kicker: "Rabbinic commentary" },
  { id: "history", label: "History", kicker: "Biblical historians" },
  { id: "translation", label: "Translation", kicker: "Hebrew into this edition" },
];

export function Insights({
  book,
  chapter,
  verse,
  quote,
  other,
  edition,
  mode,
  otherEdition,
  tab,
  onTab,
  onClose,
  onOpen,
}: {
  book: Book;
  chapter: number;
  verse: number;
  quote: string | null;
  other: string | null;
  edition: string;
  mode: Edition;
  otherEdition: string;
  tab: InsightTab;
  onTab: (tab: InsightTab) => void;
  onClose: () => void;
  onOpen: (chapter: number, verse: number) => void;
}) {
  const study = studyAt(book.id, chapter, verse);
  const shown = TABS.some((item) => item.id === tab) ? tab : "interpretation";
  const index = String(TABS.findIndex((item) => item.id === shown) + 1).padStart(2, "0");
  const current = TABS.find((item) => item.id === shown) ?? TABS[0];
  const info = editionInfo(mode);
  const interpretation = useInterpretation(book.id, chapter, verse, mode);
  const kicker =
    shown === "interpretation" ? INTERPRETATION_KICKER[mode] : shown === "translation" ? info.kicker : current.kicker;
  const heading =
    shown === "interpretation"
      ? interpretation.available.length > 1
        ? ""
        : (interpretation.book?.commentator ?? "")
      : shown === "history"
        ? study.historyTitle
        : study.translationTitle;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <p className="font-sans text-xs tracking-widest text-gilt uppercase">Verse insights</p>
        <button type="button" className="grid h-11 w-11 place-items-center text-muted" aria-label="Close notes" onClick={onClose}>
          <X className="size-4" />
        </button>
      </div>
      <div className="scroller min-h-0 flex-1 overflow-y-auto px-5 pb-8">
        <h2 className="font-serif text-3xl">
          {book.name} {chapter}:{verse}
        </h2>
        <blockquote className="mt-4 rounded-lg bg-quote px-4 py-4">
          <p className="font-serif text-lg leading-relaxed text-pretty italic">
            {quote ?? "No separate sentence at this number."}
          </p>
          <p className="mt-3 font-sans text-xs tracking-wide text-muted">{edition}</p>
        </blockquote>
        <Tabs.Root value={shown} onValueChange={(value) => onTab(value as InsightTab)}>
          <Tabs.List className="mt-5 flex gap-4 overflow-x-auto border-b border-line" aria-label="Study notes">
            {TABS.map((item) => (
              <Tabs.Trigger
                key={item.id}
                value={item.id}
                className="h-11 shrink-0 border-b-2 border-transparent font-sans text-sm text-muted data-[state=active]:border-gilt data-[state=active]:text-fg"
              >
                {item.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <p className="mt-5 font-sans text-xs tracking-widest text-gilt uppercase">
            {index} / {kicker}
          </p>
          {heading ? <h3 className="mt-2 font-serif text-2xl text-balance">{heading}</h3> : null}
          <Tabs.Content value="interpretation" className="pt-3">
            <Interpretation view={interpretation} chapter={chapter} onOpen={onOpen} />
          </Tabs.Content>
          <Tabs.Content value="history" className="pt-3">
            <Body text={study.history} />
          </Tabs.Content>
          <Tabs.Content value="translation" className="pt-3">
            <p className="mb-3 font-sans text-sm leading-relaxed text-muted">The quotation above is {edition}.</p>
            {other && other !== quote && (
              <p className="mb-4 font-serif text-base leading-relaxed text-pretty">
                <span className="mr-2 font-sans text-xs tracking-widest text-gilt uppercase not-italic">{otherEdition}</span>
                {other}
              </p>
            )}
            {other && other === quote && (
              <p className="mb-4 font-sans text-sm leading-relaxed text-muted">{otherEdition} prints the same English sentence.</p>
            )}
            <Body text={info.history} />
            {!study.translation.startsWith("No note on the Hebrew") && (
              <div className="mt-5">
                <Body text={study.translation} />
              </div>
            )}
          </Tabs.Content>
        </Tabs.Root>
        {study.alongside && <AlongsideLink book={book} link={study.alongside} onOpen={onOpen} />}
      </div>
    </div>
  );
}

const INTERPRETATION_KICKER: Record<Edition, string> = {
  jps: "Rabbinic commentary",
  kjv: "Protestant commentary",
  dra: "Catholic commentary",
  lxx: "Orthodox commentary",
};

const FALLBACK: Record<Edition, string> = {
  jps: "rashi",
  kjv: "jfb",
  dra: "haydock",
  lxx: "haydock",
};

function traditionName(item: CommentatorInfo) {
  if (item.tradition === "christian") return "protestant";
  return item.tradition ?? "jewish";
}

function matchesTradition(item: CommentatorInfo, mode: Edition) {
  const want = { jps: "jewish", kjv: "protestant", dra: "catholic", lxx: "orthodox" }[mode];
  return traditionName(item) === want;
}

function useInterpretation(bookId: string, chapter: number, verse: number, mode: Edition) {
  const [who, setWho] = useState(FALLBACK[mode]);
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState<CommentatorInfo[]>([]);
  const [book, setBook] = useState<CommentaryBook | null | undefined>(undefined);

  useEffect(() => {
    let cancel = false;
    setReady(false);
    loadManifest().then((manifest) => {
      if (cancel) return;
      const offered = (manifest?.commentators ?? []).filter(
        (item) => item.books.includes(bookId) && matchesTradition(item, mode),
      );
      const fallback = FALLBACK[mode];
      setAvailable(offered);
      setWho((current) => (offered.some((item) => item.id === current) ? current : (offered[0]?.id ?? fallback)));
      setReady(true);
    });
    return () => {
      cancel = true;
    };
  }, [bookId, mode]);

  useEffect(() => {
    if (!ready) return;
    if (!available.some((item) => item.id === who)) {
      setBook(null);
      return;
    }
    let cancel = false;
    setBook(undefined);
    loadCommentary(who, bookId).then((next) => {
      if (!cancel) setBook(next);
    });
    return () => {
      cancel = true;
    };
  }, [who, bookId, available, ready]);

  return { who, setWho, available, ready, book, comments: book ? commentsAt(book, chapter, verse) : null, verse, mode };
}

function Interpretation({
  view,
  chapter,
  onOpen,
}: {
  view: ReturnType<typeof useInterpretation>;
  chapter: number;
  onOpen: (chapter: number, verse: number) => void;
}) {
  if (!view.ready || view.book === undefined) {
    return <p className="text-sm leading-relaxed text-muted">Loading the commentary.</p>;
  }
  if (!view.book) {
    return (
      <p className="text-sm leading-relaxed text-muted">
        {emptyCopy(view.mode)}
      </p>
    );
  }
  const comments = view.comments ?? [];
  const empty = comments.length === 0;
  const neighbor = empty ? nearestComment(view.book, chapter, view.verse) : null;
  return (
    <div>
      {view.available.length > 1 && (
        <div className="mb-4 flex gap-4 overflow-x-auto">
          {view.available.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`h-11 shrink-0 border-b-2 font-sans text-sm ${item.id === view.who ? "border-gilt text-fg" : "border-transparent text-muted"}`}
              onClick={() => view.setWho(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}
      {!empty ? (
        <div className="space-y-5">
          {comments.map((comment, index) => (
            <p key={`${index}-${comment.slice(0, 24)}`} className="font-serif text-base leading-relaxed text-pretty">
              {comment}
            </p>
          ))}
        </div>
      ) : (
        <div>
          <p className="text-sm leading-relaxed text-muted">{view.book.commentator} has no comment on this verse.</p>
          {neighbor !== null && (
            <button type="button" className="mt-3 h-11 text-left font-sans text-sm text-fg" onClick={() => onOpen(chapter, neighbor)}>
              Nearest comment in this chapter · verse {neighbor}
            </button>
          )}
        </div>
      )}
      <p className="mt-6 font-sans text-xs leading-relaxed text-muted">
        {view.book.edition}. {view.book.license}. Text provided by {view.book.via}.
      </p>
    </div>
  );
}

function emptyCopy(mode: Edition) {
  if (mode === "lxx") {
    return "No verse-by-verse Orthodox commentary is in this public-domain collection. The Septuagint was read with the Greek fathers, above all Basil, Chrysostom, and Theodoret. Their homilies are books, not a note under each verse, and a reliable English set of them is not filed here.";
  }
  if (mode === "dra") return "No Catholic commentary from this collection is filed for this book.";
  if (mode === "kjv") return "No Protestant commentary from this collection is filed for this book.";
  return "No rabbinic commentary from this collection is filed for this book.";
}

function nearestComment(book: CommentaryBook, chapter: number, verse: number) {
  const rows = book.chapters[chapter - 1] ?? [];
  let best: number | null = null;
  rows.forEach((row, index) => {
    if (!row?.length) return;
    const candidate = index + 1;
    if (best === null || Math.abs(candidate - verse) < Math.abs(best - verse)) best = candidate;
  });
  return best;
}

function Body({ text }: { text: string }) {
  const parts = text.split("\n\n").filter((part) => part.length > 0);
  if (parts.length === 0) return <p className="text-sm leading-relaxed text-muted">Nothing written here yet.</p>;
  return (
    <div className="space-y-4">
      {parts.map((part) => (
        <p key={part} className="font-serif text-base leading-relaxed text-pretty">
          {part}
        </p>
      ))}
    </div>
  );
}

function AlongsideLink({
  book,
  link,
  onOpen,
}: {
  book: Book;
  link: Alongside;
  onOpen: (chapter: number, verse: number) => void;
}) {
  const range = link.v1 === link.v2 ? `${link.v1}` : `${link.v1}–${link.v2}`;
  return (
    <div className="mt-8 border-t border-line pt-4">
      <p className="font-sans text-xs tracking-widest text-muted uppercase">Read alongside</p>
      <button type="button" className="mt-2 h-11 text-left font-sans text-sm text-fg" onClick={() => onOpen(link.chapter, link.v1)}>
        {book.name} {link.chapter}:{range}
        <span className="text-muted"> · {link.label}</span>
      </button>
    </div>
  );
}
