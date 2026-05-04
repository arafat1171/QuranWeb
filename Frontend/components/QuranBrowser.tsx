"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "./quran/AppHeader";
import { AudioPlayerBar } from "./quran/AudioPlayerBar";
import {
  arabicFonts,
  indopakFonts,
  juzList,
  pageList,
  searchMatchOptions,
  searchModeOptions,
  tafsirEditionGroups,
  themeModes,
  translationEditionGroups,
  uthmaniFonts
} from "./quran/constants";
import { IconRail } from "./quran/IconRail";
import { QuranSidebar } from "./quran/QuranSidebar";
import { ReaderPane } from "./quran/ReaderPane";
import { SearchModal } from "./quran/SearchModal";
import { SettingsPanel } from "./quran/SettingsPanel";
import {
  readRecentNavigation,
  readSearchFilters,
  readSettings,
  writeRecentNavigation,
  writeSearchFilters,
  writeSettings
} from "./quran/storage";
import type {
  ActiveTrack,
  AudioProgress,
  Ayah,
  AyahSearchMode,
  FontScript,
  FontSettings,
  GlobalSearchMode,
  GlobalSearchPayload,
  GlobalSearchResult,
  PageDetail,
  QuranBrowserProps,
  ReaderData,
  ReaderMode,
  ReaderStatus,
  RecentNavigationItem,
  SearchFilterConfig,
  SearchMatchType,
  SettingsView,
  SidebarMode,
  SurahDetail,
  SurahSummary,
  SystemThemeMode
} from "./quran/types";
import {
  errorMessage,
  fetchJson,
  formatAudioTime,
  formatPageNumber,
  formatSearchSurahName,
  formatSurahNumber,
  highlightSearchTerm
} from "./quran/utils";

