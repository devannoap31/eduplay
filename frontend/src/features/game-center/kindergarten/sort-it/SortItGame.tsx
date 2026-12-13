/**
 * SortItGame.tsx — Pintu masuk utama (root component) game Sort It!
 * Menghubungkan state permainan (useSortGame), audio latar, navigasi keluar,
 * latar laut (WorldBackground), header, menu cepat, dan seluruh layar babak.
 */
import React, { useCallback, useEffect, useState } from 'react'
import { useInRouterContext, useNavigate } from 'react-router-dom'
import { BottomQuickMenu } from './components/BottomQuickMenu'
import { GameFeedback } from './components/GameFeedback'
import { GameHeader } from './components/GameHeader'
import { WorldBackground } from './components/WorldBackground'
import { useSortGame } from './hooks/useSortGame'
import { useTvNavigation } from './hooks/useTvNavigation'
import { ColorSortScreen } from './screens/ColorSortScreen'
import { AdditionScreen } from './screens/AdditionScreen'
import { LearningScreen } from './screens/LearningScreen'
import { ResultScreen } from './screens/ResultScreen'
import { TutorialScreen } from './screens/TutorialScreen'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { gameAudio } from './services/audio'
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

  // Mengambil seluruh state & aksi game dari hook pusat useSortGame (ngaruh ke semua screen anak)
  const {
    gameState,
    currentLevel,
    colorCount,
    additionRange,
    isEndlessAddition,
    remainingObjects,
    activeAdditionQuestion,
    additionIndex,
    totalRoundItems,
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
    startFromWelcome,
    goToLearning,
    startGame,
    selectObject,
    submitSort,
    submitAdditionAnswer,
    completeAdditionStep,
    finishAdditionSession,
    completeSortAnimation,
    togglePause,
    repeatInstruction,
    requestHint,
    resetGame,
    backToWelcome,
    setMascotPrompt,
  } = useSortGame()

  // Menentukan layar berikutnya setelah Tutorial: mode warna masuk Pengenalan Warna dulu, mode lain langsung main
  const handleTutorialNext = useCallback(() => {
    if (currentLevel.mode === 'color') {
      goToLearning()
    } else {
      startGame()
    }
  }, [currentLevel.mode, goToLearning, startGame])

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
  }, [gameState, togglePause, backToWelcome, hasExitHandler, handleExitGame])

  useTvNavigation(handleTvBack)

  // Mengaktifkan audio & BGM saat game dibuka, serta menghentikan semua suara saat game ditutup
  useEffect(() => {
    gameAudio.unlock()
    return () => gameAudio.stopAll()
  }, [])

  // Mengirim hasil permainan ke server Kiosk saat babak selesai (jika diakses dengan token kiosk)
  useEffect(() => {
    if (gameState !== 'completed' || !getStoredKioskToken()) return
    let active = true
    fetchKioskStudents().then((students) => {
      if (!active || !students || students.length === 0) return
      void submitKioskGameResult({
        gameSlug: 'sort-it',
        mode: 'INDIVIDUAL',
        durationSeconds: 60,
        players: [
          {
            studentId: students[0].id,
            score: correctCount * 10,
            correctCount,
            missCount: 0,
          },
        ],
      })
    })
    return () => {
      active = false
    }
  }, [gameState, correctCount])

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

      {/* Bilah atas: logo Sort It!, babak aktif, dan indikator mutiara progres */}
      <GameHeader
        gameState={gameState}
        correctCount={correctCount}
        totalObjects={totalRoundItems}
        isEndless={isEndlessAddition}
        levelTitle={currentLevel.title}
        levelBadge={currentLevel.badge}
        onBackHome={backToWelcome}
        onExitGame={hasExitHandler ? handleExitGame : undefined}
      />

      {/* Panggung utama: merender 1 layar sesuai gameState saat ini */}
      <div className="relative flex-1 overflow-x-hidden overflow-y-auto md:overflow-hidden overscroll-none" data-tv-stage="true">
        {gameState === 'welcome' && (
          <WelcomeScreen
            currentLevelId={currentLevel.id}
            mascotMessage={mascotMessage}
            onStart={startFromWelcome}
            onSkipToGame={() => startGame()}
            onSelectLevel={selectLevel}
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
            onSkip={() => startGame()}
            onSpeak={repeatInstruction}
          />
        )}

        {gameState === 'learning' && (
          <LearningScreen
            onPromptChange={(voiceText) => setMascotPrompt('happy', voiceText, false)}
            onStartGame={() => startGame()}
          />
        )}

        {isGameplay && currentLevel.mode === 'addition' && (
          <AdditionScreen
            gameState={gameState}
            question={activeAdditionQuestion}
            questionIndex={additionIndex}
            additionRange={additionRange}
            isLocked={isLocked}
            mascotMood={mascotMood}
            mascotMessage={mascotMessage}
            hintNumber={hintAdditionNumber}
            keywordHint={keywordHint}
            lastPraiseText={lastPraiseText}
            correctBannerText={correctBannerText}
            currentStreak={currentStreak}
            onSelectAdditionRange={selectAdditionRange}
            onRequestHint={requestHint}
            onSubmitAnswer={submitAdditionAnswer}
            onStepComplete={completeAdditionStep}
            onFinishSession={finishAdditionSession}
            onSpeak={repeatInstruction}
          />
        )}

        {isGameplay && currentLevel.mode !== 'addition' && (
          <ColorSortScreen
            gameState={gameState}
            mode={currentLevel.mode}
            colorCount={colorCount}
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
            onSelectColorCount={selectColorCount}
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
            onPlayAgain={resetGame}
            onBackHome={backToWelcome}
            onSpeak={repeatInstruction}
          />
        )}
      </div>

      {/* Menu cepat mengambang pojok kanan bawah (suara, ulangi, keluar, layar penuh, home) */}
      <BottomQuickMenu
        gameState={gameState}
        onResetGame={resetGame}
        onBackHome={backToWelcome}
        onExitGame={hasExitHandler ? handleExitGame : undefined}
      />

      {/* Efek konfeti saat selesai & modal jeda permainan */}
      <GameFeedback
        gameState={gameState}
        isPaused={isPaused}
        onResume={togglePause}
        onReset={resetGame}
        onHome={backToWelcome}
      />
    </main>
  )
}
