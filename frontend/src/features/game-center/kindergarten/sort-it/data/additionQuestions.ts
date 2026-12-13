/**
 * additionQuestions.ts — Generator soal penjumlahan untuk Babak 5 Tambah Buah.
 * Membuat pasangan buah + 4 gelembung pilihan angka jawaban tanpa mengulang soal/buah yang baru saja muncul.
 * Dipakai oleh useSortGame.ts dan AdditionScreen.tsx.
 */
import appleGreenImg from '../assets/fruits/apple-green.webp'
import appleRedImg from '../assets/fruits/apple-red.webp'
import avocadoImg from '../assets/fruits/avocado.webp'
import bananaImg from '../assets/fruits/banana.webp'
import cherryImg from '../assets/fruits/cherry.webp'
import grapePurpleImg from '../assets/fruits/grape-purple.webp'
import mangoImg from '../assets/fruits/mango.webp'
import orangeImg from '../assets/fruits/orange.webp'
import pineappleImg from '../assets/fruits/pineapple.webp'
import strawberryImg from '../assets/fruits/strawberry.webp'
import type {
  AdditionQuestion,
  AdditionRangeOption,
  ObjectVariant,
  SortColor,
  TeacherAdditionModeConfig,
  TeacherAdditionQuestionTemplate,
} from '../types'
import { shuffleArray } from './gameLevels'

export interface AdditionRangeConfig {
  range: AdditionRangeOption
  label: string
  shortLabel: string
  maxSum: number
}

/** Opsi rentang angka (1-5 atau 1-10) yang tampil sebagai tombol pill di AdditionScreen.tsx. */
export const ADDITION_RANGE_OPTIONS: AdditionRangeConfig[] = [
  { range: '1-5', label: 'Angka 1–5', shortLabel: '1–5', maxSum: 5 },
  { range: '1-10', label: 'Angka 1–10', shortLabel: '1–10', maxSum: 10 },
]

/**
 * Konfigurasi default pilihan mode Tambah Buah (1-5 & 1-10) sebelum masuk ke daftar murid / permainan.
 * Nantinya Dashboard guru dapat mengisi customQuestions, title, subtitle, maupun questionLimit per mode.
 */
export const DEFAULT_ADDITION_MODE_CONFIGS: TeacherAdditionModeConfig[] = [
  {
    range: '1-5',
    title: 'Tambah 1–5',
    subtitle: 'Penjumlahan Dasar • Angka 1 sampai 5',
    questionLimit: 6,
  },
  {
    range: '1-10',
    title: 'Tambah 1–10',
    subtitle: 'Penjumlahan Lengkap • Angka 1 sampai 10',
    questionLimit: 6,
  },
]

interface AdditionFruitMeta {
  name: string
  variant: ObjectVariant
  color: SortColor
  imageSrc: string
}

/** Daftar 10 jenis buah beserta file gambar .webp yang muncul di kotak penjumlahan. */
const ADDITION_FRUITS: AdditionFruitMeta[] = [
  { name: 'Apel', variant: 'apple', color: 'red', imageSrc: appleRedImg },
  { name: 'Apel Hijau', variant: 'apple', color: 'green', imageSrc: appleGreenImg },
  { name: 'Pisang', variant: 'banana', color: 'yellow', imageSrc: bananaImg },
  { name: 'Jeruk', variant: 'orange', color: 'orange', imageSrc: orangeImg },
  { name: 'Stroberi', variant: 'strawberry', color: 'red', imageSrc: strawberryImg },
  { name: 'Mangga', variant: 'mango', color: 'orange', imageSrc: mangoImg },
  { name: 'Ceri', variant: 'cherry', color: 'red', imageSrc: cherryImg },
  { name: 'Anggur', variant: 'grape', color: 'purple', imageSrc: grapePurpleImg },
  { name: 'Nanas', variant: 'pineapple', color: 'yellow', imageSrc: pineappleImg },
  { name: 'Alpukat', variant: 'avocado', color: 'green', imageSrc: avocadoImg },
]

