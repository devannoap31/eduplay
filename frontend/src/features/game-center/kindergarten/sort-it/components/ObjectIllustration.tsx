/**
 * ObjectIllustration.tsx — Penyedia gambar visual benda (buah .webp dan puluhan SVG kustom).
 * Dipakai oleh GameObject, SortingBasket, ShapeShadowSlot, LearningScreen, TutorialScreen, & CorrectCelebrationPopup
 * setiap kali item tidak memiliki imageSrc khusus atau butuh ilustrasi buah/benda berwarna dinamis.
 */
import React, { useMemo } from 'react'
import appleGreenImg from '../assets/fruits/apple-green.webp'
import appleRedImg from '../assets/fruits/apple-red.webp'
import avocadoImg from '../assets/fruits/avocado.webp'
import bananaImg from '../assets/fruits/banana.webp'
import blackberryImg from '../assets/fruits/blackberry.webp'
import blueberryImg from '../assets/fruits/blueberry.webp'
import cherryImg from '../assets/fruits/cherry.webp'
import coconutImg from '../assets/fruits/coconut.webp'
import dragonFruitImg from '../assets/fruits/dragon-fruit.webp'
import durianImg from '../assets/fruits/durian.webp'
import grapeBlueImg from '../assets/fruits/grape-blue.webp'
import grapeGreenImg from '../assets/fruits/grape-green.webp'
import grapePurpleImg from '../assets/fruits/grape-purple.webp'
import grapeRedImg from '../assets/fruits/grape-red.webp'
import guavaImg from '../assets/fruits/guava.webp'
import kiwiImg from '../assets/fruits/kiwi.webp'
import lemonImg from '../assets/fruits/lemon.webp'
import mangoImg from '../assets/fruits/mango.webp'
import mangosteenImg from '../assets/fruits/mangosteen.webp'
import melonImg from '../assets/fruits/melon.webp'
import orangeImg from '../assets/fruits/orange.webp'
import papayaImg from '../assets/fruits/papaya.webp'
import passionFruitImg from '../assets/fruits/passion-fruit.webp'
import peachImg from '../assets/fruits/peach.webp'
import pearImg from '../assets/fruits/pear.webp'
import persimmonImg from '../assets/fruits/persimmon.webp'
import pineappleImg from '../assets/fruits/pineapple.webp'
import plumBlueImg from '../assets/fruits/plum-blue.webp'
import plumPurpleImg from '../assets/fruits/plum-purple.webp'
import pomegranateImg from '../assets/fruits/pomegranate.webp'
import raspberryImg from '../assets/fruits/raspberry.webp'
import redCurrantImg from '../assets/fruits/red-currant.webp'
import strawberryImg from '../assets/fruits/strawberry.webp'
import watermelonSliceImg from '../assets/fruits/watermelon-slice.webp'
import watermelonImg from '../assets/fruits/watermelon.webp'
import bagObjImg from '../assets/objects/bag.webp'
import ballObjImg from '../assets/objects/ball.webp'
import carrotObjImg from '../assets/objects/carrot.webp'
import cupObjImg from '../assets/objects/cup.webp'
import eggplantObjImg from '../assets/objects/eggplant.webp'
import frogObjImg from '../assets/objects/frog.webp'
import leafObjImg from '../assets/objects/leaf.webp'
import balloonObjImg from '../assets/objects/balloon.webp'
import bearObjImg from '../assets/objects/bear.webp'
import birdObjImg from '../assets/objects/bird.webp'
import butterflyObjImg from '../assets/objects/butterfly.webp'
import candyObjImg from '../assets/objects/candy.webp'
import carObjImg from '../assets/objects/car.webp'
import cookieObjImg from '../assets/objects/cookie.webp'
import fishObjImg from '../assets/objects/fish.webp'
import flowerObjImg from '../assets/objects/flower.webp'
import octopusObjImg from '../assets/objects/octopus.webp'
import pencilObjImg from '../assets/objects/pencil.webp'
import planeObjImg from '../assets/objects/plane.webp'
import shipObjImg from '../assets/objects/ship.webp'
import shoesObjImg from '../assets/objects/shoes.webp'
import starObjImg from '../assets/objects/star.webp'
import umbrellaObjImg from '../assets/objects/umbrella.webp'
import whaleObjImg from '../assets/objects/whale.webp'
import catShadowColorImg from '../assets/shadows/cat.webp'
import type { ObjectVariant, SortColor } from '../types'

