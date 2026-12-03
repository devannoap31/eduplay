import React, { useCallback, useEffect, useState } from 'react';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import {
  GuidedWritingProps,
  GuidedWritingScreen,
  GuidedWritingSettings,
  Student,
  TracingMetrics,
} from './types';
import {
  GUIDED_WRITING_ASSETS,
  getAllInitialAssetUrls,
  getNumberAssetUrls,
  preloadImages,
} from './assets';
import { STORAGE_KEYS } from './constants';
import { audioManager } from './audio/AudioManager';
import { studentService } from './services/studentService';
import { guidedWritingService } from './services/guidedWritingService';
import {
  createNumberBag,
  drawNextNumber,
  loadFromStorage,
  pickRandomRemainingStudent,
  removeFromStorage,
  saveToStorage,
} from './utils/shuffleBag';
import { GameStage } from './components/GameStage';
import { HudBar } from './components/HudBar';
import { SettingsModal } from './components/SettingsModal';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { MenuScreen } from './components/MenuScreen';
import { StudentPickScreen } from './components/StudentPickScreen';
import { ReadyScreen } from './components/ReadyScreen';
import { QuestionScreen } from './components/QuestionScreen';
import { RewardOverlay } from './components/RewardOverlay';
import { AllDoneScreen } from './components/AllDoneScreen';
import './guided-writing.css';

interface PersistedSessionState {
  completedStudentIds: string[];
  numberBag: number[];
  lastNumber: number | null;
}

const DEFAULT_SETTINGS: GuidedWritingSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  volume: 0.7,
};

const RouterExitHelper: React.FC<{ onBindNavigate: (fn: () => void) => void }> = ({
  onBindNavigate,
}) => {
  const navigate = useNavigate();
  useEffect(() => {
    onBindNavigate(() => navigate('/game-center'));
  }, [navigate, onBindNavigate]);
  return null;
};

