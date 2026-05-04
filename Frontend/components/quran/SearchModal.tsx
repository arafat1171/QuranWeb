import { BookOpen, ChevronDown, ChevronRight, ChevronUp, Search, SlidersHorizontal } from "lucide-react";
import type { RefObject } from "react";
import type {
  GlobalSearchMode,
  RecentNavigationItem,
  SearchEditionGroup,
  SearchFilterConfig,
  SearchMatchOption,
  SearchModeOption,
  SidebarMode,
  SurahSummary
} from "./types";

interface SearchModalProps {
  applySearchFilters: () => void;
  ayahSearchRef: RefObject<HTMLInputElement | null>;
  cancelSearchFilters: () => void;
  closeSearchModal: () => void;
  expandedEditionGroups: string[];
  filterEditionGroups: SearchEditionGroup[];
  formatSearchSurahName: (surah: SurahSummary) => string;
  onChoosePage: (pageNumber: number) => void;
  onChooseSurah: (surahNumber: number) => void;
  onRunRecentNavigation: (item: RecentNavigationItem) => void;
  openSearchFilters: () => void;
  recentNavigation: RecentNavigationItem[];
  recentNavigationText: (item: RecentNavigationItem) => string;
  recentNavigationTitle: (item: RecentNavigationItem) => string;
  runSearchSuggestion: (mode: GlobalSearchMode) => void;
  searchDraft: string;
  searchFilterDraft: SearchFilterConfig;
  searchFilterOpen: boolean;
  searchFilters: SearchFilterConfig;
  searchMatchOptions: SearchMatchOption[];
  searchModeOptions: SearchModeOption[];
  searchNavigationChips: SurahSummary[];
  searchOpen: boolean;
  searchScopeLabel: string;
  selectedFilterEdition: string;
  selectedFilterEditionLabel: string;
  selectSearchEdition: (identifier: string) => void;
  setExpandedJuz: (juzNumber: number) => void;
  setSearchDraft: (value: string) => void;
  setSearchOpen: (open: boolean) => void;
  setSidebarMode: (mode: SidebarMode) => void;
  setTranslatorQuery: (query: string) => void;
  toggleEditionGroup: (language: string) => void;
  translatorQuery: string;
  updateSearchFilterDraft: (filters: Partial<SearchFilterConfig>) => void;
}

