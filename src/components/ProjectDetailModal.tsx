import {ArrowRight, X} from 'lucide-react';
import {useEffect} from 'react';
import type {VideoProject} from '../types/studio';
import {VideoPlayer} from './VideoPlayer';

interface ProjectDetailModalProps {
  project: VideoProject | null;
  onClose: () => void;
  onRequestSimilar: (categoryTitle: string) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onRequestSimilar,
}: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-zinc-800 bg-[#111115] p-6 shadow-2xl lg:p-8">
        {/* Top Modal Header */}
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-zinc-800 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="font-medium text-violet-400">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.originLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.duration}</span>
              {project.frameRate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{project.frameRate}</span>
                </>
              )}
            </div>
            <h2
              id="project-modal-title"
              className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project detail view"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Playable Video Player */}
        <VideoPlayer
          src={project.videoUrl}
          poster={project.thumbnailUrl}
          title={project.title}
          aspectRatio={project.aspectRatio}
          lazy={false}
        />

        {/* Project Breakdown Details */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-6 md:col-span-8">
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Project Overview
              </h3>
              <p className="text-sm leading-relaxed text-zinc-200">{project.overview}</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Creative Objective
              </h3>
              <p className="text-sm leading-relaxed text-zinc-300">{project.creativeObjective}</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Editing Approach
              </h3>
              <p className="text-sm leading-relaxed text-zinc-300">{project.editingApproach}</p>
            </div>
          </div>

          <aside className="space-y-6 border-t border-zinc-800 pt-6 md:col-span-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Tools &amp; Techniques
              </h3>
              <ul className="space-y-2 text-sm text-zinc-200">
                {project.toolsUsed.map((tool) => (
                  <li key={tool} className="border-b border-zinc-800/70 pb-1.5 last:border-b-0">
                    {tool}
                  </li>
                ))}
              </ul>
            </div>

            {project.colorProfile && (
              <div className="space-y-1">
                <h4 className="text-xs font-medium text-zinc-400">Color Pipeline</h4>
                <p className="font-mono text-xs text-zinc-200">{project.colorProfile}</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestSimilar(project.category);
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
            >
              <span>Request Similar Project</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
