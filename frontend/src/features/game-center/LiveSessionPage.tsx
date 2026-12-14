import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io, type Socket } from 'socket.io-client';
import { CheckCircle2, Play, Radio, Trophy, Users, XCircle } from 'lucide-react';
import { ENV } from '../../config/env.config';
import { apiClient } from '../../services/api.client';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../authentication/auth.store';

interface LeaderboardRow {
  studentId?: string;
  playerName: string;
  score: number;
}

interface QuizSummary {
  id: string;
  title: string;
  _count?: { questions: number };
}

interface LiveQuestion {
  id: string;
  prompt: string;
  options: string[];
}

function resolveSocketBaseUrl(): string {
  try {
    const url = new URL(ENV.API_BASE_URL);
    return url.origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export const LiveSessionPage: React.FC<{ isHost?: boolean }> = ({ isHost = false }) => {
  const { sessionId: paramSessionId } = useParams<{ sessionId: string }>();
  const { user, student } = useAuthStore();

  const [sessionId, setSessionId] = useState(
    () => paramSessionId || `LIVE-${Math.floor(1000 + Math.random() * 9000)}`,
  );
  const [playerName, setPlayerName] = useState(
    () => student?.nickname || user?.fullName || 'Pemain 1',
  );
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');

  const [connected, setConnected] = useState(false);
  const [joined, setJoined] = useState(false);
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState<LiveQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerFeedback, setAnswerFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const socketRef = useRef<Socket | null>(null);

  const socketUrl = useMemo(() => `${resolveSocketBaseUrl()}/game`, []);

  useEffect(() => {
    if (!isHost) return;
    let active = true;
    (apiClient.get('/quizzes') as Promise<QuizSummary[]>)
      .then((list) => {
        if (!active) return;
        setQuizzes(list);
        if (list.length > 0) setSelectedQuizId(list[0].id);
      })
      .catch(() => {
        // Optional when offline
      });
    return () => {
      active = false;
    };
  }, [isHost]);

  useEffect(() => {
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('session_started', (data: { questions?: LiveQuestion[] }) => {
      setStarted(true);
      setQuestionIndex(0);
      setAnswerFeedback(null);
      if (Array.isArray(data?.questions)) {
        setQuestions(data.questions);
      }
    });
    socket.on('leaderboard_updated', (data: { leaderboard?: LeaderboardRow[] }) => {
      if (Array.isArray(data?.leaderboard)) {
        setLeaderboard(data.leaderboard);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [socketUrl]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const socket = socketRef.current;
    if (!socket || !sessionId.trim()) return;

    socket.emit(
      'join_lobby',
      {
        sessionId: sessionId.trim(),
        playerName: isHost ? `Host (${user?.fullName || 'Guru'})` : playerName.trim(),
        studentId: student?.id,
      },
      (res?: {
        joined?: boolean;
        started?: boolean;
        questions?: LiveQuestion[];
        leaderboard?: LeaderboardRow[];
      }) => {
        if (res?.joined) {
          setJoined(true);
          if (res.leaderboard) setLeaderboard(res.leaderboard);
          if (res.started) {
            setStarted(true);
            if (Array.isArray(res.questions)) setQuestions(res.questions);
          }
        }
      },
    );
    setJoined(true);
  };

  const handleStartSession = () => {
    socketRef.current?.emit('start_session', {
      sessionId: sessionId.trim(),
      quizId: selectedQuizId || undefined,
    });
    setStarted(true);
  };

  const handleSelectOption = (optIndex: number) => {
    const socket = socketRef.current;
    if (!socket || answerFeedback !== null) return;

    socket.emit(
      'submit_answer',
      {
        sessionId: sessionId.trim(),
        studentId: student?.id,
        playerName: playerName.trim(),
        questionIndex,
        selectedOption: optIndex,
      },
      (res?: { correct?: boolean }) => {
        setAnswerFeedback(res?.correct ? 'correct' : 'wrong');
        window.setTimeout(() => {
          setAnswerFeedback(null);
          setQuestionIndex((prev) => prev + 1);
        }, 900);
      },
    );
  };

  const handleSendBonusPoint = (points: number) => {
    socketRef.current?.emit('submit_answer', {
      sessionId: sessionId.trim(),
      studentId: student?.id,
      playerName: playerName.trim(),
      points,
    });
  };

  const currentQuestion = questions[questionIndex];
  const quizFinished = started && questions.length > 0 && questionIndex >= questions.length;

  return (
    <div className={isHost ? 'w-full' : 'min-h-screen bg-slate-50 px-3 py-4 sm:px-6 sm:py-6'}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              <Radio className="w-6 h-6 text-indigo-600 shrink-0" />
              <span className="break-words">
                {isHost ? 'Host Live Session (Socket.IO)' : 'Live Multiplayer Lobby'}
              </span>
            </h1>
            <p className="text-sm text-slate-500">
              Sesi real-time SD/SMP menggunakan WebSocket (`/game`).
            </p>
          </div>
          <Badge variant={connected ? 'success' : 'warning'} className="shrink-0">
            {connected ? 'WebSocket Terhubung' : 'Menghubungkan...'}
          </Badge>
        </div>

        <Card className="p-4 sm:p-5 space-y-4">
          <form
            onSubmit={handleJoin}
            className={`grid grid-cols-1 ${isHost ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-3`}
          >
            <Input
              required
              placeholder="Kode Sesi / PIN"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value.toUpperCase())}
              className="font-mono font-bold uppercase"
            />
            {!isHost && (
              <Input
                required
                placeholder="Nama Pemain"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
              />
            )}
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full">
              <Users className="w-4 h-4 shrink-0" />
              <span>{joined ? 'Terhubung ke Lobby' : 'Gabung Lobby'}</span>
            </Button>
          </form>

          {joined && isHost && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs text-slate-600 break-all">
                  Link peserta: <span className="font-mono font-bold">/live/{sessionId}</span>
                </p>
                {quizzes.length > 0 && (
                  <select
                    value={selectedQuizId}
                    onChange={(e) => setSelectedQuizId(e.target.value)}
                    className="w-full max-w-full min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                  >
                    {quizzes.map((q) => (
                      <option key={q.id} value={q.id}>
                        Kuis: {q.title} ({q._count?.questions ?? 0} soal)
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <Button
                type="button"
                variant="kid"
                size="sm"
                onClick={handleStartSession}
                className="gap-1.5 w-full sm:w-auto shrink-0 rounded-xl border-2 py-2.5"
              >
                <Play className="w-4 h-4 shrink-0" />
                <span>{started ? 'Sesi Berjalan' : 'Mulai Sesi'}</span>
              </Button>
            </div>
          )}

          {joined && !isHost && !started && (
            <div className="pt-2 border-t border-slate-100">
              <Badge variant="info">Menunggu Host Memulai Sesi...</Badge>
            </div>
          )}

          {joined && !isHost && started && currentQuestion && (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="success">
                  Soal {questionIndex + 1} / {questions.length}
                </Badge>
                {answerFeedback === 'correct' && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> Benar! +10 pts
                  </span>
                )}
                {answerFeedback === 'wrong' && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                    <XCircle className="w-4 h-4" /> Kurang tepat
                  </span>
                )}
              </div>
              <p className="font-black text-slate-900 text-base sm:text-lg break-words">
                {currentQuestion.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={answerFeedback !== null}
                    onClick={() => handleSelectOption(idx)}
                    className="px-4 py-3 rounded-2xl border-2 border-slate-200 bg-white hover:border-indigo-500 hover:bg-indigo-50 text-left font-bold text-slate-800 transition-colors cursor-pointer break-words"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {joined && !isHost && started && questions.length === 0 && (
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3">
              <Badge variant="success">Permainan Dimulai! (Mode Bebas)</Badge>
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="w-full sm:w-auto"
                onClick={() => handleSendBonusPoint(10)}
              >
                Kirim Jawaban Benar (+10 pts)
              </Button>
            </div>
          )}

          {quizFinished && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-800 text-sm">
              Semua soal selesai dijawab! Lihat peringkat akhir di leaderboard di bawah.
            </div>
          )}
        </Card>

        <Card className="p-4 sm:p-5 space-y-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
            <span>Leaderboard Real-Time ({leaderboard.length} peserta)</span>
          </h2>
          {leaderboard.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada peserta di lobby.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaderboard.map((row, idx) => (
                <div
                  key={`${row.playerName}-${idx}`}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-black text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-900 text-sm min-w-0 break-words">
                      {row.playerName}
                    </span>
                  </div>
                  <span className="font-black text-indigo-700 shrink-0">{row.score} pts</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
