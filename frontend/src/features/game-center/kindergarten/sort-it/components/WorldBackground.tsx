/**
 * WorldBackground.tsx — Pengelola latar dunia bawah laut di SortItGame.tsx.
 * Menggabungkan gambar dasar laut, sinar matahari, 14–22 gelembung naik, rumput laut, karang,
 * dan 12+ hewan laut animasi dari OceanCreatures.tsx.
 * Saat calmMode = true (masuk permainan), hewan berwarna berenang keluar layar perlahan via Web Animations API
 * supaya fokus anak tidak terganggu, lalu diganti siluet ikan halus + ekstra gelembung.
 */
import React, { useEffect, useLayoutEffect, useRef } from 'react'
import oceanBgUrl from '../assets/ocean-bg.webp'
import coralBlueImg from '../assets/ocean/coral-blue.webp'
import coralPinkImg from '../assets/ocean/coral-pink.webp'
import {
  AngelfishSvg,
  BlueTangSvg,
  ClownfishSvg,
  CrabSvg,
  DolphinSvg,
  JellyfishSvg,
  PinkfishSvg,
  PufferfishSvg,
  SeahorseSvg,
  SeaweedSvg,
  TurtleSvg,
  WhaleSvg,
  YellowfishSvg,
} from './OceanCreatures'

interface WorldBackgroundProps {
  calmMode?: boolean
}

type CreatureKind = 'right' | 'left' | 'up' | 'crab' | 'fade'
type CreatureStatus = 'looping' | 'exiting' | 'parked'

// Daftar 14 gelembung air dasar yang naik terus-menerus (delay negatif membuat posisi awal langsung tersebar)
const LOBBY_BUBBLES = [
  { id: 1, left: '5%', size: 22, duration: '12s', delay: '-2s' },
  { id: 2, left: '11%', size: 11, duration: '8.5s', delay: '-5s' },
  { id: 3, left: '16%', size: 15, duration: '9.5s', delay: '-6s' },
  { id: 4, left: '24%', size: 28, duration: '14s', delay: '-9s' },
  { id: 5, left: '32%', size: 10, duration: '9s', delay: '-3s' },
  { id: 6, left: '39%', size: 13, duration: '10s', delay: '-4s' },
  { id: 7, left: '48%', size: 18, duration: '11.5s', delay: '-7s' },
  { id: 8, left: '58%', size: 12, duration: '9.2s', delay: '-1s' },
  { id: 9, left: '67%', size: 24, duration: '13s', delay: '-1.5s' },
  { id: 10, left: '74%', size: 14, duration: '10.5s', delay: '-8s' },
  { id: 11, left: '81%', size: 16, duration: '10.8s', delay: '-5s' },
  { id: 12, left: '87%', size: 10, duration: '8.8s', delay: '-4.2s' },
  { id: 13, left: '92%', size: 26, duration: '15s', delay: '-11s' },
  { id: 14, left: '96%', size: 13, duration: '11s', delay: '-6.5s' },
]

// 8 gelembung tambahan yang aktif saat calmMode = true (sedang bermain)
const GAMEPLAY_EXTRA_BUBBLES = [
  { id: 15, left: '8%', size: 19, duration: '10.2s', delay: '-7.5s' },
  { id: 16, left: '20%', size: 12, duration: '8.4s', delay: '-2.8s' },
  { id: 17, left: '29%', size: 24, duration: '13.5s', delay: '-4.6s' },
  { id: 18, left: '44%', size: 14, duration: '9.6s', delay: '-1.2s' },
  { id: 19, left: '53%', size: 21, duration: '11.8s', delay: '-8.4s' },
  { id: 20, left: '63%', size: 11, duration: '8.9s', delay: '-5.7s' },
  { id: 21, left: '77%', size: 25, duration: '14.2s', delay: '-9.8s' },
  { id: 22, left: '90%', size: 16, duration: '10.4s', delay: '-3.1s' },
]