interface ObjectIllustrationProps {
  variant: ObjectVariant
  color: SortColor
  unpainted?: boolean
}

/** Mengembalikan URL gambar .webp untuk varian buah sesuai warna (misal apel merah vs apel hijau). */
function getFruitAssetSrc(variant: ObjectVariant, color: SortColor): string | null {
  switch (variant) {
    case 'apple':
      return color === 'green' ? appleGreenImg : appleRedImg
    case 'strawberry':
      return strawberryImg
    case 'cherry':
      return cherryImg
    case 'banana':
      return bananaImg
    case 'lemon':
      return lemonImg
    case 'pineapple':
      return pineappleImg
    case 'blueberry':
      return blueberryImg
    case 'avocado':
      return avocadoImg
    case 'orange':
      return orangeImg
    case 'mango':
      return mangoImg
    case 'grape':
      if (color === 'red') return grapeRedImg
      if (color === 'blue') return grapeBlueImg
      if (color === 'green') return grapeGreenImg
      return grapePurpleImg
    case 'mangosteen':
      return mangosteenImg
    case 'plum':
      return color === 'blue' ? plumBlueImg : plumPurpleImg
    case 'watermelon':
      return watermelonImg
    case 'watermelon-slice':
      return watermelonSliceImg
    case 'pear':
      return pearImg
    case 'peach':
      return peachImg
    case 'dragon-fruit':
      return dragonFruitImg
    case 'coconut':
      return coconutImg
    case 'durian':
      return durianImg
    case 'pomegranate':
      return pomegranateImg
    case 'kiwi':
      return kiwiImg
    case 'passion-fruit':
      return passionFruitImg
    case 'guava':
      return guavaImg
    case 'persimmon':
      return persimmonImg
    case 'papaya':
      return papayaImg
    case 'melon':
      return melonImg
    case 'blackberry':
      return blackberryImg
    case 'raspberry':
      return raspberryImg
    case 'red-currant':
      return redCurrantImg
    case 'ball':
      return color === 'red' ? ballObjImg : null
    case 'cup':
      return color === 'yellow' ? cupObjImg : null
    case 'star':
      return color === 'yellow' ? starObjImg : null
    case 'bag':
      return color === 'blue' ? bagObjImg : null
    case 'whale':
      return color === 'blue' ? whaleObjImg : null
    case 'umbrella':
      return color === 'blue' ? umbrellaObjImg : null
    case 'shoes':
      return color === 'green' ? shoesObjImg : null
    case 'frog':
      return color === 'green' ? frogObjImg : null
    case 'leaf':
      return color === 'green' ? leafObjImg : null
    case 'carrot':
      return color === 'orange' ? carrotObjImg : null
    case 'eggplant':
      return color === 'purple' ? eggplantObjImg : null
    case 'pencil':
      return pencilObjImg
    case 'flower':
      return flowerObjImg
    case 'candy':
      return candyObjImg
    case 'cookie':
      return cookieObjImg
    case 'fish':
      return fishObjImg
    case 'octopus':
      return octopusObjImg
    case 'ship':
      return shipObjImg
    case 'car':
      return carObjImg
    case 'cat':
      return catShadowColorImg
    case 'bear':
      return bearObjImg
    case 'plane':
      return planeObjImg
    case 'bird':
      return birdObjImg
    case 'butterfly':
      return butterflyObjImg
    case 'balloon':
      return balloonObjImg
    default:
      return null
  }
}

