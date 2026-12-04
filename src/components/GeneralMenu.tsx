import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, Film, LayoutGrid, Play } from 'lucide-react';
import menuBackdrop from '../assets/images/menu_sanctuary_backdrop_1796391649010.jpg';

interface MenuEntry {
  title: string;
  subtitle: string;
  to: string;
  icon: typeof Film;
}

const MENU_ENTRIES: MenuEntry[] = [
  {
    title: 'Scene Player',
    subtitle: 'Play character H-scenes with voices and animations',
    to: '/player?tab=hscenes',
    icon: Film,
  },
  {
    title: 'Stories Archive',
    subtitle: 'Browse Main Story, Loop, Area, Card, and Event chapters',
    to: '/player?tab=stories',
    icon: BookOpen,
  },
  {
    title: 'Card Gallery',
    subtitle: 'Inspect character cards by faction, rarity, and ID',
    to: '/gallery',
    icon: LayoutGrid,
  },
];

export function GeneralMenu() {
  const navigate = useNavigate();
  const [backdropFailed, setBackdropFailed] = useState(false);

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0b0d13] px-4 py-12">
      {/* Dark atmospheric fantasy backdrop */}
      {!backdropFailed ? (
        <img
          src={menuBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(52,188,227,0.16),_transparent_60%),linear-gradient(180deg,_#0f1422_0%,_#0b0d13_100%)]"
        />
      )}

      {/* Measured contrast vignette scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b0d13]/75 via-[#0b0d13]/60 to-[#0b0d13]/92"
      />

      {/* Compact centered General Menu panel */}
      <section
        aria-labelledby="general-menu-title"
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/[0.11] bg-[#111520]/90 p-7 sm:p-8 shadow-2xl backdrop-blur-md"
      >
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.18em] text-[#34bce3]">
            General Menu
          </p>
          <h1
            id="general-menu-title"
            className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-100 text-balance"
          >
            Dragon Providence
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Visual novel scene player, story archive, and character card collection.
          </p>
        </div>

        <nav aria-label="Main sections" className="mt-7 flex flex-col gap-2.5">
          {MENU_ENTRIES.map((entry) => {
            const Icon = entry.icon;
            return (
              <button
                key={entry.to}
                type="button"
                onClick={() => navigate(entry.to)}
                className="group flex w-full items-center justify-between gap-4 rounded-xl border border-white/[0.09] bg-[#171c2b]/90 px-4 py-3.5 text-left transition-all duration-150 hover:border-[#34bce3]/70 hover:bg-[#1c2336] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3] cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#101420] text-[#34bce3] transition-colors group-hover:border-[#34bce3]/45 group-hover:text-white">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-base font-semibold text-slate-100 group-hover:text-white">
                      {entry.title}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-slate-400">
                      {entry.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#34bce3]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-white/[0.08] pt-5">
          <button
            type="button"
            onClick={() => navigate('/player?tab=hscenes&cardId=1300100&scene=1')}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b6f8a] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#2389aa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111520] cursor-pointer"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Play Sample Scene · Ancient Dragon</span>
          </button>
        </div>
      </section>
    </main>
  );
}
