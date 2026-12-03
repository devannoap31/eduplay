import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NUMBER_ASSETS, preloadImage } from '../assets';
import { NUMBER_LAYOUT, TRACING_CONFIG } from '../constants';
import { TracingMetrics } from '../types';

interface TracingBoardProps {
  number: number;
  disabled?: boolean;
  onComplete: (metrics: TracingMetrics) => void;
  onValidStrokeStart?: () => void;
}

interface SamplePoint {
  x: number;
  y: number;
  compId: number;
}

interface TapDotInfo {
  cx: number;
  cy: number;
  fillRadius: number;
  sampleIndices: number[];
}

interface CachedNumberMask {
  size: number;
  jadiImg: HTMLImageElement;
  allowedMask: Uint8Array;
  samplePoints: SamplePoint[];
  tapDots: Map<number, TapDotInfo>;
  /** Spatial bucket grid for O(1) neighborhood sample lookup. */
  buckets: Map<number, number[]>;
  bucketCols: number;
  cellSize: number;
}

interface SparkleItem {
  id: number;
  x: number;
  y: number;
}

const maskCache = new Map<number, Promise<CachedNumberMask | null>>();

function buildDilatedAllowedMask(alphaMask: Uint8Array, size: number, radius: number): Uint8Array {
  const total = size * size;
  const dist = new Float32Array(total);
  const INF = 1e6;

  for (let i = 0; i < total; i += 1) {
    dist[i] = alphaMask[i] === 1 ? 0 : INF;
  }

  const DIAG = 1.41421356;

  for (let y = 0; y < size; y += 1) {
    const row = y * size;
    const prevRow = (y - 1) * size;
    for (let x = 0; x < size; x += 1) {
      const idx = row + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[idx - 1] + 1);
      if (y > 0) {
        d = Math.min(d, dist[prevRow + x] + 1);
        if (x > 0) d = Math.min(d, dist[prevRow + x - 1] + DIAG);
        if (x < size - 1) d = Math.min(d, dist[prevRow + x + 1] + DIAG);
      }
      dist[idx] = d;
    }
  }

  for (let y = size - 1; y >= 0; y -= 1) {
    const row = y * size;
    const nextRow = (y + 1) * size;
    for (let x = size - 1; x >= 0; x -= 1) {
      const idx = row + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x < size - 1) d = Math.min(d, dist[idx + 1] + 1);
      if (y < size - 1) {
        d = Math.min(d, dist[nextRow + x] + 1);
        if (x > 0) d = Math.min(d, dist[nextRow + x - 1] + DIAG);
        if (x < size - 1) d = Math.min(d, dist[nextRow + x + 1] + DIAG);
      }
      dist[idx] = d;
    }
  }

  const allowed = new Uint8Array(total);
  for (let i = 0; i < total; i += 1) {
    allowed[i] = dist[i] <= radius ? 1 : 0;
  }
  return allowed;
}

interface ComponentStats {
  id: number;
  count: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  sumX: number;
  sumY: number;
}

function labelConnectedComponents(
  alphaMask: Uint8Array,
  size: number,
): { compGrid: Int32Array; tapDots: Map<number, TapDotInfo> } {
  const total = size * size;
  const compGrid = new Int32Array(total);
  const queue = new Int32Array(total);
  const statsList: ComponentStats[] = [];
  let nextId = 1;

  for (let start = 0; start < total; start += 1) {
    if (alphaMask[start] !== 1 || compGrid[start] !== 0) continue;

    const id = nextId++;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    compGrid[start] = id;

    let count = 0;
    let minX = size;
    let minY = size;
    let maxX = 0;
    let maxY = 0;
    let sumX = 0;
    let sumY = 0;

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % size;
      const y = (idx - x) / size;
      count += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      sumX += x;
      sumY += y;

      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= size) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= size) continue;
          const nIdx = ny * size + nx;
          if (alphaMask[nIdx] === 1 && compGrid[nIdx] === 0) {
            compGrid[nIdx] = id;
            queue[tail++] = nIdx;
          }
        }
      }
    }

    if (count >= 40) {
      statsList.push({ id, count, minX, minY, maxX, maxY, sumX, sumY });
    }
  }

  const tapDots = new Map<number, TapDotInfo>();
  if (statsList.length >= 2) {
    const maxCount = Math.max(...statsList.map((s) => s.count));
    for (const st of statsList) {
      if (st.count < maxCount * 0.45) {
        const cx = st.sumX / st.count;
        const cy = st.sumY / st.count;
        const halfDiag = Math.hypot((st.maxX - st.minX) / 2, (st.maxY - st.minY) / 2);
        tapDots.set(st.id, {
          cx,
          cy,
          fillRadius: halfDiag + 26,
          sampleIndices: [],
        });
      }
    }
  }

  return { compGrid, tapDots };
}