export const ObjectIllustration: React.FC<ObjectIllustrationProps> = ({
  variant,
  color,
  unpainted = false,
}) => {
  const fruitSrc = getFruitAssetSrc(variant, color)

  const palette = useMemo(() => {
    if (unpainted) {
      return { main: '#F1F5F9', dark: '#CBD5E1', light: '#FFFFFF', accent: '#E2E8F0' }
    }
    switch (color) {
      case 'red':
        return { main: '#EF4444', dark: '#B91C1C', light: '#FCA5A5', accent: '#4ADE80' }
      case 'yellow':
        return { main: '#FACC15', dark: '#CA8A04', light: '#FEF08A', accent: '#FB923C' }
      case 'blue':
        return { main: '#3B82F6', dark: '#1D4ED8', light: '#93C5FD', accent: '#FDE047' }
      case 'green':
        return { main: '#22C55E', dark: '#15803D', light: '#86EFAC', accent: '#FACC15' }
      case 'orange':
        return { main: '#F97316', dark: '#C2410C', light: '#FDBA74', accent: '#4ADE80' }
      case 'purple':
        return { main: '#A855F7', dark: '#7E22CE', light: '#D8B4FE', accent: '#FDE047' }
      case 'pink':
        return { main: '#EC4899', dark: '#BE185D', light: '#F9A8D4', accent: '#FDE047' }
      case 'brown':
        return { main: '#B45309', dark: '#78350F', light: '#FCD34D', accent: '#FEF3C7' }
    }
  }, [color, unpainted])

  if (fruitSrc) {
    return (
      <img
        src={fruitSrc}
        alt=""
        draggable={false}
        aria-hidden="true"
        className={`pointer-events-none h-full w-full select-none object-contain drop-shadow-sm transition-all duration-300 ${
          unpainted ? 'opacity-40 grayscale brightness-110' : ''
        }`}
      />
    )
  }

  return (
    <svg
      viewBox="0 0 120 120"
      className={`h-full w-full drop-shadow-sm transition-all duration-300 ${unpainted ? 'opacity-90' : ''}`}
      aria-hidden="true"
    >
      {variant === 'ball' && (
        <g>
          <circle cx="60" cy="60" r="44" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <path d="M 32 28 Q 60 60 32 92" fill="none" stroke={palette.light} strokeWidth="6" strokeLinecap="round" />
          <path d="M 88 28 Q 60 60 88 92" fill="none" stroke={palette.dark} strokeWidth="5" strokeLinecap="round" opacity="0.45" />
          <ellipse cx="44" cy="36" rx="11" ry="6" fill="#FFFFFF" opacity="0.65" transform="rotate(-25 44 36)" />
          <circle cx="49" cy="57" r="4" fill="#1E293B" />
          <circle cx="71" cy="57" r="4" fill="#1E293B" />
          <path d="M 52 69 Q 60 76 68 69" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {variant === 'cup' && (
        <g>
          <path d="M 75 26 L 88 12 L 96 16" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 75 26 L 88 12 L 96 16" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 32 34 L 88 34 L 78 98 C 77 103 73 106 67 106 L 53 106 C 47 106 43 103 42 98 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <rect x="28" y="27" width="64" height="12" rx="6" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" />
          <rect x="40" y="47" width="8" height="40" rx="4" fill="#FFFFFF" opacity="0.45" />
          <circle cx="50" cy="64" r="3.8" fill="#1E293B" />
          <circle cx="70" cy="64" r="3.8" fill="#1E293B" />
          <path d="M 53 74 Q 60 80 67 74" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {variant === 'bag' && (
        <g>
          <path d="M 46 28 C 46 15 74 15 74 28" fill="none" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
          <rect x="26" y="28" width="68" height="74" rx="22" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <path d="M 26 50 C 26 34 36 28 60 28 C 84 28 94 34 94 50 L 94 56 C 75 63 45 63 26 56 Z" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" />
          <rect x="38" y="66" width="44" height="24" rx="10" fill={palette.dark} opacity="0.35" stroke="#1E293B" strokeWidth="4" />
          <circle cx="60" cy="54" r="5" fill={unpainted ? '#E2E8F0' : '#FDE047'} stroke="#1E293B" strokeWidth="3" />
          <circle cx="49" cy="43" r="3.5" fill="#1E293B" />
          <circle cx="71" cy="43" r="3.5" fill="#1E293B" />
          <path d="M 54 48 Q 60 52 66 48" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {variant === 'shoes' && (
        <g>
          <path d="M 22 76 L 26 42 C 28 36 36 35 42 38 L 54 47 C 60 52 69 57 86 60 C 98 62 104 71 102 82 L 18 82 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <rect x="16" y="80" width="88" height="14" rx="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4.5" />
          <path d="M 88 61 C 99 63 103 71 102 80 L 82 80 C 82 70 84 64 88 61 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          <line x1="48" y1="48" x2="58" y2="44" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="55" y1="55" x2="65" y2="50" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="38" cy="56" r="3.5" fill="#1E293B" />
          <path d="M 34 65 Q 40 70 46 65" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'star' && (
        <g>
          <path d="M 60 14 L 73 41 L 103 45 L 81 66 L 86 96 L 60 82 L 34 96 L 39 66 L 17 45 L 47 41 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="50" cy="56" r="3.8" fill="#1E293B" />
          <circle cx="70" cy="56" r="3.8" fill="#1E293B" />
          <path d="M 53 67 Q 60 73 67 67" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {variant === 'starfish' && (
        <g>
          <path d="M 60 14 L 74 41 L 104 45 L 82 67 L 87 97 L 60 83 L 33 97 L 38 67 L 16 45 L 46 41 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="60" cy="30" r="2.6" fill={palette.light} />
          <circle cx="88" cy="50" r="2.6" fill={palette.light} />
          <circle cx="32" cy="50" r="2.6" fill={palette.light} />
          <circle cx="77" cy="82" r="2.6" fill={palette.light} />
          <circle cx="43" cy="82" r="2.6" fill={palette.light} />
          <circle cx="50" cy="56" r="3.8" fill="#1E293B" />
          <circle cx="70" cy="56" r="3.8" fill="#1E293B" />
          <path d="M 53 66 Q 60 72 67 66" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {variant === 'whale' && (
        <g>
          <path d="M 58 32 C 56 20 48 16 44 20" fill="none" stroke={unpainted ? '#CBD5E1' : '#60A5FA'} strokeWidth="4" strokeLinecap="round" />
          <path d="M 60 32 C 62 20 70 16 74 20" fill="none" stroke={unpainted ? '#CBD5E1' : '#60A5FA'} strokeWidth="4" strokeLinecap="round" />
          <path d="M 20 68 C 20 42 42 32 62 32 C 84 32 94 48 94 64 L 106 54 C 109 62 108 72 98 76 C 92 86 78 92 56 92 C 34 92 20 82 20 68 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <path d="M 28 76 C 40 88 68 88 80 78 C 68 74 42 74 28 76 Z" fill={palette.light} />
          <circle cx="42" cy="58" r="4" fill="#1E293B" />
          <path d="M 36 68 Q 44 74 52 68" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'frog' && (
        <g>
          <circle cx="40" cy="36" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="4.5" />
          <circle cx="80" cy="36" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="4.5" />
          <circle cx="40" cy="36" r="7" fill="#FFFFFF" />
          <circle cx="80" cy="36" r="7" fill="#FFFFFF" />
          <circle cx="40" cy="36" r="3.8" fill="#1E293B" />
          <circle cx="80" cy="36" r="3.8" fill="#1E293B" />
          <ellipse cx="60" cy="68" rx="38" ry="30" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <ellipse cx="60" cy="78" rx="25" ry="15" fill={palette.light} />
          <path d="M 44 65 Q 60 79 76 65" fill="none" stroke="#1E293B" strokeWidth="3.8" strokeLinecap="round" />
        </g>
      )}

      {variant === 'umbrella' && (
        <g>
          <path d="M 60 56 L 60 92 C 60 100 72 100 72 92" fill="none" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <path d="M 60 22 L 60 14" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          <path d="M 18 58 C 18 32 38 20 60 20 C 82 20 102 32 102 58 Q 88 50 74 58 Q 60 50 46 58 Q 32 50 18 58 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <path d="M 45 23 C 41 34 40 46 46 56" fill="none" stroke={palette.light} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {variant === 'carrot' && (
        <g>
          <path d="M 60 28 C 52 14 42 18 48 30 M 60 28 C 60 10 68 12 64 30 M 62 28 C 72 16 80 20 72 32" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
          <path d="M 38 38 C 36 30 84 30 82 38 L 65 98 C 63 105 57 105 55 98 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <line x1="46" y1="50" x2="58" y2="50" stroke={palette.dark} strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
          <line x1="62" y1="68" x2="72" y2="68" stroke={palette.dark} strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
          <circle cx="53" cy="56" r="3.5" fill="#1E293B" />
          <circle cx="67" cy="56" r="3.5" fill="#1E293B" />
          <path d="M 55 65 Q 60 70 65 65" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'eggplant' && (
        <g>
          <path d="M 48 34 C 52 20 68 20 72 34 C 66 38 54 38 48 34 Z" fill="#4ADE80" stroke="#1E293B" strokeWidth="4" />
          <path d="M 45 35 C 34 54 34 94 60 100 C 86 94 86 54 75 35 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <ellipse cx="47" cy="56" rx="5" ry="12" fill="#FFFFFF" opacity="0.4" />
          <circle cx="52" cy="64" r="3.8" fill="#1E293B" />
          <circle cx="68" cy="64" r="3.8" fill="#1E293B" />
          <path d="M 54 74 Q 60 80 66 74" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'donut' && (
        <g>
          <circle cx="60" cy="60" r="42" fill="#FDE68A" stroke="#1E293B" strokeWidth="5" />
          <path d="M 20 56 C 22 30 42 18 60 18 C 78 18 98 30 100 56 Q 88 64 78 56 Q 60 66 42 56 Q 30 64 20 56 Z" fill="#FB7185" stroke="#1E293B" strokeWidth="4" />
          <circle cx="60" cy="60" r="14" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4.5" />
          <rect x="38" y="34" width="9" height="4" rx="2" fill="#FEF08A" transform="rotate(-25 38 34)" />
          <rect x="74" y="32" width="9" height="4" rx="2" fill="#93C5FD" transform="rotate(20 74 32)" />
          <rect x="58" y="27" width="8" height="4" rx="2" fill="#FFFFFF" />
        </g>
      )}

      {variant === 'clock' && (
        <g>
          <circle cx="60" cy="60" r="42" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <circle cx="60" cy="60" r="32" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="60" y1="60" x2="60" y2="38" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="60" x2="78" y2="60" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="60" cy="60" r="4.5" fill="#1E293B" />
        </g>
      )}

      {variant === 'pizza' && (
        <g>
          <path d="M 60 18 L 100 94 C 80 102 40 102 20 94 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <path d="M 20 90 Q 60 104 100 90 L 96 100 Q 60 112 24 100 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="4" />
          <circle cx="60" cy="54" r="8" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="46" cy="76" r="7" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="74" cy="76" r="7" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
        </g>
      )}

      {variant === 'tent' && (
        <g>
          <path d="M 60 18 L 104 96 L 16 96 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <path d="M 60 52 L 76 96 L 44 96 Z" fill="#1E293B" opacity="0.75" />
          <path d="M 60 18 L 76 12 L 60 28" fill="#FACC15" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
        </g>
      )}

      {variant === 'gift' && (
        <g>
          <rect x="24" y="34" width="72" height="66" rx="8" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <rect x="53" y="34" width="14" height="66" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="24" y="58" width="72" height="14" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
          <path d="M 60 34 C 46 18 32 28 46 34 M 60 34 C 74 18 88 28 74 34" fill="#FDE047" stroke="#1E293B" strokeWidth="4" />
        </g>
      )}

      {variant === 'window' && (
        <g>
          <rect x="24" y="24" width="72" height="72" rx="8" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <rect x="32" y="32" width="56" height="56" rx="4" fill="#BAE6FD" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="60" y1="32" x2="60" y2="88" stroke="#1E293B" strokeWidth="5" />
          <line x1="32" y1="60" x2="88" y2="60" stroke="#1E293B" strokeWidth="5" />
        </g>
      )}

      {variant === 'pencil' && (
        <g transform="rotate(-35 60 60)">
          <rect x="46" y="24" width="28" height="62" rx="4" fill="#FACC15" stroke="#1E293B" strokeWidth="4.5" />
          <rect x="46" y="20" width="28" height="14" rx="5" fill="#FB7185" stroke="#1E293B" strokeWidth="4.5" />
          <polygon points="46,86 74,86 60,106" fill="#FDE68A" stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="55,98 65,98 60,106" fill="#1E293B" />
        </g>
      )}

      {variant === 'book' && (
        <g>
          <rect x="26" y="22" width="68" height="78" rx="10" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <rect x="26" y="22" width="16" height="78" rx="6" fill={palette.dark} stroke="#1E293B" strokeWidth="4" />
          <rect x="50" y="36" width="34" height="20" rx="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <circle cx="62" cy="70" r="3.5" fill="#1E293B" />
          <circle cx="78" cy="70" r="3.5" fill="#1E293B" />
          <path d="M 64 79 Q 70 84 76 79" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'fish' && (
        <g>
          <polygon points="82,60 106,40 106,80" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <ellipse cx="56" cy="60" rx="34" ry="26" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <circle cx="38" cy="55" r="4" fill="#1E293B" />
          <path d="M 32 66 Q 40 72 48 66" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <path d="M 58 46 Q 64 60 58 74" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.7" />
        </g>
      )}

      {variant === 'butterfly' && (
        <g>
          <ellipse cx="40" cy="48" rx="22" ry="20" fill={palette.main} stroke="#1E293B" strokeWidth="4.5" />
          <ellipse cx="80" cy="48" rx="22" ry="20" fill={palette.main} stroke="#1E293B" strokeWidth="4.5" />
          <ellipse cx="42" cy="76" rx="16" ry="15" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" />
          <ellipse cx="78" cy="76" rx="16" ry="15" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" />
          <rect x="54" y="34" width="12" height="52" rx="6" fill="#1E293B" />
          <path d="M 56 36 Q 48 20 40 22" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 64 36 Q 72 20 80 22" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {variant === 'leaf' && (
        <g>
          <path d="M 24 94 Q 34 84 42 76" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <path d="M 28 88 C 22 52 46 22 94 22 C 94 68 64 96 28 88 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <path d="M 32 84 Q 58 58 84 32" fill="none" stroke={palette.light} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="54" cy="54" r="3.5" fill="#1E293B" />
          <circle cx="68" cy="48" r="3.5" fill="#1E293B" />
          <path d="M 59 63 Q 66 67 71 60" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'flower' && (
        <g>
          <path d="M 60 66 L 60 100" stroke="#15803D" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 60 88 Q 42 84 38 74 Q 52 72 60 84 Z" fill="#22C55E" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="60" cy="30" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="4" />
          <circle cx="80" cy="46" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="4" />
          <circle cx="72" cy="68" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="4" />
          <circle cx="48" cy="68" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="4" />
          <circle cx="40" cy="46" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="4" />
          <circle cx="60" cy="50" r="15" fill={palette.accent} stroke="#1E293B" strokeWidth="4" />
          <circle cx="54" cy="48" r="2.8" fill="#1E293B" />
          <circle cx="66" cy="48" r="2.8" fill="#1E293B" />
          <path d="M 55 55 Q 60 59 65 55" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {variant === 'candy' && (
        <g>
          <polygon points="18,46 36,60 18,74" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="102,46 84,60 102,74" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="32" y="38" width="56" height="44" rx="22" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <path d="M 44 42 Q 52 60 44 78" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <path d="M 76 42 Q 68 60 76 78" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <circle cx="53" cy="57" r="3.2" fill="#1E293B" />
          <circle cx="67" cy="57" r="3.2" fill="#1E293B" />
          <path d="M 55 66 Q 60 70 65 66" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'cookie' && (
        <g>
          <circle cx="60" cy="60" r="36" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <circle cx="42" cy="40" r="4.5" fill={palette.dark} />
          <circle cx="78" cy="42" r="4" fill={palette.dark} />
          <circle cx="40" cy="76" r="4" fill={palette.dark} />
          <circle cx="78" cy="74" r="4.5" fill={palette.dark} />
          <circle cx="60" cy="34" r="3.5" fill={palette.dark} />
          <circle cx="51" cy="57" r="3.5" fill="#1E293B" />
          <circle cx="69" cy="57" r="3.5" fill="#1E293B" />
          <path d="M 54 67 Q 60 73 66 67" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {variant === 'bear' && (
        <g>
          <circle cx="34" cy="34" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <circle cx="86" cy="34" r="14" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <circle cx="34" cy="34" r="7" fill={palette.light} />
          <circle cx="86" cy="34" r="7" fill={palette.light} />
          <circle cx="60" cy="62" r="33" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <ellipse cx="60" cy="69" rx="15" ry="12" fill={palette.accent} stroke="#1E293B" strokeWidth="3" />
          <ellipse cx="60" cy="65" rx="5" ry="3.5" fill="#1E293B" />
          <path d="M 55 72 Q 60 76 65 72" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="47" cy="54" r="3.8" fill="#1E293B" />
          <circle cx="73" cy="54" r="3.8" fill="#1E293B" />
          <circle cx="40" cy="62" r="4" fill="#FB7185" opacity="0.5" />
          <circle cx="80" cy="62" r="4" fill="#FB7185" opacity="0.5" />
        </g>
      )}

      {variant === 'octopus' && (
        <g>
          <path d="M 30 70 Q 22 92 34 94 Q 44 94 46 76 Q 52 96 60 96 Q 68 96 74 76 Q 76 94 86 94 Q 98 92 90 70 Z" fill={palette.main} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="60" cy="52" r="28" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <ellipse cx="48" cy="38" rx="9" ry="5" fill={palette.light} opacity="0.65" transform="rotate(-20 48 38)" />
          <circle cx="49" cy="54" r="4" fill="#1E293B" />
          <circle cx="71" cy="54" r="4" fill="#1E293B" />
          <circle cx="48" cy="52.5" r="1.4" fill="#FFFFFF" />
          <circle cx="70" cy="52.5" r="1.4" fill="#FFFFFF" />
          <path d="M 54 64 Q 60 69 66 64" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {variant === 'ship' && (
        <g>
          <path d="M 58 22 L 58 68" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          <polygon points="58,24 90,56 58,56" fill={palette.accent} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="55,30 34,56 55,56" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
          <path d="M 22 68 L 98 68 L 86 92 L 34 92 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="48" cy="79" r="3" fill="#FFFFFF" />
          <circle cx="60" cy="79" r="3" fill="#FFFFFF" />
          <circle cx="72" cy="79" r="3" fill="#FFFFFF" />
        </g>
      )}

      {variant === 'car' && (
        <g>
          <path d="M 32 56 L 42 36 L 78 36 L 88 56 Z" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="18" y="54" width="84" height="26" rx="10" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <rect x="44" y="42" width="14" height="12" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <rect x="63" y="42" width="14" height="12" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <circle cx="38" cy="82" r="11" fill="#334155" stroke="#1E293B" strokeWidth="4.5" />
          <circle cx="38" cy="82" r="4.5" fill="#E2E8F0" />
          <circle cx="82" cy="82" r="11" fill="#334155" stroke="#1E293B" strokeWidth="4.5" />
          <circle cx="82" cy="82" r="4.5" fill="#E2E8F0" />
          <circle cx="94" cy="65" r="3.5" fill="#FDE047" />
        </g>
      )}

      {variant === 'cat' && (
        <g>
          <polygon points="32,50 28,22 52,36" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <polygon points="88,50 92,22 68,36" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="60" cy="64" r="32" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <circle cx="48" cy="60" r="3.8" fill="#1E293B" />
          <circle cx="72" cy="60" r="3.8" fill="#1E293B" />
          <polygon points="56,67 64,67 60,72" fill="#FB7185" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M 52 75 Q 56 79 60 73 Q 64 79 68 75" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 24 64 L 38 66 M 24 72 L 38 71 M 96 64 L 82 66 M 96 72 L 82 71" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {variant === 'plane' && (
        <g>
          <polygon points="48,54 32,24 54,24 72,54" fill={palette.light} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="22,52 16,36 28,36 38,52" fill={palette.main} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M 20 56 C 20 48 92 48 102 60 C 102 72 20 72 20 56 Z" fill={palette.main} stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <polygon points="52,66 40,94 58,94 74,66" fill={palette.accent} stroke="#1E293B" strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="48" cy="59" r="3.2" fill="#FFFFFF" />
          <circle cx="62" cy="59" r="3.2" fill="#FFFFFF" />
          <circle cx="76" cy="59" r="3.2" fill="#FFFFFF" />
        </g>
      )}

      {variant === 'bird' && (
        <g>
          <ellipse cx="56" cy="64" rx="30" ry="24" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <path d="M 28 56 L 14 48 L 20 66 Z" fill={palette.dark} stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
          <path d="M 46 62 Q 58 48 68 62 Q 58 76 46 62 Z" fill={palette.light} stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="84,56 102,62 84,69" fill="#FACC15" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="73" cy="55" r="4" fill="#1E293B" />
          <circle cx="72" cy="53.5" r="1.4" fill="#FFFFFF" />
          <path d="M 52 88 L 48 98 M 64 88 L 68 98" stroke="#F97316" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {variant === 'balloon' && (
        <g>
          <path d="M 60 80 Q 54 90 62 98 Q 66 104 58 108" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="60" cy="48" rx="28" ry="33" fill={palette.main} stroke="#1E293B" strokeWidth="5" />
          <polygon points="54,80 66,80 60,74" fill={palette.main} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
          <ellipse cx="47" cy="36" rx="7" ry="11" fill={palette.light} opacity="0.7" transform="rotate(-18 47 36)" />
          <circle cx="51" cy="48" r="3.4" fill="#1E293B" />
          <circle cx="69" cy="48" r="3.4" fill="#1E293B" />
          <path d="M 54 57 Q 60 62 66 57" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
