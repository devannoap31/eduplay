import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, KeyRound, LogOut, Sparkles, UserCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface LinkedChild {
  relationship: string;
  student: {
    id: string;
    fullName: string;
    nickname: string | null;
    school?: { id: string; name: string; stage: string };
    class?: { id: string; name: string; level: string } | null;
  };
}

interface ChildProgress {
  student: { id: string; fullName: string; nickname: string | null };
  recentGameScores: Array<{
    id: string;
    score: number;
    accuracy: number | null;
    createdAt: string;
    session?: {
      mode: string;
      game?: { title: string; category: string };
    };
  }>;
  observations?: Array<{
    id: string;
    category: string;
    note: string;
    createdAt: string;
  }>;
}

export const ParentPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [children, setChildren] = useState<LinkedChild[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [progress, setProgress] = useState<ChildProgress | null>(null);
  const [linkCode, setLinkCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadChildren = useCallback(async () => {
    try {
      setError(null);
      const list = (await apiClient.get('/parent/children')) as LinkedChild[];
      setChildren(list);
      if (list.length > 0 && !selectedStudentId) {
        setSelectedStudentId(list[0].student.id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar anak'));
    }
  }, [selectedStudentId]);

  useEffect(() => {
    loadChildren();
  }, [loadChildren]);

  useEffect(() => {
    if (!selectedStudentId) {
      setProgress(null);
      return;
    }
    let active = true;
    async function loadProgress() {
      try {
        const res = (await apiClient.get(
          `/parent/children/${selectedStudentId}/progress`,
        )) as ChildProgress;
        if (active) setProgress(res);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat perkembangan anak'));
      }
    }
    loadProgress();
    return () => {
      active = false;
    };
  }, [selectedStudentId]);

  const handleLinkChild = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      setSuccessMsg(null);
      await apiClient.post('/parent/link-child', { code: linkCode.trim().toUpperCase() });
      setLinkCode('');
      setSuccessMsg('Anak berhasil ditautkan ke akun Anda!');
      await loadChildren();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menautkan kode anak'));
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12 overflow-x-hidden">
      <header className="bg-white border-b border-slate-200 px-3 sm:px-6 py-3.5 sm:py-4">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase text-emerald-600">TIRTANUSA Parent Portal</p>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 break-words">
              {user?.fullName || 'Wali Murid'}
            </h1>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="gap-1.5 shrink-0"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar</span>
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-6 mt-5 sm:mt-6 space-y-5">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 break-words">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-700 break-words">
            {successMsg}
          </div>
        )}

        <Card className="p-4 sm:p-5 space-y-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Tautkan Anak dengan Kode Sekolah</span>
          </h2>
          <form onSubmit={handleLinkChild} className="flex flex-col sm:flex-row gap-2.5">
            <Input
              required
              placeholder="Masukkan kode dari guru (mis. A1B2C3D4)"
              value={linkCode}
              onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
              className="uppercase tracking-widest font-bold"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full sm:w-auto shrink-0 whitespace-nowrap"
            >
              Tautkan Anak
            </Button>
          </form>
        </Card>

        <Card className="p-4 sm:p-5 space-y-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Anak Terhubung ({children.length})</span>
          </h2>
          {children.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada anak terhubung. Minta kode penghubung kepada guru kelas.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {children.map((item) => (
                <button
                  key={item.student.id}
                  type="button"
                  onClick={() => setSelectedStudentId(item.student.id)}
                  className={`w-full sm:w-auto min-w-0 max-w-full px-4 py-2.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                    selectedStudentId === item.student.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <p className="font-bold text-sm break-words">{item.student.fullName}</p>
                  <p className="text-xs opacity-80 break-words">
                    {item.student.class?.name || 'TK'} &bull; {item.student.school?.name || ''}
                  </p>
                </button>
              ))}
            </div>
          )}
        </Card>

        {progress && (
          <Card className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900 flex items-center gap-2 min-w-0">
                <Award className="w-5 h-5 text-amber-500 shrink-0" />
                <span className="break-words">
                  Riwayat Permainan {progress.student.nickname || progress.student.fullName}
                </span>
              </h2>
              <Badge variant="primary" className="shrink-0">
                {progress.recentGameScores.length} sesi
              </Badge>
            </div>

            {progress.recentGameScores.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 text-sm text-slate-500 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Belum ada catatan permainan yang tersimpan.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {progress.recentGameScores.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm break-words">
                        {item.session?.game?.title || 'Permainan TIRTANUSA'}
                      </p>
                      <p className="text-xs text-slate-500 break-words">
                        {new Date(item.createdAt).toLocaleString('id-ID')} &bull;{' '}
                        {item.session?.mode || 'INDIVIDUAL'}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="font-black text-indigo-700 text-base">{item.score} pts</p>
                      {item.accuracy !== null && (
                        <p className="text-xs text-slate-500">Akurasi {item.accuracy}%</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {progress?.observations && progress.observations.length > 0 && (
          <Card className="p-4 sm:p-5 space-y-3">
            <h2 className="font-bold text-slate-900">Catatan Observasi Guru</h2>
            <div className="space-y-2">
              {progress.observations.map((obs) => (
                <div key={obs.id} className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
                  <p className="text-xs font-bold text-amber-700 break-words">
                    {obs.category} &bull; {new Date(obs.createdAt).toLocaleDateString('id-ID')}
                  </p>
                  <p className="text-sm text-slate-800 mt-0.5 break-words">{obs.note}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </main>
    </div>
  );
};
