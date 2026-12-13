/**
 * TutorialScreen.tsx — Halaman panduan interaktif cara bermain sebelum ronde dimulai (gameState === 'tutorial').
 * Menyesuaikan contoh animasi tangan & target secara otomatis sesuai mode babak (warna, bentuk, bayangan, tempat, atau tambah buah).
 * Dari sini tombol lanjut akan mengarah ke LearningScreen (jika mode warna) atau langsung ColorSortScreen/AdditionScreen.
 */
import React, { useMemo } from 'react'
import appleRedImg from '../assets/fruits/apple-red.webp'
import { BubbleButton } from '../components/BubbleButton'
import { GameMascot } from '../components/GameMascot'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { ShapeShadowSlot } from '../components/ShapeShadowSlot'
import { SortingBasket } from '../components/SortingBasket'
import {
  BASIC_COLOR_BASKETS,
  HABITAT_BASKETS,
  SHADOW_DEFAULT_BASKETS,
  SHAPE_BASKETS,
} from '../data/gameLevels'
import { SHADOW_PAIR_MAP } from '../data/shadowAssets'
import { SHAPE_ASSET_MAP } from '../data/shapeAssets'
import type { BasketConfig, GameMode, ObjectVariant, SortColor } from '../types'

interface TutorialScreenProps {
  mascotMessage: string
  mode: GameMode
  levelId: string
  levelTitle: string
  onNext: () => void
  onSkip: () => void
  onSpeak: () => void
}

interface TutorialDemoConfig {
  targetName: string
  targetVariant: ObjectVariant
  targetColor: SortColor
  targetImageSrc?: string
  otherName: string
  otherVariant: ObjectVariant
  otherColor: SortColor
  otherImageSrc?: string
  otherBasket: BasketConfig
  targetBasket: BasketConfig
  step1Label: string
  step2Label: string
}

const NOOP = (): void => {}