const SilhouetteFishPair: React.FC<{ direction?: 'right' | 'left'; sizeClass?: string }> = ({
  direction = 'right',
  sizeClass = 'h-6 w-16',
}) => (
  <svg viewBox="0 0 80 30" className={`${sizeClass} fill-sky-950/60`}>
    <g transform={direction === 'right' ? 'translate(80 0) scale(-1 1)' : undefined}>
      <path d="M16 15 C24 7 40 7 48 15 C40 23 24 23 16 15 Z" />
      <path d="M45 15 L58 8 L58 22 Z" className="animate-part-tail-l" style={{ transformOrigin: '45px 15px' }} />
      <path d="M58 22 C63 18 70 18 74 22 C70 26 63 26 58 22 Z" />
      <path
        d="M72 22 L79 18 L79 26 Z"
        className="animate-part-tail-l"
        style={{ transformOrigin: '72px 22px', animationDelay: '-0.25s' }}
      />
    </g>
  </svg>
)

function parseMatrixTranslate(transformValue: string): { x: number; y: number } {
  if (!transformValue || transformValue === 'none') {
    return { x: 0, y: 0 }
  }
  try {
    const matrix = new DOMMatrixReadOnly(transformValue)
    return { x: matrix.m41, y: matrix.m42 }
  } catch {
    return { x: 0, y: 0 }
  }
}

