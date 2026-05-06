"use client";

/**
 * Story audio player — custom-styled wavesurfer.js surface with a docked
 * minimized bar when the hero player scrolls out of view (PRD §5.2).
 *
 * Controls: play/pause, ±15s skip, visible current/total time, keyboard
 * (space = play/pause, arrow-left/right = ±5s, shift+arrow = ±15s). Full
 * ARIA labelling on every control and progress reporting on the waveform.
 */

import { Pause, Play, Rewind, FastForward } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";

import { cn } from "@/lib/utils";

interface AudioPlayerProps {
  /** Absolute or root-relative URL to the audio asset. */
  audioUrl: string;
  /** Fallback total duration in seconds — used before waveform decodes. */
  fallbackDurationSec?: number;
  /** Display title shown in the docked minimized bar. */
  title: string;
}

/** Format seconds as `m:ss` (or `h:mm:ss` when > 1 hour). */
function formatTime(totalSec: number): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) return "0:00";
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = Math.floor(totalSec % 60);
  const mm = hours > 0 ? String(minutes).padStart(2, "0") : String(minutes);
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function AudioPlayer({
  audioUrl,
  fallbackDurationSec,
  title,
}: AudioPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const playerShellRef = useRef<HTMLDivElement | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [durationSec, setDurationSec] = useState(fallbackDurationSec ?? 0);
  const [isDocked, setIsDocked] = useState(false);

  // Mount + teardown the wavesurfer instance.
  useEffect(() => {
    if (!containerRef.current) return;

    const rootStyles = getComputedStyle(document.documentElement);
    const inkMuted = rootStyles.getPropertyValue("--color-ink-muted").trim() || "#5a544b";
    const accent = rootStyles.getPropertyValue("--color-accent").trim() || "#c2541b";

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: inkMuted,
      progressColor: accent,
      cursorColor: accent,
      height: 56,
      barWidth: 2,
      barGap: 2,
      barRadius: 1,
      normalize: true,
      url: audioUrl,
    });

    wavesurferRef.current = ws;

    const onReady = () => {
      setIsReady(true);
      setDurationSec(ws.getDuration());
    };
    const onTime = (t: number) => setCurrentSec(t);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onFinish = () => setIsPlaying(false);

    ws.on("ready", onReady);
    ws.on("timeupdate", onTime);
    ws.on("play", onPlay);
    ws.on("pause", onPause);
    ws.on("finish", onFinish);

    return () => {
      ws.destroy();
      wavesurferRef.current = null;
    };
  }, [audioUrl]);

  // Observe hero-position player to toggle docked mini-bar.
  useEffect(() => {
    const el = playerShellRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsDocked(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const togglePlay = useCallback(() => {
    wavesurferRef.current?.playPause();
  }, []);

  const skipBy = useCallback((deltaSec: number) => {
    const ws = wavesurferRef.current;
    if (!ws) return;
    const next = Math.max(0, Math.min(ws.getDuration(), ws.getCurrentTime() + deltaSec));
    ws.setTime(next);
  }, []);

  // Keyboard shortcuts scoped to the player shell.
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        skipBy(e.shiftKey ? 15 : 5);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        skipBy(e.shiftKey ? -15 : -5);
      }
    },
    [skipBy, togglePlay],
  );

  const progressLabel = useMemo(
    () => `${formatTime(currentSec)} of ${formatTime(durationSec)}`,
    [currentSec, durationSec],
  );

  return (
    <>
      <div
        ref={playerShellRef}
        role="group"
        aria-label="Audio story player"
        tabIndex={0}
        onKeyDown={onKeyDown}
        className={cn(
          "rounded-lg border border-rule bg-paper/60 p-4 shadow-sm",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        )}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => skipBy(-15)}
            disabled={!isReady}
            aria-label="Skip backward fifteen seconds"
            className="rounded-full p-2 text-ink-muted transition-colors hover:bg-rule/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-40"
          >
            <Rewind className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            disabled={!isReady}
            aria-label={isPlaying ? "Pause audio" : "Play audio"}
            aria-pressed={isPlaying}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-paper shadow-sm transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-40"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => skipBy(15)}
            disabled={!isReady}
            aria-label="Skip forward fifteen seconds"
            className="rounded-full p-2 text-ink-muted transition-colors hover:bg-rule/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-40"
          >
            <FastForward className="h-5 w-5" aria-hidden="true" />
          </button>
          <div
            className="ml-1 flex-1"
            aria-label={`Waveform, ${progressLabel}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={Math.round(durationSec) || 0}
            aria-valuenow={Math.round(currentSec)}
            aria-valuetext={progressLabel}
          >
            <div ref={containerRef} className="w-full cursor-pointer" />
          </div>
          <div
            className="min-w-[7ch] text-right font-sans text-xs tabular-nums text-ink-muted"
            aria-hidden="true"
          >
            {formatTime(currentSec)} / {formatTime(durationSec)}
          </div>
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          Keyboard: space to play or pause. Arrow keys to seek (hold shift for fifteen seconds).
        </p>
      </div>

      {isDocked ? (
        <DockedBar
          title={title}
          isPlaying={isPlaying}
          currentSec={currentSec}
          durationSec={durationSec}
          onToggle={togglePlay}
        />
      ) : null}
    </>
  );
}

interface DockedBarProps {
  title: string;
  isPlaying: boolean;
  currentSec: number;
  durationSec: number;
  onToggle: () => void;
}

/** Minimized bottom-docked controller shown after hero scrolls out of view. */
function DockedBar({ title, isPlaying, currentSec, durationSec, onToggle }: DockedBarProps) {
  const progressPct = durationSec > 0 ? (currentSec / durationSec) * 100 : 0;
  return (
    <div
      role="region"
      aria-label="Audio playback (docked)"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 px-4 py-3 shadow-[0_-6px_16px_rgba(31,29,26,0.08)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-label={isPlaying ? "Pause audio" : "Play audio"}
          aria-pressed={isPlaying}
          className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-accent text-paper shadow-sm transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-sm text-ink">{title}</p>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-rule">
            <div
              className="h-full bg-accent"
              style={{ width: `${progressPct}%` }}
              aria-hidden="true"
            />
          </div>
        </div>
        <span className="flex-none font-sans text-xs tabular-nums text-ink-muted">
          {formatTime(currentSec)} / {formatTime(durationSec)}
        </span>
      </div>
    </div>
  );
}