export const GuidedWritingGame: React.FC<GuidedWritingProps> = ({ onExit }) => {
  const inRouter = useInRouterContext();
  const [routerFallbackExit, setRouterFallbackExit] = useState<(() => void) | null>(null);

  const [screen, setScreen] = useState<GuidedWritingScreen>('menu');
  const [screenBeforeStudentList, setScreenBeforeStudentList] =
    useState<GuidedWritingScreen>('menu');
  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  const [completedStudentIds, setCompletedStudentIds] = useState<string[]>(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return saved?.completedStudentIds ?? [];
  });
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [currentNumber, setCurrentNumber] = useState<number>(1);
  const [numberBag, setNumberBag] = useState<number[]>(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return saved?.numberBag?.length ? saved.numberBag : createNumberBag(1, 10);
  });
  const [lastNumber, setLastNumber] = useState<number | null>(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return saved?.lastNumber ?? null;
  });

  const [settings, setSettings] = useState<GuidedWritingSettings>(() => {
    const saved = loadFromStorage<GuidedWritingSettings>(STORAGE_KEYS.SETTINGS);
    return saved ?? DEFAULT_SETTINGS;
  });

  const [isExitOpen, setIsExitOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    void preloadImages(getAllInitialAssetUrls());
    let active = true;
    studentService
      .getStudents('tk-default')
      .then((data) => {
        if (!active) return;
        setStudents(data);
        setStudentsError(null);
      })
      .catch(() => {
        if (!active) return;
        setStudentsError('Gagal memuat daftar murid. Silakan coba lagi.');
      })
      .finally(() => {
        if (!active) return;
        setStudentsLoading(false);
      });
    return () => {
      active = false;
      audioManager.dispose();
    };
  }, []);

  useEffect(() => {
    audioManager.setMusicEnabled(settings.musicEnabled);
    audioManager.setSfxEnabled(settings.sfxEnabled);
    audioManager.setVolume(settings.volume);
    saveToStorage(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  const handleUpdateSettings = useCallback((partial: Partial<GuidedWritingSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleResetStudents = useCallback(() => {
    setCompletedStudentIds([]);
    setCurrentStudent(null);
    setNumberBag(createNumberBag(1, 10));
    setLastNumber(null);
    removeFromStorage(STORAGE_KEYS.SESSION_STATE);
    setScreen('studentPick');
  }, []);

  const handleConfirmExit = useCallback(() => {
    setIsExitOpen(false);
    if (onExit) {
      onExit();
    } else if (routerFallbackExit) {
      routerFallbackExit();
    }
  }, [onExit, routerFallbackExit]);

  const handleRetryLoadStudents = useCallback(() => {
    setStudentsLoading(true);
    setStudentsError(null);
    studentService
      .getStudents('tk-default')
      .then((data) => {
        setStudents(data);
        setStudentsError(null);
      })
      .catch(() => {
        setStudentsError('Gagal memuat daftar murid. Silakan coba lagi.');
      })
      .finally(() => {
        setStudentsLoading(false);
      });
  }, []);

  const prepareQuestionForStudent = useCallback(
    async (
      student: Student,
      bagToUse: number[],
      prevNum: number | null,
      nextCompletedIds: string[],
    ) => {
      const drawn = drawNextNumber(bagToUse, prevNum);
      setCurrentStudent(student);
      setCurrentNumber(drawn.nextNumber);
      setNumberBag(drawn.remainingBag);
      setLastNumber(drawn.nextNumber);
      saveToStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE, {
        completedStudentIds: nextCompletedIds,
        numberBag: drawn.remainingBag,
        lastNumber: drawn.nextNumber,
      });
      await preloadImages(getNumberAssetUrls(drawn.nextNumber));
      setScreen('ready');
    },
    [],
  );

  const handleSelectArabicNumbers = useCallback(() => {
    audioManager.playSfx('tap');
    audioManager.startMusic();
    for (let n = 1; n <= 10; n += 1) {
      void preloadImages(getNumberAssetUrls(n));
    }
    if (students.length > 0 && completedStudentIds.length >= students.length) {
      setScreen('allDone');
      return;
    }
    setScreen('studentPick');
  }, [completedStudentIds.length, students.length]);

  const handleSelectInitialStudent = useCallback(
    (student: Student) => {
      audioManager.playSfx('tap');
      void prepareQuestionForStudent(student, numberBag, lastNumber, completedStudentIds);
    },
    [completedStudentIds, lastNumber, numberBag, prepareQuestionForStudent],
  );

  const handleStartQuestion = useCallback(async () => {
    audioManager.playSfx('tap');
    await preloadImages(getNumberAssetUrls(currentNumber));
    setScreen('question');
  }, [currentNumber]);

  const handleQuestionComplete = useCallback(
    (metrics: TracingMetrics) => {
      if (!currentStudent) return;
      audioManager.playSfx('complete');
      void guidedWritingService.submitResult({
        studentId: currentStudent.id,
        mode: 'angka',
        itemKey: `angka-${currentNumber}`,
        completed: true,
        durationMs: metrics.durationMs,
        strokeCount: metrics.strokeCount,
        coverage: metrics.coverage,
        finishedAt: new Date().toISOString(),
      });
      setScreen('reward');
    },
    [currentNumber, currentStudent],
  );

  const handleStarAppear = useCallback(() => {
    audioManager.playSfx('star');
  }, []);

  const handleValidStrokeStart = useCallback(() => {
    audioManager.playSfx('tap');
  }, []);

  const handleRewardNext = useCallback(() => {
    if (!currentStudent) return;
    audioManager.playSfx('next');

    const nextCompletedIds = completedStudentIds.includes(currentStudent.id)
      ? completedStudentIds
      : [...completedStudentIds, currentStudent.id];

    setCompletedStudentIds(nextCompletedIds);

    const nextStudent = pickRandomRemainingStudent(students, nextCompletedIds);
    if (!nextStudent) {
      setCurrentStudent(null);
      saveToStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE, {
        completedStudentIds: nextCompletedIds,
        numberBag,
        lastNumber,
      });
      setScreen('allDone');
      return;
    }

    void prepareQuestionForStudent(nextStudent, numberBag, lastNumber, nextCompletedIds);
  }, [
    completedStudentIds,
    currentStudent,
    lastNumber,
    numberBag,
    prepareQuestionForStudent,
    students,
  ]);

  const handleOpenStudentListPage = useCallback(() => {
    audioManager.playSfx('tap');
    if (screen === 'studentList') {
      setScreen(screenBeforeStudentList);
      return;
    }
    setScreenBeforeStudentList(screen);
    setScreen('studentList');
  }, [screen, screenBeforeStudentList]);

  const handleBackClick = useCallback(() => {
    audioManager.playSfx('tap');
    switch (screen) {
      case 'studentList':
        setScreen(screenBeforeStudentList);
        break;
      case 'question':
      case 'reward':
        setScreen(currentStudent ? 'ready' : 'studentPick');
        break;
      case 'ready':
        setScreen('studentPick');
        break;
      case 'studentPick':
      case 'allDone':
        setScreen('menu');
        break;
      case 'menu':
        setIsExitOpen(true);
        break;
    }
  }, [currentStudent, screen, screenBeforeStudentList]);

  const bindRouterExit = useCallback((fn: () => void) => {
    setRouterFallbackExit(() => fn);
  }, []);

  return (
    <GameStage backgroundUrl={GUIDED_WRITING_ASSETS.background}>
      {inRouter && !onExit && <RouterExitHelper onBindNavigate={bindRouterExit} />}

      <HudBar
        musicEnabled={settings.musicEnabled}
        onHomeClick={() => setIsExitOpen(true)}
        onBackClick={handleBackClick}
        onToggleMusic={() => handleUpdateSettings({ musicEnabled: !settings.musicEnabled })}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenStudentList={handleOpenStudentListPage}
      />

      <main className="relative flex flex-1 w-full flex-col">
        {screen === 'menu' && (
          <MenuScreen
            onSelectArabicNumbers={handleSelectArabicNumbers}
            onComingSoonClick={() => audioManager.playSfx('comingSoon')}
          />
        )}

        {(screen === 'studentPick' || screen === 'studentList') && (
          <StudentPickScreen
            students={students}
            completedStudentIds={completedStudentIds}
            currentStudentId={currentStudent?.id ?? null}
            isInfoOnly={screen === 'studentList'}
            loading={studentsLoading}
            error={studentsError}
            onRetryLoad={handleRetryLoadStudents}
            onSelectStudent={handleSelectInitialStudent}
            onResetStudents={handleResetStudents}
          />
        )}

        {screen === 'ready' && currentStudent && (
          <ReadyScreen student={currentStudent} onStart={() => void handleStartQuestion()} />
        )}

        {(screen === 'question' || screen === 'reward') && currentStudent && (
          <QuestionScreen
            student={currentStudent}
            number={currentNumber}
            isLocked={screen !== 'question'}
            onComplete={handleQuestionComplete}
            onValidStrokeStart={handleValidStrokeStart}
          />
        )}

        {screen === 'reward' && currentStudent && (
          <RewardOverlay
            student={currentStudent}
            number={currentNumber}
            onStarAppear={handleStarAppear}
            onNext={handleRewardNext}
          />
        )}

        {screen === 'allDone' && (
          <AllDoneScreen totalStudents={students.length} onReset={handleResetStudents} />
        )}
      </main>

      <ExitConfirmModal
        isOpen={isExitOpen}
        onCancel={() => setIsExitOpen(false)}
        onConfirm={handleConfirmExit}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
      />
    </GameStage>
  );
};
