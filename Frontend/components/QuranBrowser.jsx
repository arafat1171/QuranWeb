"use client";

import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Check,
  Grid2X2,
  HeartHandshake,
  Home,
  LayoutGrid,
  Loader2,
  Menu,
  Monitor,
  Moon,
  MoreHorizontal,
  Palette,
  Pause,
  Play,
  Search,
  Settings,
  Send,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sun,
  X
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const settingsKey = "quran-web-font-settings";
const defaultSettings = {
  arabicFont: "kfgq",
  arabicFontSize: 34,
  translationFontSize: 16,
  themeMode: "light"
};

const uthmaniFonts = [
  { value: "kfgq", label: "KFGQ" },
  { value: "hafs", label: "KFGQ V2" },
  { value: "system", label: "Al Mushaf" },
  { value: "me-quran", label: "Me Quran" },
  { value: "pdms-saleem", label: "PDMS Saleem Quran" },
  { value: "pdms-islamic", label: "PDMS Islamic" },
  { value: "al-qalam", label: "Al Qalam Quran Majeed" },
  { value: "amiri", label: "Amiri Quran" }
];

const indopakFonts = [
  { value: "noor-e-huda", label: "Noor E Huda" },
  { value: "noor-e-hedayet", label: "Noor E Hedayet" },
  { value: "noor-e-hira", label: "Noor E Hira" }
];

const arabicFonts = [...uthmaniFonts, ...indopakFonts];

const themeModes = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "sepia", label: "Sepia", Icon: Palette },
  { value: "system", label: "System", Icon: Monitor }
];

const juzList = [
  { number: 1, summary: "Al Fatihah & More", surahNumbers: [1, 2] },
  { number: 2, summary: "Al Baqarah & More", surahNumbers: [2] },
  { number: 3, summary: "Al Baqarah & More", surahNumbers: [2, 3] },
  { number: 4, summary: "Ali 'Imran & More", surahNumbers: [3, 4] },
  { number: 5, summary: "An Nisa & More", surahNumbers: [4] },
  { number: 6, summary: "An Nisa & More", surahNumbers: [4, 5] },
  { number: 7, summary: "Al Ma'idah & More", surahNumbers: [5, 6] },
  { number: 8, summary: "Al An'am & More", surahNumbers: [6, 7] },
  { number: 9, summary: "Al A'raf & More", surahNumbers: [7, 8] },
  { number: 10, summary: "Al Anfal & More", surahNumbers: [8, 9] },
  { number: 11, summary: "At Tawbah & More", surahNumbers: [9, 10, 11] },
  { number: 12, summary: "Hud & More", surahNumbers: [11, 12] },
  { number: 13, summary: "Yusuf & More", surahNumbers: [12, 13, 14] },
  { number: 14, summary: "Al Hijr & More", surahNumbers: [15, 16] },
  { number: 15, summary: "Al Isra & More", surahNumbers: [17, 18] },
  { number: 16, summary: "Al Kahf & More", surahNumbers: [18, 19, 20] },
  { number: 17, summary: "Al Anbiya & More", surahNumbers: [21, 22] },
  { number: 18, summary: "Al Mu'minun & More", surahNumbers: [23, 24, 25] },
  { number: 19, summary: "Al Furqan & More", surahNumbers: [25, 26, 27] },
  { number: 20, summary: "An Naml & More", surahNumbers: [27, 28, 29] },
  { number: 21, summary: "Al Ankabut & More", surahNumbers: [29, 30, 31, 32, 33] },
  { number: 22, summary: "Al Ahzab & More", surahNumbers: [33, 34, 35, 36] },
  { number: 23, summary: "Ya-Sin & More", surahNumbers: [36, 37, 38, 39] },
  { number: 24, summary: "Az Zumar & More", surahNumbers: [39, 40, 41] },
  { number: 25, summary: "Fussilat & More", surahNumbers: [41, 42, 43, 44, 45] },
  { number: 26, summary: "Al Ahqaf & More", surahNumbers: [46, 47, 48, 49, 50, 51] },
  { number: 27, summary: "Adh Dhariyat & More", surahNumbers: [51, 52, 53, 54, 55, 56, 57] },
  { number: 28, summary: "Al Mujadila & More", surahNumbers: [58, 59, 60, 61, 62, 63, 64, 65, 66] },
  { number: 29, summary: "Al Mulk & More", surahNumbers: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77] },
  {
    number: 30,
    summary: "An Naba & More",
    surahNumbers: Array.from({ length: 37 }, (_, index) => index + 78)
  }
];

