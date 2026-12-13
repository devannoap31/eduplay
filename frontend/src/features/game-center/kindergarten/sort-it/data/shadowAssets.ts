/**
 * shadowAssets.ts — Pasangan gambar berwarna & siluet bayangannya untuk babak Tebak Bayangan (Babak 3).
 * Dipakai oleh createShadowRound() di gameLevels.ts untuk menyusun soal & slot bayangan yang cocok.
 */
import backpackImg from '../assets/shadows/backpack.webp'
import backpackShadowImg from '../assets/shadows/backpack-shadow.webp'
import bananaImg from '../assets/shadows/banana.webp'
import bananaShadowImg from '../assets/shadows/banana-shadow.webp'
import bunnyImg from '../assets/shadows/bunny.webp'
import bunnyShadowImg from '../assets/shadows/bunny-shadow.webp'
import burgerImg from '../assets/shadows/burger.webp'
import burgerShadowImg from '../assets/shadows/burger-shadow.webp'
import busImg from '../assets/shadows/bus.webp'
import busShadowImg from '../assets/shadows/bus-shadow.webp'
import capImg from '../assets/shadows/cap.webp'
import capShadowImg from '../assets/shadows/cap-shadow.webp'
import carImg from '../assets/shadows/car.webp'
import carShadowImg from '../assets/shadows/car-shadow.webp'
import catImg from '../assets/shadows/cat.webp'
import catShadowImg from '../assets/shadows/cat-shadow.webp'
import chickImg from '../assets/shadows/chick.webp'
import chickShadowImg from '../assets/shadows/chick-shadow.webp'
import cloudImg from '../assets/shadows/cloud.webp'
import cloudShadowImg from '../assets/shadows/cloud-shadow.webp'
import cowImg from '../assets/shadows/cow.webp'
import cowShadowImg from '../assets/shadows/cow-shadow.webp'
import crownImg from '../assets/shadows/crown.webp'
import crownShadowImg from '../assets/shadows/crown-shadow.webp'
import dogImg from '../assets/shadows/dog.webp'
import dogShadowImg from '../assets/shadows/dog-shadow.webp'
import frogImg from '../assets/shadows/frog.webp'
import frogShadowImg from '../assets/shadows/frog-shadow.webp'
import giftImg from '../assets/shadows/gift.webp'
import giftShadowImg from '../assets/shadows/gift-shadow.webp'
import glassesImg from '../assets/shadows/glasses.webp'
import glassesShadowImg from '../assets/shadows/glasses-shadow.webp'
import grapeImg from '../assets/shadows/grape.webp'
import grapeShadowImg from '../assets/shadows/grape-shadow.webp'
import icecreamImg from '../assets/shadows/icecream.webp'
import icecreamShadowImg from '../assets/shadows/icecream-shadow.webp'
import kiteImg from '../assets/shadows/kite.webp'
import kiteShadowImg from '../assets/shadows/kite-shadow.webp'
import mirrorImg from '../assets/shadows/mirror.webp'
import mirrorShadowImg from '../assets/shadows/mirror-shadow.webp'
import moonImg from '../assets/shadows/moon.webp'
import moonShadowImg from '../assets/shadows/moon-shadow.webp'
import motorcycleImg from '../assets/shadows/motorcycle.webp'
import motorcycleShadowImg from '../assets/shadows/motorcycle-shadow.webp'
import partyhatImg from '../assets/shadows/partyhat.webp'
import partyhatShadowImg from '../assets/shadows/partyhat-shadow.webp'
import pianoImg from '../assets/shadows/piano.webp'
import pianoShadowImg from '../assets/shadows/piano-shadow.webp'
import planeImg from '../assets/shadows/plane.webp'
import planeShadowImg from '../assets/shadows/plane-shadow.webp'
import rainbowImg from '../assets/shadows/rainbow.webp'
import rainbowShadowImg from '../assets/shadows/rainbow-shadow.webp'
import rocketImg from '../assets/shadows/rocket.webp'
import rocketShadowImg from '../assets/shadows/rocket-shadow.webp'
import shirtImg from '../assets/shadows/shirt.webp'
import shirtShadowImg from '../assets/shadows/shirt-shadow.webp'
import sockImg from '../assets/shadows/sock.webp'
import sockShadowImg from '../assets/shadows/sock-shadow.webp'
import sunImg from '../assets/shadows/sun.webp'
import sunShadowImg from '../assets/shadows/sun-shadow.webp'
import tentImg from '../assets/shadows/tent.webp'
import tentShadowImg from '../assets/shadows/tent-shadow.webp'
import treeImg from '../assets/shadows/tree.webp'
import treeShadowImg from '../assets/shadows/tree-shadow.webp'
import trophyImg from '../assets/shadows/trophy.webp'
import trophyShadowImg from '../assets/shadows/trophy-shadow.webp'
import umbrellaImg from '../assets/shadows/umbrella.webp'
import umbrellaShadowImg from '../assets/shadows/umbrella-shadow.webp'
import wandImg from '../assets/shadows/wand.webp'
import wandShadowImg from '../assets/shadows/wand-shadow.webp'
import watermelonImg from '../assets/shadows/watermelon.webp'
import watermelonShadowImg from '../assets/shadows/watermelon-shadow.webp'
import type { SortColor } from '../types'

