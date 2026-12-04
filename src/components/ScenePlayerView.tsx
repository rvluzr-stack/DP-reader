import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Film } from 'lucide-react';
import { StoriesTab } from './StoriesTab';
import { type StoryCategoryId } from '../data/stories';

type PlayerSubTab = 'hscenes' | 'stories';

export function ScenePlayerView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const iframeLoadedRef = useRef(false);

  const tabParam = searchParams.get('tab');
  const cardId = searchParams.get('cardId') ?? '';
  const scene = searchParams.get('scene') ?? '';
  const storyParam = searchParams.get('story') ?? '';

  const activeTab: PlayerSubTab = tabParam === 'stories' ? 'stories' : 'hscenes';
  const [activeStory, setActiveStory] = useState<{
    file: string;
    categoryTitle: string;
  } | null>(storyParam ? { file: storyParam, categoryTitle: 'Stories' } : null);

  // Determine whether the visual novel stage iframe should be visible
  const showStage = activeTab === 'hscenes' || activeStory !== null;

  // Build initial iframe src once on mount
  const initialSrcRef = useRef<string>('');
  if (!initialSrcRef.current) {
    const query = new URLSearchParams({
      embed: '1',
      mode: activeTab === 'stories' ? 'stories' : 'hscenes',
    });
    if (cardId) query.set('cardId', cardId);
    if (scene) query.set('scene', scene);
    if (storyParam) query.set('story', storyParam);
    initialSrcRef.current = `/ScenePlayer.html?${query.toString()}`;
  }

  const postToPlayer = (payload: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow;
    if (win && iframeLoadedRef.current) {
      win.postMessage(payload, window.location.origin);
    }
  };

  // Sync mode whenever switching between H-Scenes and Stories playback
  useEffect(() => {
    postToPlayer({
      type: 'SET_MODE',
      mode: activeTab === 'stories' ? 'stories' : 'hscenes',
    });
  }, [activeTab, activeStory]);

  // Forward Card Gallery / Sample scene launches into the iframe
  useEffect(() => {
    if (!cardId) return;
    setActiveStory(null);
    postToPlayer({
      type: 'SET_MODE',
      mode: 'hscenes',
    });
    postToPlayer({
      type: 'LOAD_SCENE',
      cardId,
      scene: scene ? Number(scene) : undefined,
    });
  }, [cardId, scene]);

  const handleSelectTab = (tab: PlayerSubTab) => {
    if (tab === 'stories') {
      setActiveStory(null);
      setSearchParams({ tab: 'stories' });
    } else {
      setActiveStory(null);
      const next = new URLSearchParams({ tab: 'hscenes' });
      if (cardId) next.set('cardId', cardId);
      setSearchParams(next);
    }
  };

  const handlePlayStory = (
    storyFile: string,
    categoryId: StoryCategoryId,
    categoryTitle: string
  ) => {
    setActiveStory({ file: storyFile, categoryTitle });
    setSearchParams({ tab: 'stories', story: storyFile });
    postToPlayer({
      type: 'SET_MODE',
      mode: 'stories',
    });
    postToPlayer({
      type: 'LOAD_STORY',
      storyFile,
      category: categoryId,
    });
  };

  const handleBackToStories = () => {
    setActiveStory(null);
    setSearchParams({ tab: 'stories' });
  };

  return (
    <div className="flex flex-1 flex-col bg-[#0b0d13]">
      {/* Scene Player Sub-Tab Bar */}
      <div className="border-b border-white/[0.08] bg-[#10141f]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div
            role="tablist"
            aria-label="Scene Player sections"
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#0b0d13] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'hscenes'}
              onClick={() => handleSelectTab('hscenes')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'hscenes'
                  ? 'bg-[#1b6f8a] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              <span>H-Scenes</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stories'}
              onClick={() => handleSelectTab('stories')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'stories'
                  ? 'bg-[#1b6f8a] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stories</span>
            </button>
          </div>

          {activeTab === 'stories' && activeStory ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline font-mono text-xs text-slate-400">
                {activeStory.categoryTitle} · <span className="text-slate-200">{activeStory.file}</span>
              </span>
              <button
                type="button"
                onClick={handleBackToStories}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#131722] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#34bce3] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Stories</span>
              </button>
            </div>
          ) : (
            <p className="hidden md:block text-xs text-slate-400">
              {activeTab === 'hscenes'
                ? 'Enter a Card ID or launch any character from the Card Gallery to play scenes.'
                : 'Select a Story category card to expand its episodes and start reading.'}
            </p>
          )}
        </div>
      </div>

      {/* Stories Category Cards Browser */}
      {activeTab === 'stories' && !activeStory && (
        <StoriesTab
          onPlayStory={handlePlayStory}
          activePlayingStory={null}
        />
      )}

      {/* Embedded Dragon Providence Visual Novel Engine (kept mounted for instant playback) */}
      <main className={showStage ? 'w-full flex-1 bg-[#0e1016]' : 'hidden'}>
        <iframe
          ref={iframeRef}
          src={initialSrcRef.current}
          title="Dragon Providence Scene Player"
          onLoad={() => {
            iframeLoadedRef.current = true;
            postToPlayer({
              type: 'SET_MODE',
              mode: activeTab === 'stories' ? 'stories' : 'hscenes',
            });
            if (activeStory) {
              postToPlayer({
                type: 'LOAD_STORY',
                storyFile: activeStory.file,
              });
            }
          }}
          className="block h-[calc(100vh-110px)] w-full border-0 bg-[#0e1016]"
        />
      </main>
    </div>
  );
}
