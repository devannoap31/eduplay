import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarClock,
  Gamepad2,
  KeyRound,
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
    const isGracePeriod = user?.schoolContext?.subscription.isGracePeriod;
    async function loadSummary() {
      if (isGracePeriod) return;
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
  }, [user?.schoolContext?.subscription.isGracePeriod]);

  const subscription = user?.schoolContext?.subscription;
  const isRoot = user?.roles.includes('ROOT');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 break-words">
              Selamat Datang, {user?.fullName || 'Pengguna'}
            </h1>
            {user?.roles.map((role) => (
              <Badge key={role} variant="primary" className="shrink-0">
                {role}
              </Badge>
            ))}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            TIRTANUSA Portal &bull; Manajemen Sekolah, Kelas, Siswa, dan Kode Unik Game Center
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 w-full lg:w-auto shrink-0">
          {!subscription?.isGracePeriod && (
            <Link to="/dashboard/account" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="md"
                className="gap-2 w-full sm:w-auto min-h-[44px] px-5 rounded-xl"
              >
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>Kode Unik &amp; Profil</span>
              </Button>
            </Link>
          )}
          <Link to="/game-center" className="w-full sm:w-auto">
            <Button
              variant="kid"
              size="md"
              className="gap-2 w-full sm:w-auto min-h-[44px] px-5 py-2 text-sm rounded-xl border-2"
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>Buka Game Center</span>
            </Button>
          </Link>
        </div>
      </div>

      {!isRoot && subscription && (
        <Card className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-l-sky-500">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900 break-words">
                Masa Aktif {user?.schoolContext?.schoolName ?? 'Sekolah'}
              </h2>
              <p className="text-xs text-slate-600 font-medium break-words">
                {subscription.status === 'UNLIMITED' &&
                  'Aktif Selamanya (Mitra Resmi TIRTANUSA)'}
                {subscription.status === 'ACTIVE' &&
                  `Aktif hingga ${new Date(subscription.expiresAt!).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })} (Sisa ${subscription.daysRemaining ?? 0} hari)`}
                {subscription.status === 'GRACE_PERIOD' &&
                  `Masa aktif habis (Sisa masa tenggang ${subscription.graceDaysRemaining ?? 0} hari dari batas 5 hari)`}
              </p>
            </div>
          </div>
          <Badge
            variant={
              subscription.status === 'UNLIMITED' || subscription.status === 'ACTIVE'
                ? 'success'
                : 'warning'
            }
            className="shrink-0 self-start sm:self-center"
          >
            {subscription.status === 'UNLIMITED'
              ? 'Selamanya'
              : subscription.status === 'ACTIVE'
                ? `Sisa ${subscription.daysRemaining ?? 0} Hari`
                : 'Masa Tenggang'}
          </Badge>
        </Card>
      )}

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

      {!subscription?.isGracePeriod && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 sm:p-6 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <h3 className="font-black text-slate-900">Kelola Siswa &amp; Kode Akses</h3>
              <p className="text-sm text-slate-600">
                Tambahkan profil siswa TK tanpa akun login, terbitkan kode penghubung wali murid,
                atau buat kode Quick Access untuk siswa SD/SMP.
              </p>
            </div>
            <Link to="/dashboard/classes" className="w-full sm:w-auto self-start">
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                Buka Kelas &amp; Siswa
              </Button>
            </Link>
          </Card>

          <Card className="p-5 sm:p-6 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <h3 className="font-black text-slate-900">Siapkan Perangkat IFP TK</h3>
              <p className="text-sm text-slate-600">
                Kelola kode unik 6 digit agar papan IFP langsung memuat nama anak asli dan
                menyimpan hasil permainan ke database.
              </p>
            </div>
            <Link to="/dashboard/account" className="w-full sm:w-auto self-start">
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                Kelola Kode Unik IFP
              </Button>
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
};
