import { GuidedPathSpec, PathPoint } from './guidedPaths';

export interface StrokeSamplePoint {
  x: number;
  y: number;
  t: number;
  halfWidthPx?: number;
}

export interface CompiledStrokeStep {
  kind: 'stroke';
  samples: StrokeSamplePoint[];
  totalLengthPx: number;
}

export interface CompiledDotStep {
  kind: 'dot';
  cx: number;
  cy: number;
  r: number;
}

export type CompiledGuidedStep = CompiledStrokeStep | CompiledDotStep;

export interface CompiledMarker {
  id: string;
  label: number;
  /** Posisi luar garis untuk merender badge angka agar tidak menutup jalur menulis. */
  x: number;
  y: number;
  /** Posisi jangkar pada jalur untuk menentukan status terlewati. */
  anchorX: number;
  anchorY: number;
  stepIdx: number;
  t: number;
  isDot: boolean;
}

export interface CompiledGuidedPath {
  steps: CompiledGuidedStep[];
  markers: CompiledMarker[];
  /** Untuk setiap stroke stepIdx: 101 bucket (0..100). Untuk setiap dot stepIdx: 1 bucket [0]. */
  stepBuckets: number[][][];
  /** Indeks step pemilik setiap piksel (-1 bila transparan). */
  pixelStepOwner: Int16Array;
  /** Posisi t ter-normalisasi (0..1) di garis tengah pemilik piksel. */
  pixelOwnerT: Float32Array;
}

const SAMPLE_SPACING_PX = 4;

const RADIAL_DIRS: ReadonlyArray<[number, number]> = Array.from({ length: 16 }, (_, idx) => {
  const angle = (idx * Math.PI * 2) / 16;
  return [Math.cos(angle), Math.sin(angle)];
});

function measureLocalHalfWidth(
  alphaMask: Uint8Array,
  boardSize: number,
  cx: number,
  cy: number,
  maxSearchPx = 58,
): number {
  const distances = new Int16Array(RADIAL_DIRS.length);
  for (let d = 0; d < RADIAL_DIRS.length; d += 1) {
    const [dx, dy] = RADIAL_DIRS[d];
    let edgeDist = maxSearchPx;
    for (let r = 4; r <= maxSearchPx; r += 2) {
      const px = Math.round(cx + dx * r);
      const py = Math.round(cy + dy * r);
      if (px < 0 || px >= boardSize || py < 0 || py >= boardSize || alphaMask[py * boardSize + px] === 0) {
        edgeDist = r;
        break;
      }
    }
    distances[d] = edgeDist;
  }

  let minHalfDiameter = maxSearchPx;
  const pairCount = RADIAL_DIRS.length / 2;
  for (let d = 0; d < pairCount; d += 1) {
    const halfDiameter = (distances[d] + distances[d + pairCount]) / 2;
    if (halfDiameter < minHalfDiameter) {
      minHalfDiameter = halfDiameter;
    }
  }
  return Math.max(30, Math.min(maxSearchPx, Math.round(minHalfDiameter + 8)));
}

export function densifyPolyline(points: readonly PathPoint[], boardSize: number): {
  samples: StrokeSamplePoint[];
  totalLengthPx: number;
} {
  if (points.length === 0) {
    return { samples: [], totalLengthPx: 0 };
  }

  const scaled = points.map((pt) => ({ x: pt.x * boardSize, y: pt.y * boardSize }));
  const raw: { x: number; y: number; cumDist: number }[] = [
    { x: scaled[0].x, y: scaled[0].y, cumDist: 0 },
  ];
  let cumDist = 0;

  for (let i = 1; i < scaled.length; i += 1) {
    const a = scaled[i - 1];
    const b = scaled[i];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    if (segLen < 0.5) continue;
    const subdivisions = Math.max(1, Math.ceil(segLen / SAMPLE_SPACING_PX));
    for (let s = 1; s <= subdivisions; s += 1) {
      const ratio = s / subdivisions;
      const nx = a.x + (b.x - a.x) * ratio;
      const ny = a.y + (b.y - a.y) * ratio;
      const prev = raw[raw.length - 1];
      cumDist += Math.hypot(nx - prev.x, ny - prev.y);
      raw.push({ x: nx, y: ny, cumDist });
    }
  }

  const totalLengthPx = Math.max(1, cumDist);
  const samples: StrokeSamplePoint[] = raw.map((pt) => ({
    x: pt.x,
    y: pt.y,
    t: Math.min(1, pt.cumDist / totalLengthPx),
  }));

  return { samples, totalLengthPx };
}

