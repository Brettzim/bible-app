import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Mode = "kjv" | "jps" | "dra" | "lxx" | "both";
export type ThemeName = "ink" | "paper";
export type OrderName = "tanakh" | "church";
export type MarginTab = "versions" | "theology" | "history" | "words";
export type Surface = "leaf" | "chapter";

type ReadingState = {
  bookId: string;
  chapter: number;
  verse: number | null;
  mode: Mode;
  theme: ThemeName;
  order: OrderName;
  tab: MarginTab;
  library: boolean;
  search: boolean;
  sheet: boolean;
  align: boolean;
  surface: Surface;
  setChapter: (chapter: number) => void;
  selectVerse: (verse: number) => void;
  clearVerse: () => void;
  openAt: (bookId: string, chapter: number, verse?: number) => void;
  setMode: (mode: Mode) => void;
  setTheme: (theme: ThemeName) => void;
  setOrder: (order: OrderName) => void;
  setTab: (tab: MarginTab) => void;
  setLibrary: (library: boolean) => void;
  setSearch: (search: boolean) => void;
  setSheet: (sheet: boolean) => void;
  setSurface: (surface: Surface) => void;
};

export const useReading = create<ReadingState>()(
  persist(
    (set) => ({
      bookId: "gen",
      chapter: 1,
      verse: 3,
      mode: "jps",
      theme: "paper",
      order: "tanakh",
      tab: "theology",
      library: false,
      search: false,
      sheet: false,
      align: false,
      surface: "leaf",
      setChapter: (chapter) => set({ chapter, verse: null, align: false }),
      selectVerse: (verse) => set({ verse, sheet: true }),
      clearVerse: () => set({ verse: null, sheet: false }),
      openAt: (bookId, chapter, verse) =>
        set({
          bookId,
          chapter,
          verse: verse ?? null,
          align: verse !== undefined,
          library: false,
          search: false,
          sheet: verse !== undefined,
        }),
      setMode: (mode) => set({ mode }),
      setTheme: (theme) => set({ theme }),
      setOrder: (order) => set({ order }),
      setTab: (tab) => set({ tab }),
      setLibrary: (library) => set(library ? { library: true, search: false } : { library: false }),
      setSearch: (search) => set(search ? { search: true, library: false } : { search: false }),
      setSheet: (sheet) => set({ sheet }),
      setSurface: (surface) => set({ surface }),
    }),
    {
      name: "strata",
      skipHydration: true,
      version: 2,
      migrate: (): {
        bookId: string;
        chapter: number;
        verse: number | null;
        mode: Mode;
        theme: ThemeName;
        order: OrderName;
        tab: MarginTab;
      } => ({
        bookId: "gen",
        chapter: 1,
        verse: 3,
        mode: "jps",
        theme: "paper",
        order: "tanakh",
        tab: "theology",
      }),
      partialize: (s) => ({
        bookId: s.bookId,
        chapter: s.chapter,
        verse: s.verse,
        mode: s.mode,
        theme: s.theme,
        order: s.order,
        tab: s.tab,
      }),
    },
  ),
);
