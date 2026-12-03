import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NUMBER_RUSH_ASSETS } from '../assets';
import {
  findTargetBubble,
  generateMathQuestion,
  pickBubbleLaneX,
  pickRandomBubbleColor,
  pickSpawnBubbleValue,
} from '../math.generator';
import { numberRushAudio } from '../sound.util';
import type {
  ArenaStats,
  BubbleColor,
  BubbleEntity,
  MathMode,
  MathQuestion,
  PopEffectEntity,
  ProjectileEntity,
  Student,
} from '../types';
import {
  BUBBLE_SPAWN_Y_PCT,
  getWaveConfig,
  POINTS_PER_CORRECT,
  SURFACE_ESCAPE_Y_PCT,
} from '../wave.config';
import { ArenaHud } from './ArenaHud';
import { NumberBubble, PopEffectBurst } from './NumberBubble';
import { Numpad } from './Numpad';
import { OceanShip, ProjectileShot } from './OceanShip';
import { WaveBanner } from './WaveBanner';

interface GameArenaProps {
  arenaIndex: 0 | 1;
  player: Student;
  mathMode: MathMode;
  isCompact: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  soundEnabled: boolean;
  enableKeyboardShortcuts?: boolean;
  onStatsChange: (index: 0 | 1, stats: ArenaStats) => void;
}

let entitySeq = 0;
function nextEntityId(prefix: string): string {
  entitySeq += 1;
  return `${prefix}-${entitySeq}-${Math.random().toString(36).slice(2, 6)}`;
}

function createInitialBubbles(
  arenaIndex: 0 | 1,
  targetAnswer: number,
  isCompact: boolean,
): BubbleEntity[] {
  const c1 = pickRandomBubbleColor();
  const c2 = pickRandomBubbleColor(c1);
  const c3 = pickRandomBubbleColor(c2);
  const alt1 = (targetAnswer % 10) + 1;
  const alt2 = ((targetAnswer + 3) % 10) + 1;

  return [
    {
      id: nextEntityId(`b${arenaIndex}`),
      value: targetAnswer,
      color: c1,
      xPct: 50,
      yPct: 76,
      sizeScale: 1,
      speedMultiplier: 1,
      swayDurationMs: 1950,
      status: 'active',
    },
    {
      id: nextEntityId(`b${arenaIndex}`),
      value: alt1,
      color: c2,
      xPct: isCompact ? 24 : 26,
      yPct: 84,
      sizeScale: 0.95,
      speedMultiplier: 0.96,
      swayDurationMs: 2150,
      status: 'active',
    },
    {
      id: nextEntityId(`b${arenaIndex}`),
      value: alt2,
      color: c3,
      xPct: isCompact ? 76 : 74,
      yPct: 88,
      sizeScale: 1.04,
      speedMultiplier: 1.04,
      swayDurationMs: 1850,
      status: 'active',
    },
  ];
}