/**
 * Menandai komponen piksel terhubung (8-tetangga) pada `alphaMask` sehingga pulau titik (nuqtah)
 * terpisah mutlak dari badan garis dan tidak pernah menerima bercak dari langkah stroke.
 */
function labelConnectedComponents(
  alphaMask: Uint8Array,
  boardSize: number,
): { compIds: Int32Array; compCount: number } {
  const total = boardSize * boardSize;
  const compIds = new Int32Array(total);
  compIds.fill(-1);
  const queue = new Int32Array(total);
  let compCount = 0;

  for (let start = 0; start < total; start += 1) {
    if (alphaMask[start] !== 1 || compIds[start] !== -1) continue;

    const cid = compCount;
    compCount += 1;
    compIds[start] = cid;
    let head = 0;
    let tail = 0;
    queue[tail] = start;
    tail += 1;

    while (head < tail) {
      const idx = queue[head];
      head += 1;
      const cx = idx % boardSize;
      const cy = (idx - cx) / boardSize;

      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = cy + dy;
        if (ny < 0 || ny >= boardSize) continue;
        const rowOff = ny * boardSize;
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const nx = cx + dx;
          if (nx < 0 || nx >= boardSize) continue;
          const nIdx = rowOff + nx;
          if (alphaMask[nIdx] === 1 && compIds[nIdx] === -1) {
            compIds[nIdx] = cid;
            queue[tail] = nIdx;
            tail += 1;
          }
        }
      }
    }
  }

  return { compIds, compCount };
}

/**
 * Mengompilasi stroke, titik (dot), posisi angka di luar tepi garis, dan kepemilikan piksel Voronoi + komponen
 * sehingga garis sejajar maupun titik yang berdekatan tidak pernah bocor/ternoda satu sama lain.
 */
