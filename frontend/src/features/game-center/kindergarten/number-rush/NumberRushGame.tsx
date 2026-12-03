import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Pause, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GameArena } from './components/GameArena';
import { ResultsScreen } from './components/ResultsScreen';
import { SetupFlow } from './components/SetupFlow';
import { IconBubbleButton } from './components/UiIconButton';
import { numberRushAudio } from './sound.util';
import { MOCK_STUDENTS } from './students.mock';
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
  const [setupStep, setSetupStep] = useState<SetupStep>('player-mode');
  const [playerMode, setPlayerMode] = useState<PlayerMode>('individual');
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([
    MOCK_STUDENTS[0],
  ]);
  const [mathMode, setMathMode] = useState<MathMode>('number-shooting');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SECONDS);
  const [sessionSeed, setSessionSeed] = useState(0);
  const [finalSummary, setFinalSummary] = useState<GameResultSummary | null>(
    null,
  );

  const arenaStatsRef = useRef<ArenaStats[]>([]);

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

  const startRound = useCallback(() => {
    const activePlayers =
      playerMode === 'multiplayer'
        ? selectedStudents.slice(0, 2)
        : selectedStudents.slice(0, 1);

    arenaStatsRef.current = activePlayers.map(buildInitialArenaStats);
    setTimeLeft(GAME_DURATION_SECONDS);
    setIsPaused(false);
    setFinalSummary(null);
    setSessionSeed((s) => s + 1);
    setPhase('playing');
  }, [playerMode, selectedStudents]);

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
    setFinalSummary({
      playerMode,
      mathMode,
      durationSeconds: GAME_DURATION_SECONDS,
      players: snapshot,
    });
    setPhase('finished');
  }, [mathMode, phase, playerMode, soundEnabled, timeLeft]);

  const handleBackToMenu = useCallback(() => {
    setIsPaused(false);
    setPhase('setup');
    setSetupStep('player-mode');
  }, []);

  const handleExitToGameCenter = useCallback(() => {
    navigate('/game-center');
  }, [navigate]);

  const mathModeTitle =
    MATH_MODE_OPTIONS.find((m) => m.id === mathMode)?.title ?? mathMode;

  const activePlayers =
    playerMode === 'multiplayer'
      ? selectedStudents.slice(0, 2)
      : selectedStudents.slice(0, 1);

  return (
    <div
      data-testid="number-rush-root"
      className="fixed inset-0 z-50 w-screen h-[100dvh] overflow-hidden bg-sky-950 select-none"
    >
      {phase === 'setup' && (
        <SetupFlow
          step={setupStep}
          playerMode={playerMode}
          selectedStudents={selectedStudents}
          mathMode={mathMode}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onExitToGameCenter={handleExitToGameCenter}
          onSelectPlayerMode={handleSelectPlayerMode}
          onSelectStudents={setSelectedStudents}
          onSelectMathMode={setMathMode}
          onGoToStep={setSetupStep}
          onStartGame={startRound}
        />
      )}

      {phase === 'playing' && (
        <div className="relative w-full h-full flex flex-col">
          {/* Shared Top Bar: Controls + Global 60s Countdown */}
          <header className="relative z-40 flex items-center justify-between px-3 md:px-6 2xl:px-10 py-1.5 md:py-2.5 bg-slate-950/85 border-b border-cyan-300/30 shadow-lg shrink-0">
            <div className="flex items-center gap-2 md:gap-3">
              <IconBubbleButton
                icon="home"
                label="Kembali ke Game Center"
                sizeClass="w-10 h-10 md:w-12 md:h-12 2xl:w-16 2xl:h-16"
                onClick={handleExitToGameCenter}
              />
              <IconBubbleButton
                icon="previous"
                label="Kembali ke Menu Number Rush"
                sizeClass="w-10 h-10 md:w-12 md:h-12 2xl:w-16 2xl:h-16"
                onClick={handleBackToMenu}
              />
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-300/35 text-xs md:text-sm 2xl:text-xl font-extrabold text-cyan-200">
                {mathModeTitle}
              </span>
            </div>

            {/* Global 60-Second Timer */}
            <div
              data-testid="global-timer"
              className={`flex items-center gap-2 md:gap-3 px-4 md:px-7 py-1 md:py-2 rounded-full border-2 shadow-inner ${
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

            <div className="flex items-center gap-2 md:gap-3">
              <button
                type="button"
                data-testid="btn-pause-toggle"
                onClick={() => setIsPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs md:text-sm 2xl:text-xl font-extrabold cursor-pointer"
              >
                {isPaused ? (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Lanjut</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Jeda</span>
                  </>
                )}
              </button>
              <IconBubbleButton
                icon={soundEnabled ? 'soundOn' : 'soundOff'}
                label={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
                sizeClass="w-10 h-10 md:w-12 md:h-12 2xl:w-16 2xl:h-16"
                onClick={() => setSoundEnabled((prev) => !prev)}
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

            {/* Pause Overlay */}
            {isPaused && (
              <div className="absolute inset-0 z-45 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
                <div className="rounded-3xl bg-slate-900 border-2 border-cyan-300/50 p-6 md:p-10 text-center max-w-md w-full shadow-2xl">
                  <h2 className="text-2xl md:text-4xl font-black text-white mb-2">
                    Permainan Dijeda
                  </h2>
                  <p className="text-sm md:text-base text-cyan-100/80 mb-6">
                    Semua gelembung dan waktu sementara dihentikan.
                  </p>
                  <div className="flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPaused(false)}
                      className="w-full py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-lg cursor-pointer"
                    >
                      Lanjutkan Bermain
                    </button>
                    <button
                      type="button"
                      onClick={startRound}
                      className="w-full py-3 rounded-2xl bg-cyan-500/25 hover:bg-cyan-500/35 border border-cyan-300/40 text-white font-bold cursor-pointer"
                    >
                      Ulangi Dari Awal
                    </button>
                    <button
                      type="button"
                      onClick={handleBackToMenu}
                      className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold cursor-pointer"
                    >
                      Kembali ke Pengaturan
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'finished' && finalSummary && (
        <ResultsScreen
          summary={finalSummary}
          onReplay={startRound}
          onBackToMenu={handleBackToMenu}
          onExitToGameCenter={handleExitToGameCenter}
        />
      )}
    </div>
  );
};
