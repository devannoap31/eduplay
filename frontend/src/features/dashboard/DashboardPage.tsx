import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Gamepad2,
  MonitorSmartphone,
  School,
  Users,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface SummaryCounts {
  classesCount: number;
  studentsCount: number;
  schoolsCount: number;
  gamesCount: number;
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [counts, setCounts] = useState<SummaryCounts>({
    classesCount: 0,
    studentsCount: 0,
    schoolsCount: 0,
    gamesCount: 0,
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        const [classes, students, schools, games] = await Promise.all([
          apiClient.get('/classes') as Promise<unknown[]>,
          apiClient.get('/students') as Promise<unknown[]>,
          apiClient.get('/schools') as Promise<unknown[]>,
          apiClient.get('/games') as Promise<unknown[]>,
        ]);
        if (!active) return;
        setCounts({
          classesCount: classes.length,
          studentsCount: students.length,
          schoolsCount: schools.length,
          gamesCount: games.length,
        });
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Gagal memuat ringkasan dari backend'));
      }
    }
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900">
              Selamat Datang, {user?.fullName || 'Pengguna'}
            </h1>
            {user?.roles.map((role) => (
              <Badge key={role} variant="primary">
                {role}
              </Badge>
            ))}
          </div>
          <p className="text-sm text-slate-500 font-medium">
            TIRTANUSA Portal &bull; Manajemen Sekolah, Kelas, Siswa, dan Kiosk IFP
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/kiosk">
            <Button variant="primary" size="md" className="gap-2">
              <MonitorSmartphone className="w-4 h-4" />
              <span>Token Kiosk IFP</span>
            </Button>
          </Link>
          <Link to="/game-center">
            <Button variant="kid" size="md" className="gap-2">
              <Gamepad2 className="w-5 h-5" />
              <span>Buka Game Center</span>
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-800 font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl">
              <School className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Sekolah</p>
              <p className="text-2xl font-black text-slate-900">{counts.schoolsCount}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="bg-sky-100 text-sky-600 p-3 rounded-2xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Total Kelas</p>
              <p className="text-2xl font-black text-slate-900">{counts.classesCount}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-2xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Total Siswa</p>
              <p className="text-2xl font-black text-slate-900">{counts.studentsCount}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 text-amber-600 p-3 rounded-2xl">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Game Aktif</p>
              <p className="text-2xl font-black text-slate-900">{counts.gamesCount}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 space-y-3">
          <h3 className="font-black text-slate-900">Kelola Siswa &amp; Kode Akses</h3>
          <p className="text-sm text-slate-600">
            Tambahkan profil siswa TK tanpa akun login, terbitkan kode penghubung wali murid, atau
            buat kode Quick Access untuk siswa SD/SMP.
          </p>
          <Link to="/dashboard/classes">
            <Button variant="outline" size="sm">
              Buka Kelas &amp; Siswa
            </Button>
          </Link>
        </Card>

        <Card className="p-6 space-y-3">
          <h3 className="font-black text-slate-900">Siapkan Perangkat IFP TK</h3>
          <p className="text-sm text-slate-600">
            Buat token kiosk per kelas TK agar papan IFP langsung memuat nama anak asli dan
            menyimpan hasil permainan ke database.
          </p>
          <Link to="/dashboard/kiosk">
            <Button variant="outline" size="sm">
              Kelola Token Kiosk
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
};
