import {MoveHorizontal, Pause, Play} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';

interface BeforeAfterComparisonProps {
  posterUrl: string;
  videoUrl: string;
}

export function BeforeAfterComparison({posterUrl, videoUrl}: BeforeAfterComparisonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rawVideoRef = useRef<HTMLVideoElement | null>(null);
  const gradedVideoRef = useRef<HTMLVideoElement | null>(null);

  const [splitPercent, setSplitPercent] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const updateSplitFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(92, Math.max(8, Math.round(rawPct))));
  };

  useEffect(() => {
    if (!isDragging) return;
    const handlePointerMove = (e: PointerEvent) => updateSplitFromClientX(e.clientX);
    const handlePointerUp = () => setIsDragging(false);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging]);

  const togglePlayback = () => {
    if (videoFailed) {
      setIsPlaying((prev) => !prev);
      return;
    }
    const raw = rawVideoRef.current;
    const graded = gradedVideoRef.current;
    if (!raw || !graded) return;

    if (raw.paused) {
      graded.currentTime = raw.currentTime;
      Promise.all([raw.play(), graded.play()])
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      raw.pause();
      graded.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wider text-violet-400">
            Before &amp; After Post-Production Study · Demonstration
          </p>
          <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
            Raw Camera Log vs. Final Graded Cut
          </h3>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            Drag the comparison slider across the frame to inspect how flat ungraded camera footage
            transforms through color management, contrast shaping, and clean broadcast framing.
          </p>
        </div>

        <button
          type="button"
          onClick={togglePlayback}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:border-violet-500/60 hover:bg-zinc-800 whitespace-nowrap"
        >
          {isPlaying ? <Pause className="h-4 w-4 text-violet-400" /> : <Play className="h-4 w-4 text-violet-400" />}
          <span>{isPlaying ? 'Pause Comparison' : 'Play Synchronized Cut'}</span>
        </button>
      </div>

      <div
        ref={containerRef}
        onPointerDown={(e) => {
          setIsDragging(true);
          updateSplitFromClientX(e.clientX);
        }}
        className="relative aspect-video w-full cursor-ew-resize select-none overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950"
      >
        {/* Base Layer: Final Master Grade (Right side visible) */}
        {!videoFailed ? (
          <video
            ref={gradedVideoRef}
            src={videoUrl}
            poster={posterUrl}
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover contrast-115 saturate-125 brightness-105"
          />
        ) : (
          <img
            src={posterUrl}
            alt="Final graded cinema frame"
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover contrast-115 saturate-125 transition-transform duration-700 ${
              isPlaying ? 'scale-105' : 'scale-100'
            }`}
          />
        )}

        {/* Overlay Layer: Ungraded Raw Flat Log (Left side clipped) */}
        <div
          style={{clipPath: `inset(0 ${100 - splitPercent}% 0 0)`}}
          className="pointer-events-none absolute inset-0"
        >
          {!videoFailed ? (
            <video
              ref={rawVideoRef}
              src={videoUrl}
              poster={posterUrl}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              className="h-full w-full object-cover brightness-105 contrast-75 saturate-40 sepia-[.12]"
            />
          ) : (
            <img
              src={posterUrl}
              alt="Raw flat ungraded log camera frame"
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover brightness-105 contrast-75 saturate-40 sepia-[.12] transition-transform duration-700 ${
                isPlaying ? 'scale-105' : 'scale-100'
              }`}
            />
          )}
        </div>

        {/* Clean Unboxed Corner Labels */}
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-md bg-black/75 px-3 py-1.5 backdrop-blur-sm">
          <span className="font-mono text-xs text-zinc-300">BEFORE · Flat Log Profile</span>
        </div>
        <div className="pointer-events-none absolute bottom-4 right-4 rounded-md bg-black/75 px-3 py-1.5 backdrop-blur-sm">
          <span className="font-mono text-xs text-violet-300">AFTER · Graded &amp; Mastered</span>
        </div>

        {/* Interactive Divider Handle */}
        <div
          style={{left: `${splitPercent}%`}}
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white/90"
        >
          <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-zinc-950/90 text-white shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Accessible keyboard range control */}
      <div className="mt-4 flex items-center justify-between gap-4 text-xs text-zinc-400">
        <span className="font-mono tabular-nums">Raw Log: {splitPercent}%</span>
        <input
          type="range"
          min={8}
          max={92}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Before and after comparison position"
          className="h-1.5 max-w-xs flex-1 cursor-pointer accent-violet-500"
        />
        <span className="font-mono tabular-nums">Final Grade: {100 - splitPercent}%</span>
      </div>
    </div>
  );
}
