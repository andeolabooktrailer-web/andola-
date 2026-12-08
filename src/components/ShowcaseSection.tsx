import {Film, Play} from 'lucide-react';
import {useMemo, useState} from 'react';
import {HERO_MEDIA, PROJECT_CATEGORIES, PROJECTS} from '../data/studioData';
import type {ProjectCategory, VideoProject} from '../types/studio';
import {BeforeAfterComparison} from './BeforeAfterComparison';

interface ShowcaseSectionProps {
  onSelectProject: (project: VideoProject) => void;
}

export function ShowcaseSection({onSelectProject}: ShowcaseSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section id="work" className="border-b border-zinc-800/80 bg-[#09090B] py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-widest text-violet-400">
              Selected Cuts &amp; Demonstration Reel
            </p>
            <h2
              style={{textWrap: 'balance'}}
              className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              THE ART OF VISUAL STORYTELLING
            </h2>
            <p className="text-base leading-relaxed text-zinc-400">
              Explore a collection of video edits, creative experiments and visual storytelling
              projects. All sample reels below are clearly labeled studio demonstrations.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter video projects by category"
          className="mb-10 flex flex-wrap items-center gap-2 rounded-xl border border-zinc-800 bg-[#111115] p-1.5"
        >
          {PROJECT_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Video Gallery Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const isFeatured = selectedCategory === 'All' && index === 0;
            const imgBroken = Boolean(failedImages[project.id]);

            return (
              <article
                key={project.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111115] transition-colors hover:border-zinc-700 ${
                  isFeatured ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  aria-label={`Play and inspect ${project.title}`}
                  className="relative aspect-video w-full overflow-hidden bg-zinc-950 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
                >
                  {!imgBroken ? (
                    <img
                      src={project.thumbnailUrl}
                      alt={project.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({...prev, [project.id]: true}))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 text-center">
                      <Film className="mb-2 h-8 w-8 text-violet-400" />
                      <span className="text-sm font-medium text-zinc-300">{project.title}</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                  {/* Play Affordance */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 group-hover:bg-violet-600 group-hover:border-violet-400">
                      <Play className="h-5 w-5 ml-0.5" />
                    </span>
                  </div>

                  {/* Clean Unboxed Corner Duration */}
                  <div className="absolute right-3 bottom-3 rounded bg-black/75 px-2 py-1 font-mono text-xs text-zinc-200 tabular-nums">
                    {project.duration} · {project.aspectRatio}
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="font-medium text-violet-400">{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.originLabel}</span>
                    </div>

                    <h3 className="font-display text-lg font-semibold tracking-tight text-white">
                      {project.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-zinc-400">
                      {project.shortDescription}
                    </p>
                  </div>

                  <div className="border-t border-zinc-800/80 pt-4">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="text-xs font-semibold text-zinc-200 transition-colors hover:text-violet-400"
                    >
                      Watch Cut &amp; Breakdown →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Before-and-After Editing Comparison */}
        <div className="mt-12">
          <BeforeAfterComparison
            posterUrl="/src/assets/images/thumb_documentary_story_1796730542934.jpg"
            videoUrl={HERO_MEDIA.reelUrl}
          />
        </div>
      </div>
    </section>
  );
}
