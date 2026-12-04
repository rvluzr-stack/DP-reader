import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Play, Search, X } from 'lucide-react';
import {
  type StoryCategory,
  type StoryCategoryId,
  loadStoryCategories,
} from '../data/stories';

const EPISODE_BATCH_SIZE = 48;

interface StoriesTabProps {
  onPlayStory: (storyFile: string, categoryId: StoryCategoryId, categoryTitle: string) => void;
  activePlayingStory: string | null;
}

const ACCENT_LABEL_CLASS: Record<StoryCategory['accentTone'], string> = {
  gold: 'text-amber-300',
  cyan: 'text-[#34bce3]',
  emerald: 'text-emerald-300',
  violet: 'text-violet-300',
  amber: 'text-orange-300',
  rose: 'text-rose-300',
};

function computeColumns(width: number): number {
  if (width >= 1060) return 4;
  if (width >= 740) return 3;
  if (width >= 480) return 2;
  return 1;
}

interface StoryCardArtProps {
  category: StoryCategory;
}

function StoryCardArt({ category }: StoryCardArtProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1a2234] to-[#0f131d] px-4 text-center">
        <BookOpen className="mb-3 h-9 w-9 text-slate-500" aria-hidden="true" />
        <span className="font-display text-sm text-slate-200">{category.title}</span>
      </div>
    );
  }

  return (
    <img
      src={category.imageUrl}
      alt={category.title}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="story-card-art h-full w-full object-cover object-center"
    />
  );
}