export function compileGuidedPath(
  spec: GuidedPathSpec,
  alphaMask: Uint8Array,
  boardSize: number,
): CompiledGuidedPath {
  const steps: CompiledGuidedStep[] = [];
  const markers: CompiledMarker[] = [];
  let nextMarkerLabel = 1;

  spec.strokes.forEach((strokeSpec, sIdx) => {
    const stepIdx = steps.length;
    const { samples, totalLengthPx } = densifyPolyline(strokeSpec.points, boardSize);
    for (let i = 0; i < samples.length; i += 1) {
      samples[i].halfWidthPx = measureLocalHalfWidth(alphaMask, boardSize, samples[i].x, samples[i].y);
    }
    steps.push({ kind: 'stroke', samples, totalLengthPx });

    strokeSpec.markers.forEach((m, mIdx) => {
      const mx = m.at.x * boardSize;
      const my = m.at.y * boardSize;
      let bestT = 0;
      let bestDistSq = Infinity;
      for (let i = 0; i < samples.length; i += 1) {
        const dx = samples[i].x - mx;
        const dy = samples[i].y - my;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestT = samples[i].t;
        }
      }
      markers.push({
        id: `s-${sIdx}-m-${mIdx}`,
        label: nextMarkerLabel,
        x: m.badge.x,
        y: m.badge.y,
        anchorX: m.at.x,
        anchorY: m.at.y,
        stepIdx,
        t: bestT,
        isDot: false,
      });
      nextMarkerLabel += 1;
    });
  });

  spec.dots.forEach((d, dIdx) => {
    const stepIdx = steps.length;
    steps.push({
      kind: 'dot',
      cx: d.cx * boardSize,
      cy: d.cy * boardSize,
      r: d.r * boardSize,
    });
    markers.push({
      id: `d-${dIdx}`,
      label: nextMarkerLabel,
      x: d.badge.x,
      y: d.badge.y,
      anchorX: d.cx,
      anchorY: d.cy,
      stepIdx,
      t: 0,
      isDot: true,
    });
    nextMarkerLabel += 1;
  });

  const stepBuckets: number[][][] = steps.map((step) =>
    step.kind === 'stroke'
      ? Array.from({ length: 101 }, () => [])
      : [[]],
  );
  const pixelStepOwner = new Int16Array(boardSize * boardSize);
  pixelStepOwner.fill(-1);
  const pixelOwnerT = new Float32Array(boardSize * boardSize);

  const { compIds, compCount } = labelConnectedComponents(alphaMask, boardSize);
  const compHasStroke = new Uint8Array(compCount);
  const hasAnyDot = steps.some((s) => s.kind === 'dot');

  // Tandai komponen mana saja yang benar-benar dilalui garis tengah stroke
  for (let sIdx = 0; sIdx < steps.length; sIdx += 1) {
    const st = steps[sIdx];
    if (st.kind !== 'stroke') continue;
    for (let k = 0; k < st.samples.length; k += 1) {
      const sx = Math.round(st.samples[k].x);
      const sy = Math.round(st.samples[k].y);
      for (let oy = -3; oy <= 3; oy += 1) {
        const ny = sy + oy;
        if (ny < 0 || ny >= boardSize) continue;
        for (let ox = -3; ox <= 3; ox += 1) {
          const nx = sx + ox;
          if (nx < 0 || nx >= boardSize) continue;
          const cid = compIds[ny * boardSize + nx];
          if (cid !== -1) {
            compHasStroke[cid] = 1;
          }
        }
      }
    }
  }

  for (let y = 0; y < boardSize; y += 1) {
    const rowOffset = y * boardSize;
    for (let x = 0; x < boardSize; x += 1) {
      const pixelIdx = rowOffset + x;
      if (alphaMask[pixelIdx] !== 1) continue;

      const cid = compIds[pixelIdx];
      const isIsolatedDotComponent = hasAnyDot && cid !== -1 && compHasStroke[cid] === 0;

      // Cari titik (dot) terdekat
      let bestDotStep = -1;
      let bestDotDistSq = Infinity;
      for (let sIdx = 0; sIdx < steps.length; sIdx += 1) {
        const st = steps[sIdx];
        if (st.kind !== 'dot') continue;
        const dx = x - st.cx;
        const dy = y - st.cy;
        const dSq = dx * dx + dy * dy;
        if (isIsolatedDotComponent) {
          if (dSq < bestDotDistSq) {
            bestDotDistSq = dSq;
            bestDotStep = sIdx;
          }
        } else {
          const maxDotR = st.r * 1.45;
          if (dSq <= maxDotR * maxDotR && dSq < bestDotDistSq) {
            bestDotDistSq = dSq;
            bestDotStep = sIdx;
          }
        }
      }

      // Pulau titik terpisah mutlak masuk bucket titik — mustahil ternoda saat menulis stroke
      if (isIsolatedDotComponent && bestDotStep !== -1) {
        stepBuckets[bestDotStep][0].push(pixelIdx);
        pixelStepOwner[pixelIdx] = bestDotStep;
        pixelOwnerT[pixelIdx] = 0;
        continue;
      }

      // Cari sampel stroke terdekat
      let bestStep = -1;
      let bestT = 0;
      let bestDistSq = Infinity;
      for (let sIdx = 0; sIdx < steps.length; sIdx += 1) {
        const st = steps[sIdx];
        if (st.kind !== 'stroke') continue;
        const { samples } = st;
        for (let k = 0; k < samples.length; k += 1) {
          const dx = x - samples[k].x;
          const dy = y - samples[k].y;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestStep = sIdx;
            bestT = samples[k].t;
          }
        }
      }

      if (bestDotStep !== -1 && bestDotDistSq <= bestDistSq) {
        stepBuckets[bestDotStep][0].push(pixelIdx);
        pixelStepOwner[pixelIdx] = bestDotStep;
        pixelOwnerT[pixelIdx] = 0;
      } else if (bestStep !== -1) {
        const bucketIdx = Math.min(100, Math.max(0, Math.round(bestT * 100)));
        stepBuckets[bestStep][bucketIdx].push(pixelIdx);
        pixelStepOwner[pixelIdx] = bestStep;
        pixelOwnerT[pixelIdx] = bestT;
      }
    }
  }

  return { steps, markers, stepBuckets, pixelStepOwner, pixelOwnerT };
}

export interface AdvanceStrokeResult {
  accepted: boolean;
  nextIdx: number;
  finishedStroke: boolean;
}

/**
 * Memeriksa apakah sentuhan awal/lanjutan menyentuh ujung aktif garis (tanpa perlu mengenai titik kuning kecil),
 * namun tetap menolak jika anak melompat ke tengah atau ujung garis di luar urutan.
 */