export interface ShadowPairItem {
  key: string
  name: string
  color: SortColor
  colorSrc: string
  shadowSrc: string
  hint: string
}

/** Daftar lengkap 36 pasang gambar berwarna + bayangan beserta kalimat kata kunci bantuannya. */
export const SHADOW_PAIRS: ShadowPairItem[] = [
  { key: 'cat', name: 'Kucing', color: 'orange', colorSrc: catImg, shadowSrc: catShadowImg, hint: 'Cari bayangan bertelinga lancip dan berekor panjang seperti kucing!' },
  { key: 'dog', name: 'Anjing', color: 'brown', colorSrc: dogImg, shadowSrc: dogShadowImg, hint: 'Cari bayangan bertelinga turun seperti anjing!' },
  { key: 'cow', name: 'Sapi', color: 'brown', colorSrc: cowImg, shadowSrc: cowShadowImg, hint: 'Cari bayangan bertanduk kecil seperti sapi!' },
  { key: 'chick', name: 'Anak Ayam', color: 'yellow', colorSrc: chickImg, shadowSrc: chickShadowImg, hint: 'Cari bayangan mungil berparuh kecil seperti anak ayam!' },
  { key: 'frog', name: 'Katak', color: 'green', colorSrc: frogImg, shadowSrc: frogShadowImg, hint: 'Cari bayangan berwajah lebar seperti katak!' },
  { key: 'bunny', name: 'Kelinci', color: 'pink', colorSrc: bunnyImg, shadowSrc: bunnyShadowImg, hint: 'Cari bayangan bertelinga dua panjang ke atas seperti kelinci!' },
  { key: 'banana', name: 'Pisang', color: 'yellow', colorSrc: bananaImg, shadowSrc: bananaShadowImg, hint: 'Cari bayangan melengkung panjang seperti pisang!' },
  { key: 'grape', name: 'Anggur', color: 'purple', colorSrc: grapeImg, shadowSrc: grapeShadowImg, hint: 'Cari bayangan bergerombol bulat kecil seperti anggur!' },
  { key: 'watermelon', name: 'Semangka', color: 'red', colorSrc: watermelonImg, shadowSrc: watermelonShadowImg, hint: 'Cari bayangan berbentuk irisan setengah lingkaran seperti semangka!' },
  { key: 'car', name: 'Mobil', color: 'red', colorSrc: carImg, shadowSrc: carShadowImg, hint: 'Cari bayangan beroda dua di samping seperti mobil!' },
  { key: 'bus', name: 'Bus Sekolah', color: 'yellow', colorSrc: busImg, shadowSrc: busShadowImg, hint: 'Cari bayangan kotak panjang seperti bus sekolah!' },
  { key: 'motorcycle', name: 'Sepeda Motor', color: 'blue', colorSrc: motorcycleImg, shadowSrc: motorcycleShadowImg, hint: 'Cari bayangan kendaraan beroda dua seperti motor!' },
  { key: 'plane', name: 'Pesawat', color: 'blue', colorSrc: planeImg, shadowSrc: planeShadowImg, hint: 'Cari bayangan bersayap lebar seperti pesawat!' },
  { key: 'rocket', name: 'Roket', color: 'red', colorSrc: rocketImg, shadowSrc: rocketShadowImg, hint: 'Cari bayangan runcing meluncur seperti roket!' },
  { key: 'umbrella', name: 'Payung', color: 'pink', colorSrc: umbrellaImg, shadowSrc: umbrellaShadowImg, hint: 'Cari bayangan melengkung bertangkai seperti payung!' },
  { key: 'cap', name: 'Topi', color: 'blue', colorSrc: capImg, shadowSrc: capShadowImg, hint: 'Cari bayangan topi bertudung depan!' },
  { key: 'glasses', name: 'Kacamata', color: 'yellow', colorSrc: glassesImg, shadowSrc: glassesShadowImg, hint: 'Cari bayangan dua lensa berbingkai seperti kacamata!' },
  { key: 'shirt', name: 'Baju', color: 'blue', colorSrc: shirtImg, shadowSrc: shirtShadowImg, hint: 'Cari bayangan baju berlengan pendek!' },
  { key: 'sock', name: 'Kaos Kaki', color: 'blue', colorSrc: sockImg, shadowSrc: sockShadowImg, hint: 'Cari bayangan kaos kaki yang biasa dipakai sebelum sepatu!' },
  { key: 'backpack', name: 'Tas Sekolah', color: 'pink', colorSrc: backpackImg, shadowSrc: backpackShadowImg, hint: 'Cari bayangan tas ransel yang dibawa ke sekolah!' },
  { key: 'tree', name: 'Pohon', color: 'green', colorSrc: treeImg, shadowSrc: treeShadowImg, hint: 'Cari bayangan rindang berbatang seperti pohon!' },
  { key: 'sun', name: 'Matahari', color: 'yellow', colorSrc: sunImg, shadowSrc: sunShadowImg, hint: 'Cari bayangan bersinar tajam keliling seperti matahari!' },
  { key: 'cloud', name: 'Awan', color: 'blue', colorSrc: cloudImg, shadowSrc: cloudShadowImg, hint: 'Cari bayangan empuk bergelombang seperti awan!' },
  { key: 'moon', name: 'Bulan Sabit', color: 'yellow', colorSrc: moonImg, shadowSrc: moonShadowImg, hint: 'Cari bayangan melengkung sabit seperti bulan!' },
  { key: 'icecream', name: 'Es Krim', color: 'pink', colorSrc: icecreamImg, shadowSrc: icecreamShadowImg, hint: 'Cari bayangan kerucut lancip di bawah seperti es krim!' },
  { key: 'burger', name: 'Burger', color: 'orange', colorSrc: burgerImg, shadowSrc: burgerShadowImg, hint: 'Cari bayangan roti berlapis bulat seperti burger!' },
  { key: 'trophy', name: 'Piala', color: 'yellow', colorSrc: trophyImg, shadowSrc: trophyShadowImg, hint: 'Cari bayangan piala juara dengan dua pegangan di samping!' },
  { key: 'crown', name: 'Mahkota', color: 'yellow', colorSrc: crownImg, shadowSrc: crownShadowImg, hint: 'Cari bayangan mahkota tiga puncak seperti di kepala raja!' },
  { key: 'rainbow', name: 'Pelangi', color: 'pink', colorSrc: rainbowImg, shadowSrc: rainbowShadowImg, hint: 'Cari bayangan melengkung dengan dua awan di ujungnya!' },
  { key: 'kite', name: 'Layangan', color: 'red', colorSrc: kiteImg, shadowSrc: kiteShadowImg, hint: 'Cari bayangan belah ketupat dengan tali ekor melambai!' },
  { key: 'tent', name: 'Tenda', color: 'orange', colorSrc: tentImg, shadowSrc: tentShadowImg, hint: 'Cari bayangan tenda kemah berbentuk segitiga!' },
  { key: 'gift', name: 'Kado', color: 'blue', colorSrc: giftImg, shadowSrc: giftShadowImg, hint: 'Cari bayangan kotak hadiah dengan pita di atasnya!' },
  { key: 'partyhat', name: 'Topi Pesta', color: 'blue', colorSrc: partyhatImg, shadowSrc: partyhatShadowImg, hint: 'Cari bayangan topi kerucut ulang tahun berbulu di atasnya!' },
  { key: 'wand', name: 'Tongkat Bintang', color: 'yellow', colorSrc: wandImg, shadowSrc: wandShadowImg, hint: 'Cari bayangan tongkat panjang dengan bintang di ujungnya!' },
  { key: 'mirror', name: 'Cermin', color: 'brown', colorSrc: mirrorImg, shadowSrc: mirrorShadowImg, hint: 'Cari bayangan cermin lonjong berdiri di atas meja!' },
  { key: 'piano', name: 'Piano', color: 'purple', colorSrc: pianoImg, shadowSrc: pianoShadowImg, hint: 'Cari bayangan papan tuts musik berbentuk persegi panjang!' },
]

/** Peta akses cepat berdasarkan key (dipakai ikon babak & contoh tutorial di TutorialScreen.tsx). */
export const SHADOW_PAIR_MAP: Record<string, ShadowPairItem> = Object.fromEntries(
  SHADOW_PAIRS.map((pair) => [pair.key, pair])
)
