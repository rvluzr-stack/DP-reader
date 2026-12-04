import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Search,
  Shield,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  type CardFaction,
  type CardRarity,
  type CharacterCard,
  FACTION_TEXT_COLOR,
  RARITY_ORDER,
  RARITY_TEXT_COLOR,
  loadCharacterCardsFromXml,
} from '../data/cards';

const PAGE_SIZE = 24;

type SortMode = 'featured' | 'rarity' | 'name' | 'id';

interface CardArtworkProps {
  card: CharacterCard;
  className?: string;
}

function CardArtwork({ card, className = '' }: CardArtworkProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [card.id, card.imageUrl]);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1a2133] to-[#0f131d] px-4 text-center ${className}`}
      >
        <Shield className="mb-3 h-9 w-9 text-slate-500" aria-hidden="true" />
        <span className="font-display text-sm text-slate-300">{card.name}</span>
        <span className="mt-1 font-mono text-xs text-slate-500 tabular-nums">{card.id}</span>
      </div>
    );
  }

  return (
    <img
      src={card.imageUrl}
      alt={`${card.name} (${card.rarity} ${card.faction})`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={
        card.isActualAsset
          ? `h-full w-full object-contain object-bottom bg-gradient-to-b from-[#172133] via-[#111725] to-[#0b0d13] pt-3 ${className}`
          : `h-full w-full object-cover object-top ${className}`
      }
    />
  );
}

