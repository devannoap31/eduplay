import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GameDefinition } from '@/types';
import {
  getAssetUrl,
  getAudioAssetUrl,
  getBackgroundAssetUrl,
} from '@/utils/asset.util';
import { captureKioskTokenFromUrl } from '../../services/kiosk.service';
import { useGameAudioSettings } from './audio-settings.store';
import { GamePreviewModal } from './components/GamePreviewModal';
import { TOWER_FLOORS } from './components/towerConfig';
import { CameraFocusCommand, UnderwaterTower3D } from './components/UnderwaterTower3D';
import { getAllRegisteredGames } from './game.registry';
import { useGameSession } from './session-manager/useGameSession';

const OCEAN_THEME_ASSETS = {
  backdrop: getAssetUrl('backgrounds/games/bg-2-hd.webp'),
  tirtanusaText: getBackgroundAssetUrl('landing', 'tirtanusa-text-hd.webp'),
  framePlay: getAssetUrl('icons/frame-play.svg'),
  playGlyph: getAssetUrl('icons/play.svg'),
  home: getAssetUrl('icons/btn-home.svg'),
  soundOn: getAssetUrl('icons/btn-sound-on.svg'),
  soundOff: getAssetUrl('icons/btn-sound-off.svg'),
  settings: getAssetUrl('icons/btn-settings.svg'),
  btnMusic: getAssetUrl('icons/btn-music.svg'),
  close: getAssetUrl('icons/btn-close.svg'),
  themeSong: getAudioAssetUrl('background-music', 'theme-song.mp3'),
} as const;

