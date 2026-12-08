import {ArrowRight, Film, Play} from 'lucide-react';
import {useState} from 'react';
import {HERO_MEDIA} from '../data/studioData';

interface HeroSectionProps {
  onWorkTogether: () => void;
  onExploreWork: () => void;
  onOpenShowreel: () => void;
}

const STUDIO_DISCIPLINES = [
  {code: '01', label: 'Narrative & Retention Editing'},
  {code: '02', label: 'Commercial & Brand Storytelling'},
  {code: '03', label: 'Scriptwriting & Creative Direction'},
  {code: '04', label: 'Motion Graphics & Color Finishing'},
];

export function HeroSection({
  onWorkTogether,
  onExploreWork,
  onOpenShowreel,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="border-b border-zinc-800/80 bg-[#09090B]">
      <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Headline, Supporting Copy, Dual CTAs */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-widest text-violet-400">
                ANDEOLA · Video Production &amp; Post-Production Studio
              </p>

              <h1
                style={{textWrap: 'balance'}}
                className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]"
              >
                We Turn Ideas Into Powerful Visual Stories.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                From professional video editing to cinematic storytelling and compelling scripts,
                we help bring your vision to life.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onWorkTogether}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              >
                <span>Let&apos;s Work Together</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onExploreWork}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900/70 px-6 py-3 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
              >
                Explore Our Work
              </button>
            </div>
          </div>

          {/* Right Column: Cinematic Video Portfolio Preview */}
          <div className="lg:col-span-6">
            <div className="group relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-zinc-800 bg-[#111115]">
              {!imgError ? (
                <img
                  src={HERO_MEDIA.posterUrl}
                  alt="ANDEOLA dark color grading and cinema editing suite"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] lg:h-full"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 text-center">
                  <Film className="mb-3 h-10 w-10 text-violet-400" />
                  <p className="font-display text-lg font-medium text-zinc-200">
                    ANDEOLA Editing Suite
                  </p>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                <div className="space-y-1">
                  <p className="font-mono text-xs text-zinc-300">
                    Studio Reel · Demonstration Preview
                  </p>
                  <p className="font-display text-lg font-semibold text-white">
                    Editing, Grading &amp; Motion Showcase
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenShowreel}
                  aria-label="Play studio demonstration reel"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
                >
                  <Play className="h-5 w-5 ml-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Capability Strip Below Hero Split */}
        <div className="mt-12 grid grid-cols-1 gap-4 border-t border-zinc-800/80 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_DISCIPLINES.map((item) => (
            <div key={item.code} className="space-y-1">
              <span className="font-mono text-xs text-violet-400 tabular-nums">{item.code}</span>
              <p className="text-sm font-medium text-zinc-200">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