export const TutorialScreen: React.FC<TutorialScreenProps> = ({
  mascotMessage,
  mode,
  levelId,
  levelTitle,
  onNext,
  onSkip,
  onSpeak,
}) => {
  // Menyiapkan pasangan contoh benda & target sesuai babak yang dipilih di WelcomeScreen
  const demo = useMemo<TutorialDemoConfig>(() => {
    if (levelId === 'shape-sort' || mode === 'shape') {
      return {
        targetName: 'Pizza',
        targetVariant: 'pizza',
        targetColor: 'orange',
        targetImageSrc: SHAPE_ASSET_MAP.pizza,
        otherName: 'Donat',
        otherVariant: 'donut',
        otherColor: 'pink',
        otherImageSrc: SHAPE_ASSET_MAP.donut,
        otherBasket: SHAPE_BASKETS[0], // Lingkaran
        targetBasket: SHAPE_BASKETS[1], // Segitiga
        step1Label: '1. Sentuh gambarnya',
        step2Label: '2. Tempel ke bayangan',
      }
    }
    if (levelId === 'shadow-sort' || mode === 'shadow') {
      const catPair = SHADOW_PAIR_MAP.cat
      const rocketPair = SHADOW_PAIR_MAP.rocket
      return {
        targetName: rocketPair.name,
        targetVariant: 'star',
        targetColor: rocketPair.color,
        targetImageSrc: rocketPair.colorSrc,
        otherName: catPair.name,
        otherVariant: 'cat',
        otherColor: catPair.color,
        otherImageSrc: catPair.colorSrc,
        otherBasket: { ...SHADOW_DEFAULT_BASKETS[0], shadowImageSrc: catPair.shadowSrc, label: catPair.name },
        targetBasket: { ...SHADOW_DEFAULT_BASKETS[1], shadowImageSrc: rocketPair.shadowSrc, label: rocketPair.name },
        step1Label: '1. Sentuh gambarnya',
        step2Label: '2. Geser ke bayangannya',
      }
    }
    if (levelId === 'fruit-addition' || mode === 'addition') {
      return {
        targetName: '2',
        targetVariant: 'apple',
        targetColor: 'red',
        targetImageSrc: appleRedImg,
        otherName: '1',
        otherVariant: 'apple',
        otherColor: 'red',
        otherImageSrc: appleRedImg,
        otherBasket: BASIC_COLOR_BASKETS[0],
        targetBasket: BASIC_COLOR_BASKETS[0],
        step1Label: '1. Hitung jumlah buahnya',
        step2Label: '2. Pilih atau geser angka hasil',
      }
    }
    if (levelId === 'habitat-sort' || mode === 'habitat') {
      return {
        targetName: 'Pesawat',
        targetVariant: 'plane',
        targetColor: 'blue',
        otherName: 'Paus',
        otherVariant: 'whale',
        otherColor: 'blue',
        otherBasket: HABITAT_BASKETS[0], // Laut
        targetBasket: HABITAT_BASKETS[2], // Udara
        step1Label: '1. Sentuh bendanya',
        step2Label: '2. Masuk ke tempatnya',
      }
    }
    return {
      targetName: 'Apel',
      targetVariant: 'apple',
      targetColor: 'red',
      otherName: 'Pisang',
      otherVariant: 'banana',
      otherColor: 'yellow',
      otherBasket: BASIC_COLOR_BASKETS[1], // Kuning
      targetBasket: BASIC_COLOR_BASKETS[0], // Merah
      step1Label: '1. Sentuh bendanya',
      step2Label: '2. Masuk ke warna sama',
    }
  }, [levelId, mode])

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-10 mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-start px-3 pt-1 pb-20 sm:px-8 sm:pt-2 sm:pb-24 md:h-full md:justify-center md:pb-4">
      <div className="mb-2 w-full max-w-2xl pt-0.5 sm:mb-2.5">
        <GameMascot mood="point" size="sm" message={mascotMessage} onSpeak={onSpeak} />
      </div>

      <div className="ocean-panel w-full rounded-[30px] p-3.5 sm:p-5">
        <div className="mb-2.5 flex flex-col items-center text-center">
          <h2 className="text-xl font-black text-sky-950 sm:text-2xl">
            Cara Bermain {levelTitle}!
          </h2>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border-2 border-white bg-amber-400 px-3.5 py-0.5 text-xs font-black text-white shadow-xs sm:text-sm">
              {demo.step1Label}
            </span>
            <span className="rounded-full border-2 border-white bg-emerald-500 px-3.5 py-0.5 text-xs font-black text-white shadow-xs sm:text-sm">
              {demo.step2Label}
            </span>
          </div>
        </div>

        {/* Panggung Animasi Contoh Cara Main (Video Panduan Interaktif dengan Arahan Tangan) */}
        {mode === 'addition' ? (
          <div
            className="ifp-tutorial-stage relative mx-auto h-[246px] w-full max-w-[330px] overflow-hidden rounded-[28px] border-3 border-white/90 bg-gradient-to-b from-sky-200/80 via-cyan-100/70 to-amber-100/80 shadow-inner [--demo-dx:112px] [--demo-dy:-164px] sm:h-[272px] sm:w-[440px] sm:max-w-none sm:[--demo-dx:132px] sm:[--demo-dy:-178px]"
            aria-hidden="true"
          >
            {/* Persamaan contoh: 1 Apel + 1 Apel = [ ? ] */}
            <div className="pointer-events-none absolute top-4 inset-x-2 flex items-center justify-center gap-1.5 sm:inset-x-3 sm:gap-3">
              <div className="ocean-panel flex flex-col items-center rounded-2xl px-2 py-1 sm:px-3 sm:py-1.5">
                <img src={appleRedImg} alt="" className="h-9 w-9 object-contain sm:h-12 sm:w-12" />
                <span className="mt-0.5 rounded-full bg-sky-500 px-2 text-[10px] font-black text-white sm:text-[11px]">
                  1 Apel
                </span>
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400 text-lg font-black text-white shadow-xs sm:h-8 sm:w-8 sm:text-xl">
                +
              </span>
              <div className="ocean-panel flex flex-col items-center rounded-2xl px-2 py-1 sm:px-3 sm:py-1.5">
                <img src={appleRedImg} alt="" className="h-9 w-9 object-contain sm:h-12 sm:w-12" />
                <span className="mt-0.5 rounded-full bg-rose-500 px-2 text-[10px] font-black text-white sm:text-[11px]">
                  1 Apel
                </span>
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500 text-lg font-black text-white shadow-xs sm:h-8 sm:w-8 sm:text-xl">
                =
              </span>
              <div className="animate-demo-basket relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-3 border-dashed border-amber-400 bg-white/90 text-2xl font-black text-amber-500 sm:h-18 sm:w-18 sm:text-3xl">
                ?
                <div className="animate-demo-star absolute -top-8 left-1/2 z-30 flex items-center gap-1 rounded-full border-2 border-white bg-amber-400 px-3 py-0.5 text-sm font-black whitespace-nowrap text-white shadow-lg">
                  <span>2!</span>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-white">
                    <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Pilihan angka di bawah */}
            <div className="pointer-events-none absolute bottom-4 inset-x-0 flex items-center justify-center gap-5 sm:gap-7">
              <span className="flex h-13 w-13 items-center justify-center rounded-full border-3 border-white bg-sky-500 text-2xl font-black text-white opacity-80 shadow-md">
                1
              </span>
              <span className="flex h-13 w-13 items-center justify-center rounded-full border-3 border-white bg-emerald-500/40 text-2xl font-black text-white/60">
                2
              </span>
              <span className="flex h-13 w-13 items-center justify-center rounded-full border-3 border-white bg-amber-400 text-2xl font-black text-white opacity-80 shadow-md">
                3
              </span>
            </div>

            {/* Gelembung angka [2] yang digeser ke kotak [?] */}
            <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
              <div className="animate-demo-object flex h-13 w-13 items-center justify-center rounded-full border-3 border-white bg-emerald-500 text-2xl font-black text-white ring-4 ring-amber-300 shadow-lg">
                2
              </div>
            </div>

            {/* Tangan penuntun */}
            <div className="pointer-events-none absolute bottom-0 left-1/2 z-30 -translate-x-2">
              <svg
                viewBox="0 0 64 64"
                className="animate-demo-hand h-12 w-12 drop-shadow-[0_4px_6px_rgba(15,23,42,0.4)] sm:h-14 sm:w-14"
              >
                <path
                  d="M25 8 C22 8 20 10.5 20 13.5 L20 31 L16.5 28.5 C14 26.8 10.8 27.6 9.5 30.2 C8.3 32.5 9.2 35.4 11.4 36.8 L22 45.5 C24.5 47.6 27.8 49 31.5 49 L39 49 C45 49 49 44.5 49 38.5 L49 27 C49 24.5 47 22.8 44.8 22.8 C43.5 22.8 42.4 23.4 41.6 24.3 C41.2 22.1 39.4 20.6 37.2 20.6 C35.8 20.6 34.6 21.3 33.8 22.3 C33.3 20.2 31.6 18.8 29.5 18.8 L29.5 13.5 C29.5 10.5 27.8 8 25 8 Z"
                  fill="#FFFFFF"
                  stroke="#1E293B"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <circle cx="25" cy="13" r="3" fill="#FDE047" opacity="0.85" />
              </svg>
            </div>
          </div>
        ) : (
        <div
          className="ifp-tutorial-stage relative mx-auto h-[246px] w-full max-w-[330px] overflow-hidden rounded-[28px] border-3 border-white/90 bg-gradient-to-b from-sky-200/80 via-cyan-100/70 to-amber-100/80 shadow-inner [--demo-dx:165px] [--demo-dy:124px] sm:h-[272px] sm:w-[440px] sm:max-w-none sm:[--demo-dx:220px] sm:[--demo-dy:136px]"
          aria-hidden="true"
        >
          {/* Garis panah melengkung penuntun arah */}
          <svg
            viewBox="0 0 440 272"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-65"
          >
            <path
              d="M 118 58 Q 245 70 322 154"
              fill="none"
              stroke="#0284C7"
              strokeWidth="4.5"
              strokeDasharray="9 8"
              strokeLinecap="round"
            />
            <polygon points="325,162 312,152 327,146" fill="#0284C7" />
          </svg>

          {/* Benda lain (pengecoh visual) di kanan atas */}
          <div className="pointer-events-none absolute top-2.5 left-[75%] flex -translate-x-1/2 flex-col items-center opacity-80">
            <div className="object-bubble flex h-18 w-18 items-center justify-center rounded-full p-2 sm:h-21 sm:w-21">
              {demo.otherImageSrc ? (
                <img
                  src={demo.otherImageSrc}
                  alt=""
                  draggable={false}
                  aria-hidden="true"
                  className="pointer-events-none h-full w-full select-none object-contain"
                />
              ) : (
                <ObjectIllustration variant={demo.otherVariant} color={demo.otherColor} />
              )}
            </div>
            <span className="-mt-2 rounded-full border-2 border-white bg-white/90 px-2.5 py-0.5 text-xs font-black text-sky-950">
              {demo.otherName}
            </span>
          </div>

          {/* Target lain di kiri bawah */}
          <div className="pointer-events-none absolute bottom-0 left-[25%] w-[124px] -translate-x-1/2 origin-bottom scale-[0.68] opacity-85 sm:w-[146px] sm:scale-[0.72]">
            {mode === 'shape' || mode === 'shadow' ? (
              <ShapeShadowSlot
                basket={demo.otherBasket}
                sortedItems={[]}
                isHighlighted={false}
                isCelebrating={false}
                isGentleRetry={false}
                isInviting={false}
                hideLabel={mode === 'shadow'}
                onSelectBasket={NOOP}
              />
            ) : (
              <SortingBasket
                basket={demo.otherBasket}
                sortedItems={[]}
                isHighlighted={false}
                isCelebrating={false}
                isGentleRetry={false}
                isInviting={false}
                onSelectBasket={NOOP}
              />
            )}
          </div>

          {/* Target tujuan di kanan bawah + animasi memantul & bintang saat benda masuk */}
          <div className="pointer-events-none absolute bottom-0 left-[75%] w-[124px] -translate-x-1/2 origin-bottom scale-[0.68] sm:w-[146px] sm:scale-[0.72]">
            <div className="animate-demo-basket">
              {mode === 'shape' || mode === 'shadow' ? (
                <ShapeShadowSlot
                  basket={demo.targetBasket}
                  sortedItems={[]}
                  isHighlighted={false}
                  isCelebrating={false}
                  isGentleRetry={false}
                  isInviting={false}
                  hideLabel={mode === 'shadow'}
                  onSelectBasket={NOOP}
                />
              ) : (
                <SortingBasket
                  basket={demo.targetBasket}
                  sortedItems={[]}
                  isHighlighted={false}
                  isCelebrating={false}
                  isGentleRetry={false}
                  isInviting={false}
                  onSelectBasket={NOOP}
                />
              )}
            </div>

            <div className="animate-demo-star absolute -top-9 left-1/2 z-30 flex items-center gap-1 rounded-full border-2 border-white bg-amber-400 px-3.5 py-1 text-base font-black whitespace-nowrap text-white shadow-lg">
              <span>Yey!</span>
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
                <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
              </svg>
            </div>
          </div>

          {/* Efek lingkaran sentuhan saat tangan menyentuh benda */}
          <div className="animate-demo-ripple pointer-events-none absolute top-2.5 left-[25%] h-18 w-18 -translate-x-1/2 rounded-full border-4 border-amber-400 bg-amber-300/25 sm:h-21 sm:w-21" />

          {/* Benda target di kiri atas yang ikut bergerak ke keranjang kanan bawah */}
          <div className="pointer-events-none absolute top-2.5 left-[25%] z-20 -translate-x-1/2">
            <div className="animate-demo-object flex flex-col items-center">
              <div className="object-bubble flex h-18 w-18 items-center justify-center rounded-full p-2 ring-4 ring-amber-300/90 sm:h-21 sm:w-21">
                {demo.targetImageSrc ? (
                  <img
                    src={demo.targetImageSrc}
                    alt=""
                    draggable={false}
                    aria-hidden="true"
                    className="pointer-events-none h-full w-full select-none object-contain"
                  />
                ) : (
                  <ObjectIllustration variant={demo.targetVariant} color={demo.targetColor} />
                )}
              </div>
              <span className="-mt-2 rounded-full border-2 border-white bg-amber-400 px-2.5 py-0.5 text-xs font-black text-white shadow-xs">
                {demo.targetName}
              </span>
            </div>
          </div>

          {/* Ikon Tangan Penuntun (menyentuh & menggeser ke keranjang) */}
          <div className="pointer-events-none absolute top-[46px] left-[25%] z-30 -translate-x-2">
            <svg
              viewBox="0 0 64 64"
              className="animate-demo-hand h-13 w-13 drop-shadow-[0_4px_6px_rgba(15,23,42,0.4)] sm:h-15 sm:w-15"
            >
              {/* Jari telunjuk & tangan kartun putih */}
              <path
                d="M25 8 C22 8 20 10.5 20 13.5 L20 31 L16.5 28.5 C14 26.8 10.8 27.6 9.5 30.2 C8.3 32.5 9.2 35.4 11.4 36.8 L22 45.5 C24.5 47.6 27.8 49 31.5 49 L39 49 C45 49 49 44.5 49 38.5 L49 27 C49 24.5 47 22.8 44.8 22.8 C43.5 22.8 42.4 23.4 41.6 24.3 C41.2 22.1 39.4 20.6 37.2 20.6 C35.8 20.6 34.6 21.3 33.8 22.3 C33.3 20.2 31.6 18.8 29.5 18.8 L29.5 13.5 C29.5 10.5 27.8 8 25 8 Z"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <circle cx="25" cy="13" r="3" fill="#FDE047" opacity="0.85" />
            </svg>
          </div>
        </div>
        )}

        {/* Tombol Mulai */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:mt-3.5">
          <BubbleButton
            variant="mint"
            size="md"
            pill
            icon="play"
            label={mode === 'color' ? 'Ketuk & Warnai Dulu!' : 'Ayo Mulai Bermain!'}
            onClick={onNext}
          />
          {mode === 'color' && (
            <BubbleButton
              variant="aqua"
              size="sm"
              pill
              icon="next"
              label="Lewati ke Game"
              onClick={onSkip}
            />
          )}
        </div>
      </div>
    </section>
  )
}
