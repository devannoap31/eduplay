import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CountdownOverlay } from './components/CountdownOverlay';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { GameArena } from './components/GameArena';
import { ResultsScreen } from './components/ResultsScreen';
import { SettingsPauseModal } from './components/SettingsPauseModal';
import { SetupFlow } from './components/SetupFlow';
import { IconBubbleButton } from './components/UiIconButton';
import { useGameAudioSettings } from '../../audio-settings.store';
import { numberRushAudio, setNumberRushVolume } from './sound.util';
import { MOCK_STUDENTS } from './students.mock';
import { fetchKioskStudents, submitKioskGameResult } from '../../../../services/kiosk.service';
import type {
  ArenaStats,
  GamePhase,
  GameResultSummary,
  MathMode,
  PlayerMode,
  SetupStep,
  Student,
} from './types';
import { GAME_DURATION_SECONDS, MATH_MODE_OPTIONS } from './wave.config';

const COUNTDOWN_SECONDS = 3;

function buildInitialArenaStats(player: Student): ArenaStats {
  return {
    playerId: player.id,
    playerName: player.name,
    score: 0,
    correctCount: 0,
    missCount: 0,
    currentWave: 1,
    waveProgress: 0,
    completedWaves: 0,
  };
}

export const NumberRushGame: React.FC = () => {
  const navigate = useNavigate();

  const [phase, setPhase] = useState<GamePhase>('setup');
  const [setupStep, setSetupStep] = useState<SetupStep>('tutorial');
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [playerMode, setPlayerMode] = useState<PlayerMode>('individual');
  const [availableStudents, setAvailableStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([
    MOCK_STUDENTS[0],
  ]);
  const [completedStudentIds, setCompletedStudentIds] = useState<string[]>([]);
  const [mathMode, setMathMode] = useState<MathMode>('number-shooting');
  const audioVolume = useGameAudioSettings((state) => state.volume);
  const audioMuted = useGameAudioSettings((state) => state.muted);
  const changeAudioVolume = useGameAudioSettings((state) => state.setVolume);
  const toggleAudioMuted = useGameAudioSettings((state) => state.toggleMuted);
  const soundEnabled = !audioMuted && audioVolume > 0;
  const [isPaused, setIsPaused] = useState(false);
  const [countdownValue, setCountdownValue] = useState(COUNTDOWN_SECONDS);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SECONDS);
  const [sessionSeed, setSessionSeed] = useState(0);
  const [finalSummary, setFinalSummary] = useState<GameResultSummary | null>(
    null,
  );

  const arenaStatsRef = useRef<ArenaStats[]>([]);

  useEffect(() => {
    setNumberRushVolume(soundEnabled ? audioVolume : 0);
  }, [audioVolume, soundEnabled]);

  useEffect(() => {
    let active = true;
    fetchKioskStudents().then((kioskList) => {
      if (!active || !kioskList || kioskList.length === 0) return;
      const mapped: Student[] = kioskList.map((item, idx) => ({
        id: item.id,
        name: item.nickname || `Siswa ${idx + 1}`,
        gender: idx % 2 === 0 ? 'P' : 'L',
      }));
      setAvailableStudents(mapped);
      setSelectedStudents((prev) =>
        playerMode === 'multiplayer' && mapped.length >= 2
          ? mapped.slice(0, 2)
          : [mapped[0] ?? prev[0]],
      );
    });
    return () => {
      active = false;
    };
  }, [playerMode]);

  const handleSelectPlayerMode = useCallback((mode: PlayerMode) => {
    setPlayerMode(mode);
    setSelectedStudents((prev) => {
      if (mode === 'individual') {
        return prev.length > 0 ? [prev[0]] : [MOCK_STUDENTS[0]];
      }
      if (prev.length >= 2 && prev[0].id !== prev[1].id) {
        return prev.slice(0, 2);
      }
      const first = prev[0] ?? MOCK_STUDENTS[0];
      const second =
        MOCK_STUDENTS.find((s) => s.id !== first.id) ?? MOCK_STUDENTS[1];
      return [first, second];
    });
  }, []);

  const handleStatsChange = useCallback((index: 0 | 1, stats: ArenaStats) => {
    arenaStatsRef.current[index] = stats;
  }, []);

  const handleToggleSound = useCallback(() => {
    // Give immediate audible feedback when turning sound back on.
    if (!soundEnabled) {
      setNumberRushVolume(audioVolume > 0 ? audioVolume : 0.7);
      numberRushAudio.pop(true);
    }
    toggleAudioMuted();
  }, [audioVolume, soundEnabled, toggleAudioMuted]);

  const startRoundWithPlayers = useCallback(
    (playersOverride?: Student[]) => {
      const source = playersOverride ?? selectedStudents;
      const activePlayers =
        playerMode === 'multiplayer' ? source.slice(0, 2) : source.slice(0, 1);

      arenaStatsRef.current = activePlayers.map(buildInitialArenaStats);
      setTimeLeft(GAME_DURATION_SECONDS);
      setCountdownValue(COUNTDOWN_SECONDS);
      setIsPaused(false);
      setFinalSummary(null);
      setSessionSeed((s) => s + 1);
      setPhase('countdown');
      numberRushAudio.countdown(soundEnabled, false);
    },
    [playerMode, selectedStudents, soundEnabled],
  );

  const startRound = useCallback(() => {
    startRoundWithPlayers();
  }, [startRoundWithPlayers]);

  // 3-second pre-game countdown after clicking "Mulai Permainan" / "Main Lagi"
  useEffect(() => {
    if (phase !== 'countdown') return;

    const timerId = window.setInterval(() => {
      setCountdownValue((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          numberRushAudio.countdown(soundEnabled, true);
          setPhase('playing');
          return 0;
        }
        numberRushAudio.countdown(soundEnabled, false);
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [phase, soundEnabled]);

  // Global 60s Countdown Timer during gameplay
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isPaused, phase]);

  // Stop session and show results cleanly when countdown reaches 0
  useEffect(() => {
    if (phase !== 'playing' || timeLeft > 0) return;

    numberRushAudio.finish(soundEnabled);
    const snapshot = arenaStatsRef.current.map((item) => ({ ...item }));
    setCompletedStudentIds((prev) => {
      const set = new Set(prev);
      snapshot.forEach((p) => set.add(p.playerId));
      return Array.from(set);
    });
    setFinalSummary({
      playerMode,
      mathMode,
      durationSeconds: GAME_DURATION_SECONDS,
      players: snapshot,
    });
    setPhase('finished');

    void submitKioskGameResult({
      gameSlug: 'number-rush',
      mode: playerMode === 'multiplayer' ? 'TEAM_BATTLE' : 'INDIVIDUAL',
      durationSeconds: GAME_DURATION_SECONDS,
      players: snapshot.map((p) => ({
        studentId: p.playerId,
        score: p.score,
        correctCount: p.correctCount,
        missCount: p.missCount,
      })),
    });
  }, [mathMode, phase, playerMode, soundEnabled, timeLeft]);

  const handleBackToMenu = useCallback(() => {
    setIsPaused(false);
    setPhase('setup');
    setSetupStep('player-mode');
  }, []);

  const handleExitToGameCenter = useCallback(() => {
    navigate('/game-center');
  }, [navigate]);

  const getNextTurnInfo = useCallback((): {
    players: Student[];
    shouldResetPool: boolean;
  } => {
    const completedSet = new Set(completedStudentIds);
    const remaining = availableStudents.filter((s) => !completedSet.has(s.id));

    if (playerMode === 'multiplayer') {
      if (remaining.length >= 2) {
        return { players: remaining.slice(0, 2), shouldResetPool: false };
      }
      if (remaining.length === 1) {
        const partner =
          availableStudents.find((s) => s.id !== remaining[0].id) ?? availableStudents[0];
        return {
          players: partner ? [remaining[0], partner] : [remaining[0]],
          shouldResetPool: true,
        };
      }
      return {
        players: availableStudents.slice(0, 2),
        shouldResetPool: true,
      };
    }

    if (remaining.length >= 1) {
      return { players: [remaining[0]], shouldResetPool: false };
    }
    return {
      players: availableStudents.length > 0 ? [availableStudents[0]] : selectedStudents.slice(0, 1),
      shouldResetPool: true,
    };
  }, [availableStudents, completedStudentIds, playerMode, selectedStudents]);

  const handleNextTurn = useCallback(() => {
    const { players, shouldResetPool } = getNextTurnInfo();
    if (shouldResetPool) {
      setCompletedStudentIds([]);
    }
    setSelectedStudents(players);
    startRoundWithPlayers(players);
  }, [getNextTurnInfo, startRoundWithPlayers]);

  const nextTurnPreview = getNextTurnInfo();
  const nextPlayersLabel = nextTurnPreview.players.map((p) => p.name).join(' & ');

  const mathModeTitle =
    MATH_MODE_OPTIONS.find((m) => m.id === mathMode)?.title ?? mathMode;

  const activePlayers =
    playerMode === 'multiplayer'
      ? selectedStudents.slice(0, 2)
      : selectedStudents.slice(0, 1);

  const isInArenaPhase = phase === 'countdown' || phase === 'playing';

  return (
    <div
      data-testid="number-rush-root"
      className="fixed inset-0 z-50 w-screen h-[100dvh] overflow-hidden bg-sky-950 select-none font-kid-body"
    >
      {phase === 'setup' && (
        <SetupFlow
          step={setupStep}
          playerMode={playerMode}
          students={availableStudents}
          completedStudentIds={completedStudentIds}
          selectedStudents={selectedStudents}
          mathMode={mathMode}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onRequestExitToGameCenter={() => setIsExitModalOpen(true)}
          onSelectPlayerMode={handleSelectPlayerMode}
          onSelectStudents={setSelectedStudents}
          onResetCompleted={() => setCompletedStudentIds([])}
          onSelectMathMode={setMathMode}
          onGoToStep={setSetupStep}
          onStartGame={startRound}
        />
      )}

      {isInArenaPhase && (
        <div className="relative w-full h-full flex flex-col overflow-hidden">
          {/* Shared Top Bar: Guided Writing icon buttons + Global 60s Countdown */}
          <header className="relative z-40 grid grid-cols-[1fr_auto_1fr] items-center px-3 md:px-6 2xl:px-10 py-1 md:py-2 bg-slate-950/85 border-b border-cyan-300/30 shadow-lg shrink-0">
            <div className="flex items-center justify-self-start -space-x-1 lg:space-x-1">
              <IconBubbleButton
                icon="home"
                label="Kembali ke Game Center"
                sizeClass="h-[44px] w-[44px] sm:h-[54px] sm:w-[54px] md:h-[64px] md:w-[64px] 2xl:h-[92px] 2xl:w-[92px]"
                onClick={() => {
                  if (phase === 'playing') setIsPaused(true);
                  setIsExitModalOpen(true);
                }}
              />
              <IconBubbleButton
                icon="previous"
                label="Kembali ke Menu Number Rush"
                sizeClass="h-[44px] w-[44px] sm:h-[54px] sm:w-[54px] md:h-[64px] md:w-[64px] 2xl:h-[92px] 2xl:w-[92px]"
                onClick={handleBackToMenu}
              />
              <span className="hidden lg:inline-flex items-center ml-2 px-3.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-300/35 text-xs md:text-sm 2xl:text-2xl font-extrabold text-cyan-200">
                {mathModeTitle}
              </span>
            </div>

            {/* Global 60-Second Timer */}
            <div
              data-testid="global-timer"
              className={`justify-self-center flex items-center gap-2 md:gap-3 px-4 md:px-7 2xl:px-10 py-1 md:py-1.5 2xl:py-2.5 rounded-full border-2 shadow-inner ${
                timeLeft <= 10
                  ? 'bg-rose-600/85 border-amber-300 text-white animate-pulse'
                  : 'bg-sky-900/90 border-cyan-300/60 text-white'
              }`}
            >
              <Clock className="w-4 h-4 md:w-6 md:h-6 2xl:w-9 2xl:h-9 text-amber-300" />
              <span className="text-lg md:text-2xl 2xl:text-5xl font-black tabular-nums tracking-wide">
                {timeLeft}d
              </span>
            </div>

            <div className="flex items-center justify-self-end -space-x-1 lg:space-x-1">
              <IconBubbleButton
                icon={soundEnabled ? 'soundOn' : 'soundOff'}
                label={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
                sizeClass="h-[44px] w-[44px] sm:h-[54px] sm:w-[54px] md:h-[64px] md:w-[64px] 2xl:h-[92px] 2xl:w-[92px]"
                onClick={handleToggleSound}
              />
              <IconBubbleButton
                icon="settings"
                label="Jeda dan pengaturan"
                testId="btn-pause-toggle"
                sizeClass="h-[44px] w-[44px] sm:h-[54px] sm:w-[54px] md:h-[64px] md:w-[64px] 2xl:h-[92px] 2xl:w-[92px]"
                onClick={() => {
                  if (phase === 'playing') {
                    setIsPaused((p) => !p);
                  }
                }}
              />
            </div>
          </header>

          {/* Playable Area: Full Screen (Individual) or Split Left/Right (Multiplayer) */}
          <div className="relative flex-1 min-h-0 flex w-full">
            {activePlayers.map((player, idx) => (
              <React.Fragment key={`${sessionSeed}-${player.id}-${idx}`}>
                {idx === 1 && (
                  <div
                    data-testid="multiplayer-divider"
                    className="w-1 md:w-1.5 2xl:w-2.5 h-full bg-gradient-to-b from-amber-300 via-cyan-300 to-amber-300 shadow-[0_0_20px_rgba(34,211,238,0.85)] z-30 shrink-0"
                  />
                )}
                <GameArena
                  arenaIndex={idx as 0 | 1}
                  player={player}
                  mathMode={mathMode}
                  isCompact={playerMode === 'multiplayer'}
                  isPlaying={phase === 'playing' && timeLeft > 0}
                  isPaused={isPaused}
                  soundEnabled={soundEnabled}
                  enableKeyboardShortcuts={playerMode === 'individual'}
                  onStatsChange={handleStatsChange}
                />
              </React.Fragment>
            ))}

            {/* 3-Second Countdown Overlay */}
            {phase === 'countdown' && countdownValue > 0 && (
              <CountdownOverlay value={countdownValue} />
            )}

            {/* Pause / Volume Settings Modal */}
            <SettingsPauseModal
              isOpen={phase === 'playing' && isPaused}
              volume={audioVolume}
              soundEnabled={soundEnabled}
              onChangeVolume={changeAudioVolume}
              onResume={() => setIsPaused(false)}
              onRestart={startRound}
              onBackToMenu={handleBackToMenu}
            />
          </div>
        </div>
      )}

      {phase === 'finished' && finalSummary && (
        <ResultsScreen
          summary={finalSummary}
          nextPlayersLabel={nextPlayersLabel}
          onNextTurn={handleNextTurn}
          onBackToMenu={handleBackToMenu}
          onExitToGameCenter={() => setIsExitModalOpen(true)}
        />
      )}

      <ExitConfirmModal
        isOpen={isExitModalOpen}
        onCancel={() => setIsExitModalOpen(false)}
        onConfirm={handleExitToGameCenter}
      />
    </div>
  );
};
