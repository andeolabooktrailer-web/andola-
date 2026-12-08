import {Maximize2, Pause, Play, Volume2, VolumeX} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';

interface VideoPlayerProps {
  src?: string;
  poster?: string;
  title: string;
  aspectRatio?: '16:9' | '9:16';
  lazy?: boolean;
  className?: string;
}

export function isSafeMediaUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getEmbedInfo(url?: string): {type: 'youtube' | 'vimeo' | 'direct'; embedUrl?: string} {
  if (!url || !isSafeMediaUrl(url)) {
    return {type: 'direct'};
  }
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = parsed.searchParams.get('v');
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {type: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`};
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {type: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`};
      }
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^\d{5,15}$/.test(id)) {
        return {type: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}`};
      }
    }
  } catch {
    return {type: 'direct'};
  }
  return {type: 'direct'};
}

export function VideoPlayer({
  src,
  poster,
  title,
  aspectRatio = '16:9',
  lazy = true,
  className = '',
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [useCanvasFallback, setUseCanvasFallback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [durationSec, setDurationSec] = useState(30);

  const embedInfo = getEmbedInfo(src);
  const safeSrc = isSafeMediaUrl(src) ? src : undefined;

  useEffect(() => {
    setUseCanvasFallback(!safeSrc && embedInfo.type === 'direct');
    setIsPlaying(false);
    setProgress(0);
  }, [safeSrc, embedInfo.type]);

  // Interactive Canvas Cinema Fallback when external video CDN is unreachable
  useEffect(() => {
    if (!useCanvasFallback) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let img: HTMLImageElement | null = null;
    let imgLoaded = false;

    if (poster) {
      img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imgLoaded = true;
      };
      img.src = poster;
    }

    const drawFrame = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      if (isPlaying) {
        setProgress((prev) => {
          const next = prev + dt / durationSec;
          return next >= 1 ? 0 : next;
        });
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);

      const t = now * 0.0005;
      if (img && imgLoaded) {
        const scale = 1.04 + Math.sin(t) * 0.03;
        const dw = w * scale;
        const dh = h * scale;
        const dx = (w - dw) / 2 + Math.cos(t * 0.7) * 8;
        const dy = (h - dh) / 2 + Math.sin(t * 0.5) * 6;
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#121218');
        grad.addColorStop(1, '#1e1b2e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Subtle cinematic vignette
      const rad = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75);
      rad.addColorStop(0, 'rgba(0,0,0,0)');
      rad.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [useCanvasFallback, poster, isPlaying, durationSec]);

  const handleToggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const aspectClass =
    aspectRatio === '9:16'
      ? 'aspect-[9/16] max-h-[72vh] mx-auto w-auto'
      : 'aspect-video w-full';

  if (embedInfo.type !== 'direct' && embedInfo.embedUrl) {
    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 ${aspectClass} ${className}`}
      >
        <iframe
          src={embedInfo.embedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  const formattedCurrent = formatTimecode(progress * durationSec);
  const formattedTotal = formatTimecode(durationSec);

  return (
    <div
      ref={containerRef}
      className={`group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 ${aspectClass} ${className}`}
    >
      {!useCanvasFallback && safeSrc ? (
        <video
          ref={videoRef}
          src={safeSrc}
          poster={poster}
          controls
          muted={isMuted}
          playsInline
          preload={lazy ? 'metadata' : 'auto'}
          aria-label={title}
          onLoadedMetadata={(e) => {
            if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
              setDurationSec(e.currentTarget.duration);
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => setUseCanvasFallback(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="relative h-full w-full">
          <canvas
            ref={canvasRef}
            width={aspectRatio === '9:16' ? 720 : 1280}
            height={aspectRatio === '9:16' ? 1280 : 720}
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-4">
            <div className="mb-3 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(progress * 1000)}
                onChange={(e) => setProgress(Number(e.target.value) / 1000)}
                aria-label="Seek preview timeline"
                className="h-1.5 w-full cursor-pointer accent-violet-500"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause video preview' : 'Play video preview'}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600 text-white transition-colors hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900/90 text-zinc-200 transition-colors hover:border-zinc-500"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <span className="font-mono text-xs text-zinc-300 tabular-nums">
                  {formattedCurrent} / {formattedTotal}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label="Toggle fullscreen"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900/90 text-zinc-200 transition-colors hover:border-zinc-500"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatTimecode(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}
