/**
 * useSortGame.ts — Otak utama (state machine & aturan permainan) Sort It!
 * Mengatur perpindahan layar, pengacakan soal, validasi jawaban benar/salah,
 * streak, kata kunci bantuan, teks & suara maskot Bimo, dan statistik sesi.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  DEFAULT_ADDITION_MODE_CONFIGS,
  createNextAdditionQuestion,
  getAdditionQuestionVoiceTexts,
  getAdditionSignature,
} from '../data/additionQuestions'
import {
  DEFAULT_COLOR_MODE_CONFIGS,
  GAME_LEVELS,
  createShadowRound,
  generateBalancedRandomizedItems,
  getColorLevelByCount,
} from '../data/gameLevels'
import type { ShadowPairItem } from '../data/shadowAssets'
import { getVoiceClipUrls } from '../data/voiceManifest'
import { gameAudio } from '../services/audio'
import type {
  AdditionQuestion,
  AdditionRangeOption,
  BasketConfig,
  ColorCountOption,
  GameLevel,
  GameObjectItem,
  GameState,
  MascotMood,
  MathOperator,
  MultiplayerPlayerSummary,
  SessionSummary,
  TeacherAdditionModeConfig,
  TeacherColorModeConfig,
} from '../types'

export interface SortAnimationContext {
  objectId: string
  basketKey: string
  isCorrect: boolean
}

const PRAISE_SHORT = ['Yey!', 'Hebat!', 'Pintar!', 'Keren!']
const STUDENT_SELECT_MESSAGE = 'Hai teman-teman! Sentuh namamu dulu yuk sebelum bermain!'
const WELCOME_MASCOT_MESSAGE = 'Hai teman-teman! Yuk main dan rapikan benda bareng Bimo!'

function resolveLevelIndex(levelRef: number | string): number {
  if (typeof levelRef === 'number') {
    return levelRef >= 0 && levelRef < GAME_LEVELS.length ? levelRef : -1
  }
  return GAME_LEVELS.findIndex((level) => level.id === levelRef)
}

/** Menyusun kalimat tanya maskot sesuai mode babak ketika anak memilih sebuah benda. */
function getQuestionSuffixForMode(mode: GameLevel['mode']): string {
  switch (mode) {
    case 'shape':
      return 'cocok dengan bayangan bentuk apa ya?'
    case 'shadow':
      return 'bayangannya yang mana ya?'
    case 'habitat':
      return 'tempatnya di mana ya?'
    default:
      return 'warnanya apa ya?'
  }
}

/** Kalimat pembuka resmi Bimo (semua tersedia sebagai klip MP3 di voiceManifest.ts). */
export function getIntroSpeechForMode(mode: GameLevel['mode']): string {
  switch (mode) {
    case 'shape':
      return 'Yuk tempelkan gambar ke bayangan bentuk yang cocok!'
    case 'shadow':
      return 'Yuk geser gambar ke bayangan yang cocok!'
    case 'habitat':
      return 'Yuk masukkan benda ke laut, darat, atau udara!'
    case 'addition':
      return 'Yuk hitung buahnya dan pilih atau geser angka yang tepat!'
    default:
      return 'Yuk masukkan benda ke keranjang warnanya!'
  }
}

