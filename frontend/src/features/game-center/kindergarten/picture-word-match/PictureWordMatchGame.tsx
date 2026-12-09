import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles, Star, Trophy, Volume2, XCircle } from 'lucide-react';
import { getAssetUrl, getBackgroundAssetUrl } from '@/utils/asset.util';
import { useGameSession } from '../../session-manager/useGameSession';
import { TurnCallBanner } from '../../session-manager/TurnCallBanner';
import {
  ANIMAL_CATEGORIES,
  ANIMALS_DATA,
  GAME_BACKGROUNDS,
  ICON_ASSETS,
  buildQuestionsForCategory,
} from './animals.data';
import {
  playClickSound,
  playCorrectSound,
  playFinishSound,
  playWrongSound,
  setBackgroundMusicEnabled,
  speakText,
  stopSpeech,
} from './sound.util';
import {
  AnimalCategory,
  AnimalCategoryId,
  AnimalCrop,
  BackgroundId,
  GameScreen,
  QuizQuestion,
  WordMatchItem,
} from './types';
import './picture-word-match.css';

const POINTS_PER_CORRECT = 10;

interface AnimalPortraitProps {
  assetKey: string;
  alt: string;
  crop: AnimalCrop;
  className?: string;
}

const AnimalPortrait: React.FC<AnimalPortraitProps> = ({ assetKey, alt, crop, className = '' }) => {
  const [erroredAssetKey, setErroredAssetKey] = useState<string | null>(null);
  const imageUrl = getAssetUrl(assetKey);
  const hasError = erroredAssetKey === assetKey;

  const widthPercent = (1 / crop.widthFrac) * 100;
  const leftPercent = (0.5 - crop.cx / crop.widthFrac) * 100;
  const topPercent = (0.5 - crop.cy * (0.75 / crop.widthFrac)) * 100;

  return (
    <div
      className={`pwm-animal-frame relative aspect-[4/3] overflow-hidden rounded-3xl select-none ${className}`}
    >
      {imageUrl && !hasError ? (
        <img
          src={imageUrl}
          alt={alt}
          draggable={false}
          onError={() => setErroredAssetKey(assetKey)}
          style={{
            position: 'absolute',
            width: `${widthPercent}%`,
            maxWidth: 'none',
            height: 'auto',
            left: `${leftPercent}%`,
            top: `${topPercent}%`,
            clipPath: crop.clipInset ? `inset(${crop.clipInset})` : undefined,
          }}
        />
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
  className?: string;
  textClassName?: string;
}

const FrameActionButton: React.FC<FrameActionButtonProps> = ({
  frameKey,
  label,
  onClick,
  className = 'w-44 sm:w-48 lg:w-56',
  textClassName = 'text-base md:text-lg',
}) => {
  const frameUrl = getAssetUrl(frameKey);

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
        className={`relative z-10 flex items-center justify-center font-black tracking-wide text-white text-center leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)] ${textClassName}`}
      >
        {label}
      </span>
    </button>
  );
};

const DEFAULT_BG_BY_SCREEN: Record<GameScreen, BackgroundId> = {
  dashboard: 'bg-1.webp',
  category: 'bg-2.webp',
  instructions: 'bg-3.webp',
  playing: 'bg-4.webp',
  result: 'bg-5.webp',
};

type ExitDestination = 'category' | 'dashboard' | 'menu' | null;

export const PictureWordMatchGame: React.FC = () => {
  const navigate = useNavigate();
  const { sessionId, mode, currentTurnIndex, recordParticipantScore } = useGameSession();

  const [screen, setScreen] = useState<GameScreen>('dashboard');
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
  const [autoSpeakWord, setAutoSpeakWord] = useState(true);
  const [customBackground, setCustomBackground] = useState<BackgroundId | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmExit, setConfirmExit] = useState<ExitDestination>(null);

  const scoreRecordedRef = useRef(false);
  const solvedRef = useRef(false);
  const nextLockRef = useRef(false);

  useEffect(() => {
    setBackgroundMusicEnabled(musicEnabled);
  }, [musicEnabled]);

  useEffect(() => {
    return () => {
      setBackgroundMusicEnabled(false);
      stopSpeech();
    };
  }, []);

  const selectedCategory: AnimalCategory = useMemo(
    () =>
      ANIMAL_CATEGORIES.find((cat) => cat.id === selectedCategoryId) ?? ANIMAL_CATEGORIES[0],
    [selectedCategoryId],
  );

  const activeBackgroundId: BackgroundId = customBackground ?? DEFAULT_BG_BY_SCREEN[screen];
  const activeBackgroundUrl = getBackgroundAssetUrl('games', activeBackgroundId);

  const currentQuestion: QuizQuestion | undefined = questions[currentIndex];
  const maxScore = (questions.length || selectedCategory.questionCount) * POINTS_PER_CORRECT;

  const dashboardShowcase = useMemo(
    () => [ANIMALS_DATA[0], ANIMALS_DATA[16], ANIMALS_DATA[10], ANIMALS_DATA[25]],
    [],
  );

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playClickSound(true);
      speakText('Suara aktif', 'id-ID', true);
    } else {
      stopSpeech();
    }
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    playClickSound(soundEnabled);
  };

  const startRound = (categoryId: AnimalCategoryId) => {
    const built = buildQuestionsForCategory(categoryId);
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
    solvedRef.current = false;
    nextLockRef.current = false;
    setScreen('playing');
    if (autoSpeakWord) {
      speakText('Apa nama hewan ini?', 'id-ID', soundEnabled);
    }
  };

  const handleSelectCategory = (categoryId: AnimalCategoryId) => {
    playClickSound(soundEnabled);
    setSelectedCategoryId(categoryId);
    setEnteredFromCategory(true);
    setScreen('instructions');
  };

  const handleSelectOption = (option: string) => {
    if (!currentQuestion || solvedRef.current || questionSolved || wrongOptions.includes(option)) {
      return;
    }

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
      if (autoSpeakWord) {
        speakText(currentQuestion.animal.word, 'en-US', soundEnabled);
      }
    } else {
      setWrongOptions((prev) => [...prev, option]);
      setLastWrongWord(option);
      setFeedback('wrong');
      playWrongSound(soundEnabled);
      speakText('Belum tepat, ayo coba lagi!', 'id-ID', soundEnabled);
    }
  };

  const handleRetryWrong = () => {
    playClickSound(soundEnabled);
    setFeedback(null);
  };

  const handleNextQuestion = () => {
    if (nextLockRef.current || !solvedRef.current) {
      return;
    }
    nextLockRef.current = true;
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
      return;
    }

    setCurrentIndex(nextIndex);
    setWrongOptions([]);
    solvedRef.current = false;
    nextLockRef.current = false;
    setQuestionSolved(false);
    setFeedback(null);
    setLastWrongWord(null);
    if (autoSpeakWord) {
      speakText('Apa nama hewan ini?', 'id-ID', soundEnabled);
    }
  };

  const executeExit = (destination: ExitDestination) => {
    stopSpeech();
    setFeedback(null);
    setConfirmExit(null);
    if (destination === 'menu') {
      navigate('/game-center');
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
    if (screen === 'dashboard') {
      executeExit('menu');
    } else if (screen === 'category') {
      executeExit('dashboard');
    } else if (screen === 'instructions') {
      setFeedback(null);
      setScreen(enteredFromCategory ? 'category' : 'dashboard');
    } else if (screen === 'playing') {
      setConfirmExit('category');
    } else if (screen === 'result') {
      executeExit('category');
    }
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

  return (
    <div className="w-full flex flex-col items-center justify-center font-kid-body">
      {sessionId && mode !== 'INDIVIDUAL' && <TurnCallBanner />}

      <div
        className="pwm-stage flex flex-col justify-between p-3 sm:p-4 lg:p-5"
        style={
          activeBackgroundUrl
            ? {
                backgroundImage: `url(${activeBackgroundUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        {/* Top Header Bar */}
        <header className="relative z-20 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <BubbleIconButton
              iconKey={ICON_ASSETS.back}
              label={screen === 'dashboard' ? 'Kembali ke Menu Game' : 'Kembali'}
              onClick={handleBackButton}
              sizeClass="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11"
            />
            <div className="min-w-0">
              <h1 className="pwm-title-stroke font-kid-display font-black text-base sm:text-xl md:text-2xl lg:text-3xl tracking-wide leading-none truncate">
                Picture Word Match
              </h1>
              <p className="pwm-subtitle-stroke font-extrabold text-[11px] sm:text-xs md:text-sm tracking-wider uppercase mt-0.5 truncate">
                Animals World
                {screen !== 'dashboard' && screen !== 'category' && enteredFromCategory
                  ? ` • ${selectedCategory.name}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <BubbleIconButton
              iconKey={ICON_ASSETS.home}
              label={screen === 'dashboard' ? 'Kembali ke Menu Game' : 'Dashboard Game'}
              onClick={handleHomeButton}
              sizeClass="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11"
            />
            <BubbleIconButton
              iconKey={soundEnabled ? ICON_ASSETS.soundOn : ICON_ASSETS.soundOff}
              label={soundEnabled ? 'Suara ON (Klik untuk matikan)' : 'Suara OFF (Klik untuk nyalakan)'}
              onClick={handleToggleSound}
              sizeClass="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11"
            />
            <BubbleIconButton
              iconKey={ICON_ASSETS.music}
              label={musicEnabled ? 'Matikan Musik' : 'Nyalakan Musik'}
              onClick={handleToggleMusic}
              dimmed={!musicEnabled}
              sizeClass="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11"
            />
            <BubbleIconButton
              iconKey={ICON_ASSETS.settings}
              label="Pengaturan"
              onClick={() => {
                playClickSound(soundEnabled);
                setShowSettings(true);
              }}
              sizeClass="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11"
            />
          </div>
        </header>

        {/* Main Content Area */}
        <div className="relative z-10 flex-1 min-h-0 my-2 sm:my-2.5 flex items-center justify-center">
          {/* A. DASHBOARD GAME */}
          {screen === 'dashboard' && (
            <div className="pwm-glass-panel pwm-pop w-full h-full rounded-[24px] px-4 py-3.5 sm:px-6 sm:py-4 lg:px-10 lg:py-5 flex flex-col justify-between items-center text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/85 border-2 border-sky-200 text-sky-900 font-black text-xs shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Bahasa Inggris Anak TK &bull; 30 Hewan &bull; 7 Kategori</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 lg:gap-4 w-full max-w-md sm:max-w-lg lg:max-w-2xl my-1">
                {dashboardShowcase.map((animal, idx) => (
                  <div
                    key={animal.id}
                    className={`flex flex-col items-center ${idx % 2 === 0 ? 'pwm-float' : ''}`}
                  >
                    <AnimalPortrait
                      assetKey={animal.assetKey}
                      alt={animal.translation}
                      crop={animal.crop}
                      className="w-full"
                    />
                    <span className="mt-1 px-2.5 py-0.5 rounded-full bg-sky-600/90 text-white text-[11px] sm:text-xs font-black tracking-wide shadow">
                      {animal.word}
                    </span>
                  </div>
                ))}
              </div>

              <div className="max-w-xl">
                <h2 className="font-kid-display text-lg sm:text-xl lg:text-2xl font-black text-sky-950">
                  Ayo Cocokkan Gambar dan Nama Hewan!
                </h2>
                <p className="text-xs sm:text-sm font-bold text-sky-900/85 mt-0.5">
                  Kenali 30 nama hewan dalam Bahasa Inggris dengan cara yang seru dan ceria!
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1">
                <FrameActionButton
                  frameKey={ICON_ASSETS.framePlay}
                  label="PLAY"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setScreen('category');
                  }}
                  className="w-40 sm:w-44 lg:w-52"
                  textClassName="text-lg sm:text-xl"
                />
                <FrameActionButton
                  frameKey={ICON_ASSETS.frameNext}
                  label="PETUNJUK"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setEnteredFromCategory(false);
                    setScreen('instructions');
                  }}
                  className="w-40 sm:w-44 lg:w-52"
                  textClassName="text-base sm:text-lg"
                />
              </div>
            </div>
          )}

          {/* B. PILIHAN KATEGORI HEWAN */}
          {screen === 'category' && (
            <div className="pwm-glass-panel pwm-pop w-full h-full rounded-[24px] p-3.5 sm:p-4 lg:p-5 flex flex-col justify-between">
              <div className="text-center shrink-0">
                <h2 className="font-kid-display text-lg sm:text-xl lg:text-2xl font-black text-sky-950">
                  Pilih Kategori Hewan
                </h2>
                <p className="text-[11px] sm:text-xs lg:text-sm font-bold text-sky-900/80">
                  Pilih Semua Hewan (30 soal) atau salah satu kategori (5 soal per kategori)
                </p>
              </div>

              <div className="flex-1 min-h-0 flex flex-col justify-center gap-2 lg:gap-2.5 mt-1">
                {(() => {
                  const allCat = ANIMAL_CATEGORIES[0];
                  return (
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(allCat.id)}
                      className="w-full bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 hover:brightness-105 text-white rounded-2xl border-3 border-white shadow-lg px-3.5 py-2 flex items-center justify-between gap-3 transition-transform active:scale-[0.99] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <AnimalPortrait
                          assetKey={allCat.previewAssetKey}
                          alt={allCat.name}
                          crop={allCat.previewCrop}
                          className="w-12 sm:w-14 lg:w-16 shrink-0 rounded-xl border-2"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-kid-display font-black text-sm sm:text-base lg:text-lg">
                              {allCat.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 text-[11px] font-black">
                              {allCat.questionCount} Soal &bull; Maks {allCat.maxScore} Poin
                            </span>
                          </div>
                          <p className="text-[11px] sm:text-xs font-bold text-white/95 truncate">
                            {allCat.description}
                          </p>
                        </div>
                      </div>
                      <img
                        src={getAssetUrl(ICON_ASSETS.play)}
                        alt="Main"
                        className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 object-contain"
                      />
                    </button>
                  );
                })()}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 lg:gap-2.5">
                  {ANIMAL_CATEGORIES.slice(1).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className="bg-white/92 hover:bg-white rounded-2xl border-2 sm:border-3 border-white shadow-md p-2 lg:p-2.5 flex items-center gap-2 sm:gap-2.5 text-left transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                    >
                      <AnimalPortrait
                        assetKey={cat.previewAssetKey}
                        alt={cat.name}
                        crop={cat.previewCrop}
                        className="w-11 sm:w-12 lg:w-14 shrink-0 rounded-xl border-2"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="font-kid-display block font-black text-xs sm:text-sm lg:text-base text-sky-950 leading-tight truncate">
                          {cat.name}
                        </span>
                        <span className="block text-[10px] sm:text-[11px] font-bold text-sky-700 truncate">
                          {cat.indonesianLabel}
                        </span>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded-full bg-gradient-to-r ${cat.badgeColor} text-white text-[10px] font-black`}
                        >
                          {cat.questionCount} Soal &bull; {cat.maxScore} Poin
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
            <div className="pwm-glass-panel pwm-pop w-full h-full rounded-[24px] p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-600 text-white text-[11px] font-black uppercase tracking-wider">
                    Petunjuk Permainan
                  </span>
                  <h2 className="font-kid-display text-lg sm:text-xl lg:text-2xl font-black text-sky-950 mt-0.5">
                    {enteredFromCategory
                      ? `Kategori: ${selectedCategory.name} (${selectedCategory.indonesianLabel})`
                      : 'Cara Bermain Picture Word Match'}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {enteredFromCategory && (
                    <span className="px-3 py-1 rounded-full bg-white border-2 border-sky-200 text-sky-900 font-black text-xs">
                      {selectedCategory.questionCount} Soal &bull; Maks {selectedCategory.maxScore} Poin
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        'Petunjuk bermain. Satu, pilih kategori hewan yang ingin dimainkan. Dua, perhatikan gambar hewan yang muncul. Tiga, pilih nama hewan yang sesuai dengan gambar. Empat, jika jawaban benar kamu mendapatkan sepuluh poin. Lima, selesaikan semua soal untuk melihat hasil permainan.',
                        'id-ID',
                        soundEnabled,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 hover:bg-amber-200 border-2 border-white text-amber-950 font-black text-xs shadow active:scale-95 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Dengarkan</span>
                  </button>
                </div>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-1">
                {[
                  'Pilih kategori hewan yang ingin dimainkan.',
                  'Perhatikan gambar hewan yang muncul.',
                  'Pilih nama hewan yang sesuai dengan gambar.',
                  'Jika jawaban benar, kamu mendapatkan 10 poin.',
                  'Selesaikan semua soal untuk melihat hasil permainan.',
                ].map((stepText, idx) => (
                  <li
                    key={stepText}
                    className={`bg-white/92 rounded-xl p-2 sm:p-2.5 border-2 border-white shadow-sm flex items-center gap-2.5 ${
                      idx === 4 ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full bg-sky-500 text-white text-xs sm:text-sm font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm lg:text-base font-bold text-sky-950 leading-snug">
                      {stepText}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBackButton}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/92 hover:bg-white border-2 border-white text-sky-900 font-black text-xs sm:text-sm shadow active:scale-95 cursor-pointer"
                >
                  <img
                    src={getAssetUrl(ICON_ASSETS.previous)}
                    alt=""
                    className="w-6 h-6 object-contain"
                  />
                  <span>KEMBALI</span>
                </button>

                <FrameActionButton
                  frameKey={ICON_ASSETS.framePlay}
                  label="MULAI"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    if (enteredFromCategory) {
                      startRound(selectedCategoryId);
                    } else {
                      setScreen('category');
                    }
                  }}
                  className="w-40 sm:w-44 lg:w-52"
                  textClassName="text-lg sm:text-xl"
                />
              </div>
            </div>
          )}

          {/* D. HALAMAN PERMAINAN */}
          {screen === 'playing' && currentQuestion && (
            <div className="pwm-glass-panel pwm-pop w-full h-full rounded-[24px] px-4 py-3 sm:px-6 sm:py-4 flex flex-col justify-between items-center relative">
              <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <AnimalPortrait
                    assetKey={currentQuestion.animal.assetKey}
                    alt="Gambar Hewan"
                    crop={currentQuestion.animal.crop}
                    className="w-40 sm:w-44 md:w-48 lg:w-60 xl:w-64"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (questionSolved) {
                        speakText(currentQuestion.animal.word, 'en-US', soundEnabled);
                      } else {
                        speakText('Apa nama hewan ini?', 'id-ID', soundEnabled);
                      }
                    }}
                    title={
                      questionSolved
                        ? `Dengarkan kata ${currentQuestion.animal.word}`
                        : 'Dengarkan pertanyaan'
                    }
                    className="absolute -right-3 -bottom-2.5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-sky-500 hover:bg-sky-400 border-3 border-white text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>

                <h2 className="font-kid-display text-lg sm:text-xl lg:text-2xl font-black text-sky-950 mt-2 mb-1 text-center">
                  Apa nama hewan ini?
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 lg:gap-4 w-full max-w-4xl shrink-0">
                {currentQuestion.options.map((option) => {
                  const isWrongTried = wrongOptions.includes(option);
                  const isCorrectSolved = questionSolved && option === currentQuestion.animal.word;

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={questionSolved || isWrongTried}
                      onClick={() => handleSelectOption(option)}
                      className={`pwm-option-btn rounded-2xl py-2.5 sm:py-3 lg:py-3.5 px-3 font-black text-base sm:text-lg lg:text-2xl tracking-wide touch-target-large flex items-center justify-center ${
                        isCorrectSolved
                          ? 'pwm-option-btn-correct'
                          : isWrongTried
                            ? 'pwm-option-btn-wrong opacity-75 cursor-not-allowed'
                            : ''
                      }`}
                    >
                      <span className="mt-1">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* E & F. FEEDBACK BENAR / SALAH */}
              {feedback && (
                <div className="absolute inset-0 z-30 rounded-[25px] bg-sky-950/35 backdrop-blur-[2px] flex items-center justify-center p-4">
                  <div
                    className={`pwm-pop max-w-md w-full rounded-3xl p-5 md:p-6 border-4 border-white shadow-2xl text-center ${
                      feedback === 'correct'
                        ? 'bg-gradient-to-b from-emerald-50 to-teal-100 text-emerald-950'
                        : 'bg-gradient-to-b from-rose-50 to-amber-50 text-rose-950'
                    }`}
                  >
                    <div className="flex justify-center mb-2">
                      {feedback === 'correct' ? (
                        <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-4 border-white animate-bounce">
                          <CheckCircle2 className="w-10 h-10" />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg border-4 border-white">
                          <XCircle className="w-10 h-10" />
                        </div>
                      )}
                    </div>

                    {feedback === 'correct' ? (
                      <>
                        <h3 className="font-kid-display text-2xl md:text-3xl font-black text-emerald-800">
                          Hebat! Jawaban kamu benar!
                        </h3>
                        <p className="text-base md:text-lg font-bold text-slate-700 mt-1">
                          <span className="text-sky-700 font-black">
                            {currentQuestion.animal.word}
                          </span>{' '}
                          ({currentQuestion.animal.translation})
                        </p>
                        <div className="inline-block mt-2 px-4 py-1 rounded-full bg-amber-300 text-amber-950 font-black text-sm border-2 border-white shadow">
                          +10 Poin!
                        </div>
                        <div className="mt-4 flex justify-center">
                          <FrameActionButton
                            frameKey={ICON_ASSETS.frameNext}
                            label={currentIndex + 1 >= questions.length ? 'LIHAT HASIL' : 'LANJUT'}
                            onClick={handleNextQuestion}
                            className="w-48 md:w-52"
                            textClassName="text-lg md:text-xl"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="font-kid-display text-2xl md:text-3xl font-black text-rose-700">
                          Belum tepat, ayo coba lagi!
                        </h3>
                        <p className="text-sm md:text-base font-bold text-slate-700 mt-1">
                          Gambar ini bukan <span className="font-black">{lastWrongWord}</span>. Poin
                          tidak berkurang!
                        </p>
                        <div className="mt-4 flex justify-center">
                          <FrameActionButton
                            frameKey={ICON_ASSETS.framePlay}
                            label="COBA LAGI"
                            onClick={handleRetryWrong}
                            className="w-48 md:w-52"
                            textClassName="text-lg md:text-xl"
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
            <div className="pwm-glass-panel pwm-pop w-full h-full rounded-[24px] p-4 sm:p-5 flex flex-col justify-between items-center text-center">
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 mb-0.5">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 ${
                        idx < earnedStars
                          ? 'fill-amber-400 text-amber-500 drop-shadow'
                          : 'fill-slate-200 text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <h2 className="font-kid-display text-xl sm:text-2xl lg:text-3xl font-black text-sky-950 flex items-center gap-2">
                  <Trophy className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500" />
                  <span>Selamat! Permainan Selesai!</span>
                </h2>
                <p className="text-[11px] sm:text-xs lg:text-sm font-bold text-sky-900/80">
                  Kategori {selectedCategory.name} &bull; Benar di percobaan pertama:{' '}
                  {firstTryCount}/{totalQuestionsInRound}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-2xl">
                <div className="bg-white/92 rounded-2xl p-2 sm:p-2.5 border-2 border-white shadow">
                  <span className="block text-[10px] sm:text-xs font-extrabold text-sky-700 uppercase">
                    Total Skor
                  </span>
                  <span className="block text-xl sm:text-2xl lg:text-3xl font-black text-sky-950 mt-0.5">
                    {score} <span className="text-xs sm:text-sm text-slate-500">/ {maxScore}</span>
                  </span>
                </div>
                <div className="bg-white/92 rounded-2xl p-2 sm:p-2.5 border-2 border-white shadow">
                  <span className="block text-[10px] sm:text-xs font-extrabold text-emerald-700 uppercase">
                    Jawaban Benar
                  </span>
                  <span className="block text-xl sm:text-2xl lg:text-3xl font-black text-emerald-700 mt-0.5">
                    {correctCount}{' '}
                    <span className="text-xs sm:text-sm text-slate-500">/ {totalQuestionsInRound}</span>
                  </span>
                </div>
                <div className="bg-white/92 rounded-2xl p-2 sm:p-2.5 border-2 border-white shadow">
                  <span className="block text-[10px] sm:text-xs font-extrabold text-amber-700 uppercase">
                    Hewan Dipelajari
                  </span>
                  <span className="block text-xl sm:text-2xl lg:text-3xl font-black text-amber-600 mt-0.5">
                    {learnedAnimals.length}
                  </span>
                </div>
              </div>

              <div className="w-full max-w-3xl bg-white/78 rounded-2xl p-2 border-2 border-white overflow-y-auto max-h-24 lg:max-h-28">
                <div className="flex flex-wrap justify-center gap-2">
                  {learnedAnimals.map((animal) => (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => speakText(animal.word, 'en-US', soundEnabled)}
                      title={`Dengarkan: ${animal.word}`}
                      className="flex items-center gap-2 bg-white hover:bg-sky-50 px-2.5 py-1 rounded-xl border border-sky-200 shadow-sm text-left transition-transform active:scale-95 cursor-pointer"
                    >
                      <AnimalPortrait
                        assetKey={animal.assetKey}
                        alt={animal.word}
                        crop={animal.crop}
                        className="w-8 rounded-lg border"
                      />
                      <div className="leading-tight">
                        <span className="block text-xs font-black text-sky-950">{animal.word}</span>
                        <span className="block text-[10px] font-bold text-slate-500">
                          {animal.translation}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                <FrameActionButton
                  frameKey={ICON_ASSETS.framePlay}
                  label="MAIN LAGI"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    startRound(selectedCategoryId);
                  }}
                  className="w-44 md:w-48"
                  textClassName="text-base md:text-lg"
                />
                <FrameActionButton
                  frameKey={ICON_ASSETS.frameNext}
                  label="KEMBALI KE KATEGORI"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setScreen('category');
                  }}
                  className="w-56 md:w-64"
                  textClassName="text-xs md:text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    executeExit('menu');
                  }}
                  className="px-5 py-3 rounded-full bg-white/95 hover:bg-white border-2 border-white text-sky-950 font-black text-xs md:text-sm shadow-md active:scale-95 cursor-pointer"
                >
                  KEMBALI KE MENU GAME
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Status Bar */}
        <footer className="relative z-20 flex items-center justify-between gap-4 shrink-0">
          <div className="pwm-status-pill px-5 py-1.5 rounded-full font-black text-sm md:text-base tracking-wide">
            Skor: {score}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 bg-white/85 px-3.5 py-1 rounded-full border-2 border-white text-sky-950 font-extrabold text-xs shadow">
            {screen === 'playing' ? (
              <>
                <span>Kategori: {selectedCategory.name}</span>
                <span>&bull;</span>
                <span>Benar: {correctCount}</span>
              </>
            ) : (
              <span>TIRTANUSA TK &bull; Picture Word Match</span>
            )}
          </div>

          <div className="pwm-status-pill px-5 py-1.5 rounded-full font-black text-sm md:text-base tracking-wide">
            {screen === 'playing'
              ? `Soal: ${currentIndex + 1} / ${questions.length}`
              : screen === 'result'
                ? `Selesai: ${correctCount} / ${totalQuestionsInRound}`
                : `Total Hewan: ${ANIMALS_DATA.length}`}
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
                    Ucapkan Kata Otomatis
                  </span>
                  <input
                    type="checkbox"
                    checked={autoSpeakWord}
                    onChange={(e) => setAutoSpeakWord(e.target.checked)}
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