export const GameArena: React.FC<GameArenaProps> = ({
  arenaIndex,
  player,
  mathMode,
  isCompact,
  isPlaying,
  isPaused,
  soundEnabled,
  enableKeyboardShortcuts = false,
  onStatsChange,
}) => {
  const isStopped = !isPlaying || isPaused;

  const [initialQuestion] = useState<MathQuestion>(() =>
    generateMathQuestion(mathMode),
  );
  const [bubbles, setBubbles] = useState<BubbleEntity[]>(() =>
    createInitialBubbles(arenaIndex, initialQuestion.answer, isCompact),
  );
  const [projectiles, setProjectiles] = useState<ProjectileEntity[]>([]);
  const [popEffects, setPopEffects] = useState<PopEffectEntity[]>([]);
  const [question, setQuestion] = useState<MathQuestion>(initialQuestion);
  const [currentWave, setCurrentWave] = useState<1 | 2 | 3>(1);
  const [waveProgress, setWaveProgress] = useState(0);
  const [completedWaves, setCompletedWaves] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missCount, setMissCount] = useState(0);
  const [waveBannerWave, setWaveBannerWave] = useState<1 | 2 | 3 | null>(null);
  const [cannonRotationDeg, setCannonRotationDeg] = useState(58);
  const [shotPulseKey, setShotPulseKey] = useState(0);
  const [numpadFeedback, setNumpadFeedback] = useState<{
    key: number;
    value: number;
    type: 'correct' | 'wrong';
  } | null>(null);

  const playfieldRef = useRef<HTMLDivElement | null>(null);
  const cannonPivotRef = useRef<HTMLDivElement | null>(null);
  const bubbleRefsMap = useRef<Map<string, HTMLDivElement>>(new Map());

  const bubblesRef = useRef<BubbleEntity[]>(bubbles);
  const questionRef = useRef<MathQuestion>(question);
  const waveRef = useRef<1 | 2 | 3>(currentWave);
  const waveProgressRef = useRef(waveProgress);
  const completedWavesRef = useRef(completedWaves);
  const scoreRef = useRef(score);
  const correctCountRef = useRef(correctCount);
  const missCountRef = useRef(missCount);
  const isStoppedRef = useRef(isStopped);

  useEffect(() => {
    bubblesRef.current = bubbles;
    questionRef.current = question;
    waveRef.current = currentWave;
    waveProgressRef.current = waveProgress;
    completedWavesRef.current = completedWaves;
    scoreRef.current = score;
    correctCountRef.current = correctCount;
    missCountRef.current = missCount;
    isStoppedRef.current = isStopped;
  }, [
    bubbles,
    completedWaves,
    correctCount,
    currentWave,
    isStopped,
    missCount,
    question,
    score,
    waveProgress,
  ]);

  const lastColorRef = useRef<BubbleColor | undefined>(undefined);
  const missedIdsRef = useRef<Set<string>>(new Set());
  const solvedQuestionIdRef = useRef<string | null>(null);
  const feedbackSeqRef = useRef(0);
  const missCleanupTimersRef = useRef<number[]>([]);

  const registerBubbleRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) {
      bubbleRefsMap.current.set(id, el);
    } else {
      bubbleRefsMap.current.delete(id);
    }
  }, []);

  const emitStats = useCallback(
    (overrides?: Partial<ArenaStats>) => {
      onStatsChange(arenaIndex, {
        playerId: player.id,
        playerName: player.name,
        score: overrides?.score ?? scoreRef.current,
        correctCount: overrides?.correctCount ?? correctCountRef.current,
        missCount: overrides?.missCount ?? missCountRef.current,
        currentWave: overrides?.currentWave ?? waveRef.current,
        waveProgress: overrides?.waveProgress ?? waveProgressRef.current,
        completedWaves: overrides?.completedWaves ?? completedWavesRef.current,
      });
    },
    [arenaIndex, onStatsChange, player.id, player.name],
  );

  // Sync initial stats on mount
  useEffect(() => {
    emitStats();
  }, [emitStats]);

  // Clear pending timeouts on unmount
  useEffect(() => {
    const timers = missCleanupTimersRef.current;
    return () => {
      for (const timerId of timers) {
        window.clearTimeout(timerId);
      }
      timers.length = 0;
    };
  }, []);

  const spawnBubble = useCallback(
    (forcedValue?: number, startY?: number) => {
      const waveCfg = getWaveConfig(waveRef.current);
      setBubbles((prev) => {
        const activeCount = prev.filter((b) => b.status === 'active').length;
        if (activeCount >= waveCfg.maxActiveBubbles && forcedValue === undefined) {
          return prev;
        }
        const value =
          forcedValue ?? pickSpawnBubbleValue(questionRef.current.answer, prev);
        const color = pickRandomBubbleColor(lastColorRef.current);
        lastColorRef.current = color;
        const nextBubble: BubbleEntity = {
          id: nextEntityId(`b${arenaIndex}`),
          value,
          color,
          xPct: pickBubbleLaneX(prev, isCompact),
          yPct: startY ?? BUBBLE_SPAWN_Y_PCT + Math.random() * 5,
          sizeScale: 0.92 + Math.random() * 0.16,
          speedMultiplier: 0.9 + Math.random() * 0.2,
          swayDurationMs: 1700 + Math.floor(Math.random() * 700),
          status: 'active',
        };
        return [...prev, nextBubble];
      });
    },
    [arenaIndex, isCompact],
  );

  // Periodic bubble spawning
  useEffect(() => {
    if (isStopped) return;
    const waveCfg = getWaveConfig(currentWave);
    const intervalId = window.setInterval(() => {
      spawnBubble();
    }, waveCfg.spawnIntervalMs);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [currentWave, isStopped, spawnBubble]);

  // Continuous upward bubble float & surface escape miss detection
  useEffect(() => {
    if (isStopped) return;

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      const waveCfg = getWaveConfig(waveRef.current);
      const newlyEscapedIds: string[] = [];
      let shouldEnsureAnswer = false;

      setBubbles((prev) => {
        if (prev.length === 0) return prev;
        let mutated = false;
        const updated = prev.map((b) => {
          if (b.status !== 'active') return b;
          const nextY = b.yPct - waveCfg.riseSpeedPctPerSec * b.speedMultiplier * dt;
          mutated = true;
          if (nextY <= SURFACE_ESCAPE_Y_PCT && !missedIdsRef.current.has(b.id)) {
            missedIdsRef.current.add(b.id);
            newlyEscapedIds.push(b.id);
            if (b.value === questionRef.current.answer) {
              shouldEnsureAnswer = true;
            }
            return { ...b, yPct: SURFACE_ESCAPE_Y_PCT, status: 'missed' as const };
          }
          return { ...b, yPct: nextY };
        });
        return mutated ? updated : prev;
      });

      if (newlyEscapedIds.length > 0) {
        const nextMiss = missCountRef.current + newlyEscapedIds.length;
        missCountRef.current = nextMiss;
        setMissCount(nextMiss);
        emitStats({ missCount: nextMiss });

        if (shouldEnsureAnswer) {
          const hasAnotherAnswer = bubblesRef.current.some(
            (b) =>
              b.status === 'active' &&
              b.value === questionRef.current.answer &&
              !newlyEscapedIds.includes(b.id),
          );
          if (!hasAnotherAnswer) {
            spawnBubble(questionRef.current.answer, BUBBLE_SPAWN_Y_PCT);
          }
        }

        const cleanupTimer = window.setTimeout(() => {
          setBubbles((prev) => prev.filter((b) => !newlyEscapedIds.includes(b.id)));
        }, 260);
        missCleanupTimersRef.current.push(cleanupTimer);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [emitStats, isStopped, spawnBubble]);

  const handleProjectileArrive = useCallback(
    (projectile: ProjectileEntity) => {
      setProjectiles((prev) => prev.filter((p) => p.id !== projectile.id));

      if (isStoppedRef.current) {
        return;
      }

      const targetBubble = bubblesRef.current.find(
        (b) => b.id === projectile.targetBubbleId && b.status === 'targeted',
      );
      if (!targetBubble) {
        solvedQuestionIdRef.current = null;
        return;
      }

      numberRushAudio.pop(soundEnabled);

      // Remove popped bubble & spawn 4-frame pop burst at its live position
      setBubbles((prev) => prev.filter((b) => b.id !== targetBubble.id));
      setPopEffects((prev) => [
        ...prev,
        {
          id: nextEntityId('pop'),
          xPct: targetBubble.xPct,
          yPct: targetBubble.yPct,
          sizePx: isCompact ? 110 : 160,
        },
      ]);

      // Score & progression
      const nextScore = scoreRef.current + POINTS_PER_CORRECT;
      const nextCorrect = correctCountRef.current + 1;
      scoreRef.current = nextScore;
      correctCountRef.current = nextCorrect;
      setScore(nextScore);
      setCorrectCount(nextCorrect);

      const waveCfg = getWaveConfig(waveRef.current);
      const incrementedProgress = waveProgressRef.current + 1;
      let nextWave = waveRef.current;
      let nextWaveProgress = incrementedProgress;
      let nextCompletedWaves = completedWavesRef.current;

      if (incrementedProgress >= waveCfg.targetPops) {
        if (waveRef.current < 3) {
          nextCompletedWaves = Math.max(nextCompletedWaves, waveRef.current);
          nextWave = (waveRef.current + 1) as 1 | 2 | 3;
          nextWaveProgress = 0;
          setWaveBannerWave(nextWave);
          numberRushAudio.waveUp(soundEnabled);
        } else {
          nextCompletedWaves = 3;
          nextWaveProgress = waveCfg.targetPops;
        }
      }

      waveRef.current = nextWave;
      waveProgressRef.current = nextWaveProgress;
      completedWavesRef.current = nextCompletedWaves;
      setCurrentWave(nextWave);
      setWaveProgress(nextWaveProgress);
      setCompletedWaves(nextCompletedWaves);

      emitStats({
        score: nextScore,
        correctCount: nextCorrect,
        currentWave: nextWave,
        waveProgress: nextWaveProgress,
        completedWaves: nextCompletedWaves,
      });

      // Next challenge question
      const nextQuestion = generateMathQuestion(
        mathMode,
        questionRef.current.answer,
      );
      questionRef.current = nextQuestion;
      solvedQuestionIdRef.current = null;
      setQuestion(nextQuestion);

      // Guarantee next answer appears soon if not already on screen
      const remainingActive = bubblesRef.current.filter(
        (b) => b.id !== targetBubble.id && b.status === 'active' && b.yPct > 28,
      );
      if (!remainingActive.some((b) => b.value === nextQuestion.answer)) {
        spawnBubble(nextQuestion.answer, BUBBLE_SPAWN_Y_PCT);
      }
    },
    [emitStats, isCompact, mathMode, soundEnabled, spawnBubble],
  );

  const fireAtBubble = useCallback(
    (targetBubble: BubbleEntity) => {
      const playfieldEl = playfieldRef.current;
      const pivotEl = cannonPivotRef.current;
      const bubbleEl = bubbleRefsMap.current.get(targetBubble.id);

      let fromX = 160;
      let fromY = 90;
      let toX = 160;
      let toY = 300;
      let angleDeg = 90;

      if (playfieldEl) {
        const pfRect = playfieldEl.getBoundingClientRect();
        if (pivotEl) {
          const pivRect = pivotEl.getBoundingClientRect();
          const pivCx = pivRect.left + pivRect.width * 0.48 - pfRect.left;
          const pivCy = pivRect.top + pivRect.height * 0.42 - pfRect.top;

          if (bubbleEl) {
            const bRect = bubbleEl.getBoundingClientRect();
            toX = bRect.left + bRect.width / 2 - pfRect.left;
            toY = bRect.top + bRect.height / 2 - pfRect.top;
          } else {
            toX = (targetBubble.xPct / 100) * pfRect.width;
            toY = (targetBubble.yPct / 100) * pfRect.height;
          }

          const rad = Math.atan2(toY - pivCy, toX - pivCx);
          angleDeg = (rad * 180) / Math.PI;
          const muzzleRadius = pivRect.width * 0.42;
          fromX = pivCx + Math.cos(rad) * muzzleRadius;
          fromY = pivCy + Math.sin(rad) * muzzleRadius;
        }
      }

      // ship_cannon.png sprite barrel points ~32deg downward-right at 0deg rotation
      setCannonRotationDeg(angleDeg - 32);
      setShotPulseKey((k) => k + 1);
      numberRushAudio.shoot(soundEnabled);

      setProjectiles((prev) => [
        ...prev,
        {
          id: nextEntityId('proj'),
          fromX,
          fromY,
          toX,
          toY,
          angleDeg,
          targetBubbleId: targetBubble.id,
        },
      ]);
    },
    [soundEnabled],
  );

  const handlePressNumber = useCallback(
    (pressedValue: number) => {
      if (isStoppedRef.current) return;
      if (solvedQuestionIdRef.current === questionRef.current.id) return;

      feedbackSeqRef.current += 1;

      if (pressedValue !== questionRef.current.answer) {
        setNumpadFeedback({
          key: feedbackSeqRef.current,
          value: pressedValue,
          type: 'wrong',
        });
        numberRushAudio.wrong(soundEnabled);
        const nextMiss = missCountRef.current + 1;
        missCountRef.current = nextMiss;
        setMissCount(nextMiss);
        emitStats({ missCount: nextMiss });
        return;
      }

      const targetBubble = findTargetBubble(bubblesRef.current, pressedValue);
      if (!targetBubble) {
        // Ensure target answer exists immediately and keep prompt unlocked if spawned just now
        spawnBubble(pressedValue, BUBBLE_SPAWN_Y_PCT - 6);
        return;
      }

      solvedQuestionIdRef.current = questionRef.current.id;
      setNumpadFeedback({
        key: feedbackSeqRef.current,
        value: pressedValue,
        type: 'correct',
      });

      setBubbles((prev) =>
        prev.map((b) =>
          b.id === targetBubble.id ? { ...b, status: 'targeted' } : b,
        ),
      );
      fireAtBubble(targetBubble);
    },
    [emitStats, fireAtBubble, soundEnabled, spawnBubble],
  );

  // Optional keyboard numbers for fast desktop playtesting (Individual mode)
  useEffect(() => {
    if (!enableKeyboardShortcuts || isStopped) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key >= '1' && e.key <= '9') {
        handlePressNumber(Number(e.key));
      } else if (e.key === '0') {
        handlePressNumber(10);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableKeyboardShortcuts, handlePressNumber, isStopped]);

  const handlePopEffectFinish = useCallback((id: string) => {
    setPopEffects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const waveCfg = getWaveConfig(currentWave);

  return (
    <section
      data-testid={`arena-player-${arenaIndex}`}
      className="relative flex-1 min-w-0 h-full flex flex-col overflow-hidden select-none"
    >
      {/* Arena Background + Ocean Surface Layer */}
      <img
        src={NUMBER_RUSH_ASSETS.background}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <img
        src={NUMBER_RUSH_ASSETS.oceanSurface}
        alt=""
        draggable={false}
        className="absolute top-0 left-0 w-full h-[25%] object-cover object-bottom pointer-events-none z-5 opacity-90"
      />

      {/* Top HUD & Prompt */}
      <ArenaHud
        playerBadgeLabel={isCompact ? `P${arenaIndex + 1}` : 'Pemain'}
        playerName={player.name}
        score={score}
        missCount={missCount}
        waveConfig={waveCfg}
        waveProgress={waveProgress}
        question={question}
        isCompact={isCompact}
        accentColor={arenaIndex === 0 ? 'cyan' : 'amber'}
      />

      {/* Interactive Ocean Playfield */}
      <div ref={playfieldRef} className="relative flex-1 min-h-0 w-full overflow-hidden">
        <OceanShip
          cannonPivotRef={cannonPivotRef}
          cannonRotationDeg={cannonRotationDeg}
          shotPulseKey={shotPulseKey}
          isStopped={isStopped}
          isCompact={isCompact}
        />

        {bubbles.map((bubble) => (
          <NumberBubble
            key={bubble.id}
            bubble={bubble}
            swayAmplitudePx={waveCfg.swayAmplitudePx}
            isStopped={isStopped}
            isCompact={isCompact}
            registerRef={registerBubbleRef}
          />
        ))}

        {isPlaying &&
          projectiles.map((projectile) => (
            <ProjectileShot
              key={projectile.id}
              projectile={projectile}
              isStopped={isStopped}
              isCompact={isCompact}
              onArrive={handleProjectileArrive}
            />
          ))}

        {isPlaying &&
          popEffects.map((effect) => (
            <PopEffectBurst
              key={effect.id}
              effect={effect}
              isStopped={isStopped}
              onFinish={handlePopEffectFinish}
            />
          ))}

        {isPlaying && waveBannerWave !== null && (
          <WaveBanner
            wave={waveBannerWave}
            speedBadge={getWaveConfig(waveBannerWave).speedBadge}
            isCompact={isCompact}
            onDismiss={() => setWaveBannerWave(null)}
          />
        )}
      </div>

      {/* Bottom Touch Numpad 1–10 */}
      <div className="relative z-25 px-2 md:px-4 pb-2 md:pb-3 2xl:pb-6 shrink-0">
        <Numpad
          onPressNumber={handlePressNumber}
          disabled={isStopped}
          isCompact={isCompact}
          feedbackState={numpadFeedback}
        />
      </div>
    </section>
  );
};
