import { useEffect, useState } from "react";
import { ChevronDown, Moon, Sun } from "lucide-react";
import { compareAt, layersFor } from "@/lib/notes";
import { useReading } from "@/lib/store";

const HEBREW = "בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ";

const LAYERS = [
  {
    id: "versions" as const,
    index: "01",
    label: "Versions",
    gist: "One English sentence. The split is grammatical.",
  },
  {
    id: "theology" as const,
    label: "Theology",
    index: "02",
    gist: "A world spoken, and called good.",
  },
  {
    id: "history" as const,
    label: "Composition",
    index: "03",
    gist: "Priestly source. Younger than Judges 5.",
  },
  {
    id: "words" as const,
    index: "04",
    label: "Words",
    gist: "bereshit, bara, elohim.",
  },
];

function NextLine({ className }: { className?: string }) {
  return (
    <section className={className}>
      <p className="font-sans text-xs tracking-widest text-muted uppercase">Next line · 1:2</p>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">The editions first disagree here.</p>
      <p className="mt-4 font-serif text-lg leading-relaxed">
        <span className="mr-2 font-sans text-xs tracking-widest text-gilt uppercase">KJV</span>
        And the earth was without form and void; and darkness was upon the face of the deep. And the Spirit of God
        moved upon the face of the waters.
      </p>
      <p className="mt-4 font-serif text-lg leading-relaxed text-muted">
        <span className="mr-2 font-sans text-xs tracking-widest text-gilt uppercase">JPS</span>
        Now the earth was unformed and void, and darkness was upon the face of the deep; and the spirit of God hovered
        over the face of the waters.
      </p>
    </section>
  );
}

export function GenesisLeaf() {
  const theme = useReading((s) => s.theme);
  const setTheme = useReading((s) => s.setTheme);
  const setSurface = useReading((s) => s.setSurface);
  const openAt = useReading((s) => s.openAt);
  const [open, setOpen] = useState<(typeof LAYERS)[number]["id"] | null>("history");

  useEffect(() => {
    document.title = "Genesis 1:1 · Strata";
  }, []);
  const compare = compareAt("gen", 1, 1);
  const passage = layersFor("gen", 1, 1).primary;

  const body: Record<(typeof LAYERS)[number]["id"], string> = {
    versions:
      compare?.note ??
      "The King James and the 1917 JPS print the same sentence. The Hebrew can also be read as a dependent clause.",
    theology: passage?.theology ?? "",
    history: passage?.history ?? "",
    words: passage?.words ?? "",
  };

  function openChapter() {
    openAt("gen", 1);
    setSurface("chapter");
  }

  return (
    <div className="flex h-dvh flex-col bg-bg text-fg">
      <header className="flex shrink-0 items-center justify-between gap-3 px-4 py-2">
        <p className="font-sans text-xs tracking-widest text-muted uppercase">Strata</p>
        <div className="flex items-center">
          <button type="button" className="h-11 px-3 font-sans text-sm text-gilt" aria-current="page">
            1:1
          </button>
          <button type="button" className="h-11 px-3 font-sans text-sm text-muted" onClick={openChapter}>
            Chapter
          </button>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center"
            aria-label={theme === "ink" ? "Switch to paper" : "Switch to ink"}
            onClick={() => setTheme(theme === "ink" ? "paper" : "ink")}
          >
            {theme === "ink" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
        </div>
      </header>

      <div className="scroller min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-5xl px-5 pt-4 pb-20 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:pt-10">
          <article>
            <p className="font-sans text-xs tracking-widest text-gilt uppercase">Genesis · the first sentence</p>
            <h1 className="mt-5 font-serif text-3xl leading-tight text-balance sm:text-4xl">
              In the beginning God created the heaven and the earth.
            </h1>
            <p dir="rtl" lang="he" className="mt-6 font-serif text-xl leading-relaxed text-muted">
              {HEBREW}
            </p>
            <p className="mt-8 max-w-sm text-sm leading-relaxed">
              Priestly source. Usually the sixth or fifth century BCE, and younger than the Song of Deborah.
            </p>
            <p className="mt-3 max-w-sm font-sans text-sm leading-relaxed text-muted">
              King James, 1769 · JPS, 1917. The same sentence. The Hebrew also allows “when God began.”
            </p>
            <NextLine className="mt-10 hidden border-t border-line pt-6 lg:block" />
          </article>

          <section className="mt-10 lg:mt-0" aria-label="Layers under the verse">
            <p className="font-sans text-xs tracking-widest text-muted uppercase">Layers</p>
            <div className="mt-2">
              {LAYERS.map((layer) => {
                const isOpen = open === layer.id;
                return (
                  <div key={layer.id} className="border-b border-line">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : layer.id)}
                      className="flex w-full items-start gap-4 py-4 text-left"
                    >
                      <span className="w-8 pt-1 font-sans text-xs text-gilt tabular-nums">{layer.index}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-sans text-xs tracking-widest text-fg uppercase">{layer.label}</span>
                        {!isOpen && (
                          <span className="mt-1 block font-serif text-lg leading-snug text-muted">{layer.gist}</span>
                        )}
                      </span>
                      <ChevronDown
                        className={`mt-1 size-4 shrink-0 text-muted ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pr-2 pb-5 pl-12 font-serif text-base leading-relaxed text-pretty">{body[layer.id]}</p>
                    )}
                  </div>
                );
              })}
            </div>
            <NextLine className="mt-10 border-t border-line pt-6 lg:hidden" />
          </section>
        </div>
      </div>
    </div>
  );
}
