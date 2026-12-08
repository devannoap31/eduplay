import { useCallback, useMemo, useRef, useState } from 'react'
import { GAME_LEVELS, generateBalancedRandomizedItems } from '../data/gameLevels'
import { gameAudio } from '../services/audio'
import type {
  GameLevel,
  GameObjectItem,
  GameState,
  MascotMood,
  SessionSummary,
} from '../types'

export interface SortAnimationContext {
  objectId: string
  basketKey: string
  isCorrect: boolean
}

const PRAISE_SHORT = ['Yeay!', 'Hebat!', 'Pintar!', 'Keren!']
const WELCOME_MASCOT_MESSAGE = 'Hai teman-teman! Yuk main dan rapikan benda bareng Bimo!'

function resolveLevelIndex(levelRef: number | string): number {
  if (typeof levelRef === 'number') {
    return levelRef >= 0 && levelRef < GAME_LEVELS.length ? levelRef : -1
  }
  return GAME_LEVELS.findIndex((level) => level.id === levelRef)
}

function getQuestionSuffixForMode(mode: GameLevel['mode']): string {
  switch (mode) {
    case 'shape':
      return 'bentuknya apa ya?'
    case 'category':
      return 'masuk kelompok mana ya?'
    default:
      return 'warnanya apa ya?'
  }
}

function getIntroSpeechForMode(mode: GameLevel['mode']): string {
  switch (mode) {
    case 'shape':
      return 'Yuk masukkan benda ke keranjang bentuknya!'
    case 'category':
      return 'Yuk kelompokkan buah, hewan, dan alat sekolah!'
    default:
      return 'Yuk masukkan benda ke keranjang warnanya!'
  }
}

