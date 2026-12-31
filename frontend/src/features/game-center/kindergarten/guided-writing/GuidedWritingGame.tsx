import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import {
  ClassRoom,
  GuidedWritingMode,
  GuidedWritingPlayMode,
  GuidedWritingScreen,
  GuidedWritingSettings,
  NumberAssetEntry,
  Student,
  TracingMetrics,
} from './types';
import {
  GUIDED_WRITING_ASSETS,
  getAllInitialAssetUrls,
  getTracingAssetEntry,
  getTracingAssetUrls,
  preloadImages,
} from './assets';
import { SCREEN_TITLES, STORAGE_KEYS } from './constants';
import { audioManager } from './audio/AudioManager';
import { studentService } from './services/studentService';
import { guidedWritingService } from './services/guidedWritingService';
import {
  createNumberBag,
  drawNumberSequence,
  loadFromStorage,
  pickRandomRemainingStudents,
  saveToStorage,
} from './utils/shuffleBag';
import { GameStage } from './components/GameStage';
import { HudBar } from './components/HudBar';
import { SettingsModal } from './components/SettingsModal';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { MenuScreen } from './components/MenuScreen';
import { ClassPickScreen } from './components/ClassPickScreen';
import { StudentPickScreen } from './components/StudentPickScreen';
import { ReadyScreen } from './components/ReadyScreen';
import { QuestionScreen } from './components/QuestionScreen';
import {
  MultiplayerPlayerSlot,
  MultiplayerQuestionScreen,
} from './components/MultiplayerQuestionScreen';
import { RewardOverlay } from './components/RewardOverlay';
import { AllDoneScreen } from './components/AllDoneScreen';
import './guided-writing.css';

interface PersistedSessionState {
  completedByClass: Record<string, string[]>;
  hijaiyahCompletedByClass?: Record<string, string[]>;
  numberBag: number[];
  lastNumber: number | null;
  letterBag?: number[];
  lastLetter?: number | null;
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

export const GuidedWritingGame: React.FC<{ onExit?: () => void }> = ({ onExit }) => {
  const inRouter = useInRouterContext();
  const [routerFallbackExit, setRouterFallbackExit] = useState<(() => void) | null>(null);

  const [screen, setScreen] = useState<GuidedWritingScreen>('modeSelect');
  const [playMode, setPlayMode] = useState<GuidedWritingPlayMode>('individual');
  const [writingMode, setWritingMode] = useState<GuidedWritingMode>('angka');
  const [classPickPurpose, setClassPickPurpose] = useState<'play' | 'browse'>('play');
  const [screenBeforeStudentList, setScreenBeforeStudentList] =
    useState<GuidedWritingScreen>('modeSelect');

  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesError, setClassesError] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassRoom | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [allStudentsLoading, setAllStudentsLoading] = useState(true);
  const [allStudentsError, setAllStudentsError] = useState<string | null>(null);

