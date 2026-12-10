import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Gamepad2, LogOut } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface MaterialItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  subject?: { name: string };
}

export const StudentPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { student, user, logout } = useAuthStore();
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadMaterials() {
      try {
        const list = (await apiClient.get('/materials')) as MaterialItem[];
        if (active) setMaterials(list);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat materi belajar'));
      }
    }
    loadMaterials();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-sky-50 pb-12">
      <header className="bg-white border-b border-sky-100 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-sky-600">TIRTANUSA Siswa</p>
            <h1 className="text-lg font-black text-slate-900">
              Halo, {student?.nickname || user?.fullName || 'Siswa'}!
            </h1>
            {student?.class && (
              <p className="text-xs text-slate-500">
                {student.class.name} &bull; {student.schoolName}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Link to="/game-center">
              <Button variant="kid" size="sm" className="gap-1.5">
                <Gamepad2 className="w-4 h-4" />
                <span>Game Center</span>
              </Button>
            </Link>
            <Button type="button" variant="outline" size="sm" onClick={handleLogout} className="gap-1">
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6 space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
            {error}
          </div>
        )}

        <h2 className="font-black text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <span>Materi Belajar Tersedia ({materials.length})</span>
        </h2>

        {materials.length === 0 ? (
          <Card className="p-6 text-sm text-slate-500">
            Belum ada materi belajar yang dipublikasikan untuk sekolah Anda.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.map((m) => (
              <Card key={m.id} className="p-5 space-y-1.5">
                <p className="text-xs font-bold uppercase text-indigo-600">
                  {m.subject?.name || m.type}
                </p>
                <h3 className="font-bold text-slate-900">{m.title}</h3>
                {m.description && <p className="text-sm text-slate-600">{m.description}</p>}
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
