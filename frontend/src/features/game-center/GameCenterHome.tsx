import React, { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { Link } from 'react-router-dom';
import { getAssetUrl, getGameAssetUrl } from '@/utils/asset.util';
import { KindergartenCardArt } from './components/KindergartenCardArt';
import { getAllRegisteredGames } from './game.registry';
import { useGameSession } from './session-manager/useGameSession';

const OCEAN_THEME_ASSETS = {
  backdrop: getAssetUrl('backgrounds/games/bg-2.webp'),
  oceanSurface: getGameAssetUrl(
    'kindergarten',
    'number-rush',
    'Cartoon_ocean_surface_layer.png',
  ),
  ship: getGameAssetUrl('kindergarten', 'number-rush', 'ship.png'),
  bubbleBlue: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_blue.png'),
  bubblePink: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pink.png'),
  bubbleYellow: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_yellow.png'),
  framePlay: getAssetUrl('icons/frame-play.svg'),
  playGlyph: getAssetUrl('icons/play.svg'),
} as const;

interface CardPalette {
  shellBorder: string;
  bottomShadow: string;
  titleColor: string;
}

const CARD_PALETTES: Record<string, CardPalette> = {
  'number-ordering': {
    shellBorder: 'border-[#F59E0B]',
    bottomShadow: 'shadow-[0_10px_0_#D97706]',
    titleColor: 'text-[#0F3D5E]',
  },
  'picture-word-match': {
    shellBorder: 'border-[#14B8A6]',
    bottomShadow: 'shadow-[0_10px_0_#0F766E]',
    titleColor: 'text-[#0F3D5E]',
  },
  'guided-writing': {
    shellBorder: 'border-[#FB7185]',
    bottomShadow: 'shadow-[0_10px_0_#E11D48]',
    titleColor: 'text-[#0F3D5E]',
  },
  'sort-it': {
    shellBorder: 'border-[#22C55E]',
    bottomShadow: 'shadow-[0_10px_0_#15803D]',
    titleColor: 'text-[#0F3D5E]',
  },
  'number-rush': {
    shellBorder: 'border-[#38BDF8]',
    bottomShadow: 'shadow-[0_10px_0_#0284C7]',
    titleColor: 'text-[#0F3D5E]',
  },
  mathquest: {
    shellBorder: 'border-[#6366F1]',
    bottomShadow: 'shadow-[0_10px_0_#4338CA]',
    titleColor: 'text-[#0F3D5E]',
  },
  'monster-tavern': {
    shellBorder: 'border-[#D97706]',
    bottomShadow: 'shadow-[0_10px_0_#92400E]',
    titleColor: 'text-[#0F3D5E]',
  },
};

const KID_FRIENDLY_SUMMARIES: Record<string, string> = {
  'number-ordering': 'Urutkan angka dengan kartu warna',
  'picture-word-match': 'Cocokkan gambar hewan & benda',
  'guided-writing': 'Tulis angka 1–10 dan huruf Arab',
  'sort-it': 'Kelompokkan bentuk dan warna',
  'number-rush': 'Tembak gelembung angka dari kapal',
  mathquest: 'Jawab soal berhitung & bantu ksatria',
  'monster-tavern': 'Racik pesanan monster sesuai angka',
};

export const GameCenterHome: React.FC = () => {
  const games = getAllRegisteredGames();
  const { initSession } = useGameSession();
  const decorRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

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
    <div className="relative min-h-[calc(100dvh-4rem)] w-full overflow-hidden bg-[#0E7490] select-none font-kid-body">
      {/* Illustrated Underwater Reef Stage */}
      <img
        src={OCEAN_THEME_ASSETS.backdrop}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none"
      />
      <img
        src={OCEAN_THEME_ASSETS.oceanSurface}
        alt=""
        draggable={false}
        className="absolute top-0 inset-x-0 w-full h-[24%] object-cover object-bottom opacity-85 pointer-events-none"
      />

      {/* Ambient Floating Ocean Props */}
      <div
        ref={decorRef}
        className="absolute inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <img
          src={OCEAN_THEME_ASSETS.ship}
          alt=""
          className="ocean-floater hidden md:block absolute top-4 left-[4%] w-24 h-24 lg:w-28 lg:h-28 2xl:w-44 2xl:h-44 object-contain opacity-95 drop-shadow-lg"
        />
        <img
          src={OCEAN_THEME_ASSETS.bubbleBlue}
          alt=""
          className="ocean-floater hidden sm:block absolute top-8 right-[6%] w-12 h-12 lg:w-16 lg:h-16 2xl:w-24 2xl:h-24 object-contain opacity-90"
        />
        <img
          src={OCEAN_THEME_ASSETS.bubbleYellow}
          alt=""
          className="ocean-floater hidden lg:block absolute top-24 right-[11%] w-9 h-9 lg:w-11 lg:h-11 2xl:w-16 2xl:h-16 object-contain opacity-85"
        />
        <img
          src={OCEAN_THEME_ASSETS.bubblePink}
          alt=""
          className="ocean-floater hidden md:block absolute bottom-10 left-[3%] w-14 h-14 2xl:w-24 2xl:h-24 object-contain opacity-80"
        />
      </div>

      {/* Main Content Container (IFP Touch Friendly) */}
      <div className="relative z-10 max-w-7xl 2xl:max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-6 md:py-8 2xl:py-12 flex flex-col justify-center min-h-[calc(100dvh-4rem)]">
        {/* Wooden / Sand Signboard Header */}
        <header className="text-center mb-6 md:mb-8 2xl:mb-12">
          <div className="inline-block px-7 sm:px-10 py-3.5 sm:py-4 2xl:px-16 2xl:py-6 rounded-[2rem] bg-[#FFF8E7] border-4 border-[#F59E0B] shadow-[0_10px_0_#D97706,0_18px_30px_rgba(7,46,79,0.35)]">
            <h1 className="font-kid-display text-3xl sm:text-4xl lg:text-5xl 2xl:text-7xl font-bold text-[#0C4A6E] tracking-tight">
              Taman Bermain Laut TK
            </h1>
            <p className="text-sm sm:text-base lg:text-lg 2xl:text-2xl font-extrabold text-[#0284C7] mt-1">
              Sentuh gambar permainan untuk mulai belajar sambil bermain!
            </p>
          </div>
        </header>

        {/* Ocean Game Portal Cards */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 md:gap-6 lg:gap-7 2xl:gap-10"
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
                className={`ocean-game-card group bg-[#FFFDF7] rounded-[2rem] p-3.5 md:p-4 2xl:p-6 border-4 ${palette.shellBorder} ${palette.bottomShadow} flex flex-col justify-between transition-transform duration-150 hover:-translate-y-1.5 active:translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${centerLastSingle}`}
              >
                {/* Framed Illustration Window */}
                <div className="w-full h-36 sm:h-40 lg:h-44 2xl:h-64 rounded-[1.4rem] overflow-hidden border-2 border-[#BAE6FD] shadow-inner">
                  <KindergartenCardArt slug={definition.slug} />
                </div>

                {/* Short Title & Friendly Cue */}
                <div className="text-center px-2 pt-3 pb-2 2xl:pt-5 2xl:pb-3">
                  <h2
                    className={`font-kid-display text-2xl lg:text-[1.7rem] 2xl:text-4xl font-bold leading-snug ${palette.titleColor}`}
                  >
                    {definition.title}
                  </h2>
                  <p className="text-sm lg:text-base 2xl:text-2xl font-bold text-[#336B87] mt-0.5 line-clamp-1">
                    {shortSummary}
                  </p>
                </div>

                {/* EduPlay Glossy Green Ocean Frame Play CTA */}
                <div className="flex justify-center pt-1 pb-0.5">
                  <div className="relative inline-flex items-center justify-center aspect-[2064/1152] w-44 sm:w-48 2xl:w-68 transition-transform duration-150 group-hover:scale-105">
                    <img
                      src={OCEAN_THEME_ASSETS.framePlay}
                      alt=""
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_4px_8px_rgba(12,74,110,0.28)]"
                    />
                    <span className="relative z-10 inline-flex items-center justify-center gap-1 pr-2 pb-[3%] font-kid-display text-white font-bold text-lg sm:text-xl 2xl:text-3xl drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)]">
                      <img
                        src={OCEAN_THEME_ASSETS.playGlyph}
                        alt=""
                        draggable={false}
                        className="-mx-3 sm:-mx-3.5 2xl:-mx-5 w-12 h-12 sm:w-14 sm:h-14 2xl:w-20 2xl:h-20 object-contain"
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
  );
};
