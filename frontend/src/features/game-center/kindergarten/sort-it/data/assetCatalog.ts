/**
 * assetCatalog.ts — Katalog tunggal seluruh aset gambar .webp di Sort It!
 * Menggabungkan koleksi Buah (31), Benda & Hewan (25), Bentuk (34), dan Bayangan Berwarna (36)
 * agar guru bisa melihat, mencari, dan memilih aset apa saja hanya dengan 1 klik di Dashboard.
 */
import bagObjImg from '../assets/objects/bag.webp'
import ballObjImg from '../assets/objects/ball.webp'
import balloonObjImg from '../assets/objects/balloon.webp'
import bearObjImg from '../assets/objects/bear.webp'
import birdObjImg from '../assets/objects/bird.webp'
import butterflyObjImg from '../assets/objects/butterfly.webp'
import candyObjImg from '../assets/objects/candy.webp'
import carObjImg from '../assets/objects/car.webp'
import carrotObjImg from '../assets/objects/carrot.webp'
import cookieObjImg from '../assets/objects/cookie.webp'
import cupObjImg from '../assets/objects/cup.webp'
import eggplantObjImg from '../assets/objects/eggplant.webp'
import fishObjImg from '../assets/objects/fish.webp'
import flowerObjImg from '../assets/objects/flower.webp'
import frogObjImg from '../assets/objects/frog.webp'
import leafObjImg from '../assets/objects/leaf.webp'
import octopusObjImg from '../assets/objects/octopus.webp'
import pencilObjImg from '../assets/objects/pencil.webp'
import planeObjImg from '../assets/objects/plane.webp'
import shipObjImg from '../assets/objects/ship.webp'
import shoesObjImg from '../assets/objects/shoes.webp'
import starObjImg from '../assets/objects/star.webp'
import umbrellaObjImg from '../assets/objects/umbrella.webp'
import whaleObjImg from '../assets/objects/whale.webp'
import catShadowColorImg from '../assets/shadows/cat.webp'
import type { SortItAssetEntry } from '../types'
import { ADDITION_FRUITS } from './additionQuestions'
import { SHAPE_POOL } from './gameLevels'
import { SHADOW_PAIRS } from './shadowAssets'

const OBJECT_AND_ANIMAL_ENTRIES: SortItAssetEntry[] = [
  { id: 'obj-ball', label: 'Bola', category: 'object', imageSrc: ballObjImg, variant: 'ball', defaultColor: 'red', defaultShape: 'circle' },
  { id: 'obj-cup', label: 'Gelas', category: 'object', imageSrc: cupObjImg, variant: 'cup', defaultColor: 'yellow' },
  { id: 'obj-star', label: 'Bintang', category: 'object', imageSrc: starObjImg, variant: 'star', defaultColor: 'yellow', defaultShape: 'star' },
  { id: 'obj-bag', label: 'Tas', category: 'object', imageSrc: bagObjImg, variant: 'bag', defaultColor: 'blue' },
  { id: 'obj-umbrella', label: 'Payung', category: 'object', imageSrc: umbrellaObjImg, variant: 'umbrella', defaultColor: 'blue' },
  { id: 'obj-shoes', label: 'Sepatu', category: 'object', imageSrc: shoesObjImg, variant: 'shoes', defaultColor: 'green' },
  { id: 'obj-leaf', label: 'Daun', category: 'object', imageSrc: leafObjImg, variant: 'leaf', defaultColor: 'green' },
  { id: 'obj-carrot', label: 'Wortel', category: 'object', imageSrc: carrotObjImg, variant: 'carrot', defaultColor: 'orange' },
  { id: 'obj-eggplant', label: 'Terong', category: 'object', imageSrc: eggplantObjImg, variant: 'eggplant', defaultColor: 'purple' },
  { id: 'obj-pencil', label: 'Pensil', category: 'object', imageSrc: pencilObjImg, variant: 'pencil', defaultColor: 'yellow' },
  { id: 'obj-flower', label: 'Bunga', category: 'object', imageSrc: flowerObjImg, variant: 'flower', defaultColor: 'pink', defaultHabitat: 'land' },
  { id: 'obj-candy', label: 'Permen', category: 'object', imageSrc: candyObjImg, variant: 'candy', defaultColor: 'pink' },
  { id: 'obj-cookie', label: 'Kue Kering', category: 'object', imageSrc: cookieObjImg, variant: 'cookie', defaultColor: 'brown', defaultShape: 'circle' },
  { id: 'obj-whale', label: 'Paus', category: 'animal', imageSrc: whaleObjImg, variant: 'whale', defaultColor: 'blue', defaultHabitat: 'sea' },
  { id: 'obj-fish', label: 'Ikan', category: 'animal', imageSrc: fishObjImg, variant: 'fish', defaultColor: 'orange', defaultHabitat: 'sea' },
  { id: 'obj-octopus', label: 'Gurita', category: 'animal', imageSrc: octopusObjImg, variant: 'octopus', defaultColor: 'purple', defaultHabitat: 'sea' },
  { id: 'obj-ship', label: 'Kapal', category: 'object', imageSrc: shipObjImg, variant: 'ship', defaultColor: 'red', defaultHabitat: 'sea' },
  { id: 'obj-car', label: 'Mobil', category: 'object', imageSrc: carObjImg, variant: 'car', defaultColor: 'red', defaultHabitat: 'land' },
  { id: 'obj-cat', label: 'Kucing', category: 'animal', imageSrc: catShadowColorImg, variant: 'cat', defaultColor: 'orange', defaultHabitat: 'land', shadowKey: 'cat' },
  { id: 'obj-frog', label: 'Katak', category: 'animal', imageSrc: frogObjImg, variant: 'frog', defaultColor: 'green', defaultHabitat: 'land' },
  { id: 'obj-bear', label: 'Beruang', category: 'animal', imageSrc: bearObjImg, variant: 'bear', defaultColor: 'brown', defaultHabitat: 'land' },
  { id: 'obj-plane', label: 'Pesawat', category: 'object', imageSrc: planeObjImg, variant: 'plane', defaultColor: 'blue', defaultHabitat: 'sky' },
  { id: 'obj-bird', label: 'Burung', category: 'animal', imageSrc: birdObjImg, variant: 'bird', defaultColor: 'blue', defaultHabitat: 'sky' },
  { id: 'obj-butterfly', label: 'Kupu-kupu', category: 'animal', imageSrc: butterflyObjImg, variant: 'butterfly', defaultColor: 'orange', defaultHabitat: 'sky' },
  { id: 'obj-balloon', label: 'Balon Udara', category: 'object', imageSrc: balloonObjImg, variant: 'balloon', defaultColor: 'purple', defaultHabitat: 'sky' },
]

