import {Menu, X} from 'lucide-react';
import {useState} from 'react';

export type ActiveRoute = 'home' | 'reviews' | 'admin';

interface NavbarProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
}

export function Navbar({activeRoute, onNavigate}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (route: ActiveRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home', 'top')}
          className="font-display text-lg font-bold tracking-[0.14em] text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500"
        >
          ANDEOLA
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 text-sm font-medium text-zinc-400 md:flex"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'work')}
            className="underline-offset-8 transition-colors hover:text-white hover:underline whitespace-nowrap shrink-0"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'services')}
            className="underline-offset-8 transition-colors hover:text-white hover:underline whitespace-nowrap shrink-0"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'process')}
            className="underline-offset-8 transition-colors hover:text-white hover:underline whitespace-nowrap shrink-0"
          >
            Process
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('reviews')}
            className={`underline-offset-8 transition-colors hover:text-white hover:underline whitespace-nowrap shrink-0 ${
              activeRoute === 'reviews' ? 'text-white underline' : ''
            }`}
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'contact')}
            className="underline-offset-8 transition-colors hover:text-white hover:underline whitespace-nowrap shrink-0"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'quote')}
            className="hidden rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 md:inline-flex"
          >
            Request Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-800 bg-[#09090B] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'work')}
              className="flex min-h-[44px] items-center text-left text-sm font-medium text-zinc-200 hover:text-white"
            >
              Work
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'services')}
              className="flex min-h-[44px] items-center text-left text-sm font-medium text-zinc-200 hover:text-white"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'process')}
              className="flex min-h-[44px] items-center text-left text-sm font-medium text-zinc-200 hover:text-white"
            >
              Process
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('reviews')}
              className="flex min-h-[44px] items-center text-left text-sm font-medium text-zinc-200 hover:text-white"
            >
              Reviews
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'contact')}
              className="flex min-h-[44px] items-center text-left text-sm font-medium text-zinc-200 hover:text-white"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'quote')}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Request Quote
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