export function isWithinStrokeStartOrResumeWindow(
  samples: readonly StrokeSamplePoint[],
  frontierIdx: number,
  ptX: number,
  ptY: number,
  snapRadiusPx: number,
): boolean {
  if (samples.length === 0) return false;
  const maxR2 = snapRadiusPx * snapRadiusPx;

  if (frontierIdx <= 2) {
    // Saat langkah baru mulai: terima sentuhan di area ujung awal garis (t <= 0.14)
    for (let i = 0; i < samples.length; i += 1) {
      if (samples[i].t > 0.14 && i > 8) break;
      const dx = ptX - samples[i].x;
      const dy = ptY - samples[i].y;
      if (dx * dx + dy * dy <= maxR2) return true;
    }
    return false;
  }

  // Saat melanjutkan garis yang terjeda: terima sentuhan di sekitar ujung yang sudah terwarnai
  const winStart = Math.max(0, frontierIdx - 12);
  const winEnd = Math.min(samples.length - 1, frontierIdx + 8);
  for (let i = winStart; i <= winEnd; i += 1) {
    const dx = ptX - samples[i].x;
    const dy = ptY - samples[i].y;
    if (dx * dx + dy * dy <= maxR2) return true;
  }
  return false;
}

/**
 * Kemajuan garis berurutan sepanjang polyline aktif:
 * - Hanya mencari jendela maju lokal (`maxAdvancePx`) agar anak tidak bisa mewarnai meloncat-loncat.
 * - Menolak titik di luar `wallRadiusPx` dari garis tengah jalur.
 */
export function advanceStrokeFrontier(
  samples: readonly StrokeSamplePoint[],
  frontierIdx: number,
  ptX: number,
  ptY: number,
  wallRadiusPx: number,
  maxAdvancePx = 24,
): AdvanceStrokeResult {
  if (samples.length === 0) {
    return { accepted: false, nextIdx: frontierIdx, finishedStroke: false };
  }

  const maxStepIndices = Math.max(6, Math.ceil(maxAdvancePx / SAMPLE_SPACING_PX));
  const searchStart = Math.max(0, frontierIdx - 4);
  const searchEnd = Math.min(samples.length - 1, frontierIdx + maxStepIndices);

  let bestIdx = frontierIdx;
  let bestDistSq = Infinity;
  for (let i = searchStart; i <= searchEnd; i += 1) {
    const dx = ptX - samples[i].x;
    const dy = ptY - samples[i].y;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }

  if (bestDistSq > wallRadiusPx * wallRadiusPx) {
    return { accepted: false, nextIdx: frontierIdx, finishedStroke: false };
  }

  const nextIdx = Math.max(frontierIdx, bestIdx);
  const finishedStroke =
    nextIdx >= samples.length - 3 || (samples[nextIdx]?.t ?? 0) >= 0.94;

  return {
    accepted: true,
    nextIdx: finishedStroke ? samples.length - 1 : nextIdx,
    finishedStroke,
  };
}

/**
 * Memeriksa apakah ketukan jari tepat mengenai satu titik (dot) aktif tanpa bocor ke titik tetangga.
 */
export function isDotTapHit(
  steps: readonly CompiledGuidedStep[],
  activeDotStepIdx: number,
  ptX: number,
  ptY: number,
  minTapRadiusPx = 42,
): boolean {
  const target = steps[activeDotStepIdx];
  if (!target || target.kind !== 'dot') return false;

  const targetRadius = Math.max(target.r * 1.45, minTapRadiusPx);
  const dx = ptX - target.cx;
  const dy = ptY - target.cy;
  const targetDistSq = dx * dx + dy * dy;
  if (targetDistSq > targetRadius * targetRadius) return false;

  for (let i = 0; i < steps.length; i += 1) {
    if (i === activeDotStepIdx) continue;
    const other = steps[i];
    if (other.kind !== 'dot') continue;
    const odx = ptX - other.cx;
    const ody = ptY - other.cy;
    if (odx * odx + ody * ody + 12 < targetDistSq) {
      return false;
    }
  }

  return true;
}

/**
 * Menghasilkan daftar titik segmen di depan frontier saat ini (dalam koordinat SVG 0..100)
 * untuk menampilkan animasi panah penunjuk arah menulis yang bergerak mengikuti lengkungan huruf/angka.
 */