export function useSortGame() {
  const [gameState, setGameState] = useState<GameState>('welcome')
  const [currentLevelId, setCurrentLevelId] = useState<string>(GAME_LEVELS[0].id)
  const [objects, setObjects] = useState<GameObjectItem[]>([])
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [attemptCount, setAttemptCount] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [currentStreak, setCurrentStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [hintBasketKey, setHintBasketKey] = useState<string | null>(null)
  const [lastPraiseText, setLastPraiseText] = useState('Yeay!')
  const [correctBannerText, setCorrectBannerText] = useState('')
  const [mascotMessage, setMascotMessage] = useState(WELCOME_MASCOT_MESSAGE)
  const [mascotMood, setMascotMood] = useState<MascotMood>('wave')
  const [lastCorrectBasket, setLastCorrectBasket] = useState<string | null>(null)
  const [lastRetryObjectId, setLastRetryObjectId] = useState<string | null>(null)
  const [lastRetryBasket, setLastRetryBasket] = useState<string | null>(null)

  const activeAnimationRef = useRef<SortAnimationContext | null>(null)
  const consecutiveWrongRef = useRef(0)
  const sessionTokenRef = useRef(0)

  const currentLevelIndex = useMemo(() => {
    const idx = GAME_LEVELS.findIndex((level) => level.id === currentLevelId)
    return idx >= 0 ? idx : 0
  }, [currentLevelId])

  const currentLevel = useMemo<GameLevel>(
    () => GAME_LEVELS[currentLevelIndex] ?? GAME_LEVELS[0],
    [currentLevelIndex]
  )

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

  const isLocked =
    isPaused ||
    gameState === 'checking' ||
    gameState === 'correct' ||
    gameState === 'retry'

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
      totalObjects: objects.length,
      correctCount,
      attemptCount,
      bestStreak,
      status: gameState === 'completed' ? 'completed' : 'in_progress',
    }),
    [currentLevel.title, currentLevelIndex, objects.length, correctCount, attemptCount, bestStreak, gameState]
  )

  const selectLevel = useCallback((levelRef: number | string) => {
    const index = resolveLevelIndex(levelRef)
    if (index < 0) return
    const targetLevel = GAME_LEVELS[index]
    setCurrentLevelId(targetLevel.id)
    gameAudio.playPop()
    gameAudio.speak(targetLevel.title)
  }, [])

  const startFromWelcome = useCallback(() => {
    gameAudio.unlock()
    gameAudio.playPop()
    setIsPaused(false)
    setMascotMood('point')
    const msg = 'Sentuh bendanya, lalu masukkan ke keranjang yang pas ya!'
    setMascotMessage(msg)
    setGameState('tutorial')
    gameAudio.speak(msg)
  }, [])

  const goToLearning = useCallback(() => {
    gameAudio.unlock()
    gameAudio.playPop()
    setIsPaused(false)
    setMascotMood('happy')
    setMascotMessage('Yuk sentuh warna yang diminta Bimo!')
    setGameState('learning')
  }, [])

  const startGame = useCallback(
    (levelRef?: number | string) => {
      sessionTokenRef.current += 1
      gameAudio.unlock()
      gameAudio.playPop()

      let targetLevel = currentLevel
      if (levelRef !== undefined) {
        const index = resolveLevelIndex(levelRef)
        if (index >= 0) {
          targetLevel = GAME_LEVELS[index]
          setCurrentLevelId(targetLevel.id)
        }
      }

      setObjects(generateBalancedRandomizedItems(targetLevel))
      setSelectedObjectId(null)
      activeAnimationRef.current = null
      setLastCorrectBasket(null)
      setLastRetryObjectId(null)
      setLastRetryBasket(null)
      setHintBasketKey(null)
      setCorrectBannerText('')
      consecutiveWrongRef.current = 0
      setAttemptCount(0)
      setCorrectCount(0)
      setCurrentStreak(0)
      setBestStreak(0)
      setIsPaused(false)
      setMascotMood('point')

      const intro = getIntroSpeechForMode(targetLevel.mode)
      setMascotMessage(intro)
      setGameState('playing')
      gameAudio.speak(intro)
    },
    [currentLevel]
  )

  const goToNextLevel = useCallback(() => {
    if (!hasNextLevel) {
      startGame(0)
      return
    }
    startGame(currentLevelIndex + 1)
  }, [hasNextLevel, currentLevelIndex, startGame])

  const selectObject = useCallback(
    (objectId: string) => {
      if (gameState !== 'playing' || isLocked) return
      const target = objects.find((item) => item.id === objectId && !item.sorted)
      if (!target) return

      if (selectedObjectId === objectId) {
        setSelectedObjectId(null)
        consecutiveWrongRef.current = 0
        setHintBasketKey(null)
        setMascotMood('point')
        setMascotMessage('Yuk pilih benda yang kamu suka!')
        gameAudio.playPop()
        return
      }

      setSelectedObjectId(objectId)
      consecutiveWrongRef.current = 0
      setHintBasketKey(null)
      setMascotMood('point')
      const msg = `Ini ${target.name}! ${target.name} ${getQuestionSuffixForMode(currentLevel.mode)}`
      setMascotMessage(msg)
      gameAudio.playSelect()
      gameAudio.speak(msg)
    },
    [gameState, isLocked, objects, selectedObjectId, currentLevel.mode]
  )

  const submitSort = useCallback(
    (basketKey: string, explicitObjectId?: string): SortAnimationContext | null => {
      if (gameState !== 'playing' || isLocked) return null

      const basket = currentLevel.baskets.find((b) => b.targetKey === basketKey)
      const objId = explicitObjectId ?? selectedObjectId

      if (!objId) {
        setMascotMood('point')
        const msg = `Ini keranjang ${basket?.label ?? ''}! Sentuh bendanya dulu ya!`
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
        if (nextWrongCount >= 2) {
          setHintBasketKey(targetObject.targetKey)
          msg = `Lihat keranjang yang berkilau ya! ${targetObject.hint}`
        } else {
          msg = `Ups, bukan di ${basket?.label ?? ''}! Coba lihat ${targetObject.name} lagi ya.`
        }
        setMascotMessage(msg)
        setMascotMood('encourage')
        gameAudio.playRetry()
        gameAudio.speak(msg)
      }

      return context
    },
    [gameState, isLocked, currentLevel.baskets, selectedObjectId, objects, currentStreak, correctCount]
  )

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
        const token = sessionTokenRef.current
        const lvlTitle = currentLevel.title
        const nextLvl = nextLevel
        void gameAudio.whenSpeechDone().then(() => {
          if (sessionTokenRef.current !== token) return
          setGameState((prev) => (prev === 'welcome' ? prev : 'completed'))
          setMascotMood('dance')
          const doneMsg = nextLvl
            ? `Hore, hebat! ${lvlTitle} selesai! Yuk lanjut ke ${nextLvl.title}!`
            : 'Hore! Kamu hebat, semua babak sudah selesai!'
          setMascotMessage(doneMsg)
          gameAudio.playCelebrate()
          gameAudio.speak(doneMsg)
        })
      } else {
        setGameState('playing')
        setMascotMood('point')
        setMascotMessage('Asyik! Yuk pilih benda berikutnya!')
      }
    } else {
      activeAnimationRef.current = null
      setLastRetryObjectId(null)
      setLastRetryBasket(null)
      setGameState('playing')
      setMascotMood('encourage')
    }
  }, [gameState, objects, currentLevel.title, nextLevel])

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
    if (mascotMessage.trim()) {
      gameAudio.speak(mascotMessage)
    } else if (gameState === 'playing') {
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
    setCorrectBannerText('')
    setMascotMood('wave')
    setMascotMessage(WELCOME_MASCOT_MESSAGE)
    setGameState('welcome')
  }, [])

  const setMascotPrompt = useCallback((mood: MascotMood, message: string, shouldSpeak = false) => {
    setMascotMood(mood)
    setMascotMessage(message)
    if (shouldSpeak) {
      gameAudio.speak(message)
    }
  }, [])

  return {
    gameState,
    currentLevelIndex,
    currentLevel,
    hasNextLevel,
    nextLevel,
    objects,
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
    startFromWelcome,
    goToLearning,
    startGame,
    goToNextLevel,
    selectObject,
    submitSort,
    completeSortAnimation,
    togglePause,
    repeatInstruction,
    resetGame,
    backToWelcome,
    setMascotPrompt,
  }
}
