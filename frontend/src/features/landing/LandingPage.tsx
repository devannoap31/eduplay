import React, { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { Gamepad2, GraduationCap, LogOut, LucideIcon, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAssetUrl, getAudioAssetUrl, getBackgroundAssetUrl } from '@/utils/asset.util';
import { useAuthStore } from '../authentication/auth.store';
import { useGameAudioSettings } from '../game-center/audio-settings.store';
import { LandingExitModal, LandingSettingsModal } from './components/LandingModals';
import { scheduleSplashBubbleSfx } from './utils/bubbleSfx';
import './landing.css';

const LANDING_ASSETS = {
  splashBg: getBackgroundAssetUrl('landing', 'landing-bg-hd.webp'),
  tirtanusaText: getBackgroundAssetUrl('landing', 'tirtanusa-text-hd.webp'),
  menuActivityBg: getBackgroundAssetUrl('landing', 'activity-bg-hd.webp'),
  soundOn: getAssetUrl('icons/btn-sound-on.svg'),
  soundOff: getAssetUrl('icons/btn-sound-off.svg'),
  themeSong: getAudioAssetUrl('background-music', 'theme-song.mp3'),
} as const;

const SPLASH_DURATION_MS = 6250;

// Garis puncak gundukan pasir bagian depan pada landing-bg-hd.webp (lebih maju dari tengah)
const FRONT_SAND_MOUND_CLIP =
  'polygon(0% 65%, 10% 66.5%, 18% 66.8%, 25% 68.6%, 32% 67.6%, 38% 66.6%, 44% 65.4%, 49% 64.8%, 54% 65.4%, 61% 67.1%, 69% 66.2%, 76% 67.6%, 83% 69.2%, 91% 67.6%, 100% 66%, 100% 100%, 0% 100%)';

// Gelembung mencuat & bertebaran keluar dari pasir depan saat TIRTANUSA muncul
const SPLASH_BURST_BUBBLES = [
  { left: '31%', top: '65%', size: 22, delay: '0.52s', dur: '2.1s', burstX: '-92px', burstY: '-230px' },
  { left: '34%', top: '65.5%', size: 14, delay: '0.68s', dur: '1.9s', burstX: '-68px', burstY: '-185px' },
  { left: '37%', top: '64.5%', size: 32, delay: '0.48s', dur: '2.4s', burstX: '-74px', burstY: '-290px' },
  { left: '40%', top: '64.5%', size: 18, delay: '0.78s', dur: '2.0s', burstX: '-42px', burstY: '-240px' },
  { left: '43%', top: '64.2%', size: 36, delay: '0.55s', dur: '2.5s', burstX: '-36px', burstY: '-315px' },
  { left: '46%', top: '64%', size: 16, delay: '0.88s', dur: '1.85s', burstX: '-16px', burstY: '-210px' },
  { left: '48.5%', top: '63.8%', size: 28, delay: '0.5s', dur: '2.45s', burstX: '-10px', burstY: '-330px' },
  { left: '51%', top: '64%', size: 20, delay: '0.72s', dur: '2.15s', burstX: '14px', burstY: '-275px' },
  { left: '53.5%', top: '64.2%', size: 38, delay: '0.58s', dur: '2.55s', burstX: '34px', burstY: '-310px' },
  { left: '56.5%', top: '64.6%', size: 15, delay: '0.84s', dur: '1.95s', burstX: '48px', burstY: '-215px' },
  { left: '59.5%', top: '64.8%', size: 30, delay: '0.62s', dur: '2.35s', burstX: '72px', burstY: '-280px' },
  { left: '63%', top: '65.2%', size: 22, delay: '0.74s', dur: '2.2s', burstX: '90px', burstY: '-235px' },
  { left: '66.5%', top: '65.6%', size: 14, delay: '0.92s', dur: '1.9s', burstX: '104px', burstY: '-180px' },
  // Gelombang susulan saat logo mengambang & turun ke pasir
  { left: '35%', top: '63%', size: 18, delay: '1.45s', dur: '2.3s', burstX: '-52px', burstY: '-215px' },
  { left: '42%', top: '62%', size: 24, delay: '1.65s', dur: '2.4s', burstX: '-24px', burstY: '-250px' },
  { left: '49%', top: '61.5%', size: 15, delay: '1.85s', dur: '2.1s', burstX: '8px', burstY: '-230px' },
  { left: '55%', top: '62%', size: 26, delay: '1.55s', dur: '2.45s', burstX: '28px', burstY: '-255px' },
  { left: '62%', top: '63.5%', size: 16, delay: '1.95s', dur: '2.15s', burstX: '64px', burstY: '-205px' },
  { left: '39%', top: '64.8%', size: 20, delay: '4.15s', dur: '1.75s', burstX: '-48px', burstY: '-165px' },
  { left: '47%', top: '64.2%', size: 24, delay: '4.25s', dur: '1.7s', burstX: '-12px', burstY: '-185px' },
  { left: '54%', top: '64.4%', size: 22, delay: '4.3s', dur: '1.7s', burstX: '22px', burstY: '-180px' },
  { left: '61%', top: '65%', size: 16, delay: '4.2s', dur: '1.75s', burstX: '54px', burstY: '-160px' },
] as const;

// Gelembung kecil mengapung halus di latar belakang Activity Menu
const MENU_AMBIENT_BUBBLES = [
  { left: '8%', top: '72%', size: 11, delay: '0s', dur: '4.8s', driftX: '14px' },
  { left: '14%', top: '64%', size: 15, delay: '1.1s', dur: '5.2s', driftX: '-12px' },
  { left: '22%', top: '78%', size: 9, delay: '2.3s', dur: '4.4s', driftX: '10px' },
  { left: '29%', top: '58%', size: 13, delay: '0.7s', dur: '5.0s', driftX: '16px' },
  { left: '36%', top: '84%', size: 12, delay: '1.8s', dur: '4.9s', driftX: '-14px' },
  { left: '46%', top: '82%', size: 10, delay: '0.4s', dur: '4.6s', driftX: '12px' },
  { left: '53%', top: '76%', size: 14, delay: '2.6s', dur: '5.1s', driftX: '-10px' },
  { left: '60%', top: '68%', size: 9, delay: '1.5s', dur: '4.5s', driftX: '14px' },
  { left: '68%', top: '74%', size: 16, delay: '0.9s', dur: '5.4s', driftX: '-16px' },
  { left: '76%', top: '82%', size: 11, delay: '2.1s', dur: '4.7s', driftX: '12px' },
  { left: '84%', top: '66%', size: 14, delay: '0.3s', dur: '5.0s', driftX: '-12px' },
  { left: '91%', top: '74%', size: 10, delay: '1.7s', dur: '4.3s', driftX: '-15px' },
  { left: '19%', top: '42%', size: 10, delay: '2.9s', dur: '4.6s', driftX: '11px' },
  { left: '65%', top: '45%', size: 12, delay: '3.2s', dur: '4.8s', driftX: '-11px' },
] as const;

interface ActivityPlankConfig {
  id: 'game-center' | 'ruang-guru' | 'setting' | 'exit';
  testId: string;
  label: string;
  icon: LucideIcon;
  tiltDeg: number;
  box: React.CSSProperties;
  labelArea: React.CSSProperties;
  clipPath: string;
}

// Koordinat dan kemiringan 1:1 mengikuti garis tengah 4 papan panah kayu di activity-bg.webp (16:9)
const ACTIVITY_WOOD_PLANKS: readonly ActivityPlankConfig[] = [
  {
    id: 'game-center',
    testId: 'menu-game-center',
    label: 'Game Center',
    icon: Gamepad2,
    tiltDeg: 3.4,
    box: { left: '38.9%', top: '38.0%', width: '15.2%', height: '7.4%' },
    labelArea: { left: '15%', right: '3%', top: '12%', bottom: '8%' },
    clipPath: 'polygon(0% 44%, 20% 4%, 99% 20%, 99% 96%, 18% 85%)',
  },
  {
    id: 'ruang-guru',
    testId: 'menu-ruang-guru',
    label: 'Ruang Guru',
    icon: GraduationCap,
    tiltDeg: -4.6,
    box: { left: '42.0%', top: '45.2%', width: '15.8%', height: '8.5%' },
    labelArea: { left: '3%', right: '18%', top: '14%', bottom: '10%' },
    clipPath: 'polygon(1% 25%, 78% 4%, 100% 43%, 82% 82%, 2% 98%)',
  },
  {
    id: 'setting',
    testId: 'menu-setting',
    label: 'Setting',
    icon: Settings,
    tiltDeg: 1.1,
    box: { left: '39.0%', top: '53.6%', width: '14.8%', height: '7.0%' },
    labelArea: { left: '15%', right: '3%', top: '10%', bottom: '8%' },
    clipPath: 'polygon(0% 43%, 19% 4%, 99% 10%, 99% 96%, 18% 94%)',
  },
  {
    id: 'exit',
    testId: 'menu-exit',
    label: 'Exit',
    icon: LogOut,
    tiltDeg: -4.7,
    box: { left: '43.1%', top: '61.2%', width: '13.5%', height: '7.9%' },
    labelArea: { left: '3%', right: '17%', top: '12%', bottom: '10%' },
    clipPath: 'polygon(1% 26%, 79% 4%, 100% 42%, 82% 82%, 2% 98%)',
  },
] as const;

// Putar animasi splash di awal membuka website; kembali ke '/' di dalam sesi SPA langsung ke Menu Activity
let hasPlayedSplashThisVisit = false;

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const volume = useGameAudioSettings((s) => s.volume);
  const muted = useGameAudioSettings((s) => s.muted);
  const toggleMuted = useGameAudioSettings((s) => s.toggleMuted);
  const isSoundOff = muted || volume <= 0;

  const [phase, setPhase] = useState<'splash' | 'menu'>(() =>
    hasPlayedSplashThisVisit ? 'menu' : 'splash',
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isExitOpen, setIsExitOpen] = useState(false);

  const signPostRef = useRef<HTMLDivElement | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  // Preload aset landing agar transisi antar scene mulus tanpa jeda
  useEffect(() => {
    [LANDING_ASSETS.splashBg, LANDING_ASSETS.tirtanusaText, LANDING_ASSETS.menuActivityBg].forEach(
      (url) => {
        if (!url) return;
        const img = new Image();
        img.src = url;
      },
    );
  }, []);

  // Timer otomatis transisi Splash -> Activity Menu tepat setelah teks masuk kembali ke pasir
  useEffect(() => {
    if (phase !== 'splash') return undefined;
    const timer = window.setTimeout(() => {
      hasPlayedSplashThisVisit = true;
      setPhase('menu');
    }, SPLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Efek suara gelembung air bertebaran keluar tepat saat teks TIRTANUSA mencuat dari pasir
  useEffect(() => {
    if (phase !== 'splash') return undefined;
    return scheduleSplashBubbleSfx(620, () => useGameAudioSettings.getState());
  }, [phase]);

  // Animasi muncul halus label di atas 4 papan kayu saat Menu Activity tampil
  useEffect(() => {
    if (phase !== 'menu' || !signPostRef.current) return undefined;
    const items = signPostRef.current.querySelectorAll('.tirtanusa-plank-btn');
    const anim = animate(items, {
      opacity: [0, 1],
      duration: 420,
      delay: stagger(75),
      ease: 'outCubic',
    });
    return () => {
      anim.cancel();
    };
  }, [phase]);

  // Putar musik tema TIRTANUSA dengan sinkronisasi volume & autoplay fallback
  useEffect(() => {
    if (!LANDING_ASSETS.themeSong) return undefined;
    const initial = useGameAudioSettings.getState();
    const audio = new Audio(LANDING_ASSETS.themeSong);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = initial.volume;
    audio.muted = initial.muted || initial.volume <= 0;
    bgmRef.current = audio;

    let started = false;
    const tryPlay = () => {
      if (started) return;
      audio
        .play()
        .then(() => {
          started = true;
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

  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted || volume <= 0;
  }, [volume, muted]);

  const handleToggleSound = () => {
    const wasOff = isSoundOff;
    toggleMuted();
    const audio = bgmRef.current;
    if (wasOff && audio && audio.paused) {
      audio.play().catch(() => {});
    }
  };

  const handlePlankAction = (plankId: ActivityPlankConfig['id']) => {
    if (plankId === 'game-center') {
      navigate('/game-center');
      return;
    }
    if (plankId === 'ruang-guru') {
      const canAccessDashboard =
        Boolean(accessToken && user) &&
        user?.roles.some((role) => role === 'ROOT' || role === 'SCHOOL_ADMIN' || role === 'TEACHER');
      navigate(canAccessDashboard ? '/dashboard' : '/login');
      return;
    }
    if (plankId === 'setting') {
      setIsSettingsOpen(true);
      return;
    }
    setIsExitOpen(true);
  };

  if (phase === 'splash') {
    return (
      <div
        className="fixed inset-0 z-40 h-dvh w-screen overflow-hidden bg-[#0284C7] select-none font-kid-body"
        aria-label="Memuat TIRTANUSA"
      >
        {/* Panggung rasio 16:9 HD penuh agar posisi pasir depan & gelembung sejajar presisi 1:1 */}
        <div
          className="relative top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
          style={{
            width: 'max(100vw, calc(100dvh * 16 / 9))',
            height: 'max(100dvh, calc(100vw * 9 / 16))',
          }}
        >
          {/* Lapisan 1: Hamparan dasar laut HD 4K penuh */}
          <img
            src={LANDING_ASSETS.splashBg}
            alt="Hamparan Dasar Laut TIRTANUSA"
            draggable={false}
            decoding="sync"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
          />

          {/* Lapisan 2: Teks 3D TIRTANUSA muncul dari gundukan pasir depan, mengambang, lalu tenggelam kembali */}
          <img
            src={LANDING_ASSETS.tirtanusaText}
            alt="TIRTANUSA"
            draggable={false}
            decoding="sync"
            className="tirtanusa-splash-logo pointer-events-none absolute top-[29%] left-1/2 z-10 w-[49%] min-w-[300px] max-w-[840px] object-contain drop-shadow-[0_20px_30px_rgba(8,47,73,0.44)]"
          />

          {/* Lapisan 3: Gundukan pasir depan menutupi bagian bawah teks saat terpendam */}
          <img
            src={LANDING_ASSETS.splashBg}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="sync"
            style={{ clipPath: FRONT_SAND_MOUND_CLIP }}
            className="pointer-events-none absolute inset-0 z-20 h-full w-full object-cover"
          />

          {/* Lapisan 4: Ledakan gelembung mencuat keluar menyebar saat TIRTANUSA menerobos gundukan pasir */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
            {SPLASH_BURST_BUBBLES.map((b, idx) => (
              <span
                key={idx}
                className="tirtanusa-bubble-orb tirtanusa-splash-burst-bubble absolute rounded-full"
                style={
                  {
                    left: b.left,
                    top: b.top,
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                    '--burst-delay': b.delay,
                    '--burst-dur': b.dur,
                    '--burst-x': b.burstX,
                    '--burst-y': b.burstY,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tirtanusa-menu-enter fixed inset-0 z-40 h-dvh w-screen overflow-hidden bg-[#0E7490] select-none font-kid-body">
      {/* Panggung 16:9 presisi agar area klik & teks menu menyatu sempurna di dalam 4 papan kayu activity-bg.webp */}
      <div
        className="relative top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
        style={{
          width: 'max(100vw, calc(100dvh * 16 / 9))',
          height: 'max(100dvh, calc(100vw * 9 / 16))',
          containerType: 'size',
        }}
      >
        {/* Background Activity Menu sudah berisi tiang dan 4 papan kayu panah */}
        <img
          src={LANDING_ASSETS.menuActivityBg}
          alt="Menu Utama TIRTANUSA"
          draggable={false}
          decoding="sync"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
        />

        {/* Gelembung-gelembung kecil lembut naik perlahan di area bawah laut Activity Menu */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
          {MENU_AMBIENT_BUBBLES.map((b, idx) => (
            <span
              key={idx}
              className="tirtanusa-bubble-orb tirtanusa-menu-bubble absolute rounded-full"
              style={
                {
                  left: b.left,
                  top: b.top,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  '--bubble-delay': b.delay,
                  '--bubble-dur': b.dur,
                  '--drift-x': b.driftX,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Crest Logo TIRTANUSA Mengambang Agak ke Kiri & Bawah di Dekat Gapura Batu */}
        <div className="tirtanusa-gentle-float pointer-events-none absolute top-[7.5%] left-[12.5%] z-10 w-[29%]">
          <img
            src={LANDING_ASSETS.tirtanusaText}
            alt="TIRTANUSA"
            draggable={false}
            className="h-auto w-full object-contain drop-shadow-[0_12px_20px_rgba(8,47,73,0.42)]"
          />
        </div>

        {/* 4 Area Klik & Teks Langsung Mengikuti Kemiringan Papan Kayu Tanpa Kotak Bayangan */}
        <nav
          ref={signPostRef}
          aria-label="Menu Aktivitas TIRTANUSA"
          className="absolute inset-0 z-20"
        >
          {ACTIVITY_WOOD_PLANKS.map((plank) => {
            const Icon = plank.icon;

            return (
              <button
                key={plank.id}
                type="button"
                data-testid={plank.testId}
                aria-label={plank.label}
                onClick={() => handlePlankAction(plank.id)}
                style={{
                  ...plank.box,
                  clipPath: plank.clipPath,
                }}
                className="tirtanusa-plank-btn group absolute cursor-pointer bg-transparent focus-visible:outline-none"
              >
                <span
                  style={plank.labelArea}
                  className="pointer-events-none absolute z-10 flex items-center justify-center"
                >
                  <span
                    style={{
                      transform: `rotate(${plank.tiltDeg}deg)`,
                      fontSize: 'clamp(11px, 1.18cqw, 26px)',
                    }}
                    className="inline-flex items-center justify-center gap-[0.42em] font-black tracking-wide whitespace-nowrap text-[#FFFDF5] [text-shadow:0_1px_2px_rgba(48,18,4,0.85)] transition-all duration-200 group-hover:scale-[1.06] group-hover:text-[#FEF08A] group-focus-visible:scale-[1.06] group-focus-visible:text-[#FEF08A] group-active:scale-[0.98]"
                  >
                    <Icon className="h-[1.06em] w-[1.06em] shrink-0 text-[#FDE68A]" />
                    <span>{plank.label}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tombol Suara ON / OFF seukuran halaman Game Center */}
      <button
        type="button"
        data-testid="btn-activity-sound"
        onClick={handleToggleSound}
        aria-label={isSoundOff ? 'Nyalakan musik tema' : 'Matikan musik tema'}
        title={isSoundOff ? 'Suara Mati (Klik untuk menyalakan)' : 'Suara Aktif (Klik untuk mematikan)'}
        className="fixed top-5 right-6 z-30 flex h-[68px] w-[68px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:top-6 lg:right-10 lg:h-[84px] lg:w-[84px] 2xl:top-10 2xl:right-16 2xl:h-[112px] 2xl:w-[112px]"
      >
        <img
          src={isSoundOff ? LANDING_ASSETS.soundOff : LANDING_ASSETS.soundOn}
          alt={isSoundOff ? 'Suara Mati' : 'Suara Aktif'}
          draggable={false}
          className="h-full w-full object-contain drop-shadow-lg"
        />
      </button>

      {/* Modal Setting & Modal Konfirmasi Exit */}
      <LandingSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
      <LandingExitModal isOpen={isExitOpen} onCancel={() => setIsExitOpen(false)} />
    </div>
  );
};
