import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getTracingAssetEntry, preloadImage } from '../assets';
import { audioManager } from '../audio/AudioManager';
import { HIJAIYAH_LAYOUT, HIJAIYAH_TRACING_CONFIG, NUMBER_LAYOUT, TRACING_CONFIG } from '../constants';
import { GuidedWritingMode, TracingMetrics } from '../types';
import { getGuidedPathSpec } from '../utils/guidedPaths';
import {
  CompiledGuidedPath,
  CompiledGuidedStep,
  CompiledMarker,
  advanceStrokeFrontier,
  compileGuidedPath,
  getUpcomingGuidePoints,
  isDotTapHit,
  isWithinStrokeStartOrResumeWindow,
  stampSmoothJellyBrush,
} from '../utils/guidedTracingEngine';

interface TracingBoardProps {
  mode?: GuidedWritingMode;
  number: number;
  disabled?: boolean;
  compact?: boolean;
  onComplete: (metrics: TracingMetrics) => void;
  onRevealComplete?: () => void;
  onValidStrokeStart?: () => void;
}

interface CachedNumberMask {
  size: number;
  jadiImg: HTMLImageElement;
  jadiRgba: Uint8ClampedArray;
  guided: CompiledGuidedPath;
  totalPixels: number;
  originXPct: number;
  originYPct: number;
}

interface SparkleItem {
  id: number;
  x: number;
  y: number;
}

const DEFAULT_LAYOUT = { x: 0, y: 0, w: 1 } as const;

const maskCache = new Map<string, Promise<CachedNumberMask | null>>();

function getOrBuildNumberMask(
  mode: GuidedWritingMode,
  num: number,
): Promise<CachedNumberMask | null> {
  const cacheKey = `${mode}:${num}`;
  const cached = maskCache.get(cacheKey);
  if (cached) return cached;

  const cfg = mode === 'hijaiyah' ? HIJAIYAH_TRACING_CONFIG : TRACING_CONFIG;

  const promise = (async (): Promise<CachedNumberMask | null> => {
    const entry = getTracingAssetEntry(mode, num);
    const spec = getGuidedPathSpec(mode, num);
    if (!entry || !spec) return null;

    const jadiImg = await preloadImage(entry.jadi);
    if (!jadiImg) return null;

    const size = cfg.BOARD_SIZE_PX;
    const layout =
      mode === 'hijaiyah'
        ? (HIJAIYAH_LAYOUT[num] ?? DEFAULT_LAYOUT)
        : (NUMBER_LAYOUT[num] ?? DEFAULT_LAYOUT);

    const offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    const ctx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.clearRect(0, 0, size, size);
    const drawSize = layout.w * size;
    ctx.drawImage(jadiImg, layout.x * size, layout.y * size, drawSize, drawSize);

    const imageData = ctx.getImageData(0, 0, size, size);
    const jadiRgba = new Uint8ClampedArray(imageData.data);
    const alphaMask = new Uint8Array(size * size);
    let minPxX: number = size;
    let maxPxX = -1;
    let minPxY: number = size;
    let maxPxY = -1;

    for (let i = 0; i < size * size; i += 1) {
      const isOpaque = jadiRgba[i * 4 + 3] >= cfg.ALPHA_THRESHOLD ? 1 : 0;
      alphaMask[i] = isOpaque;
      if (isOpaque === 1) {
        const px = i % size;
        const py = (i - px) / size;
        if (px < minPxX) minPxX = px;
        if (px > maxPxX) maxPxX = px;
        if (py < minPxY) minPxY = py;
        if (py > maxPxY) maxPxY = py;
      }
    }

    const glyphCenterX = maxPxX >= minPxX ? (minPxX + maxPxX) / 2 : size / 2;
    const glyphCenterY = maxPxY >= minPxY ? (minPxY + maxPxY) / 2 : size / 2;
    const originXPct = ((glyphCenterX - layout.x * size) / Math.max(1, drawSize)) * 100;
    const originYPct = ((glyphCenterY - layout.y * size) / Math.max(1, drawSize)) * 100;

    const guided = compileGuidedPath(spec, alphaMask, size);
    let totalPixels = 0;
    for (let s = 0; s < guided.stepBuckets.length; s += 1) {
      const buckets = guided.stepBuckets[s];
      for (let b = 0; b < buckets.length; b += 1) {
        totalPixels += buckets[b].length;
      }
    }

    offscreen.width = 0;
    offscreen.height = 0;

    return {
      size,
      jadiImg,
      jadiRgba,
      guided,
      totalPixels: Math.max(1, totalPixels),
      originXPct,
      originYPct,
    };
  })();

  maskCache.set(cacheKey, promise);
  return promise;
}