export function SearchModal({
  applySearchFilters,
  ayahSearchRef,
  cancelSearchFilters,
  closeSearchModal,
  expandedEditionGroups,
  filterEditionGroups,
  formatSearchSurahName,
  onChoosePage,
  onChooseSurah,
  onRunRecentNavigation,
  openSearchFilters,
  recentNavigation,
  recentNavigationText,
  recentNavigationTitle,
  runSearchSuggestion,
  searchDraft,
  searchFilterDraft,
  searchFilterOpen,
  searchFilters,
  searchMatchOptions,
  searchModeOptions,
  searchNavigationChips,
  searchOpen,
  searchScopeLabel,
  selectedFilterEdition,
  selectedFilterEditionLabel,
  selectSearchEdition,
  setExpandedJuz,
  setSearchDraft,
  setSearchOpen,
  setSidebarMode,
  setTranslatorQuery,
  toggleEditionGroup,
  translatorQuery,
  updateSearchFilterDraft
}: SearchModalProps) {
  return (
    <>
      <div
        className={`searchModal ${searchOpen ? "searchModalOpen" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={searchFilterOpen ? "Search filters" : "Search"}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeSearchModal();
          }
        }}
      >
        <div className={`searchModalPanel ${searchFilterOpen ? "searchFilterPanel" : ""}`}>
          {searchFilterOpen ? (
            <>
              <div className="searchModalHeader searchFilterHeader">
                <label className="searchModalQuery">
                  <span className="searchModalIcon" aria-hidden="true">
                    <BookOpen size={18} />
                  </span>
                  <input
                    ref={ayahSearchRef}
                    type="search"
                    value={searchDraft}
                    onChange={(event) => setSearchDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        applySearchFilters();
                      }
                    }}
                    placeholder="Find wisdom in the Quran"
                  />
                </label>
                <button
                  className="searchIconButton searchIconButtonActive"
                  type="button"
                  onClick={cancelSearchFilters}
                  aria-label="Close search filters"
                >
                  <SlidersHorizontal size={18} />
                </button>
              </div>

              <div className="searchFilterBody">
                <aside className="searchFilterSide" aria-label="Search filter options">
                  <fieldset className="searchFilterGroup">
                    <legend>Search In</legend>
                    {searchModeOptions.map((option) => (
                      <label
                        className={`filterRadio ${searchFilterDraft.mode === option.value ? "filterRadioActive" : ""}`}
                        key={option.value}
                      >
                        <input
                          type="radio"
                          name="searchMode"
                          checked={searchFilterDraft.mode === option.value}
                          onChange={() => updateSearchFilterDraft({ mode: option.value })}
                        />
                        <span className="filterRadioMark" aria-hidden="true" />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </fieldset>

                  <fieldset className="searchFilterGroup">
                    <legend>Select Search Type</legend>
                    {searchMatchOptions.map((option) => (
                      <label
                        className={`filterRadio ${
                          searchFilterDraft.matchType === option.value ? "filterRadioActive" : ""
                        }`}
                        key={option.value}
                      >
                        <input
                          type="radio"
                          name="searchMatchType"
                          checked={searchFilterDraft.matchType === option.value}
                          onChange={() => updateSearchFilterDraft({ matchType: option.value })}
                        />
                        <span className="filterRadioMark" aria-hidden="true" />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </fieldset>
                </aside>

                <section className="searchFilterMain" aria-label="Search translator">
                  <div className="translatorSearchRow">
                    <label className="translatorSearchControl">
                      <Search size={18} aria-hidden="true" />
                      <input
                        type="search"
                        value={translatorQuery}
                        onChange={(event) => setTranslatorQuery(event.target.value)}
                        placeholder="Search Translator"
                        disabled={searchFilterDraft.mode === "arabic"}
                      />
                    </label>
                    <span className="translatorMetaIcon" title={selectedFilterEditionLabel}>
                      <BookOpen size={18} aria-hidden="true" />
                    </span>
                  </div>

                  {searchFilterDraft.mode === "arabic" ? (
                    <div className="translatorEmptyState">
                      <BookOpen size={22} />
                      <strong>Arabic Quran Text</strong>
                    </div>
                  ) : (
                    <div className="translatorGroupList">
                      {filterEditionGroups.map((group) => {
                        const expanded = expandedEditionGroups.includes(group.language);

                        return (
                          <div className="translatorGroup" key={group.language}>
                            <button
                              className="translatorGroupHeader"
                              type="button"
                              onClick={() => toggleEditionGroup(group.language)}
                              aria-expanded={expanded}
                            >
                              <span>{group.language}</span>
                              {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                            </button>

                            {expanded ? (
                              <div className="translatorOptionList">
                                {group.editions.map((edition) => (
                                  <label
                                    className={`translatorOption ${
                                      selectedFilterEdition === edition.identifier ? "translatorOptionActive" : ""
                                    }`}
                                    key={edition.identifier}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedFilterEdition === edition.identifier}
                                      onChange={() => selectSearchEdition(edition.identifier)}
                                    />
                                    <span className="translatorCheckbox" aria-hidden="true" />
                                    <span>{edition.label}</span>
                                  </label>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                      {filterEditionGroups.length === 0 ? (
                        <div className="translatorEmptyState">
                          <Search size={22} />
                          <strong>No translators found</strong>
                        </div>
                      ) : null}
                    </div>
                  )}

                  <div className="searchFilterFooter">
                    <button className="searchFilterFooterButton" type="button" onClick={cancelSearchFilters}>
                      Cancel
                    </button>
                    <button
                      className="searchFilterFooterButton searchFilterFooterButtonPrimary"
                      type="button"
                      onClick={applySearchFilters}
                    >
                      Done
                    </button>
                  </div>
                </section>
              </div>
            </>
          ) : (
            <>
              <div className="searchModalHeader">
                <label className="searchModalQuery">
                  <span className="searchModalIcon" aria-hidden="true">
                    <BookOpen size={18} />
                  </span>
                  <input
                    ref={ayahSearchRef}
                    type="search"
                    value={searchDraft}
                    onChange={(event) => setSearchDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        runSearchSuggestion(searchFilters.mode);
                      }
                    }}
                    placeholder="Find wisdom in the Quran"
                  />
                </label>
                <div className="searchModalControls">
                  <button className="searchFilterButton" type="button" onClick={openSearchFilters}>
                    {searchScopeLabel}
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                  <button
                    className="searchIconButton"
                    type="button"
                    onClick={openSearchFilters}
                    aria-label="Search filters"
                    aria-expanded={searchFilterOpen}
                  >
                    <SlidersHorizontal size={18} />
                  </button>
                </div>
              </div>

              <div className="searchModalSection">
                <p className="searchModalSectionTitle">Try to navigate</p>
                <div className="searchChipRow">
                  {searchDraft.trim() ? (
                    searchNavigationChips.map((surah) => (
                      <button className="searchChip" key={surah.number} type="button" onClick={() => onChooseSurah(surah.number)}>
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
                          onChooseSurah(1);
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
                          onChooseSurah(36);
                        }}
                      >
                        Surah Yasin
                      </button>
                      <button
                        className="searchChip"
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          onChoosePage(1);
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
                    {([
                      ["translation", "Search In Translation"],
                      ["tafsir", "Search In Tafsir"],
                      ["arabic", "Search In Arabic"]
                    ] satisfies Array<[GlobalSearchMode, string]>).map(([mode, label]) => (
                      <button
                        className={`searchSuggestionRow ${searchFilters.mode === mode ? "searchSuggestionRowActive" : ""}`}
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
                  <div className="searchSuggestionList">
                    {recentNavigation.map((item) => (
                      <button className="searchRecentRow" key={item.id} type="button" onClick={() => onRunRecentNavigation(item)}>
                        <ChevronRight size={18} aria-hidden="true" />
                        <span>
                          <strong>{recentNavigationTitle(item)}:</strong> {recentNavigationText(item)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <button
        className={`searchScrim ${searchOpen ? "searchScrimVisible" : ""}`}
        type="button"
        onClick={closeSearchModal}
        aria-label="Close search"
      />
    </>
  );
}
