import type { LucideIcon } from "lucide-react";

export type ThemeMode = "light" | "dark" | "sepia" | "system";
export type SystemThemeMode = "light" | "dark";
export type ReaderMode = "surah" | "page";
export type SidebarMode = "surah" | "juz" | "page";
export type AyahSearchMode = "all" | "arabic" | "translation" | "tafsir";
export type GlobalSearchMode = Exclude<AyahSearchMode, "all">;
export type SearchMatchType = "exact" | "partial";
export type ReaderStatus = "loading" | "ready" | "error";
export type SettingsView = "main" | "fontFace";
export type FontScript = "uthmani" | "indopak";

export interface SearchModeOption {
  value: GlobalSearchMode;
  label: string;
}

export interface SearchMatchOption {
  value: SearchMatchType;
  label: string;
}

export interface FontSettings {
  arabicFont: string;
  arabicFontSize: number;
  translationFontSize: number;
  themeMode: ThemeMode;
}

export interface FontOption {
  value: string;
  label: string;
}

export interface ThemeOption {
  value: ThemeMode;
  label: string;
  Icon: LucideIcon;
}

export interface JuzItem {
  number: number;
  summary: string;
  surahNumbers: number[];
}

export interface SurahSummary {
  number: number;
  name: string;
  arabicName: string;
  englishNameTranslation: string;
  revelationType?: string;
  revelationPlace?: string;
  numberOfAyahs: number;
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  juz?: number;
  page?: number;
  arabicText: string;
  translation: string;
  audioUrl: string;
  surahNumber?: number;
  surahName?: string;
  arabicSurahName?: string;
  matchText?: string;
  matchSource?: GlobalSearchMode;
}

export interface ReaderData {
  translator?: string;
  ayahs: Ayah[];
}

export interface SurahDetail extends SurahSummary, ReaderData {}

export interface PageDetail extends ReaderData {
  page: number;
}

export interface ApiResponse<T> {
  source: string;
  data: T;
}

export interface ActiveTrack {
  number: number;
  label: string;
}

export interface AudioProgress {
  currentTime: number;
  duration: number;
  paused: boolean;
}

export interface GlobalSearchResult {
  query: string;
  mode: GlobalSearchMode;
  matchType: SearchMatchType;
  count: number;
  limit: number;
  translationEdition?: string;
  tafsirEdition?: string;
  translator?: string;
  results: Ayah[];
  source: string;
}

export interface GlobalSearchPayload {
  query: string;
  mode: GlobalSearchMode;
  matchType: SearchMatchType;
  count: number;
  limit: number;
  translationEdition?: string;
  tafsirEdition?: string;
  translator?: string;
  results: Ayah[];
}

export interface SearchFilterConfig {
  mode: GlobalSearchMode;
  matchType: SearchMatchType;
  translationEdition: string;
  tafsirEdition: string;
}

export interface SearchEdition {
  identifier: string;
  label: string;
}

export interface SearchEditionGroup {
  language: string;
  editions: SearchEdition[];
}

export type RecentNavigationItem =
  | {
      id: string;
      type: "search";
      mode: GlobalSearchMode;
      query: string;
      matchType?: SearchMatchType;
      translationEdition?: string;
      tafsirEdition?: string;
    }
  | {
      id: string;
      type: "surah";
      surahNumber: number;
      label: string;
    }
  | {
      id: string;
      type: "page";
      pageNumber: number;
      label: string;
    };

export interface QuranBrowserProps {
  initialSurahNumber?: number;
}
