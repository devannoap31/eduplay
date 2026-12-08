import React from 'react'
import { BubbleButton } from '../components/BubbleButton'
import { GameMascot } from '../components/GameMascot'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { SortingBasket } from '../components/SortingBasket'
import { BASIC_COLOR_BASKETS, CATEGORY_BASKETS, SHAPE_BASKETS } from '../data/gameLevels'
import type { GameMode } from '../types'

interface TutorialScreenProps {
  mascotMessage: string
  mode: GameMode
  onNext: () => void
  onSkip: () => void
  onSpeak: () => void
}

const NOOP = (): void => {}

export const TutorialScreen: React.FC<TutorialScreenProps> = ({
  mascotMessage,
  mode,
  onNext,
  onSkip,
  onSpeak,
}) => {
  const step1Variant = mode === 'shape' ? 'pizza' : mode === 'category' ? 'butterfly' : 'ball'
  const step1Color = mode === 'shape' ? 'orange' : mode === 'category' ? 'purple' : 'red'
  const step1Desc =
    mode === 'shape'
      ? 'Pilih benda dan lihat bentuknya!'
      : mode === 'category'
        ? 'Pilih benda dan tebak kelompoknya!'
        : 'Pilih satu benda dan lihat warnanya!'

  const sampleBasket =
    mode === 'shape'
      ? SHAPE_BASKETS[1] // Segitiga
      : mode === 'category'
        ? CATEGORY_BASKETS[1] // Hewan
        : BASIC_COLOR_BASKETS[0] // Merah

  return (
    <section className="animate-screen-enter relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-center px-4 pb-6 sm:px-8">
      <div className="mb-4 w-full max-w-3xl">
        <GameMascot mood="point" size="md" message={mascotMessage} onSpeak={onSpeak} />
      </div>

      <div className="ocean-panel w-full rounded-[36px] p-6 sm:p-8">
        <h2 className="mb-5 text-center text-2xl font-black text-sky-950 sm:text-3xl">
          Cara Bermain Sort It!
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="ocean-card flex items-center gap-4 rounded-3xl p-5">
            <div className="object-bubble relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full p-2">
              <div className="animate-object-float h-18 w-18">
                <ObjectIllustration variant={step1Variant} color={step1Color} />
              </div>
              <span className="bubble-btn bubble-btn--sun pointer-events-none absolute -right-1 -bottom-1 h-8 w-8 text-xs">
                1
              </span>
            </div>
            <div>
              <span className="inline-block rounded-full border-2 border-white bg-amber-400 px-3 py-0.5 text-xs font-black text-white shadow-xs">
                Langkah 1
              </span>
              <h3 className="mt-1 text-xl font-black text-sky-950 sm:text-2xl">Sentuh Benda</h3>
              <p className="mt-1 text-base font-bold text-sky-900/85">{step1Desc}</p>
            </div>
          </div>

          <div className="ocean-card flex items-center gap-4 rounded-3xl p-5">
            <div
              className="pointer-events-none relative -my-3 w-32 shrink-0 origin-center scale-[0.82]"
              aria-hidden="true"
            >
              <SortingBasket
                basket={sampleBasket}
                sortedItems={[]}
                isHighlighted={false}
                isCelebrating={false}
                isGentleRetry={false}
                isInviting={false}
                onSelectBasket={NOOP}
              />
              <span className="bubble-btn bubble-btn--aqua pointer-events-none absolute -right-1 -bottom-1 z-20 h-9 w-9 text-sm">
                2
              </span>
            </div>
            <div>
              <span className="inline-block rounded-full border-2 border-white bg-rose-500 px-3 py-0.5 text-xs font-black text-white shadow-xs">
                Langkah 2
              </span>
              <h3 className="mt-1 text-xl font-black text-sky-950 sm:text-2xl">Sentuh Keranjang</h3>
              <p className="mt-1 text-base font-bold text-sky-900/85">
                Masukkan ke keranjang yang gambarnya sama (sentuh atau geser!).
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <BubbleButton
            variant="mint"
            size="lg"
            pill
            icon="play"
            label={mode === 'color' ? 'Ketuk & Warnai Dulu!' : 'Ayo Mulai Bermain!'}
            onClick={onNext}
          />
          {mode === 'color' && (
            <BubbleButton
              variant="aqua"
              size="md"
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
