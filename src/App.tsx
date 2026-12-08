import {X} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {AboutAndProcessSection} from './components/AboutAndProcessSection';
import {AdminPortal} from './components/AdminPortal';
import {Footer} from './components/Footer';
import {HeroSection} from './components/HeroSection';
import {type ActiveRoute, Navbar} from './components/Navbar';
import {ProjectDetailModal} from './components/ProjectDetailModal';
import {QuoteAndContactSection} from './components/QuoteAndContactSection';
import {ReviewsPage} from './components/ReviewsPage';
import {ServicesSection} from './components/ServicesSection';
import {ShowcaseSection} from './components/ShowcaseSection';
import {VideoPlayer} from './components/VideoPlayer';
import {HERO_MEDIA, STUDIO_SERVICES} from './data/studioData';
import type {VideoProject} from './types/studio';

function resolveInitialRoute(): ActiveRoute {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/reviews')) return 'reviews';
  if (path.startsWith('/admin')) return 'admin';
  return 'home';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(resolveInitialRoute);
  const [selectedProject, setSelectedProject] = useState<VideoProject | null>(null);
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [preselectedVideoType, setPreselectedVideoType] = useState<string | undefined>(undefined);

  // Admin session token strictly kept in React memory (never persisted to localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    const handlePop = () => {
      setActiveRoute(resolveInitialRoute());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  useEffect(() => {
    if (!showreelOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowreelOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showreelOpen]);

  const handleNavigate = useCallback((route: ActiveRoute, sectionId?: string) => {
    const targetPath = route === 'home' ? '/' : `/${route}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setActiveRoute(route);

    if (route === 'home') {
      requestAnimationFrame(() => {
        if (!sectionId || sectionId === 'top') {
          window.scrollTo({top: 0, behavior: 'smooth'});
          return;
        }
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      });
    } else {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }, []);

  const handleSelectServiceForQuote = useCallback(
    (videoType: string) => {
      setPreselectedVideoType(videoType);
      handleNavigate('home', 'quote');
    },
    [handleNavigate],
  );

  const handleRequestSimilarProject = useCallback(
    (category: string) => {
      const matched = STUDIO_SERVICES.find((s) =>
        s.quoteVideoType.toLowerCase().includes(category.toLowerCase()),
      );
      setPreselectedVideoType(matched?.quoteVideoType ?? STUDIO_SERVICES[0].quoteVideoType);
      handleNavigate('home', 'quote');
    },
    [handleNavigate],
  );

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <Navbar activeRoute={activeRoute} onNavigate={handleNavigate} />

      {activeRoute === 'home' && (
        <main>
          <HeroSection
            onWorkTogether={() => handleNavigate('home', 'quote')}
            onExploreWork={() => handleNavigate('home', 'work')}
            onOpenShowreel={() => setShowreelOpen(true)}
          />
          <ShowcaseSection onSelectProject={setSelectedProject} />
          <ServicesSection onSelectServiceForQuote={handleSelectServiceForQuote} />
          <AboutAndProcessSection />
          <QuoteAndContactSection preselectedVideoType={preselectedVideoType} />
        </main>
      )}

      {activeRoute === 'reviews' && <ReviewsPage onNavigate={handleNavigate} />}

      {activeRoute === 'admin' && (
        <AdminPortal
          token={adminToken}
          onTokenChange={setAdminToken}
          onNavigate={handleNavigate}
        />
      )}

      <Footer onNavigate={handleNavigate} />

      {/* Project Detail Modal */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onRequestSimilar={handleRequestSimilarProject}
      />

      {/* Hero Studio Reel Lightbox Modal */}
      {showreelOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-reel-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowreelOpen(false);
          }}
        >
          <div className="w-full max-w-4xl rounded-2xl border border-zinc-800 bg-[#111115] p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-violet-400">
                  Studio Reel · Demonstration Preview
                </p>
                <h2 id="studio-reel-title" className="font-display text-xl font-semibold text-white">
                  ANDEOLA — Editing, Motion &amp; Visual Storytelling
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowreelOpen(false)}
                aria-label="Close studio reel"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <VideoPlayer
              src={HERO_MEDIA.reelUrl}
              poster={HERO_MEDIA.posterUrl}
              title="ANDEOLA Studio Demonstration Reel"
              lazy={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
