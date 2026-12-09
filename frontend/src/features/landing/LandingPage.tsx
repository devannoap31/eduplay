import React, { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { Link } from 'react-router-dom';
import { getAssetUrl, getBackgroundAssetUrl, getGameAssetUrl } from '@/utils/asset.util';

const LANDING_OCEAN_ASSETS = {
  backdrop: getBackgroundAssetUrl('games', 'bg-1.webp'),
  oceanSurface: getGameAssetUrl(
    'kindergarten',
    'number-rush',
    'Cartoon_ocean_surface_layer.png',
  ),
  ship: getGameAssetUrl('kindergarten', 'number-rush', 'ship.png'),
  bubbleBlue: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_blue.png'),
  bubblePink: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pink.png'),
  bubbleYellow: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_yellow.png'),
  bubbleGreen: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_green.png'),
  card1: getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-1.svg'),
  card2: getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-2.svg'),
  cat: getGameAssetUrl('kindergarten', 'picture-word-match', 'animals/cat.svg'),
  plaqueNumbers: getGameAssetUrl(
    'kindergarten',
    'guided-writing',
    'properti/menu-guidedwriting-angka.webp',
  ),
  framePlay: getAssetUrl('icons/frame-play.svg'),
  frameNext: getAssetUrl('icons/frame-next.svg'),
  playGlyph: getAssetUrl('icons/play.svg'),
} as const;

interface ActivitySpotlight {
  slug: string;
  to: string;
  title: string;
  subtitle: string;
  borderClass: string;
  shadowClass: string;
  artBgClass: string;
  kind: 'counting' | 'writing' | 'matching';
}

const SPOTLIGHTS: ActivitySpotlight[] = [
  {
    slug: 'number-rush',
    to: '/game-center/play/number-rush',
    title: 'Petualangan Angka',
    subtitle: 'Susun kartu angka dan tembak gelembung 1–10',
    borderClass: 'border-[#38BDF8]',
    shadowClass: 'shadow-[0_10px_0_#0284C7]',
    artBgClass: 'from-[#CBEFFF] to-[#8BDBFF]',
    kind: 'counting',
  },
  {
    slug: 'guided-writing',
    to: '/game-center/play/guided-writing',
    title: 'Belajar Menulis',
    subtitle: 'Berlatih menulis angka dan huruf Arab dengan jari atau stylus',
    borderClass: 'border-[#FB7185]',
    shadowClass: 'shadow-[0_10px_0_#E11D48]',
    artBgClass: 'from-[#FFE4EC] to-[#FECDD3]',
    kind: 'writing',
  },
  {
    slug: 'picture-word-match',
    to: '/game-center/play/picture-word-match',
    title: 'Gambar, Warna & Kata',
    subtitle: 'Cocokkan gambar lucu serta kelompokkan bentuk warna',
    borderClass: 'border-[#22C55E]',
    shadowClass: 'shadow-[0_10px_0_#15803D]',
    artBgClass: 'from-[#DCFCE7] to-[#BBF7D0]',
    kind: 'matching',
  },
];

export const LandingPage: React.FC = () => {
  const floatRootRef = useRef<HTMLDivElement | null>(null);
  const cardsRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cleanups: Array<{ cancel: () => void }> = [];

    if (floatRootRef.current) {
      const floaters = floatRootRef.current.querySelectorAll('.landing-ocean-float');
      cleanups.push(
        animate(floaters, {
          translateY: [-8, 8],
          duration: 3000,
          loop: true,
          alternate: true,
          ease: 'inOutSine',
        }),
      );
    }

    if (cardsRootRef.current) {
      const cards = cardsRootRef.current.querySelectorAll('.landing-pillar-card');
      cleanups.push(
        animate(cards, {
          opacity: [0, 1],
          translateY: [18, 0],
          duration: 420,
          delay: stagger(70),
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

  return (
    <div className="relative min-h-[calc(100dvh-4rem)] w-full overflow-hidden bg-[#0E7490] select-none font-kid-body">
      {/* Underwater Illustrated Backdrop */}
      <img
        src={LANDING_OCEAN_ASSETS.backdrop}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none"
      />
      <img
        src={LANDING_OCEAN_ASSETS.oceanSurface}
        alt=""
        draggable={false}
        className="absolute top-0 inset-x-0 w-full h-[22%] object-cover object-bottom opacity-85 pointer-events-none"
      />

      {/* Ambient Floating Sea Props */}
      <div
        ref={floatRootRef}
        className="absolute inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <img
          src={LANDING_OCEAN_ASSETS.bubbleBlue}
          alt=""
          className="landing-ocean-float hidden sm:block absolute top-6 left-[5%] w-12 h-12 lg:w-16 lg:h-16 2xl:w-24 2xl:h-24 object-contain opacity-90"
        />
        <img
          src={LANDING_OCEAN_ASSETS.bubblePink}
          alt=""
          className="landing-ocean-float hidden md:block absolute top-12 right-[6%] w-14 h-14 lg:w-18 lg:h-18 2xl:w-28 2xl:h-28 object-contain opacity-90"
        />
        <img
          src={LANDING_OCEAN_ASSETS.bubbleYellow}
          alt=""
          className="landing-ocean-float hidden lg:block absolute bottom-12 right-[4%] w-12 h-12 2xl:w-20 2xl:h-20 object-contain opacity-85"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl 2xl:max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-6 md:py-10 2xl:py-14 flex flex-col justify-between gap-7 lg:gap-9 min-h-[calc(100dvh-4rem)]">
        {/* Hero Storybook Ocean Board */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 2xl:gap-12 items-center my-auto">
          {/* Left Welcome Signboard */}
          <div className="lg:col-span-7 bg-[#FFF8E7] rounded-[2.2rem] p-6 sm:p-8 lg:p-10 2xl:p-14 border-4 border-[#F59E0B] shadow-[0_12px_0_#D97706,0_20px_36px_rgba(7,46,79,0.35)] text-center lg:text-left">
            <h1 className="font-kid-display text-4xl sm:text-5xl lg:text-6xl 2xl:text-8xl font-bold text-[#0C4A6E] leading-[1.08]">
              Selamat Datang di TIRTANUSA!
            </h1>

            <p className="mt-4 text-base sm:text-lg lg:text-xl 2xl:text-3xl font-bold text-[#155E75] leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Taman bermain belajar bertema laut untuk anak TK di papan layar sentuh kelas.
              Ayo berhitung, menulis, dan bermain bersama!
            </p>

            {/* Primary IFP Actions */}
            <div className="mt-7 2xl:mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-4 md:gap-6">
              <Link
                to="/game-center"
                data-testid="landing-open-game-center"
                className="relative inline-flex items-center justify-center aspect-[2064/1152] w-60 sm:w-68 2xl:w-96 transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
              >
                <img
                  src={LANDING_OCEAN_ASSETS.framePlay}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(12,74,110,0.32)]"
                />
                <span className="relative z-10 inline-flex items-center gap-2.5 font-kid-display text-white font-bold text-xl sm:text-2xl 2xl:text-4xl drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)]">
                  <img
                    src={LANDING_OCEAN_ASSETS.playGlyph}
                    alt=""
                    draggable={false}
                    className="w-5 h-5 sm:w-6 sm:h-6 2xl:w-8 2xl:h-8 object-contain"
                  />
                  <span>Buka Game Center</span>
                </span>
              </Link>

              <Link
                to="/dashboard"
                data-testid="landing-open-dashboard"
                className="relative inline-flex items-center justify-center aspect-[2064/1152] w-52 sm:w-60 2xl:w-84 transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300"
              >
                <img
                  src={LANDING_OCEAN_ASSETS.frameNext}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(12,74,110,0.3)]"
                />
                <span className="relative z-10 font-kid-display text-white font-bold text-lg sm:text-xl 2xl:text-3xl drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)]">
                  Ruang Guru
                </span>
              </Link>
            </div>
          </div>

          {/* Right Ocean Showcase Window (Real Game Artworks) */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[2.2rem] bg-[#E0F7FF] border-4 border-[#38BDF8] shadow-[0_12px_0_#0284C7,0_20px_36px_rgba(7,46,79,0.35)] p-5 sm:p-7 2xl:p-10 overflow-hidden">
              <div className="relative h-56 sm:h-68 lg:h-76 2xl:h-[420px] rounded-[1.5rem] bg-gradient-to-b from-[#7DD3FC] via-[#38BDF8] to-[#0284C7] border-2 border-white/70 overflow-hidden flex items-center justify-center">
                <img
                  src={LANDING_OCEAN_ASSETS.oceanSurface}
                  alt=""
                  draggable={false}
                  className="absolute top-0 inset-x-0 w-full h-[46%] object-cover object-bottom opacity-90 pointer-events-none"
                />

                <img
                  src={LANDING_OCEAN_ASSETS.ship}
                  alt="Kapal Petualang TIRTANUSA"
                  draggable={false}
                  className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 2xl:w-68 2xl:h-68 -translate-x-4 -translate-y-4 object-contain drop-shadow-xl"
                />

                {/* Number Bubbles Preview */}
                <div className="relative z-10 flex flex-col gap-2 translate-y-2">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 2xl:w-32 2xl:h-32 flex items-center justify-center">
                    <img
                      src={LANDING_OCEAN_ASSETS.bubbleBlue}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                    <span className="absolute font-kid-display font-bold text-2xl sm:text-3xl 2xl:text-5xl text-white drop-shadow-[0_2px_0_rgba(7,35,79,0.95)]">
                      5
                    </span>
                  </div>
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 2xl:w-24 2xl:h-24 translate-x-5 flex items-center justify-center">
                    <img
                      src={LANDING_OCEAN_ASSETS.bubbleYellow}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                    <span className="absolute font-kid-display font-bold text-xl sm:text-2xl 2xl:text-4xl text-white drop-shadow-[0_2px_0_rgba(7,35,79,0.95)]">
                      3
                    </span>
                  </div>
                </div>

                {/* Seafloor preview corner toys */}
                <img
                  src={LANDING_OCEAN_ASSETS.card1}
                  alt=""
                  draggable={false}
                  className="hidden sm:block absolute bottom-3 left-4 w-14 h-14 2xl:w-24 2xl:h-24 -rotate-12 object-contain drop-shadow-md"
                />
                <img
                  src={LANDING_OCEAN_ASSETS.cat}
                  alt=""
                  draggable={false}
                  className="hidden sm:block absolute bottom-3 right-4 w-14 h-14 2xl:w-24 2xl:h-24 rotate-6 object-contain drop-shadow-md"
                />
              </div>

              <p className="mt-3 text-center font-kid-display text-lg sm:text-xl 2xl:text-3xl font-bold text-[#0C4A6E]">
                7 Permainan Seru Siap Dimainkan!
              </p>
            </div>
          </div>
        </section>

        {/* 3 Direct Ocean Activity Spotlights */}
        <section
          ref={cardsRootRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7 2xl:gap-10"
        >
          {SPOTLIGHTS.map((item) => (
            <Link
              key={item.slug}
              to={item.to}
              className={`landing-pillar-card group bg-[#FFFDF7] rounded-[2rem] p-4 sm:p-5 2xl:p-7 border-4 ${item.borderClass} ${item.shadowClass} flex items-center gap-4 transition-transform duration-150 hover:-translate-y-1.5 active:translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300`}
            >
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 2xl:w-36 2xl:h-36 shrink-0 rounded-2xl bg-gradient-to-b ${item.artBgClass} border-2 border-white shadow-inner flex items-center justify-center p-2`}
              >
                {item.kind === 'counting' && (
                  <div className="relative flex items-center justify-center">
                    <img
                      src={LANDING_OCEAN_ASSETS.card1}
                      alt=""
                      className="w-12 h-12 sm:w-14 sm:h-14 -rotate-6 object-contain"
                    />
                    <img
                      src={LANDING_OCEAN_ASSETS.card2}
                      alt=""
                      className="w-12 h-12 sm:w-14 sm:h-14 -ml-3 rotate-6 object-contain"
                    />
                  </div>
                )}
                {item.kind === 'writing' && (
                  <img
                    src={LANDING_OCEAN_ASSETS.plaqueNumbers}
                    alt=""
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
                  />
                )}
                {item.kind === 'matching' && (
                  <img
                    src={LANDING_OCEAN_ASSETS.cat}
                    alt=""
                    className="w-18 h-18 sm:w-22 sm:h-22 object-contain"
                  />
                )}
              </div>

              <div className="min-w-0">
                <h2 className="font-kid-display text-xl sm:text-2xl 2xl:text-3xl font-bold text-[#0F3D5E] group-hover:text-[#0284C7] transition-colors">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm sm:text-base 2xl:text-xl font-bold text-[#336B87] leading-snug">
                  {item.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </section>

        {/* Bottom Teacher / Parent Access Bar */}
        <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[1.75rem] bg-[#FFF8E7]/95 border-4 border-[#14B8A6] shadow-[0_8px_0_#0F766E] px-6 py-4 2xl:px-10 2xl:py-6">
          <div className="text-center sm:text-left">
            <h3 className="font-kid-display text-lg sm:text-xl 2xl:text-3xl font-bold text-[#0F3D5E]">
              Untuk Guru &amp; Wali Murid — TK Al Kautsar
            </h3>
            <p className="text-sm sm:text-base 2xl:text-xl font-bold text-[#0F766E]">
              Pantau perkembangan skor dan aktivitas bermain anak langsung dari kelas.
            </p>
          </div>

          <Link
            to="/login"
            className="shrink-0 px-6 py-3 2xl:px-9 2xl:py-4 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-kid-display font-bold text-base sm:text-lg 2xl:text-2xl border-b-4 border-[#075985] active:translate-y-0.5 transition-all"
          >
            Masuk Akun Guru
          </Link>
        </footer>
      </div>
    </div>
  );
};
