"use client";

import { BookOpen, Loader2, Search } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { AyahActionMenu } from "./AyahActionMenu";
import { readBookmarkedAyahs, writeBookmarkedAyahs } from "./storage";
import type { Ayah, ReaderData, ReaderMode, ReaderStatus, SurahSummary } from "./types";

interface ReaderPaneProps {
  activeReader: ReaderData | null;
  activeReaderStatus: ReaderStatus;
  activeSearchQuery: string;
  activeTrackNumber?: number;
  currentPageLabel: string;
  currentReaderType: string;
  error: string;
  filteredAyahs: Ayah[];
  formatSurahNumber: (number: number) => string;
  globalSearchActive: boolean;
  globalSearchCount?: number;
  globalSearchScopeLabel: string;
  globalSearchSummary: string;
  highlightSearchTerm: (text: string, query: string) => ReactNode;
  onSetAyahRef: (ayahNumber: number, node: HTMLElement | null) => void;
  onToggleAudio: (ayah: Ayah) => void;
  playingAyah: number | null;
  readerMode: ReaderMode;
  selectedNumber: number;
  selectedSurah: SurahSummary | null;
  shouldHighlightArabic: boolean;
  shouldHighlightTranslation: boolean;
}

export function ReaderPane({
  activeReader,
  activeReaderStatus,
  activeSearchQuery,
  activeTrackNumber,
  currentPageLabel,
  currentReaderType,
  error,
  filteredAyahs,
  formatSurahNumber,
  globalSearchActive,
  globalSearchCount,
  globalSearchScopeLabel,
  globalSearchSummary,
  highlightSearchTerm,
  onSetAyahRef,
  onToggleAudio,
  playingAyah,
  readerMode,
  selectedNumber,
  selectedSurah,
  shouldHighlightArabic,
  shouldHighlightTranslation
}: ReaderPaneProps) {
  const [bookmarkedAyahs, setBookmarkedAyahs] = useState<string[]>(readBookmarkedAyahs);
  const [expandedAyahId, setExpandedAyahId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState("");
  const bookmarkedAyahSet = useMemo(() => new Set(bookmarkedAyahs), [bookmarkedAyahs]);

  useEffect(() => {
    if (!actionNotice) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setActionNotice(""), 1800);
    return () => window.clearTimeout(timeout);
  }, [actionNotice]);

  function ayahReferenceId(surahNumber: number, ayahNumber: number): string {
    return `${surahNumber}:${ayahNumber}`;
  }

  function ayahDomId(surahNumber: number, ayahNumber: number): string {
    return `ayah-${surahNumber}-${ayahNumber}`;
  }

  function ayahUrl(surahNumber: number, ayahNumber: number): string {
    const path = `/${surahNumber}#${ayahDomId(surahNumber, ayahNumber)}`;

    if (typeof window === "undefined") {
      return path;
    }

    return `${window.location.origin}${path}`;
  }

  function ayahCopyText(ayah: Ayah, surahNumber: number): string {
    const referenceLabel = ayahReferenceId(surahNumber, ayah.numberInSurah);
    const translator = activeReader?.translator || "Saheeh International";

    return [`Quran ${referenceLabel}`, ayah.arabicText, ayah.translation, translator].filter(Boolean).join("\n");
  }

  function copyWithFallback(text: string) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
  }

  async function writeClipboardText(text: string) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    copyWithFallback(text);
  }

  async function copyAyah(ayah: Ayah, surahNumber: number) {
    try {
      await writeClipboardText(ayahCopyText(ayah, surahNumber));
      setActionNotice("Ayah copied");
    } catch {
      setActionNotice("Could not copy ayah");
    }
  }

  async function copyAyahLink(surahNumber: number, ayahNumber: number) {
    try {
      await writeClipboardText(ayahUrl(surahNumber, ayahNumber));
      setActionNotice("Ayah link copied");
    } catch {
      setActionNotice("Could not copy link");
    }
  }

  async function shareAyah(ayah: Ayah, surahNumber: number) {
    const referenceLabel = ayahReferenceId(surahNumber, ayah.numberInSurah);
    const url = ayahUrl(surahNumber, ayah.numberInSurah);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Quran ${referenceLabel}`,
          text: ayahCopyText(ayah, surahNumber),
          url
        });
        setActionNotice("Share opened");
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === "AbortError") {
          return;
        }

        setActionNotice("Could not share ayah");
      }

      return;
    }

    await copyAyahLink(surahNumber, ayah.numberInSurah);
    setActionNotice("Share link copied");
  }

  function toggleBookmark(referenceId: string) {
    const isBookmarked = bookmarkedAyahSet.has(referenceId);
    const nextBookmarks = isBookmarked
      ? bookmarkedAyahs.filter((bookmark) => bookmark !== referenceId)
      : [referenceId, ...bookmarkedAyahs];

    setBookmarkedAyahs(nextBookmarks);
    writeBookmarkedAyahs(nextBookmarks);
    setActionNotice(isBookmarked ? "Bookmark removed" : "Ayah bookmarked");
  }

  return (
    <section className="readerShell">
      {actionNotice ? (
        <div className="readerActionNotice" role="status" aria-live="polite">
          {actionNotice}
        </div>
      ) : null}
      {activeReaderStatus === "error" ? (
        <div className="readerEmpty">
          <BookOpen size={34} />
          <h2>Unable to load {currentReaderType}</h2>
          <p>{error}</p>
        </div>
      ) : activeReaderStatus === "loading" || !activeReader ? (
        <div className="readerEmpty">
          <Loader2 className="spin" size={34} />
          <h2>Loading {currentReaderType}</h2>
        </div>
      ) : (
        <>
          <section className="surahHeader">
            <div className="makkahImage" aria-hidden="true" />
            <div className="surahTitle">
              <h2>
                {globalSearchActive
                  ? "Search Results"
                  : readerMode === "page"
                    ? `Page ${currentPageLabel}`
                    : `Surah ${selectedSurah?.name || ""}`}
              </h2>
              <p>
                {globalSearchActive
                  ? globalSearchSummary
                  : readerMode === "page"
                    ? `${activeReader.ayahs.length} ayahs on this page`
                    : `Ayah-${selectedSurah?.numberOfAyahs || 0}, ${selectedSurah?.revelationPlace || ""}`}
              </p>
            </div>
            <div className="surahCount">
              <strong>
                {globalSearchActive
                  ? globalSearchCount
                  : readerMode === "page"
                    ? currentPageLabel
                    : formatSurahNumber(selectedSurah?.number || selectedNumber)}
              </strong>
              <span>{globalSearchActive ? globalSearchScopeLabel : readerMode === "page" ? "Page" : selectedSurah?.arabicName || ""}</span>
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
                const referenceLabel = ayahReferenceId(ayahSurahNumber, ayah.numberInSurah);
                const domId = ayahDomId(ayahSurahNumber, ayah.numberInSurah);
                const isDetailsOpen = expandedAyahId === referenceLabel;

                return (
                  <article
                    className={`ayahCard ${activeTrackNumber === ayah.number ? "ayahCardPlaying" : ""}`}
                    id={domId}
                    key={ayah.number}
                    ref={(node) => onSetAyahRef(ayah.number, node)}
                  >
                    <div className="ayahActions">
                      <strong>{referenceLabel}</strong>
                      {globalSearchActive && ayah.surahName ? <small>{ayah.surahName}</small> : null}
                      <AyahActionMenu
                        referenceLabel={referenceLabel}
                        isBookmarked={bookmarkedAyahSet.has(referenceLabel)}
                        isDetailsOpen={isDetailsOpen}
                        isPlaying={playingAyah === ayah.number}
                        onCopyAyah={() => copyAyah(ayah, ayahSurahNumber)}
                        onCopyLink={() => copyAyahLink(ayahSurahNumber, ayah.numberInSurah)}
                        onShareAyah={() => shareAyah(ayah, ayahSurahNumber)}
                        onToggleAudio={() => onToggleAudio(ayah)}
                        onToggleBookmark={() => toggleBookmark(referenceLabel)}
                        onToggleDetails={() => setExpandedAyahId(isDetailsOpen ? null : referenceLabel)}
                      />
                    </div>

                    <div className="ayahContent">
                      <p className="arabicText" dir="rtl" lang="ar">
                        {shouldHighlightArabic ? highlightSearchTerm(ayah.arabicText, activeSearchQuery) : ayah.arabicText}
                      </p>
                      <div className="translationBlock">
                        <span>{activeReader.translator || "Saheeh International"}</span>
                        <p>{shouldHighlightTranslation ? highlightSearchTerm(ayah.translation, activeSearchQuery) : ayah.translation}</p>
                      </div>
                      {isDetailsOpen ? (
                        <div className="ayahDetailsPanel">
                          <div className="ayahDetailItem">
                            <strong>Reference</strong>
                            <p>{referenceLabel}</p>
                          </div>
                          <div className="ayahDetailItem">
                            <strong>Global Ayah</strong>
                            <p>{ayah.number}</p>
                          </div>
                          {ayah.juz ? (
                            <div className="ayahDetailItem">
                              <strong>Juz</strong>
                              <p>{ayah.juz}</p>
                            </div>
                          ) : null}
                          {ayah.page ? (
                            <div className="ayahDetailItem">
                              <strong>Page</strong>
                              <p>{ayah.page}</p>
                            </div>
                          ) : null}
                          <div className="ayahDetailItem">
                            <strong>Translator</strong>
                            <p>{activeReader.translator || "Saheeh International"}</p>
                          </div>
                          <button className="ayahTextButton" type="button" onClick={() => void copyAyahLink(ayahSurahNumber, ayah.numberInSurah)}>
                            Copy Link
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </>
      )}
    </section>
  );
}
