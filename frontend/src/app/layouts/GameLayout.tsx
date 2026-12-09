import React, { useEffect, useRef, useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Home, Volume2, VolumeX } from 'lucide-react';
import { useGameAudioSettings } from '../../features/game-center/audio-settings.store';

export const GameLayout: React.FC = () => {
  const volume = useGameAudioSettings((state) => state.volume);
  const muted = useGameAudioSettings((state) => state.muted);
  const setVolume = useGameAudioSettings((state) => state.setVolume);
  const toggleMuted = useGameAudioSettings((state) => state.toggleMuted);

  const [isVolumePanelOpen, setIsVolumePanelOpen] = useState(false);
  const volumePanelRef = useRef<HTMLDivElement | null>(null);

  const isSoundOn = !muted && volume > 0;
  const displayPercent = isSoundOn ? Math.round(volume * 100) : 0;

  useEffect(() => {
    if (!isVolumePanelOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const panel = volumePanelRef.current;
      if (panel && !panel.contains(event.target as Node)) {
        setIsVolumePanelOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsVolumePanelOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVolumePanelOpen]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-400 via-indigo-200 to-amber-100 flex flex-col select-none overflow-hidden">
      {/* Top Game Bar */}
      <header className="px-6 py-4 flex items-center justify-between z-30">
        <Link
          to="/game-center"
          className="flex items-center gap-2 px-4 py-2 bg-white/90 hover:bg-white text-indigo-900 font-bold rounded-2xl shadow-md border-2 border-indigo-200 active:scale-95 transition-all text-sm md:text-base touch-target-large"
        >
          <Home className="w-6 h-6 text-indigo-600" />
          <span>Kembali ke Menu</span>
        </Link>

        <div className="relative flex items-center gap-3" ref={volumePanelRef}>
          <button
            type="button"
            onClick={() => setIsVolumePanelOpen((prev) => !prev)}
            aria-label="Atur volume suara game"
            aria-expanded={isVolumePanelOpen}
            title={`Volume suara game: ${displayPercent}%`}
            data-testid="btn-layout-volume"
            className="relative p-3 bg-amber-400 hover:bg-amber-300 text-amber-950 rounded-2xl shadow-md border-2 border-amber-500 font-bold transition-all touch-target-large active:scale-95 cursor-pointer"
          >
            {isSoundOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>

          {isVolumePanelOpen && (
            <div
              role="dialog"
              aria-label="Pengaturan Volume Suara"
              className="absolute right-0 top-full z-50 mt-3 w-72 rounded-2xl border-2 border-amber-400 bg-white p-4 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-black text-slate-800">Volume Suara</span>
                <span className="text-sm font-black tabular-nums text-amber-700">
                  {displayPercent}%
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={displayPercent}
                onChange={(event) => setVolume(Number(event.target.value) / 100)}
                aria-label="Atur besar volume suara"
                className="h-3 w-full cursor-pointer accent-amber-500"
              />

              <button
                type="button"
                onClick={toggleMuted}
                className="mt-4 w-full rounded-xl border-2 border-amber-300 bg-amber-100 px-3 py-2 text-sm font-bold text-amber-900 transition-colors hover:bg-amber-200 cursor-pointer"
              >
                {isSoundOn ? 'Bisukan Suara' : 'Nyalakan Suara'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Game Screen */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 max-w-6xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};
