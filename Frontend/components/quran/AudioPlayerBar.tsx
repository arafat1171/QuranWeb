import { MoreHorizontal, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import type { ActiveTrack, AudioProgress } from "./types";

interface AudioPlayerBarProps {
  activeTrack: ActiveTrack | null;
  activeTrackIndex: number;
  audioProgress: AudioProgress;
  canPlayNext: boolean;
  formatAudioTime: (seconds: number) => string;
  onClose: () => void;
  onPlayAdjacentAyah: (offset: number) => void;
  onSeekAudio: (value: string) => void;
  onTogglePlayback: () => void;
}

export function AudioPlayerBar({
  activeTrack,
  activeTrackIndex,
  audioProgress,
  canPlayNext,
  formatAudioTime,
  onClose,
  onPlayAdjacentAyah,
  onSeekAudio,
  onTogglePlayback
}: AudioPlayerBarProps) {
  if (!activeTrack) {
    return null;
  }

  return (
    <section className="audioPlayerBar" aria-label="Audio player">
      <input
        className="audioPlayerSeek"
        type="range"
        min="0"
        max={audioProgress.duration || 0}
        step="0.1"
        value={audioProgress.duration ? Math.min(audioProgress.currentTime, audioProgress.duration) : 0}
        onChange={(event) => onSeekAudio(event.target.value)}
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
            onClick={() => onPlayAdjacentAyah(-1)}
            disabled={activeTrackIndex <= 0}
            aria-label="Previous ayah"
          >
            <SkipBack size={21} />
          </button>
          <button
            className="audioControlButton audioControlMain"
            type="button"
            onClick={onTogglePlayback}
            aria-label={audioProgress.paused ? "Play recitation" : "Pause recitation"}
          >
            {audioProgress.paused ? <Play size={20} /> : <Pause size={20} />}
          </button>
          <button
            className="audioControlButton"
            type="button"
            onClick={() => onPlayAdjacentAyah(1)}
            disabled={!canPlayNext}
            aria-label="Next ayah"
          >
            <SkipForward size={21} />
          </button>
          <button className="audioControlButton" type="button" onClick={onClose} aria-label="Close audio player">
            <X size={20} />
          </button>
          <span className="audioTime">{formatAudioTime(audioProgress.duration)}</span>
        </div>
        <span className="audioPlayerSpacer" aria-hidden="true" />
      </div>
    </section>
  );
}