function getOrBuildNumberMask(num: number): Promise<CachedNumberMask | null> {
  const cached = maskCache.get(num);
  if (cached) return cached;

  const promise = (async (): Promise<CachedNumberMask | null> => {
    const entry = NUMBER_ASSETS[num];
    if (!entry) return null;
    const jadiImg = await preloadImage(entry.jadi);
    if (!jadiImg) return null;

    const size = TRACING_CONFIG.BOARD_SIZE_PX;
    const layout = NUMBER_LAYOUT[num] ?? { x: 0, y: 0, w: 1 };

    const offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    const ctx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.clearRect(0, 0, size, size);
    const drawSize = layout.w * size;
    ctx.drawImage(jadiImg, layout.x * size, layout.y * size, drawSize, drawSize);

    const imageData = ctx.getImageData(0, 0, size, size).data;
    const alphaMask = new Uint8Array(size * size);

    for (let i = 0; i < size * size; i += 1) {
      alphaMask[i] = imageData[i * 4 + 3] >= TRACING_CONFIG.ALPHA_THRESHOLD ? 1 : 0;
    }

    const allowedMask = buildDilatedAllowedMask(
      alphaMask,
      size,
      TRACING_CONFIG.TOUCH_TOLERANCE_PX,
    );
    const { compGrid, tapDots } = labelConnectedComponents(alphaMask, size);

    const samplePoints: SamplePoint[] = [];
    const step = TRACING_CONFIG.SAMPLE_GRID_STEP_PX;
    const cellSize = TRACING_CONFIG.BRUSH_RADIUS_PX;
    const bucketCols = Math.ceil(size / cellSize);
    const buckets = new Map<number, number[]>();

    for (let y = Math.floor(step / 2); y < size; y += step) {
      for (let x = Math.floor(step / 2); x < size; x += step) {
        const pixelIdx = y * size + x;
        if (alphaMask[pixelIdx] === 1) {
          const compId = compGrid[pixelIdx];
          const sampleIdx = samplePoints.length;
          samplePoints.push({ x, y, compId });

          const dot = tapDots.get(compId);
          if (dot) {
            dot.sampleIndices.push(sampleIdx);
          }

          const bx = Math.floor(x / cellSize);
          const by = Math.floor(y / cellSize);
          const bucketKey = by * bucketCols + bx;
          const list = buckets.get(bucketKey);
          if (list) {
            list.push(sampleIdx);
          } else {
            buckets.set(bucketKey, [sampleIdx]);
          }
        }
      }
    }

    offscreen.width = 0;
    offscreen.height = 0;

    return {
      size,
      jadiImg,
      allowedMask,
      samplePoints,
      tapDots,
      buckets,
      bucketCols,
      cellSize,
    };
  })();

  maskCache.set(num, promise);
  return promise;
}

