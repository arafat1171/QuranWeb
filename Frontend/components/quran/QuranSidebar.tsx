import { BookOpen, ChevronRight, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import type {
  JuzItem,
  ReaderMode,
  ReaderStatus,
  SearchFilterConfig,
  SearchMatchOption,
  SearchModeOption,
  SidebarMode,
  SurahSummary
} from "./types";

interface QuranSidebarProps {
  applySidebarSearchFilters: (filters: Partial<SearchFilterConfig>) => void;
  drawerOpen: boolean;
  expandedJuz: number;
  filteredJuzs: JuzItem[];
  filteredPages: number[];
  filteredSurahs: SurahSummary[];
  formatPageNumber: (number: number) => string;
  inGlobalSearchView: boolean;
  onChoosePage: (pageNumber: number) => void;
  onChooseSurah: (surahNumber: number) => void;
  onOpenSearchFilters: () => void;
  readerMode: ReaderMode;
  searchFilters: SearchFilterConfig;
  searchMatchOptions: SearchMatchOption[];
  searchModeOptions: SearchModeOption[];
  selectedNumber: number;
  selectedPageNumber: number | null;
  setDrawerOpen: (open: boolean) => void;
  setExpandedJuz: (juzNumber: number) => void;
  setSidebarMode: (mode: SidebarMode) => void;
  sidebarEditionSelectionLabel: string;
  sidebarMode: SidebarMode;
  sidebarSearchFilterDescription: string;
  sidebarSearchPlaceholder: string;
  sidebarSearchValue: string;
  surahByNumber: Map<number, SurahSummary>;
  surahStatus: ReaderStatus;
  updateSidebarSearch: (value: string) => void;
}

export function QuranSidebar({
  applySidebarSearchFilters,
  drawerOpen,
  expandedJuz,
  filteredJuzs,
  filteredPages,
  filteredSurahs,
  formatPageNumber,
  inGlobalSearchView,
  onChoosePage,
  onChooseSurah,
  onOpenSearchFilters,
  readerMode,
  searchFilters,
  searchMatchOptions,
  searchModeOptions,
  selectedNumber,
  selectedPageNumber,
  setDrawerOpen,
  setExpandedJuz,
  setSidebarMode,
  sidebarEditionSelectionLabel,
  sidebarMode,
  sidebarSearchFilterDescription,
  sidebarSearchPlaceholder,
  sidebarSearchValue,
  surahByNumber,
  surahStatus,
  updateSidebarSearch
}: QuranSidebarProps) {
  return (
    <aside
      className={`surahSidebar ${drawerOpen ? "surahSidebarOpen" : ""}`}
      aria-label={inGlobalSearchView ? "Search filters" : "Surah navigation"}
    >
      <div className="sidebarBrand">
        <div>
          <h1>Quran Mazid</h1>
          <p>Read, Study, and Learn The Quran</p>
        </div>
        <button className="iconButton mobileOnly" type="button" onClick={() => setDrawerOpen(false)} aria-label="Close surahs">
          <X size={18} />
        </button>
      </div>

      {inGlobalSearchView ? (
        <div className="searchSidebarPanel">
          <div className="searchSidebarTitle">
            <SlidersHorizontal size={18} aria-hidden="true" />
            <h2>Filter Search</h2>
          </div>

          <fieldset className="searchSidebarGroup">
            <legend>Search In</legend>
            {searchModeOptions.map((option) => (
              <label
                className={`filterRadio searchSidebarRadio ${searchFilters.mode === option.value ? "filterRadioActive" : ""}`}
                key={option.value}
              >
                <input
                  type="radio"
                  name="sidebarSearchMode"
                  checked={searchFilters.mode === option.value}
                  onChange={() => applySidebarSearchFilters({ mode: option.value })}
                />
                <span className="filterRadioMark" aria-hidden="true" />
                <span>{option.label}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className="searchSidebarGroup">
            <legend>Select Search Type</legend>
            <div className="searchSidebarMatchGrid">
              {searchMatchOptions.map((option) => (
                <label
                  className={`filterRadio searchSidebarRadio ${
                    searchFilters.matchType === option.value ? "filterRadioActive" : ""
                  }`}
                  key={option.value}
                >
                  <input
                    type="radio"
                    name="sidebarSearchMatchType"
                    checked={searchFilters.matchType === option.value}
                    onChange={() => applySidebarSearchFilters({ matchType: option.value })}
                  />
                  <span className="filterRadioMark" aria-hidden="true" />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="searchSidebarHint">
            <BookOpen size={18} aria-hidden="true" />
            <p>{sidebarSearchFilterDescription}</p>
          </div>

          <div className="searchSidebarGroup">
            <h3>{searchFilters.mode === "tafsir" ? "Select Tafsir" : "Select Translation"}</h3>
            <button className="searchSidebarSelect" type="button" onClick={onOpenSearchFilters}>
              <span>{sidebarEditionSelectionLabel}</span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <>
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
                  className={`surahCard ${readerMode === "surah" && selectedNumber === surah.number ? "surahCardActive" : ""}`}
                  key={surah.number}
                  type="button"
                  onClick={() => onChooseSurah(surah.number)}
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
                            onClick={() => onChooseSurah(surah.number)}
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
                  className={`pageCard ${readerMode === "page" && selectedPageNumber === page ? "pageCardActive" : ""}`}
                  key={page}
                  type="button"
                  onClick={() => onChoosePage(page)}
                >
                  <span className="pageBadge">
                    <span>{formatPageNumber(page)}</span>
                  </span>
                  <strong>Page {formatPageNumber(page)}</strong>
                </button>
              ))
            ) : null}
          </div>
        </>
      )}
    </aside>
  );
}
