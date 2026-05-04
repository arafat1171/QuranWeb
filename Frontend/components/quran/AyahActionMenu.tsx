"use client";

import { Bookmark, BookOpen, Copy, Link2, MoreHorizontal, Pause, Play, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface AyahActionMenuProps {
  referenceLabel: string;
  isBookmarked: boolean;
  isDetailsOpen: boolean;
  isPlaying: boolean;
  onCopyAyah: () => Promise<void>;
  onCopyLink: () => Promise<void>;
  onShareAyah: () => Promise<void>;
  onToggleAudio: () => void;
  onToggleBookmark: () => void;
  onToggleDetails: () => void;
}

export function AyahActionMenu({
  referenceLabel,
  isBookmarked,
  isDetailsOpen,
  isPlaying,
  onCopyAyah,
  onCopyLink,
  onShareAyah,
  onToggleAudio,
  onToggleBookmark,
  onToggleDetails
}: AyahActionMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;

      if (!menuRef.current || (target instanceof Node && menuRef.current.contains(target))) {
        return;
      }

      setMenuOpen(false);
    }

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [menuOpen]);

  function runMenuAction(action: () => Promise<void>) {
    setMenuOpen(false);
    void action();
  }

  return (
    <>
      <button
        className="ayahActionButton"
        type="button"
        onClick={onToggleAudio}
        aria-label={`${isPlaying ? "Pause" : "Play"} ayah ${referenceLabel}`}
      >
        {isPlaying ? <Pause size={18} /> : <Play size={18} />}
      </button>
      <button
        className={`ayahActionButton ${isDetailsOpen ? "ayahActionButtonActive" : ""}`}
        type="button"
        onClick={onToggleDetails}
        aria-pressed={isDetailsOpen}
        aria-label={`${isDetailsOpen ? "Close" : "Open"} ayah details for ${referenceLabel}`}
      >
        <BookOpen size={18} />
      </button>
      <button
        className={`ayahActionButton ${isBookmarked ? "ayahActionButtonActive" : ""}`}
        type="button"
        onClick={onToggleBookmark}
        aria-pressed={isBookmarked}
        aria-label={`${isBookmarked ? "Remove bookmark from" : "Bookmark"} ayah ${referenceLabel}`}
      >
        <Bookmark size={18} fill={isBookmarked ? "currentColor" : "none"} />
      </button>
      <div className="ayahActionMenuWrap" ref={menuRef}>
        <button
          className={`ayahActionButton ${menuOpen ? "ayahActionButtonActive" : ""}`}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`More options for ayah ${referenceLabel}`}
        >
          <MoreHorizontal size={19} />
        </button>

        {menuOpen ? (
          <div className="ayahMoreMenu" role="menu" aria-label={`More options for ayah ${referenceLabel}`}>
            <button type="button" role="menuitem" onClick={() => runMenuAction(onCopyAyah)}>
              <Copy size={19} />
              <span>Ayah Copy</span>
            </button>
            <button type="button" role="menuitem" onClick={() => runMenuAction(onCopyLink)}>
              <Link2 size={19} />
              <span>Copy Link</span>
            </button>
            <button type="button" role="menuitem" onClick={() => runMenuAction(onShareAyah)}>
              <Share2 size={19} />
              <span>Ayah Share</span>
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}
