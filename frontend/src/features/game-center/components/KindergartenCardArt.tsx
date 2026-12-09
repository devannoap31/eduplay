import React from 'react';
import { getGameAssetUrl } from '@/utils/asset.util';

interface KindergartenCardArtProps {
  slug: string;
}

const PREVIEW_ASSETS = {
  card1: getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-1.svg'),
  card2: getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-2.svg'),
  card3: getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-3.svg'),
  cat: getGameAssetUrl('kindergarten', 'picture-word-match', 'animals/cat.svg'),
  plaqueNumbers: getGameAssetUrl(
    'kindergarten',
    'guided-writing',
    'properti/menu-guidedwriting-angka.webp',
  ),
  plaqueLetters: getGameAssetUrl(
    'kindergarten',
    'guided-writing',
    'properti/menu-guidedwriting-huruf.webp',
  ),
  bubbleBlue: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_blue.png'),
  bubbleGreen: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_green.png'),
  bubblePink: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pink.png'),
  bubbleYellow: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_yellow.png'),
  ship: getGameAssetUrl('kindergarten', 'number-rush', 'ship.png'),
  oceanSurface: getGameAssetUrl(
    'kindergarten',
    'number-rush',
    'Cartoon_ocean_surface_layer.png',
  ),
} as const;

export const KindergartenCardArt: React.FC<KindergartenCardArtProps> = ({ slug }) => {
  switch (slug) {
    case 'number-ordering':
      return (
        <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#D7F4FF] via-[#BCEBFF] to-[#94DBFA]">
          <div className="relative flex items-end justify-center gap-1 md:gap-2">
            <img
              src={PREVIEW_ASSETS.card1}
              alt=""
              draggable={false}
              className="w-16 h-16 md:w-20 md:h-20 2xl:w-28 2xl:h-28 -rotate-10 translate-y-1 object-contain drop-shadow-md"
            />
            <img
              src={PREVIEW_ASSETS.card2}
              alt=""
              draggable={false}
              className="w-20 h-20 md:w-24 md:h-24 2xl:w-32 2xl:h-32 z-10 object-contain drop-shadow-lg"
            />
            <img
              src={PREVIEW_ASSETS.card3}
              alt=""
              draggable={false}
              className="w-16 h-16 md:w-20 md:h-20 2xl:w-28 2xl:h-28 rotate-10 translate-y-1 object-contain drop-shadow-md"
            />
          </div>
        </div>
      );

    case 'picture-word-match':
      return (
        <div className="relative w-full h-full flex items-center justify-center gap-3 md:gap-4 px-4 bg-gradient-to-b from-[#D8FFF3] via-[#B4F5E3] to-[#87E5CE]">
          <img
            src={PREVIEW_ASSETS.cat}
            alt=""
            draggable={false}
            className="w-20 h-20 md:w-24 md:h-24 2xl:w-32 2xl:h-32 object-contain drop-shadow-md"
          />
          <div className="px-4 py-2 rounded-2xl bg-[#FFFDF5] border-4 border-[#0F766E] shadow-[0_4px_0_#0F766E]">
            <span className="font-kid-display text-xl md:text-2xl 2xl:text-4xl font-bold tracking-wider text-[#0F766E]">
              CAT
            </span>
          </div>
        </div>
      );

    case 'guided-writing':
      return (
        <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#E5F7FF] via-[#CBEFFF] to-[#A4DFFB] overflow-hidden">
          <div className="flex items-center justify-center -space-x-8 md:-space-x-10 2xl:-space-x-12">
            <img
              src={PREVIEW_ASSETS.plaqueLetters}
              alt="Huruf Hijaiyah"
              draggable={false}
              className="w-36 h-36 md:w-44 md:h-44 2xl:w-64 2xl:h-64 scale-125 -rotate-3 object-contain drop-shadow-[0_8px_14px_rgba(12,74,110,0.3)]"
            />
            <img
              src={PREVIEW_ASSETS.plaqueNumbers}
              alt="Angka Arab"
              draggable={false}
              className="w-36 h-36 md:w-44 md:h-44 2xl:w-64 2xl:h-64 scale-125 rotate-3 object-contain drop-shadow-[0_8px_14px_rgba(12,74,110,0.3)]"
            />
          </div>
        </div>
      );

    case 'sort-it':
      return (
        <div className="relative w-full h-full flex items-center justify-center gap-3 md:gap-4 bg-gradient-to-b from-[#DCFCE7] via-[#BBF7D0] to-[#86EFAC]">
          {[
            { src: PREVIEW_ASSETS.bubblePink, label: '●', color: 'text-rose-700' },
            { src: PREVIEW_ASSETS.bubbleYellow, label: '▲', color: 'text-amber-800' },
            { src: PREVIEW_ASSETS.bubbleGreen, label: '★', color: 'text-emerald-900' },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`relative w-16 h-16 md:w-20 md:h-20 2xl:w-28 2xl:h-28 flex items-center justify-center ${
                index === 1 ? '-translate-y-2' : 'translate-y-1'
              }`}
            >
              <img
                src={item.src}
                alt=""
                draggable={false}
                className="w-full h-full object-contain drop-shadow"
              />
              <span
                className={`absolute inset-0 flex items-center justify-center pb-[4%] font-kid-display text-2xl md:text-3xl 2xl:text-5xl ${item.color}`}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      );

    case 'mathquest':
      return (
        <div className="relative w-full h-full flex items-center justify-center gap-3 md:gap-4 px-4 overflow-hidden bg-gradient-to-b from-[#38BDF8] via-[#0284C7] to-[#075985]">
          <img
            src={PREVIEW_ASSETS.oceanSurface}
            alt=""
            draggable={false}
            className="absolute top-0 inset-x-0 w-full h-[46%] object-cover object-bottom opacity-80"
          />
          <img
            src="/standalone/mathquest/assets/icons/ship-large.png"
            alt="Kapal Armada Samudra"
            draggable={false}
            className="relative z-10 w-20 h-20 md:w-24 md:h-24 2xl:w-32 2xl:h-32 object-contain drop-shadow-[0_6px_12px_rgba(7,35,79,0.45)]"
          />
          <div className="relative z-10 px-3.5 py-2 rounded-2xl bg-[#07253B]/90 border-2 border-[#7DD3FC] shadow-md text-center">
            <span className="block font-kid-display text-lg md:text-xl 2xl:text-3xl font-bold text-[#FDE047]">
              2 + 3 = ?
            </span>
          </div>
          <img
            src="/standalone/mathquest/assets/icons/chest.png"
            alt=""
            draggable={false}
            className="relative z-10 w-12 h-12 md:w-14 md:h-14 2xl:w-20 2xl:h-20 object-contain drop-shadow-md"
          />
        </div>
      );

    case 'monster-tavern':
      return (
        <div className="relative w-full h-full flex items-center justify-center gap-2 md:gap-3 px-4 overflow-hidden bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FDE68A]">
          <img
            src="/standalone/monster-tavern/assets/buildings/tavern-house.png"
            alt="Kedai Pantai Ceria"
            draggable={false}
            style={{ imageRendering: 'pixelated' }}
            className="w-20 h-20 md:w-24 md:h-24 2xl:w-32 2xl:h-32 object-contain drop-shadow-md"
          />
          <div
            aria-hidden="true"
            style={{
              backgroundImage: 'url(/standalone/monster-tavern/sprites/orc-idle.png)',
              backgroundSize: '600% 100%',
              backgroundPosition: '0% 50%',
              imageRendering: 'pixelated',
            }}
            className="w-20 h-20 md:w-24 md:h-24 2xl:w-32 2xl:h-32 shrink-0 scale-125"
          />
          <img
            src="/standalone/monster-tavern/assets/env/rubber-duck.png"
            alt=""
            draggable={false}
            className="w-10 h-10 md:w-12 md:h-12 2xl:w-16 2xl:h-16 object-contain drop-shadow"
          />
        </div>
      );

    case 'number-rush':
    default:
      return (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#7DD3FC] via-[#38BDF8] to-[#0284C7]">
          <img
            src={PREVIEW_ASSETS.oceanSurface}
            alt=""
            draggable={false}
            className="absolute top-0 inset-x-0 w-full h-[55%] object-cover object-bottom opacity-85"
          />
          <img
            src={PREVIEW_ASSETS.ship}
            alt=""
            draggable={false}
            className="relative z-10 w-24 h-24 md:w-28 md:h-28 2xl:w-40 2xl:h-40 -translate-x-2 -translate-y-1 object-contain drop-shadow-md"
          />
          <div className="relative z-10 flex flex-col gap-1 translate-y-2">
            <div className="relative w-14 h-14 md:w-16 md:h-16 2xl:w-24 2xl:h-24 flex items-center justify-center">
              <img src={PREVIEW_ASSETS.bubbleBlue} alt="" className="w-full h-full object-contain" />
              <span className="absolute font-kid-display font-bold text-xl md:text-2xl 2xl:text-4xl text-white drop-shadow-[0_2px_0_rgba(7,35,79,0.95)]">
                5
              </span>
            </div>
          </div>
          <div className="relative z-10 w-12 h-12 md:w-14 md:h-14 2xl:w-20 2xl:h-20 flex items-center justify-center -translate-y-3">
            <img src={PREVIEW_ASSETS.bubbleYellow} alt="" className="w-full h-full object-contain" />
            <span className="absolute font-kid-display font-bold text-lg md:text-xl 2xl:text-3xl text-white drop-shadow-[0_2px_0_rgba(7,35,79,0.95)]">
              3
            </span>
          </div>
        </div>
      );
  }
};
