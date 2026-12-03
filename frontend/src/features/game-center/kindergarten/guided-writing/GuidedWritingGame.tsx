import React, { useCallback, useEffect, useState } from 'react';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import {
  GuidedWritingProps,
  GuidedWritingScreen,
  GuidedWritingSettings,
  Student,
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
import {
  createNumberBag,
  drawNextNumber,
  loadFromStorage,
  removeFromStorage,
  saveToStorage,
} from './utils/shuffleBag';
import { GameStage } from './components/GameStage';
import { HudBar } from './components/HudBar';
import { SettingsModal } from './components/SettingsModal';
import { StudentListModal } from './components/StudentListModal';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { MenuScreen } from './components/MenuScreen';
import { StudentPickScreen } from './components/StudentPickScreen';
import { ReadyScreen } from './components/ReadyScreen';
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
  const [isStudentListOpen, setIsStudentListOpen] = useState(false);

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
    async (student: Student, bagToUse: number[], prevNum: number | null) => {
      const drawn = drawNextNumber(bagToUse, prevNum);
      setCurrentStudent(student);
      setCurrentNumber(drawn.nextNumber);
      setNumberBag(drawn.remainingBag);
      setLastNumber(drawn.nextNumber);
      saveToStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE, {
        completedStudentIds,
        numberBag: drawn.remainingBag,
        lastNumber: drawn.nextNumber,
      });
      await preloadImages(getNumberAssetUrls(drawn.nextNumber));
      setScreen('ready');
    },
    [completedStudentIds],
  );

  const handleSelectArabicNumbers = useCallback(() => {
    audioManager.playSfx('tap');
    audioManager.startMusic();
    if (students.length > 0 && completedStudentIds.length >= students.length) {
      setScreen('allDone');
      return;
    }
    setScreen('studentPick');
  }, [completedStudentIds.length, students.length]);

  const handleSelectInitialStudent = useCallback(
    (student: Student) => {
      audioManager.playSfx('tap');
      void prepareQuestionForStudent(student, numberBag, lastNumber);
    },
    [lastNumber, numberBag, prepareQuestionForStudent],
  );

  const handleStartQuestion = useCallback(async () => {
    audioManager.playSfx('tap');
    await preloadImages(getNumberAssetUrls(currentNumber));
    setScreen('question');
  }, [currentNumber]);

  const bindRouterExit = useCallback((fn: () => void) => {
    setRouterFallbackExit(() => fn);
  }, []);

  return (
    <GameStage backgroundUrl={GUIDED_WRITING_ASSETS.background}>
      {inRouter && !onExit && <RouterExitHelper onBindNavigate={bindRouterExit} />}

      <HudBar
        musicEnabled={settings.musicEnabled}
        onHomeClick={() => setIsExitOpen(true)}
        onToggleMusic={() => handleUpdateSettings({ musicEnabled: !settings.musicEnabled })}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenStudentList={() => setIsStudentListOpen(true)}
      />

      <main className="relative h-full w-full">
        {screen === 'menu' && (
          <MenuScreen
            onSelectArabicNumbers={handleSelectArabicNumbers}
            onComingSoonClick={() => audioManager.playSfx('comingSoon')}
          />
        )}

        {screen === 'studentPick' && (
          <StudentPickScreen
            students={students}
            completedStudentIds={completedStudentIds}
            loading={studentsLoading}
            error={studentsError}
            onRetryLoad={handleRetryLoadStudents}
            onSelectStudent={handleSelectInitialStudent}
          />
        )}

        {screen === 'ready' && currentStudent && (
          <ReadyScreen student={currentStudent} onStart={() => void handleStartQuestion()} />
        )}

        {screen === 'question' && currentStudent && (
          <div className="flex h-full w-full items-center justify-center pt-20 text-white">
            <p className="rounded-3xl bg-slate-900/40 px-8 py-4 text-3xl font-bold">
              Soal Angka {currentNumber} untuk {currentStudent.name}
            </p>
          </div>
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
        onResetStudents={handleResetStudents}
      />

      <StudentListModal
        isOpen={isStudentListOpen}
        students={students}
        completedStudentIds={completedStudentIds}
        currentStudentId={currentStudent?.id ?? null}
        onClose={() => setIsStudentListOpen(false)}
      />
    </GameStage>
  );
};