export const GameCenterHome: React.FC = () => {
  const navigate = useNavigate();
  const games = getAllRegisteredGames();
  const { initSession } = useGameSession();
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  const isMuted = useGameAudioSettings((s) => s.muted);
  const volume = useGameAudioSettings((s) => s.volume);
  const setVolume = useGameAudioSettings((s) => s.setVolume);
  const toggleMuted = useGameAudioSettings((s) => s.toggleMuted);

  const [isVolumeModalOpen, setIsVolumeModalOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [activeFloor, setActiveFloor] = useState<number | 'all'>('all');
  const [cameraCommand, setCameraCommand] = useState<CameraFocusCommand>({
    floor: 'all',
    nonce: 0,
  });

  const gamesBySlug = useMemo(() => {
    const map: Record<string, GameDefinition> = {};
    for (const g of games) {
      map[g.definition.slug] = g.definition;
    }
    return map;
  }, [games]);

  const selectedGame = selectedSlug ? gamesBySlug[selectedSlug] ?? null : null;

  // Capture kioskToken when IFP opens /game-center?kioskToken=...
  useEffect(() => {
    captureKioskTokenFromUrl();
  }, []);

  // Putar musik tema TIRTANUSA tersinkron dengan pengaturan suara dari Menu Activity
  useEffect(() => {
    if (!OCEAN_THEME_ASSETS.themeSong) return undefined;

    const initial = useGameAudioSettings.getState();
    const audio = new Audio(OCEAN_THEME_ASSETS.themeSong);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = initial.volume;
    audio.muted = initial.muted || initial.volume <= 0;
    bgmRef.current = audio;

    let unlocked = false;
    const tryPlay = () => {
      if (unlocked) return;
      audio
        .play()
        .then(() => {
          unlocked = true;
        })
        .catch(() => {
          // Menunggu interaksi sentuh/klik pertama di browser IFP
        });
    };

    tryPlay();
    window.addEventListener('pointerdown', tryPlay, { once: true });
    window.addEventListener('keydown', tryPlay, { once: true });

    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      bgmRef.current = null;
    };
  }, []);

  // Sinkronkan slider mute & volume secara langsung
  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;
    audio.muted = isMuted || volume === 0;
    audio.volume = volume;
  }, [isMuted, volume]);

  const handleToggleSound = () => {
    const wasMuted = isMuted || volume === 0;
    toggleMuted();

    const audio = bgmRef.current;
    if (audio && wasMuted) {
      audio.muted = false;
      void audio.play().catch(() => {});
    }
  };

  const handleStartGame = (slug: string) => {
    initSession(
      `session-${Date.now()}`,
      slug,
      'INDIVIDUAL',
      [
        {
          student: { id: 'tk-1', fullName: 'Faiz Ramadhan', nickname: 'Faiz' },
          turnOrder: 1,
          hasPlayed: false,
          score: 0,
        },
        {
          student: { id: 'tk-2', fullName: 'Aisyah Putri', nickname: 'Aisyah' },
          turnOrder: 2,
          hasPlayed: false,
          score: 0,
        },
      ],
    );
    navigate(`/game-center/play/${slug}`);
  };

  const triggerFloorFocus = (floor: number | 'all') => {
    setActiveFloor(floor);
    setCameraCommand((prev) => ({ floor, nonce: prev.nonce + 1 }));
  };

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#0E7490] select-none font-kid-body">
      {/* Latar Bawah Laut QHD Penuh Layar Tanpa Potongan Biru Tambahan */}
      <img
        src={OCEAN_THEME_ASSETS.backdrop}
        alt=""
        draggable={false}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
      />

      {/* Dunia 3D Menara Permainan TIRTANUSA */}
      <div className="absolute inset-0 z-10">
        <UnderwaterTower3D
          gamesBySlug={gamesBySlug}
          cameraCommand={cameraCommand}
          activeFloor={activeFloor}
          onActiveFloorChange={(floor) => setActiveFloor(floor)}
          onSelectGame={(slug) => setSelectedSlug(slug)}
        />
      </div>

      {/* Top Navbar Bersih: Tombol Home + Logo TIRTANUSA "Games Education" Tanpa Widget Kotak */}
      <div className="pointer-events-none fixed top-4 left-5 z-30 flex items-center gap-3 lg:top-6 lg:left-8 2xl:top-8 2xl:left-12">
        <Link
          to="/"
          aria-label="Kembali ke Menu Utama TIRTANUSA"
          title="Kembali ke Menu Utama"
          className="pointer-events-auto flex h-[64px] w-[64px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[80px] lg:w-[80px] 2xl:h-[104px] 2xl:w-[104px]"
        >
          <img
            src={OCEAN_THEME_ASSETS.home}
            alt="Home"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </Link>

        <div className="hidden sm:flex flex-col items-center">
          <img
            src={OCEAN_THEME_ASSETS.tirtanusaText}
            alt="TIRTANUSA"
            draggable={false}
            className="-mt-[15%] -mb-[12%] w-[168px] object-contain drop-shadow-[0_6px_14px_rgba(8,47,73,0.45)] lg:w-[215px] 2xl:w-[270px]"
          />
          <span className="font-kid-display text-xs font-bold tracking-[0.14em] text-[#FFFBEB] uppercase [text-shadow:0_2px_6px_rgba(8,47,73,0.85)] lg:text-sm 2xl:text-lg">
            Games Education
          </span>
        </div>
      </div>

      {/* Top Navbar Kanan Bersih: Tombol Suara ON/OFF & Volume Tanpa Background Tambahan */}
      <div className="fixed top-4 right-5 z-30 flex items-center gap-1 lg:top-6 lg:right-8 2xl:top-8 2xl:right-12">
        <button
          type="button"
          data-testid="btn-gamecenter-sound"
          onClick={handleToggleSound}
          aria-label={isMuted || volume === 0 ? 'Nyalakan musik tema' : 'Matikan musik tema'}
          title={isMuted || volume === 0 ? 'Nyalakan musik' : 'Matikan musik'}
          className="flex h-[64px] w-[64px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[80px] lg:w-[80px] 2xl:h-[104px] 2xl:w-[104px]"
        >
          <img
            src={isMuted || volume === 0 ? OCEAN_THEME_ASSETS.soundOff : OCEAN_THEME_ASSETS.soundOn}
            alt={isMuted || volume === 0 ? 'Suara Mati' : 'Suara Aktif'}
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>

        <button
          type="button"
          data-testid="btn-gamecenter-volume"
          onClick={() => setIsVolumeModalOpen((v) => !v)}
          aria-label="Atur volume musik"
          title="Atur volume musik"
          className="flex h-[64px] w-[64px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[80px] lg:w-[80px] 2xl:h-[104px] 2xl:w-[104px]"
        >
          <img
            src={OCEAN_THEME_ASSETS.settings}
            alt="Atur Volume"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>
      </div>

      {/* Navigasi Lantai Cepat di Sisi Kiri */}
      <nav
        aria-label="Pilih Lantai Menara"
        className="fixed top-1/2 left-4 z-30 hidden -translate-y-1/2 flex-col gap-2 rounded-3xl border-2 border-white/75 bg-sky-950/35 p-2 backdrop-blur-md sm:flex lg:left-6"
      >
        {[...TOWER_FLOORS].reverse().map((floor) => {
          const isCurrent = activeFloor === floor.floor;
          return (
            <button
              key={floor.floor}
              type="button"
              data-testid={`btn-floor-${floor.floor}`}
              onClick={() => triggerFloorFocus(floor.floor)}
              title={floor.label}
              className={`cursor-pointer rounded-2xl px-3 py-2 text-xs font-black tracking-wide transition-all duration-150 lg:text-sm ${
                isCurrent
                  ? 'scale-105 bg-amber-400 text-amber-950 shadow-md'
                  : 'bg-white/20 text-white hover:bg-white/35'
              }`}
            >
              {floor.shortLabel}
            </button>
          );
        })}
        <button
          type="button"
          data-testid="btn-floor-all"
          onClick={() => triggerFloorFocus('all')}
          title="Lihat seluruh menara"
          className={`mt-1 cursor-pointer rounded-2xl border border-white/50 px-2.5 py-1.5 text-[11px] font-extrabold transition-all duration-150 lg:text-xs ${
            activeFloor === 'all'
              ? 'bg-white text-sky-950 shadow-md'
              : 'bg-sky-900/45 text-sky-50 hover:bg-sky-800/70'
          }`}
        >
          Semua
        </button>
      </nav>

      {/* Modal Detail Permainan Saat Jendela Menara Diklik */}
      <GamePreviewModal
        definition={selectedGame}
        framePlayUrl={OCEAN_THEME_ASSETS.framePlay}
        playGlyphUrl={OCEAN_THEME_ASSETS.playGlyph}
        closeIconUrl={OCEAN_THEME_ASSETS.close}
        onClose={() => setSelectedSlug(null)}
        onStartPlay={handleStartGame}
      />

      {/* Modal Pengaturan Volume Musik */}
      {isVolumeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-6 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Pengaturan Volume Musik"
          onClick={() => setIsVolumeModalOpen(false)}
        >
          <div
            className="relative flex w-full max-w-[540px] flex-col items-center rounded-[36px] border-4 border-amber-400 bg-gradient-to-b from-amber-50 to-orange-50 px-7 py-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsVolumeModalOpen(false)}
              aria-label="Tutup pengaturan volume"
              className="absolute -top-6 -right-6 flex h-[76px] w-[76px] cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-90 focus:outline-none lg:h-[90px] lg:w-[90px]"
            >
              <img
                src={OCEAN_THEME_ASSETS.close}
                alt="Tutup"
                draggable={false}
                className="h-full w-full object-contain drop-shadow-xl"
              />
            </button>

            <h2 className="font-kid-display mb-6 text-center text-3xl font-bold text-amber-950">
              Volume Musik
            </h2>

            <div className="flex w-full items-center gap-5 rounded-[28px] border-4 border-amber-200 bg-white px-6 py-5 shadow-sm">
              <img
                src={OCEAN_THEME_ASSETS.btnMusic}
                alt="Volume Musik"
                draggable={false}
                className="h-[74px] w-[74px] shrink-0 object-contain drop-shadow lg:h-[88px] lg:w-[88px]"
              />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-kid-display text-xl font-bold text-slate-800">
                    Musik Latar
                  </span>
                  <span className="font-kid-display text-xl font-bold text-amber-700 tabular-nums">
                    {isMuted ? 0 : Math.round(volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : Math.round(volume * 100)}
                  onChange={(e) => {
                    const nextVol = Number(e.target.value) / 100;
                    setVolume(nextVol);
                    const audio = bgmRef.current;
                    if (audio && nextVol > 0) {
                      audio.muted = false;
                      void audio.play().catch(() => {});
                    }
                  }}
                  className="h-3 w-full cursor-pointer accent-amber-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