export default function QuranBrowser({ initialSurahNumber = 1 }: QuranBrowserProps) {
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahRefs = useRef<Map<number, HTMLElement>>(new Map());
  const ayahSearchRef = useRef<HTMLInputElement | null>(null);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [selectedNumber, setSelectedNumber] = useState(initialSurahNumber);
  const [selectedSurah, setSelectedSurah] = useState<SurahDetail | null>(null);
  const [selectedPageNumber, setSelectedPageNumber] = useState<number | null>(null);
  const [selectedPage, setSelectedPage] = useState<PageDetail | null>(null);
  const [readerMode, setReaderMode] = useState<ReaderMode>("surah");
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>("surah");
  const [surahQuery, setSurahQuery] = useState("");
  const [juzQuery, setJuzQuery] = useState("");
  const [pageQuery, setPageQuery] = useState("");
  const [expandedJuz, setExpandedJuz] = useState(1);
  const [ayahQuery, setAyahQuery] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [ayahSearchMode, setAyahSearchMode] = useState<AyahSearchMode>("all");
  const [globalSearch, setGlobalSearch] = useState<GlobalSearchResult | null>(null);
  const [globalSearchStatus, setGlobalSearchStatus] = useState<ReaderStatus>("ready");
  const [globalSearchError, setGlobalSearchError] = useState("");
  const [readerStatus, setReaderStatus] = useState<ReaderStatus>("loading");
  const [surahStatus, setSurahStatus] = useState<ReaderStatus>("loading");
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<SettingsView>("main");
  const [fontScript, setFontScript] = useState<FontScript>("uthmani");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFilterOpen, setSearchFilterOpen] = useState(false);
  const [searchFilters, setSearchFilters] = useState<SearchFilterConfig>(readSearchFilters);
  const [searchFilterDraft, setSearchFilterDraft] = useState<SearchFilterConfig>(readSearchFilters);
  const [translatorQuery, setTranslatorQuery] = useState("");
  const [expandedEditionGroups, setExpandedEditionGroups] = useState<string[]>(["English", "English Tafsir", "Albanian"]);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [activeTrack, setActiveTrack] = useState<ActiveTrack | null>(null);
  const [audioProgress, setAudioProgress] = useState<AudioProgress>({
    currentTime: 0,
    duration: 0,
    paused: true
  });
  const [settings, setSettings] = useState<FontSettings>(readSettings);
  const [recentNavigation, setRecentNavigation] = useState<RecentNavigationItem[]>(readRecentNavigation);
  const [systemTheme, setSystemTheme] = useState<SystemThemeMode>("light");

  const surahByNumber = useMemo(() => {
    return new Map(surahs.map((surah) => [surah.number, surah]));
  }, [surahs]);

  const filteredSurahs = useMemo(() => {
    const normalizedQuery = surahQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return surahs;
    }

    return surahs.filter((surah) => {
      return [surah.number, surah.name, surah.arabicName, surah.englishNameTranslation]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedQuery));
    });
  }, [surahQuery, surahs]);

  const currentReader = readerMode === "page" ? selectedPage : selectedSurah;
  const inGlobalSearchView = globalSearchStatus === "loading" || globalSearchStatus === "error" || Boolean(globalSearch);
  const activeReader = useMemo<ReaderData | null>(() => {
    if (globalSearch) {
      return {
        translator: globalSearch.translator || (globalSearch.mode === "tafsir" ? "Tafsir" : "Saheeh International"),
        ayahs: globalSearch.results
      };
    }

    return currentReader;
  }, [currentReader, globalSearch]);
  const activeReaderStatus = inGlobalSearchView ? globalSearchStatus : readerStatus;

  const filteredAyahs = useMemo(() => {
    if (globalSearch) {
      return globalSearch.results;
    }

    const normalizedQuery = ayahQuery.trim().toLowerCase();
    const ayahs = currentReader?.ayahs || [];

    if (!normalizedQuery) {
      return ayahs;
    }

    return ayahs.filter((ayah) => {
      const searchValues =
        ayahSearchMode === "arabic"
          ? [ayah.arabicText]
          : ayahSearchMode === "translation" || ayahSearchMode === "tafsir"
            ? [ayah.translation]
            : [ayah.surahNumber, ayah.numberInSurah, ayah.arabicText, ayah.translation];

      return searchValues.filter(Boolean).some((value) => String(value).toLowerCase().includes(normalizedQuery));
    });
  }, [ayahQuery, ayahSearchMode, currentReader, globalSearch]);

  const filteredJuzs = useMemo(() => {
    const normalizedQuery = juzQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return juzList;
    }

    return juzList.filter((juz) => {
      const surahMatches = juz.surahNumbers.some((surahNumber) => {
        const surah = surahByNumber.get(surahNumber);

        return [surah?.name, surah?.arabicName, surah?.englishNameTranslation]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedQuery));
      });

      return [`juz ${juz.number}`, juz.number, juz.summary]
        .some((value) => String(value).toLowerCase().includes(normalizedQuery)) || surahMatches;
    });
  }, [juzQuery, surahByNumber]);

  const filteredPages = useMemo(() => {
    const normalizedQuery = pageQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return pageList;
    }

    return pageList.filter((page) => {
      return [page, formatPageNumber(page), `page ${page}`, `page ${formatPageNumber(page)}`].some((value) =>
        String(value).toLowerCase().includes(normalizedQuery)
      );
    });
  }, [pageQuery]);

  const searchNavigationChips = useMemo(() => {
    const normalizedQuery = searchDraft.trim().toLowerCase();

    if (!normalizedQuery) {
      return [];
    }

    const fallbackSurahNumbers = [80, 2, 90];
    const matchedSurahs = surahs.filter((surah) => {
      return [surah.name, surah.englishNameTranslation, surah.number]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedQuery));
    });
    const fallbackSurahs = fallbackSurahNumbers
      .map((number) => surahByNumber.get(number))
      .filter((surah): surah is SurahSummary => Boolean(surah));
    const uniqueSurahs = new Map<number, SurahSummary>(
      [...matchedSurahs, ...fallbackSurahs].map((surah) => [surah.number, surah])
    );

    return Array.from(uniqueSurahs.values()).slice(0, 3);
  }, [searchDraft, surahByNumber, surahs]);

  const activeTrackIndex = useMemo(() => {
    if (!activeTrack || !activeReader?.ayahs) {
      return -1;
    }

    return activeReader.ayahs.findIndex((ayah) => ayah.number === activeTrack.number);
  }, [activeTrack, activeReader]);

  const filterEditionGroups = useMemo(() => {
    if (searchFilterDraft.mode === "arabic") {
      return [];
    }

    const normalizedTranslatorQuery = translatorQuery.trim().toLowerCase();
    const editionGroups = searchFilterDraft.mode === "tafsir" ? tafsirEditionGroups : translationEditionGroups;

    if (!normalizedTranslatorQuery) {
      return editionGroups;
    }

    return editionGroups
      .map((group) => ({
        ...group,
        editions: group.editions.filter((edition) =>
          [edition.label, edition.identifier, group.language].some((value) =>
            value.toLowerCase().includes(normalizedTranslatorQuery)
          )
        )
      }))
      .filter((group) => group.editions.length > 0 || group.language.toLowerCase().includes(normalizedTranslatorQuery));
  }, [searchFilterDraft.mode, translatorQuery]);

  useEffect(() => {
    let ignore = false;

    async function loadSurahs() {
      try {
        const payload = await fetchJson<SurahSummary[]>("/api/surahs");

        if (ignore) {
          return;
        }

        setSurahs(payload.data);
        setSurahStatus("ready");
      } catch (requestError) {
        if (ignore) {
          return;
        }

        setSurahStatus("error");
        setError(errorMessage(requestError));
      }
    }

    loadSurahs();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = () => {
      setSystemTheme(mediaQuery.matches ? "dark" : "light");
    };

    updateSystemTheme();

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", updateSystemTheme);
      return () => mediaQuery.removeEventListener("change", updateSystemTheme);
    }

    mediaQuery.addListener(updateSystemTheme);
    return () => mediaQuery.removeListener(updateSystemTheme);
  }, []);

  useEffect(() => {
    if (!themeMenuOpen) {
      return undefined;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;

      if (!themeMenuRef.current || (target instanceof Node && themeMenuRef.current.contains(target))) {
        return;
      }

      setThemeMenuOpen(false);
    }

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [themeMenuOpen]);

  useEffect(() => {
    let ignore = false;

    async function loadSelectedSurah() {
      try {
        const payload = await fetchJson<SurahDetail>(`/api/surahs/${selectedNumber}`);

        if (ignore) {
          return;
        }

        setSelectedSurah(payload.data);
        setReaderStatus("ready");
      } catch (requestError) {
        if (ignore) {
          return;
        }

        setReaderStatus("error");
        setError(errorMessage(requestError));
      }
    }

    loadSelectedSurah();

    return () => {
      ignore = true;
    };
  }, [selectedNumber]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (!activeTrack) {
      return;
    }

    const activeAyah = ayahRefs.current.get(activeTrack.number);

    if (!activeAyah) {
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.requestAnimationFrame(() => {
      activeAyah.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  }, [activeTrack]);

  function persistSettings(nextSettings: FontSettings) {
    setSettings(nextSettings);
    writeSettings(nextSettings);
  }

  function updateSettings(partialSettings: Partial<FontSettings>) {
    persistSettings({
      ...settings,
      ...partialSettings
    });
  }

  function persistRecentNavigation(nextRecentNavigation: RecentNavigationItem[]) {
    setRecentNavigation(nextRecentNavigation);
    writeRecentNavigation(nextRecentNavigation);
  }

  function addRecentNavigation(item: RecentNavigationItem) {
    const nextRecentNavigation = [item, ...recentNavigation.filter((recentItem) => recentItem.id !== item.id)].slice(0, 5);
    persistRecentNavigation(nextRecentNavigation);
  }

  function persistSearchFilters(nextSearchFilters: SearchFilterConfig) {
    setSearchFilters(nextSearchFilters);
    writeSearchFilters(nextSearchFilters);
  }

  function openSearchFilters() {
    setSearchFilterDraft(searchFilters);
    setTranslatorQuery("");
    setSearchOpen(true);
    setSearchFilterOpen(true);
  }

  function updateSearchFilterDraft(partialFilters: Partial<SearchFilterConfig>) {
    setSearchFilterDraft((currentFilters) => ({
      ...currentFilters,
      ...partialFilters
    }));
  }

  function selectedEditionIdentifier(filters: SearchFilterConfig): string {
    return filters.mode === "tafsir" ? filters.tafsirEdition : filters.translationEdition;
  }

  function selectSearchEdition(identifier: string) {
    if (searchFilterDraft.mode === "tafsir") {
      updateSearchFilterDraft({ tafsirEdition: identifier });
      return;
    }

    updateSearchFilterDraft({ translationEdition: identifier });
  }

  function toggleEditionGroup(language: string) {
    setExpandedEditionGroups((currentGroups) =>
      currentGroups.includes(language)
        ? currentGroups.filter((group) => group !== language)
        : [...currentGroups, language]
    );
  }

  function applySearchFilters() {
    persistSearchFilters(searchFilterDraft);
    setSearchFilterOpen(false);

    if (searchDraft.trim()) {
      runSearchSuggestion(searchFilterDraft.mode, undefined, searchFilterDraft);
    }
  }

  function applySidebarSearchFilters(partialFilters: Partial<SearchFilterConfig>) {
    const nextSearchFilters: SearchFilterConfig = {
      ...searchFilters,
      ...partialFilters
    };
    const activeQuery = (globalSearch?.query || ayahQuery || searchDraft).trim();

    persistSearchFilters(nextSearchFilters);
    setSearchFilterDraft(nextSearchFilters);

    if (activeQuery) {
      runSearchSuggestion(nextSearchFilters.mode, activeQuery, nextSearchFilters);
    }
  }

  function cancelSearchFilters() {
    setSearchFilterDraft(searchFilters);
    setTranslatorQuery("");
    setSearchFilterOpen(false);
  }

  function closeSearchModal() {
    setSearchFilterOpen(false);
    setSearchOpen(false);
  }

  function selectedArabicFontLabel(): string {
    return arabicFonts.find((font) => font.value === settings.arabicFont)?.label || "Al Mushaf";
  }

  function showFontFaceView() {
    const selectedIsIndopak = indopakFonts.some((font) => font.value === settings.arabicFont);
    setFontScript(selectedIsIndopak ? "indopak" : "uthmani");
    setSettingsView("fontFace");
  }

  function toggleSearch() {
    const nextSearchOpen = !searchOpen;
    setSearchOpen(nextSearchOpen);

    if (!nextSearchOpen) {
      setSearchFilterOpen(false);
    }

    if (nextSearchOpen) {
      setSearchDraft(ayahQuery);
      window.setTimeout(() => ayahSearchRef.current?.focus(), 0);
    }
  }

  function resetPlayer() {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlayingAyah(null);
    setActiveTrack(null);
    setAudioProgress({
      currentTime: 0,
      duration: 0,
      paused: true
    });
  }

  function clearGlobalSearch() {
    setGlobalSearch(null);
    setGlobalSearchStatus("ready");
    setGlobalSearchError("");
  }

  function trackTitleForAyah(ayah: Ayah): string {
    const ayahSurahNumber = ayah.surahNumber || selectedSurah?.number || selectedNumber;
    const surahName =
      ayah.surahName || surahByNumber.get(ayahSurahNumber)?.name || selectedSurah?.name || `Surah ${ayahSurahNumber}`;

    return `${surahName.replaceAll("-", " ")} : ${ayah.numberInSurah}`;
  }

  function updateAudioProgress(audio: HTMLAudioElement, pausedOverride?: boolean) {
    setAudioProgress({
      currentTime: audio.currentTime || 0,
      duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      paused: typeof pausedOverride === "boolean" ? pausedOverride : audio.paused
    });
  }

  function chooseSurah(number: number) {
    const surah = surahByNumber.get(number);
    addRecentNavigation({
      id: `surah-${number}`,
      type: "surah",
      surahNumber: number,
      label: surah?.name || `Surah ${formatSurahNumber(number)}`
    });

    if (readerMode === "surah" && number === selectedNumber) {
      setDrawerOpen(false);
      return;
    }

    resetPlayer();
    clearGlobalSearch();
    setReaderMode("surah");
    setSelectedPageNumber(null);
    setSelectedPage(null);
    setSelectedNumber(number);
    setSelectedSurah(number === selectedNumber ? selectedSurah : null);
    setAyahQuery("");
    setSearchDraft("");
    setAyahSearchMode("all");
    setReaderStatus(number === selectedNumber && selectedSurah ? "ready" : "loading");
    setError("");
    setDrawerOpen(false);
    router.push(`/${number}`);
  }

  async function choosePage(pageNumber: number) {
    addRecentNavigation({
      id: `page-${pageNumber}`,
      type: "page",
      pageNumber,
      label: `Page ${formatPageNumber(pageNumber)}`
    });

    if (readerMode === "page" && pageNumber === selectedPageNumber) {
      setDrawerOpen(false);
      return;
    }

    resetPlayer();
    clearGlobalSearch();
    setReaderMode("page");
    setSelectedPageNumber(pageNumber);
    setSelectedPage(null);
    setAyahQuery("");
    setSearchDraft("");
    setAyahSearchMode("all");
    setReaderStatus("loading");
    setError("");
    setDrawerOpen(false);

    try {
      const payload = await fetchJson<PageDetail>(`/api/pages/${pageNumber}`);
      setSelectedPage(payload.data);
      setReaderStatus("ready");
    } catch (requestError) {
      setReaderStatus("error");
      setError(errorMessage(requestError));
    }
  }

  function playAyah(ayah: Ayah) {
    audioRef.current?.pause();

    const audio = new Audio(ayah.audioUrl);
    const syncProgress = () => {
      if (audioRef.current !== audio) {
        return;
      }

      updateAudioProgress(audio);
    };
    const pauseProgress = () => {
      if (audioRef.current !== audio) {
        return;
      }

      setPlayingAyah(null);
      updateAudioProgress(audio, true);
    };

    audioRef.current = audio;
    setActiveTrack({
      number: ayah.number,
      label: trackTitleForAyah(ayah)
    });
    setPlayingAyah(ayah.number);
    setAudioProgress({
      currentTime: 0,
      duration: 0,
      paused: false
    });

    audio.addEventListener("loadedmetadata", syncProgress);
    audio.addEventListener("timeupdate", syncProgress);
    audio.addEventListener("pause", pauseProgress);
    audio.addEventListener(
      "ended",
      () => {
        if (audioRef.current !== audio) {
          return;
        }

        const ayahs = activeReader?.ayahs || [];
        const currentIndex = ayahs.findIndex((readerAyah) => readerAyah.number === ayah.number);
        const nextAyah = ayahs[currentIndex + 1];

        if (nextAyah) {
          playAyah(nextAyah);
          return;
        }

        setPlayingAyah(null);
        updateAudioProgress(audio, true);
      },
      { once: true }
    );

    audio.play().catch(() => {
      if (audioRef.current !== audio) {
        return;
      }

      setPlayingAyah(null);
      setActiveTrack(null);
      setAudioProgress({
        currentTime: 0,
        duration: 0,
        paused: true
      });
    });
  }

  function toggleAudio(ayah: Ayah) {
    if (activeTrack?.number === ayah.number && audioRef.current) {
      const audio = audioRef.current;

      if (audio.paused) {
        audio
          .play()
          .then(() => {
            setPlayingAyah(ayah.number);
            updateAudioProgress(audio, false);
          })
          .catch(() => {
            setPlayingAyah(null);
            updateAudioProgress(audio, true);
          });
      } else {
        audio.pause();
      }

      return;
    }

    playAyah(ayah);
  }

  function togglePlayerPlayback() {
    if (!activeTrack || !audioRef.current) {
      return;
    }

    const audio = audioRef.current;

    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setPlayingAyah(activeTrack.number);
          updateAudioProgress(audio, false);
        })
        .catch(() => {
          setPlayingAyah(null);
          updateAudioProgress(audio, true);
        });
    } else {
      audio.pause();
    }
  }

  function playAdjacentAyah(offset: number) {
    const nextAyah = activeReader?.ayahs?.[activeTrackIndex + offset];

    if (nextAyah) {
      playAyah(nextAyah);
    }
  }

  function seekAudio(value: string) {
    const audio = audioRef.current;
    const nextTime = Number(value);

    if (!audio || !Number.isFinite(nextTime)) {
      return;
    }

    audio.currentTime = nextTime;
    updateAudioProgress(audio);
  }

  const appStyle = {
    "--reader-arabic-size": `${settings.arabicFontSize}px`,
    "--reader-translation-size": `${settings.translationFontSize}px`,
    "--arabic-range-progress": `${((settings.arabicFontSize - 24) / (100 - 24)) * 100}%`,
    "--translation-range-progress": `${((settings.translationFontSize - 13) / (24 - 13)) * 100}%`,
    "--player-height": activeTrack ? "68px" : "0px",
    "--player-mobile-height": activeTrack ? "92px" : "0px",
    "--player-progress": `${audioProgress.duration ? (audioProgress.currentTime / audioProgress.duration) * 100 : 0}%`
  } as CSSProperties;
  const resolvedThemeMode = settings.themeMode === "system" ? systemTheme : settings.themeMode;
  const activeTheme = themeModes.find((mode) => mode.value === settings.themeMode) || themeModes[0];
  const ActiveThemeIcon = activeTheme.Icon;
  const activeThemeLabel = activeTheme.label || "Light";
  const visibleFonts = fontScript === "indopak" ? indopakFonts : uthmaniFonts;
  const sidebarSearchValue = sidebarMode === "page" ? pageQuery : sidebarMode === "juz" ? juzQuery : surahQuery;
  const sidebarSearchPlaceholder =
    sidebarMode === "juz" ? "Search Juz" : sidebarMode === "page" ? "Search Page" : "Search Surah";
  const currentReaderType = inGlobalSearchView ? "Search" : readerMode === "page" ? "Page" : "Surah";
  const currentPageLabel = formatPageNumber(selectedPage?.page || selectedPageNumber || 1);
  const globalSearchVisibleCount = globalSearch?.results.length || 0;
  const globalSearchScopeLabel =
    globalSearch?.mode === "arabic" ? "Arabic" : globalSearch?.mode === "tafsir" ? "Tafsir" : "Translation";
  const globalSearchSummary = globalSearch
    ? `${globalSearchVisibleCount === globalSearch.count ? globalSearch.count : `Showing ${globalSearchVisibleCount} of ${globalSearch.count}`} matches for "${globalSearch.query}"`
    : "";
  const activeSearchQuery = globalSearch?.query || ayahQuery;
  const activeSearchMode = globalSearch?.mode || ayahSearchMode;
  const shouldHighlightArabic = Boolean(activeSearchQuery.trim()) && (activeSearchMode === "all" || activeSearchMode === "arabic");
  const shouldHighlightTranslation =
    Boolean(activeSearchQuery.trim()) &&
    (activeSearchMode === "all" || activeSearchMode === "translation" || activeSearchMode === "tafsir");
  const searchScopeLabel =
    searchFilters.mode === "arabic" ? "Arabic" : searchFilters.mode === "tafsir" ? "Tafsir" : "Quran";
  const selectedFilterEdition = selectedEditionIdentifier(searchFilterDraft);
  const selectedFilterEditionLabel =
    searchFilterDraft.mode === "arabic"
      ? "Arabic Quran Text"
      : (searchFilterDraft.mode === "tafsir" ? tafsirEditionGroups : translationEditionGroups)
          .flatMap((group) => group.editions)
          .find((edition) => edition.identifier === selectedFilterEdition)?.label || selectedFilterEdition;
  const sidebarSearchFilterDescription =
    searchFilters.matchType === "exact"
      ? "In exact search, the entire sentence must match exactly as you have written it."
      : "In partial search, matching words or phrases can appear anywhere in the result.";
  const sidebarEditionSelectionLabel =
    searchFilters.mode === "arabic"
      ? "Arabic Quran Text"
      : searchFilters.mode === "tafsir"
        ? "01 Tafsir Selected"
        : "01 Translation Selected";

  function updateSidebarSearch(value: string) {
    if (sidebarMode === "page") {
      setPageQuery(value);
      return;
    }

    if (sidebarMode === "juz") {
      setJuzQuery(value);
      return;
    }

    setSurahQuery(value);
  }

  async function runSearchSuggestion(
    mode: GlobalSearchMode,
    queryOverride?: string,
    filtersOverride?: SearchFilterConfig
  ) {
    const query = (queryOverride ?? searchDraft).trim();

    if (!query) {
      return;
    }

    const effectiveFilters: SearchFilterConfig = {
      ...(filtersOverride ?? searchFilters),
      mode
    };
    const searchParams = new URLSearchParams({
      q: query,
      mode,
      matchType: effectiveFilters.matchType,
      limit: "200",
      translationEdition: effectiveFilters.translationEdition,
      tafsirEdition: effectiveFilters.tafsirEdition
    });

    resetPlayer();
    setSearchDraft(query);
    setAyahQuery(query);
    setAyahSearchMode(mode);
    setSearchOpen(false);
    setSearchFilterOpen(false);
    setGlobalSearch(null);
    setGlobalSearchError("");
    setGlobalSearchStatus("loading");

    try {
      const payload = await fetchJson<GlobalSearchPayload>(`/api/search?${searchParams.toString()}`);

      setGlobalSearch({
        ...payload.data,
        source: payload.source
      });
      setGlobalSearchStatus("ready");
      addRecentNavigation({
        id: `search-${mode}-${query.toLowerCase()}`,
        type: "search",
        mode,
        query,
        matchType: effectiveFilters.matchType,
        translationEdition: effectiveFilters.translationEdition,
        tafsirEdition: effectiveFilters.tafsirEdition
      });
    } catch (requestError) {
      setGlobalSearchStatus("error");
      setGlobalSearchError(errorMessage(requestError));
    }
  }

  function recentNavigationTitle(item: RecentNavigationItem): string {
    if (item.type === "search") {
      return `Search In ${item.mode === "arabic" ? "Arabic" : item.mode === "tafsir" ? "Tafsir" : "Translation"}`;
    }

    return item.type === "page" ? "Open Page" : "Open Surah";
  }

  function recentNavigationText(item: RecentNavigationItem): string {
    return item.type === "search" ? item.query : item.label;
  }

  function runRecentNavigation(item: RecentNavigationItem) {
    if (item.type === "search") {
      const recentSearchFilters: SearchFilterConfig = {
        mode: item.mode,
        matchType: item.matchType || searchFilters.matchType,
        translationEdition: item.translationEdition || searchFilters.translationEdition,
        tafsirEdition: item.tafsirEdition || searchFilters.tafsirEdition
      };

      persistSearchFilters(recentSearchFilters);
      runSearchSuggestion(item.mode, item.query, recentSearchFilters);
      return;
    }

    setSearchOpen(false);

    if (item.type === "page") {
      choosePage(item.pageNumber);
      return;
    }

    chooseSurah(item.surahNumber);
  }

  return (
    <main className="quranApp" data-arabic-font={settings.arabicFont} data-theme={resolvedThemeMode} style={appStyle}>
      <AppHeader
        activeThemeLabel={activeThemeLabel}
        ActiveThemeIcon={ActiveThemeIcon}
        settings={settings}
        themeMenuOpen={themeMenuOpen}
        themeMenuRef={themeMenuRef}
        themeModes={themeModes}
        onOpenDrawer={() => setDrawerOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleSearch={toggleSearch}
        setThemeMenuOpen={setThemeMenuOpen}
        updateSettings={updateSettings}
      />

      <SearchModal
        applySearchFilters={applySearchFilters}
        ayahSearchRef={ayahSearchRef}
        cancelSearchFilters={cancelSearchFilters}
        closeSearchModal={closeSearchModal}
        expandedEditionGroups={expandedEditionGroups}
        filterEditionGroups={filterEditionGroups}
        formatSearchSurahName={formatSearchSurahName}
        onChoosePage={choosePage}
        onChooseSurah={(surahNumber) => {
          setSearchOpen(false);
          chooseSurah(surahNumber);
        }}
        onRunRecentNavigation={runRecentNavigation}
        openSearchFilters={openSearchFilters}
        recentNavigation={recentNavigation}
        recentNavigationText={recentNavigationText}
        recentNavigationTitle={recentNavigationTitle}
        runSearchSuggestion={runSearchSuggestion}
        searchDraft={searchDraft}
        searchFilterDraft={searchFilterDraft}
        searchFilterOpen={searchFilterOpen}
        searchFilters={searchFilters}
        searchMatchOptions={searchMatchOptions}
        searchModeOptions={searchModeOptions}
        searchNavigationChips={searchNavigationChips}
        searchOpen={searchOpen}
        searchScopeLabel={searchScopeLabel}
        selectedFilterEdition={selectedFilterEdition}
        selectedFilterEditionLabel={selectedFilterEditionLabel}
        selectSearchEdition={selectSearchEdition}
        setExpandedJuz={setExpandedJuz}
        setSearchDraft={setSearchDraft}
        setSearchOpen={setSearchOpen}
        setSidebarMode={setSidebarMode}
        setTranslatorQuery={setTranslatorQuery}
        toggleEditionGroup={toggleEditionGroup}
        translatorQuery={translatorQuery}
        updateSearchFilterDraft={updateSearchFilterDraft}
      />

      <IconRail onOpenSettings={() => setSettingsOpen(true)} />

      <QuranSidebar
        applySidebarSearchFilters={applySidebarSearchFilters}
        drawerOpen={drawerOpen}
        expandedJuz={expandedJuz}
        filteredJuzs={filteredJuzs}
        filteredPages={filteredPages}
        filteredSurahs={filteredSurahs}
        formatPageNumber={formatPageNumber}
        inGlobalSearchView={inGlobalSearchView}
        onChoosePage={choosePage}
        onChooseSurah={chooseSurah}
        onOpenSearchFilters={openSearchFilters}
        readerMode={readerMode}
        searchFilters={searchFilters}
        searchMatchOptions={searchMatchOptions}
        searchModeOptions={searchModeOptions}
        selectedNumber={selectedNumber}
        selectedPageNumber={selectedPageNumber}
        setDrawerOpen={setDrawerOpen}
        setExpandedJuz={setExpandedJuz}
        setSidebarMode={setSidebarMode}
        sidebarEditionSelectionLabel={sidebarEditionSelectionLabel}
        sidebarMode={sidebarMode}
        sidebarSearchFilterDescription={sidebarSearchFilterDescription}
        sidebarSearchPlaceholder={sidebarSearchPlaceholder}
        sidebarSearchValue={sidebarSearchValue}
        surahByNumber={surahByNumber}
        surahStatus={surahStatus}
        updateSidebarSearch={updateSidebarSearch}
      />

      <button
        className={`drawerScrim ${drawerOpen ? "drawerScrimVisible" : ""}`}
        type="button"
        onClick={() => setDrawerOpen(false)}
        aria-label="Close surah drawer"
      />

      <ReaderPane
        activeReader={activeReader}
        activeReaderStatus={activeReaderStatus}
        activeSearchQuery={activeSearchQuery}
        activeTrackNumber={activeTrack?.number}
        currentPageLabel={currentPageLabel}
        currentReaderType={currentReaderType}
        error={inGlobalSearchView ? globalSearchError : error}
        filteredAyahs={filteredAyahs}
        formatSurahNumber={formatSurahNumber}
        globalSearchActive={Boolean(globalSearch)}
        globalSearchCount={globalSearch?.count}
        globalSearchScopeLabel={globalSearchScopeLabel}
        globalSearchSummary={globalSearchSummary}
        highlightSearchTerm={highlightSearchTerm}
        onSetAyahRef={(ayahNumber, node) => {
          if (node) {
            ayahRefs.current.set(ayahNumber, node);
          } else {
            ayahRefs.current.delete(ayahNumber);
          }
        }}
        onToggleAudio={toggleAudio}
        playingAyah={playingAyah}
        readerMode={readerMode}
        selectedNumber={selectedNumber}
        selectedSurah={selectedSurah}
        shouldHighlightArabic={shouldHighlightArabic}
        shouldHighlightTranslation={shouldHighlightTranslation}
      />

      <AudioPlayerBar
        activeTrack={activeTrack}
        activeTrackIndex={activeTrackIndex}
        audioProgress={audioProgress}
        canPlayNext={activeTrackIndex >= 0 && activeTrackIndex < (activeReader?.ayahs?.length || 0) - 1}
        formatAudioTime={formatAudioTime}
        onClose={resetPlayer}
        onPlayAdjacentAyah={playAdjacentAyah}
        onSeekAudio={seekAudio}
        onTogglePlayback={togglePlayerPlayback}
      />

      <SettingsPanel
        fontScript={fontScript}
        selectedArabicFontLabel={selectedArabicFontLabel()}
        settings={settings}
        settingsOpen={settingsOpen}
        settingsView={settingsView}
        setFontScript={setFontScript}
        setSettingsOpen={setSettingsOpen}
        setSettingsView={setSettingsView}
        showFontFaceView={showFontFaceView}
        updateSettings={updateSettings}
        visibleFonts={visibleFonts}
      />
    </main>
  );
}