export function getUpcomingGuidePoints(
  samples: readonly StrokeSamplePoint[],
  frontierIdx: number,
  boardSize: number,
  maxSpanPx = 155,
): PathPoint[] {
  if (samples.length < 2 || frontierIdx >= samples.length - 1) return [];
  const startIdx = Math.max(0, Math.min(samples.length - 2, frontierIdx));
  const maxStep = Math.max(6, Math.ceil(maxSpanPx / SAMPLE_SPACING_PX));
  const endIdx = Math.min(samples.length - 1, startIdx + maxStep);

  const pts: PathPoint[] = [];
  for (let i = startIdx; i <= endIdx; i += 1) {
    pts.push({
      x: Number(((samples[i].x / boardSize) * 100).toFixed(2)),
      y: Number(((samples[i].y / boardSize) * 100).toFixed(2)),
    });
  }
  return pts.length >= 2 ? pts : [];
}

/**
 * Mengungkapkan piksel gambar jadi dengan kuas kapsul membulat & tepi lembut seperti efek jelly
 * di sepanjang sampel stroke aktif [fromIdx .. toIdx], sekaligus mengunci agar tidak bocor
 * ke titik (dot) maupun segmen garis sejajar/di luar urutan.
 */
export function stampSmoothJellyBrush(
  compiled: CompiledGuidedPath,
  revealAlpha: Uint8Array,
  srcRgba: Uint8ClampedArray,
  dstRgba: Uint8ClampedArray,
  boardSize: number,
  stepIdx: number,
  fromIdx: number,
  toIdx: number,
  brushRadiusPx = 56,
  featherPx = 2,
): number {
  const step = compiled.steps[stepIdx];
  if (!step || step.kind !== 'stroke' || step.samples.length === 0) return 0;

  const { samples } = step;
  const start = Math.max(0, Math.min(samples.length - 1, fromIdx));
  const end = Math.max(start, Math.min(samples.length - 1, toIdx));
  let newlyRevealed = 0;

  for (let i = start; i <= end; i += 1) {
    const smp = samples[i];
    const localR = Math.min(brushRadiusPx, smp.halfWidthPx ?? brushRadiusPx);
    const rSq = localR * localR;
    const coreCrossingRSq = localR * 0.42 * (localR * 0.42);
    const junctionRSq = localR * 0.72 * (localR * 0.72);
    const innerCoreR = Math.max(1, localR - featherPx);
    const forwardTAllowance = Math.min(0.06, (localR * 0.45) / Math.max(1, step.totalLengthPx));

    const minX = Math.max(0, Math.floor(smp.x - localR));
    const maxX = Math.min(boardSize - 1, Math.ceil(smp.x + localR));
    const minY = Math.max(0, Math.floor(smp.y - localR));
    const maxY = Math.min(boardSize - 1, Math.ceil(smp.y + localR));

    for (let y = minY; y <= maxY; y += 1) {
      const dy = y - smp.y;
      const dySq = dy * dy;
      const rowOffset = y * boardSize;

      for (let x = minX; x <= maxX; x += 1) {
        const dx = x - smp.x;
        const dSq = dx * dx + dySq;
        if (dSq > rSq) continue;

        const pixelIdx = rowOffset + x;
        const owner = compiled.pixelStepOwner[pixelIdx];
        if (owner === -1) continue;

        const ownerStep = compiled.steps[owner];
        if (!ownerStep || ownerStep.kind === 'dot') continue;

        if (owner === stepIdx) {
          // Cegah kebocoran ke segmen garis jauh di depan (seperti Mim bawah atau Shad atas),
          // namun biarkan inti pusat sentuhan (coreCrossingRSq) mulus di persilangan sendiri dan ujung lingkaran tetap bulat
          if (compiled.pixelOwnerT[pixelIdx] > smp.t + forwardTAllowance && dSq > coreCrossingRSq) {
            continue;
          }
        } else if (dSq > junctionRSq) {
          continue;
        }

        const dist = Math.sqrt(dSq);
        let targetAlpha = 255;
        if (dist > innerCoreR) {
          const u = Math.max(0, Math.min(1, (localR - dist) / featherPx));
          targetAlpha = Math.round(255 * u * u * (3 - 2 * u));
        }

        if (targetAlpha > revealAlpha[pixelIdx]) {
          if (revealAlpha[pixelIdx] === 0) {
            newlyRevealed += 1;
          }
          revealAlpha[pixelIdx] = targetAlpha;
          const p4 = pixelIdx * 4;
          dstRgba[p4] = srcRgba[p4];
          dstRgba[p4 + 1] = srcRgba[p4 + 1];
          dstRgba[p4 + 2] = srcRgba[p4 + 2];
          dstRgba[p4 + 3] = Math.round((srcRgba[p4 + 3] * targetAlpha) / 255);
        }
      }
    }
  }

  return newlyRevealed;
}