export function CardGallery() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<CharacterCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [factionFilter, setFactionFilter] = useState<'All' | CardFaction>('All');
  const [rarityFilter, setRarityFilter] = useState<'All' | CardRarity>('All');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [playingVoiceIdx, setPlayingVoiceIdx] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let active = true;
    loadCharacterCardsFromXml().then((loaded) => {
      if (!active) return;
      setCards(loaded);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredCards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = cards.filter((card) => {
      if (factionFilter !== 'All' && card.faction !== factionFilter) return false;
      if (rarityFilter !== 'All' && card.rarity !== rarityFilter) return false;
      if (query) {
        const matchesName = card.name.toLowerCase().includes(query);
        const matchesId = card.id.includes(query);
        if (!matchesName && !matchesId) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortMode === 'featured') {
        const aAsset = a.isActualAsset ? 1 : 0;
        const bAsset = b.isActualAsset ? 1 : 0;
        if (aAsset !== bAsset) return bAsset - aAsset;
        const rarDiff = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
        if (rarDiff !== 0) return rarDiff;
        return Number(a.id) - Number(b.id);
      }
      if (sortMode === 'rarity') {
        const rarDiff = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
        return rarDiff !== 0 ? rarDiff : Number(a.id) - Number(b.id);
      }
      if (sortMode === 'name') {
        return a.name.localeCompare(b.name);
      }
      return Number(a.id) - Number(b.id);
    });

    return sorted;
  }, [cards, searchQuery, factionFilter, rarityFilter, sortMode]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, factionFilter, rarityFilter, sortMode]);

  const visibleCards = useMemo(
    () => filteredCards.slice(0, visibleCount),
    [filteredCards, visibleCount]
  );

  const selectedIndex = useMemo(
    () => (selectedCardId ? filteredCards.findIndex((c) => c.id === selectedCardId) : -1),
    [filteredCards, selectedCardId]
  );

  const selectedCard = selectedIndex >= 0 ? filteredCards[selectedIndex] : null;

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingVoiceIdx(null);
  };

  useEffect(() => {
    stopVoice();
  }, [selectedCardId]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!selectedCard) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedCardId(null);
      } else if (event.key === 'ArrowLeft' && selectedIndex > 0) {
        setSelectedCardId(filteredCards[selectedIndex - 1].id);
      } else if (event.key === 'ArrowRight' && selectedIndex < filteredCards.length - 1) {
        setSelectedCardId(filteredCards[selectedIndex + 1].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCard, selectedIndex, filteredCards]);

  const toggleVoiceClip = (url: string, idx: number) => {
    if (playingVoiceIdx === idx && audioRef.current) {
      stopVoice();
      return;
    }
    stopVoice();
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingVoiceIdx(idx);
    audio.onended = () => setPlayingVoiceIdx(null);
    audio.onerror = () => setPlayingVoiceIdx(null);
    audio.play().catch(() => setPlayingVoiceIdx(null));
  };

  const openInScenePlayer = (cardId: string, scene?: number) => {
    stopVoice();
    const params = new URLSearchParams({ tab: 'hscenes', cardId });
    if (scene) params.set('scene', String(scene));
    navigate(`/player?${params.toString()}`);
  };

  const factions: Array<'All' | CardFaction> = ['All', 'Beast', 'God', 'Demon'];

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100 text-balance">
            Character Card Gallery
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Browse Dragon Providence character cards by faction and rarity. Select any card to
            inspect details or launch it directly in the Scene Player.
          </p>
        </div>
        <div className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
          {loading
            ? 'Loading catalog...'
            : `Showing ${visibleCards.length.toLocaleString()} of ${filteredCards.length.toLocaleString()} cards`}
        </div>
      </div>

      {/* Workspace Filter Bar */}
      <section
        aria-label="Gallery filters"
        className="mt-6 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#131722] p-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by character name or Card ID"
            aria-label="Search character cards"
            className="w-full rounded-lg border border-white/[0.1] bg-[#0e1118] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#34bce3] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Interactive Faction Segmented Control */}
          <div
            role="group"
            aria-label="Filter by faction"
            className="inline-flex items-center gap-1 rounded-lg bg-[#0e1118] p-1 border border-white/[0.06]"
          >
            {factions.map((faction) => {
              const active = factionFilter === faction;
              return (
                <button
                  key={faction}
                  type="button"
                  onClick={() => setFactionFilter(faction)}
                  aria-pressed={active}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1f2638] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {faction}
                </button>
              );
            })}
          </div>

          <select
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value as 'All' | CardRarity)}
            aria-label="Filter by rarity"
            className="rounded-lg border border-white/[0.1] bg-[#0e1118] px-3 py-2 text-xs font-medium text-slate-200 focus:border-[#34bce3] focus:outline-none cursor-pointer"
          >
            <option value="All">All Rarities</option>
            {[...RARITY_ORDER].reverse().map((r) => (
              <option key={r} value={r}>
                Rarity: {r}
              </option>
            ))}
          </select>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort character cards"
            className="rounded-lg border border-white/[0.1] bg-[#0e1118] px-3 py-2 text-xs font-medium text-slate-200 focus:border-[#34bce3] focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="rarity">Sort: Rarity (High to Low)</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="id">Sort: Card ID</option>
          </select>
        </div>
      </section>

      {/* CSS Grid Character Card Display */}
      {loading ? (
        <div className="card-gallery-grid mt-6" aria-busy="true">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[3/4] animate-pulse rounded-xl border border-white/[0.06] bg-[#131722]"
            />
          ))}
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="mt-10 rounded-xl border border-white/[0.08] bg-[#131722] px-6 py-16 text-center">
          <p className="text-base font-medium text-slate-200">No character cards match your filters</p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search query or switching to All factions and rarities.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFactionFilter('All');
              setRarityFilter('All');
            }}
            className="mt-5 rounded-lg border border-white/[0.12] bg-[#1a1f2e] px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:border-[#34bce3] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <section aria-label="Character cards" className="card-gallery-grid mt-6">
            {visibleCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedCardId(card.id)}
                className="character-card group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.09] bg-[#131722] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3] hover:border-[#34bce3]/60 cursor-pointer"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0e1118]">
                  <CardArtwork card={card} />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0b0d13]/95 via-[#0b0d13]/55 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide">
                      <span className={RARITY_TEXT_COLOR[card.rarity]}>{card.rarity}</span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className={FACTION_TEXT_COLOR[card.faction]}>{card.faction}</span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">{card.id}</span>
                    </div>
                    <h2 className="mt-1 font-display text-sm sm:text-[15px] font-semibold leading-snug text-slate-100 line-clamp-2 group-hover:text-white">
                      {card.name}
                    </h2>
                    {card.scenes.length > 0 && (
                      <p className="mt-1 text-[11px] font-medium text-[#34bce3]">
                        {card.scenes.length} playable scenes
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </section>

          {visibleCount < filteredCards.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-lg border border-white/[0.12] bg-[#131722] px-6 py-2.5 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-[#34bce3] hover:bg-[#1a1f2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34bce3] cursor-pointer"
              >
                Load More Cards ({(filteredCards.length - visibleCount).toLocaleString()} remaining)
              </button>
            </div>
          )}
        </>
      )}

      {/* Character Card Inspection Modal */}
      {selectedCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedCardId(null)}
        >
          <div
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#131722] shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedCardId(null)}
              aria-label="Close character details"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.1] bg-[#0e1118]/90 text-slate-300 transition-colors hover:border-[#34bce3] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative aspect-[3/4] max-h-[460px] w-full bg-[#0e1118] md:col-span-5 md:max-h-none">
              <CardArtwork card={selectedCard} />
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-7">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className={RARITY_TEXT_COLOR[selectedCard.rarity]}>
                    {selectedCard.rarity}
                  </span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className={FACTION_TEXT_COLOR[selectedCard.faction]}>
                    {selectedCard.faction}
                  </span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    ID {selectedCard.id}
                  </span>
                </div>

                <h2
                  id="card-modal-title"
                  className="mt-2 pr-8 font-display text-2xl font-semibold text-slate-100 text-balance"
                >
                  {selectedCard.name}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {selectedCard.summary}
                </p>

                {!selectedCard.isActualAsset && (
                  <p className="mt-2 text-xs text-slate-500">
                    Displaying stylized {selectedCard.faction} placeholder illustration.
                  </p>
                )}

                {selectedCard.voiceClips.length > 0 && (
                  <div className="mt-5 border-t border-white/[0.08] pt-4">
                    <div className="text-xs font-medium text-slate-400">Voice Lines</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedCard.voiceClips.map((clipUrl, idx) => {
                        const isPlaying = playingVoiceIdx === idx;
                        return (
                          <button
                            key={clipUrl}
                            type="button"
                            onClick={() => toggleVoiceClip(clipUrl, idx)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              isPlaying
                                ? 'border-[#34bce3] bg-[#1b6f8a]/30 text-white'
                                : 'border-white/[0.1] bg-[#0e1118] text-slate-300 hover:border-[#34bce3]'
                            }`}
                          >
                            {isPlaying ? (
                              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>Voice {idx + 1}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <div className="text-xs font-medium text-slate-400">Scene Player</div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {selectedCard.scenes.length > 0 ? (
                      selectedCard.scenes.map((sceneNum) => (
                        <button
                          key={sceneNum}
                          type="button"
                          onClick={() => openInScenePlayer(selectedCard.id, sceneNum)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b6f8a] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2389aa] cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Play Scene {sceneNum}</span>
                        </button>
                      ))
                    ) : (
                      <button
                        type="button"
                        onClick={() => openInScenePlayer(selectedCard.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b6f8a] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2389aa] cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open ID in Scene Player</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() =>
                    selectedIndex > 0 && setSelectedCardId(filteredCards[selectedIndex - 1].id)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0e1118] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#34bce3] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {selectedIndex + 1} / {filteredCards.length}
                </span>

                <button
                  type="button"
                  disabled={selectedIndex >= filteredCards.length - 1}
                  onClick={() =>
                    selectedIndex < filteredCards.length - 1 &&
                    setSelectedCardId(filteredCards[selectedIndex + 1].id)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0e1118] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#34bce3] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