export function useSortGame(options?: {
  onRoundCompleted?: () => void
  colorModes?: readonly TeacherColorModeConfig[]
  additionModes?: readonly TeacherAdditionModeConfig[]
  shapeLevel?: GameLevel
  habitatLevel?: GameLevel
  shadowPairs?: readonly ShadowPairItem[]
  shadowDrawCount?: number
}) {
  const {
    onRoundCompleted,
    colorModes: customColorModes,
    additionModes: customAdditionModes,
    shapeLevel: customShapeLevel,
    habitatLevel: customHabitatLevel,
    shadowPairs: customShadowPairs,
    shadowDrawCount: customShadowDrawCount,
  } = options ?? {}

  // Daftar kategori mode Tebak Warna & Tambah Buah (siap disesuaikan dengan bank soal guru dari Dashboard nanti)
  const resolvedColorModes = useMemo(
    () =>
      customColorModes && customColorModes.length > 0
        ? customColorModes
        : DEFAULT_COLOR_MODE_CONFIGS,
    [customColorModes]
  )
  const resolvedAdditionModes = useMemo(
    () =>
      customAdditionModes && customAdditionModes.length > 0
        ? customAdditionModes
        : DEFAULT_ADDITION_MODE_CONFIGS,
    [customAdditionModes]
  )

  // State utama alur layar, pilihan babak, daftar benda/soal, skor, dan status UI
  const [gameState, setGameState] = useState<GameState>('welcome')
  const [currentLevelId, setCurrentLevelId] = useState<string>(GAME_LEVELS[0].id)
  const [colorCount, setColorCount] = useState<ColorCountOption>(4)
  const [additionRange, setAdditionRange] = useState<AdditionRangeOption>('1-5')
  const [selectedMathOperator, setSelectedMathOperator] = useState<MathOperator | null>(null)
  const [shadowBaskets, setShadowBaskets] = useState<BasketConfig[]>(() => GAME_LEVELS[2].baskets)
  const [objects, setObjects] = useState<GameObjectItem[]>([])
  const [activeAdditionQuestion, setActiveAdditionQuestion] = useState<AdditionQuestion | null>(null)
  const [additionIndex, setAdditionIndex] = useState(0)
  const [hintAdditionNumber, setHintAdditionNumber] = useState<number | null>(null)
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [attemptCount, setAttemptCount] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [currentStreak, setCurrentStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [hintBasketKey, setHintBasketKey] = useState<string | null>(null)
  const [keywordHint, setKeywordHint] = useState<string | null>(null)
  const [lastPraiseText, setLastPraiseText] = useState('Yey!')
  const [correctBannerText, setCorrectBannerText] = useState('')
  const [mascotMessage, setMascotMessage] = useState(WELCOME_MASCOT_MESSAGE)
  const [mascotMood, setMascotMood] = useState<MascotMood>('wave')
  const [lastCorrectBasket, setLastCorrectBasket] = useState<string | null>(null)
  const [lastRetryObjectId, setLastRetryObjectId] = useState<string | null>(null)
  const [lastRetryBasket, setLastRetryBasket] = useState<string | null>(null)

  const activeAnimationRef = useRef<SortAnimationContext | null>(null)
  const consecutiveWrongRef = useRef(0)
  const sessionTokenRef = useRef(0)
  const recentAdditionRef = useRef<string[]>([])
  const lastAdditionFruitRef = useRef<string | undefined>(undefined)
  const roundStartMsRef = useRef<number>(0)
  const mascotVoiceRef = useRef<string>(WELCOME_MASCOT_MESSAGE)
  const [roundToken, setRoundToken] = useState(0)
  const onRoundCompletedRef = useRef(onRoundCompleted)
  useEffect(() => {
    onRoundCompletedRef.current = onRoundCompleted
  }, [onRoundCompleted])

  const speakMascotClip = useCallback((voiceClipText: string) => {
    mascotVoiceRef.current = voiceClipText
    gameAudio.speak(voiceClipText)
  }, [])

  const currentLevelIndex = useMemo(() => {
    const idx = GAME_LEVELS.findIndex((level) => level.id === currentLevelId)
    return idx >= 0 ? idx : 0
  }, [currentLevelId])

  const activeColorModeConfig = useMemo(
    () =>
      resolvedColorModes.find((mode) => mode.colorCount === colorCount) ??
      resolvedColorModes[0],
    [resolvedColorModes, colorCount]
  )

  const currentLevel = useMemo<GameLevel>(() => {
    const base = GAME_LEVELS[currentLevelIndex] ?? GAME_LEVELS[0]
    if (base.id === 'color-basic') {
      return getColorLevelByCount(colorCount, activeColorModeConfig)
    }
    if (base.id === 'shape-sort' && customShapeLevel) {
      return customShapeLevel
    }
    if (base.id === 'habitat-sort' && customHabitatLevel) {
      return customHabitatLevel
    }
    if (base.id === 'shadow-sort') {
      return {
        ...base,
        drawCount: customShadowDrawCount ?? base.drawCount,
        baskets: shadowBaskets,
      }
    }
    return base
  }, [
    activeColorModeConfig,
    colorCount,
    currentLevelIndex,
    customHabitatLevel,
    customShadowDrawCount,
    customShapeLevel,
    shadowBaskets,
  ])

  const hasNextLevel = currentLevelIndex < GAME_LEVELS.length - 1
  const nextLevel = hasNextLevel ? GAME_LEVELS[currentLevelIndex + 1] : null

  const remainingObjects = useMemo(
    () => objects.filter((item) => !item.sorted),
    [objects]
  )

  const selectedObject = useMemo(
    () => objects.find((item) => item.id === selectedObjectId && !item.sorted) ?? null,
    [objects, selectedObjectId]
  )

  const isAdditionMode = currentLevel.mode === 'addition'

  const activeAdditionModeConfig = useMemo(
    () =>
      resolvedAdditionModes.find((mode) => mode.range === additionRange) ??
      resolvedAdditionModes[0],
    [resolvedAdditionModes, additionRange]
  )

  const effectiveAdditionOperators = useMemo<readonly MathOperator[]>(
    () =>
      selectedMathOperator
        ? [selectedMathOperator]
        : activeAdditionModeConfig?.operators && activeAdditionModeConfig.operators.length > 0
          ? activeAdditionModeConfig.operators
          : ['+'],
    [selectedMathOperator, activeAdditionModeConfig]
  )

  const additionQuestionLimit = useMemo(() => {
    const opSet = new Set(effectiveAdditionOperators)
    const matchingCustomCount =
      activeAdditionModeConfig?.customQuestions?.filter((q) => opSet.has(q.operator ?? '+'))
        .length ?? 0
    const baseLimit = activeAdditionModeConfig?.questionLimit ?? currentLevel.drawCount
    return Math.max(baseLimit, matchingCustomCount)
  }, [activeAdditionModeConfig, currentLevel.drawCount, effectiveAdditionOperators])

  const totalRoundItems = isAdditionMode ? additionQuestionLimit : objects.length

  // Mengunci interaksi sementara saat game dijeda atau sedang memutar animasi cek/selebrasi/retry
  const isLocked =
    isPaused ||
    gameState === 'checking' ||
    gameState === 'correct' ||
    gameState === 'retry'

  // Mengelompokkan benda yang sudah masuk ke masing-masing keranjang (ngaruh ke isi visual di SortingBasket & ShapeShadowSlot)
  const sortedByBasket = useMemo<Record<string, GameObjectItem[]>>(() => {
    const grouped: Record<string, GameObjectItem[]> = {}
    for (const basket of currentLevel.baskets) {
      grouped[basket.targetKey] = []
    }
    for (const item of objects) {
      if (item.sorted) {
        if (!grouped[item.targetKey]) {
          grouped[item.targetKey] = []
        }
        grouped[item.targetKey].push(item)
      }
    }
    return grouped
  }, [currentLevel.baskets, objects])

  const sessionSummary = useMemo<SessionSummary>(
    () => ({
      activityName: `Sort It! — ${currentLevel.title}`,
      levelTitle: currentLevel.title,
      levelIndex: currentLevelIndex,
      totalLevels: GAME_LEVELS.length,
      totalObjects: totalRoundItems,
      correctCount,
      attemptCount,
      bestStreak,
      status: gameState === 'completed' ? 'completed' : 'in_progress',
    }),
    [
      currentLevel.title,
      currentLevelIndex,
      totalRoundItems,
      correctCount,
      attemptCount,
      bestStreak,
      gameState,
    ]
  )

  // Mengganti babak aktif dari WelcomeScreen sekaligus membunyikan suara judul babaknya
  const selectLevel = useCallback((levelRef: number | string) => {
    const index = resolveLevelIndex(levelRef)
    if (index < 0) return
    const targetLevel = GAME_LEVELS[index]
    setCurrentLevelId(targetLevel.id)
    gameAudio.playPop()
    gameAudio.speak(targetLevel.title)
  }, [])

  // Mengganti jumlah warna (4 atau 6) di babak Tebak Warna; jika sedang main, ronde langsung di-reset dengan pilihan warna baru
  const selectColorCount = useCallback(
    (count: ColorCountOption) => {
      setColorCount(count)
      gameAudio.unlock()
      gameAudio.playPop()

      const targetConfig =
        resolvedColorModes.find((mode) => mode.colorCount === count) ??
        resolvedColorModes[0]

      if (
        currentLevelId === 'color-basic' &&
        (gameState === 'playing' ||
          gameState === 'checking' ||
          gameState === 'correct' ||
          gameState === 'retry')
      ) {
        const nextColorLevel = getColorLevelByCount(count, targetConfig)
        const nextItems = generateBalancedRandomizedItems(nextColorLevel)
        sessionTokenRef.current += 1
        setObjects(nextItems)
        gameAudio.preloadVoiceTexts([
          `Asyik! Sekarang main ${count} warna ya!`,
          `Hore, hebat! Kamu berhasil menyelesaikan ${nextColorLevel.title}!`,
          ...nextItems.flatMap((item) => [item.name, item.correctSentence]),
        ])
        setSelectedObjectId(null)
        activeAnimationRef.current = null
        setLastCorrectBasket(null)
        setLastRetryObjectId(null)
        setLastRetryBasket(null)
        setHintBasketKey(null)
        setKeywordHint(null)
        setCorrectBannerText('')
        consecutiveWrongRef.current = 0
        setAttemptCount(0)
        setCorrectCount(0)
        setCurrentStreak(0)
        setBestStreak(0)
        setIsPaused(false)
        setMascotMood('point')
        const msg = `Asyik! Sekarang main ${count} warna ya!`
        setMascotMessage(msg)
        setGameState('playing')
        gameAudio.speak(msg)
        return
      }

      gameAudio.speak(`${count} warna!`)
    },
    [currentLevelId, gameState, resolvedColorModes]
  )

  // Mengganti rentang angka (1-5 atau 1-10) di babak Tambah Buah; jika sedang main, langsung membuat soal baru sesuai rentang & soal guru
  const selectAdditionRange = useCallback(
    (range: AdditionRangeOption) => {
      setAdditionRange(range)
      gameAudio.unlock()
      gameAudio.playPop()

      const targetConfig =
        resolvedAdditionModes.find((mode) => mode.range === range) ??
        resolvedAdditionModes[0]

      if (
        currentLevel.mode === 'addition' &&
        (gameState === 'playing' ||
          gameState === 'checking' ||
          gameState === 'correct' ||
          gameState === 'retry')
      ) {
        sessionTokenRef.current += 1
        recentAdditionRef.current = []
        lastAdditionFruitRef.current = undefined
        const nextQuestion = createNextAdditionQuestion(
          range,
          [],
          undefined,
          targetConfig?.customQuestions,
          {
            operators: selectedMathOperator ? [selectedMathOperator] : targetConfig?.operators,
            allowedFruitNames: targetConfig?.allowedFruitNames,
            questionIndex: 0,
          }
        )
        recentAdditionRef.current = [getAdditionSignature(nextQuestion)]
        lastAdditionFruitRef.current = nextQuestion.fruitName
        setActiveAdditionQuestion(nextQuestion)
        setAdditionIndex(0)
        gameAudio.preloadVoiceTexts([
          `Sekarang hitung buah ${range === '1-5' ? '1 sampai 5' : range === '5-10' ? '5 sampai 10' : '1 sampai 10'} ya!`,
          ...getAdditionQuestionVoiceTexts(nextQuestion),
        ])
        setHintAdditionNumber(null)
        setKeywordHint(null)
        setCorrectBannerText('')
        consecutiveWrongRef.current = 0
        setAttemptCount(0)
        setCorrectCount(0)
        setCurrentStreak(0)
        setBestStreak(0)
        setIsPaused(false)
        setMascotMood('point')
        setMascotMessage(nextQuestion.spokenQuestion)
        setGameState('playing')
        gameAudio.speak(nextQuestion.spokenQuestion)
        return
      }

      speakMascotClip(range === '1-5' ? '1 sampai 5!' : '1 sampai 10!')
    },
    [currentLevel.mode, gameState, resolvedAdditionModes, selectedMathOperator, speakMascotClip]
  )

  const selectMathOperator = useCallback((operator: MathOperator | null) => {
    setSelectedMathOperator(operator)
    if (operator) {
      gameAudio.unlock()
      gameAudio.playPop()
    }
  }, [])

  // Masuk dari halaman Welcome ke layar Tutorial sesuai mode babak yang dipilih
  const startFromWelcome = useCallback(() => {
    gameAudio.unlock()
    gameAudio.playPop()
    setIsPaused(false)
    setMascotMood('point')
    const msg =
      currentLevel.mode === 'addition'
        ? 'Hitung jumlah buahnya, lalu pilih atau geser angka jawabannya ya!'
        : currentLevel.mode === 'shape' || currentLevel.mode === 'shadow'
          ? 'Sentuh gambarnya, lalu tempelkan ke bayangan yang pas ya!'
          : 'Sentuh bendanya, lalu masukkan ke keranjang yang pas ya!'
    setMascotMessage(msg)
    setGameState('tutorial')
    gameAudio.speak(msg)
  }, [currentLevel.mode])

  const goToLearning = useCallback(() => {
    gameAudio.unlock()
    gameAudio.playPop()
    setIsPaused(false)
    setMascotMood('happy')
    setMascotMessage('Yuk sentuh warna yang diminta Bimo!')
    setGameState('learning')
  }, [])

  // Memulai permainan aktif: menyiapkan soal acak sesuai mode, preload klip MP3 suara, lalu reset skor & mulai gameState 'playing'
  const startGame = useCallback(
    (levelRef?: number | string, gameOptions?: { shadowCount?: number; silent?: boolean }) => {
      sessionTokenRef.current += 1
      roundStartMsRef.current = Date.now()
      setRoundToken((t) => t + 1)
      if (!gameOptions?.silent) {
        gameAudio.unlock()
        gameAudio.playPop()
      } else {
        gameAudio.stopSpeech()
      }

      let targetLevel = currentLevel
      if (levelRef !== undefined) {
        const index = resolveLevelIndex(levelRef)
        if (index >= 0) {
          const base = GAME_LEVELS[index]
          targetLevel =
            base.id === 'color-basic'
              ? getColorLevelByCount(colorCount, activeColorModeConfig)
              : base.id === 'shape-sort' && customShapeLevel
                ? customShapeLevel
                : base.id === 'habitat-sort' && customHabitatLevel
                  ? customHabitatLevel
                  : base
          setCurrentLevelId(base.id)
        }
      }

      let roundItems: GameObjectItem[] = []
      if (targetLevel.mode === 'addition') {
        recentAdditionRef.current = []
        lastAdditionFruitRef.current = undefined
        const firstQuestion = createNextAdditionQuestion(
          additionRange,
          [],
          undefined,
          activeAdditionModeConfig?.customQuestions,
          {
            operators: effectiveAdditionOperators,
            allowedFruitNames: activeAdditionModeConfig?.allowedFruitNames,
            questionIndex: 0,
          }
        )
        recentAdditionRef.current = [getAdditionSignature(firstQuestion)]
        lastAdditionFruitRef.current = firstQuestion.fruitName
        setActiveAdditionQuestion(firstQuestion)
        setAdditionIndex(0)
        setObjects([])
        gameAudio.preloadVoiceTexts([
          'Hore, hebat! Kamu sudah menjawab soal Tambah Buah!',
          'Asyik! Yuk hitung soal berikutnya!',
          ...getAdditionQuestionVoiceTexts(firstQuestion),
        ])
        setSelectedObjectId(null)
        activeAnimationRef.current = null
        setLastCorrectBasket(null)
        setLastRetryObjectId(null)
        setLastRetryBasket(null)
        setHintBasketKey(null)
        setHintAdditionNumber(null)
        setKeywordHint(null)
        setCorrectBannerText('')
        consecutiveWrongRef.current = 0
        setAttemptCount(0)
        setCorrectCount(0)
        setCurrentStreak(0)
        setBestStreak(0)
        setIsPaused(false)
        setMascotMood('point')
        const questionMsg = firstQuestion.spokenQuestion
        setMascotMessage(questionMsg)
        setGameState('playing')
        if (!gameOptions?.silent) {
          gameAudio.speak(questionMsg)
        }
        return
      } else if (targetLevel.mode === 'shadow') {
        const round = createShadowRound(
          gameOptions?.shadowCount ?? customShadowDrawCount,
          customShadowPairs ? [...customShadowPairs] : undefined
        )
        setShadowBaskets(round.baskets)
        roundItems = round.items
        setActiveAdditionQuestion(null)
      } else {
        roundItems = generateBalancedRandomizedItems(targetLevel)
        setActiveAdditionQuestion(null)
      }
      setObjects(roundItems)
      const intro = getIntroSpeechForMode(targetLevel.mode)
      gameAudio.preloadVoiceTexts([
        intro,
        `Hore, hebat! Kamu berhasil menyelesaikan ${targetLevel.title}!`,
        ...roundItems.flatMap((item) => [item.name, item.correctSentence]),
      ])
      setSelectedObjectId(null)
      activeAnimationRef.current = null
      setLastCorrectBasket(null)
      setLastRetryObjectId(null)
      setLastRetryBasket(null)
      setHintBasketKey(null)
      setHintAdditionNumber(null)
      setKeywordHint(null)
      setCorrectBannerText('')
      consecutiveWrongRef.current = 0
      setAttemptCount(0)
      setCorrectCount(0)
      setCurrentStreak(0)
      setBestStreak(0)
      setIsPaused(false)
      setMascotMood('point')

      setMascotMessage(intro)
      setGameState('playing')
      if (!gameOptions?.silent) {
        gameAudio.speak(intro)
      }
    },
    [
      additionRange,
      activeAdditionModeConfig,
      activeColorModeConfig,
      colorCount,
      currentLevel,
      customHabitatLevel,
      customShadowDrawCount,
      customShadowPairs,
      customShapeLevel,
      effectiveAdditionOperators,
    ]
  )

  const goToNextLevel = useCallback(() => {
    if (!hasNextLevel) {
      startGame(0)
      return
    }
    startGame(currentLevelIndex + 1)
  }, [hasNextLevel, currentLevelIndex, startGame])

  // Dipanggil saat anak mengetuk sebuah benda (GameObject.tsx): menandai benda aktif & membunyikan namanya
  const selectObject = useCallback(
    (objectId: string) => {
      if (gameState !== 'playing' || isLocked) return
      const target = objects.find((item) => item.id === objectId && !item.sorted)
      if (!target) return

      if (selectedObjectId === objectId) {
        setSelectedObjectId(null)
        consecutiveWrongRef.current = 0
        setHintBasketKey(null)
        setKeywordHint(null)
        setMascotMood('point')
        setMascotMessage('Yuk pilih benda yang kamu suka!')
        gameAudio.playPop()
        return
      }

      setSelectedObjectId(objectId)
      consecutiveWrongRef.current = 0
      setHintBasketKey(null)
      setHintAdditionNumber(null)
      setKeywordHint(null)
      setMascotMood('point')
      const msg = `Ini ${target.name}! ${target.name} ${getQuestionSuffixForMode(currentLevel.mode)}`
      setMascotMessage(msg)
      gameAudio.playSelect()
      // Ucapkan nama benda secara singkat agar respons suara instan & tidak menumpuk saat anak menggeser cepat
      gameAudio.speak(target.name)
    },
    [gameState, isLocked, objects, selectedObjectId, currentLevel.mode]
  )

  // Mengecek apakah benda yang dipilih/digeser cocok dengan targetKey keranjang (ngaruh ke animasi terbang/goyang & suara benar/salah)
  const submitSort = useCallback(
    (basketKey: string, explicitObjectId?: string): SortAnimationContext | null => {
      if (gameState !== 'playing' || isLocked) return null

      const basket = currentLevel.baskets.find((b) => b.targetKey === basketKey)
      const objId = explicitObjectId ?? selectedObjectId

      if (!objId) {
        setMascotMood('point')
        const msg =
          currentLevel.mode === 'shadow'
            ? 'Ini gambar bayangan! Sentuh gambar berwarna dulu ya!'
            : currentLevel.mode === 'shape'
              ? `Ini bayangan ${basket?.label ?? ''}! Sentuh gambarnya dulu ya!`
              : `Ini keranjang ${basket?.label ?? ''}! Sentuh bendanya dulu ya!`
        setMascotMessage(msg)
        gameAudio.playBasketTap()
        gameAudio.speak(msg)
        return null
      }

      const targetObject = objects.find((item) => item.id === objId && !item.sorted)
      if (!targetObject) return null

      setSelectedObjectId(objId)
      setAttemptCount((c) => c + 1)
      setGameState('checking')

      const isCorrect = targetObject.targetKey === basketKey
      const context: SortAnimationContext = {
        objectId: targetObject.id,
        basketKey,
        isCorrect,
      }
      activeAnimationRef.current = context

      if (isCorrect) {
        const nextStreak = currentStreak + 1
        setGameState('correct')
        setCurrentStreak(nextStreak)
        setBestStreak((prev) => Math.max(prev, nextStreak))
        consecutiveWrongRef.current = 0
        setHintBasketKey(null)
        setKeywordHint(null)
        setLastCorrectBasket(basketKey)

        const shortPraise = PRAISE_SHORT[(correctCount + nextStreak) % PRAISE_SHORT.length]
        setLastPraiseText(nextStreak >= 3 ? `${shortPraise} (${nextStreak}x!)` : shortPraise)
        setCorrectBannerText(targetObject.correctSentence)

        setMascotMood('happy')
        setMascotMessage(targetObject.correctSentence)

        gameAudio.playCorrect(nextStreak)
        gameAudio.speak(targetObject.correctSentence)
      } else {
        const nextWrongCount = consecutiveWrongRef.current + 1
        consecutiveWrongRef.current = nextWrongCount
        setGameState('retry')
        setCurrentStreak(0)
        setLastRetryObjectId(targetObject.id)
        setLastRetryBasket(basketKey)
        setCorrectBannerText('')

        let msg: string
        if (nextWrongCount >= 3) {
          setKeywordHint(targetObject.hint)
          setHintBasketKey(targetObject.targetKey)
          msg = `Kata kunci: ${targetObject.hint}`
          setMascotMessage(msg)
          setMascotMood('encourage')
          gameAudio.playHint()
          gameAudio.speak(msg)
        } else {
          msg =
            currentLevel.mode === 'shadow'
              ? `Ups, bayangannya belum cocok! Coba lihat ${targetObject.name} lagi ya.`
              : `Ups, bukan di ${basket?.label ?? ''}! Coba lihat ${targetObject.name} lagi ya.`
          setMascotMessage(msg)
          setMascotMood('encourage')
          gameAudio.playRetry()
          gameAudio.speak('Ups, coba lagi ya!')
        }
      }

      return context
    },
    [
      gameState,
      isLocked,
      currentLevel.baskets,
      currentLevel.mode,
      selectedObjectId,
      objects,
      currentStreak,
      correctCount,
    ]
  )

  // Dipanggil setelah animasi benda masuk keranjang (atau goyang salah) selesai: menandai benda sorted, lanjut main atau selesai babak
  const completeSortAnimation = useCallback(() => {
    const ctx = activeAnimationRef.current
    if (!ctx) {
      if (gameState !== 'completed') {
        setGameState('playing')
      }
      return
    }

    if (ctx.isCorrect) {
      const updatedObjects = objects.map((obj) =>
        obj.id === ctx.objectId ? { ...obj, sorted: true } : obj
      )
      const newlySorted = objects.some((obj) => obj.id === ctx.objectId && !obj.sorted)

      setObjects(updatedObjects)
      if (newlySorted) {
        setCorrectCount((c) => c + 1)
      }
      setSelectedObjectId(null)
      activeAnimationRef.current = null
      setLastCorrectBasket(null)

      const hasRemaining = updatedObjects.some((obj) => !obj.sorted)
      if (!hasRemaining) {
        const lvlTitle = currentLevel.title
        setGameState((prev) => (prev === 'welcome' ? prev : 'completed'))
        setMascotMood('dance')
        const doneMsg = `Hore, hebat! Kamu berhasil menyelesaikan ${lvlTitle}!`
        setMascotMessage(doneMsg)
        gameAudio.playCelebrate()
        gameAudio.speak(doneMsg)
        onRoundCompletedRef.current?.()
      } else {
        setGameState('playing')
        setMascotMood('point')
        setMascotMessage(
          currentLevel.mode === 'shape' || currentLevel.mode === 'shadow'
            ? 'Asyik! Yuk tempelkan gambar berikutnya!'
            : 'Asyik! Yuk pilih benda berikutnya!'
        )
      }
    } else {
      activeAnimationRef.current = null
      setLastRetryObjectId(null)
      setLastRetryBasket(null)
      setGameState('playing')
      setMascotMood('encourage')
    }
  }, [gameState, objects, currentLevel.title, currentLevel.mode])

  const togglePause = useCallback(() => {
    gameAudio.playPop()
    setIsPaused((prev) => {
      const next = !prev
      if (next) {
        gameAudio.stopSpeech()
      }
      return next
    })
  }, [])

  const repeatInstruction = useCallback(() => {
    gameAudio.unlock()
    gameAudio.playPop()
    if (gameState === 'ready' && mascotMessage.trim()) {
      gameAudio.speak(mascotMessage)
      return
    }
    if (mascotMessage.trim() && getVoiceClipUrls(mascotMessage)) {
      gameAudio.speak(mascotMessage)
      return
    }
    if (mascotVoiceRef.current) {
      gameAudio.speak(mascotVoiceRef.current)
      return
    }
    if (gameState === 'playing') {
      gameAudio.speak(getIntroSpeechForMode(currentLevel.mode))
    }
  }, [mascotMessage, gameState, currentLevel.mode])

  const resetGame = useCallback(() => {
    startGame(currentLevelIndex)
  }, [startGame, currentLevelIndex])

  const backToWelcome = useCallback(() => {
    sessionTokenRef.current += 1
    gameAudio.playPop()
    gameAudio.stopSpeech()
    setIsPaused(false)
    setSelectedObjectId(null)
    activeAnimationRef.current = null
    setLastCorrectBasket(null)
    setLastRetryObjectId(null)
    setLastRetryBasket(null)
    setHintBasketKey(null)
    setHintAdditionNumber(null)
    setKeywordHint(null)
    setCorrectBannerText('')
    setMascotMood('wave')
    mascotVoiceRef.current = WELCOME_MASCOT_MESSAGE
    setMascotMessage(WELCOME_MASCOT_MESSAGE)
    setSelectedMathOperator(null)
    setGameState('welcome')
  }, [])

  // Membuka layar pemilihan murid (misal saat klik chip nama murid di header atau Ganti Murid)
  const goToStudents = useCallback(() => {
    sessionTokenRef.current += 1
    gameAudio.playPop()
    gameAudio.stopSpeech()
    setIsPaused(false)
    setSelectedObjectId(null)
    activeAnimationRef.current = null
    setLastCorrectBasket(null)
    setLastRetryObjectId(null)
    setLastRetryBasket(null)
    setHintBasketKey(null)
    setHintAdditionNumber(null)
    setKeywordHint(null)
    setCorrectBannerText('')
    setMascotMood('wave')
    mascotVoiceRef.current = WELCOME_MASCOT_MESSAGE
    setMascotMessage(STUDENT_SELECT_MESSAGE)
    setGameState('students')
  }, [])

  // Membuka layar pilihan kategori 4 Warna atau 6 Warna sebelum masuk daftar murid & gameplay
  const goToColorMode = useCallback(() => {
    sessionTokenRef.current += 1
    gameAudio.unlock()
    gameAudio.playPop()
    gameAudio.stopSpeech()
    setIsPaused(false)
    setSelectedObjectId(null)
    activeAnimationRef.current = null
    setLastCorrectBasket(null)
    setLastRetryObjectId(null)
    setLastRetryBasket(null)
    setHintBasketKey(null)
    setHintAdditionNumber(null)
    setKeywordHint(null)
    setCorrectBannerText('')
    setMascotMood('point')
    const clip = 'Yuk masukkan benda ke keranjang warnanya!'
    setMascotMessage(clip)
    setGameState('colorMode')
    speakMascotClip(clip)
  }, [speakMascotClip])

  // Membuka layar pilihan kategori Tambah 1-5 atau Tambah 1-10 sebelum masuk daftar murid & gameplay
  const goToAdditionMode = useCallback(() => {
    sessionTokenRef.current += 1
    gameAudio.unlock()
    gameAudio.playPop()
    gameAudio.stopSpeech()
    setIsPaused(false)
    setSelectedObjectId(null)
    activeAnimationRef.current = null
    setLastCorrectBasket(null)
    setLastRetryObjectId(null)
    setLastRetryBasket(null)
    setHintBasketKey(null)
    setHintAdditionNumber(null)
    setKeywordHint(null)
    setCorrectBannerText('')
    setMascotMood('point')
    const clip = 'Yuk hitung buahnya dan pilih atau geser angka yang tepat!'
    setMascotMessage(clip)
    setGameState('additionMode')
    speakMascotClip(clip)
  }, [speakMascotClip])

  // Membuka layar pemilihan jenis operasi hitung (+, -, ×, ÷) sebelum memilih mode Individual/Multiplayer
  const goToAdditionOperator = useCallback(() => {
    sessionTokenRef.current += 1
    gameAudio.unlock()
    gameAudio.playPop()
    gameAudio.stopSpeech()
    setIsPaused(false)
    setSelectedObjectId(null)
    activeAnimationRef.current = null
    setLastCorrectBasket(null)
    setLastRetryObjectId(null)
    setLastRetryBasket(null)
    setHintBasketKey(null)
    setHintAdditionNumber(null)
    setKeywordHint(null)
    setCorrectBannerText('')
    setMascotMood('point')
    const clip = 'Yuk hitung buahnya dan pilih atau geser angka yang tepat!'
    setMascotMessage(clip)
    setGameState('additionOp')
  }, [])

  // Membuka layar pemilihan jumlah pemain (Individual vs Multiplayer) untuk babak yang mendukung Multiplayer
  const goToPlayMode = useCallback(() => {
    sessionTokenRef.current += 1
    gameAudio.unlock()
    gameAudio.playPop()
    gameAudio.stopSpeech()
    setIsPaused(false)
    setSelectedObjectId(null)
    activeAnimationRef.current = null
    setLastCorrectBasket(null)
    setLastRetryObjectId(null)
    setLastRetryBasket(null)
    setHintBasketKey(null)
    setHintAdditionNumber(null)
    setKeywordHint(null)
    setCorrectBannerText('')
    setMascotMood('point')
    const clip = getIntroSpeechForMode(currentLevel.mode)
    setMascotMessage(clip)
    setGameState('playMode')
    speakMascotClip(clip)
  }, [currentLevel.mode, speakMascotClip])

  // Menampilkan kartu "Giliran Sekarang" untuk 1 atau 2 murid berikutnya yang terpilih acak dengan suara "Sekarang giliran <nama>!"
  const goToReady = useCallback(
    (studentLabel?: string, _isPair = false) => {
      sessionTokenRef.current += 1
      gameAudio.playPop()
      gameAudio.stopSpeech()
      setIsPaused(false)
      setSelectedObjectId(null)
      activeAnimationRef.current = null
      setLastCorrectBasket(null)
      setLastRetryObjectId(null)
      setLastRetryBasket(null)
      setHintBasketKey(null)
      setHintAdditionNumber(null)
      setKeywordHint(null)
      setCorrectBannerText('')
      setMascotMood('point')
      const turnMsg = studentLabel?.trim()
        ? `Sekarang giliran ${studentLabel.trim()}!`
        : 'Sekarang giliran kamu!'
      setMascotMessage(turnMsg)
      setGameState('ready')
      speakMascotClip(turnMsg)
    },
    [speakMascotClip]
  )

  // Menyelesaikan ronde Multiplayer (2 pemain) untuk mode apa pun dan masuk ke layar hasil akhir berdua
  const finishMultiplayerSession = useCallback(
    (results: [MultiplayerPlayerSummary, MultiplayerPlayerSummary]) => {
      const totalCorrect = results[0].correctCount + results[1].correctCount
      const totalAttempts = results[0].attemptCount + results[1].attemptCount
      const topStreak = Math.max(results[0].bestStreak, results[1].bestStreak)

      setCorrectCount(totalCorrect)
      setAttemptCount(totalAttempts)
      setBestStreak(topStreak)
      setHintBasketKey(null)
      setHintAdditionNumber(null)
      setKeywordHint(null)
      setMascotMood('dance')
      const voiceClip =
        currentLevel.mode === 'addition'
          ? 'Hore, hebat! Kamu sudah menjawab soal Tambah Buah!'
          : `Hore, hebat! Kamu berhasil menyelesaikan ${currentLevel.title}!`
      setMascotMessage(voiceClip)
      setGameState((prev) => (prev === 'welcome' ? prev : 'completed'))
      gameAudio.stopSpeech()
    },
    [currentLevel.mode, currentLevel.title]
  )

  // Menampilkan layar apresiasi ketika seluruh murid di kelas sudah mendapat giliran
  const goToAllDone = useCallback(
    (levelTitle: string) => {
      sessionTokenRef.current += 1
      gameAudio.stopSpeech()
      setIsPaused(false)
      setSelectedObjectId(null)
      activeAnimationRef.current = null
      setLastCorrectBasket(null)
      setLastRetryObjectId(null)
      setLastRetryBasket(null)
      setHintBasketKey(null)
      setHintAdditionNumber(null)
      setKeywordHint(null)
      setCorrectBannerText('')
      setMascotMood('dance')
      const voiceClip = `Hore, hebat! Kamu berhasil menyelesaikan ${levelTitle}!`
      setMascotMessage(voiceClip)
      setGameState('allDone')
      gameAudio.playCelebrate()
      speakMascotClip(voiceClip)
    },
    [speakMascotClip]
  )

  // Mengecek jawaban angka pada mode Tambah Buah (AdditionScreen.tsx) & memicu hint otomatis jika salah 2x berturut-turut
  const submitAdditionAnswer = useCallback(
    (chosenNumber: number): boolean => {
      if (gameState !== 'playing' || isLocked || !activeAdditionQuestion) return false

      setAttemptCount((c) => c + 1)
      setGameState('checking')

      const isCorrect = chosenNumber === activeAdditionQuestion.answer
      if (isCorrect) {
        const nextStreak = currentStreak + 1
        setGameState('correct')
        setCurrentStreak(nextStreak)
        setBestStreak((prev) => Math.max(prev, nextStreak))
        consecutiveWrongRef.current = 0
        setHintAdditionNumber(null)
        setKeywordHint(null)

        const shortPraise = PRAISE_SHORT[(correctCount + nextStreak) % PRAISE_SHORT.length]
        setLastPraiseText(nextStreak >= 3 ? `${shortPraise} (${nextStreak}x!)` : shortPraise)
        setCorrectBannerText(activeAdditionQuestion.displaySentence)
        setMascotMood('happy')
        setMascotMessage(activeAdditionQuestion.spokenCorrect)

        gameAudio.playCorrect(nextStreak)
        gameAudio.speak(activeAdditionQuestion.spokenCorrect)
        return true
      }

      const nextWrongCount = consecutiveWrongRef.current + 1
      consecutiveWrongRef.current = nextWrongCount
      setGameState('retry')
      setCurrentStreak(0)
      setCorrectBannerText('')

      if (nextWrongCount >= 3) {
        setHintAdditionNumber(activeAdditionQuestion.answer)
        setKeywordHint(activeAdditionQuestion.hint)
        const msg = `Kata kunci: ${activeAdditionQuestion.hint}`
        setMascotMessage(msg)
        setMascotMood('encourage')
        gameAudio.playHint()
        gameAudio.speak(msg)
      } else {
        setMascotMessage(
          `Ups, coba hitung ${activeAdditionQuestion.fruitName}-nya lagi pelan-pelan ya!`
        )
        setMascotMood('encourage')
        gameAudio.playRetry()
        gameAudio.speak('Ups, coba lagi ya!')
      }
      return false
    },
    [gameState, isLocked, activeAdditionQuestion, currentStreak, correctCount]
  )

  // Dipanggil setelah popup benar di Tambah Buah ditutup: menaikkan skor & lanjut ke soal berikutnya atau menyelesaikan giliran jika sudah mencapai batas soal
  const completeAdditionStep = useCallback(
    (wasCorrect: boolean) => {
      if (wasCorrect) {
        setCorrectCount((c) => c + 1)
        setHintAdditionNumber(null)
        setKeywordHint(null)

        const answeredCount = additionIndex + 1
        if (answeredCount >= additionQuestionLimit) {
          setGameState((prev) => (prev === 'welcome' ? prev : 'completed'))
          setMascotMood('dance')
          const doneMsg = 'Hore, hebat! Kamu sudah menjawab soal Tambah Buah!'
          setMascotMessage(doneMsg)
          gameAudio.playCelebrate()
          gameAudio.speak(doneMsg)
          onRoundCompletedRef.current?.()
          return
        }

        const nextQ = createNextAdditionQuestion(
          additionRange,
          recentAdditionRef.current,
          lastAdditionFruitRef.current,
          activeAdditionModeConfig?.customQuestions,
          {
            operators: effectiveAdditionOperators,
            allowedFruitNames: activeAdditionModeConfig?.allowedFruitNames,
            questionIndex: answeredCount,
          }
        )
        recentAdditionRef.current = [
          ...recentAdditionRef.current.slice(-13),
          getAdditionSignature(nextQ),
        ]
        lastAdditionFruitRef.current = nextQ.fruitName
        setActiveAdditionQuestion(nextQ)
        setAdditionIndex(answeredCount)
        gameAudio.preloadVoiceTexts(getAdditionQuestionVoiceTexts(nextQ))

        setGameState('playing')
        setMascotMood('point')
        setMascotMessage(nextQ.spokenQuestion)
        gameAudio.speak(nextQ.spokenQuestion)
      } else {
        setGameState('playing')
        setMascotMood('encourage')
      }
    },
    [
      additionRange,
      additionIndex,
      additionQuestionLimit,
      activeAdditionModeConfig,
      effectiveAdditionOperators,
    ]
  )

  const finishAdditionSession = useCallback(() => {
    gameAudio.unlock()
    setGameState((prev) => (prev === 'welcome' ? prev : 'completed'))
    setMascotMood('dance')
    const doneMsg = 'Hore, hebat! Kamu sudah menjawab soal Tambah Buah!'
    setMascotMessage(doneMsg)
    gameAudio.playCelebrate()
    gameAudio.speak(doneMsg)
    onRoundCompletedRef.current?.()
  }, [])

  // Mengaktifkan bantuan kata kunci: menyorot keranjang/angka jawaban dan membunyikan petunjuk Bimo
  const requestHint = useCallback(() => {
    if (gameState !== 'playing' || isLocked) return

    if (currentLevel.mode === 'addition') {
      if (!activeAdditionQuestion) return
      gameAudio.unlock()
      gameAudio.playHint()
      setHintAdditionNumber(activeAdditionQuestion.answer)
      setKeywordHint(activeAdditionQuestion.hint)
      setMascotMood('point')
      const msg = `Kata kunci: ${activeAdditionQuestion.hint}`
      setMascotMessage(msg)
      gameAudio.speak(msg)
      return
    }

    const target = selectedObject ?? remainingObjects[0]
    if (!target) return

    gameAudio.unlock()
    gameAudio.playHint()
    setSelectedObjectId(target.id)
    setHintBasketKey(target.targetKey)
    setKeywordHint(target.hint)
    setMascotMood('point')
    const msg = `Kata kunci: ${target.hint}`
    setMascotMessage(msg)
    gameAudio.speak(msg)
  }, [
    gameState,
    isLocked,
    currentLevel.mode,
    activeAdditionQuestion,
    selectedObject,
    remainingObjects,
  ])

  const setMascotPrompt = useCallback((mood: MascotMood, message: string, shouldSpeak = false) => {
    setMascotMood(mood)
    setMascotMessage(message)
    if (shouldSpeak) {
      gameAudio.speak(message)
    }
  }, [])

  const getRoundDurationSeconds = useCallback(() => {
    if (roundStartMsRef.current <= 0) return 60
    return Math.max(10, Math.round((Date.now() - roundStartMsRef.current) / 1000))
  }, [])

  return {
    gameState,
    roundToken,
    currentLevelIndex,
    currentLevel,
    colorCount,
    colorModes: resolvedColorModes,
    activeColorModeConfig,
    additionRange,
    selectedMathOperator,
    effectiveAdditionOperators,
    additionModes: resolvedAdditionModes,
    activeAdditionModeConfig,
    additionQuestionLimit,
    hasNextLevel,
    nextLevel,
    objects,
    activeAdditionQuestion,
    additionIndex,
    totalRoundItems,
    remainingObjects,
    selectedObjectId,
    selectedObject,
    isPaused,
    isLocked,
    attemptCount,
    correctCount,
    currentStreak,
    bestStreak,
    hintBasketKey,
    hintAdditionNumber,
    keywordHint,
    lastPraiseText,
    correctBannerText,
    sortedByBasket,
    sessionSummary,
    mascotMessage,
    mascotMood,
    lastCorrectBasket,
    lastRetryObjectId,
    lastRetryBasket,
    selectLevel,
    selectColorCount,
    selectAdditionRange,
    selectMathOperator,
    startFromWelcome,
    goToLearning,
    startGame,
    goToNextLevel,
    selectObject,
    submitSort,
    submitAdditionAnswer,
    completeAdditionStep,
    finishAdditionSession,
    finishMultiplayerSession,
    completeSortAnimation,
    togglePause,
    repeatInstruction,
    requestHint,
    resetGame,
    backToWelcome,
    goToStudents,
    goToColorMode,
    goToAdditionMode,
    goToAdditionOperator,
    goToPlayMode,
    goToReady,
    goToAllDone,
    getRoundDurationSeconds,
    setMascotPrompt,
  }
}
