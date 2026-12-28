/**
 * shapeAssets.ts — Peta gambar benda untuk babak Tebak Bentuk (Babak 2).
 * Mengimpor 34 gambar .webp dari assets/shapes/ agar Vite membundelnya sebagai URL,
 * lalu dipakai di gameLevels.ts (SHAPE_POOL & ikon babak) dan TutorialScreen.tsx.
 */
import appleImg from '../assets/shapes/apple.webp'
import badgeImg from '../assets/shapes/badge.webp'
import beachballImg from '../assets/shapes/beachball.webp'
import blockImg from '../assets/shapes/block.webp'
import bookImg from '../assets/shapes/book.webp'
import boxImg from '../assets/shapes/box.webp'
import buttonImg from '../assets/shapes/button.webp'
import chessboardImg from '../assets/shapes/chessboard.webp'
import chipImg from '../assets/shapes/chip.webp'
import clockImg from '../assets/shapes/clock.webp'
import coinImg from '../assets/shapes/coin.webp'
import diceImg from '../assets/shapes/dice.webp'
import donutImg from '../assets/shapes/donut.webp'
import giftImg from '../assets/shapes/gift.webp'
import medalImg from '../assets/shapes/medal.webp'
import milkImg from '../assets/shapes/milk.webp'
import noteImg from '../assets/shapes/note.webp'
import orangeImg from '../assets/shapes/orange.webp'
import partyhatImg from '../assets/shapes/partyhat.webp'
import pizzaImg from '../assets/shapes/pizza.webp'
import rulerImg from '../assets/shapes/ruler.webp'
import signImg from '../assets/shapes/sign.webp'
import soccerballImg from '../assets/shapes/soccerball.webp'
import starImg from '../assets/shapes/star.webp'
import starballoonImg from '../assets/shapes/starballoon.webp'
import starcookieImg from '../assets/shapes/starcookie.webp'
import starfishImg from '../assets/shapes/starfish.webp'
import starpillowImg from '../assets/shapes/starpillow.webp'
import tentImg from '../assets/shapes/tent.webp'
import tvImg from '../assets/shapes/tv.webp'
import waffleImg from '../assets/shapes/waffle.webp'
import wandImg from '../assets/shapes/wand.webp'
import watermelonImg from '../assets/shapes/watermelon.webp'
import windowImg from '../assets/shapes/window.webp'

/** Objek lookup kunci bentuk -> URL gambar (ngaruh ke imageSrc benda di Tebak Bentuk). */
export const SHAPE_ASSET_MAP = {
  soccerball: soccerballImg,
  donut: donutImg,
  clock: clockImg,
  coin: coinImg,
  button: buttonImg,
  beachball: beachballImg,
  apple: appleImg,
  orange: orangeImg,
  pizza: pizzaImg,
  watermelon: watermelonImg,
  sign: signImg,
  tent: tentImg,
  partyhat: partyhatImg,
  ruler: rulerImg,
  chip: chipImg,
  gift: giftImg,
  window: windowImg,
  waffle: waffleImg,
  book: bookImg,
  chessboard: chessboardImg,
  note: noteImg,
  dice: diceImg,
  block: blockImg,
  box: boxImg,
  milk: milkImg,
  tv: tvImg,
  starfish: starfishImg,
  starcookie: starcookieImg,
  star: starImg,
  wand: wandImg,
  medal: medalImg,
  starballoon: starballoonImg,
  badge: badgeImg,
  starpillow: starpillowImg,
} as const