const PRAISE_WORDS = ['Hore', 'Hebat', 'Pintar', 'Asyik', 'Keren']

interface NumberPair {
  leftCount: number
  rightCount: number
  answer: number
}

/** Menghasilkan semua kombinasi penjumlahan a + b yang hasilnya tidak melebihi batas rentang (5 atau 10). */
function getPairsForRange(range: AdditionRangeOption): NumberPair[] {
  const maxSum = range === '1-5' ? 5 : 10
  const pairs: NumberPair[] = []
  for (let leftCount = 1; leftCount < maxSum; leftCount += 1) {
    for (let rightCount = 1; rightCount <= maxSum - leftCount; rightCount += 1) {
      pairs.push({
        leftCount,
        rightCount,
        answer: leftCount + rightCount,
      })
    }
  }
  return pairs
}

/** Menyusun 4 pilihan angka (1 jawaban benar + 3 angka pengecoh terdekat) dalam urutan acak. */
function buildAnswerChoices(answer: number, range: AdditionRangeOption): number[] {
  const maxNum = range === '1-5' ? 5 : 10
  const chosen = new Set<number>([answer])
  const nearbyOffsets = shuffleArray([-2, -1, 1, 2, -3, 3])
  for (const offset of nearbyOffsets) {
    if (chosen.size >= 4) break
    const candidate = answer + offset
    if (candidate >= 1 && candidate <= maxNum) {
      chosen.add(candidate)
    }
  }
  const allNumbers = Array.from({ length: maxNum }, (_, idx) => idx + 1)
  for (const num of shuffleArray(allNumbers)) {
    if (chosen.size >= 4) break
    chosen.add(num)
  }
  return shuffleArray(Array.from(chosen))
}

/** Membuat tanda unik soal (misal "Apel:2+3") untuk mencegah soal sama muncul berurutan. */
export function getAdditionSignature(question: Pick<AdditionQuestion, 'fruitName' | 'leftCount' | 'rightCount'>): string {
  return `${question.fruitName}:${question.leftCount}+${question.rightCount}`
}