function createBrushStamp(radius: number): HTMLCanvasElement {
  const diameter = radius * 2;
  const stamp = document.createElement('canvas');
  stamp.width = diameter;
  stamp.height = diameter;
  const ctx = stamp.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(radius, radius, radius * 0.78, radius, radius, radius);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.92, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(radius, radius, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  return stamp;
}

export const TracingBoard: React.FC<TracingBoardProps> = ({
  number,
  disabled = false,
  onComplete,
  onValidStrokeStart,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushStampRef = useRef<HTMLCanvasElement | null>(null);

  const maskRef = useRef<CachedNumberMask | null>(null);
  const coveredRef = useRef<Uint8Array | null>(null);
  const filledTapDotsRef = useRef<Set<number>>(new Set());
  const coveredCountRef = useRef(0);
  const dirtyRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const prevPointRef = useRef<{ x: number; y: number } | null>(null);
  const completedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const strokeCountRef = useRef(0);
  const lastSparkleTimeRef = useRef(0);
  const sparkleIdRef = useRef(0);
  const timeoutsRef = useRef<number[]>([]);

  const [isMaskReady, setIsMaskReady] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isPopPhase, setIsPopPhase] = useState(false);
  const [sparkles, setSparkles] = useState<SparkleItem[]>([]);
  const [debugCoverage, setDebugCoverage] = useState(0);

  const isDebug = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('debug') === '1';
  }, []);

  const entry = NUMBER_ASSETS[number];
  const layout = NUMBER_LAYOUT[number] ?? { x: 0, y: 0, w: 1 };
  const boardSize = TRACING_CONFIG.BOARD_SIZE_PX;

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
  };

  useEffect(() => {
    let active = true;
    const dpr = Math.min(window.devicePixelRatio || 1, TRACING_CONFIG.MAX_CANVAS_DPR);

    completedRef.current = false;
    activePointerIdRef.current = null;
    prevPointRef.current = null;
    startTimeRef.current = null;
    strokeCountRef.current = 0;
    coveredCountRef.current = 0;
    filledTapDotsRef.current = new Set();
    dirtyRef.current = false;

    const displayCanvas = displayCanvasRef.current;
    if (displayCanvas) {
      displayCanvas.width = boardSize * dpr;
      displayCanvas.height = boardSize * dpr;
      const dCtx = displayCanvas.getContext('2d');
      dCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      dCtx?.clearRect(0, 0, boardSize, boardSize);
    }

    const brushCanvas = document.createElement('canvas');
    brushCanvas.width = boardSize * dpr;
    brushCanvas.height = boardSize * dpr;
    const bCtx = brushCanvas.getContext('2d');
    bCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    brushCanvasRef.current = brushCanvas;

    if (!brushStampRef.current) {
      brushStampRef.current = createBrushStamp(TRACING_CONFIG.BRUSH_RADIUS_PX);
    }

    void Promise.all([preloadImage(entry?.garis ?? ''), getOrBuildNumberMask(number)]).then(
      ([, mask]) => {
        if (!active || !mask) return;
        maskRef.current = mask;
        coveredRef.current = new Uint8Array(mask.samplePoints.length);
        setIsMaskReady(true);
      },
    );

    let rafId = 0;
    const renderLoop = () => {
      if (!active) return;
      if (dirtyRef.current) {
        dirtyRef.current = false;
        const dCanvas = displayCanvasRef.current;
        const bCanvas = brushCanvasRef.current;
        const mask = maskRef.current;
        if (dCanvas && bCanvas && mask) {
          const dCtx = dCanvas.getContext('2d');
          if (dCtx) {
            dCtx.save();
            dCtx.setTransform(1, 0, 0, 1, 0, 0);
            dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);
            dCtx.drawImage(bCanvas, 0, 0);
            dCtx.globalCompositeOperation = 'source-in';
            dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const drawSize = layout.w * boardSize;
            dCtx.drawImage(
              mask.jadiImg,
              layout.x * boardSize,
              layout.y * boardSize,
              drawSize,
              drawSize,
            );
            dCtx.restore();
          }
        }
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };
    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
      timeoutsRef.current = [];
      if (brushCanvasRef.current) {
        brushCanvasRef.current.width = 0;
        brushCanvasRef.current.height = 0;
        brushCanvasRef.current = null;
      }
      if (displayCanvas) {
        displayCanvas.width = 0;
        displayCanvas.height = 0;
      }
    };
  }, [boardSize, entry?.garis, layout.w, layout.x, layout.y, number]);

  const toLocalPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) / rect.width) * boardSize;
    const y = ((clientY - rect.top) / rect.height) * boardSize;
    return { x, y };
  };

  const isPointAllowed = (x: number, y: number): boolean => {
    const mask = maskRef.current;
    if (!mask) return false;
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= mask.size || iy >= mask.size) return false;
    return mask.allowedMask[iy * mask.size + ix] === 1;
  };

  const stampBrushAt = (x: number, y: number, customRadius?: number) => {
    const bCanvas = brushCanvasRef.current;
    const stamp = brushStampRef.current;
    if (!bCanvas || !stamp) return;
    const bCtx = bCanvas.getContext('2d');
    if (!bCtx) return;
    const r = customRadius ?? TRACING_CONFIG.BRUSH_RADIUS_PX;
    bCtx.drawImage(stamp, x - r, y - r, r * 2, r * 2);
    dirtyRef.current = true;
  };

  const spawnSparkle = (x: number, y: number) => {
    const now = performance.now();
    if (now - lastSparkleTimeRef.current < 90) return;
    lastSparkleTimeRef.current = now;
    const id = ++sparkleIdRef.current;
    setSparkles((prev) => [...prev.slice(-(TRACING_CONFIG.MAX_ACTIVE_SPARKLES - 1)), { id, x, y }]);
    scheduleTimeout(() => {
      setSparkles((prev) => prev.filter((item) => item.id !== id));
    }, 480);
  };

  const markCoverageNear = (x: number, y: number) => {
    const mask = maskRef.current;
    const covered = coveredRef.current;
    if (!mask || !covered || mask.samplePoints.length === 0) return;

    const r = TRACING_CONFIG.BRUSH_RADIUS_PX;
    const rSq = r * r;
    const bx = Math.floor(x / mask.cellSize);
    const by = Math.floor(y / mask.cellSize);
    const touchedTapDotIds = new Set<number>();

    for (let ny = by - 1; ny <= by + 1; ny += 1) {
      if (ny < 0 || ny >= mask.bucketCols) continue;
      for (let nx = bx - 1; nx <= bx + 1; nx += 1) {
        if (nx < 0 || nx >= mask.bucketCols) continue;
        const indices = mask.buckets.get(ny * mask.bucketCols + nx);
        if (!indices) continue;
        for (let k = 0; k < indices.length; k += 1) {
          const idx = indices[k];
          const pt = mask.samplePoints[idx];
          const dx = pt.x - x;
          const dy = pt.y - y;
          if (dx * dx + dy * dy <= rSq) {
            if (mask.tapDots.has(pt.compId)) {
              touchedTapDotIds.add(pt.compId);
            }
            if (covered[idx] === 0) {
              covered[idx] = 1;
              coveredCountRef.current += 1;
            }
          }
        }
      }
    }

    // 1 ketukan saja untuk titik kecil (seperti titik pada angka 10)
    touchedTapDotIds.forEach((compId) => {
      if (filledTapDotsRef.current.has(compId)) return;
      const dot = mask.tapDots.get(compId);
      if (!dot) return;
      filledTapDotsRef.current.add(compId);
      stampBrushAt(dot.cx, dot.cy, dot.fillRadius);
      for (let i = 0; i < dot.sampleIndices.length; i += 1) {
        const sIdx = dot.sampleIndices[i];
        if (covered[sIdx] === 0) {
          covered[sIdx] = 1;
          coveredCountRef.current += 1;
        }
      }
      spawnSparkle(dot.cx, dot.cy);
    });
  };

  const checkCompletion = () => {
    if (completedRef.current) return;
    const mask = maskRef.current;
    if (!mask || mask.samplePoints.length === 0) return;

    const coverage = coveredCountRef.current / mask.samplePoints.length;
    if (isDebug) {
      setDebugCoverage(coverage);
    }

    if (coverage >= TRACING_CONFIG.COMPLETION_COVERAGE_THRESHOLD) {
      completedRef.current = true;
      activePointerIdRef.current = null;
      prevPointRef.current = null;

      const durationMs = startTimeRef.current
        ? Math.max(1, Math.round(performance.now() - startTimeRef.current))
        : 1;

      setIsCompleted(true);
      scheduleTimeout(() => {
        setIsPopPhase(true);
      }, 220);

      scheduleTimeout(() => {
        onComplete({
          durationMs,
          strokeCount: Math.max(1, strokeCountRef.current),
          coverage: Number(coverage.toFixed(4)),
        });
      }, 220 + TRACING_CONFIG.FINAL_POP_DURATION_MS);
    }
  };

  const processSegmentTo = (pt: { x: number; y: number }) => {
    if (!isPointAllowed(pt.x, pt.y)) {
      prevPointRef.current = null;
      return;
    }

    const prev = prevPointRef.current;
    if (!prev) {
      stampBrushAt(pt.x, pt.y);
      markCoverageNear(pt.x, pt.y);
      prevPointRef.current = pt;
      spawnSparkle(pt.x, pt.y);
      return;
    }

    const dx = pt.x - prev.x;
    const dy = pt.y - prev.y;
    const dist = Math.hypot(dx, dy);
    const step = TRACING_CONFIG.INTERPOLATION_STEP_PX;
    const steps = Math.max(1, Math.ceil(dist / step));

    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const ix = prev.x + dx * t;
      const iy = prev.y + dy * t;
      if (isPointAllowed(ix, iy)) {
        stampBrushAt(ix, iy);
        markCoverageNear(ix, iy);
      }
    }

    prevPointRef.current = pt;
    spawnSparkle(pt.x, pt.y);
  };

  const isPalmContact = (e: React.PointerEvent<HTMLDivElement>): boolean => {
    const maxContact = TRACING_CONFIG.PALM_REJECTION_MAX_CONTACT_PX;
    return e.width > maxContact || e.height > maxContact;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || completedRef.current || !isMaskReady) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activePointerIdRef.current !== null) return;
    if (isPalmContact(e)) return;

    const pt = toLocalPoint(e.clientX, e.clientY);
    if (!pt || !isPointAllowed(pt.x, pt.y)) return;

    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = performance.now();
    }
    strokeCountRef.current += 1;
    onValidStrokeStart?.();
    prevPointRef.current = null;
    processSegmentTo(pt);
    checkCompletion();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || completedRef.current) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    if (isPalmContact(e)) return;

    const nativeEvt = e.nativeEvent;
    const coalesced =
      typeof nativeEvt.getCoalescedEvents === 'function' ? nativeEvt.getCoalescedEvents() : null;
    const events = coalesced && coalesced.length > 0 ? coalesced : [nativeEvt];

    let touchedAllowed = false;
    for (let i = 0; i < events.length; i += 1) {
      const pt = toLocalPoint(events[i].clientX, events[i].clientY);
      if (!pt) continue;
      if (isPointAllowed(pt.x, pt.y)) {
        if (startTimeRef.current === null) {
          startTimeRef.current = performance.now();
        }
        touchedAllowed = true;
      }
      processSegmentTo(pt);
    }

    if (touchedAllowed) {
      checkCompletion();
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    prevPointRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if release fails
    }
  };

  if (!entry) return null;

  return (
    <div className="relative flex flex-col items-center justify-center">
      {isDebug && (
        <div className="mb-2 rounded-full bg-slate-900/80 px-5 py-1.5 text-base font-bold text-emerald-300 shadow lg:text-lg">
          DEBUG Angka {number} • Coverage: {Math.round(debugCoverage * 100)}% (Target{' '}
          {Math.round(TRACING_CONFIG.COMPLETION_COVERAGE_THRESHOLD * 100)}%)
        </div>
      )}

      <div
        ref={boardRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDragStart={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        className="relative select-none"
        style={{
          width: 'clamp(420px, 73vh, 740px)',
          height: 'clamp(420px, 73vh, 740px)',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {/* Layer 1: Kerang + Angka Berjejak */}
        <img
          src={entry.garis}
          alt={`Jejak angka ${number}`}
          draggable={false}
          className={`pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-2xl transition-opacity duration-300 select-none ${
            isCompleted ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Debug Mask Overlay (?debug=1) */}
        {isDebug && !isCompleted && (
          <img
            src={entry.jadi}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute opacity-40 hue-rotate-90 select-none"
            style={{
              left: `${layout.x * 100}%`,
              top: `${layout.y * 100}%`,
              width: `${layout.w * 100}%`,
              height: `${layout.w * 100}%`,
            }}
          />
        )}

        {/* Layer 2: Kanvas pengungkapan angka berwarna (source-in) */}
        <canvas
          ref={displayCanvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200 ${
            isCompleted ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Layer 3: Angka jadi penuh saat selesai + efek zoom & kedut smooth */}
        {isCompleted && (
          <img
            src={entry.jadi}
            alt={`Angka ${entry.arabLatin}`}
            draggable={false}
            className={`pointer-events-none absolute object-contain drop-shadow-2xl select-none ${
              isPopPhase ? 'gw-final-pop' : 'opacity-100 transition-opacity duration-200'
            }`}
            style={{
              left: `${layout.x * 100}%`,
              top: `${layout.y * 100}%`,
              width: `${layout.w * 100}%`,
              height: `${layout.w * 100}%`,
            }}
          />
        )}

        {/* Layer 4: Efek kilau sentuh & berkedip halus (transform & opacity saja) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {sparkles.map((sp) => (
            <React.Fragment key={sp.id}>
              <div
                className="gw-reveal-sparkle absolute h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${(sp.x / boardSize) * 100}%`,
                  top: `${(sp.y / boardSize) * 100}%`,
                  background:
                    'radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)',
                }}
              />
              <div
                className="gw-touch-glow absolute h-16 w-16 rounded-full"
                style={{
                  left: `${(sp.x / boardSize) * 100}%`,
                  top: `${(sp.y / boardSize) * 100}%`,
                  background:
                    'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(253,224,71,0.75) 45%, rgba(253,224,71,0) 75%)',
                }}
              />
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
