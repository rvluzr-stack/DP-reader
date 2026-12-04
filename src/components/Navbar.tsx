import { NavLink, useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';

export function Navbar() {
  const navigate = useNavigate();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'relative py-4 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e1118]',
      isActive
        ? 'text-white after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#34bce3]'
        : 'text-slate-400 hover:text-slate-100',
    ].join(' ');

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0e1118]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-4 sm:px-6">
        <NavLink
          to="/"
          end
          className="font-display text-base sm:text-lg font-semibold tracking-wide text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3]"
        >
          Dragon Providence
        </NavLink>

        <nav aria-label="Primary navigation" className="flex items-center gap-6 sm:gap-8">
          <NavLink to="/" end className={linkClass}>
            Menu
          </NavLink>
          <NavLink to="/player" className={linkClass}>
            Scene Player
          </NavLink>
          <NavLink to="/gallery" className={linkClass}>
            Card Gallery
          </NavLink>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => navigate('/player?tab=hscenes&cardId=1300100&scene=1')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1b6f8a] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors duration-150 hover:bg-[#2389aa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e1118] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Play Sample</span>
          </button>
        </div>
      </div>
    </header>
  );
}