/** Membuat 1 soal Tambah Buah baru; jika guru sudah mengisi customQuestions maka memprioritaskan bank soal guru tersebut. */
export function createNextAdditionQuestion(
  range: AdditionRangeOption,
  recentSignatures: readonly string[] = [],
  lastFruitName?: string,
  customQuestions?: readonly TeacherAdditionQuestionTemplate[]
): AdditionQuestion {
  const recentSet = new Set(recentSignatures)

  if (customQuestions && customQuestions.length > 0) {
    const validTemplates = customQuestions.filter(
      (q) => q.leftCount >= 1 && q.rightCount >= 1
    )
    if (validTemplates.length > 0) {
      const candidateTemplates = shuffleArray(validTemplates)
      let pickedTemplate = candidateTemplates[0]
      let pickedFruit =
        ADDITION_FRUITS.find((f) => f.variant === pickedTemplate.fruitVariant) ??
        shuffleArray(ADDITION_FRUITS)[0]

      for (const tpl of candidateTemplates) {
        const fruitMeta = tpl.fruitVariant
          ? ADDITION_FRUITS.find((f) => f.variant === tpl.fruitVariant) ?? ADDITION_FRUITS[0]
          : shuffleArray(
              lastFruitName
                ? ADDITION_FRUITS.filter((f) => f.name !== lastFruitName)
                : ADDITION_FRUITS
            )[0] ?? ADDITION_FRUITS[0]
        const sig = `${fruitMeta.name}:${tpl.leftCount}+${tpl.rightCount}`
        if (!recentSet.has(sig)) {
          pickedTemplate = tpl
          pickedFruit = fruitMeta
          break
        }
      }

      const answer = pickedTemplate.leftCount + pickedTemplate.rightCount
      const effectiveRange: AdditionRangeOption = answer <= 5 && range === '1-5' ? '1-5' : '1-10'
      const customChoices =
        pickedTemplate.choices && pickedTemplate.choices.length >= 2
          ? shuffleArray(
              Array.from(new Set([answer, ...pickedTemplate.choices])).slice(0, 4)
            )
          : buildAnswerChoices(answer, effectiveRange)
      const praise = PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)]

      return {
        id: `add-custom-${pickedTemplate.id}-${Math.random().toString(36).slice(2, 7)}`,
        leftCount: pickedTemplate.leftCount,
        rightCount: pickedTemplate.rightCount,
        answer,
        choices: customChoices,
        fruitName: pickedFruit.name,
        fruitVariant: pickedFruit.variant,
        fruitColor: pickedFruit.color,
        fruitImageSrc: pickedFruit.imageSrc,
        displaySentence: `${pickedTemplate.leftCount} ${pickedFruit.name} + ${pickedTemplate.rightCount} ${pickedFruit.name} = ${answer}!`,
        spokenQuestion: `Ayo hitung ${pickedFruit.name}! Berapa ${pickedTemplate.leftCount} ditambah ${pickedTemplate.rightCount}?`,
        spokenCorrect: `${praise}! ${pickedTemplate.leftCount} ditambah ${pickedTemplate.rightCount} sama dengan ${answer}!`,
        praiseLabel: `${praise}!`,
        hint: `Hitung semua ${pickedFruit.name}! ${pickedTemplate.leftCount} ditambah ${pickedTemplate.rightCount} sama dengan ${answer}!`,
        answered: false,
      }
    }
  }

  const allPairs = getPairsForRange(range)
  const lastSignature = recentSignatures[recentSignatures.length - 1]
  const lastPairToken = lastSignature ? lastSignature.split(':')[1] : undefined

  // Acak pasangan angka dan buah secara merata tanpa mengulang soal/buah yang baru saja keluar
  const candidateFruits = shuffleArray(
    lastFruitName
      ? ADDITION_FRUITS.filter((f) => f.name !== lastFruitName)
      : ADDITION_FRUITS
  )
  const candidatePairs = shuffleArray(
    allPairs.filter((p) => `${p.leftCount}+${p.rightCount}` !== lastPairToken)
  )

  let pickedFruit = candidateFruits[0] ?? ADDITION_FRUITS[0]
  let pickedPair = candidatePairs[0] ?? allPairs[0]

  outer: for (const pair of candidatePairs) {
    for (const fruit of candidateFruits) {
      const sig = `${fruit.name}:${pair.leftCount}+${pair.rightCount}`
      if (!recentSet.has(sig)) {
        pickedPair = pair
        pickedFruit = fruit
        break outer
      }
    }
  }

  const praise = PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)]
  const { leftCount, rightCount, answer } = pickedPair

  return {
    id: `add-${range}-${leftCount}-${rightCount}-${pickedFruit.variant}-${Math.random().toString(36).slice(2, 7)}`,
    leftCount,
    rightCount,
    answer,
    choices: buildAnswerChoices(answer, range),
    fruitName: pickedFruit.name,
    fruitVariant: pickedFruit.variant,
    fruitColor: pickedFruit.color,
    fruitImageSrc: pickedFruit.imageSrc,
    displaySentence: `${leftCount} ${pickedFruit.name} + ${rightCount} ${pickedFruit.name} = ${answer}!`,
    spokenQuestion: `Ayo hitung ${pickedFruit.name}! Berapa ${leftCount} ditambah ${rightCount}?`,
    spokenCorrect: `${praise}! ${leftCount} ditambah ${rightCount} sama dengan ${answer}!`,
    praiseLabel: `${praise}!`,
    hint: `Hitung semua ${pickedFruit.name}! ${leftCount} ditambah ${rightCount} sama dengan ${answer}!`,
    answered: false,
  }
}

/** Daftar teks suara yang di-preload ke Web Audio sebelum soal Tambah Buah tampil agar audio langsung bunyi. */
export function getAdditionQuestionVoiceTexts(question: AdditionQuestion): string[] {
  return [
    question.spokenQuestion,
    question.spokenCorrect,
    `Kata kunci: ${question.hint}`,
    `Ups, coba hitung ${question.fruitName}-nya lagi pelan-pelan ya!`,
  ]
}
