import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles, Users, Volume2, XCircle } from 'lucide-react';
import { getAssetUrl, getBackgroundAssetUrl } from '@/utils/asset.util';
import { useGameSession } from '../../session-manager/useGameSession';
import { MOCK_STUDENTS } from '../number-rush/students.mock';
import { AnimalSilhouette } from './AnimalSilhouette';
import { StudentSelectScreen } from './StudentSelectScreen';
import {
  fetchKioskPictureWordMatchQuestions,
  fetchKioskStudents,
  submitKioskGameResult,
} from '../../../../services/kiosk.service';
import {
  ANIMALS_DATA,
  DECORATION_ASSETS,
  GAME_BACKGROUNDS,
  ICON_ASSETS,
  buildDynamicAnimalCategories,
  buildQuestionsForCategory,
  mergeAnimalBankWithCustomQuestions,
  resolveAnimalSoundUrl,
  resolveStudentAvatarAssetKey,
} from './animals.data';
import {
  AnimalSoundPlaybackState,
  playAnimalSound,
  playClickSound,
  playCorrectSound,
  playFinishSound,
  playWrongSound,
  setBackgroundMusicEnabled,
  speakAnimalWord,
  speakText,
  stopAllAudio,
  stopAnimalSound,
  unlockAudioPlayback,
} from './sound.util';
import {
  AnimalCategory,
  AnimalCategoryId,
  AnimalCrop,
  BackgroundId,
  GameScreen,
  QuizQuestion,
  StudentPlayer,
  StudentRoundRecord,
  WordMatchItem,
} from './types';
import './picture-word-match.css';

const POINTS_PER_CORRECT = 10;

interface AnimalPortraitProps {
  assetKey?: string;
  imageUrl?: string;
  alt: string;
  crop?: AnimalCrop;
  className?: string;
}

const AnimalPortrait: React.FC<AnimalPortraitProps> = ({
  assetKey,
  imageUrl: customImageUrl,
  alt,
  crop,
  className = '',
}) => {
  const resolvedImageUrl = customImageUrl || (assetKey ? getAssetUrl(assetKey) : '');
  const [erroredSource, setErroredSource] = useState<string | null>(null);
  const hasError = Boolean(resolvedImageUrl && erroredSource === resolvedImageUrl);

  return (
    <div
      className={`pwm-animal-frame relative aspect-[4/3] overflow-hidden rounded-3xl select-none ${className}`}
    >
      {resolvedImageUrl && !hasError ? (
        crop ? (
          <img
            src={resolvedImageUrl}
            alt={alt}
            draggable={false}
            onError={() => setErroredSource(resolvedImageUrl)}
            style={{
              position: 'absolute',
              width: `${(1 / crop.widthFrac) * 100}%`,
              maxWidth: 'none',
              height: 'auto',
              left: `${(0.5 - crop.cx / crop.widthFrac) * 100}%`,
              top: `${(0.5 - crop.cy * (0.75 / crop.widthFrac)) * 100}%`,
              clipPath: crop.clipInset ? `inset(${crop.clipInset})` : undefined,
            }}
          />
        ) : (
          <img
            src={resolvedImageUrl}
            alt={alt}
            draggable={false}
            onError={() => setErroredSource(resolvedImageUrl)}
            className="w-full h-full object-contain p-2 select-none"
          />
        )
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-sky-800 p-4 text-center">
          <Sparkles className="w-10 h-10 mb-2 text-sky-600" />
          <span className="font-black text-sm">Gambar tidak tersedia</span>
        </div>
      )}
    </div>
  );
};

interface BubbleIconButtonProps {
  iconKey: string;
  label: string;
  onClick: () => void;
  sizeClass?: string;
  dimmed?: boolean;
}

const BubbleIconButton: React.FC<BubbleIconButtonProps> = ({
  iconKey,
  label,
  onClick,
  sizeClass = 'w-11 h-11 md:w-12 md:h-12',
  dimmed = false,
}) => {
  const iconUrl = getAssetUrl(iconKey);
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`pwm-bubble-btn relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-white ${sizeClass} ${
        dimmed ? 'opacity-65 grayscale-[35%]' : ''
      }`}
    >
      {iconUrl ? (
        <img src={iconUrl} alt={label} draggable={false} className="w-full h-full object-contain" />
      ) : (
        <span className="w-full h-full rounded-full bg-sky-500 border-2 border-white text-white font-black text-xs flex items-center justify-center">
          {label.slice(0, 2)}
        </span>
      )}
    </button>
  );
};

interface FrameActionButtonProps {
  frameKey: string;
  label: string;
  onClick: () => void;
  showPlayGlyph?: boolean;
  className?: string;
  textClassName?: string;
}

const FrameActionButton: React.FC<FrameActionButtonProps> = ({
  frameKey,
  label,
  onClick,
  showPlayGlyph = false,
  className = 'w-44 sm:w-48 lg:w-56',
  textClassName = 'text-base md:text-lg',
}) => {
  const frameUrl = getAssetUrl(frameKey);
  const playGlyphUrl = showPlayGlyph ? getAssetUrl(ICON_ASSETS.playGlyph) : '';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`pwm-frame-btn aspect-[2064/1152] -my-4 px-5 focus:outline-none focus-visible:ring-4 focus-visible:ring-white ${className}`}
    >
      {frameUrl ? (
        <img
          src={frameUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />
      ) : (
        <span className="absolute inset-1 rounded-full bg-emerald-500 border-4 border-white" />
      )}
      <span
        className={`relative z-10 flex items-center justify-center gap-1.5 font-kid-display font-black tracking-wide text-white text-center leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)] ${textClassName}`}
      >
        {playGlyphUrl && (
          <img
            src={playGlyphUrl}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="w-[1.45em] h-[1.45em] -ml-1.5 object-contain pointer-events-none shrink-0"
          />
        )}
        <span>{label}</span>
      </span>
    </button>
  );
};

const DEFAULT_BG_BY_SCREEN: Record<GameScreen, BackgroundId> = {
  students: 'bg-1.webp',
  dashboard: 'bg-1.webp',
  category: 'bg-2.webp',
  instructions: 'bg-3.webp',
  playing: 'bg-4.webp',
  result: 'bg-5.webp',
};

type ExitDestination = 'students' | 'category' | 'dashboard' | 'menu' | null;