  const [completedMapByMode, setCompletedMapByMode] = useState<
    Record<GuidedWritingMode, Record<string, string[]>>
  >(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return {
      angka: saved?.completedByClass ?? {},
      hijaiyah: saved?.hijaiyahCompletedByClass ?? {},
    };
  });
  const [numberBag, setNumberBag] = useState<number[]>(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return saved?.numberBag?.length ? saved.numberBag : createNumberBag(1, 10);
  });
  const [lastNumber, setLastNumber] = useState<number | null>(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return saved?.lastNumber ?? null;
  });
  const [letterBag, setLetterBag] = useState<number[]>(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return saved?.letterBag?.length ? saved.letterBag : createNumberBag(1, 30);
  });
  const [lastLetter, setLastLetter] = useState<number | null>(() => {
    const saved = loadFromStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE);
    return saved?.lastLetter ?? null;
  });

  const [activePlayers, setActivePlayers] = useState<Student[]>([]);
  const [playerQuestionLists, setPlayerQuestionLists] = useState<number[][]>([]);
  const [soloQuestionIdx, setSoloQuestionIdx] = useState<number>(0);
  const [soloTotalDurationMs, setSoloTotalDurationMs] = useState<number>(0);
  const [roundKey, setRoundKey] = useState<number>(0);
  const [startedDirectFromPick, setStartedDirectFromPick] = useState(false);
  const soloTurnStartRef = useRef<number>(0);
  const roundSessionIdRef = useRef<string>('');

  const [settings, setSettings] = useState<GuidedWritingSettings>(() => {
    const saved = loadFromStorage<GuidedWritingSettings>(STORAGE_KEYS.SETTINGS);
    return saved ?? DEFAULT_SETTINGS;
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const completedByClass = completedMapByMode[writingMode];
  const activeClassId = selectedClass?.id ?? '';
  const completedStudentIds = activeClassId ? (completedByClass[activeClassId] ?? []) : [];
  const allCompletedIds = Array.from(new Set(Object.values(completedByClass).flat()));
  const activeStudentsList = selectedClass ? students : allStudents;
  const activeCompletedIds = selectedClass ? completedStudentIds : allCompletedIds;
  const activeCompletedSet = new Set(activeCompletedIds);
  const doneStudentCount =
    activeStudentsList.length -
    activeStudentsList.filter((s) => !activeCompletedSet.has(s.id)).length;

  const loadAllStudents = useCallback(() => {
    setAllStudentsLoading(true);
    setAllStudentsError(null);
    studentService
      .getStudents('gabungan')
      .then((data) => {
        setAllStudents(data);
        setAllStudentsError(null);
      })
      .catch(() => {
        setAllStudentsError('Gagal memuat daftar murid. Silakan coba lagi.');
      })
      .finally(() => {
        setAllStudentsLoading(false);
      });
  }, []);

  const loadClasses = useCallback(() => {
    setClassesLoading(true);
    setClassesError(null);
    studentService
      .getClasses()
      .then((data) => {
        setClasses(data);
        setClassesError(null);
      })
      .catch(() => {
        setClassesError('Gagal memuat daftar kelas. Silakan coba lagi.');
      })
      .finally(() => {
        setClassesLoading(false);
      });
  }, []);

  const fetchStudentsForClass = useCallback(async (classId: string): Promise<Student[] | null> => {
    setStudentsLoading(true);
    setStudentsError(null);
    try {
      const data = await studentService.getStudents(classId);
      setStudents(data);
      setStudentsError(null);
      return data;
    } catch {
      setStudentsError('Gagal memuat daftar murid. Silakan coba lagi.');
      return null;
    } finally {
      setStudentsLoading(false);
    }
  }, []);

  useEffect(() => {
    void preloadImages(getAllInitialAssetUrls());
    let active = true;
    studentService
      .getClasses()
      .then((data) => {
        if (!active) return;
        setClasses(data);
        setClassesError(null);
      })
      .catch(() => {
        if (!active) return;
        setClassesError('Gagal memuat daftar kelas. Silakan coba lagi.');
      })
      .finally(() => {
        if (!active) return;
        setClassesLoading(false);
      });

    studentService
      .getStudents('gabungan')
      .then((data) => {
        if (!active) return;
        setAllStudents(data);
        setAllStudentsError(null);
      })
      .catch(() => {
        if (!active) return;
        setAllStudentsError('Gagal memuat daftar murid. Silakan coba lagi.');
      })
      .finally(() => {
        if (!active) return;
        setAllStudentsLoading(false);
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

  const persistSession = useCallback(
    (
      nextMapByMode: Record<GuidedWritingMode, Record<string, string[]>>,
      numBag: number[],
      prevNum: number | null,
      letBag: number[],
      prevLet: number | null,
    ) => {
      saveToStorage<PersistedSessionState>(STORAGE_KEYS.SESSION_STATE, {
        completedByClass: nextMapByMode.angka,
        hijaiyahCompletedByClass: nextMapByMode.hijaiyah,
        numberBag: numBag,
        lastNumber: prevNum,
        letterBag: letBag,
        lastLetter: prevLet,
      });
    },
    [],
  );

  const prepareRoundForPlayers = useCallback(
    async (
      chosenPlayers: Student[],
      modeToRun: GuidedWritingPlayMode,
      categoryMode: GuidedWritingMode,
      nextMapByMode: Record<GuidedWritingMode, Record<string, string[]>>,
      skipReadyScreen = false,
      overrideBag?: number[],
      overridePrev?: number | null,
    ) => {
      const isHijaiyah = categoryMode === 'hijaiyah';
      const maxItem = isHijaiyah ? 30 : 10;
      const bagToUse = overrideBag ?? (isHijaiyah ? letterBag : numberBag);
      const prevNum = overridePrev !== undefined ? overridePrev : isHijaiyah ? lastLetter : lastNumber;

      const questionsPerStudent = modeToRun === 'multiplayer' ? 2 : 1;
      const totalNeeded = chosenPlayers.length * questionsPerStudent;
      const drawn = drawNumberSequence(bagToUse, prevNum, totalNeeded, 1, maxItem);

      const lists: number[][] = chosenPlayers.map((_, idx) =>
        drawn.numbers.slice(idx * questionsPerStudent, (idx + 1) * questionsPerStudent),
      );

      const nextNumBag = isHijaiyah ? numberBag : drawn.remainingBag;
      const nextLastNum = isHijaiyah ? lastNumber : drawn.lastNumber;
      const nextLetBag = isHijaiyah ? drawn.remainingBag : letterBag;
      const nextLastLet = isHijaiyah ? drawn.lastNumber : lastLetter;

      // Pastikan seluruh aset soal didecode sebelum menampilkan layar soal langsung (skipReadyScreen)
      const roundUrls = drawn.numbers.flatMap((n) => getTracingAssetUrls(categoryMode, n));
      if (skipReadyScreen) {
        await preloadImages(roundUrls);
      } else {
        void preloadImages(roundUrls);
      }

      setActivePlayers(chosenPlayers);
      setPlayerQuestionLists(lists);
      setSoloQuestionIdx(0);
      setSoloTotalDurationMs(0);
      setNumberBag(nextNumBag);
      setLastNumber(nextLastNum);
      setLetterBag(nextLetBag);
      setLastLetter(nextLastLet);
      setStartedDirectFromPick(skipReadyScreen);
      setRoundKey((k) => k + 1);
      roundSessionIdRef.current = `gw-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      persistSession(nextMapByMode, nextNumBag, nextLastNum, nextLetBag, nextLastLet);

      // Pindah screen sinkron dalam batch yang sama dengan update roundKey agar papan soal baru tidak berkedip sesaat
      if (skipReadyScreen) {
        soloTurnStartRef.current = performance.now();
        setScreen('question');
      } else {
        setScreen('ready');
      }
    },
    [lastLetter, lastNumber, letterBag, numberBag, persistSession],
  );

  const handleResetStudents = useCallback(() => {
    const isHijaiyah = writingMode === 'hijaiyah';
    const nextMapByMode: Record<GuidedWritingMode, Record<string, string[]>> = {
      ...completedMapByMode,
      [writingMode]: activeClassId
        ? {
            ...completedMapByMode[writingMode],
            [activeClassId]: [],
          }
        : {},
    };
    const freshBag = createNumberBag(1, isHijaiyah ? 30 : 10);
    const nextNumBag = isHijaiyah ? numberBag : freshBag;
    const nextLastNum = isHijaiyah ? lastNumber : null;
    const nextLetBag = isHijaiyah ? freshBag : letterBag;
    const nextLastLet = isHijaiyah ? null : lastLetter;

    setCompletedMapByMode(nextMapByMode);
    setActivePlayers([]);
    setPlayerQuestionLists([]);
    setSoloQuestionIdx(0);
    setNumberBag(nextNumBag);
    setLastNumber(nextLastNum);
    setLetterBag(nextLetBag);
    setLastLetter(nextLastLet);
    persistSession(nextMapByMode, nextNumBag, nextLastNum, nextLetBag, nextLastLet);

    if (!activeClassId) {
      return;
    }

    if (selectedClass?.isCombined || selectedClass?.id === 'gabungan') {
      const maxPick = playMode === 'multiplayer' ? 2 : 1;
      const picked = pickRandomRemainingStudents(students, [], maxPick);
      if (picked.length > 0) {
        void prepareRoundForPlayers(
          picked,
          playMode,
          writingMode,
          nextMapByMode,
          false,
          freshBag,
          null,
        );
        return;
      }
    }

    setScreen('studentPick');
  }, [
    activeClassId,
    completedMapByMode,
    lastLetter,
    lastNumber,
    letterBag,
    numberBag,
    persistSession,
    playMode,
    prepareRoundForPlayers,
    selectedClass?.id,
    selectedClass?.isCombined,
    students,
    writingMode,
  ]);

  const handleExitToGameCenter = useCallback(() => {
    if (onExit) {
      onExit();
    } else if (routerFallbackExit) {
      routerFallbackExit();
    }
  }, [onExit, routerFallbackExit]);

  const handleSelectPlayMode = useCallback((mode: GuidedWritingPlayMode) => {
    audioManager.playSfx('tap');
    setPlayMode(mode);
    setActivePlayers([]);
    setPlayerQuestionLists([]);
    setScreen('menu');
  }, []);

  const handleSelectHijaiyah = useCallback(() => {
    audioManager.playSfx('tap');
    audioManager.startMusic();
    setWritingMode('hijaiyah');
    for (let n = 1; n <= 30; n += 1) {
      void preloadImages(getTracingAssetUrls('hijaiyah', n));
    }
    setClassPickPurpose('play');
    setScreen('classPick');
  }, []);

  const handleSelectArabicNumbers = useCallback(() => {
    audioManager.playSfx('tap');
    audioManager.startMusic();
    setWritingMode('angka');
    for (let n = 1; n <= 10; n += 1) {
      void preloadImages(getTracingAssetUrls('angka', n));
    }
    setClassPickPurpose('play');
    setScreen('classPick');
  }, []);

  const handleSelectClass = useCallback(
    async (cls: ClassRoom) => {
      audioManager.playSfx('tap');
      setSelectedClass(cls);
      setActivePlayers([]);
      setPlayerQuestionLists([]);

      const loadedStudents = await fetchStudentsForClass(cls.id);
      if (!loadedStudents) {
        setScreen(classPickPurpose === 'browse' ? 'studentList' : 'studentPick');
        return;
      }

      if (classPickPurpose === 'browse') {
        setScreen('studentList');
        return;
      }

      const classDoneIds = completedByClass[cls.id] ?? [];
      if (loadedStudents.length > 0 && classDoneIds.length >= loadedStudents.length) {
        setScreen('allDone');
        return;
      }

      // Kelas Gabungan: langsung memanggil murid acak tanpa layar pemilihan daftar murid
      if (cls.isCombined || cls.id === 'gabungan') {
        const maxPick = playMode === 'multiplayer' ? 2 : 1;
        const randomPicked = pickRandomRemainingStudents(loadedStudents, classDoneIds, maxPick);
        if (randomPicked.length === 0) {
          setScreen('allDone');
          return;
        }
        await prepareRoundForPlayers(
          randomPicked,
          playMode,
          writingMode,
          completedMapByMode,
          false,
        );
        return;
      }

      setScreen('studentPick');
    },
    [
      classPickPurpose,
      completedByClass,
      completedMapByMode,
      fetchStudentsForClass,
      playMode,
      prepareRoundForPlayers,
      writingMode,
    ],
  );

  const handleSelectIndividualStudent = useCallback(
    (student: Student) => {
      audioManager.playSfx('tap');
      // Dari halaman daftar murid awal sudah menekan "Mulai", langsung ke layar soal
      void prepareRoundForPlayers(
        [student],
        playMode,
        writingMode,
        completedMapByMode,
        true,
      );
    },
    [completedMapByMode, playMode, prepareRoundForPlayers, writingMode],
  );

  const handleSelectPairStudents = useCallback(
    (pair: Student[]) => {
      if (pair.length < 2) return;
      audioManager.playSfx('tap');
      // Dari halaman pilih murid awal Multiplayer sudah menekan "Mulai", langsung masuk split screen
      void prepareRoundForPlayers(
        pair.slice(0, 2),
        'multiplayer',
        writingMode,
        completedMapByMode,
        true,
      );
    },
    [completedMapByMode, prepareRoundForPlayers, writingMode],
  );

  const handleStartQuestion = useCallback(async () => {
    audioManager.playSfx('tap');
    const allItems = playerQuestionLists.flat();
    await preloadImages(allItems.flatMap((n) => getTracingAssetUrls(writingMode, n)));
    soloTurnStartRef.current = performance.now();
    roundSessionIdRef.current = `gw-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setSoloQuestionIdx(0);
    setRoundKey((k) => k + 1);
    setScreen('question');
  }, [playerQuestionLists, writingMode]);

  const handleRevealComplete = useCallback(
    (entry: NumberAssetEntry) => {
      if (writingMode === 'hijaiyah') {
        audioManager.speakHijaiyah(entry.number, entry.speechText ?? entry.arabLatin);
      } else {
        audioManager.speakNumber(entry.number, entry.speechText ?? entry.arabLatin);
      }
    },
    [writingMode],
  );

  const handleSoloQuestionComplete = useCallback(
    (metrics: TracingMetrics) => {
      const student = activePlayers[0];
      const qList = playerQuestionLists[0];
      if (!student || !qList) return;

      const num = qList[soloQuestionIdx];
      const totalQuestions = qList.length;

      audioManager.playSfx('complete');
      void guidedWritingService.submitResult({
        studentId: student.id,
        classId: selectedClass?.id,
        clientRoundId: roundSessionIdRef.current || undefined,
        playMode,
        mode: writingMode,
        itemKey: `${writingMode}-${num}`,
        questionIndex: soloQuestionIdx + 1,
        totalQuestions,
        completed: true,
        durationMs: metrics.durationMs,
        strokeCount: metrics.strokeCount,
        coverage: metrics.coverage,
        finishedAt: new Date().toISOString(),
      });

      if (soloQuestionIdx + 1 < totalQuestions) {
        setSoloQuestionIdx(soloQuestionIdx + 1);
        return;
      }

      const elapsed =
        soloTurnStartRef.current > 0
          ? Math.max(metrics.durationMs, Math.round(performance.now() - soloTurnStartRef.current))
          : metrics.durationMs;
      setSoloTotalDurationMs(elapsed);
      setScreen('reward');
    },
    [activePlayers, playMode, playerQuestionLists, selectedClass?.id, soloQuestionIdx, writingMode],
  );

  const handleMultiplayerQuestionComplete = useCallback(
    (
      side: 0 | 1,
      questionNumberIdx: 1 | 2,
      numberValue: number,
      metrics: TracingMetrics,
    ) => {
      const student = activePlayers[side];
      if (!student) return;

      audioManager.playSfx('complete');
      void guidedWritingService.submitResult({
        studentId: student.id,
        classId: selectedClass?.id,
        clientRoundId: roundSessionIdRef.current || undefined,
        playMode: 'multiplayer',
        mode: writingMode,
        itemKey: `${writingMode}-${numberValue}`,
        questionIndex: questionNumberIdx,
        totalQuestions: 2,
        completed: true,
        durationMs: metrics.durationMs,
        strokeCount: metrics.strokeCount,
        coverage: metrics.coverage,
        finishedAt: new Date().toISOString(),
      });
    },
    [activePlayers, selectedClass?.id, writingMode],
  );

  const handleStarAppear = useCallback(() => {
    audioManager.playSfx('star');
  }, []);

  const handleValidStrokeStart = useCallback(() => {
    audioManager.playSfx('tap');
  }, []);

  const handleAdvanceNextStudents = useCallback(() => {
    if (!activeClassId || activePlayers.length === 0) return;
    audioManager.playSfx('next');

    const prevCompleted = completedMapByMode[writingMode][activeClassId] ?? [];
    const nextCompletedForClass = Array.from(
      new Set([...prevCompleted, ...activePlayers.map((s) => s.id)]),
    );
    const nextMapByMode: Record<GuidedWritingMode, Record<string, string[]>> = {
      ...completedMapByMode,
      [writingMode]: {
        ...completedMapByMode[writingMode],
        [activeClassId]: nextCompletedForClass,
      },
    };
    setCompletedMapByMode(nextMapByMode);

    const maxPick = playMode === 'multiplayer' ? 2 : 1;
    const nextPlayers = pickRandomRemainingStudents(students, nextCompletedForClass, maxPick);

    if (nextPlayers.length === 0) {
      setActivePlayers([]);
      setPlayerQuestionLists([]);
      persistSession(nextMapByMode, numberBag, lastNumber, letterBag, lastLetter);
      setScreen('allDone');
      return;
    }

    void prepareRoundForPlayers(nextPlayers, playMode, writingMode, nextMapByMode);
  }, [
    activeClassId,
    activePlayers,
    completedMapByMode,
    lastLetter,
    lastNumber,
    letterBag,
    numberBag,
    persistSession,
    playMode,
    prepareRoundForPlayers,
    students,
    writingMode,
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

  const handleChangeClass = useCallback(() => {
    audioManager.playSfx('tap');
    setClassPickPurpose(screen === 'studentList' ? 'browse' : 'play');
    setScreen('classPick');
  }, [screen]);

  const handleBackClick = useCallback(() => {
    audioManager.playSfx('tap');
    const isCombinedClass = Boolean(selectedClass?.isCombined || selectedClass?.id === 'gabungan');
    switch (screen) {
      case 'studentList':
        if (
          activePlayers.length === 0 &&
          (screenBeforeStudentList === 'question' ||
            screenBeforeStudentList === 'ready' ||
            screenBeforeStudentList === 'reward')
        ) {
          setClassPickPurpose('play');
          setScreen('classPick');
        } else {
          setScreen(screenBeforeStudentList);
        }
        break;
      case 'question':
      case 'reward':
        if (startedDirectFromPick) {
          setScreen('studentPick');
        } else {
          setScreen(activePlayers.length > 0 ? 'ready' : isCombinedClass ? 'classPick' : 'studentPick');
        }
        break;
      case 'ready':
        if (isCombinedClass) {
          setClassPickPurpose('play');
          setScreen('classPick');
        } else {
          setScreen('studentPick');
        }
        break;
      case 'studentPick':
      case 'allDone':
        setClassPickPurpose('play');
        setScreen('classPick');
        break;
      case 'classPick':
        if (classPickPurpose === 'browse') {
          setScreen(screenBeforeStudentList);
        } else {
          setScreen('menu');
        }
        break;
      case 'menu':
        setScreen('modeSelect');
        break;
      case 'modeSelect':
        handleExitToGameCenter();
        break;
    }
  }, [
    activePlayers.length,
    classPickPurpose,
    handleExitToGameCenter,
    screen,
    screenBeforeStudentList,
    selectedClass?.id,
    selectedClass?.isCombined,
    startedDirectFromPick,
  ]);

  const handleSettingsReturnToMenu = useCallback(() => {
    audioManager.playSfx('tap');
    setIsSettingsOpen(false);
    setActivePlayers([]);
    setPlayerQuestionLists([]);
    setSoloQuestionIdx(0);
    setScreen('modeSelect');
  }, []);

  const bindRouterExit = useCallback((fn: () => void) => {
    setRouterFallbackExit(() => fn);
  }, []);

  const isSplitMultiplayerActive =
    playMode === 'multiplayer' &&
    activePlayers.length === 2 &&
    (playerQuestionLists[0]?.length ?? 0) >= 2 &&
    (playerQuestionLists[1]?.length ?? 0) >= 2;

  const soloStudent = activePlayers[0] ?? null;
  const soloQuestions = playerQuestionLists[0] ?? [];
  const soloCurrentNumber = soloQuestions[soloQuestionIdx] ?? 1;
  const soloCurrentEntry = getTracingAssetEntry(writingMode, soloCurrentNumber);

  const leftSlot: MultiplayerPlayerSlot | null = isSplitMultiplayerActive
    ? {
      student: activePlayers[0],
      numbers: [playerQuestionLists[0][0], playerQuestionLists[0][1]],
    }
    : null;
  const rightSlot: MultiplayerPlayerSlot | null = isSplitMultiplayerActive
    ? {
      student: activePlayers[1],
      numbers: [playerQuestionLists[1][0], playerQuestionLists[1][1]],
    }
    : null;

  const showMenuBubbles =
    screen === 'modeSelect' ||
    screen === 'menu' ||
    screen === 'classPick' ||
    screen === 'studentPick' ||
    screen === 'studentList';

  return (
    <GameStage
      backgroundUrl={GUIDED_WRITING_ASSETS.background}
      showAmbientBubbles={showMenuBubbles}
    >
      {inRouter && !onExit && <RouterExitHelper onBindNavigate={bindRouterExit} />}

      <HudBar
        title={SCREEN_TITLES[screen]}
        musicEnabled={settings.musicEnabled && settings.sfxEnabled}
        studentProgressBadge={`${doneStudentCount}/${activeStudentsList.length}`}
        onHomeClick={() => {
          audioManager.playSfx('tap');
          handleExitToGameCenter();
        }}
        onBackClick={handleBackClick}
        onToggleMusic={() => {
          const nextEnabled = !(settings.musicEnabled && settings.sfxEnabled);
          handleUpdateSettings({ musicEnabled: nextEnabled, sfxEnabled: nextEnabled });
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenStudentList={handleOpenStudentListPage}
      />

      <main className="relative flex min-h-0 flex-1 w-full flex-col overflow-hidden">
        {screen === 'modeSelect' && <ModeSelectScreen onSelectMode={handleSelectPlayMode} />}

        {screen === 'menu' && (
          <MenuScreen
            onSelectHijaiyah={handleSelectHijaiyah}
            onSelectArabicNumbers={handleSelectArabicNumbers}
          />
        )}

        {screen === 'classPick' && (
          <ClassPickScreen
            classes={classes}
            loading={classesLoading}
            error={classesError}
            onRetryLoad={loadClasses}
            onSelectClass={(cls) => void handleSelectClass(cls)}
          />
        )}

        {(screen === 'studentPick' || screen === 'studentList') && (
          <StudentPickScreen
            key={`${activeClassId || 'all'}-${playMode}-${activeCompletedIds.length}-${screen}`}
            classRoom={
              selectedClass ??
              (classes.length === 1
                ? classes[0]
                : { id: 'all', name: 'Semua Kelas', isCombined: true })
            }
            playMode={playMode}
            students={activeStudentsList}
            completedStudentIds={activeCompletedIds}
            currentStudentIds={activePlayers.map((s) => s.id)}
            isInfoOnly={
              screen === 'studentList' &&
              activePlayers.length === 0 &&
              screenBeforeStudentList !== 'question' &&
              screenBeforeStudentList !== 'ready' &&
              screenBeforeStudentList !== 'reward'
            }
            isSwitchMode={
              screen === 'studentList' &&
              (activePlayers.length > 0 ||
                screenBeforeStudentList === 'question' ||
                screenBeforeStudentList === 'ready' ||
                screenBeforeStudentList === 'reward')
            }
            loading={selectedClass ? studentsLoading : allStudentsLoading}
            error={selectedClass ? studentsError : allStudentsError}
            onRetryLoad={() => {
              if (activeClassId) {
                void fetchStudentsForClass(activeClassId);
              } else {
                loadAllStudents();
              }
            }}
            onChangeClass={handleChangeClass}
            onSelectIndividual={handleSelectIndividualStudent}
            onSelectPair={handleSelectPairStudents}
            onResetStudents={handleResetStudents}
          />
        )}

        {screen === 'ready' && activePlayers.length > 0 && (
          <ReadyScreen
            students={activePlayers}
            playMode={playMode}
            totalQuestionsPerStudent={playMode === 'multiplayer' ? 2 : 1}
            onStart={() => void handleStartQuestion()}
          />
        )}

        {screen === 'question' && isSplitMultiplayerActive && leftSlot && rightSlot && (
          <MultiplayerQuestionScreen
            key={roundKey}
            mode={writingMode}
            leftPlayer={leftSlot}
            rightPlayer={rightSlot}
            onQuestionComplete={handleMultiplayerQuestionComplete}
            onRevealComplete={handleRevealComplete}
            onValidStrokeStart={handleValidStrokeStart}
            onStarAppear={handleStarAppear}
            onNextPair={handleAdvanceNextStudents}
          />
        )}

        {(screen === 'question' || screen === 'reward') &&
          !isSplitMultiplayerActive &&
          soloStudent && (
            <QuestionScreen
              mode={writingMode}
              student={soloStudent}
              number={soloCurrentNumber}
              questionIndex={soloQuestionIdx + 1}
              totalQuestions={soloQuestions.length || 1}
              isLocked={screen !== 'question'}
              onComplete={handleSoloQuestionComplete}
              onRevealComplete={handleRevealComplete}
              onValidStrokeStart={handleValidStrokeStart}
            />
          )}

        {screen === 'reward' && !isSplitMultiplayerActive && soloStudent && (
          <RewardOverlay
            student={soloStudent}
            subtitle={
              soloQuestions.length > 1
                ? `Selesai ${soloQuestions.length} Soal • ${(soloTotalDurationMs / 1000).toFixed(1)} dtk`
                : writingMode === 'hijaiyah'
                  ? `Kamu Berhasil Menulis Huruf ${soloCurrentEntry?.arabLatin ?? ''}!`
                  : `Kamu Berhasil Menulis Angka ${soloCurrentNumber}!`
            }
            onStarAppear={handleStarAppear}
            onNext={handleAdvanceNextStudents}
          />
        )}

        {screen === 'allDone' && (
          <AllDoneScreen
            className={selectedClass?.name}
            totalStudents={students.length}
            onReset={handleResetStudents}
            onChangeClass={handleChangeClass}
          />
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onGoToMenu={handleSettingsReturnToMenu}
        onUpdateSettings={handleUpdateSettings}
      />
    </GameStage>
  );
};
