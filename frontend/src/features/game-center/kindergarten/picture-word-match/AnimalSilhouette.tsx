import React, { useEffect, useState } from 'react';
import { getAssetUrl } from '@/utils/asset.util';
import { findAnimalByWord } from './animals.data';
import { AnimalCrop, WordMatchItem } from './types';

interface AnimalSilhouetteProps {
  word: string;
  animalItem?: WordMatchItem;
  className?: string;
}

const silhouetteCache = new Map<string, string>();
const silhouettePending = new Map<string, Promise<string | null>>();

function parseClipInset(clipInset?: string): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  if (!clipInset) {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
  const parts = clipInset
    .trim()
    .split(/\s+/)
    .map((p) => Number.parseFloat(p.replace('%', '')) || 0);
  const [t = 0, r = t, b = t, l = r] = parts;
  return {
    top: Math.max(0, Math.min(1, t / 100)),
    right: Math.max(0, Math.min(1, r / 100)),
    bottom: Math.max(0, Math.min(1, b / 100)),
    left: Math.max(0, Math.min(1, l / 100)),
  };
}

function rgbDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

async function renderSilhouetteDataUrl(animal: WordMatchItem, imageUrl: string): Promise<string | null> {
  const cached = silhouetteCache.get(animal.id);
  if (cached) return cached;

  const existingPromise = silhouettePending.get(animal.id);
  if (existingPromise) return existingPromise;

  const job = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const natW = img.naturalWidth || 1280;
        const natH = img.naturalHeight || 720;

        // Higher resolution keeps dark & anti-aliased cartoon outlines watertight against flood-fill
        const targetW = 320;
        const targetH = 240;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }

        let drawX = 0;
        let drawY = 0;
        let drawW = targetW;
        let drawH = targetH;
        let clipX = 0;
        let clipY = 0;
        let clipW = targetW;
        let clipH = targetH;

        ctx.clearRect(0, 0, targetW, targetH);

        if (animal.crop) {
          const { cx, cy, widthFrac, clipInset } = animal.crop;
          const sw = Math.max(1, widthFrac * natW);
          const sh = Math.max(1, sw * 0.75);
          const sx = cx * natW - sw / 2;
          const sy = cy * natH - sh / 2;

          const scaleX = targetW / sw;
          const scaleY = targetH / sh;
          drawX = -sx * scaleX;
          drawY = -sy * scaleY;
          drawW = natW * scaleX;
          drawH = natH * scaleY;

          const inset = parseClipInset(clipInset);
          clipX = drawX + inset.left * drawW;
          clipY = drawY + inset.top * drawH;
          clipW = Math.max(1, drawW * (1 - inset.left - inset.right));
          clipH = Math.max(1, drawH * (1 - inset.top - inset.bottom));

          ctx.save();
          ctx.beginPath();
          ctx.rect(clipX, clipY, clipW, clipH);
          ctx.clip();
          ctx.drawImage(img, drawX, drawY, drawW, drawH);
          ctx.restore();
        } else {
          const fitScale = Math.min((targetW - 16) / natW, (targetH - 16) / natH);
          drawW = natW * fitScale;
          drawH = natH * fitScale;
          drawX = (targetW - drawW) / 2;
          drawY = (targetH - drawH) / 2;
          clipX = drawX;
          clipY = drawY;
          clipW = drawW;
          clipH = drawH;
          ctx.drawImage(img, drawX, drawY, drawW, drawH);
        }

        const imgData = ctx.getImageData(0, 0, targetW, targetH);
        const data = imgData.data;
        const total = targetW * targetH;

        // Sample bright border pixels of the opaque content to measure exact card backdrop RGB
        let sampleR = 0;
        let sampleG = 0;
        let sampleB = 0;
        let sampleCount = 0;

        const sampleBorderPixel = (idx: number) => {
          const p = idx * 4;
          if (data[p + 3] < 200) return;
          const lum = luminance(data[p], data[p + 1], data[p + 2]);
          if (lum >= 165) {
            sampleR += data[p];
            sampleG += data[p + 1];
            sampleB += data[p + 2];
            sampleCount += 1;
          }
        };

        const validLeft = Math.max(0, Math.ceil(clipX));
        const validRight = Math.min(targetW - 1, Math.floor(clipX + clipW) - 1);
        const validTop = Math.max(0, Math.ceil(clipY));
        const validBottom = Math.min(targetH - 1, Math.floor(clipY + clipH) - 1);

        for (let x = validLeft; x <= validRight; x += 4) {
          sampleBorderPixel(validTop * targetW + x);
          sampleBorderPixel(validBottom * targetW + x);
        }
        for (let y = validTop; y <= validBottom; y += 4) {
          sampleBorderPixel(y * targetW + validLeft);
          sampleBorderPixel(y * targetW + validRight);
        }

        const bgR = sampleCount > 0 ? sampleR / sampleCount : 235;
        const bgG = sampleCount > 0 ? sampleG / sampleCount : 246;
        const bgB = sampleCount > 0 ? sampleB / sampleCount : 252;

        const visited = new Uint8Array(total);
        const bgMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isBackgroundColor = (r: number, g: number, b: number, refR: number, refG: number, refB: number) => {
          const lum = luminance(r, g, b);
          if (lum < 176) return false;
          const distBase = rgbDist(r, g, b, bgR, bgG, bgB);
          const distLocal = rgbDist(r, g, b, refR, refG, refB);
          // Match uniform card backdrop & smooth light sky gradients without crossing bright cartoon fur
          return distLocal <= 20 && distBase <= 62;
        };

        const trySeed = (idx: number) => {
          if (idx < 0 || idx >= total || visited[idx]) return;
          const p = idx * 4;
          const a = data[p + 3];
          if (a < 25 || isBackgroundColor(data[p], data[p + 1], data[p + 2], bgR, bgG, bgB)) {
            visited[idx] = 1;
            bgMask[idx] = 1;
            queue[tail++] = idx;
          }
        };

        // Seed top, left, and right canvas edges + transparent clipped border pixels.
        // Avoid seeding the middle of the bottom edge where light paws/bellies may touch crop bounds.
        for (let x = 0; x < targetW; x += 1) {
          trySeed(x);
        }
        for (let y = 0; y < targetH; y += 1) {
          trySeed(y * targetW);
          trySeed(y * targetW + (targetW - 1));
        }
        for (let i = 0; i < total; i += 1) {
          if (data[i * 4 + 3] < 25 && !visited[i]) {
            visited[i] = 1;
            bgMask[i] = 1;
            queue[tail++] = i;
          }
        }

        while (head < tail) {
          const cur = queue[head++];
          const cp = cur * 4;
          const cr = data[cp + 3] < 25 ? bgR : data[cp];
          const cg = data[cp + 3] < 25 ? bgG : data[cp + 1];
          const cb = data[cp + 3] < 25 ? bgB : data[cp + 2];

          const cxPx = cur % targetW;
          const cyPx = (cur - cxPx) / targetW;

          const checkNeighbor = (nIdx: number) => {
            if (visited[nIdx]) return;
            const np = nIdx * 4;
            if (
              data[np + 3] < 25 ||
              isBackgroundColor(data[np], data[np + 1], data[np + 2], cr, cg, cb)
            ) {
              visited[nIdx] = 1;
              bgMask[nIdx] = 1;
              queue[tail++] = nIdx;
            }
          };

          if (cxPx > 0) checkNeighbor(cur - 1);
          if (cxPx < targetW - 1) checkNeighbor(cur + 1);
          if (cyPx > 0) checkNeighbor(cur - targetW);
          if (cyPx < targetH - 1) checkNeighbor(cur + targetW);
        }

        // Paint crisp dark-navy animal silhouette inside foreground mask
        let minX = targetW;
        let minY = targetH;
        let maxX = -1;
        let maxY = -1;

        for (let i = 0; i < total; i += 1) {
          const p = i * 4;
          if (bgMask[i] || data[p + 3] < 25) {
            data[p + 3] = 0;
          } else {
            data[p] = 7;
            data[p + 1] = 57;
            data[p + 2] = 98;
            data[p + 3] = 255;

            const px = i % targetW;
            const py = (i - px) / targetW;
            if (px < minX) minX = px;
            if (py < minY) minY = py;
            if (px > maxX) maxX = px;
            if (py > maxY) maxY = py;
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (maxX <= minX || maxY <= minY) {
          resolve(null);
          return;
        }

        const boxW = maxX - minX + 1;
        const boxH = maxY - minY + 1;
        const sqSize = 144;
        const pad = 12;
        const scale = Math.min((sqSize - pad * 2) / boxW, (sqSize - pad * 2) / boxH);
        const outW = boxW * scale;
        const outH = boxH * scale;
        const outCanvas = document.createElement('canvas');
        outCanvas.width = sqSize;
        outCanvas.height = sqSize;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) {
          resolve(canvas.toDataURL('image/png'));
          return;
        }
        outCtx.drawImage(
          canvas,
          minX,
          minY,
          boxW,
          boxH,
          (sqSize - outW) / 2,
          (sqSize - outH) / 2,
          outW,
          outH,
        );

        const result = outCanvas.toDataURL('image/png');
        silhouetteCache.set(animal.id, result);
        resolve(result);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });

  silhouettePending.set(animal.id, job);
  const res = await job;
  silhouettePending.delete(animal.id);
  return res;
}

