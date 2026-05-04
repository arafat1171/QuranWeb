import { defaultRecentNavigation, defaultSearchFilters, defaultSettings } from "./constants";
import type { FontSettings, GlobalSearchMode, RecentNavigationItem, SearchFilterConfig, SearchMatchType } from "./types";

const settingsKey = "quran-web-font-settings";
const recentNavigationKey = "quran-web-recent-navigation";
const searchFilterKey = "quran-web-search-filters";
const bookmarkedAyahsKey = "quran-web-bookmarked-ayahs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isGlobalSearchMode(value: unknown): value is GlobalSearchMode {
  return value === "translation" || value === "arabic" || value === "tafsir";
}

function isSearchMatchType(value: unknown): value is SearchMatchType {
  return value === "exact" || value === "partial";
}

function normalizeRecentNavigationItem(item: unknown): RecentNavigationItem | null {
  if (!isRecord(item) || typeof item.type !== "string") {
    return null;
  }

  if (item.type === "search") {
    const query = typeof item.query === "string" ? item.query.trim() : "";

    if (!query || !isGlobalSearchMode(item.mode)) {
      return null;
    }

    return {
      id: `search-${item.mode}-${query.toLowerCase()}`,
      type: "search",
      mode: item.mode,
      query,
      matchType: isSearchMatchType(item.matchType) ? item.matchType : undefined,
      translationEdition: typeof item.translationEdition === "string" ? item.translationEdition : undefined,
      tafsirEdition: typeof item.tafsirEdition === "string" ? item.tafsirEdition : undefined
    };
  }

  if (item.type === "surah") {
    const surahNumber = typeof item.surahNumber === "number" ? item.surahNumber : Number(item.surahNumber);
    const label = typeof item.label === "string" && item.label.trim() ? item.label.trim() : `Surah ${surahNumber}`;

    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
      return null;
    }

    return {
      id: `surah-${surahNumber}`,
      type: "surah",
      surahNumber,
      label
    };
  }

  if (item.type === "page") {
    const pageNumber = typeof item.pageNumber === "number" ? item.pageNumber : Number(item.pageNumber);
    const label = typeof item.label === "string" && item.label.trim() ? item.label.trim() : `Page ${pageNumber}`;

    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 604) {
      return null;
    }

    return {
      id: `page-${pageNumber}`,
      type: "page",
      pageNumber,
      label
    };
  }

  return null;
}

export function readSettings(): FontSettings {
  if (typeof window === "undefined") {
    return defaultSettings;
  }

  try {
    const rawSettings = window.localStorage.getItem(settingsKey);

    if (!rawSettings) {
      return defaultSettings;
    }

    const storedSettings = JSON.parse(rawSettings) as Partial<FontSettings>;
    return {
      ...defaultSettings,
      ...storedSettings
    };
  } catch {
    return defaultSettings;
  }
}

export function readSearchFilters(): SearchFilterConfig {
  if (typeof window === "undefined") {
    return defaultSearchFilters;
  }

  try {
    const rawFilters = window.localStorage.getItem(searchFilterKey);

    if (!rawFilters) {
      return defaultSearchFilters;
    }

    const parsedFilters = JSON.parse(rawFilters) as unknown;

    if (!isRecord(parsedFilters)) {
      return defaultSearchFilters;
    }

    return {
      mode: isGlobalSearchMode(parsedFilters.mode) ? parsedFilters.mode : defaultSearchFilters.mode,
      matchType: isSearchMatchType(parsedFilters.matchType) ? parsedFilters.matchType : defaultSearchFilters.matchType,
      translationEdition:
        typeof parsedFilters.translationEdition === "string"
          ? parsedFilters.translationEdition
          : defaultSearchFilters.translationEdition,
      tafsirEdition:
        typeof parsedFilters.tafsirEdition === "string" ? parsedFilters.tafsirEdition : defaultSearchFilters.tafsirEdition
    };
  } catch {
    return defaultSearchFilters;
  }
}

export function readRecentNavigation(): RecentNavigationItem[] {
  if (typeof window === "undefined") {
    return defaultRecentNavigation;
  }

  try {
    const rawRecentNavigation = window.localStorage.getItem(recentNavigationKey);

    if (!rawRecentNavigation) {
      return defaultRecentNavigation;
    }

    const parsedRecentNavigation = JSON.parse(rawRecentNavigation) as unknown;

    if (!Array.isArray(parsedRecentNavigation)) {
      return defaultRecentNavigation;
    }

    const recentNavigation = parsedRecentNavigation
      .map(normalizeRecentNavigationItem)
      .filter((item): item is RecentNavigationItem => Boolean(item));

    return recentNavigation.length ? recentNavigation : defaultRecentNavigation;
  } catch {
    return defaultRecentNavigation;
  }
}

export function readBookmarkedAyahs(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawBookmarks = window.localStorage.getItem(bookmarkedAyahsKey);

    if (!rawBookmarks) {
      return [];
    }

    const parsedBookmarks = JSON.parse(rawBookmarks) as unknown;

    if (!Array.isArray(parsedBookmarks)) {
      return [];
    }

    return parsedBookmarks.filter((bookmark): bookmark is string => typeof bookmark === "string");
  } catch {
    return [];
  }
}

export function writeSettings(settings: FontSettings) {
  window.localStorage.setItem(settingsKey, JSON.stringify(settings));
}

export function writeSearchFilters(filters: SearchFilterConfig) {
  window.localStorage.setItem(searchFilterKey, JSON.stringify(filters));
}

export function writeRecentNavigation(recentNavigation: RecentNavigationItem[]) {
  window.localStorage.setItem(recentNavigationKey, JSON.stringify(recentNavigation));
}

export function writeBookmarkedAyahs(bookmarkedAyahs: string[]) {
  window.localStorage.setItem(bookmarkedAyahsKey, JSON.stringify(bookmarkedAyahs));
}