const pageList = Array.from({ length: 604 }, (_, index) => index + 1);

async function fetchJson(path) {
  const response = await fetch(`${apiUrl}${path}`);

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return response.json();
}

function readSettings() {
  if (typeof window === "undefined") {
    return defaultSettings;
  }

  try {
    const storedSettings = JSON.parse(window.localStorage.getItem(settingsKey));
    return {
      ...defaultSettings,
      ...storedSettings
    };
  } catch {
    return defaultSettings;
  }
}

function formatSurahNumber(number) {
  return String(number).padStart(3, "0");
}

function formatPageNumber(number) {
  return number < 100 ? String(number).padStart(2, "0") : String(number);
}

function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "00:00";
  }

  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function formatSearchSurahName(surah) {
  return surah.number === 80 ? "Abasa" : surah.name.replace(/^'/, "");
}

export default function QuranBrowser({ initialSurahNumber = 1 }) {
  const router = useRouter();
  const audioRef = useRef(null);
  const ayahRefs = useRef(new Map());
  const ayahSearchRef = useRef(null);
  const themeMenuRef = useRef(null);
  const [surahs, setSurahs] = useState([]);
  const [selectedNumber, setSelectedNumber] = useState(initialSurahNumber);
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [selectedPageNumber, setSelectedPageNumber] = useState(null);
  const [selectedPage, setSelectedPage] = useState(null);
  const [readerMode, setReaderMode] = useState("surah");
  const [sidebarMode, setSidebarMode] = useState("surah");
  const [surahQuery, setSurahQuery] = useState("");
  const [juzQuery, setJuzQuery] = useState("");
  const [pageQuery, setPageQuery] = useState("");
  const [expandedJuz, setExpandedJuz] = useState(1);
  const [ayahQuery, setAyahQuery] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [ayahSearchMode, setAyahSearchMode] = useState("all");
  const [readerStatus, setReaderStatus] = useState("loading");
  const [surahStatus, setSurahStatus] = useState("loading");
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [settingsView, setSettingsView] = useState("main");
  const [fontScript, setFontScript] = useState("uthmani");
  const [searchOpen, setSearchOpen] = useState(false);
  const [playingAyah, setPlayingAyah] = useState(null);
  const [activeTrack, setActiveTrack] = useState(null);
  const [audioProgress, setAudioProgress] = useState({
    currentTime: 0,
    duration: 0,
    paused: true
  });
  const [settings, setSettings] = useState(readSettings);
  const [systemTheme, setSystemTheme] = useState("light");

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

  const filteredAyahs = useMemo(() => {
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
  }, [ayahQuery, ayahSearchMode, currentReader]);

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
    const fallbackSurahs = fallbackSurahNumbers.map((number) => surahByNumber.get(number)).filter(Boolean);
    const uniqueSurahs = new Map([...matchedSurahs, ...fallbackSurahs].map((surah) => [surah.number, surah]));

    return Array.from(uniqueSurahs.values()).slice(0, 3);
  }, [searchDraft, surahByNumber, surahs]);

  const activeTrackIndex = useMemo(() => {
    if (!activeTrack || !currentReader?.ayahs) {
      return -1;
    }

    return currentReader.ayahs.findIndex((ayah) => ayah.number === activeTrack.number);
  }, [activeTrack, currentReader]);

  useEffect(() => {
    let ignore = false;

    async function loadSurahs() {
      try {
        const payload = await fetchJson("/api/surahs");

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
        setError(requestError.message);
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

    function handlePointerDown(event) {
      if (!themeMenuRef.current || themeMenuRef.current.contains(event.target)) {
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
        const payload = await fetchJson(`/api/surahs/${selectedNumber}`);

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
        setError(requestError.message);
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

  function persistSettings(nextSettings) {
    setSettings(nextSettings);
    window.localStorage.setItem(settingsKey, JSON.stringify(nextSettings));
  }

  function updateSettings(partialSettings) {
    persistSettings({
      ...settings,
      ...partialSettings
    });
  }

  function selectedArabicFontLabel() {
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

  function trackTitleForAyah(ayah) {
    const ayahSurahNumber = ayah.surahNumber || selectedSurah?.number || selectedNumber;
    const surahName =
      ayah.surahName || surahByNumber.get(ayahSurahNumber)?.name || selectedSurah?.name || `Surah ${ayahSurahNumber}`;

    return `${surahName.replaceAll("-", " ")} : ${ayah.numberInSurah}`;
  }

  function updateAudioProgress(audio, pausedOverride) {
    setAudioProgress({
      currentTime: audio.currentTime || 0,
      duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      paused: typeof pausedOverride === "boolean" ? pausedOverride : audio.paused
    });
  }

  function chooseSurah(number) {
    if (readerMode === "surah" && number === selectedNumber) {
      setDrawerOpen(false);
      return;
    }

    resetPlayer();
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

  async function choosePage(pageNumber) {
    if (readerMode === "page" && pageNumber === selectedPageNumber) {
      setDrawerOpen(false);
      return;
    }

    resetPlayer();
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
      const payload = await fetchJson(`/api/pages/${pageNumber}`);
      setSelectedPage(payload.data);
      setReaderStatus("ready");
    } catch (requestError) {
      setReaderStatus("error");
      setError(requestError.message);
    }
  }

  function playAyah(ayah) {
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

        const ayahs = currentReader?.ayahs || [];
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

  function toggleAudio(ayah) {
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

  function playAdjacentAyah(offset) {
    const nextAyah = currentReader?.ayahs?.[activeTrackIndex + offset];

    if (nextAyah) {
      playAyah(nextAyah);
    }
  }

  function seekAudio(value) {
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
  };
  const resolvedThemeMode = settings.themeMode === "system" ? systemTheme : settings.themeMode;
  const activeTheme = themeModes.find((mode) => mode.value === settings.themeMode) || themeModes[0];
  const ActiveThemeIcon = activeTheme.Icon || Sun;
  const activeThemeLabel = activeTheme.label || "Light";
  const visibleFonts = fontScript === "indopak" ? indopakFonts : uthmaniFonts;
  const sidebarSearchValue = sidebarMode === "page" ? pageQuery : sidebarMode === "juz" ? juzQuery : surahQuery;
  const sidebarSearchPlaceholder =
    sidebarMode === "juz" ? "Search Juz" : sidebarMode === "page" ? "Search Page" : "Search Surah";
  const currentReaderType = readerMode === "page" ? "Page" : "Surah";
  const currentPageLabel = formatPageNumber(selectedPage?.page || selectedPageNumber || 1);

  function updateSidebarSearch(value) {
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

  function runSearchSuggestion(mode) {
    const query = searchDraft.trim();

    if (!query) {
      return;
    }

    setAyahQuery(query);
    setAyahSearchMode(mode);
    setSearchOpen(false);
  }

  function chooseSearchSurah(event) {
    const surahNumber = Number(event.currentTarget.dataset.surahNumber);

    if (!Number.isInteger(surahNumber)) {
      return;
    }

    setSearchOpen(false);
    chooseSurah(surahNumber);
  }

  return (
    <main className="quranApp" data-arabic-font={settings.arabicFont} data-theme={resolvedThemeMode} style={appStyle}>
      <header className="appHeader">
        <div className="headerBrandRow">
          <button className="headerIconButton headerMenuButton" type="button" onClick={() => setDrawerOpen(true)} aria-label="Open surahs">
            <Menu size={20} />
          </button>
          <div className="headerBrand">
            <h1>Quran Mazid</h1>
            <p>Read, Study, and Learn The Quran</p>
          </div>
        </div>

        <div className="headerActions">
          <button
            className="headerIconButton headerSearchButton"
            type="button"
            onClick={toggleSearch}
            aria-label="Search ayahs"
          >
            <Search size={20} />
          </button>

          <div className="themeMenu" ref={themeMenuRef}>
            <button
              className={`themeMenuButton ${themeMenuOpen ? "themeMenuButtonActive" : ""}`}
              type="button"
              onClick={() => setThemeMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={themeMenuOpen}
              aria-label="Theme mode"
              title={`Theme: ${activeThemeLabel}`}
            >
              <ActiveThemeIcon size={18} />
            </button>
            <div
              className={`themeMenuList ${themeMenuOpen ? "themeMenuListOpen" : ""}`}
              role="menu"
              aria-label="Theme mode"
            >
              {themeModes.map(({ value, label, Icon }) => (
                <button
                  className={`themeMenuItem ${settings.themeMode === value ? "themeMenuItemActive" : ""}`}
                  key={value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={settings.themeMode === value}
                  onClick={() => {
                    updateSettings({ themeMode: value });
                    setThemeMenuOpen(false);
                  }}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            className="headerIconButton headerSettingsButton"
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Font settings"
          >
            <SlidersHorizontal size={20} />
          </button>

          <button className="supportButton headerSupport" type="button">
            <span>Support Us</span>
            <HeartHandshake size={17} />
          </button>
        </div>
      </header>

      <div
        className={`searchModal ${searchOpen ? "searchModalOpen" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        <div className="searchModalPanel">
          <div className="searchModalHeader">
            <label className="searchModalQuery">
              <span className="searchModalIcon" aria-hidden="true">
                <BookOpen size={18} />
              </span>
              <input
                ref={ayahSearchRef}
                type="search"
                value={searchDraft}
                onChange={(event) => {
                  setSearchDraft(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    runSearchSuggestion("translation");
                  }
                }}
                placeholder="Find wisdom in the Quran"
              />
            </label>
            <div className="searchModalControls">
              <button className="searchFilterButton" type="button">
                Quran
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <button className="searchIconButton" type="button" aria-label="Search filters">
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>

          <div className="searchModalSection">
            <p className="searchModalSectionTitle">Try to navigate</p>
            <div className="searchChipRow">
              {searchDraft.trim() ? (
                searchNavigationChips.map((surah) => (
                  <button
                    className="searchChip"
                    key={surah.number}
                    type="button"
                    data-surah-number={surah.number}
                    onClick={chooseSearchSurah}
                  >
                    {formatSearchSurahName(surah)}
                  </button>
                ))
              ) : (
                <>
                  <button
                    className="searchChip"
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      chooseSurah(1);
                    }}
                  >
                    Al-Fatiha
                  </button>
                  <button
                    className="searchChip"
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSidebarMode("juz");
                      setExpandedJuz(30);
                    }}
                  >
                    Juz 30
                  </button>
                  <button
                    className="searchChip"
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      chooseSurah(36);
                    }}
                  >
                    Surah Yasin
                  </button>
                  <button
                    className="searchChip"
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      choosePage(1);
                    }}
                  >
                    Page 1
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="searchModalSection">
            <p className="searchModalSectionTitle">{searchDraft.trim() ? "Search Suggestions" : "Recent Navigation"}</p>
            {searchDraft.trim() ? (
              <div className="searchSuggestionList">
                {[
                  ["translation", "Search In Translation"],
                  ["tafsir", "Search In Tafsir"],
                  ["arabic", "Search In Arabic"]
                ].map(([mode, label], index) => (
                  <button
                    className={`searchSuggestionRow ${index === 0 ? "searchSuggestionRowActive" : ""}`}
                    key={mode}
                    type="button"
                    onClick={() => runSearchSuggestion(mode)}
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                    <span>
                      <strong>{label}</strong> {searchDraft.trim()}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <button className="searchRecentRow" type="button">
                <ChevronRight size={18} aria-hidden="true" />
                <span>
                  <strong>Search In Translation:</strong> alas
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <button
        className={`searchScrim ${searchOpen ? "searchScrimVisible" : ""}`}
        type="button"
        onClick={() => setSearchOpen(false)}
        aria-label="Close search"
      />

      <aside className="iconRail" aria-label="Primary navigation">
        <div className="brandIcon" aria-hidden="true">
          <BookOpen size={24} />
        </div>
        <nav className="railNav">
          <button className="railButton" type="button" aria-label="Home">
            <Home size={22} />
          </button>
          <button className="railButton railButtonActive" type="button" aria-label="Surahs">
            <Grid2X2 size={22} />
          </button>
          <button className="railButton" type="button" aria-label="Send">
            <Send size={22} />
          </button>
          <button className="railButton" type="button" aria-label="Bookmarks">
            <Bookmark size={22} />
          </button>
          <button className="railButton" type="button" aria-label="Collections">
            <LayoutGrid size={22} />
          </button>
        </nav>
        <button className="railButton railSettings" type="button" onClick={() => setSettingsOpen(true)} aria-label="Settings">
          <Settings size={22} />
        </button>
      </aside>

      <aside className={`surahSidebar ${drawerOpen ? "surahSidebarOpen" : ""}`} aria-label="Surah navigation">
        <div className="sidebarBrand">
          <div>
            <h1>Quran Mazid</h1>
            <p>Read, Study, and Learn The Quran</p>
          </div>
          <button className="iconButton mobileOnly" type="button" onClick={() => setDrawerOpen(false)} aria-label="Close surahs">
            <X size={18} />
          </button>
        </div>

        <div className="segmentedTabs" aria-label="Reader index mode">
          <button className={sidebarMode === "surah" ? "tabActive" : ""} type="button" onClick={() => setSidebarMode("surah")}>
            Surah
          </button>
          <button className={sidebarMode === "juz" ? "tabActive" : ""} type="button" onClick={() => setSidebarMode("juz")}>
            Juz
          </button>
          <button className={sidebarMode === "page" ? "tabActive" : ""} type="button" onClick={() => setSidebarMode("page")}>
            Page
          </button>
        </div>

        <label className="searchControl">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={sidebarSearchValue}
            onChange={(event) => updateSidebarSearch(event.target.value)}
            placeholder={sidebarSearchPlaceholder}
          />
        </label>

        <div className="surahList">
          {surahStatus === "loading" ? (
            <div className="panelLoading">
              <Loader2 className="spin" size={18} />
              <span>Loading</span>
            </div>
          ) : sidebarMode === "surah" ? (
            filteredSurahs.map((surah) => (
              <button
                className={`surahCard ${
                  readerMode === "surah" && selectedNumber === surah.number ? "surahCardActive" : ""
                }`}
                key={surah.number}
                type="button"
                onClick={() => chooseSurah(surah.number)}
              >
                <span className="surahBadge">
                  <span>{surah.number}</span>
                </span>
                <span className="surahCardText">
                  <strong>{surah.name}</strong>
                  <small>{surah.englishNameTranslation}</small>
                </span>
                <span className="surahArabic">{surah.arabicName}</span>
              </button>
            ))
          ) : sidebarMode === "juz" ? (
            filteredJuzs.map((juz) => (
              <article className="juzCard" key={juz.number}>
                <button className="juzHeader" type="button" onClick={() => setExpandedJuz(juz.number)}>
                  <span>
                    <strong>Juz {juz.number}</strong>
                    <small>{juz.summary}</small>
                  </span>
                  <span className="juzCount">
                    <strong>{juz.surahNumbers.length}</strong>
                    <small>Surah</small>
                  </span>
                </button>

                {expandedJuz === juz.number ? (
                  <div className="juzSurahList">
                    {juz.surahNumbers.map((surahNumber) => {
                      const surah = surahByNumber.get(surahNumber);

                      if (!surah) {
                        return null;
                      }

                      return (
                        <button
                          className={`juzSurahItem ${
                            readerMode === "surah" && selectedNumber === surah.number ? "juzSurahItemActive" : ""
                          }`}
                          key={`${juz.number}-${surah.number}`}
                          type="button"
                          onClick={() => chooseSurah(surah.number)}
                        >
                          <span className="surahBadge">
                            <span>{surah.number}</span>
                          </span>
                          <span className="surahCardText">
                            <strong>{surah.name}</strong>
                            <small>{surah.englishNameTranslation}</small>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </article>
            ))
          ) : sidebarMode === "page" ? (
            filteredPages.map((page) => (
              <button
                className={`pageCard ${
                  readerMode === "page" && selectedPageNumber === page ? "pageCardActive" : ""
                }`}
                key={page}
                type="button"
                onClick={() => choosePage(page)}
              >
                <span className="pageBadge">
                  <span>{formatPageNumber(page)}</span>
                </span>
                <strong>Page {formatPageNumber(page)}</strong>
              </button>
            ))
          ) : null}
        </div>
      </aside>

      <button
        className={`drawerScrim ${drawerOpen ? "drawerScrimVisible" : ""}`}
        type="button"
        onClick={() => setDrawerOpen(false)}
        aria-label="Close surah drawer"
      />

      <section className="readerShell">
        {readerStatus === "error" ? (
          <div className="readerEmpty">
            <BookOpen size={34} />
            <h2>Unable to load {currentReaderType}</h2>
            <p>{error}</p>
          </div>
        ) : !currentReader ? (
          <div className="readerEmpty">
            <Loader2 className="spin" size={34} />
            <h2>Loading {currentReaderType}</h2>
          </div>
        ) : (
          <>
            <section className="surahHeader">
              <div className="makkahImage" aria-hidden="true" />
              <div className="surahTitle">
                <h2>{readerMode === "page" ? `Page ${currentPageLabel}` : `Surah ${selectedSurah.name}`}</h2>
                <p>
                  {readerMode === "page"
                    ? `${currentReader.ayahs.length} ayahs on this page`
                    : `Ayah-${selectedSurah.numberOfAyahs}, ${selectedSurah.revelationPlace}`}
                </p>
              </div>
              <div className="surahCount">
                <strong>{readerMode === "page" ? currentPageLabel : formatSurahNumber(selectedSurah.number)}</strong>
                <span>{readerMode === "page" ? "Page" : selectedSurah.arabicName}</span>
              </div>
            </section>

            <section className="ayahList" aria-label="Ayahs">
              {filteredAyahs.length === 0 ? (
                <div className="readerEmpty readerEmptyCompact">
                  <Search size={28} />
                  <h2>No ayahs found</h2>
                </div>
              ) : (
                filteredAyahs.map((ayah) => {
                  const ayahSurahNumber = ayah.surahNumber || selectedSurah?.number || selectedNumber;

                  return (
                    <article
                      className={`ayahCard ${activeTrack?.number === ayah.number ? "ayahCardPlaying" : ""}`}
                      key={ayah.number}
                      ref={(node) => {
                        if (node) {
                          ayahRefs.current.set(ayah.number, node);
                        } else {
                          ayahRefs.current.delete(ayah.number);
                        }
                      }}
                    >
                      <div className="ayahActions">
                        <strong>
                          {ayahSurahNumber}:{ayah.numberInSurah}
                        </strong>
                        <button
                          className="ayahActionButton"
                          type="button"
                          onClick={() => toggleAudio(ayah)}
                          aria-label={`Play ayah ${ayahSurahNumber}:${ayah.numberInSurah}`}
                        >
                          {playingAyah === ayah.number ? <Pause size={18} /> : <Play size={18} />}
                        </button>
                        <button className="ayahActionButton" type="button" aria-label="Bookmark ayah">
                          <Bookmark size={18} />
                        </button>
                      </div>

                      <div className="ayahContent">
                        <p className="arabicText" dir="rtl" lang="ar">
                          {ayah.arabicText}
                        </p>
                        <div className="translationBlock">
                          <span>{currentReader.translator || "Saheeh International"}</span>
                          <p>{ayah.translation}</p>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          </>
        )}
      </section>

      {activeTrack ? (
        <section className="audioPlayerBar" aria-label="Audio player">
          <input
            className="audioPlayerSeek"
            type="range"
            min="0"
            max={audioProgress.duration || 0}
            step="0.1"
            value={audioProgress.duration ? Math.min(audioProgress.currentTime, audioProgress.duration) : 0}
            onChange={(event) => seekAudio(event.target.value)}
            aria-label="Seek recitation"
          />
          <div className="audioPlayerContent">
            <strong className="audioTrackTitle">{activeTrack.label}</strong>
            <div className="audioControls">
              <span className="audioTime">{formatAudioTime(audioProgress.currentTime)}</span>
              <button className="audioControlButton" type="button" aria-label="More audio options">
                <MoreHorizontal size={19} />
              </button>
              <button
                className="audioControlButton"
                type="button"
                onClick={() => playAdjacentAyah(-1)}
                disabled={activeTrackIndex <= 0}
                aria-label="Previous ayah"
              >
                <SkipBack size={21} />
              </button>
              <button
                className="audioControlButton audioControlMain"
                type="button"
                onClick={togglePlayerPlayback}
                aria-label={audioProgress.paused ? "Play recitation" : "Pause recitation"}
              >
                {audioProgress.paused ? <Play size={20} /> : <Pause size={20} />}
              </button>
              <button
                className="audioControlButton"
                type="button"
                onClick={() => playAdjacentAyah(1)}
                disabled={activeTrackIndex < 0 || activeTrackIndex >= (currentReader?.ayahs?.length || 0) - 1}
                aria-label="Next ayah"
              >
                <SkipForward size={21} />
              </button>
              <button className="audioControlButton" type="button" onClick={resetPlayer} aria-label="Close audio player">
                <X size={20} />
              </button>
              <span className="audioTime">{formatAudioTime(audioProgress.duration)}</span>
            </div>
            <span className="audioPlayerSpacer" aria-hidden="true" />
          </div>
        </section>
      ) : null}

      <aside className={`settingsPanel ${settingsOpen ? "settingsPanelOpen" : ""}`} aria-label="Font settings">
        {settingsView === "fontFace" ? (
          <div className="fontFaceView">
            <div className="fontFaceHeader">
              <button className="fontFaceBack" type="button" onClick={() => setSettingsView("main")} aria-label="Back to settings">
                <ChevronLeft size={21} />
              </button>
              <h2>Select Font Face</h2>
            </div>

            <div className="fontFaceTabs" aria-label="Font script">
              <button
                className={fontScript === "uthmani" ? "fontFaceTabActive" : ""}
                type="button"
                onClick={() => setFontScript("uthmani")}
              >
                Uthmani
              </button>
              <button
                className={fontScript === "indopak" ? "fontFaceTabActive" : ""}
                type="button"
                onClick={() => setFontScript("indopak")}
              >
                Indopak
              </button>
            </div>

            <div className="fontOptionList">
              {visibleFonts.map((font) => (
                <button
                  className={`fontOption ${settings.arabicFont === font.value ? "fontOptionActive" : ""}`}
                  key={font.value}
                  type="button"
                  onClick={() => updateSettings({ arabicFont: font.value })}
                >
                  <span>{font.label}</span>
                  {settings.arabicFont === font.value ? <Check size={17} /> : null}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="settingsHeader">
              <button
                className="iconButton settingsCloseButton"
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="settingsTabs" aria-label="Settings mode">
                <button className="settingsTabActive" type="button">
                  Translation
                </button>
                <button type="button">Reading</button>
              </div>
            </div>

            <div className="settingsContent">
              <button className="settingsSectionHeader" type="button">
                <BookOpen size={19} />
                <span>Reading Settings</span>
                <ChevronDown size={18} />
              </button>

              <div className="settingsSectionHeader settingsSectionHeaderActive">
                <span className="settingsSectionIcon">T</span>
                <span>Font Settings</span>
                <ChevronUp size={18} />
              </div>

              <div className="settingsControl">
                <div className="settingsControlLabel">
                  <label htmlFor="arabicFontSize">Arabic Font Size</label>
                  <span>{settings.arabicFontSize}</span>
                </div>
                <input
                  id="arabicFontSize"
                  className="arabicSizeRange"
                  type="range"
                  min="24"
                  max="100"
                  step="1"
                  value={settings.arabicFontSize}
                  onChange={(event) => updateSettings({ arabicFontSize: Number(event.target.value) })}
                />
              </div>

              <div className="settingsControl">
                <div className="settingsControlLabel">
                  <label htmlFor="translationFontSize">Translation Font Size</label>
                  <span>{settings.translationFontSize}</span>
                </div>
                <input
                  id="translationFontSize"
                  className="translationSizeRange"
                  type="range"
                  min="13"
                  max="24"
                  step="1"
                  value={settings.translationFontSize}
                  onChange={(event) => updateSettings({ translationFontSize: Number(event.target.value) })}
                />
              </div>

              <div className="settingsControl">
                <span className="settingsControlTitle">Arabic Font Face</span>
                <button className="fontSelectRow" type="button" onClick={showFontFaceView}>
                  <span>{selectedArabicFontLabel()}</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="supportCard">
                <h3>Help spread the knowledge of Islam</h3>
                <p>
                  Your regular support helps us reach our religious brothers and sisters with the message of Islam.
                  Join our mission and be part of the big change.
                </p>
                <button className="supportButton supportCardButton" type="button">
                  Support Us
                </button>
              </div>
            </div>
          </>
        )}
      </aside>

      <button
        className={`settingsScrim ${settingsOpen ? "settingsScrimVisible" : ""}`}
        type="button"
        onClick={() => setSettingsOpen(false)}
        aria-label="Close settings panel"
      />
    </main>
  );
}