const CssFilteredPortraitFallback: React.FC<{ imageUrl: string; crop?: AnimalCrop }> = ({
  imageUrl,
  crop,
}) => {
  if (!crop) {
    return (
      <img
        src={imageUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="w-full h-full object-contain pointer-events-none"
        style={{
          filter: 'brightness(0) contrast(1.5)',
          mixBlendMode: 'multiply',
        }}
      />
    );
  }

  const widthPercent = (1 / crop.widthFrac) * 100;
  const leftPercent = (0.5 - crop.cx / crop.widthFrac) * 100;
  const topPercent = (0.5 - crop.cy * (0.75 / crop.widthFrac)) * 100;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={imageUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{
          position: 'absolute',
          width: `${widthPercent}%`,
          maxWidth: 'none',
          height: 'auto',
          left: `${leftPercent}%`,
          top: `${topPercent}%`,
          clipPath: crop.clipInset ? `inset(${crop.clipInset})` : undefined,
          filter: 'brightness(0) contrast(1.5)',
          mixBlendMode: 'multiply',
        }}
      />
    </div>
  );
};

export const AnimalSilhouette: React.FC<AnimalSilhouetteProps> = ({
  word,
  animalItem,
  className = '',
}) => {
  const animal = animalItem ?? findAnimalByWord(word);
  const imageUrl = animal ? animal.imageUrl || getAssetUrl(animal.assetKey) : '';
  const cachedUrl = animal ? silhouetteCache.get(animal.id) ?? null : null;
  const [generatedState, setGeneratedState] = useState<{ id: string; url: string | null } | null>(
    null,
  );

  const activeUrl =
    cachedUrl ?? (animal && generatedState?.id === animal.id ? generatedState.url : null);

  useEffect(() => {
    let cancelled = false;
    if (!animal || !imageUrl || silhouetteCache.has(animal.id)) {
      return;
    }

    renderSilhouetteDataUrl(animal, imageUrl).then((url) => {
      if (!cancelled) {
        setGeneratedState({ id: animal.id, url });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [animal, imageUrl]);

  if (!animal || !imageUrl) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-silhouette-word={animal.word}
      className={`pwm-silhouette-badge shrink-0 flex items-center justify-center overflow-hidden select-none ${className}`}
    >
      {activeUrl ? (
        <img
          src={activeUrl}
          alt={`Siluet ${animal.translation}`}
          draggable={false}
          className="w-full h-full object-contain pointer-events-none"
        />
      ) : (
        <CssFilteredPortraitFallback imageUrl={imageUrl} crop={animal.crop} />
      )}
    </div>
  );
};
