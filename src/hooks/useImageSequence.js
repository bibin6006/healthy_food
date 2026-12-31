import { useEffect, useRef, useState, useCallback } from 'react';
import { TOTAL_FRAMES, getFrameUrl } from '../config/frameSequence';

/**
 * Progressive high-res image sequence loader using off-main-thread
 * createImageBitmap decoding when available (falling back to HTMLImageElement)
 * so scrubbing 1600x900 frames stays silky 60fps with zero main-thread stutter.
 */
function buildLoadOrder(total) {
  const seen = new Set([0]);
  const order = [0];
  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < total; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  if (!seen.has(total - 1)) {
    order.push(total - 1);
  }
  return order;
}

export function useImageSequence({ totalFrames = TOTAL_FRAMES, concurrency = 6, enabled = true } = {}) {
  const framesRef = useRef(new Array(totalFrames).fill(null));
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;

    let cancelled = false;
    const queue = buildLoadOrder(totalFrames);
    const cache = framesRef.current;
    const supportsBitmap = typeof window !== 'undefined' && typeof createImageBitmap === 'function';
    let cursor = 0;
    let active = 0;

    const loadBitmap = async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      return createImageBitmap(blob);
    };

    const loadImg = (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });

    const pump = () => {
      if (cancelled) return;
      while (active < concurrency && cursor < queue.length) {
        const idx = queue[cursor++];
        active += 1;
        const url = getFrameUrl(idx);

        const job = supportsBitmap ? loadBitmap(url) : loadImg(url);
        job
          .then((drawable) => {
            if (cancelled) {
              if (supportsBitmap && typeof drawable.close === 'function') drawable.close();
              return;
            }
            cache[idx] = drawable;
            if (idx === 0) setFirstFrameReady(true);
          })
          .catch(() => {
            // Gracefully fall back to nearest loaded frame if a single request fails
          })
          .finally(() => {
            active -= 1;
            pump();
          });
      }
    };

    pump();

    return () => {
      cancelled = true;
      for (let i = 0; i < cache.length; i += 1) {
        const d = cache[i];
        if (d && typeof d.close === 'function') {
          d.close();
        }
        cache[i] = null;
      }
    };
  }, [totalFrames, concurrency, enabled]);

  const getBestFrame = useCallback(
    (frameIndex) => {
      const cache = framesRef.current;
      const target = Math.max(0, Math.min(totalFrames - 1, Math.round(frameIndex)));
      if (cache[target]) return cache[target];

      for (let offset = 1; offset < totalFrames; offset += 1) {
        if (target - offset >= 0 && cache[target - offset]) return cache[target - offset];
        if (target + offset < totalFrames && cache[target + offset]) return cache[target + offset];
      }
      return null;
    },
    [totalFrames]
  );

  return {
    getBestFrame,
    firstFrameReady,
  };
}
