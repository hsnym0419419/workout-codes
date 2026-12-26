import { useState, useEffect } from 'react';
import { Image } from 'react-native';
import { Exercise } from '@/types/exercise';
import { toUri } from '@/lib/media';

export type MediaLoadState = 'loading' | 'loaded' | 'failed';

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp)(\?.*)?$/i;

function isImageSource(source: Exercise['thumbnail']): boolean {
  if (typeof source === 'number') return true;
  if (typeof source === 'string') return IMAGE_EXT.test(source);
  return false;
}

function preloadImage(source: Exercise['thumbnail']): Promise<void> {
  return new Promise((resolve) => {
    if (typeof source === 'number') return resolve();
    const uri = toUri(source);
    if (!uri) return resolve();
    if (typeof Image.prefetch === 'function') {
      Image.prefetch(uri)
        .then(() => resolve())
        .catch(() => resolve());
    } else {
      resolve();
    }
  });
}

export function usePreloadedMedia(exercises: Exercise[]) {
  const [thumbStates, setThumbStates] = useState<Record<string, MediaLoadState>>({});
  const [videosReady, setVideosReady] = useState(false);

  const key = exercises.map((e) => e.id).join(',');

  useEffect(() => {
    if (!exercises.length) {
      setThumbStates({});
      setVideosReady(true);
      return;
    }
    let cancelled = false;
    setThumbStates(
      Object.fromEntries(exercises.map((e) => [e.id, 'loading' as MediaLoadState]))
    );
    setVideosReady(false);

    Promise.all(exercises.map((ex) => preloadImage(ex.thumbnail))).then(() => {
      if (cancelled) return;
      setThumbStates(
        Object.fromEntries(exercises.map((e) => [e.id, 'loaded' as MediaLoadState]))
      );
      setVideosReady(true);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { thumbStates, videosReady };
}