export const WorldBackground: React.FC<WorldBackgroundProps> = ({ calmMode = false }) => {
  const lobbyLayerRef = useRef<HTMLDivElement>(null)
  const calmRef = useRef(calmMode)
  const prevCalmRef = useRef(calmMode)
  const statusMapRef = useRef<WeakMap<HTMLElement, CreatureStatus>>(new WeakMap())
  const animMapRef = useRef<WeakMap<HTMLElement, Animation>>(new WeakMap())

  const startLoopFromEdge = (el: HTMLElement, delayStr: string): void => {
    const baseSec = el.dataset.exitDuration || '32'
    const prevAnim = animMapRef.current.get(el)
    if (prevAnim) {
      prevAnim.cancel()
      animMapRef.current.delete(el)
    }
    el.style.opacity = ''
    el.style.transform = ''
    el.style.animation = 'none'
    void el.offsetWidth
    el.style.animation = ''
    el.style.animationDuration = `${baseSec}s`
    el.style.animationDelay = delayStr
    el.style.animationFillMode = 'both'
    statusMapRef.current.set(el, 'looping')
  }

  // Mengatur transisi keluar/masuk hewan laut saat berpindah antara lobi (calmMode=false) dan gameplay (calmMode=true)
  useLayoutEffect(() => {
    calmRef.current = calmMode
    const wasCalm = prevCalmRef.current
    prevCalmRef.current = calmMode
    if (wasCalm === calmMode) return

    const container = lobbyLayerRef.current
    if (!container || typeof Element.prototype.animate !== 'function') return

    const targets = Array.from(container.querySelectorAll<HTMLElement>('[data-exit-kind]'))
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 720

    if (calmMode) {
      // Masuk ke dalam game: hentikan pengulangan dan biarkan yang tampak menyelesaikan lintasan keluar dengan kecepatan alami
      for (const el of targets) {
        const kind = el.dataset.exitKind as CreatureKind
        const status = statusMapRef.current.get(el) ?? 'looping'

        if (status === 'parked' || status === 'exiting') {
          continue
        }

        const style = window.getComputedStyle(el)
        const { x: tx, y: ty } = parseMatrixTranslate(style.transform)
        const startOpacity = Number.parseFloat(style.opacity || '1') || 1
        const rect = el.getBoundingClientRect()
        const baseSec = Number.parseFloat(el.dataset.exitDuration || '32') || 32

        const prevAnim = animMapRef.current.get(el)
        if (prevAnim) {
          prevAnim.cancel()
          animMapRef.current.delete(el)
        }

        if (kind === 'fade') {
          statusMapRef.current.set(el, 'exiting')
          const fadeDelay = Number.parseInt(el.dataset.exitDelay || '1200', 10) || 1200
          const anim = el.animate(
            [{ opacity: startOpacity }, { opacity: 0 }],
            { duration: 2400, delay: fadeDelay, easing: 'ease-out', fill: 'forwards' }
          )
          animMapRef.current.set(el, anim)
          anim.onfinish = () => {
            if (calmRef.current) {
              el.style.opacity = '0'
              anim.cancel()
              animMapRef.current.delete(el)
              statusMapRef.current.set(el, 'parked')
            } else {
              statusMapRef.current.set(el, 'looping')
            }
          }
          continue
        }

        el.style.animation = 'none'
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`

        if (kind === 'right') {
          if (rect.left >= vw || rect.right <= 0) {
            el.style.opacity = '0'
            statusMapRef.current.set(el, 'parked')
            continue
          }
          statusMapRef.current.set(el, 'exiting')
          const speedPxPerSec = (1.3 * vw) / baseSec
          const targetX = tx + (vw - rect.left + 120)
          const distance = Math.max(0, targetX - tx)
          const duration = Math.max(800, Math.round((distance / speedPxPerSec) * 1000))
          const anim = el.animate(
            [
              { transform: `translate3d(${tx}px, ${ty}px, 0)`, opacity: startOpacity },
              { transform: `translate3d(${targetX}px, ${ty}px, 0)`, opacity: startOpacity },
            ],
            { duration, easing: 'linear', fill: 'forwards' }
          )
          animMapRef.current.set(el, anim)
          anim.onfinish = () => {
            if (calmRef.current) {
              el.style.opacity = '0'
              anim.cancel()
              animMapRef.current.delete(el)
              statusMapRef.current.set(el, 'parked')
            } else {
              startLoopFromEdge(el, '0.4s')
            }
          }
        } else if (kind === 'left') {
          if (rect.right <= 0 || rect.left >= vw) {
            el.style.opacity = '0'
            statusMapRef.current.set(el, 'parked')
            continue
          }
          statusMapRef.current.set(el, 'exiting')
          const speedPxPerSec = (1.32 * vw) / baseSec
          const targetX = tx - (rect.right + 120)
          const distance = Math.max(0, tx - targetX)
          const duration = Math.max(800, Math.round((distance / speedPxPerSec) * 1000))
          const anim = el.animate(
            [
              { transform: `translate3d(${tx}px, ${ty}px, 0)`, opacity: startOpacity },
              { transform: `translate3d(${targetX}px, ${ty}px, 0)`, opacity: startOpacity },
            ],
            { duration, easing: 'linear', fill: 'forwards' }
          )
          animMapRef.current.set(el, anim)
          anim.onfinish = () => {
            if (calmRef.current) {
              el.style.opacity = '0'
              anim.cancel()
              animMapRef.current.delete(el)
              statusMapRef.current.set(el, 'parked')
            } else {
              startLoopFromEdge(el, '0.4s')
            }
          }
        } else if (kind === 'up') {
          if (rect.bottom <= 0 || rect.top >= vh || startOpacity <= 0.05) {
            el.style.opacity = '0'
            statusMapRef.current.set(el, 'parked')
            continue
          }
          statusMapRef.current.set(el, 'exiting')
          const speedPxPerSec = (1.28 * vh) / baseSec
          const targetY = ty - (rect.bottom + 80)
          const distance = Math.max(0, ty - targetY)
          const duration = Math.max(1000, Math.round((distance / speedPxPerSec) * 1000))
          const anim = el.animate(
            [
              { transform: `translate3d(${tx}px, ${ty}px, 0)`, opacity: startOpacity },
              { transform: `translate3d(${tx + 18}px, ${targetY}px, 0)`, opacity: 0.2 },
            ],
            { duration, easing: 'linear', fill: 'forwards' }
          )
          animMapRef.current.set(el, anim)
          anim.onfinish = () => {
            if (calmRef.current) {
              el.style.opacity = '0'
              anim.cancel()
              animMapRef.current.delete(el)
              statusMapRef.current.set(el, 'parked')
            } else {
              startLoopFromEdge(el, '0.6s')
            }
          }
        } else if (kind === 'crab') {
          statusMapRef.current.set(el, 'exiting')
          const targetX = tx - (rect.right + 60)
          const distance = Math.max(0, tx - targetX)
          const duration = Math.min(9000, Math.max(2500, Math.round((distance / 42) * 1000)))
          const anim = el.animate(
            [
              { transform: `translate3d(${tx}px, ${ty}px, 0)`, opacity: startOpacity, offset: 0 },
              {
                transform: `translate3d(${tx + (targetX - tx) * 0.72}px, ${ty}px, 0)`,
                opacity: startOpacity,
                offset: 0.72,
              },
              { transform: `translate3d(${targetX}px, ${ty}px, 0)`, opacity: 0, offset: 1 },
            ],
            { duration, delay: 900, easing: 'linear', fill: 'forwards' }
          )
          animMapRef.current.set(el, anim)
          anim.onfinish = () => {
            if (calmRef.current) {
              el.style.opacity = '0'
              anim.cancel()
              animMapRef.current.delete(el)
              statusMapRef.current.set(el, 'parked')
            } else {
              statusMapRef.current.set(el, 'looping')
              const walkBack = el.animate(
                [
                  { transform: `translate3d(-24vw, 0, 0)`, opacity: 0 },
                  { transform: `translate3d(-18vw, 0, 0)`, opacity: 1, offset: 0.2 },
                  { transform: `translate3d(0px, 0, 0)`, opacity: 1 },
                ],
                { duration: 4000, delay: 800, easing: 'ease-out', fill: 'forwards' }
              )
              animMapRef.current.set(el, walkBack)
              walkBack.onfinish = () => {
                if (!calmRef.current) {
                  walkBack.cancel()
                  animMapRef.current.delete(el)
                  el.style.opacity = ''
                  el.style.transform = ''
                  el.style.animation = ''
                }
              }
            }
          }
        }
      }
    } else {
      for (const el of targets) {
        const kind = el.dataset.exitKind as CreatureKind
        const status = statusMapRef.current.get(el) ?? 'looping'

        if (status === 'exiting') {
          if (kind === 'fade') {
            const currentOpacity = Number.parseFloat(window.getComputedStyle(el).opacity || '0')
            const prevAnim = animMapRef.current.get(el)
            if (prevAnim) {
              prevAnim.cancel()
              animMapRef.current.delete(el)
            }
            const targetOpacity = Number.parseFloat(el.dataset.baseOpacity || '0.85')
            const fadeIn = el.animate(
              [{ opacity: currentOpacity }, { opacity: targetOpacity }],
              { duration: 1800, easing: 'ease-out', fill: 'forwards' }
            )
            animMapRef.current.set(el, fadeIn)
            statusMapRef.current.set(el, 'looping')
            fadeIn.onfinish = () => {
              if (!calmRef.current) {
                el.style.opacity = String(targetOpacity)
                fadeIn.cancel()
                animMapRef.current.delete(el)
              }
            }
          }
          continue
        }

        if (status !== 'parked') continue

        if (kind === 'fade') {
          const targetOpacity = Number.parseFloat(el.dataset.baseOpacity || '0.85')
          const reentryDelay = Number.parseInt(el.dataset.reentryDelayMs || '800', 10) || 800
          const anim = el.animate(
            [{ opacity: 0 }, { opacity: targetOpacity }],
            { duration: 1800, delay: reentryDelay, easing: 'ease-out', fill: 'both' }
          )
          animMapRef.current.set(el, anim)
          statusMapRef.current.set(el, 'looping')
          anim.onfinish = () => {
            if (!calmRef.current) {
              el.style.opacity = String(targetOpacity)
              anim.cancel()
              animMapRef.current.delete(el)
            }
          }
        } else if (kind === 'crab') {
          statusMapRef.current.set(el, 'looping')
          el.style.opacity = ''
          const walkBack = el.animate(
            [
              { transform: 'translate3d(-24vw, 0, 0)', opacity: 0 },
              { transform: 'translate3d(-18vw, 0, 0)', opacity: 1, offset: 0.2 },
              { transform: 'translate3d(0px, 0, 0)', opacity: 1 },
            ],
            { duration: 4000, delay: 1000, easing: 'ease-out', fill: 'both' }
          )
          animMapRef.current.set(el, walkBack)
          walkBack.onfinish = () => {
            if (!calmRef.current) {
              walkBack.cancel()
              animMapRef.current.delete(el)
              el.style.opacity = ''
              el.style.transform = ''
              el.style.animation = ''
            }
          }
        } else {
          startLoopFromEdge(el, el.dataset.reentryDelay || '0.4s')
        }
      }
    }
  }, [calmMode])

  useEffect(() => {
    const container = lobbyLayerRef.current
    const anims = animMapRef.current
    return () => {
      if (!container) return
      const targets = Array.from(container.querySelectorAll<HTMLElement>('[data-exit-kind]'))
      for (const el of targets) {
        anims.get(el)?.cancel()
      }
    }
  }, [])

  const bubbles = calmMode ? [...LOBBY_BUBBLES, ...GAMEPLAY_EXTRA_BUBBLES] : LOBBY_BUBBLES

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#1ca8e8]"
      style={{ contain: 'strict' }}
      aria-hidden="true"
    >
      <img
        src={oceanBgUrl}
        alt=""
        className="h-full w-full object-cover object-center select-none"
        draggable={false}
      />

      {/* Cahaya matahari menembus permukaan air */}
      <div
        className="animate-sun-ray absolute inset-x-0 -top-10 h-[55%] bg-gradient-to-b from-cyan-100/30 via-sky-200/10 to-transparent"
        style={{ clipPath: 'polygon(26% 0%, 74% 0%, 92% 100%, 8% 100%)' }}
      />

      {/* Ikan siluet tenang muncul lembut saat dalam game (ekor ikut berkibas) */}
      <div
        className={`absolute inset-0 transition-opacity duration-[2200ms] ${
          calmMode ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="animate-fish-swim absolute top-[26%] left-0 opacity-35"
          style={{ animationDuration: '32s', animationDelay: '-10s' }}
        >
          <SilhouetteFishPair direction="right" sizeClass="h-6 w-16 sm:h-7 sm:w-18" />
        </div>

        <div
          className="animate-fish-swim-reverse absolute top-[15%] left-0 opacity-28"
          style={{ animationDuration: '38s', animationDelay: '-22s' }}
        >
          <SilhouetteFishPair direction="left" sizeClass="h-5 w-14 sm:h-6 sm:w-16" />
        </div>

        <div
          className="animate-fish-swim absolute top-[54%] left-0 opacity-25"
          style={{ animationDuration: '42s', animationDelay: '-28s' }}
        >
          <SilhouetteFishPair direction="right" sizeClass="h-5 w-13 sm:h-6 sm:w-15" />
        </div>
      </div>

      {/* Ekosistem makhluk hidup: sirip, ekor, mata, & semburan air paus bergerak alami */}
      <div ref={lobbyLayerRef} className="absolute inset-0">
        {/* Paus biru ramah (kanan → kiri) — semburan air periodik, sirip & ekor bergerak */}
        <div
          data-exit-kind="left"
          data-exit-duration="52"
          data-reentry-delay="4.6s"
          className="animate-fish-swim-reverse absolute top-[3%] left-0"
          style={{ animationDuration: '52s', animationDelay: '-8s' }}
        >
          <WhaleSvg className="h-16 w-auto sm:h-20 xl:h-22" />
        </div>

        {/* Lumba-lumba ceria (kiri → kanan) — sirip & ekor mendayung */}
        <div
          data-exit-kind="right"
          data-exit-duration="38"
          data-reentry-delay="1.4s"
          className="animate-fish-swim absolute top-[17%] left-0"
          style={{ animationDuration: '38s', animationDelay: '-26s' }}
        >
          <DolphinSvg className="h-13 w-auto sm:h-16 xl:h-18" />
        </div>

        {/* Penyu laut hijau (kanan → kiri) — kaki depan & belakang mendayung bergantian */}
        <div
          data-exit-kind="left"
          data-exit-duration="44"
          data-reentry-delay="2.5s"
          className="animate-fish-swim-reverse absolute top-[27%] left-0"
          style={{ animationDuration: '44s', animationDelay: '-14s' }}
        >
          <TurtleSvg className="h-12 w-auto sm:h-15 xl:h-17" />
        </div>

        {/* Ikan Badut (kiri → kanan) — ekor & sirip samping mengepak */}
        <div
          data-exit-kind="right"
          data-exit-duration="27"
          data-reentry-delay="0.2s"
          className="animate-fish-swim absolute top-[36%] left-0"
          style={{ animationDuration: '27s', animationDelay: '-4s' }}
        >
          <ClownfishSvg className="h-9 w-auto sm:h-12 xl:h-13" />
        </div>

        {/* Ikan Blue Tang (kanan → kiri) */}
        <div
          data-exit-kind="left"
          data-exit-duration="30"
          data-reentry-delay="3.3s"
          className="animate-fish-swim-reverse absolute top-[44%] left-0"
          style={{ animationDuration: '30s', animationDelay: '-19s' }}
        >
          <BlueTangSvg className="h-9 w-auto sm:h-11 xl:h-12" />
        </div>

        {/* Ikan Angelfish Biru-Kuning (kiri → kanan) */}
        <div
          data-exit-kind="right"
          data-exit-duration="33"
          data-reentry-delay="4.1s"
          className="animate-fish-swim absolute top-[53%] left-0"
          style={{ animationDuration: '33s', animationDelay: '-11s' }}
        >
          <AngelfishSvg className="h-9 w-auto sm:h-12 xl:h-13" />
        </div>

        {/* Ikan Kuning (kanan → kiri) */}
        <div
          data-exit-kind="left"
          data-exit-duration="25"
          data-reentry-delay="0.9s"
          className="animate-fish-swim-reverse absolute top-[61%] left-0"
          style={{ animationDuration: '25s', animationDelay: '-3s' }}
        >
          <YellowfishSvg className="h-9 w-auto sm:h-11 xl:h-12" />
        </div>

        {/* Ikan Buntal lucu (kanan → kiri) */}
        <div
          data-exit-kind="left"
          data-exit-duration="36"
          data-reentry-delay="5.8s"
          className="animate-fish-swim-reverse absolute top-[69%] left-0"
          style={{ animationDuration: '36s', animationDelay: '-24s' }}
        >
          <PufferfishSvg className="h-10 w-auto sm:h-12 xl:h-13" />
        </div>

        {/* Ikan Pink lucu (kanan → kiri) */}
        <div
          data-exit-kind="left"
          data-exit-duration="28"
          data-reentry-delay="6.9s"
          className="animate-fish-swim-reverse absolute top-[77%] left-0"
          style={{ animationDuration: '28s', animationDelay: '-9s' }}
        >
          <PinkfishSvg className="h-8 w-auto sm:h-10 xl:h-11" />
        </div>

        {/* Ubur-ubur berenang naik sambil menggerakkan tentakel */}
        <div
          data-exit-kind="up"
          data-exit-duration="28"
          data-reentry-delay="1.1s"
          className="animate-jelly-rise absolute top-0 left-[13%]"
          style={{ animationDuration: '28s', animationDelay: '-9s' }}
        >
          <div className="animate-jelly-pulse">
            <JellyfishSvg className="h-15 w-auto sm:h-19 xl:h-21" />
          </div>
        </div>
        <div
          data-exit-kind="up"
          data-exit-duration="34"
          data-reentry-delay="3.8s"
          className="animate-jelly-rise absolute top-0 right-[14%]"
          style={{ animationDuration: '34s', animationDelay: '-23s' }}
        >
          <div className="animate-jelly-pulse" style={{ animationDelay: '-1s' }}>
            <JellyfishSvg className="h-11 w-auto sm:h-14 xl:h-16" />
          </div>
        </div>

        {/* Kuda laut oranye (kanan → kiri) — sirip punggung bergetar cepat */}
        <div
          data-exit-kind="left"
          data-exit-duration="40"
          data-reentry-delay="5.1s"
          className="animate-fish-swim-reverse absolute top-[82%] left-0"
          style={{ animationDuration: '40s', animationDelay: '-16s' }}
        >
          <SeahorseSvg className="h-13 w-auto sm:h-16 xl:h-18" />
        </div>

        {/* Kepiting merah — capit menjepit & kaki-kaki berjalan */}
        <div data-exit-kind="crab" className="animate-crab-scuttle absolute bottom-1.5 left-[18%]">
          <CrabSvg className="h-10 w-auto sm:h-12 xl:h-14" />
        </div>

        {/* Terumbu karang warna-warni muncul bertahap di sudut bawah */}
        <div
          data-exit-kind="fade"
          data-exit-delay="1400"
          data-reentry-delay-ms="600"
          data-base-opacity="0.85"
          className="animate-seaweed-sway absolute -bottom-1.5 left-[8.5%] opacity-85"
          style={{ animationDuration: '5.6s', animationDelay: '-2.2s' }}
        >
          <img
            src={coralPinkImg}
            alt=""
            draggable={false}
            className="h-16 w-auto select-none object-contain sm:h-20 xl:h-24"
          />
        </div>
        <div
          data-exit-kind="fade"
          data-exit-delay="2600"
          data-reentry-delay-ms="1400"
          data-base-opacity="0.85"
          className="animate-seaweed-sway absolute -bottom-1.5 right-[9.5%] opacity-85"
          style={{ animationDuration: '5.4s', animationDelay: '-1.5s' }}
        >
          <img
            src={coralBlueImg}
            alt=""
            draggable={false}
            className="h-16 w-auto select-none object-contain sm:h-21 xl:h-25"
          />
        </div>
      </div>

      {/* Rumput laut hidup: batunya diam di pasir, helai daunnya melambai mandiri */}
      <div className="absolute -bottom-1.5 left-[1%] opacity-95">
        <SeaweedSvg className="h-24 w-auto sm:h-30 xl:h-36" />
      </div>
      <div className="absolute -bottom-1.5 right-[1%] -scale-x-100 opacity-95">
        <SeaweedSvg className="h-24 w-auto sm:h-30 xl:h-36" />
      </div>

      {/* Gelembung air naik perlahan (lebih banyak saat di dalam game) */}
      {bubbles.map((b) => (
        <div
          key={b.id}
          className="animate-bubble-rise absolute -bottom-10 rounded-full border-2 border-white/75 bg-white/15 shadow-[inset_0_2px_6px_rgba(255,255,255,0.7)]"
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDuration: b.duration,
            animationDelay: b.delay,
          }}
        >
          <span className="absolute top-[18%] left-[22%] h-[28%] w-[28%] rounded-full bg-white/80" />
        </div>
      ))}
    </div>
  )
}