export const TracingBoard: React.FC<TracingBoardProps> = ({
  mode = 'angka',
  number,
  disabled = false,
  compact = false,
  onComplete,
  onRevealComplete,
  onValidStrokeStart,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealImgDataRef = useRef<ImageData | null>(null);
  const revealAlphaRef = useRef<Uint8Array | null>(null);
  const unlockedBucketRef = useRef<number[]>([]);
  const revealedPixelsRef = useRef(0);

  const maskRef = useRef<CachedNumberMask | null>(null);
  const activeStepRef = useRef(0);
  const frontierIdxRef = useRef(0);
  const prevPointerPtRef = useRef<{ x: number; y: number } | null>(null);
  const downPointerPtRef = useRef<{ x: number; y: number } | null>(null);
  const hasDraggedStrokeRef = useRef(false);
  const dirtyRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const strokeCountRef = useRef(0);
  const lastSparkleTimeRef = useRef(0);
  const lastGlideSfxTimeRef = useRef(0);
  const lastGlidePtRef = useRef<{ x: number; y: number } | null>(null);
  const lastUiTRef = useRef(0);
  const lastHintTimeRef = useRef(0);
  const sparkleIdRef = useRef(0);
  const timeoutsRef = useRef<number[]>([]);

  const [isMaskReady, setIsMaskReady] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isPopPhase, setIsPopPhase] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [sparkles, setSparkles] = useState<SparkleItem[]>([]);
  const [debugCoverage, setDebugCoverage] = useState(0);
  const [markers, setMarkers] = useState<CompiledMarker[]>([]);
  const [compiledSteps, setCompiledSteps] = useState<CompiledGuidedStep[]>([]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [frontierIdxState, setFrontierIdxState] = useState(0);
  const [frontierT, setFrontierT] = useState(0);
  const [nudgeTick, setNudgeTick] = useState(0);
  const [originCenter, setOriginCenter] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const isDebug = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('debug') === '1';
  }, []);

  const cfg = mode === 'hijaiyah' ? HIJAIYAH_TRACING_CONFIG : TRACING_CONFIG;
  const entry = getTracingAssetEntry(mode, number);
  const layout =
    mode === 'hijaiyah'
      ? (HIJAIYAH_LAYOUT[number] ?? DEFAULT_LAYOUT)
      : (NUMBER_LAYOUT[number] ?? DEFAULT_LAYOUT);
  const boardSize = cfg.BOARD_SIZE_PX;

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
  };

  useEffect(() => {
    let active = true;
    const dpr = Math.min(window.devicePixelRatio || 1, cfg.MAX_CANVAS_DPR);

    completedRef.current = false;
    activePointerIdRef.current = null;
    prevPointerPtRef.current = null;
    downPointerPtRef.current = null;
    hasDraggedStrokeRef.current = false;
    activeStepRef.current = 0;
    frontierIdxRef.current = 0;
    revealedPixelsRef.current = 0;
    startTimeRef.current = null;
    strokeCountRef.current = 0;
    lastUiTRef.current = 0;
    dirtyRef.current = false;

    const displayCanvas = displayCanvasRef.current;
    if (displayCanvas) {
      displayCanvas.width = boardSize * dpr;
      displayCanvas.height = boardSize * dpr;
      const dCtx = displayCanvas.getContext('2d');
      dCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      dCtx?.clearRect(0, 0, boardSize, boardSize);
    }

    const revealCanvas = document.createElement('canvas');
    revealCanvas.width = boardSize;
    revealCanvas.height = boardSize;
    const rCtx = revealCanvas.getContext('2d');
    if (rCtx) {
      revealImgDataRef.current = rCtx.createImageData(boardSize, boardSize);
    }
    revealAlphaRef.current = new Uint8Array(boardSize * boardSize);
    lastGlidePtRef.current = null;
    revealCanvasRef.current = revealCanvas;

    void Promise.all([preloadImage(entry?.garis ?? ''), getOrBuildNumberMask(mode, number)]).then(
      ([, mask]) => {
        if (!active || !mask) return;
        maskRef.current = mask;
        unlockedBucketRef.current = mask.guided.steps.map(() => -1);
        setMarkers(mask.guided.markers);
        setCompiledSteps(mask.guided.steps);
        setOriginCenter({ x: mask.originXPct, y: mask.originYPct });
        setActiveStepIdx(0);
        setFrontierIdxState(0);
        setFrontierT(0);
        setIsDragging(false);
        setIsMaskReady(true);
      },
    );

    let rafId = 0;
    const renderLoop = () => {
      if (!active) return;
      if (dirtyRef.current) {
        dirtyRef.current = false;
        const dCanvas = displayCanvasRef.current;
        const rCanvas = revealCanvasRef.current;
        const rImgData = revealImgDataRef.current;
        if (dCanvas && rCanvas && rImgData) {
          const rCtxCurrent = rCanvas.getContext('2d');
          const dCtx = dCanvas.getContext('2d');
          if (rCtxCurrent && dCtx) {
            rCtxCurrent.putImageData(rImgData, 0, 0);
            dCtx.save();
            dCtx.setTransform(1, 0, 0, 1, 0, 0);
            dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);
            dCtx.drawImage(rCanvas, 0, 0, dCanvas.width, dCanvas.height);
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
      if (revealCanvasRef.current) {
        revealCanvasRef.current.width = 0;
        revealCanvasRef.current.height = 0;
        revealCanvasRef.current = null;
      }
      revealImgDataRef.current = null;
      revealAlphaRef.current = null;
      if (displayCanvas) {
        displayCanvas.width = 0;
        displayCanvas.height = 0;
      }
    };
  }, [boardSize, cfg.MAX_CANVAS_DPR, entry?.garis, mode, number]);

  const toLocalPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) / rect.width) * boardSize;
    const y = ((clientY - rect.top) / rect.height) * boardSize;
    return { x, y };
  };

  const spawnSparkle = (x: number, y: number, force = false) => {
    const now = performance.now();
    if (!force && now - lastSparkleTimeRef.current < 90) return;
    lastSparkleTimeRef.current = now;
    const id = ++sparkleIdRef.current;
    setSparkles((prev) => [...prev.slice(-(cfg.MAX_ACTIVE_SPARKLES - 1)), { id, x, y }]);
    scheduleTimeout(() => {
      setSparkles((prev) => prev.filter((item) => item.id !== id));
    }, 480);
  };

  const triggerWrongTouchHint = () => {
    const now = performance.now();
    if (now - lastHintTimeRef.current < 420) return;
    lastHintTimeRef.current = now;
    audioManager.playSfx('traceWrong');
    setNudgeTick((n) => n + 1);
  };

  const playTraceGlideSfx = (x: number, y: number, progressT: number) => {
    const now = performance.now();
    if (now - lastGlideSfxTimeRef.current < 85) return;
    const prev = lastGlidePtRef.current;
    if (prev && Math.hypot(x - prev.x, y - prev.y) < 14) return;
    lastGlideSfxTimeRef.current = now;
    lastGlidePtRef.current = { x, y };
    audioManager.playTraceGlide(progressT);
  };

  const flushStepBucketsUpTo = (stepIdx: number, targetBucket: number) => {
    const mask = maskRef.current;
    const rImgData = revealImgDataRef.current;
    const revealAlpha = revealAlphaRef.current;
    if (!mask || !rImgData) return;

    const buckets = mask.guided.stepBuckets[stepIdx];
    if (!buckets) return;
    const maxIdx = Math.min(buckets.length - 1, targetBucket);
    const prevIdx = unlockedBucketRef.current[stepIdx] ?? -1;
    if (maxIdx <= prevIdx) return;

    const dst = rImgData.data;
    const src = mask.jadiRgba;

    for (let b = prevIdx + 1; b <= maxIdx; b += 1) {
      const pixels = buckets[b];
      for (let k = 0; k < pixels.length; k += 1) {
        const pxIdx = pixels[k];
        const pIdx = pxIdx * 4;
        if (revealAlpha) {
          if (revealAlpha[pxIdx] === 0) {
            revealedPixelsRef.current += 1;
          }
          revealAlpha[pxIdx] = 255;
        } else if (dst[pIdx + 3] === 0) {
          revealedPixelsRef.current += 1;
        }
        dst[pIdx] = src[pIdx];
        dst[pIdx + 1] = src[pIdx + 1];
        dst[pIdx + 2] = src[pIdx + 2];
        dst[pIdx + 3] = src[pIdx + 3];
      }
    }

    unlockedBucketRef.current[stepIdx] = maxIdx;
    dirtyRef.current = true;
  };

  const completeAllSteps = () => {
    if (completedRef.current) return;
    const mask = maskRef.current;
    if (!mask) return;

    for (let s = 0; s < mask.guided.stepBuckets.length; s += 1) {
      flushStepBucketsUpTo(s, mask.guided.stepBuckets[s].length - 1);
    }

    completedRef.current = true;
    activePointerIdRef.current = null;
    prevPointerPtRef.current = null;
    setIsDragging(false);

    const durationMs = startTimeRef.current
      ? Math.max(1, Math.round(performance.now() - startTimeRef.current))
      : 1;
    const finalCoverage = Math.min(1, revealedPixelsRef.current / mask.totalPixels);
    if (isDebug) {
      setDebugCoverage(1);
    }

    setIsCompleted(true);
    onRevealComplete?.();
    scheduleTimeout(() => {
      setIsPopPhase(true);
    }, 80);

    scheduleTimeout(() => {
      onComplete({
        durationMs,
        strokeCount: Math.max(1, strokeCountRef.current),
        coverage: Number(Math.max(0.95, finalCoverage).toFixed(4)),
      });
    }, 80 + cfg.FINAL_POP_DURATION_MS);
  };

  const advanceToNextStep = () => {
    const mask = maskRef.current;
    if (!mask) return;

    const nextStep = activeStepRef.current + 1;
    activeStepRef.current = nextStep;
    frontierIdxRef.current = 0;
    lastUiTRef.current = 0;
    prevPointerPtRef.current = null;
    setActiveStepIdx(nextStep);
    setFrontierIdxState(0);
    setFrontierT(0);

    if (nextStep >= mask.guided.steps.length) {
      completeAllSteps();
    }
  };

  const syncStrokeProgress = (prevIdx: number, nextIdx: number, finishedStroke: boolean) => {
    const mask = maskRef.current;
    const rImgData = revealImgDataRef.current;
    const revealAlpha = revealAlphaRef.current;
    if (!mask || !rImgData || !revealAlpha) return;
    const stepIdx = activeStepRef.current;
    const step = mask.guided.steps[stepIdx];
    if (!step || step.kind !== 'stroke') return;

    frontierIdxRef.current = nextIdx;
    const sample = step.samples[nextIdx];
    const t = finishedStroke ? 1 : (sample?.t ?? 0);

    const painted = stampSmoothJellyBrush(
      mask.guided,
      revealAlpha,
      mask.jadiRgba,
      rImgData.data,
      boardSize,
      stepIdx,
      prevIdx,
      nextIdx,
      cfg.BRUSH_RADIUS_PX,
      2,
    );
    if (painted > 0 || nextIdx > prevIdx) {
      revealedPixelsRef.current += painted;
      dirtyRef.current = true;
    }

    if (!finishedStroke && t > 0.06) {
      flushStepBucketsUpTo(stepIdx, Math.floor((t - 0.05) * 100));
    }

    if (isDebug) {
      setDebugCoverage(revealedPixelsRef.current / mask.totalPixels);
    }

    if (finishedStroke) {
      flushStepBucketsUpTo(stepIdx, mask.guided.stepBuckets[stepIdx].length - 1);
      audioManager.playSfx('traceStep');
      if (sample) {
        spawnSparkle(sample.x, sample.y, true);
      }
      advanceToNextStep();
      return;
    }

    if (sample && nextIdx > prevIdx) {
      playTraceGlideSfx(sample.x, sample.y, t);
    }
    if (sample && Math.abs(t - lastUiTRef.current) >= 0.025) {
      lastUiTRef.current = t;
      setFrontierIdxState(nextIdx);
      setFrontierT(t);
    }
    if (sample) {
      spawnSparkle(sample.x, sample.y);
    }
  };

  const isPalmContact = (e: React.PointerEvent<HTMLDivElement>): boolean => {
    const maxContact = cfg.PALM_REJECTION_MAX_CONTACT_PX;
    return e.width > maxContact || e.height > maxContact;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || completedRef.current || !isMaskReady) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activePointerIdRef.current !== null) return;
    if (isPalmContact(e)) return;

    const mask = maskRef.current;
    if (!mask) return;
    const pt = toLocalPoint(e.clientX, e.clientY);
    if (!pt) return;

    const stepIdx = activeStepRef.current;
    const step = mask.guided.steps[stepIdx];
    if (!step) return;

    if (step.kind === 'dot') {
      if (!isDotTapHit(mask.guided.steps, stepIdx, pt.x, pt.y)) {
        triggerWrongTouchHint();
        return;
      }

      if (startTimeRef.current === null) {
        startTimeRef.current = performance.now();
      }
      strokeCountRef.current += 1;
      onValidStrokeStart?.();
      audioManager.playSfx('traceStep');
      flushStepBucketsUpTo(stepIdx, 0);
      spawnSparkle(step.cx, step.cy, true);
      advanceToNextStep();
      return;
    }

    // Izinkan sentuhan di area ujung awal/lanjutan garis secara nyaman (tidak perlu mengenai titik kecil)
    if (
      !isWithinStrokeStartOrResumeWindow(
        step.samples,
        frontierIdxRef.current,
        pt.x,
        pt.y,
        cfg.START_SNAP_RADIUS_PX,
      )
    ) {
      triggerWrongTouchHint();
      return;
    }

    activePointerIdRef.current = e.pointerId;
    prevPointerPtRef.current = pt;
    downPointerPtRef.current = pt;
    hasDraggedStrokeRef.current = false;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Abaikan jika pointer capture tidak tersedia
    }

    // Pengecualian wajar: bila anak hanya kurang ujung akhir garis (<12% terakhir), 1 ketukan di ujung boleh menuntaskan
    const prevIdx = frontierIdxRef.current;
    const currentT = step.samples[prevIdx]?.t ?? 0;
    if (currentT >= 0.88) {
      const tipAdvance = advanceStrokeFrontier(
        step.samples,
        prevIdx,
        pt.x,
        pt.y,
        cfg.LANE_WALL_RADIUS_PX,
        85,
      );
      if (tipAdvance.accepted && tipAdvance.finishedStroke) {
        hasDraggedStrokeRef.current = true;
        if (startTimeRef.current === null) {
          startTimeRef.current = performance.now();
        }
        strokeCountRef.current += 1;
        onValidStrokeStart?.();
        syncStrokeProgress(prevIdx, tipAdvance.nextIdx, true);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || completedRef.current) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    if (isPalmContact(e)) return;

    const mask = maskRef.current;
    if (!mask) return;
    const step = mask.guided.steps[activeStepRef.current];
    if (!step || step.kind !== 'stroke') return;

    const nativeEvt = e.nativeEvent;
    const coalesced =
      typeof nativeEvt.getCoalescedEvents === 'function' ? nativeEvt.getCoalescedEvents() : null;
    const events = coalesced && coalesced.length > 0 ? coalesced : [nativeEvt];

    for (let i = 0; i < events.length; i += 1) {
      const currentStep = mask.guided.steps[activeStepRef.current];
      if (!currentStep || currentStep.kind !== 'stroke' || completedRef.current) break;

      const pt = toLocalPoint(events[i].clientX, events[i].clientY);
      if (!pt) continue;

      // Wajib menggeret (>= 10px dari titik tekan awal) — ketukan di tempat tidak memajukan garis
      if (!hasDraggedStrokeRef.current) {
        const downPt = downPointerPtRef.current ?? pt;
        if (Math.hypot(pt.x - downPt.x, pt.y - downPt.y) < 10) {
          continue;
        }
      }

      const prevPt = prevPointerPtRef.current ?? pt;
      const moveDist = Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y);
      const subSteps = Math.max(1, Math.ceil(moveDist / 10));

      for (let sub = 1; sub <= subSteps; sub += 1) {
        const activeNow = mask.guided.steps[activeStepRef.current];
        if (!activeNow || activeNow.kind !== 'stroke' || completedRef.current) break;

        const ratio = sub / subSteps;
        const sx = prevPt.x + (pt.x - prevPt.x) * ratio;
        const sy = prevPt.y + (pt.y - prevPt.y) * ratio;

        const prevIdx = frontierIdxRef.current;
        const advanceRes = advanceStrokeFrontier(
          activeNow.samples,
          prevIdx,
          sx,
          sy,
          cfg.LANE_WALL_RADIUS_PX,
        );

        if (!advanceRes.accepted) {
          if (sub === subSteps) {
            triggerWrongTouchHint();
          }
          continue;
        }

        if (!hasDraggedStrokeRef.current) {
          hasDraggedStrokeRef.current = true;
          if (startTimeRef.current === null) {
            startTimeRef.current = performance.now();
          }
          strokeCountRef.current += 1;
          onValidStrokeStart?.();
        }

        if (advanceRes.nextIdx > prevIdx || advanceRes.finishedStroke) {
          syncStrokeProgress(prevIdx, advanceRes.nextIdx, advanceRes.finishedStroke);
        } else if (sub === subSteps) {
          const curSample = activeNow.samples[prevIdx];
          if (curSample) {
            playTraceGlideSfx(curSample.x, curSample.y, curSample.t);
          }
        }
      }

      prevPointerPtRef.current = pt;
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const didDrag = hasDraggedStrokeRef.current;
    activePointerIdRef.current = null;
    prevPointerPtRef.current = null;
    downPointerPtRef.current = null;
    hasDraggedStrokeRef.current = false;
    setIsDragging(false);

    if (!didDrag && !completedRef.current) {
      triggerWrongTouchHint();
    }

    // Sinkronkan posisi petunjuk arah terbaru tepat saat jari diangkat agar anak tahu lanjut ke mana
    const mask = maskRef.current;
    const step = mask?.guided.steps[activeStepRef.current];
    if (step && step.kind === 'stroke') {
      const fIdx = frontierIdxRef.current;
      setFrontierIdxState(fIdx);
      setFrontierT(step.samples[fIdx]?.t ?? 0);
    }

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Abaikan jika release gagal
    }
  };

  if (!entry) return null;

  const currentStep = compiledSteps[activeStepIdx];

  // Siapkan lintasan animasi panah penunjuk arah untuk langkah stroke yang sedang aktif
  let aheadPathD = '';
  if (!isCompleted && isMaskReady && currentStep?.kind === 'stroke') {
    const pts = getUpcomingGuidePoints(currentStep.samples, frontierIdxState, boardSize, 135);
    if (pts.length >= 2) {
      aheadPathD = pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
    }
  }

  // Tentukan checkpoint angka aktif berikutnya untuk efek sorot ringan
  let highlightedMarkerId: string | null = null;
  if (!isCompleted && markers.length > 0) {
    const activeMarkers = markers.filter((m) => m.stepIdx === activeStepIdx);
    if (activeMarkers.length > 0) {
      const target =
        frontierT < 0.04
          ? activeMarkers[0]
          : (activeMarkers.find((m) => m.isDot || m.t > frontierT + 0.04) ??
            activeMarkers[activeMarkers.length - 1]);
      highlightedMarkerId = target.id;
    }
  }

  return (
    <div className="relative flex flex-col items-center justify-center">
      {isDebug && (
        <div className="mb-2 rounded-full bg-slate-900/80 px-5 py-1.5 text-base font-bold text-emerald-300 shadow lg:text-lg">
          DEBUG {mode === 'hijaiyah' ? 'Huruf' : 'Angka'} {number} • Step {activeStepIdx} •{' '}
          {Math.round(debugCoverage * 100)}%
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
          width: compact
            ? 'clamp(270px, min(calc(var(--gw-stage-w, 100vw) * 0.42), calc(var(--gw-stage-h, 100vh) * 0.58)), 545px)'
            : 'clamp(420px, calc(var(--gw-stage-h, 100vh) * 0.70), 700px)',
          height: compact
            ? 'clamp(270px, min(calc(var(--gw-stage-w, 100vw) * 0.42), calc(var(--gw-stage-h, 100vh) * 0.58)), 545px)'
            : 'clamp(420px, calc(var(--gw-stage-h, 100vh) * 0.70), 700px)',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {/* Layer 1: Kerang + Jejak Menulis — kerang tetap tampil saat selesai! */}
        <img
          src={entry.garis}
          alt={mode === 'hijaiyah' ? `Jejak huruf ${entry.arabLatin}` : `Jejak angka ${number}`}
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-2xl select-none"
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

        {/* Layer 2: Kanvas pengungkapan piksel berurutan per langkah & bebas bocor */}
        <canvas
          ref={displayCanvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200 ${isCompleted ? 'opacity-0' : 'opacity-100'
            }`}
        />

        {/* Layer 3: Animasi penunjuk arah menulis + nomor urutan di luar tepi garis */}
        {!isCompleted && isMaskReady && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 overflow-visible"
          >
            {/* Animasi panah penunjuk arah saja (tanpa garis putus-putus tambahan di atas gambar) */}
            {aheadPathD && !isDragging && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <g style={{ filter: 'drop-shadow(0 1.5px 3px rgba(15,23,42,0.45))' }}>
                  <path
                    d="M -2.5 -2.0 L 2.7 0 L -2.5 2.0 L -1.1 0 Z"
                    fill="#ffffff"
                    stroke="#0284c7"
                    strokeWidth="0.65"
                    strokeLinejoin="round"
                  >
                    <animateMotion
                      dur="1.25s"
                      repeatCount="indefinite"
                      rotate="auto"
                      path={aheadPathD}
                    />
                  </path>
                </g>
              </svg>
            )}

            {/* Cincin ketuk halus di titik target (dot) agar jelas diketuk satu per satu */}
            {currentStep?.kind === 'dot' && (
              <span
                className="gw-tap-ripple absolute rounded-full border-3 border-white/95 ring-2 ring-sky-400/75"
                style={{
                  left: `${(currentStep.cx / boardSize) * 100}%`,
                  top: `${(currentStep.cy / boardSize) * 100}%`,
                  width: `${Math.max(11, (currentStep.r * 2.2 * 100) / boardSize)}%`,
                  height: `${Math.max(11, (currentStep.r * 2.2 * 100) / boardSize)}%`,
                }}
              />
            )}

            {/* Nomor urutan ditempatkan di luar tepi garis agar area menulis tetap bersih */}
            {markers.map((m) => {
              const isPassed =
                m.stepIdx < activeStepIdx ||
                (m.stepIdx === activeStepIdx &&
                  !m.isDot &&
                  frontierT > 0.04 &&
                  frontierT >= m.t - 0.04);
              const isTarget = m.id === highlightedMarkerId;

              return (
                <span
                  key={`${m.id}-${isTarget ? nudgeTick : 0}`}
                  className={`gw-font-latin absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-bold transition-all duration-200 ${compact
                    ? 'h-5 w-5 text-[10px] lg:h-6 lg:w-6 lg:text-xs'
                    : 'h-6 w-6 text-xs lg:h-7 lg:w-7 lg:text-sm'
                    } ${isPassed
                      ? 'scale-75 border-2 border-white bg-emerald-500 text-white opacity-75 shadow-xs'
                      : isTarget
                        ? `${nudgeTick > 0 ? 'gw-checkpoint-nudge' : 'scale-105'
                        } border-2 border-sky-600 bg-white text-sky-900 shadow-md ring-2 ring-white/85`
                        : 'border-2 border-sky-300/90 bg-white/90 text-sky-800 shadow-xs'
                    }`}
                  style={{
                    left: `${m.x * 100}%`,
                    top: `${m.y * 100}%`,
                  }}
                >
                  {m.label}
                </span>
              );
            })}
          </div>
        )}

        {/* Layer 4: Gambar jadi penuh menimpa kerang saat selesai + sedikit zoom konsentris ~2.5 detik tanpa menggeser siluet */}
        {isCompleted && (
          <img
            src={entry.jadi}
            alt={mode === 'hijaiyah' ? `Huruf ${entry.arabLatin}` : `Angka ${entry.arabLatin}`}
            draggable={false}
            className={`pointer-events-none absolute z-10 object-contain drop-shadow-[0_14px_28px_rgba(8,47,73,0.35)] select-none ${isPopPhase ? 'gw-final-pop' : 'opacity-100'
              }`}
            style={{
              left: `${layout.x * 100}%`,
              top: `${layout.y * 100}%`,
              width: `${layout.w * 100}%`,
              height: `${layout.w * 100}%`,
              transformOrigin: `${originCenter.x}% ${originCenter.y}%`,
              transform: isPopPhase ? undefined : 'scale(1.02)',
            }}
          />
        )}

        {/* Layer 5: Efek kilau sentuh & berkedip halus (transform & opacity saja) */}
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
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
