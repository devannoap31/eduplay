/**
 * SortItGame.tsx — Pintu masuk utama (root component) game Sort It!
 * Menghubungkan state permainan (useSortGame), audio latar, navigasi keluar,
 * latar laut (WorldBackground), header, menu cepat, dan seluruh layar babak.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useInRouterContext, useNavigate } from 'react-router-dom'
import { BottomQuickMenu } from './components/BottomQuickMenu'
import { GameFeedback } from './components/GameFeedback'
import { GameHeader } from './components/GameHeader'
import { WorldBackground } from './components/WorldBackground'
import { MOCK_SORT_STUDENTS, mapKioskStudentsToSort, resolveSortStudentAvatar } from './data/students'
import { shuffleArray } from './data/gameLevels'
import { useSortGame } from './hooks/useSortGame'
import { useTvNavigation } from './hooks/useTvNavigation'
import { AdditionModeScreen } from './screens/AdditionModeScreen'
import { AdditionMultiplayerScreen } from './screens/AdditionMultiplayerScreen'
import { AdditionOperatorScreen } from './screens/AdditionOperatorScreen'
import { AdditionScreen } from './screens/AdditionScreen'
import { AllDoneScreen } from './screens/AllDoneScreen'
import { ColorModeScreen } from './screens/ColorModeScreen'
import { ColorSortScreen } from './screens/ColorSortScreen'
import { LearningScreen } from './screens/LearningScreen'
import { PlayModeScreen } from './screens/PlayModeScreen'
import { ResultScreen } from './screens/ResultScreen'
import { SortMultiplayerScreen } from './screens/SortMultiplayerScreen'
import { StudentReadyScreen } from './screens/StudentReadyScreen'
import { StudentSelectScreen } from './screens/StudentSelectScreen'
import { TutorialScreen } from './screens/TutorialScreen'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { gameAudio } from './services/audio'
import {
  buildRuntimeSortItOverrides,
  fetchRuntimeSortItConfig,
} from './services/sortItConfig.service'
import type {
  MultiplayerPlayerSummary,
  PlayMode,
  SortItDashboardConfig,
  SortStudent,
} from './types'
import { fetchKioskStudents, getStoredKioskToken, submitKioskGameResult } from '../../../../services/kiosk.service'
import './sort-it.css'

export interface SortItGameProps {
  onExit?: () => void
}

/** Pengaman navigasi keluar ke /game-center jika SortItGame dipakai di dalam React Router. */
const RouterExitHelper: React.FC<{ onBindNavigate: (fn: () => void) => void }> = ({
  onBindNavigate,
}) => {
  const navigate = useNavigate()
  useEffect(() => {
    onBindNavigate(() => navigate('/game-center'))
  }, [navigate, onBindNavigate])
  return null
}