export function StoriesTab({ onPlayStory, activePlayingStory }: StoriesTabProps) {
  const [categories, setCategories] = useState<StoryCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<StoryCategoryId | null>(null);
  const [episodeSearch, setEpisodeSearch] = useState('');
  const [visibleEpisodes, setVisibleEpisodes] = useState(EPISODE_BATCH_SIZE);
  const [columns, setColumns] = useState(4);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    loadStoryCategories().then((loaded) => {
      if (!active) return;
      setCategories(loaded);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateCols = () => {
      setColumns(computeColumns(el.clientWidth));
    };

    updateCols();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateCols);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const totalEpisodes = useMemo(
    () => categories.reduce((sum, cat) => sum + cat.episodes.length, 0),
    [categories]
  );

  const rows = useMemo(() => {
    const grouped: StoryCategory[][] = [];
    for (let i = 0; i < categories.length; i += columns) {
      grouped.push(categories.slice(i, i + columns));
    }
    return grouped;
  }, [categories, columns]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedId) ?? null,
    [categories, selectedId]
  );

  const filteredEpisodes = useMemo(() => {
    if (!selectedCategory) return [];
    const q = episodeSearch.trim().toLowerCase();
    if (!q) return selectedCategory.episodes;
    return selectedCategory.episodes.filter(
      (ep) => ep.file.toLowerCase().includes(q) || ep.label.toLowerCase().includes(q)
    );
  }, [selectedCategory, episodeSearch]);

  const handleToggleCategory = (id: StoryCategoryId) => {
    if (selectedId === id) {
      setSelectedId(null);
      return;
    }
    setSelectedId(id);
    setEpisodeSearch('');
    setVisibleEpisodes(EPISODE_BATCH_SIZE);
    requestAnimationFrame(() => {
      drawerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-7 sm:px-6 lg:py-9">
      <div className="flex flex-col gap-2 border-b border-white/[0.08] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100 text-balance">
            Stories Archive
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Hover over a story category to preview its arc, or select any card to expand its
            episode drawer directly beneath.
          </p>
        </div>
        <div className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
          {loading
            ? 'Loading story catalog...'
            : `${categories.length} categories · ${totalEpisodes.toLocaleString()} episodes`}
        </div>
      </div>

      <div ref={containerRef} className="mt-6 space-y-5">
        {loading ? (
          <div className="card-gallery-grid" aria-busy="true">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[3/4] animate-pulse rounded-xl border border-white/[0.06] bg-[#131722]"
              />
            ))}
          </div>
        ) : (
          rows.map((row, rowIdx) => {
            const openInRow = row.find((c) => c.id === selectedId) ?? null;

            return (
              <div key={rowIdx} className="space-y-4">
                <div
                  className="grid gap-5"
                  style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
                >
                  {row.map((category) => {
                    const isSelected = category.id === selectedId;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        data-tone={category.accentTone}
                        aria-expanded={isSelected}
                        onClick={() => handleToggleCategory(category.id)}
                        className={`story-card group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.09] bg-[#131722] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3] cursor-pointer ${
                          isSelected ? 'is-selected' : ''
                        }`}
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0e1118]">
                          <StoryCardArt category={category} />

                          {/* Measured gradient contrast scrim */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0d13]/96 via-[#0b0d13]/52 to-transparent transition-opacity duration-200 group-hover:from-[#0b0d13]"
                          />

                          <div className="absolute inset-x-0 bottom-0 p-4">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={ACCENT_LABEL_CLASS[category.accentTone]}>
                                  {category.episodes.length.toLocaleString()} episodes
                                </span>
                                <span aria-hidden="true" className="text-slate-500">
                                  ·
                                </span>
                                <span className="truncate font-mono text-slate-400">
                                  {category.codeHint}
                                </span>
                              </div>
                              {isSelected ? (
                                <ChevronUp
                                  className="h-4 w-4 shrink-0 text-[#34bce3]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ChevronDown
                                  className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-[#34bce3]"
                                  aria-hidden="true"
                                />
                              )}
                            </div>

                            <h2 className="mt-1 font-display text-lg font-semibold leading-snug text-slate-100 group-hover:text-white">
                              {category.title}
                            </h2>

                            {/* Hover / active description preview */}
                            <div className="story-card-preview">
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 line-clamp-3">
                                {category.description}
                              </p>
                              <div className="mt-2 text-[11px] font-medium text-[#34bce3]">
                                {isSelected ? 'Click to collapse drawer' : 'Click to open episodes'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Inline Episode Drawer directly beneath the clicked card's row */}
                {openInRow && (
                  <section
                    ref={drawerRef}
                    aria-label={`${openInRow.title} episodes`}
                    className="rounded-xl border border-[#34bce3]/35 bg-[#131722] p-5 shadow-xl"
                  >
                    <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                          <span className={ACCENT_LABEL_CLASS[openInRow.accentTone]}>
                            {openInRow.title}
                          </span>
                          <span aria-hidden="true" className="text-slate-500">
                            ·
                          </span>
                          <span className="font-mono text-slate-400 tabular-nums">
                            {filteredEpisodes.length.toLocaleString()} of{' '}
                            {openInRow.episodes.length.toLocaleString()} episodes
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">{openInRow.description}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="relative w-full sm:w-64">
                          <Search
                            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={episodeSearch}
                            onChange={(e) => {
                              setEpisodeSearch(e.target.value);
                              setVisibleEpisodes(EPISODE_BATCH_SIZE);
                            }}
                            placeholder="Filter episodes (e.g. ep3, loop1)"
                            aria-label={`Filter ${openInRow.title} episodes`}
                            className="w-full rounded-lg border border-white/[0.1] bg-[#0e1118] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#34bce3] focus:outline-none"
                          />
                        </div>

                        {filteredEpisodes.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onPlayStory(
                                filteredEpisodes[0].file,
                                openInRow.id,
                                openInRow.title
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b6f8a] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2389aa] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Play First</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedId(null)}
                          aria-label="Close episode drawer"
                          className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-white/[0.1] bg-[#0e1118] text-slate-300 transition-colors hover:border-[#34bce3] hover:text-white cursor-pointer"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {filteredEpisodes.length === 0 ? (
                      <div className="py-10 text-center">
                        <p className="text-sm text-slate-300">
                          No episodes match &ldquo;{episodeSearch}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={() => setEpisodeSearch('')}
                          className="mt-3 rounded-lg border border-white/[0.12] bg-[#0e1118] px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-[#34bce3] cursor-pointer"
                        >
                          Clear Filter
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                          {filteredEpisodes.slice(0, visibleEpisodes).map((ep) => {
                            const isPlaying = activePlayingStory === ep.file;
                            return (
                              <button
                                key={ep.file}
                                type="button"
                                onClick={() => onPlayStory(ep.file, openInRow.id, openInRow.title)}
                                className={`group flex items-center justify-between gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                                  isPlaying
                                    ? 'border-[#34bce3] bg-[#1b6f8a]/20 text-white'
                                    : 'border-white/[0.08] bg-[#0e1118] text-slate-200 hover:border-[#34bce3]/70 hover:bg-[#171d2c]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-medium text-slate-100 group-hover:text-white">
                                    {ep.label}
                                  </div>
                                  <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                                    {ep.file}
                                  </div>
                                </div>
                                <Play
                                  className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                                    isPlaying
                                      ? 'text-[#34bce3]'
                                      : 'text-slate-500 group-hover:text-[#34bce3]'
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>

                        {visibleEpisodes < filteredEpisodes.length && (
                          <div className="mt-5 flex justify-center">
                            <button
                              type="button"
                              onClick={() =>
                                setVisibleEpisodes((prev) => prev + EPISODE_BATCH_SIZE)
                              }
                              className="rounded-lg border border-white/[0.12] bg-[#0e1118] px-5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#34bce3] hover:text-white cursor-pointer"
                            >
                              Show More Episodes (
                              {(filteredEpisodes.length - visibleEpisodes).toLocaleString()}{' '}
                              remaining)
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </section>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
