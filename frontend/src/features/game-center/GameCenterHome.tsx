import React, { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { Link } from 'react-router-dom';
import { getAssetUrl, getAudioAssetUrl, getGameAssetUrl } from '@/utils/asset.util';
import { useGameAudioSettings } from './audio-settings.store';
import { KindergartenCardArt } from './components/KindergartenCardArt';
import { getAllRegisteredGames } from './game.registry';
import { useGameSession } from './session-manager/useGameSession';
import { captureKioskTokenFromUrl } from '../../services/kiosk.service';
import './game-center.css';

const OCEAN_THEME_ASSETS = {
  backdrop: getAssetUrl('backgrounds/games/bg-1-hd.webp'),
  ship: getGameAssetUrl('kindergarten', 'number-rush', 'ship.png'),
  bubbleBlue: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_blue.png'),
  bubblePink: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pink.png'),
  bubbleYellow: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_yellow.png'),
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

interface CardPalette {
  shellBorder: string;
  bottomShadow: string;
  titleColor: string;
}

const CARD_PALETTES: Record<string, CardPalette> = {
  'number-ordering': {
    shellBorder: 'border-[#F59E0B]',
    bottomShadow: 'shadow-[0_8px_0_#D97706]',
    titleColor: 'text-[#0F3D5E]',
  },
  'picture-word-match': {
    shellBorder: 'border-[#14B8A6]',
    bottomShadow: 'shadow-[0_8px_0_#0F766E]',
    titleColor: 'text-[#0F3D5E]',
  },
  'guided-writing': {
    shellBorder: 'border-[#FB7185]',
    bottomShadow: 'shadow-[0_8px_0_#E11D48]',
    titleColor: 'text-[#0F3D5E]',
  },
  'sort-it': {
    shellBorder: 'border-[#22C55E]',
    bottomShadow: 'shadow-[0_8px_0_#15803D]',
    titleColor: 'text-[#0F3D5E]',
  },
  'number-rush': {
    shellBorder: 'border-[#38BDF8]',
    bottomShadow: 'shadow-[0_8px_0_#0284C7]',
    titleColor: 'text-[#0F3D5E]',
  },
  mathquest: {
    shellBorder: 'border-[#0EA5E9]',
    bottomShadow: 'shadow-[0_8px_0_#0369A1]',
    titleColor: 'text-[#0F3D5E]',
  },
  'monster-tavern': {
    shellBorder: 'border-[#06B6D4]',
    bottomShadow: 'shadow-[0_8px_0_#0E7490]',
    titleColor: 'text-[#0F3D5E]',
  },
};

const KID_FRIENDLY_SUMMARIES: Record<string, string> = {
  'number-ordering': 'Urutkan angka dengan kartu warna',
  'picture-word-match': 'Cocokkan gambar hewan & benda',
  'guided-writing': 'Tulis angka 1–10 dan huruf Arab',
  'sort-it': 'Kelompokkan bentuk dan warna',
  'number-rush': 'Tembak gelembung angka dari kapal',
  mathquest: 'Berlayar di lautan 3D & jawab soal',
  'monster-tavern': 'Layani kedai tepi pantai ceria',
};

export const GameCenterHome: React.FC = () => {
  const games = getAllRegisteredGames();
  const { initSession } = useGameSession();
  const decorRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  const isMuted = useGameAudioSettings((s) => s.muted);
  const volume = useGameAudioSettings((s) => s.volume);
  const setVolume = useGameAudioSettings((s) => s.setVolume);
  const toggleMuted = useGameAudioSettings((s) => s.toggleMuted);
  const [isVolumeModalOpen, setIsVolumeModalOpen] = useState(false);

  // Capture kioskToken when IFP opens /game-center?kioskToken=...
  useEffect(() => {
    captureKioskTokenFromUrl();
  }, []);

  // Play TIRTANUSA theme song cleanly on /game-center with browser autoplay fallback
  useEffect(() => {
    if (!OCEAN_THEME_ASSETS.themeSong) return;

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
          // Will unlock on first pointer or keyboard gesture
        });
    };

    tryPlay();

    const onFirstGesture = () => {
      tryPlay();
    };

    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      bgmRef.current = null;
    };
  }, []);

  // Sync mute & volume slider dynamically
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

  useEffect(() => {
    const decorRoot = decorRef.current;
    const gridRoot = gridRef.current;
    const cleanups: Array<{ cancel: () => void }> = [];

    if (decorRoot) {
      const floaters = decorRoot.querySelectorAll('.ocean-floater');
      cleanups.push(
        animate(floaters, {
          translateY: [-8, 8],
          duration: 3200,
          loop: true,
          alternate: true,
          ease: 'inOutSine',
        }),
      );
    }

    if (gridRoot) {
      const cards = gridRoot.querySelectorAll('.ocean-game-card');
      cleanups.push(
        animate(cards, {
          opacity: [0, 1],
          translateY: [18, 0],
          duration: 420,
          delay: stagger(55),
          ease: 'outBack',
        }),
      );
    }

    return () => {
      for (const anim of cleanups) {
        anim.cancel();
      }
    };
  }, []);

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
  };

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-[#0E7490] select-none font-kid-body">
      {/* Latar Bawah Laut bg-1 HD Ringan Tetap Diam di Belakang */}
      <img
        src={OCEAN_THEME_ASSETS.backdrop}
        alt=""
        draggable={false}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover object-bottom"
      />

      {/* Dekorasi Laut Mengambang Tetap Diam */}
      <div
        ref={decorRef}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        <img
          src={OCEAN_THEME_ASSETS.ship}
          alt=""
          className="ocean-floater hidden md:block absolute top-24 left-[2.5%] h-20 w-20 object-contain opacity-95 drop-shadow-lg lg:h-24 lg:w-24 2xl:h-36 2xl:w-36"
        />
        <img
          src={OCEAN_THEME_ASSETS.bubbleBlue}
          alt=""
          className="ocean-floater hidden sm:block absolute top-24 right-[4.5%] h-11 w-11 object-contain opacity-90 lg:h-14 lg:w-14 2xl:h-20 2xl:w-20"
        />
        <img
          src={OCEAN_THEME_ASSETS.bubbleYellow}
          alt=""
          className="ocean-floater hidden lg:block absolute top-38 right-[8.5%] h-8 w-8 object-contain opacity-85 lg:h-10 lg:w-10 2xl:h-14 2xl:w-14"
        />
        <img
          src={OCEAN_THEME_ASSETS.bubblePink}
          alt=""
          className="ocean-floater hidden md:block absolute bottom-10 left-[3%] h-12 w-12 object-contain opacity-80 2xl:h-20 2xl:w-20"
        />
      </div>

      {/* Bar Navigasi & Judul Atas Tetap (Tidak Ikut Terscroll) */}
      <header className="relative z-30 mx-auto flex w-full max-w-[1440px] shrink-0 items-center justify-between gap-3 px-4 pt-3 pb-3 sm:px-6 md:pt-4 md:pb-4 lg:px-10 2xl:max-w-[1860px] 2xl:px-14 2xl:pt-6 2xl:pb-6">
        {/* Tombol Home Kembali ke Activity Menu */}
        <Link
          to="/"
          aria-label="Kembali ke Menu Utama TIRTANUSA"
          title="Kembali ke Menu Utama"
          className="flex h-[56px] w-[56px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[72px] lg:w-[72px] 2xl:h-[96px] 2xl:w-[96px]"
        >
          <img
            src={OCEAN_THEME_ASSETS.home}
            alt="Home"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </Link>

        {/* Papan Judul Tengah */}
        <div className="inline-block rounded-[1.5rem] border-4 border-[#F59E0B] bg-[#FFF8E7] px-5 py-2 text-center shadow-[0_7px_0_#D97706,0_14px_24px_rgba(7,46,79,0.32)] sm:px-8 sm:py-2.5 2xl:rounded-[2rem] 2xl:px-14 2xl:py-4">
          <h1 className="font-kid-display text-xl leading-tight font-bold tracking-tight text-[#0C4A6E] sm:text-3xl lg:text-[2rem] 2xl:text-5xl">
            Dunia Bermain Laut
          </h1>
          <p className="mt-0.5 text-xs font-extrabold text-[#0284C7] sm:text-sm lg:text-[0.92rem] 2xl:text-xl">
            Ayo belajar sambil bermain dan menjelajahi dunia laut!
          </p>
        </div>

        {/* Tombol Suara ON/OFF & Volume */}
        <div className="flex shrink-0 items-center -space-x-1 lg:space-x-0.5">
          <button
            type="button"
            data-testid="btn-gamecenter-sound"
            onClick={handleToggleSound}
            aria-label={isMuted || volume === 0 ? 'Nyalakan musik tema' : 'Matikan musik tema'}
            title={isMuted || volume === 0 ? 'Nyalakan musik' : 'Matikan musik'}
            className="flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[72px] lg:w-[72px] 2xl:h-[96px] 2xl:w-[96px]"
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
            className="flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[72px] lg:w-[72px] 2xl:h-[96px] 2xl:w-[96px]"
          >
            <img
              src={OCEAN_THEME_ASSETS.settings}
              alt="Atur Volume"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-lg"
            />
          </button>
        </div>
      </header>

      {/* Zona Scroll Khusus Daftar Menu Game (Halus Tanpa Scrollbar Samping Kanan) */}
      <div className="gc-games-scroll relative z-20 min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-[1120px] px-4 pt-3 pb-6 sm:px-6 md:pt-4 lg:px-8 2xl:max-w-[1620px] 2xl:px-14 2xl:pt-5 2xl:pb-10">
          {/* 6 Card Pertama (3 Atas + 3 Bawah) Muat Rapi di 1 Layar Fullscreen */}
          <div
            ref={gridRef}
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 md:gap-4 lg:gap-4.5 2xl:gap-7"
          >
            {games.map(({ definition }, idx) => {
              const palette =
                CARD_PALETTES[definition.slug] ?? CARD_PALETTES['number-ordering'];
              const shortSummary =
                KID_FRIENDLY_SUMMARIES[definition.slug] ?? definition.description;
              const centerLastSingle =
                idx === games.length - 1 && games.length % 3 === 1 ? 'md:col-start-2' : '';

              return (
                <Link
                  key={definition.slug}
                  to={`/game-center/play/${definition.slug}`}
                  onClick={() => handleStartGame(definition.slug)}
                  data-testid={`game-card-${definition.slug}`}
                  className={`ocean-game-card group flex flex-col justify-between rounded-[1.55rem] border-4 bg-[#FFFDF7] p-2.5 transition-transform duration-150 hover:-translate-y-1.5 active:translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 md:p-3 2xl:rounded-[2rem] 2xl:p-4 ${palette.shellBorder} ${palette.bottomShadow} ${centerLastSingle}`}
                >
                  {/* Bingkai Ilustrasi Permainan */}
                  <div className="h-24 w-full overflow-hidden rounded-[1.1rem] border-2 border-[#BAE6FD] shadow-inner sm:h-26 lg:h-[6.65rem] xl:h-[7.15rem] 2xl:h-44">
                    <KindergartenCardArt slug={definition.slug} />
                  </div>

                  {/* Judul & Deskripsi Ringkas */}
                  <div className="px-1.5 pt-2 pb-1 text-center 2xl:pt-4 2xl:pb-2">
                    <h2
                      className={`font-kid-display text-base leading-tight font-bold sm:text-lg lg:text-[1.1rem] xl:text-[1.18rem] 2xl:text-3xl ${palette.titleColor}`}
                    >
                      {definition.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-xs font-bold text-[#336B87] lg:text-[0.8rem] 2xl:text-xl">
                      {shortSummary}
                    </p>
                  </div>

                  {/* Tombol Hijau EduPlay Main! */}
                  <div className="flex justify-center pt-0.5 pb-0.5">
                    <div className="relative inline-flex aspect-[2064/1152] w-36 items-center justify-center transition-transform duration-150 group-hover:scale-105 sm:w-38 lg:w-40 2xl:w-56">
                      <img
                        src={OCEAN_THEME_ASSETS.framePlay}
                        alt=""
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_4px_8px_rgba(12,74,110,0.28)]"
                      />
                      <span className="relative z-10 inline-flex items-center justify-center gap-1 pr-2 pb-[3%] font-kid-display text-base font-bold text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)] sm:text-[1.05rem] 2xl:text-2xl">
                        <img
                          src={OCEAN_THEME_ASSETS.playGlyph}
                          alt=""
                          draggable={false}
                          className="-mx-2.5 h-9 w-9 object-contain sm:-mx-3 sm:h-10 sm:w-10 2xl:-mx-4 2xl:h-16 2xl:w-16"
                        />
                        <span>Main!</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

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
