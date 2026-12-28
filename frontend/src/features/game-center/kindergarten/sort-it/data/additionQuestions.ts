/**
 * additionQuestions.ts — Generator soal penjumlahan untuk Babak 5 Tambah Buah.
 * Membuat pasangan buah + 4 gelembung pilihan angka jawaban tanpa mengulang soal/buah yang baru saja muncul.
 * Dipakai oleh useSortGame.ts dan AdditionScreen.tsx.
 */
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
import pomegranateImg from '../assets/fruits/pomegranate.webp'
import raspberryImg from '../assets/fruits/raspberry.webp'
import redCurrantImg from '../assets/fruits/red-currant.webp'
import strawberryImg from '../assets/fruits/strawberry.webp'
import watermelonSliceImg from '../assets/fruits/watermelon-slice.webp'
import watermelonImg from '../assets/fruits/watermelon.webp'
import type {
  AdditionQuestion,
  AdditionRangeOption,
  MathOperator,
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

/** Opsi rentang angka (1-5, 1-10, 5-10) yang tampil sebagai tombol/opsi di layar berhitung. */
export const ADDITION_RANGE_OPTIONS: AdditionRangeConfig[] = [
  { range: '1-5', label: 'Angka 1–5', shortLabel: '1–5', maxSum: 5 },
  { range: '1-10', label: 'Angka 1–10', shortLabel: '1–10', maxSum: 10 },
  { range: '5-10', label: 'Angka 5–10', shortLabel: '5–10', maxSum: 10 },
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

export interface AdditionFruitMeta {
  name: string
  variant: ObjectVariant
  color: SortColor
  imageSrc: string
}

/** Daftar 31 jenis buah beserta file gambar .webp yang muncul di kotak berhitung buah. */
export const ADDITION_FRUITS: AdditionFruitMeta[] = [
  { name: 'Apel', variant: 'apple', color: 'red', imageSrc: appleRedImg },
  { name: 'Apel Hijau', variant: 'apple', color: 'green', imageSrc: appleGreenImg },
  { name: 'Pisang', variant: 'banana', color: 'yellow', imageSrc: bananaImg },
  { name: 'Jeruk', variant: 'orange', color: 'orange', imageSrc: orangeImg },
  { name: 'Stroberi', variant: 'strawberry', color: 'red', imageSrc: strawberryImg },
  { name: 'Mangga', variant: 'mango', color: 'orange', imageSrc: mangoImg },
  { name: 'Ceri', variant: 'cherry', color: 'red', imageSrc: cherryImg },
  { name: 'Anggur', variant: 'grape', color: 'purple', imageSrc: grapePurpleImg },
  { name: 'Anggur Merah', variant: 'grape', color: 'red', imageSrc: grapeRedImg },
  { name: 'Nanas', variant: 'pineapple', color: 'yellow', imageSrc: pineappleImg },
  { name: 'Alpukat', variant: 'avocado', color: 'green', imageSrc: avocadoImg },
  { name: 'Semangka', variant: 'watermelon', color: 'green', imageSrc: watermelonImg },
  { name: 'Potongan Semangka', variant: 'watermelon-slice', color: 'red', imageSrc: watermelonSliceImg },
  { name: 'Pir', variant: 'pear', color: 'green', imageSrc: pearImg },
  { name: 'Bluberi', variant: 'blueberry', color: 'blue', imageSrc: blueberryImg },
  { name: 'Persik', variant: 'peach', color: 'orange', imageSrc: peachImg },
  { name: 'Buah Naga', variant: 'dragon-fruit', color: 'pink', imageSrc: dragonFruitImg },
  { name: 'Kelapa', variant: 'coconut', color: 'brown', imageSrc: coconutImg },
  { name: 'Durian', variant: 'durian', color: 'yellow', imageSrc: durianImg },
  { name: 'Lemon', variant: 'lemon', color: 'yellow', imageSrc: lemonImg },
  { name: 'Manggis', variant: 'mangosteen', color: 'purple', imageSrc: mangosteenImg },
  { name: 'Delima', variant: 'pomegranate', color: 'red', imageSrc: pomegranateImg },
  { name: 'Kiwi', variant: 'kiwi', color: 'green', imageSrc: kiwiImg },
  { name: 'Markisa', variant: 'passion-fruit', color: 'purple', imageSrc: passionFruitImg },
  { name: 'Jambu Biji', variant: 'guava', color: 'green', imageSrc: guavaImg },
  { name: 'Kesemek', variant: 'persimmon', color: 'orange', imageSrc: persimmonImg },
  { name: 'Pepaya', variant: 'papaya', color: 'orange', imageSrc: papayaImg },
  { name: 'Melon', variant: 'melon', color: 'yellow', imageSrc: melonImg },
  { name: 'Blackberry', variant: 'blackberry', color: 'purple', imageSrc: blackberryImg },
  { name: 'Raspberi', variant: 'raspberry', color: 'red', imageSrc: raspberryImg },
  { name: 'Beri Merah', variant: 'red-currant', color: 'red', imageSrc: redCurrantImg },
]

const PRAISE_WORDS = ['Hore', 'Hebat', 'Pintar', 'Asyik', 'Keren']

interface NumberPair {
  operator: MathOperator
  leftCount: number
  rightCount: number
  answer: number
}

function computeAnswer(operator: MathOperator, left: number, right: number): number {
  switch (operator) {
    case '-':
      return left - right
    case '×':
      return left * right
    case '÷':
      return right > 0 ? Math.round(left / right) : left
    default:
      return left + right
  }
}

export function getOperatorSpokenWord(operator: MathOperator): string {
  switch (operator) {
    case '-':
      return 'dikurang'
    case '×':
      return 'dikali'
    case '÷':
      return 'dibagi'
    default:
      return 'ditambah'
  }
}

/** Menghasilkan kombinasi pasangan angka yang aman & bulat untuk anak sesuai operator (+, -, ×, ÷) dan rentang (1-5 / 1-10 / 5-10). */
function getPairsForRange(range: AdditionRangeOption, operator: MathOperator): NumberPair[] {
  const minVal = range === '5-10' ? 5 : 1
  const maxVal = range === '1-5' ? 5 : 10
  const pairs: NumberPair[] = []

  if (operator === '+') {
    for (let left = 1; left < maxVal; left += 1) {
      for (let right = 1; right <= maxVal - left; right += 1) {
        const ans = left + right
        if (ans >= minVal && ans <= maxVal) {
          pairs.push({ operator, leftCount: left, rightCount: right, answer: ans })
        }
      }
    }
    return pairs
  }

  if (operator === '-') {
    for (let left = Math.max(2, minVal); left <= maxVal; left += 1) {
      for (let right = 1; right < left; right += 1) {
        const ans = left - right
        if (ans >= 1 && ans <= maxVal) {
          pairs.push({ operator, leftCount: left, rightCount: right, answer: ans })
        }
      }
    }
    return pairs
  }

  if (operator === '×') {
    const minFactor = range === '5-10' ? 2 : 1
    const maxFactor = range === '1-5' ? 5 : 10
    for (let left = minFactor; left <= maxFactor; left += 1) {
      for (let right = minFactor; right <= maxFactor; right += 1) {
        const ans = left * right
        if (ans >= 1 && ans <= 100) {
          if (range === '5-10' && ans < 5) continue
          pairs.push({ operator, leftCount: left, rightCount: right, answer: ans })
        }
      }
    }
    return pairs.length > 0 ? pairs : [{ operator, leftCount: 2, rightCount: 3, answer: 6 }]
  }

  // operator === '÷' (pembagian bulat hingga 100)
  const minDiv = range === '1-5' ? 1 : 2
  const maxDiv = range === '1-5' ? 5 : 10
  const maxQuotient = range === '1-5' ? 5 : 10
  for (let right = minDiv; right <= maxDiv; right += 1) {
    for (let quotient = 1; quotient <= maxQuotient; quotient += 1) {
      const left = right * quotient
      if (left <= 100 && left >= 2) {
        if (range === '5-10' && left < 5) continue
        pairs.push({ operator, leftCount: left, rightCount: right, answer: quotient })
      }
    }
  }
  return pairs.length > 0 ? pairs : [{ operator, leftCount: 6, rightCount: 2, answer: 3 }]
}

/** Menyusun 4 pilihan angka (1 jawaban benar + 3 angka pengecoh terdekat) dalam urutan acak. */
function buildAnswerChoices(
  answer: number,
  range: AdditionRangeOption,
  operator: MathOperator = '+'
): number[] {
  const maxNum = operator === '×' || operator === '÷' ? 100 : range === '1-5' ? 5 : 10
  const chosen = new Set<number>([answer])
  const offsets =
    answer > 10
      ? shuffleArray([-10, -5, -2, -1, 1, 2, 5, 10, -4, 4, -8, 8])
      : shuffleArray([-2, -1, 1, 2, -3, 3])
  for (const offset of offsets) {
    if (chosen.size >= 4) break
    const candidate = answer + offset
    if (candidate >= 1 && candidate <= maxNum) {
      chosen.add(candidate)
    }
  }
  const fallbackPool =
    maxNum <= 10
      ? Array.from({ length: maxNum }, (_, idx) => idx + 1)
      : [
          Math.max(1, answer - 1),
          Math.max(1, answer - 2),
          Math.min(100, answer + 1),
          Math.min(100, answer + 2),
          Math.min(100, answer + 5),
          Math.max(1, answer - 5),
        ]
  for (const num of shuffleArray(fallbackPool)) {
    if (chosen.size >= 4) break
    if (num >= 1 && num <= maxNum) chosen.add(num)
  }
  while (chosen.size < 4) {
    const rnd = 1 + Math.floor(Math.random() * maxNum)
    chosen.add(rnd)
  }
  return shuffleArray(Array.from(chosen))
}

/** Membuat tanda unik soal (misal "Apel:2+3") untuk mencegah soal sama muncul berurutan. */
export function getAdditionSignature(
  question: Pick<AdditionQuestion, 'fruitName' | 'leftCount' | 'rightCount'> & {
    operator?: MathOperator
  }
): string {
  return `${question.fruitName}:${question.leftCount}${question.operator ?? '+'}${question.rightCount}`
}

function resolveFruitEntry(
  pool: readonly AdditionFruitMeta[],
  fruitName?: string,
  fruitVariant?: ObjectVariant
): AdditionFruitMeta | undefined {
  if (fruitName) {
    const byName = pool.find((f) => f.name === fruitName)
    if (byName) return byName
  }
  if (fruitVariant) {
    return pool.find((f) => f.variant === fruitVariant)
  }
  return undefined
}

/** Membuat 1 soal Berhitung Buah baru; mendukung custom operator (+, -, ×, ÷), daftar buah pilihan guru, serta soal custom guru. */
export function createNextAdditionQuestion(
  range: AdditionRangeOption,
  recentSignatures: readonly string[] = [],
  lastFruitName?: string,
  customQuestions?: readonly TeacherAdditionQuestionTemplate[],
  options?: {
    operators?: readonly MathOperator[]
    allowedFruitNames?: readonly string[]
    questionIndex?: number
  }
): AdditionQuestion {
  const recentSet = new Set(recentSignatures)
  const fruitPool =
    options?.allowedFruitNames && options.allowedFruitNames.length > 0
      ? ADDITION_FRUITS.filter((f) => options.allowedFruitNames?.includes(f.name))
      : ADDITION_FRUITS
  const effectiveFruits = fruitPool.length > 0 ? fruitPool : ADDITION_FRUITS
  const activeOperators: readonly MathOperator[] =
    options?.operators && options.operators.length > 0 ? options.operators : ['+']
  const activeOpSet = new Set<MathOperator>(activeOperators)

  if (customQuestions && customQuestions.length > 0) {
    const validTemplates = customQuestions.filter((q) => {
      const op = q.operator ?? '+'
      if (!activeOpSet.has(op)) return false
      if (q.leftCount < 1 || q.rightCount < 1) return false
      if (op === '-' && q.leftCount <= q.rightCount) return false
      if (op === '÷' && (q.rightCount === 0 || q.leftCount % q.rightCount !== 0)) return false
      return true
    })
    const qIdx = options?.questionIndex
    let pickedTemplate: TeacherAdditionQuestionTemplate | undefined

    if (validTemplates.length > 0) {
      if (qIdx !== undefined) {
        const targetSlot = qIdx + 1
        // Prioritaskan soal yang ditempatkan guru tepat di nomor soal ini (misal Soal No. 5)
        const exactSlotMatch = validTemplates.find((q) => q.slotNumber === targetSlot)
        if (exactSlotMatch) {
          pickedTemplate = exactSlotMatch
        } else {
          // Soal tanpa nomor spesifik ("Acak") menempati urutan slot kosong paling awal
          const takenSlots = new Set(
            validTemplates
              .map((q) => q.slotNumber)
              .filter((s): s is number => typeof s === 'number' && s >= 1)
          )
          const unslotted = validTemplates.filter((q) => !q.slotNumber)
          if (!takenSlots.has(targetSlot) && unslotted.length > 0) {
            let openRank = 0
            for (let slot = 1; slot < targetSlot; slot += 1) {
              if (!takenSlots.has(slot)) openRank += 1
            }
            if (openRank < unslotted.length) {
              pickedTemplate = unslotted[openRank]
            }
          }
        }
      } else {
        pickedTemplate = shuffleArray(validTemplates)[0]
      }
    }

    if (pickedTemplate) {
      let pickedFruit =
        resolveFruitEntry(effectiveFruits, pickedTemplate.fruitName, pickedTemplate.fruitVariant) ??
        resolveFruitEntry(ADDITION_FRUITS, pickedTemplate.fruitName, pickedTemplate.fruitVariant) ??
        shuffleArray(effectiveFruits)[0]

      if (qIdx === undefined) {
        const candidateTemplates = shuffleArray(validTemplates)
        for (const tpl of candidateTemplates) {
          const op = tpl.operator ?? '+'
          const fruitMeta =
            tpl.fruitName || tpl.fruitVariant
              ? resolveFruitEntry(effectiveFruits, tpl.fruitName, tpl.fruitVariant) ??
                resolveFruitEntry(ADDITION_FRUITS, tpl.fruitName, tpl.fruitVariant) ??
                effectiveFruits[0]
              : shuffleArray(
                  lastFruitName
                    ? effectiveFruits.filter((f) => f.name !== lastFruitName)
                    : effectiveFruits
                )[0] ?? effectiveFruits[0]
          const sig = `${fruitMeta.name}:${tpl.leftCount}${op}${tpl.rightCount}`
          if (!recentSet.has(sig)) {
            pickedTemplate = tpl
            pickedFruit = fruitMeta
            break
          }
        }
      }

      const op = pickedTemplate.operator ?? '+'
      const answer = computeAnswer(op, pickedTemplate.leftCount, pickedTemplate.rightCount)
      const effectiveRange: AdditionRangeOption =
        answer <= 5 && range === '1-5' ? '1-5' : range === '5-10' ? '5-10' : '1-10'
      const customChoices =
        pickedTemplate.choices && pickedTemplate.choices.length >= 2
          ? shuffleArray(Array.from(new Set([answer, ...pickedTemplate.choices])).slice(0, 4))
          : buildAnswerChoices(answer, effectiveRange, op)
      const praise = PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)]
      const opWord = getOperatorSpokenWord(op)

      return {
        id: `add-custom-${pickedTemplate.id}-${Math.random().toString(36).slice(2, 7)}`,
        operator: op,
        leftCount: pickedTemplate.leftCount,
        rightCount: pickedTemplate.rightCount,
        answer,
        choices: customChoices,
        fruitName: pickedFruit.name,
        fruitVariant: pickedFruit.variant,
        fruitColor: pickedFruit.color,
        fruitImageSrc: pickedFruit.imageSrc,
        displaySentence: `${pickedTemplate.leftCount} ${pickedFruit.name} ${op} ${pickedTemplate.rightCount} ${pickedFruit.name} = ${answer}!`,
        spokenQuestion: `Ayo hitung ${pickedFruit.name}! Berapa ${pickedTemplate.leftCount} ${opWord} ${pickedTemplate.rightCount}?`,
        spokenCorrect: `${praise}! ${pickedTemplate.leftCount} ${opWord} ${pickedTemplate.rightCount} sama dengan ${answer}!`,
        praiseLabel: `${praise}!`,
        hint: `Hitung ${pickedFruit.name}-nya! ${pickedTemplate.leftCount} ${opWord} ${pickedTemplate.rightCount} sama dengan ${answer}!`,
        answered: false,
      }
    }
  }

  const allPairs = activeOperators.flatMap((op) => getPairsForRange(range, op))
  const lastSignature = recentSignatures[recentSignatures.length - 1]
  const lastPairToken = lastSignature ? lastSignature.split(':')[1] : undefined

  const candidateFruits = shuffleArray(
    lastFruitName && effectiveFruits.length > 1
      ? effectiveFruits.filter((f) => f.name !== lastFruitName)
      : effectiveFruits
  )
  const filteredPairs = allPairs.filter(
    (p) => `${p.leftCount}${p.operator}${p.rightCount}` !== lastPairToken
  )
  const candidatePairs = shuffleArray(filteredPairs.length > 0 ? filteredPairs : allPairs)

  let pickedFruit = candidateFruits[0] ?? effectiveFruits[0]
  let pickedPair = candidatePairs[0] ?? allPairs[0]

  outer: for (const pair of candidatePairs) {
    for (const fruit of candidateFruits) {
      const sig = `${fruit.name}:${pair.leftCount}${pair.operator}${pair.rightCount}`
      if (!recentSet.has(sig)) {
        pickedPair = pair
        pickedFruit = fruit
        break outer
      }
    }
  }

  const praise = PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)]
  const { operator, leftCount, rightCount, answer } = pickedPair
  const opWord = getOperatorSpokenWord(operator)

  return {
    id: `add-${range}-${leftCount}-${rightCount}-${pickedFruit.variant}-${Math.random().toString(36).slice(2, 7)}`,
    operator,
    leftCount,
    rightCount,
    answer,
    choices: buildAnswerChoices(answer, range, operator),
    fruitName: pickedFruit.name,
    fruitVariant: pickedFruit.variant,
    fruitColor: pickedFruit.color,
    fruitImageSrc: pickedFruit.imageSrc,
    displaySentence: `${leftCount} ${pickedFruit.name} ${operator} ${rightCount} ${pickedFruit.name} = ${answer}!`,
    spokenQuestion: `Ayo hitung ${pickedFruit.name}! Berapa ${leftCount} ${opWord} ${rightCount}?`,
    spokenCorrect: `${praise}! ${leftCount} ${opWord} ${rightCount} sama dengan ${answer}!`,
    praiseLabel: `${praise}!`,
    hint: `Hitung semua ${pickedFruit.name}! ${leftCount} ${opWord} ${rightCount} sama dengan ${answer}!`,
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
