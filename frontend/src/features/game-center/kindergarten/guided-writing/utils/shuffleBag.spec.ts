import { describe, it, expect } from 'vitest';
import {
  createNumberBag,
  drawNextNumber,
  drawNumberSequence,
  pickRandomRemainingStudent,
  pickRandomRemainingStudents,
} from './shuffleBag';
import {
  GUIDED_WRITING_ASSETS,
  HIJAIYAH_ASSETS,
  NUMBER_ASSETS,
  getTracingAssetEntry,
} from '../assets';
import { HIJAIYAH_LAYOUT, NUMBER_LAYOUT, SCREEN_TITLES, TRACING_CONFIG } from '../constants';
import { ANGKA_GUIDED_PATHS, HIJAIYAH_GUIDED_PATHS } from './guidedPaths';
import {
  advanceStrokeFrontier,
  compileGuidedPath,
  densifyPolyline,
  getUpcomingGuidePoints,
  isDotTapHit,
  isWithinStrokeStartOrResumeWindow,
  stampSmoothJellyBrush,
} from './guidedTracingEngine';
import { studentService } from '../services/studentService';
import { DESIGN_MIN_HEIGHT, DESIGN_MIN_WIDTH, computeStageMetrics } from './stagePortalContext';
import { Student } from '../types';

