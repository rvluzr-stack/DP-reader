import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

export function ScenePlayerView() {
  const [searchParams] = useSearchParams();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const initialLoadedRef = useRef(false);

  const cardId = searchParams.get('cardId') ?? '';
  const scene = searchParams.get('scene') ?? '';

  // Compute initial iframe URL once on mount, then drive subsequent launches via postMessage
  const initialSrcRef = useRef<string>('');
  if (!initialSrcRef.current) {
    const query = new URLSearchParams({ embed: '1' });
    if (cardId) query.set('cardId', cardId);
    if (scene) query.set('scene', scene);
    initialSrcRef.current = `/ScenePlayer.html?${query.toString()}`;
  }

  useEffect(() => {
    if (!initialLoadedRef.current) return;
    if (!cardId) return;
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage(
        {
          type: 'LOAD_SCENE',
          cardId,
          scene: scene ? Number(scene) : undefined,
        },
        window.location.origin
      );
    }
  }, [cardId, scene]);

  return (
    <main className="w-full flex-1 bg-[#0e1016]">
      <iframe
        ref={iframeRef}
        src={initialSrcRef.current}
        title="Dragon Providence Scene Player"
        onLoad={() => {
          initialLoadedRef.current = true;
        }}
        className="block h-[calc(100vh-57px)] w-full border-0 bg-[#0e1016]"
      />
    </main>
  );
}
