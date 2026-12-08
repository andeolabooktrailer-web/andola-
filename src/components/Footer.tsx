import {STUDIO_CONTACT} from '../data/studioData';
import type {ActiveRoute} from './Navbar';

interface FooterProps {
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
}

export function Footer({onNavigate}: FooterProps) {
  return (
    <footer className="bg-[#09090B] py-12 text-sm text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <p className="font-display text-base font-bold tracking-[0.14em] text-white">ANDEOLA</p>
          <p className="text-xs text-zinc-500">
            Video Editing, Scriptwriting, Motion Graphics &amp; Visual Storytelling Studio.
          </p>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('home', 'work')}
            className="transition-colors hover:text-white"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', 'services')}
            className="transition-colors hover:text-white"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', 'process')}
            className="transition-colors hover:text-white"
          >
            Process
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reviews')}
            className="transition-colors hover:text-white"
          >
            Client Reviews
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', 'quote')}
            className="transition-colors hover:text-white"
          >
            Request Quote
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-zinc-500 transition-colors hover:text-zinc-200"
          >
            Studio Admin
          </button>
        </nav>
      </div>

      <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-3 border-t border-zinc-800/80 px-6 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {STUDIO_CONTACT.brandName}. All rights reserved.</p>
        <p>{STUDIO_CONTACT.email}</p>
      </div>
    </footer>
  );
}