describe('GuidedWriting shuffleBag & assets', () => {
  it('creates a complete bag of numbers 1..10 without duplicates', () => {
    const bag = createNumberBag(1, 10);
    expect(bag).toHaveLength(10);
    expect([...bag].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('draws 1..10 without repetition per cycle and never repeats consecutively across cycles', () => {
    let bag: number[] = [];
    let last: number | null = null;
    const seenInCycle = new Set<number>();

    for (let i = 0; i < 200; i += 1) {
      const { nextNumber, remainingBag } = drawNextNumber(bag, last);
      expect(nextNumber).toBeGreaterThanOrEqual(1);
      expect(nextNumber).toBeLessThanOrEqual(10);
      expect(nextNumber).not.toBe(last);

      seenInCycle.add(nextNumber);
      if (remainingBag.length === 0) {
        expect(seenInCycle.size).toBe(10);
        seenInCycle.clear();
      }

      bag = remainingBag;
      last = nextNumber;
    }
  });

  it('picks random remaining student and returns null when all are done', () => {
    const students: Student[] = [
      { id: '1', name: 'Aisyah', gender: 'P' },
      { id: '2', name: 'Faiz', gender: 'L' },
      { id: '3', name: 'Zahra', gender: 'P' },
    ];

    const picked = pickRandomRemainingStudent(students, ['1', '3']);
    expect(picked?.id).toBe('2');

    const noneLeft = pickRandomRemainingStudent(students, ['1', '2', '3']);
    expect(noneLeft).toBeNull();
  });

  it('picks random remaining pairs and handles odd single remaining student', () => {
    const students: Student[] = [
      { id: '1', name: 'Aisyah', gender: 'P' },
      { id: '2', name: 'Faiz', gender: 'L' },
      { id: '3', name: 'Zahra', gender: 'P' },
    ];

    const pair = pickRandomRemainingStudents(students, [], 2);
    expect(pair).toHaveLength(2);
    expect(pair[0].id).not.toBe(pair[1].id);

    const oddLast = pickRandomRemainingStudents(students, [pair[0].id, pair[1].id], 2);
    expect(oddLast).toHaveLength(1);
    expect(oddLast[0].id).not.toBe(pair[0].id);
    expect(oddLast[0].id).not.toBe(pair[1].id);

    const empty = pickRandomRemainingStudents(
      students,
      students.map((s) => s.id),
      2,
    );
    expect(empty).toHaveLength(0);
  });

  it('draws 4 distinct numbers for multiplayer 2x2 rounds', () => {
    const res = drawNumberSequence(createNumberBag(1, 10), null, 4);
    expect(res.numbers).toHaveLength(4);
    expect(new Set(res.numbers).size).toBe(4);
  });

  it('maps all 10 Arabic numbers with garis, jadi, arabName, arabLatin, and NUMBER_LAYOUT', () => {
    for (let n = 1; n <= 10; n += 1) {
      const asset = NUMBER_ASSETS[n];
      expect(asset).toBeDefined();
      expect(asset.garis).toBeTruthy();
      expect(asset.jadi).toBeTruthy();
      expect(asset.arabName).toBeTruthy();
      expect(asset.arabLatin).toBeTruthy();
      expect(NUMBER_LAYOUT[n]).toBeDefined();
    }
  });

  it('exposes Kelas A, Kelas B, PAUD, and Kelas Gabungan with merged students', async () => {
    const classes = await studentService.getClasses();
    expect(classes.map((c) => c.id)).toEqual(['tk-a', 'tk-b', 'paud', 'gabungan']);
    expect(classes.find((c) => c.id === 'gabungan')?.isCombined).toBe(true);

    const [a, b, paud, gabungan] = await Promise.all([
      studentService.getStudents('tk-a'),
      studentService.getStudents('tk-b'),
      studentService.getStudents('paud'),
      studentService.getStudents('gabungan'),
    ]);
    expect(gabungan).toHaveLength(a.length + b.length + paud.length);
  });

  it('maps HUD center titles cleanly per screen', () => {
    expect(SCREEN_TITLES.modeSelect).toBe('Mode Permainan');
    expect(SCREEN_TITLES.menu).toBe('Kategori Menulis');
    expect(SCREEN_TITLES.classPick).toBe('Pilih Kelas');
    expect(SCREEN_TITLES.studentPick).toBe('Daftar Murid');
    expect(SCREEN_TITLES.studentList).toBe('Daftar Murid');
    expect(SCREEN_TITLES.ready).toBe('Belajar Menulis');
    expect(SCREEN_TITLES.question).toBe('Belajar Menulis');
  });

  it('registers textbox-blue and textbox-red icon assets', () => {
    expect(GUIDED_WRITING_ASSETS.icons.textboxBlue).toContain('textbox-blue.svg');
    expect(GUIDED_WRITING_ASSETS.icons.textboxRed).toContain('textbox-red.svg');
  });

  it('maps all 30 Hijaiyah letters with kerang, letters, speechText, and distinct draw sequences', () => {
    for (let i = 1; i <= 30; i += 1) {
      const entry = HIJAIYAH_ASSETS[i];
      expect(entry).toBeDefined();
      expect(entry.garis).toContain(`arabic-letters/kerang/${i}.webp`);
      expect(entry.jadi).toContain(`arabic-letters/letters/${i}.webp`);
      expect(entry.arabName).toBeTruthy();
      expect(entry.arabLatin).toBeTruthy();
      expect(entry.speechText).toBeTruthy();
      expect(getTracingAssetEntry('hijaiyah', i)).toEqual(entry);
    }
    expect(HIJAIYAH_LAYOUT[1]).toBeDefined();

    const seq = drawNumberSequence(createNumberBag(1, 30), null, 4, 1, 30);
    expect(seq.numbers).toHaveLength(4);
    expect(new Set(seq.numbers).size).toBe(4);
    seq.numbers.forEach((n) => {
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(30);
    });
  });

  it('provides valid guided path specs for all 10 numbers and all 30 Hijaiyah letters', () => {
    for (let n = 1; n <= 10; n += 1) {
      const spec = ANGKA_GUIDED_PATHS[n];
      expect(spec).toBeDefined();
      expect(spec.strokes.length).toBeGreaterThanOrEqual(1);
      spec.strokes.forEach((s) => {
        expect(s.points.length).toBeGreaterThanOrEqual(2);
        expect(s.markers.length).toBeGreaterThanOrEqual(1);
      });
    }

    for (let h = 1; h <= 30; h += 1) {
      const spec = HIJAIYAH_GUIDED_PATHS[h];
      expect(spec).toBeDefined();
      expect(spec.strokes.length).toBeGreaterThanOrEqual(1);
      spec.strokes.forEach((s) => {
        expect(s.points.length).toBeGreaterThanOrEqual(2);
        expect(s.markers.length).toBeGreaterThanOrEqual(1);
      });
    }

    expect(HIJAIYAH_GUIDED_PATHS[3].dots).toHaveLength(2);
    expect(HIJAIYAH_GUIDED_PATHS[4].dots).toHaveLength(3);
    expect(HIJAIYAH_GUIDED_PATHS[13].dots).toHaveLength(3);
    expect(HIJAIYAH_GUIDED_PATHS[29].dots).toHaveLength(2);
  });

  it('enforces sequential stroke order, rejects outer border crossings, and isolates single dot taps', () => {
    const size = 200;
    const spec = HIJAIYAH_GUIDED_PATHS[3]; // Ta: 1 body stroke + 2 separate dots
    const { samples } = densifyPolyline(spec.strokes[0].points, size);

    // 1) Normal advance along start of stroke succeeds
    const okStep = advanceStrokeFrontier(samples, 0, samples[2].x, samples[2].y, 20);
    expect(okStep.accepted).toBe(true);
    expect(okStep.nextIdx).toBeGreaterThanOrEqual(2);

    // 2) Jumping straight to the end of the stroke is rejected (no coloring out of order)
    const endPt = samples[samples.length - 1];
    const jumpAttempt = advanceStrokeFrontier(samples, 0, endPt.x, endPt.y, 20, 30);
    expect(jumpAttempt.accepted).toBe(false);
    expect(jumpAttempt.nextIdx).toBe(0);

    // 3) Dragging far outside the track border wall is rejected
    const outOfWall = advanceStrokeFrontier(samples, 0, samples[0].x, samples[0].y + 80, 15);
    expect(outOfWall.accepted).toBe(false);

    // 4) Individual dot tap only hits that specific dot, never adjacent dots
    const alphaMask = new Uint8Array(size * size);
    alphaMask.fill(1);
    const compiled = compileGuidedPath(spec, alphaMask, size);
    const dot1 = compiled.steps[1];
    const dot2 = compiled.steps[2];
    expect(dot1.kind).toBe('dot');
    expect(dot2.kind).toBe('dot');
    if (dot1.kind === 'dot' && dot2.kind === 'dot') {
      expect(isDotTapHit(compiled.steps, 1, dot1.cx, dot1.cy, 12)).toBe(true);
      expect(isDotTapHit(compiled.steps, 1, dot2.cx, dot2.cy, 12)).toBe(false);
      expect(isDotTapHit(compiled.steps, 2, dot2.cx, dot2.cy, 12)).toBe(true);
    }

    // 5) Markers sit outside the stroke/dot center and upcoming guide points track forward
    compiled.markers.forEach((mk) => {
      expect(Math.hypot(mk.x - mk.anchorX, mk.y - mk.anchorY)).toBeGreaterThan(0.03);
    });
    expect(getUpcomingGuidePoints(samples, 0, size, 60).length).toBeGreaterThanOrEqual(2);

    // 6) Generous start window accepts near-start touch but rejects middle/end jump
    expect(isWithinStrokeStartOrResumeWindow(samples, 0, samples[0].x + 10, samples[0].y, 20)).toBe(
      true,
    );
    expect(isWithinStrokeStartOrResumeWindow(samples, 0, endPt.x, endPt.y, 20)).toBe(false);

    // 7) Isolated dot island pixels NEVER leak into any stroke bucket
    const isolatedMask = new Uint8Array(size * size);
    for (let x = 40; x <= 160; x += 1) {
      for (let y = 94; y <= 142; y += 1) {
        isolatedMask[y * size + x] = 1;
      }
    }
    const dotCx = Math.round(spec.dots[0].cx * size);
    const dotCy = Math.round(spec.dots[0].cy * size);
    for (let x = dotCx - 10; x <= dotCx + 10; x += 1) {
      for (let y = dotCy - 10; y <= dotCy + 10; y += 1) {
        isolatedMask[y * size + x] = 1;
      }
    }
    const isoCompiled = compileGuidedPath(spec, isolatedMask, size);
    const strokePixelSet = new Set<number>(isoCompiled.stepBuckets[0].flat());
    expect(strokePixelSet.has(dotCy * size + dotCx)).toBe(false);
    expect(strokePixelSet.has((dotCy + 8) * size + dotCx)).toBe(false);

    // 8) Smooth jelly brush produces feathered alpha edges & leaves isolated dot untouched
    const revealAlpha = new Uint8Array(size * size);
    const srcRgba = new Uint8ClampedArray(size * size * 4);
    const dstRgba = new Uint8ClampedArray(size * size * 4);
    for (let k = 0; k < size * size; k += 1) {
      if (isolatedMask[k] === 1) {
        srcRgba[k * 4] = 255;
        srcRgba[k * 4 + 3] = 255;
      }
    }
    const startSample = isoCompiled.steps[0].kind === 'stroke' ? isoCompiled.steps[0].samples[0] : null;
    expect(startSample).not.toBeNull();
    const paintedCount = stampSmoothJellyBrush(
      isoCompiled,
      revealAlpha,
      srcRgba,
      dstRgba,
      size,
      0,
      0,
      2,
      26,
      10,
    );
    expect(paintedCount).toBeGreaterThan(0);
    expect(revealAlpha[dotCy * size + dotCx]).toBe(0);
    const hasFeatheredEdge = Array.from(revealAlpha).some((a) => a > 0 && a < 255);
    expect(hasFeatheredEdge).toBe(true);

    // 9) Wau starts from bottom loop moving up-left; Shad/Dhad follow 1->2(bottom-right)->3(top-right)->4(bowl); final pop ~2.5s
    const wau = HIJAIYAH_GUIDED_PATHS[26];
    expect(wau.strokes[0].points[1].y).toBeLessThan(wau.strokes[0].points[0].y);
    expect(wau.strokes[0].markers[0].badge.y).toBeGreaterThan(wau.strokes[0].markers[0].at.y);

    const shad = HIJAIYAH_GUIDED_PATHS[14];
    expect(shad.strokes[0].markers).toHaveLength(4);
    expect(shad.strokes[0].markers[1].at.y).toBeGreaterThan(shad.strokes[0].markers[2].at.y);

    expect(TRACING_CONFIG.FINAL_POP_DURATION_MS).toBeGreaterThanOrEqual(2000);
    expect(TRACING_CONFIG.FINAL_POP_DURATION_MS).toBeLessThanOrEqual(3000);

    // 10) Arabic numbers expose full names and speechText for voice announcement
    expect(NUMBER_ASSETS[1].arabLatin).toBe('Wahidun');
    expect(NUMBER_ASSETS[10].arabLatin).toBe("'Asyaratun");
    for (let n = 1; n <= 10; n += 1) {
      expect(NUMBER_ASSETS[n].speechText).toBeTruthy();
    }

    // 11) Wide perpendicular corridor receives full solid edge-to-edge paint even near off-center samples
    const wideCorridorMask = new Uint8Array(size * size);
    // Horizontal bar spanning y = 78..122 (width ~45px on 200px board)
    for (let x = 40; x <= 160; x += 1) {
      for (let y = 78; y <= 122; y += 1) {
        wideCorridorMask[y * size + x] = 1;
      }
    }
    const wideSpec = {
      strokes: [{ points: [{ x: 0.25, y: 0.53 }, { x: 0.75, y: 0.53 }], markers: [] }],
      dots: [],
    };
    const wideCompiled = compileGuidedPath(wideSpec, wideCorridorMask, size);
    const wideReveal = new Uint8Array(size * size);
    const wideSrc = new Uint8ClampedArray(size * size * 4);
    const wideDst = new Uint8ClampedArray(size * size * 4);
    for (let k = 0; k < size * size; k += 1) {
      if (wideCorridorMask[k] === 1) {
        wideSrc[k * 4 + 1] = 200;
        wideSrc[k * 4 + 3] = 255;
      }
    }
    const midIdx = Math.floor((wideCompiled.steps[0].kind === 'stroke' ? wideCompiled.steps[0].samples.length : 2) / 2);
    stampSmoothJellyBrush(wideCompiled, wideReveal, wideSrc, wideDst, size, 0, midIdx, midIdx, 56, 2);
    // Both top edge (y=79) and bottom edge (y=121) of the stroke must be solid 255 even though centerline y=106 is off-center!
    expect(wideReveal[79 * size + 100]).toBe(255);
    expect(wideReveal[121 * size + 100]).toBe(255);

    // 12) Fa' (20), Qaf (21), and Ha' (27) follow the custom clockwise loop-first writing order
    const fa = HIJAIYAH_GUIDED_PATHS[20];
    expect(fa.strokes[0].points[1].x).toBeLessThan(fa.strokes[0].points[0].x);
    expect(fa.dots).toHaveLength(1);

    const qaf = HIJAIYAH_GUIDED_PATHS[21];
    expect(qaf.strokes[0].points[1].x).toBeLessThan(qaf.strokes[0].points[0].x);
    expect(qaf.dots).toHaveLength(2);

    const ha = HIJAIYAH_GUIDED_PATHS[27];
    expect(ha.strokes).toHaveLength(1);
    expect(ha.strokes[0].markers).toHaveLength(3);
    expect(ha.strokes[0].points[1].x).toBeGreaterThan(ha.strokes[0].points[0].x);
    expect(ha.strokes[0].points[ha.strokes[0].points.length - 1].x).toBeLessThan(0.35);

    // 13) Shad (14) & Dhad (15) start from tooth peak 1 down-right to vertex -> right curve 2 -> top crest 3 -> bowl 4 (+ dot 5 for Dhad)
    const dhad = HIJAIYAH_GUIDED_PATHS[15];
    expect(dhad.strokes).toHaveLength(1);
    expect(dhad.strokes[0].markers).toHaveLength(4);
    expect(dhad.strokes[0].points[1].x).toBeGreaterThan(dhad.strokes[0].points[0].x);
    expect(dhad.strokes[0].points[1].y).toBeGreaterThan(dhad.strokes[0].points[0].y);
    expect(dhad.dots).toHaveLength(1);
  });

  it('scales GameStage proportionally on compact IFP/browser screens so nothing clips', () => {
    const fhd = computeStageMetrics(1920, 1080);
    expect(fhd.scale).toBe(1);
    expect(fhd.width).toBe(1920);
    expect(fhd.height).toBe(1080);

    const compactIfp = computeStageMetrics(1024, 490);
    expect(compactIfp.scale).toBeLessThan(1);
    expect(compactIfp.width).toBeGreaterThanOrEqual(DESIGN_MIN_WIDTH);
    expect(compactIfp.height).toBeGreaterThanOrEqual(DESIGN_MIN_HEIGHT);

    const hdLaptop = computeStageMetrics(1280, 720);
    expect(hdLaptop.scale).toBeCloseTo(720 / DESIGN_MIN_HEIGHT, 4);
    expect(hdLaptop.width).toBeGreaterThanOrEqual(DESIGN_MIN_WIDTH);
    expect(hdLaptop.height).toBeGreaterThanOrEqual(DESIGN_MIN_HEIGHT);

    const portraitTablet = computeStageMetrics(768, 1024);
    expect(portraitTablet.scale).toBeCloseTo(768 / DESIGN_MIN_WIDTH, 4);
    expect(portraitTablet.width).toBeGreaterThanOrEqual(DESIGN_MIN_WIDTH);
    expect(portraitTablet.height).toBeGreaterThanOrEqual(DESIGN_MIN_HEIGHT);
  });
});