export const PictureWordMatchGame: React.FC = () => {
  const navigate = useNavigate();
  const { sessionId, currentTurnIndex, recordParticipantScore } = useGameSession();

  const [screen, setScreen] = useState<GameScreen>('students');
  const [selectedStudent, setSelectedStudent] = useState<StudentPlayer | null>(null);
  const [roundHistory, setRoundHistory] = useState<StudentRoundRecord[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<AnimalCategoryId>('pets');
  const [enteredFromCategory, setEnteredFromCategory] = useState(false);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [learnedAnimals, setLearnedAnimals] = useState<WordMatchItem[]>([]);

  const [wrongOptions, setWrongOptions] = useState<string[]>([]);
  const [questionSolved, setQuestionSolved] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [lastWrongWord, setLastWrongWord] = useState<string | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [autoPlayAnimalSound, setAutoPlayAnimalSound] = useState(true);
  const [animalAudioStatus, setAnimalAudioStatus] = useState<AnimalSoundPlaybackState>('ended');
  const [customBackground, setCustomBackground] = useState<BackgroundId | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmExit, setConfirmExit] = useState<ExitDestination>(null);

  const scoreRecordedRef = useRef(false);
  const roundSavedRef = useRef(false);
  const solvedRef = useRef(false);
  const nextLockRef = useRef(false);
  const roundKeyRef = useRef(0);
  const lastPlayedQuestionKeyRef = useRef<string | null>(null);
  const roundStartTimeRef = useRef<number | null>(null);
  const wrongAttemptsRef = useRef(0);
  const questionWrongSetRef = useRef<Set<string>>(new Set());

  const [studentRoster, setStudentRoster] = useState<StudentPlayer[]>(() =>
    MOCK_STUDENTS.map((item) => ({ id: item.id, name: item.name, isMock: true })),
  );
  const [activeAnimals, setActiveAnimals] = useState<WordMatchItem[]>(ANIMALS_DATA);

  useEffect(() => {
    let active = true;
    fetchKioskStudents().then((kioskList) => {
      if (!active || !kioskList || kioskList.length === 0) return;
      setStudentRoster(
        kioskList.map((item, idx) => ({
          id: item.id,
          name: item.nickname || `Siswa ${idx + 1}`,
          isMock: false,
        })),
      );
    });
    fetchKioskPictureWordMatchQuestions().then((customList) => {
      if (!active || customList.length === 0) return;
      setActiveAnimals(mergeAnimalBankWithCustomQuestions(customList, ANIMALS_DATA));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setBackgroundMusicEnabled(musicEnabled);
  }, [musicEnabled]);

  useEffect(() => {
    return () => {
      setBackgroundMusicEnabled(false);
      stopAllAudio();
    };
  }, []);

  const dynamicCategories: AnimalCategory[] = useMemo(
    () => buildDynamicAnimalCategories(activeAnimals, POINTS_PER_CORRECT),
    [activeAnimals],
  );

  const activeAnimalsByWord = useMemo(() => {
    const map = new Map<string, WordMatchItem>();
    for (const item of activeAnimals) {
      const key = item.word.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, item);
      }
    }
    return map;
  }, [activeAnimals]);

  const selectedCategory: AnimalCategory = useMemo(
    () =>
      dynamicCategories.find((cat) => cat.id === selectedCategoryId) ?? dynamicCategories[0],
    [dynamicCategories, selectedCategoryId],
  );

  const activeBackgroundId: BackgroundId = customBackground ?? DEFAULT_BG_BY_SCREEN[screen];
  const activeBackgroundUrl = getBackgroundAssetUrl('games', activeBackgroundId);

  const currentQuestion: QuizQuestion | undefined = questions[currentIndex];
  const currentAnimalHasAudio = currentQuestion
    ? Boolean(resolveAnimalSoundUrl(currentQuestion.animal))
    : false;
  const maxScore = (questions.length || selectedCategory.questionCount) * POINTS_PER_CORRECT;

  const dashboardShowcase = useMemo(
    () => [ANIMALS_DATA[0], ANIMALS_DATA[16], ANIMALS_DATA[10], ANIMALS_DATA[25]],
    [],
  );

  // Automatically trigger animal sound once whenever a new question appears
  useEffect(() => {
    if (screen !== 'playing' || !currentQuestion) {
      lastPlayedQuestionKeyRef.current = null;
      stopAnimalSound();
      return;
    }

    const questionKey = `${roundKeyRef.current}:${currentIndex}:${currentQuestion.animal.id}`;
    if (lastPlayedQuestionKeyRef.current === questionKey) {
      return;
    }
    lastPlayedQuestionKeyRef.current = questionKey;

    if (soundEnabled && autoPlayAnimalSound) {
      playAnimalSound(currentQuestion.animal, true, setAnimalAudioStatus);
    } else {
      stopAnimalSound();
    }
  }, [autoPlayAnimalSound, currentIndex, currentQuestion, screen, soundEnabled]);

  const handleToggleSound = () => {
    unlockAudioPlayback();
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playClickSound(true);
      speakText('Suara aktif', 'id-ID', true);
    } else {
      stopAllAudio();
      setAnimalAudioStatus('ended');
    }
  };

  const handleToggleMusic = () => {
    unlockAudioPlayback();
    const next = !musicEnabled;
    setMusicEnabled(next);
    playClickSound(soundEnabled);
  };

  const resetProgressState = () => {
    stopAllAudio();
    setAnimalAudioStatus('ended');
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setFirstTryCount(0);
    setLearnedAnimals([]);
    setWrongOptions([]);
    setQuestionSolved(false);
    setFeedback(null);
    setLastWrongWord(null);
    setConfirmExit(null);
    scoreRecordedRef.current = false;
    roundSavedRef.current = false;
    solvedRef.current = false;
    nextLockRef.current = false;
    lastPlayedQuestionKeyRef.current = null;
    roundStartTimeRef.current = null;
    wrongAttemptsRef.current = 0;
    questionWrongSetRef.current.clear();
  };

  const startRound = (categoryId: AnimalCategoryId) => {
    unlockAudioPlayback();
    stopAllAudio();
    setAnimalAudioStatus('ended');
    const built = buildQuestionsForCategory(categoryId, activeAnimals);
    roundKeyRef.current += 1;
    lastPlayedQuestionKeyRef.current = null;
    roundStartTimeRef.current = Date.now();
    wrongAttemptsRef.current = 0;
    questionWrongSetRef.current.clear();
    setSelectedCategoryId(categoryId);
    setQuestions(built);
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setFirstTryCount(0);
    setLearnedAnimals([]);
    setWrongOptions([]);
    setQuestionSolved(false);
    setFeedback(null);
    setLastWrongWord(null);
    setConfirmExit(null);
    scoreRecordedRef.current = false;
    roundSavedRef.current = false;
    solvedRef.current = false;
    nextLockRef.current = false;
    setScreen('playing');
  };

  const handleSelectCategory = (categoryId: AnimalCategoryId) => {
    playClickSound(soundEnabled);
    setSelectedCategoryId(categoryId);
    setEnteredFromCategory(true);
    setScreen('instructions');
  };

  const handleSelectOption = (option: string) => {
    if (
      !currentQuestion ||
      solvedRef.current ||
      questionSolved ||
      wrongOptions.includes(option) ||
      questionWrongSetRef.current.has(option)
    ) {
      return;
    }

    stopAnimalSound();
    // Pronounce EVERY clicked animal option in clear English (right or wrong)
    speakAnimalWord(option, soundEnabled);

    if (option === currentQuestion.animal.word) {
      solvedRef.current = true;
      setQuestionSolved(true);
      setScore((prev) => prev + POINTS_PER_CORRECT);
      setCorrectCount((prev) => prev + 1);
      if (wrongOptions.length === 0) {
        setFirstTryCount((prev) => prev + 1);
      }
      setLearnedAnimals((prev) =>
        prev.some((item) => item.id === currentQuestion.animal.id)
          ? prev
          : [...prev, currentQuestion.animal],
      );
      setFeedback('correct');
      setLastWrongWord(null);
      playCorrectSound(soundEnabled);
    } else {
      questionWrongSetRef.current.add(option);
      wrongAttemptsRef.current += 1;
      setWrongOptions((prev) => [...prev, option]);
      setLastWrongWord(option);
      setFeedback('wrong');
      playWrongSound(soundEnabled);
    }
  };

  const handleRetryWrong = () => {
    playClickSound(soundEnabled);
    setFeedback(null);
  };

  const totalQuestionsInRound = questions.length || selectedCategory.questionCount;
  const accuracyRatio = totalQuestionsInRound > 0 ? firstTryCount / totalQuestionsInRound : 0;
  const earnedStars =
    correctCount === 0
      ? 0
      : accuracyRatio >= 0.8 || correctCount === totalQuestionsInRound
        ? 3
        : accuracyRatio >= 0.4
          ? 2
          : 1;

  const handleNextQuestion = () => {
    if (nextLockRef.current || !solvedRef.current) {
      return;
    }
    nextLockRef.current = true;
    stopAllAudio();
    playClickSound(soundEnabled);
    const nextIndex = currentIndex + 1;
    if (nextIndex >= questions.length) {
      setFeedback(null);
      setScreen('result');
      playFinishSound(soundEnabled);
      speakText('Selamat! Kamu sudah menyelesaikan permainan!', 'id-ID', soundEnabled);
      if (sessionId && !scoreRecordedRef.current) {
        scoreRecordedRef.current = true;
        recordParticipantScore(currentTurnIndex, score);
      }
      if (selectedStudent && !roundSavedRef.current) {
        roundSavedRef.current = true;
        const durationSeconds = roundStartTimeRef.current
          ? Math.max(1, Math.round((Date.now() - roundStartTimeRef.current) / 1000))
          : 1;
        const missCount = wrongAttemptsRef.current;
        roundStartTimeRef.current = null;

        setRoundHistory((prev) => [
          ...prev,
          {
            studentId: selectedStudent.id,
            studentName: selectedStudent.name,
            categoryName: selectedCategory.name,
            score,
            maxScore,
            correctCount,
            totalQuestions: questions.length,
            stars: earnedStars,
          },
        ]);

        if (!selectedStudent.isMock) {
          void submitKioskGameResult({
            gameSlug: 'picture-word-match',
            mode: 'INDIVIDUAL',
            durationSeconds,
            players: [
              {
                studentId: selectedStudent.id,
                score,
                correctCount,
                missCount,
              },
            ],
          });
        }
      }
      return;
    }

    setCurrentIndex(nextIndex);
    setWrongOptions([]);
    questionWrongSetRef.current.clear();
    solvedRef.current = false;
    nextLockRef.current = false;
    setQuestionSolved(false);
    setFeedback(null);
    setLastWrongWord(null);
  };

  const handleNextStudentQueue = () => {
    playClickSound(soundEnabled);
    resetProgressState();
    setSelectedStudent(null);
    setScreen('students');
  };

  const executeExit = (destination: ExitDestination) => {
    stopAllAudio();
    setFeedback(null);
    setConfirmExit(null);
    if (destination === 'menu') {
      navigate('/game-center');
    } else if (destination === 'students') {
      resetProgressState();
      setScreen('students');
    } else if (destination === 'category') {
      setScreen('category');
    } else if (destination === 'dashboard') {
      setScreen('dashboard');
    }
  };

  const handleHomeButton = () => {
    playClickSound(soundEnabled);
    if (screen === 'playing') {
      setConfirmExit('dashboard');
      return;
    }
    if (screen === 'dashboard') {
      executeExit('menu');
    } else {
      executeExit('dashboard');
    }
  };

  const handleBackButton = () => {
    playClickSound(soundEnabled);
    if (screen === 'students') {
      executeExit('menu');
    } else if (screen === 'dashboard') {
      executeExit('students');
    } else if (screen === 'category') {
      executeExit('students');
    } else if (screen === 'instructions') {
      setFeedback(null);
      setScreen(enteredFromCategory ? 'category' : 'students');
    } else if (screen === 'playing') {
      setConfirmExit('category');
    } else if (screen === 'result') {
      executeExit('category');
    }
  };

  return (
    <div
      data-testid="picture-word-match-root"
      onPointerDown={unlockAudioPlayback}
      className="pwm-fullscreen-shell font-kid-body"
    >
      {/* Full-bleed underwater background covering 100% of 4K/IFP screen */}
      {activeBackgroundUrl && (
        <img
          src={activeBackgroundUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      <div className="pwm-stage">
        {/* Top Header Bar aligned with Belajar Menulis HUD */}
        <header className="relative z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center justify-self-start gap-1.5 sm:gap-2">
            <BubbleIconButton
              iconKey={ICON_ASSETS.home}
              label={screen === 'dashboard' ? 'Kembali ke Menu Game' : 'Dashboard Game'}
              onClick={handleHomeButton}
              sizeClass="pwm-bubble-size"
            />
            <BubbleIconButton
              iconKey={ICON_ASSETS.back}
              label={screen === 'students' ? 'Kembali ke Menu Game' : 'Kembali'}
              onClick={handleBackButton}
              sizeClass="pwm-bubble-size"
            />
          </div>

          {/* Center Glossy Title Plaque (frame-tittle.webp) */}
          <div className="pwm-title-banner justify-self-center">
            {getAssetUrl(DECORATION_ASSETS.titleFrame) && (
              <img
                src={getAssetUrl(DECORATION_ASSETS.titleFrame)}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="w-[100%] h-[215%] max-w-none shrink-0 object-contain drop-shadow-xl pointer-events-none"
              />
            )}
            <h1
              className="font-kid-display pointer-events-none absolute inset-0 flex items-center justify-center px-5 text-center font-bold tracking-wide text-white truncate"
              style={{
                fontSize: 'clamp(14px, 1.55 * var(--pwm-u), 54px)',
                textShadow: '0 3px 0 #1e3a8a, 0 5px 12px rgba(15, 23, 42, 0.45)',
              }}
            >
              {screen === 'students'
                ? 'Daftar Murid'
                : screen === 'category'
                  ? 'Pilih Hewan'
                  : screen === 'instructions'
                    ? 'Petunjuk'
                    : screen === 'playing'
                      ? selectedCategory.name
                      : screen === 'result'
                        ? 'Hasil'
                        : 'Animals World'}
            </h1>
          </div>

          <div className="flex items-center justify-self-end gap-1 sm:gap-2 shrink-0">
            <BubbleIconButton
              iconKey={soundEnabled ? ICON_ASSETS.soundOn : ICON_ASSETS.soundOff}
              label={soundEnabled ? 'Suara ON (Klik untuk matikan)' : 'Suara OFF (Klik untuk nyalakan)'}
              onClick={handleToggleSound}
              sizeClass="pwm-bubble-size"
            />
            <BubbleIconButton
              iconKey={ICON_ASSETS.music}
              label={musicEnabled ? 'Matikan Musik' : 'Nyalakan Musik'}
              onClick={handleToggleMusic}
              dimmed={!musicEnabled}
              sizeClass="pwm-bubble-size"
            />
            <BubbleIconButton
              iconKey={ICON_ASSETS.settings}
              label="Pengaturan"
              onClick={() => {
                playClickSound(soundEnabled);
                setShowSettings(true);
              }}
              sizeClass="pwm-bubble-size"
            />
            <BubbleIconButton
              iconKey={ICON_ASSETS.studentList}
              label="Daftar Murid"
              onClick={() => {
                playClickSound(soundEnabled);
                if (screen === 'playing') {
                  setConfirmExit('students');
                } else {
                  setScreen('students');
                }
              }}
              sizeClass="pwm-bubble-size"
            />
          </div>
        </header>

        {/* Main Content Area */}
        <div
          className="relative z-10 flex-1 min-h-0 flex items-center justify-center"
          style={{ marginBlock: 'clamp(8px, 0.9 * var(--pwm-u), 34px)' }}
        >
          {/* S. PEMILIHAN NAMA SISWA & ANTREAN */}
          {screen === 'students' && (
            <StudentSelectScreen
              students={studentRoster}
              selectedStudent={selectedStudent}
              roundHistory={roundHistory}
              framePlayUrl={getAssetUrl(ICON_ASSETS.framePlay)}
              onSelectStudent={(student) => {
                unlockAudioPlayback();
                playClickSound(soundEnabled);
                setSelectedStudent(student);
              }}
              onClearSelectedStudent={() => {
                playClickSound(soundEnabled);
                setSelectedStudent(null);
              }}
              onConfirmStart={() => {
                if (!selectedStudent) return;
                unlockAudioPlayback();
                playClickSound(soundEnabled);
                setScreen('category');
              }}
              onResetQueue={() => {
                playClickSound(soundEnabled);
                setRoundHistory([]);
                setSelectedStudent(null);
              }}
              onOpenInstructions={() => {
                playClickSound(soundEnabled);
                setEnteredFromCategory(false);
                setScreen('instructions');
              }}
            />
          )}

          {/* A. DASHBOARD GAME */}
          {screen === 'dashboard' && (
            <div
              className="pwm-glass-panel pwm-pop w-full h-full flex flex-col justify-between items-center text-center"
              style={{
                padding: 'clamp(14px, 1.8 * var(--pwm-u), 64px) clamp(16px, 2.5 * var(--pwm-u), 88px)',
              }}
            >
              <div
                className="grid grid-cols-2 sm:grid-cols-4 w-full my-auto"
                style={{
                  gap: 'clamp(10px, 1.3 * var(--pwm-u), 44px)',
                  maxWidth: 'min(92%, calc(56 * var(--pwm-u)))',
                }}
              >
                {dashboardShowcase.map((animal, idx) => (
                  <div
                    key={animal.id}
                    className={`flex flex-col items-center bg-white/90 border-2 border-white shadow-md ${
                      idx % 2 === 0 ? 'pwm-float' : ''
                    }`}
                    style={{
                      borderRadius: 'clamp(16px, 1.5 * var(--pwm-u), 52px)',
                      padding: 'clamp(6px, 0.7 * var(--pwm-u), 24px)',
                    }}
                  >
                    <AnimalPortrait
                      assetKey={animal.assetKey}
                      alt={animal.translation}
                      crop={animal.crop}
                      className="w-full"
                    />
                    <span
                      className="mt-1.5 rounded-full bg-sky-600 text-white font-kid-display font-bold tracking-wide shadow"
                      style={{
                        padding: 'clamp(2px, 0.25 * var(--pwm-u), 10px) clamp(10px, 0.9 * var(--pwm-u), 32px)',
                        fontSize: 'clamp(11px, 1 * var(--pwm-u), 36px)',
                      }}
                    >
                      {animal.word}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <h2
                  className="font-kid-display font-black text-sky-950"
                  style={{ fontSize: 'clamp(20px, 2.2 * var(--pwm-u), 78px)', lineHeight: 1.15 }}
                >
                  Picture Word Match
                </h2>
                <p
                  className="font-bold text-sky-700 mt-0.5"
                  style={{ fontSize: 'clamp(12px, 1.1 * var(--pwm-u), 40px)' }}
                >
                  Tebak nama hewan dalam Bahasa Inggris!
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                <FrameActionButton
                  frameKey={ICON_ASSETS.framePlay}
                  label="Main!"
                  showPlayGlyph
                  onClick={() => {
                    unlockAudioPlayback();
                    playClickSound(soundEnabled);
                    setScreen(selectedStudent ? 'category' : 'students');
                  }}
                  textClassName="text-[clamp(16px,1.5*var(--pwm-u),54px)]"
                />
                <FrameActionButton
                  frameKey={ICON_ASSETS.frameNext}
                  label="Petunjuk"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setEnteredFromCategory(false);
                    setScreen('instructions');
                  }}
                  textClassName="text-[clamp(14px,1.35*var(--pwm-u),48px)]"
                />
              </div>
            </div>
          )}

          {/* B. PILIHAN KATEGORI HEWAN */}
          {screen === 'category' && (
            <div
              className="pwm-glass-panel pwm-pop w-full h-full flex flex-col justify-between"
              style={{
                padding: 'clamp(12px, 1.5 * var(--pwm-u), 56px) clamp(16px, 2 * var(--pwm-u), 72px)',
              }}
            >
              <div className="text-center shrink-0">
                <h2
                  className="font-kid-display font-black text-sky-950"
                  style={{ fontSize: 'clamp(18px, 2.05 * var(--pwm-u), 74px)', lineHeight: 1.1 }}
                >
                  Pilih Kategori Hewan
                </h2>
              </div>

              <div
                className="flex-1 min-h-0 flex flex-col justify-center mt-1"
                style={{ gap: 'clamp(8px, 1 * var(--pwm-u), 34px)' }}
              >
                {(() => {
                  const allCat = dynamicCategories[0];
                  return (
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(allCat.id)}
                      className="w-full bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 hover:brightness-105 text-white border-3 border-white shadow-lg flex items-center justify-between gap-3 transition-transform active:scale-[0.99] text-left cursor-pointer"
                      style={{
                        borderRadius: 'clamp(16px, 1.4 * var(--pwm-u), 48px)',
                        padding: 'clamp(8px, 0.85 * var(--pwm-u), 30px) clamp(14px, 1.4 * var(--pwm-u), 48px)',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <AnimalPortrait
                          assetKey={allCat.previewAssetKey}
                          alt={allCat.name}
                          crop={allCat.previewCrop}
                          className="w-[clamp(48px,5.2*var(--pwm-u),190px)] shrink-0 rounded-xl border-2"
                        />
                        <div className="min-w-0 flex items-center gap-2.5 flex-wrap">
                          <span
                            className="font-kid-display font-black"
                            style={{ fontSize: 'clamp(15px, 1.55 * var(--pwm-u), 56px)' }}
                          >
                            {allCat.name}
                          </span>
                          <span
                            className="rounded-full bg-amber-300 text-amber-950 font-black"
                            style={{
                              padding: 'clamp(2px, 0.2 * var(--pwm-u), 8px) clamp(10px, 0.85 * var(--pwm-u), 28px)',
                              fontSize: 'clamp(10px, 0.88 * var(--pwm-u), 32px)',
                            }}
                          >
                            {allCat.questionCount} Soal
                          </span>
                        </div>
                      </div>
                      <img
                        src={getAssetUrl(ICON_ASSETS.play)}
                        alt="Main"
                        className="shrink-0 object-contain"
                        style={{
                          width: 'clamp(36px, 3.6 * var(--pwm-u), 130px)',
                          height: 'clamp(36px, 3.6 * var(--pwm-u), 130px)',
                        }}
                      />
                    </button>
                  );
                })()}

                <div
                  className="grid grid-cols-2 sm:grid-cols-3"
                  style={{ gap: 'clamp(8px, 0.95 * var(--pwm-u), 32px)' }}
                >
                  {dynamicCategories.slice(1).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className="bg-white hover:bg-sky-50/90 border-2 sm:border-3 border-white shadow-md flex items-center gap-2.5 text-left transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                      style={{
                        borderRadius: 'clamp(16px, 1.4 * var(--pwm-u), 48px)',
                        padding: 'clamp(8px, 0.9 * var(--pwm-u), 32px) clamp(10px, 1.1 * var(--pwm-u), 38px)',
                      }}
                    >
                      <AnimalPortrait
                        assetKey={cat.previewAssetKey}
                        alt={cat.name}
                        crop={cat.previewCrop}
                        className="w-[clamp(44px,4.8*var(--pwm-u),174px)] shrink-0 rounded-xl border-2"
                      />
                      <div className="min-w-0 flex-1">
                        <span
                          className="font-kid-display block font-black text-sky-950 leading-tight truncate"
                          style={{ fontSize: 'clamp(13px, 1.28 * var(--pwm-u), 46px)' }}
                        >
                          {cat.name}
                        </span>
                        <span
                          className="block font-bold text-sky-700 truncate"
                          style={{ fontSize: 'clamp(10px, 0.85 * var(--pwm-u), 30px)' }}
                        >
                          {cat.indonesianLabel}
                        </span>
                        <span
                          className={`inline-block mt-1 rounded-full bg-gradient-to-r ${cat.badgeColor} text-white font-black`}
                          style={{
                            padding: 'clamp(2px, 0.18 * var(--pwm-u), 6px) clamp(8px, 0.7 * var(--pwm-u), 24px)',
                            fontSize: 'clamp(10px, 0.8 * var(--pwm-u), 28px)',
                          }}
                        >
                          {cat.questionCount} Soal
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* C. HALAMAN PETUNJUK */}
          {screen === 'instructions' && (
            <div
              className="pwm-glass-panel pwm-pop w-full h-full flex flex-col justify-between"
              style={{
                padding: 'clamp(14px, 1.7 * var(--pwm-u), 60px) clamp(16px, 2.2 * var(--pwm-u), 76px)',
              }}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2
                  className="font-kid-display font-black text-sky-950"
                  style={{ fontSize: 'clamp(18px, 2 * var(--pwm-u), 74px)' }}
                >
                  {enteredFromCategory
                    ? `${selectedCategory.name} (${selectedCategory.questionCount} Soal)`
                    : 'Cara Bermain'}
                </h2>

                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'Petunjuk bermain. Satu, pilih hewan. Dua, lihat gambar dan dengar suara. Tiga, pilih nama bahasa Inggris. Empat, benar dapat sepuluh poin. Lima, selesaikan semua soal.',
                      'id-ID',
                      soundEnabled,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 hover:bg-amber-200 border-2 border-white text-amber-950 font-black shadow active:scale-95 cursor-pointer"
                  style={{
                    padding: 'clamp(4px, 0.4 * var(--pwm-u), 14px) clamp(12px, 1.1 * var(--pwm-u), 36px)',
                    fontSize: 'clamp(11px, 0.95 * var(--pwm-u), 34px)',
                  }}
                >
                  <Volume2 className="w-[1.2em] h-[1.2em]" />
                  <span>Dengar</span>
                </button>
              </div>

              <ol
                className="grid grid-cols-1 sm:grid-cols-2 my-1"
                style={{ gap: 'clamp(8px, 0.95 * var(--pwm-u), 34px)' }}
              >
                {[
                  'Pilih kategori hewan.',
                  'Lihat gambar & dengar suara hewan.',
                  'Pilih nama hewan yang tepat.',
                  'Jawaban benar mendapat 10 poin.',
                  'Selesaikan semua soal!',
                ].map((stepText, idx) => (
                  <li
                    key={stepText}
                    className={`bg-white border-2 border-white shadow-sm flex items-center gap-3 ${
                      idx === 4 ? 'sm:col-span-2' : ''
                    }`}
                    style={{
                      borderRadius: 'clamp(16px, 1.2 * var(--pwm-u), 42px)',
                      padding: 'clamp(8px, 0.9 * var(--pwm-u), 32px) clamp(12px, 1.2 * var(--pwm-u), 42px)',
                    }}
                  >
                    <span
                      className="rounded-full bg-sky-500 text-white font-black flex items-center justify-center shrink-0"
                      style={{
                        width: 'clamp(28px, 2.5 * var(--pwm-u), 92px)',
                        height: 'clamp(28px, 2.5 * var(--pwm-u), 92px)',
                        fontSize: 'clamp(12px, 1.15 * var(--pwm-u), 40px)',
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span
                      className="font-bold text-sky-950 leading-snug"
                      style={{ fontSize: 'clamp(13px, 1.25 * var(--pwm-u), 46px)' }}
                    >
                      {stepText}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBackButton}
                  className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-sky-50 border-2 border-white text-sky-900 font-black shadow active:scale-95 cursor-pointer"
                  style={{
                    padding: 'clamp(6px, 0.55 * var(--pwm-u), 20px) clamp(14px, 1.3 * var(--pwm-u), 44px)',
                    fontSize: 'clamp(12px, 1 * var(--pwm-u), 36px)',
                  }}
                >
                  <img
                    src={getAssetUrl(ICON_ASSETS.previous)}
                    alt=""
                    className="w-[1.45em] h-[1.45em] object-contain"
                  />
                  <span>Kembali</span>
                </button>

                <FrameActionButton
                  frameKey={ICON_ASSETS.framePlay}
                  label="Mulai"
                  showPlayGlyph
                  onClick={() => {
                    unlockAudioPlayback();
                    playClickSound(soundEnabled);
                    if (!selectedStudent) {
                      setScreen('students');
                    } else if (enteredFromCategory) {
                      startRound(selectedCategoryId);
                    } else {
                      setScreen('category');
                    }
                  }}
                  textClassName="text-[clamp(16px,1.5*var(--pwm-u),54px)]"
                />
              </div>
            </div>
          )}

          {/* D. HALAMAN PERMAINAN */}
          {screen === 'playing' && currentQuestion && (
            <div
              className="pwm-glass-panel pwm-pop w-full h-full flex flex-col justify-between items-center relative"
              style={{
                padding: 'clamp(10px, 1.35 * var(--pwm-u), 48px) clamp(14px, 2 * var(--pwm-u), 72px)',
              }}
            >
              <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <AnimalPortrait
                    assetKey={currentQuestion.animal.assetKey}
                    imageUrl={currentQuestion.animal.imageUrl}
                    alt="Gambar Hewan"
                    crop={currentQuestion.animal.crop}
                    className="pwm-playing-portrait"
                  />
                  <button
                    type="button"
                    data-testid="pwm-animal-sound-btn"
                    onClick={() => {
                      unlockAudioPlayback();
                      if (!soundEnabled) return;
                      playAnimalSound(currentQuestion.animal, true, setAnimalAudioStatus);
                    }}
                    title={
                      !soundEnabled
                        ? 'Suara sedang dimatikan'
                        : currentAnimalHasAudio
                          ? `Dengarkan suara ${currentQuestion.animal.translation}`
                          : `Rekaman suara ${currentQuestion.animal.translation} belum tersedia di aset`
                    }
                    aria-label="Dengarkan suara hewan"
                    aria-disabled={!soundEnabled}
                    className={`absolute -right-3 -bottom-2.5 rounded-full border-3 border-white text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer ${
                      !soundEnabled
                        ? 'bg-slate-400 opacity-75'
                        : animalAudioStatus === 'blocked' || animalAudioStatus === 'error'
                          ? 'bg-amber-500 hover:bg-amber-400 ring-4 ring-amber-200 animate-pulse'
                          : animalAudioStatus === 'playing'
                            ? 'bg-emerald-500 hover:bg-emerald-400 ring-4 ring-emerald-200'
                            : 'bg-sky-500 hover:bg-sky-400'
                    }`}
                    style={{
                      width: 'clamp(36px, 3.6 * var(--pwm-u), 132px)',
                      height: 'clamp(36px, 3.6 * var(--pwm-u), 132px)',
                    }}
                  >
                    <Volume2 className="w-[52%] h-[52%]" />
                  </button>
                </div>

                {(animalAudioStatus === 'blocked' || animalAudioStatus === 'error') && soundEnabled && (
                  <span
                    role="status"
                    className="mt-1 px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold"
                    style={{ fontSize: 'clamp(10px, 0.85 * var(--pwm-u), 28px)' }}
                  >
                    {animalAudioStatus === 'blocked'
                      ? 'Ketuk tombol speaker biru untuk memutar suara hewan'
                      : 'Suara hewan gagal dimuat, ketuk tombol speaker untuk mencoba lagi'}
                  </span>
                )}

                <h2
                  className="font-kid-display pwm-question-heading font-black text-sky-950 text-center"
                  style={{ marginTop: 'clamp(8px, 1 * var(--pwm-u), 34px)' }}
                >
                  Apa nama hewan ini?
                </h2>
              </div>

              <div
                className="grid grid-cols-1 sm:grid-cols-3 w-full shrink-0"
                style={{
                  gap: 'clamp(10px, 1.25 * var(--pwm-u), 44px)',
                  maxWidth: 'min(96%, calc(78 * var(--pwm-u)))',
                }}
              >
                {currentQuestion.options.map((option) => {
                  const isWrongTried = wrongOptions.includes(option);
                  const isCorrectSolved = questionSolved && option === currentQuestion.animal.word;

                  return (
                    <button
                      key={option}
                      type="button"
                      data-testid={`pwm-option-${option.toLowerCase().replace(/\s+/g, '-')}`}
                      disabled={questionSolved || isWrongTried}
                      onClick={() => handleSelectOption(option)}
                      className={`pwm-option-btn font-black tracking-wide touch-target-large flex items-center justify-center ${
                        isCorrectSolved
                          ? 'pwm-option-btn-correct'
                          : isWrongTried
                            ? 'pwm-option-btn-wrong opacity-75 cursor-not-allowed'
                            : ''
                      }`}
                      style={{
                        gap: 'clamp(8px, 0.9 * var(--pwm-u), 32px)',
                        paddingInline: 'clamp(12px, 1.2 * var(--pwm-u), 42px)',
                        paddingBlock: 'clamp(8px, 0.85 * var(--pwm-u), 30px)',
                      }}
                    >
                      <AnimalSilhouette
                        word={option}
                        animalItem={activeAnimalsByWord.get(option.trim().toLowerCase())}
                      />
                      <span className="pwm-option-label mt-0.5 truncate">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* E & F. FEEDBACK BENAR / SALAH */}
              {feedback && (
                <div className="absolute inset-0 z-30 rounded-[inherit] bg-sky-950/35 backdrop-blur-[2px] flex items-center justify-center p-4">
                  <div
                    className={`pwm-pop w-full rounded-3xl border-4 border-white shadow-2xl text-center ${
                      feedback === 'correct'
                        ? 'bg-gradient-to-b from-emerald-50 to-teal-100 text-emerald-950'
                        : 'bg-gradient-to-b from-rose-50 to-amber-50 text-rose-950'
                    }`}
                    style={{
                      maxWidth: 'clamp(340px, 34 * var(--pwm-u), 1240px)',
                      padding: 'clamp(18px, 2 * var(--pwm-u), 72px)',
                    }}
                  >
                    <div className="flex justify-center mb-2">
                      {feedback === 'correct' ? (
                        <div
                          className="rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-4 border-white animate-bounce"
                          style={{
                            width: 'clamp(56px, 5 * var(--pwm-u), 180px)',
                            height: 'clamp(56px, 5 * var(--pwm-u), 180px)',
                          }}
                        >
                          <CheckCircle2 className="w-[62%] h-[62%]" />
                        </div>
                      ) : (
                        <div
                          className="rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg border-4 border-white"
                          style={{
                            width: 'clamp(56px, 5 * var(--pwm-u), 180px)',
                            height: 'clamp(56px, 5 * var(--pwm-u), 180px)',
                          }}
                        >
                          <XCircle className="w-[62%] h-[62%]" />
                        </div>
                      )}
                    </div>

                    {feedback === 'correct' ? (
                      <>
                        <h3
                          className="font-kid-display font-black text-emerald-800"
                          style={{ fontSize: 'clamp(22px, 2.2 * var(--pwm-u), 80px)' }}
                        >
                          Hebat! Jawaban kamu benar!
                        </h3>
                        <p
                          className="font-bold text-slate-700 mt-1"
                          style={{ fontSize: 'clamp(15px, 1.35 * var(--pwm-u), 48px)' }}
                        >
                          <span className="text-sky-700 font-black">
                            {currentQuestion.animal.word}
                          </span>{' '}
                          ({currentQuestion.animal.translation})
                        </p>
                        <div
                          className="inline-block mt-2 rounded-full bg-amber-300 text-amber-950 font-black border-2 border-white shadow"
                          style={{
                            padding: 'clamp(4px, 0.4 * var(--pwm-u), 14px) clamp(14px, 1.4 * var(--pwm-u), 48px)',
                            fontSize: 'clamp(13px, 1.15 * var(--pwm-u), 42px)',
                          }}
                        >
                          +10 Poin!
                        </div>
                        <div className="mt-5 flex justify-center">
                          <FrameActionButton
                            frameKey={ICON_ASSETS.framePlay}
                            label={currentIndex + 1 >= questions.length ? 'Lihat Hasil' : 'Lanjut'}
                            showPlayGlyph
                            onClick={handleNextQuestion}
                            textClassName="text-[clamp(15px,1.45*var(--pwm-u),52px)]"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <h3
                          className="font-kid-display font-black text-rose-700"
                          style={{ fontSize: 'clamp(22px, 2.2 * var(--pwm-u), 80px)' }}
                        >
                          Belum tepat, ayo coba lagi!
                        </h3>
                        <p
                          className="font-bold text-slate-700 mt-1"
                          style={{ fontSize: 'clamp(14px, 1.25 * var(--pwm-u), 44px)' }}
                        >
                          Bukan <span className="font-black">{lastWrongWord}</span>!
                        </p>
                        <div className="mt-5 flex justify-center">
                          <FrameActionButton
                            frameKey={ICON_ASSETS.frameNext}
                            label="Coba Lagi"
                            onClick={handleRetryWrong}
                            textClassName="text-[clamp(15px,1.45*var(--pwm-u),52px)]"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* G. HALAMAN HASIL */}
          {screen === 'result' && (
            <div
              data-testid="pwm-result-screen"
              className="pwm-glass-panel pwm-pop w-full h-full flex flex-col justify-between items-center text-center"
              style={{
                padding: 'clamp(12px, 1.4 * var(--pwm-u), 52px) clamp(16px, 2 * var(--pwm-u), 72px)',
              }}
            >
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-1">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <img
                      key={idx}
                      src={getAssetUrl(ICON_ASSETS.star)}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className={`object-contain drop-shadow transition-all ${
                        idx < earnedStars ? 'scale-105' : 'opacity-25 grayscale'
                      }`}
                      style={{
                        width: 'clamp(32px, 3.3 * var(--pwm-u), 116px)',
                        height: 'clamp(32px, 3.3 * var(--pwm-u), 116px)',
                      }}
                    />
                  ))}
                </div>
                <h2
                  className="font-kid-display font-black text-sky-950"
                  style={{ fontSize: 'clamp(18px, 2.05 * var(--pwm-u), 74px)' }}
                >
                  Hebat! Selesai!
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                  {selectedStudent && (
                    <span
                      data-testid="pwm-result-student-badge"
                      className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 text-white font-black border-2 border-white shadow"
                      style={{
                        padding: 'clamp(2px, 0.25 * var(--pwm-u), 10px) clamp(12px, 1.1 * var(--pwm-u), 36px)',
                        fontSize: 'clamp(11px, 0.95 * var(--pwm-u), 34px)',
                      }}
                    >
                      <img
                        src={getAssetUrl(
                          resolveStudentAvatarAssetKey(selectedStudent.name, selectedStudent.id),
                        )}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="w-[1.5em] h-[1.5em] object-contain"
                      />
                      <span>{selectedStudent.name}</span>
                    </span>
                  )}
                  <span
                    className="rounded-full bg-white/95 border border-sky-200 px-3 py-0.5 font-bold text-sky-900"
                    style={{ fontSize: 'clamp(11px, 0.92 * var(--pwm-u), 32px)' }}
                  >
                    {selectedCategory.name}
                  </span>
                </div>
              </div>

              <div
                className="grid grid-cols-3 w-full"
                style={{
                  gap: 'clamp(8px, 1 * var(--pwm-u), 36px)',
                  maxWidth: 'min(92%, calc(56 * var(--pwm-u)))',
                }}
              >
                <div
                  className="bg-white border-2 border-sky-100 shadow-sm"
                  style={{
                    borderRadius: 'clamp(16px, 1.3 * var(--pwm-u), 44px)',
                    padding: 'clamp(8px, 0.85 * var(--pwm-u), 30px)',
                  }}
                >
                  <span
                    className="block font-extrabold text-sky-700 uppercase"
                    style={{ fontSize: 'clamp(10px, 0.82 * var(--pwm-u), 28px)' }}
                  >
                    Skor
                  </span>
                  <span
                    className="block font-black text-sky-950 mt-0.5"
                    style={{ fontSize: 'clamp(18px, 2 * var(--pwm-u), 72px)' }}
                  >
                    {score}{' '}
                    <span
                      className="text-slate-400"
                      style={{ fontSize: 'clamp(11px, 0.95 * var(--pwm-u), 34px)' }}
                    >
                      / {maxScore}
                    </span>
                  </span>
                </div>
                <div
                  className="bg-white border-2 border-emerald-100 shadow-sm"
                  style={{
                    borderRadius: 'clamp(16px, 1.3 * var(--pwm-u), 44px)',
                    padding: 'clamp(8px, 0.85 * var(--pwm-u), 30px)',
                  }}
                >
                  <span
                    className="block font-extrabold text-emerald-700 uppercase"
                    style={{ fontSize: 'clamp(10px, 0.82 * var(--pwm-u), 28px)' }}
                  >
                    Benar
                  </span>
                  <span
                    className="block font-black text-emerald-700 mt-0.5"
                    style={{ fontSize: 'clamp(18px, 2 * var(--pwm-u), 72px)' }}
                  >
                    {correctCount}{' '}
                    <span
                      className="text-slate-400"
                      style={{ fontSize: 'clamp(11px, 0.95 * var(--pwm-u), 34px)' }}
                    >
                      / {totalQuestionsInRound}
                    </span>
                  </span>
                </div>
                <div
                  className="bg-white border-2 border-amber-100 shadow-sm"
                  style={{
                    borderRadius: 'clamp(16px, 1.3 * var(--pwm-u), 44px)',
                    padding: 'clamp(8px, 0.85 * var(--pwm-u), 30px)',
                  }}
                >
                  <span
                    className="block font-extrabold text-amber-700 uppercase"
                    style={{ fontSize: 'clamp(10px, 0.82 * var(--pwm-u), 28px)' }}
                  >
                    Hewan
                  </span>
                  <span
                    className="block font-black text-amber-600 mt-0.5"
                    style={{ fontSize: 'clamp(18px, 2 * var(--pwm-u), 72px)' }}
                  >
                    {learnedAnimals.length}
                  </span>
                </div>
              </div>

              <div
                className="w-full bg-white/85 rounded-2xl border-2 border-white overflow-y-auto"
                style={{
                  maxWidth: 'min(94%, calc(66 * var(--pwm-u)))',
                  maxHeight: 'clamp(76px, 9 * var(--pwm-u), 320px)',
                  padding: 'clamp(6px, 0.65 * var(--pwm-u), 24px)',
                }}
              >
                <div className="flex flex-wrap justify-center gap-2">
                  {learnedAnimals.map((animal) => (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => speakAnimalWord(animal.word, soundEnabled)}
                      title={`Dengarkan: ${animal.word}`}
                      className="flex items-center gap-2 bg-white hover:bg-sky-50 px-2.5 py-1 rounded-xl border border-sky-200 shadow-sm text-left transition-transform active:scale-95 cursor-pointer"
                    >
                      <AnimalPortrait
                        assetKey={animal.assetKey}
                        imageUrl={animal.imageUrl}
                        alt={animal.word}
                        crop={animal.crop}
                        className="w-[clamp(28px,2.8*var(--pwm-u),96px)] rounded-lg border"
                      />
                      <span
                        className="font-black text-sky-950"
                        style={{ fontSize: 'clamp(11px, 0.9 * var(--pwm-u), 32px)' }}
                      >
                        {animal.word}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1">
                <FrameActionButton
                  frameKey={ICON_ASSETS.framePlay}
                  label="Main Lagi"
                  showPlayGlyph
                  onClick={() => {
                    unlockAudioPlayback();
                    playClickSound(soundEnabled);
                    startRound(selectedCategoryId);
                  }}
                  textClassName="text-[clamp(13px,1.25*var(--pwm-u),44px)]"
                />
                <FrameActionButton
                  frameKey={ICON_ASSETS.frameNext}
                  label="Pilih Hewan"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setScreen('category');
                  }}
                  textClassName="text-[clamp(13px,1.2*var(--pwm-u),42px)]"
                />
                <button
                  type="button"
                  data-testid="pwm-btn-next-student"
                  onClick={handleNextStudentQueue}
                  aria-label="Siswa Berikutnya"
                  className="relative flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
                  style={{
                    width: 'clamp(204px, 20 * var(--pwm-u), 690px)',
                    height: 'clamp(62px, 6.2 * var(--pwm-u), 216px)',
                  }}
                >
                  {getAssetUrl(ICON_ASSETS.textboxBlue) ? (
                    <img
                      src={getAssetUrl(ICON_ASSETS.textboxBlue)}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="w-full h-full object-contain drop-shadow-md"
                    />
                  ) : (
                    <span className="w-full h-full rounded-full bg-amber-300 border-2 border-white" />
                  )}
                  <span
                    className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 font-kid-display font-bold text-white px-5"
                    style={{
                      top: '48.5%',
                      fontSize: 'clamp(11px, 0.98 * var(--pwm-u), 34px)',
                      textShadow: '0 2px 0 rgba(15, 23, 42, 0.65)',
                    }}
                  >
                    <Users className="w-[1.1em] h-[1.1em] shrink-0" />
                    <span>Siswa Berikutnya</span>
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Status Bar */}
        <footer className="relative z-20 flex items-center justify-between gap-4 shrink-0">
          <div className="pwm-status-pill rounded-full font-black tracking-wide">
            Skor: {score}
          </div>

          <div
            className="hidden sm:flex items-center gap-2 bg-white/92 rounded-full border-2 border-white text-sky-950 font-extrabold shadow"
            style={{
              padding: 'clamp(4px, 0.42 * var(--pwm-u), 16px) clamp(14px, 1.3 * var(--pwm-u), 46px)',
              fontSize: 'clamp(11px, 0.95 * var(--pwm-u), 34px)',
            }}
          >
            {selectedStudent && (
              <>
                <span className="text-sky-700 font-black">{selectedStudent.name}</span>
                <span>&bull;</span>
              </>
            )}
            {screen === 'playing' ? (
              <span>{selectedCategory.name}</span>
            ) : (
              <span>Picture Word Match</span>
            )}
          </div>

          <div className="pwm-status-pill rounded-full font-black tracking-wide">
            {screen === 'playing'
              ? `Soal: ${currentIndex + 1} / ${questions.length}`
              : screen === 'result'
                ? `${correctCount} / ${totalQuestionsInRound} Benar`
                : `${activeAnimals.length} Hewan`}
          </div>
        </footer>

        {/* Exit Confirmation Modal while Playing */}
        {confirmExit && (
          <div className="absolute inset-0 z-40 bg-sky-950/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="pwm-pop bg-gradient-to-b from-sky-50 to-cyan-100 rounded-3xl border-4 border-white shadow-2xl max-w-md w-full p-5 md:p-6 text-center">
              <h3 className="font-kid-display text-xl md:text-2xl font-black text-sky-950">
                Keluar dari Permainan?
              </h3>
              <p className="text-sm md:text-base font-bold text-slate-600 mt-1.5">
                Skor dan progres soal saat ini tidak akan disimpan jika kamu keluar sekarang.
              </p>
              <div className="flex items-center justify-center gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setConfirmExit(null);
                  }}
                  className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-black text-sm md:text-base border-2 border-white shadow active:scale-95 cursor-pointer"
                >
                  Lanjut Main
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    executeExit(confirmExit);
                  }}
                  className="px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-400 text-white font-black text-sm md:text-base border-2 border-white shadow active:scale-95 cursor-pointer"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="absolute inset-0 z-40 bg-sky-950/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="pwm-pop bg-gradient-to-b from-sky-50 to-cyan-100 rounded-3xl border-4 border-white shadow-2xl max-w-lg w-full p-5 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-kid-display text-xl md:text-2xl font-black text-sky-950">
                  Pengaturan Game
                </h3>
                <BubbleIconButton
                  iconKey={ICON_ASSETS.close}
                  label="Tutup Pengaturan"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setShowSettings(false);
                  }}
                  sizeClass="w-10 h-10"
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between bg-white rounded-2xl p-3 border-2 border-sky-100 cursor-pointer">
                  <span className="font-bold text-sky-950 text-sm md:text-base">
                    Efek Suara &amp; Pengucapan
                  </span>
                  <input
                    type="checkbox"
                    checked={soundEnabled}
                    onChange={handleToggleSound}
                    className="w-5 h-5 accent-sky-600"
                  />
                </label>

                <label className="flex items-center justify-between bg-white rounded-2xl p-3 border-2 border-sky-100 cursor-pointer">
                  <span className="font-bold text-sky-950 text-sm md:text-base">
                    Musik Latar Ceria
                  </span>
                  <input
                    type="checkbox"
                    checked={musicEnabled}
                    onChange={handleToggleMusic}
                    className="w-5 h-5 accent-sky-600"
                  />
                </label>

                <label className="flex items-center justify-between bg-white rounded-2xl p-3 border-2 border-sky-100 cursor-pointer">
                  <span className="font-bold text-sky-950 text-sm md:text-base">
                    Putar Suara Hewan Otomatis
                  </span>
                  <input
                    type="checkbox"
                    checked={autoPlayAnimalSound}
                    onChange={(e) => setAutoPlayAnimalSound(e.target.checked)}
                    className="w-5 h-5 accent-sky-600"
                  />
                </label>

                <div className="bg-white rounded-2xl p-3 border-2 border-sky-100">
                  <span className="block font-bold text-sky-950 text-sm mb-2">
                    Tema Latar Bawah Laut
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomBackground(null)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                        customBackground === null
                          ? 'bg-sky-500 text-white border-sky-600'
                          : 'bg-sky-50 text-sky-900 border-sky-200'
                      }`}
                    >
                      Otomatis (5 BG)
                    </button>
                    {GAME_BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setCustomBackground(bg.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                          customBackground === bg.id
                            ? 'bg-sky-500 text-white border-sky-600'
                            : 'bg-sky-50 text-sky-900 border-sky-200'
                        }`}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
