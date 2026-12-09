import React, { useCallback, useEffect, useState } from 'react'
import { useInRouterContext, useNavigate } from 'react-router-dom'
import { GameFeedback } from './components/GameFeedback'
import { GameHeader } from './components/GameHeader'
import { WorldBackground } from './components/WorldBackground'
import { useSortGame } from './hooks/useSortGame'
import { useTvNavigation } from './hooks/useTvNavigation'
import { ColorSortScreen } from './screens/ColorSortScreen'
import { LearningScreen } from './screens/LearningScreen'
import { ResultScreen } from './screens/ResultScreen'
import { TutorialScreen } from './screens/TutorialScreen'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { gameAudio } from './services/audio'
import './sort-it.css'

export interface SortItGameProps {
  onExit?: () => void
}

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

  const handleExitGame = useCallback(() => {
    gameAudio.stopSpeech()
    if (onExit) {
      onExit()
    } else if (routerFallbackExit) {
      routerFallbackExit()
    }
  }, [onExit, routerFallbackExit])

  const hasExitHandler = Boolean(onExit || routerFallbackExit)

  const {
    gameState,
    currentLevel,
    colorCount,
    remainingObjects,
    selectedObjectId,
    isPaused,
    isLocked,
    correctCount,
    currentStreak,
    hintBasketKey,
    keywordHint,
    lastPraiseText,
    correctBannerText,
    objects,
    sortedByBasket,
    sessionSummary,
    mascotMessage,
    mascotMood,
    lastCorrectBasket,
    lastRetryObjectId,
    lastRetryBasket,
    selectLevel,
    selectColorCount,
    startFromWelcome,
    goToLearning,
    startGame,
    selectObject,
    submitSort,
    completeSortAnimation,
    togglePause,
    repeatInstruction,
    requestHint,
    resetGame,
    backToWelcome,
    setMascotPrompt,
  } = useSortGame()

  const handleTutorialNext = useCallback(() => {
    if (currentLevel.mode === 'color') {
      goToLearning()
    } else {
      startGame()
    }
  }, [currentLevel.mode, goToLearning, startGame])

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

      <WorldBackground />

      <GameHeader
        gameState={gameState}
        isPaused={isPaused}
        correctCount={correctCount}
        totalObjects={objects.length}
        levelTitle={currentLevel.title}
        onTogglePause={togglePause}
        onRepeatInstruction={repeatInstruction}
        onResetGame={resetGame}
        onBackHome={backToWelcome}
        onExitGame={hasExitHandler ? handleExitGame : undefined}
      />

      <div className="relative flex-1 overflow-y-auto" data-tv-stage="true">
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

        {isGameplay && (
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