const FRUIT_ENTRIES: SortItAssetEntry[] = ADDITION_FRUITS.map((fruit, idx) => ({
  id: `fruit-${fruit.variant}-${fruit.color}-${idx}`,
  label: fruit.name,
  category: 'fruit',
  imageSrc: fruit.imageSrc,
  variant: fruit.variant,
  defaultColor: fruit.color,
}))

const SHAPE_ENTRIES: SortItAssetEntry[] = SHAPE_POOL.filter((item) => Boolean(item.imageSrc)).map(
  (item) => ({
    id: `shape-${item.id}`,
    label: item.name,
    category: 'shape',
    imageSrc: item.imageSrc ?? '',
    variant: item.variant,
    defaultColor: item.color,
    defaultShape: item.shape,
  })
)

const SHADOW_ENTRIES: SortItAssetEntry[] = SHADOW_PAIRS.filter((pair) => pair.key !== 'cat').map(
  (pair) => ({
    id: `shadow-${pair.key}`,
    label: pair.name,
    category: 'shadow',
    imageSrc: pair.colorSrc,
    variant: 'star',
    defaultColor: pair.color,
    shadowKey: pair.key,
  })
)

/** Seluruh aset visual Sort It! (Buah, Benda & Hewan, Bentuk, Bayangan Berwarna). */
export const SORT_IT_ASSET_CATALOG: SortItAssetEntry[] = [
  ...FRUIT_ENTRIES,
  ...OBJECT_AND_ANIMAL_ENTRIES,
  ...SHAPE_ENTRIES,
  ...SHADOW_ENTRIES,
]

export const SORT_IT_ASSET_MAP: Record<string, SortItAssetEntry> = Object.fromEntries(
  SORT_IT_ASSET_CATALOG.map((entry) => [entry.id, entry])
)

/** Mengembalikan URL gambar utama benda bila item pool memakai varian objek/buah bawaan. */
export function resolveCatalogImageForItem(
  variant: SortItAssetEntry['variant'],
  color: SortItAssetEntry['defaultColor'],
  explicitImageSrc?: string
): string | undefined {
  if (explicitImageSrc) return explicitImageSrc
  const exact = SORT_IT_ASSET_CATALOG.find(
    (entry) => entry.variant === variant && entry.defaultColor === color
  )
  if (exact) return exact.imageSrc
  return SORT_IT_ASSET_CATALOG.find((entry) => entry.variant === variant)?.imageSrc
}