export const SortItGame: React.FC<SortItGameProps> = ({ onExit }) => {
  const inRouter = useInRouterContext()
  const [routerFallbackExit, setRouterFallbackExit] = useState<(() => void) | null>(null)

  const bindRouterExit = useCallback((fn: () => void) => {
    setRouterFallbackExit(() => fn)
  }, [])

  // Mematikan seluruh suara & BGM lalu kembali ke menu Game Center saat tombol keluar ditekan
  const handleExitGame = useCallback(() => {
    gameAudio.stopAll()
    if (onExit) {
      onExit()
    } else if (routerFallbackExit) {
      routerFallbackExit()
    }
  }, [onExit, routerFallbackExit])

  const hasExitHandler = Boolean(onExit || routerFallbackExit)

  const [students, setStudents] = useState<SortStudent[]>(MOCK_SORT_STUDENTS)
  const [classIndex, setClassIndex] = useState(0)
  const [selectedStudents, setSelectedStudents] = useState<SortStudent[]>([])
  const [completedStudentIds, setCompletedStudentIds] = useState<string[]>([])
  const [playMode, setPlayMode] = useState<PlayMode>('individual')
  const [multiplayerResults, setMultiplayerResults] = useState<
    [MultiplayerPlayerSummary, MultiplayerPlayerSummary] | null
  >(null)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const submittedRoundRef = useRef<number>(-1)

  const primaryStudent = selectedStudents[0] ?? null

  const GUEST_PAIR_PLAYERS = useMemo<[SortStudent, SortStudent]>(
    () => [
      {
        id: 'mock-guest-left',
        name: 'Pemain Kiri',
        fullName: 'Pemain Kiri',
        avatarUrl: resolveSortStudentAvatar('Aditya', 0),
        isMock: true,
      },
      {
        id: 'mock-guest-right',
        name: 'Pemain Kanan',
        fullName: 'Pemain Kanan',
        avatarUrl: resolveSortStudentAvatar('Aisyah', 1),
        isMock: true,
      },
    ],
    []
  )

  const classOptions = useMemo(() => {
    const unique = new Set<string>()
    for (const st of students) {
      if (st.className) unique.add(st.className)
    }
    const list = Array.from(unique)
    return list.length > 1 ? ['Semua Kelas', ...list] : list
  }, [students])

  const activeClassLabel =
    classOptions.length > 0 ? classOptions[classIndex % classOptions.length] : 'Kelas TK'

  const scopedStudents = useMemo(() => {
    if (classOptions.length <= 1 || activeClassLabel === 'Semua Kelas') {
      return students
    }
    return students.filter((st) => st.className === activeClassLabel)
  }, [activeClassLabel, classOptions.length, students])

  const scopedDoneCount = useMemo(() => {
    const doneSet = new Set(completedStudentIds)
    return scopedStudents.filter((s) => doneSet.has(s.id)).length
  }, [completedStudentIds, scopedStudents])

  const markActivePlayersCompleted = useCallback(() => {
    const validIds = selectedStudents
      .map((s) => s.id)
      .filter((id) => !id.startsWith('mock-guest-'))
    if (validIds.length === 0) return
    setCompletedStudentIds((prev) => Array.from(new Set([...prev, ...validIds])))
  }, [selectedStudents])

  const [teacherConfig, setTeacherConfig] = useState<SortItDashboardConfig | null>(null)
  const runtimeOverrides = useMemo(
    () => buildRuntimeSortItOverrides(teacherConfig),
    [teacherConfig]
  )

  // Memuat daftar murid kelas asli + konfigurasi soal khusus milik akun guru dari server Kiosk
  useEffect(() => {
    let active = true
    fetchKioskStudents().then((kioskList) => {
      if (!active || !kioskList || kioskList.length === 0) return
      setStudents(mapKioskStudentsToSort(kioskList))
    })
    fetchRuntimeSortItConfig().then((loadedConfig) => {
      if (!active || !loadedConfig) return
      setTeacherConfig(loadedConfig)
    })
    return () => {
      active = false
    }
  }, [])

  // Mengambil seluruh state & aksi game dari hook pusat useSortGame (ngaruh ke semua screen anak)
  const {
    gameState,
    roundToken,
    currentLevel,
    colorCount,
    colorModes,
    activeColorModeConfig,
    additionRange,
    selectedMathOperator,
    effectiveAdditionOperators,
    additionModes,
    activeAdditionModeConfig,
    additionQuestionLimit,
    remainingObjects,
    activeAdditionQuestion,
    additionIndex,
    selectedObjectId,
    isPaused,
    isLocked,
    correctCount,
    currentStreak,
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
    selectObject,
    submitSort,
    submitAdditionAnswer,
    completeAdditionStep,
    finishMultiplayerSession,
    completeSortAnimation,
    togglePause,
    repeatInstruction,
    requestHint,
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
  } = useSortGame({
    onRoundCompleted: markActivePlayersCompleted,
    colorModes: runtimeOverrides?.colorModes,
    additionModes: runtimeOverrides?.additionModes,
    shapeLevel: runtimeOverrides?.shapeLevel,
    habitatLevel: runtimeOverrides?.habitatLevel,
    shadowPairs: runtimeOverrides?.shadowPairs,
    shadowDrawCount: runtimeOverrides?.shadowDrawCount,
  })

  const isMultiplayerSupported =
    currentLevel.mode !== 'shadow' && (currentLevel.mode !== 'color' || colorCount === 4)
  const isMultiplayerActiveMode = isMultiplayerSupported && playMode === 'multiplayer'

  const openIndividualStudentSelect = useCallback(() => {
    setPlayMode('individual')
    setSelectedStudents([])
    setMultiplayerResults(null)
    goToStudents()
  }, [goToStudents])

  const handleStartForPlayers = useCallback(
    (playersToStart: readonly SortStudent[]) => {
      setMultiplayerResults(null)
      setSelectedStudents([...playersToStart])
      startGame(undefined, { silent: playersToStart.length >= 2 })
    },
    [startGame]
  )

  const handleResetActiveRound = useCallback(() => {
    startGame()
  }, [startGame])

  const handleCycleClass = useCallback(() => {
    if (classOptions.length <= 1) return
    gameAudio.playPop()
    setSelectedStudents([])
    setClassIndex((prev) => (prev + 1) % classOptions.length)
  }, [classOptions.length])

  const handleResetCompleted = useCallback(() => {
    gameAudio.playPop()
    setSelectedStudents([])
    setMultiplayerResults(null)
    setCompletedStudentIds([])
    if (gameState === 'allDone') {
      goToStudents()
    }
  }, [gameState, goToStudents])

  const handleToggleSelectStudent = useCallback(
    (student: SortStudent) => {
      gameAudio.unlock()
      gameAudio.playPop()
      const isPairMode =
        isMultiplayerActiveMode && scopedStudents.length - scopedDoneCount >= 2

      setSelectedStudents((prev) => {
        if (prev.some((s) => s.id === student.id)) {
          return prev.filter((s) => s.id !== student.id)
        }
        if (!isPairMode) {
          return [student]
        }
        if (prev.length < 2) {
          return [...prev, student]
        }
        return [prev[0], student]
      })
    },
    [isMultiplayerActiveMode, scopedDoneCount, scopedStudents.length]
  )

  const handleRemoveSelectedStudent = useCallback((studentId: string) => {
    gameAudio.playPop()
    setSelectedStudents((prev) => prev.filter((s) => s.id !== studentId))
  }, [])

  // Muat ulang konfigurasi soal dari server saat guru kembali ke tab game (di luar babak aktif)
  useEffect(() => {
    const canRefreshConfig =
      gameState === 'welcome' ||
      gameState === 'colorMode' ||
      gameState === 'additionMode' ||
      gameState === 'additionOp' ||
      gameState === 'playMode' ||
      gameState === 'students' ||
      gameState === 'tutorial' ||
      gameState === 'allDone'
    if (!canRefreshConfig) return

    let active = true
    const refreshConfig = () => {
      fetchRuntimeSortItConfig().then((loadedConfig) => {
        if (!active || !loadedConfig) return
        setTeacherConfig(loadedConfig)
      })
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshConfig()
      }
    }

    window.addEventListener('focus', refreshConfig)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      active = false
      window.removeEventListener('focus', refreshConfig)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [gameState])

  const handleMultiplayerComplete = useCallback(
    (results: [MultiplayerPlayerSummary, MultiplayerPlayerSummary]) => {
      setMultiplayerResults(results)
      const validIds = results
        .map((r) => r.student.id)
        .filter((id) => !id.startsWith('mock-guest-'))
      if (validIds.length > 0) {
        setCompletedStudentIds((prev) => Array.from(new Set([...prev, ...validIds])))
      }
      finishMultiplayerSession(results)
    },
    [finishMultiplayerSession]
  )

  // Setelah murid selesai menjawab semua soal dan menekan Lanjutkan, sistem menunjuk 1 atau 2 murid acak yang belum maju
  const handleNextStudentTurn = useCallback(() => {
    const activeValidIds = selectedStudents
      .map((s) => s.id)
      .filter((id) => !id.startsWith('mock-guest-'))
    const nextCompletedIds =
      activeValidIds.length > 0
        ? Array.from(new Set([...completedStudentIds, ...activeValidIds]))
        : completedStudentIds
    if (nextCompletedIds.length !== completedStudentIds.length) {
      setCompletedStudentIds(nextCompletedIds)
    }

    const completedSet = new Set(nextCompletedIds)
    const remaining = scopedStudents.filter((s) => !completedSet.has(s.id))
    setMultiplayerResults(null)

    if (remaining.length === 0) {
      setSelectedStudents([])
      goToAllDone(currentLevel.title)
      return
    }

    const nextPlayers = isMultiplayerActiveMode
      ? shuffleArray(remaining).slice(0, 2)
      : [remaining[Math.floor(Math.random() * remaining.length)]]

    setSelectedStudents(nextPlayers)
    const label =
      nextPlayers.length >= 2
        ? `${nextPlayers[0].name} dan ${nextPlayers[1].name}`
        : nextPlayers[0].name
    goToReady(label, nextPlayers.length >= 2)
  }, [
    selectedStudents,
    completedStudentIds,
    scopedStudents,
    goToAllDone,
    currentLevel.title,
    isMultiplayerActiveMode,
    goToReady,
  ])

  const handleHeaderHome = useCallback(() => {
    gameAudio.playPop()
    if (hasExitHandler) {
      handleExitGame()
    } else {
      backToWelcome()
    }
  }, [hasExitHandler, handleExitGame, backToWelcome])

  const handleHeaderBack = useCallback(() => {
    gameAudio.playPop()
    if (gameState === 'welcome') {
      if (hasExitHandler) handleExitGame()
    } else if (
      gameState === 'tutorial' ||
      gameState === 'colorMode' ||
      gameState === 'additionMode' ||
      gameState === 'allDone'
    ) {
      backToWelcome()
    } else if (gameState === 'additionOp') {
      goToAdditionMode()
    } else if (gameState === 'playMode') {
      if (currentLevel.mode === 'color') {
        goToColorMode()
      } else if (currentLevel.mode === 'addition') {
        if ((activeAdditionModeConfig?.operators?.length ?? 1) > 1) {
          goToAdditionOperator()
        } else {
          goToAdditionMode()
        }
      } else {
        backToWelcome()
      }
    } else if (gameState === 'students') {
      if (isMultiplayerSupported) {
        goToPlayMode()
      } else if (currentLevel.mode === 'color') {
        goToColorMode()
      } else {
        backToWelcome()
      }
    } else if (gameState === 'learning') {
      startFromWelcome()
    } else {
      goToStudents()
    }
  }, [
    gameState,
    hasExitHandler,
    handleExitGame,
    backToWelcome,
    currentLevel.mode,
    isMultiplayerSupported,
    goToColorMode,
    goToAdditionMode,
    goToAdditionOperator,
    goToPlayMode,
    activeAdditionModeConfig?.operators?.length,
    startFromWelcome,
    goToStudents,
  ])
  // Menentukan layar berikutnya setelah Tutorial: warna -> Pengenalan Warna, tambah buah -> Tambah 1-5/1-10, bayangan -> Pilih Murid, lainnya -> Pilih Jumlah Pemain
  const handleTutorialNext = useCallback(() => {
    if (currentLevel.mode === 'color') {
      goToLearning()
    } else if (currentLevel.mode === 'addition') {
      goToAdditionMode()
    } else if (currentLevel.mode === 'shadow') {
      openIndividualStudentSelect()
    } else {
      goToPlayMode()
    }
  }, [currentLevel.mode, goToLearning, goToAdditionMode, openIndividualStudentSelect, goToPlayMode])

  const handleOpenAfterModeIntro = useCallback(() => {
    if (currentLevel.mode === 'color') {
      goToColorMode()
    } else if (currentLevel.mode === 'addition') {
      goToAdditionMode()
    } else if (currentLevel.mode === 'shadow') {
      openIndividualStudentSelect()
    } else {
      goToPlayMode()
    }
  }, [currentLevel.mode, goToColorMode, goToAdditionMode, openIndividualStudentSelect, goToPlayMode])

  const displayBaseTitle =
    currentLevel.mode === 'addition'
      ? (activeAdditionModeConfig?.title ?? currentLevel.title)
      : currentLevel.mode === 'color'
        ? `Tebak ${activeColorModeConfig?.title ?? `${colorCount} Warna`}`
        : currentLevel.title

  const displayLevelTitle = isMultiplayerActiveMode
    ? `${displayBaseTitle} • Berdua`
    : displayBaseTitle

  // Tombol Back/Esc pada keyboard atau remote TV: jeda saat main, kembali ke Welcome, atau keluar game
  const handleTvBack = useCallback(() => {
    if (
      gameState === 'playing' ||
      gameState === 'checking' ||
      gameState === 'correct' ||
      gameState === 'retry'
    ) {
      togglePause()
    } else if (gameState !== 'welcome') {
      backToWelcome()
    } else if (hasExitHandler) {
      handleExitGame()
    }
  }, [
    gameState,
    togglePause,
    backToWelcome,
    hasExitHandler,
    handleExitGame,
  ])

  useTvNavigation(handleTvBack)

  // Mengaktifkan audio & BGM saat game dibuka, serta menghentikan semua suara saat game ditutup
  useEffect(() => {
    gameAudio.unlock()
    return () => gameAudio.stopAll()
  }, [])

  // Mengirim skor hasil bermain ke server Kiosk untuk 1 atau 2 murid yang sedang bermain
  useEffect(() => {
    if (gameState !== 'completed' || submittedRoundRef.current === roundToken) return
    submittedRoundRef.current = roundToken

    if (!getStoredKioskToken()) return

    if (multiplayerResults) {
      const validPlayers = multiplayerResults
        .filter((res) => !res.student.isMock)
        .map((res) => ({
          studentId: res.student.id,
          score: res.correctCount * 10,
          correctCount: res.correctCount,
          missCount: Math.max(0, res.attemptCount - res.correctCount),
        }))
      if (validPlayers.length === 0) return

      void submitKioskGameResult({
        gameSlug: 'sort-it',
        mode: 'COOPERATIVE',
        durationSeconds: getRoundDurationSeconds(),
        players: validPlayers,
      })
      return
    }

    if (selectedStudents.length >= 2) {
      const validCoopPlayers = selectedStudents
        .filter((st) => !st.isMock)
        .map((st) => ({
          studentId: st.id,
          score: correctCount * 10,
          correctCount,
          missCount: Math.max(0, sessionSummary.attemptCount - correctCount),
        }))
      if (validCoopPlayers.length === 0) return

      void submitKioskGameResult({
        gameSlug: 'sort-it',
        mode: 'COOPERATIVE',
        durationSeconds: getRoundDurationSeconds(),
        players: validCoopPlayers,
      })
      return
    }

    const targetStudent =
      primaryStudent && !primaryStudent.isMock
        ? primaryStudent
        : students.find((s) => !s.isMock)
    if (!targetStudent) return

    const missCount = Math.max(0, sessionSummary.attemptCount - correctCount)
    void submitKioskGameResult({
      gameSlug: 'sort-it',
      mode: 'INDIVIDUAL',
      durationSeconds: getRoundDurationSeconds(),
      players: [
        {
          studentId: targetStudent.id,
          score: correctCount * 10,
          correctCount,
          missCount,
        },
      ],
    })
  }, [
    gameState,
    roundToken,
    multiplayerResults,
    selectedStudents,
    primaryStudent,
    students,
    correctCount,
    sessionSummary.attemptCount,
    getRoundDurationSeconds,
  ])

  // Penanda apakah sedang di tahap bermain aktif (ngaruh ke calmMode di WorldBackground & progres di GameHeader)
  const isGameplay =
    gameState === 'playing' ||
    gameState === 'checking' ||
    gameState === 'correct' ||
    gameState === 'retry'

  return (
    <main
      className="sort-it-root fixed inset-0 z-40 flex h-dvh w-screen flex-col overflow-hidden bg-[#1ca8e8]"
      onContextMenu={(e) => e.preventDefault()}
    >
      {inRouter && !onExit && <RouterExitHelper onBindNavigate={bindRouterExit} />}

      {/* Latar bawah laut penuh: ikan & karang keluar halus saat isGameplay = true (calmMode) */}
      <WorldBackground calmMode={isGameplay} />

      {/* Bilah atas: tombol Home/Back kiri dan tombol Suara/Pengaturan/Daftar Murid kanan */}
      <GameHeader
        gameState={gameState}
        doneStudentCount={scopedDoneCount}
        totalStudentCount={scopedStudents.length}
        onHomeClick={handleHeaderHome}
        onBackClick={handleHeaderBack}
        onOpenSettings={() => {
          gameAudio.playPop()
          setIsSettingsOpen(true)
        }}
        onOpenStudentList={goToStudents}
      />

      {/* Panggung utama: merender 1 layar sesuai gameState saat ini */}
      <div className="relative flex-1 overflow-x-hidden overflow-y-auto md:overflow-hidden overscroll-none" data-tv-stage="true">
        {gameState === 'welcome' && (
          <WelcomeScreen
            currentLevelId={currentLevel.id}
            mascotMessage={mascotMessage}
            onStart={startFromWelcome}
            onSkipToGame={handleOpenAfterModeIntro}
            onSelectLevel={(lvlId) => {
              setSelectedStudents([])
              setMultiplayerResults(null)
              selectLevel(lvlId)
            }}
            onSpeak={repeatInstruction}
          />
        )}

        {gameState === 'tutorial' && (
          <TutorialScreen
            mascotMessage={mascotMessage}
            mode={currentLevel.mode}
            levelId={currentLevel.id}
            levelTitle={currentLevel.title}
            onNext={handleTutorialNext}
            onSkip={handleOpenAfterModeIntro}
            onSpeak={repeatInstruction}
          />
        )}

        {gameState === 'colorMode' && (
          <ColorModeScreen
            modes={colorModes}
            selectedColorCount={colorCount}
            onSelectMode={(count) => {
              selectColorCount(count)
              if (count === 4) {
                setSelectedStudents([])
                setMultiplayerResults(null)
                goToPlayMode()
              } else {
                openIndividualStudentSelect()
              }
            }}
          />
        )}

        {gameState === 'additionMode' && (
          <AdditionModeScreen
            modes={additionModes}
            selectedRange={additionRange}
            onSelectMode={(range) => {
              selectAdditionRange(range)
              const pickedConfig = additionModes.find((m) => m.range === range)
              const ops =
                pickedConfig?.operators && pickedConfig.operators.length > 0
                  ? pickedConfig.operators
                  : (['+'] as const)
              if (ops.length <= 1) {
                selectMathOperator(ops[0] ?? '+')
                goToPlayMode()
              } else {
                selectMathOperator(null)
                goToAdditionOperator()
              }
            }}
          />
        )}

        {gameState === 'additionOp' && (
          <AdditionOperatorScreen
            selectedOperator={selectedMathOperator}
            allowedOperators={activeAdditionModeConfig?.operators}
            rangeLabel={
              additionRange === '1-5'
                ? '1–5'
                : additionRange === '5-10'
                  ? '5–10'
                  : '1–10'
            }
            onSelectOperator={(op) => {
              selectMathOperator(op)
              goToPlayMode()
            }}
          />
        )}

        {gameState === 'playMode' && (
          <PlayModeScreen
            selectedMode={playMode}
            levelTitle={displayBaseTitle}
            onSelectMode={(mode) => {
              setPlayMode(mode)
              setSelectedStudents([])
              setMultiplayerResults(null)
              goToStudents()
            }}
          />
        )}

        {gameState === 'learning' && (
          <LearningScreen
            onPromptChange={(voiceText) => setMascotPrompt('happy', voiceText, false)}
            onStartGame={goToColorMode}
          />
        )}

        {gameState === 'students' && (
          <StudentSelectScreen
            students={scopedStudents}
            selectedStudents={selectedStudents}
            pairSelection={isMultiplayerActiveMode}
            completedStudentIds={completedStudentIds}
            levelTitle={displayLevelTitle}
            activeClassLabel={activeClassLabel}
            hasMultipleClasses={classOptions.length > 1}
            onCycleClass={handleCycleClass}
            onSelectStudent={handleToggleSelectStudent}
            onRemoveSelectedStudent={handleRemoveSelectedStudent}
            onConfirmStart={(picked) => handleStartForPlayers(picked)}
            onPlayAsGuest={() => {
              if (isMultiplayerActiveMode) {
                handleStartForPlayers(GUEST_PAIR_PLAYERS)
              } else {
                handleStartForPlayers([])
              }
            }}
            onResetCompleted={handleResetCompleted}
          />
        )}

        {gameState === 'ready' && selectedStudents.length > 0 && (
          <StudentReadyScreen
            players={selectedStudents}
            levelTitle={displayBaseTitle}
            remainingCount={Math.max(1, scopedStudents.length - scopedDoneCount)}
            totalCount={scopedStudents.length}
            mascotMood={mascotMood}
            mascotMessage={mascotMessage}
            onStart={() => handleStartForPlayers(selectedStudents)}
            onPickManually={goToStudents}
            onSpeak={repeatInstruction}
          />
        )}

        {isGameplay && currentLevel.mode === 'addition' && selectedStudents.length >= 2 && (
          <AdditionMultiplayerScreen
            key={roundToken}
            leftStudent={selectedStudents[0]}
            rightStudent={selectedStudents[1]}
            additionRange={additionRange}
            totalQuestions={additionQuestionLimit}
            operators={effectiveAdditionOperators}
            allowedFruitNames={activeAdditionModeConfig?.allowedFruitNames}
            customQuestions={activeAdditionModeConfig?.customQuestions}
            isPaused={isPaused}
            onComplete={handleMultiplayerComplete}
          />
        )}

        {isGameplay && currentLevel.mode === 'addition' && selectedStudents.length < 2 && (
          <AdditionScreen
            gameState={gameState}
            question={activeAdditionQuestion}
            questionIndex={additionIndex}
            totalQuestions={additionQuestionLimit}
            isLocked={isLocked}
            mascotMood={mascotMood}
            mascotMessage={mascotMessage}
            hintNumber={hintAdditionNumber}
            keywordHint={keywordHint}
            lastPraiseText={lastPraiseText}
            correctBannerText={correctBannerText}
            currentStreak={currentStreak}
            activeStudentName={primaryStudent?.name}
            onRequestHint={requestHint}
            onSubmitAnswer={submitAdditionAnswer}
            onStepComplete={completeAdditionStep}
            onSpeak={repeatInstruction}
          />
        )}

        {isGameplay &&
          currentLevel.mode !== 'addition' &&
          currentLevel.mode !== 'shadow' &&
          selectedStudents.length >= 2 && (
            <SortMultiplayerScreen
              key={roundToken}
              level={currentLevel}
              leftStudent={selectedStudents[0]}
              rightStudent={selectedStudents[1]}
              isPaused={isPaused}
              onComplete={handleMultiplayerComplete}
            />
          )}

        {isGameplay &&
          currentLevel.mode !== 'addition' &&
          (selectedStudents.length < 2 || currentLevel.mode === 'shadow') && (
            <ColorSortScreen
              gameState={gameState}
              mode={currentLevel.mode}
              baskets={currentLevel.baskets}
              remainingObjects={remainingObjects}
              selectedObjectId={selectedObjectId}
              isLocked={isLocked}
              sortedByBasket={sortedByBasket}
              mascotMood={mascotMood}
              mascotMessage={mascotMessage}
              lastCorrectBasket={lastCorrectBasket}
              lastRetryObjectId={lastRetryObjectId}
              lastRetryBasket={lastRetryBasket}
              hintBasketKey={hintBasketKey}
              keywordHint={keywordHint}
              lastPraiseText={lastPraiseText}
              correctBannerText={correctBannerText}
              currentStreak={currentStreak}
              activeStudentName={
                selectedStudents.length >= 2
                  ? `${selectedStudents[0].name} & ${selectedStudents[1].name}`
                  : primaryStudent?.name
              }
              onRequestHint={requestHint}
              onSelectObject={selectObject}
              onSubmitSort={submitSort}
              onAnimationComplete={completeSortAnimation}
              onSpeak={repeatInstruction}
            />
          )}

        {gameState === 'completed' && (
          <ResultScreen
            summary={sessionSummary}
            mascotMessage={mascotMessage}
            activeStudent={primaryStudent}
            activePlayers={selectedStudents}
            multiplayerResults={multiplayerResults}
            hasNextStudent={scopedStudents.length > 0}
            onNextStudent={handleNextStudentTurn}
            onBackHome={() => backToWelcome()}
            onSpeak={repeatInstruction}
          />
        )}

        {gameState === 'allDone' && (
          <AllDoneScreen
            classLabel={activeClassLabel}
            levelTitle={currentLevel.title}
            totalStudents={scopedStudents.length}
            hasMultipleClasses={classOptions.length > 1}
            mascotMood={mascotMood}
            mascotMessage={mascotMessage}
            onReset={handleResetCompleted}
            onChangeClass={() => {
              handleCycleClass()
              goToStudents()
            }}
            onBackHome={() => backToWelcome()}
            onSpeak={repeatInstruction}
          />
        )}
      </div>

      {/* Modal Pengaturan dari tombol roda gigi di kanan atas */}
      <BottomQuickMenu
        isOpen={isSettingsOpen}
        gameState={gameState}
        onClose={() => setIsSettingsOpen(false)}
        onResetGame={handleResetActiveRound}
        onBackHome={() => backToWelcome()}
        onSwitchStudent={goToStudents}
      />

      {/* Efek konfeti saat selesai & modal jeda permainan */}
      <GameFeedback
        gameState={gameState}
        isPaused={isPaused}
        onResume={togglePause}
        onReset={handleResetActiveRound}
        onHome={() => backToWelcome()}
      />
    </main>
  )
}
