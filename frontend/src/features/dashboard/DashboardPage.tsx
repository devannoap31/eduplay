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
  const showSideCards = !subscription?.isGracePeriod;

  return (
    <div
      className={
        showSideCards
          ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
          : 'space-y-5'
      }
    >
      {/* Kolom Utama Kiri: Hero Banner + Status Langganan + 4 Kartu Ringkasan */}
      <div className={showSideCards ? 'xl:col-span-8 space-y-5 min-w-0' : 'space-y-5'}>
        {/* Hero Welcome Banner — Terinspirasi Bentuk Referensi dengan Warna TIRTANUSA */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#0e465a] via-[#13607d] to-[#0284c7] p-5 sm:p-6 text-white shadow-[0_16px_34px_-14px_rgba(14,70,90,0.48)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 right-24 h-36 w-36 rounded-full bg-white/10 blur-xs"
          />
          <div className="relative min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-white break-words">
                Selamat Datang, {user?.fullName || 'Pengguna'}
              </h1>
              {user?.roles.map((role) => (
                <Badge
                  key={role}
                  variant="primary"
                  className="shrink-0 bg-white/20 text-white border border-white/25"
                >
                  {role}
                </Badge>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col sm:flex-row flex-wrap gap-2 w-full lg:w-auto shrink-0 rounded-2xl bg-white/12 border border-white/20 p-2 backdrop-blur-xs">
            {!subscription?.isGracePeriod && (
              <Link to="/dashboard/account" className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="md"
                  className="gap-2 w-full sm:w-auto min-h-[42px] px-4 rounded-xl bg-white text-[#0e465a] hover:bg-sky-50 font-extrabold shadow-xs"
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
                className="gap-2 w-full sm:w-auto min-h-[42px] px-4 py-2 text-sm rounded-xl border-2"
              >
                <Gamepad2 className="w-4 h-4 shrink-0" />
                <span>Buka Game Center</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Strip Masa Aktif Sekolah */}
        {!isRoot && subscription && (
          <div className="rounded-[22px] bg-white border border-[#cfe0ec] p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_10px_24px_-14px_rgba(14,70,90,0.16)]">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-2xl bg-[#e3eff8] text-[#0e6b8a] shrink-0">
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
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-800 font-medium">
            {error}
          </div>
        )}

        {/* 4 Kartu Ringkasan — Palet Berwarna Hidup Selaras TIRTANUSA (Tidak Pucat) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {/* Card 1: Sekolah */}
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0e465a] via-[#13607d] to-[#0284c7] p-4 flex flex-col justify-between gap-3 text-white shadow-[0_14px_26px_-10px_rgba(14,70,90,0.48)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 -right-5 h-20 w-20 rounded-full bg-white/12"
            />
            <div className="relative flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/25 text-white flex items-center justify-center shrink-0">
                <School className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-100">
                Sekolah
              </span>
            </div>
            <div className="relative rounded-xl bg-white/95 px-3 py-2 text-center shadow-2xs">
              <p className="text-2xl font-black text-[#0e465a] leading-none">
                {counts.schoolsCount}
              </p>
            </div>
          </div>

          {/* Card 2: Total Kelas */}
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#d9eefc] via-[#e5f4fd] to-[#c9e7fa] border border-[#96cbe8] p-4 flex flex-col justify-between gap-3 shadow-[0_12px_24px_-12px_rgba(2,132,199,0.28)]">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-2xl bg-[#0284c7] text-white flex items-center justify-center shadow-xs shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0e465a]">
                Total Kelas
              </span>
            </div>
            <div className="rounded-xl bg-white/90 border border-[#b4d9ef] px-3 py-2 text-center">
              <p className="text-2xl font-black text-[#0369a1] leading-none">
                {counts.classesCount}
              </p>
            </div>
          </div>

          {/* Card 3: Total Siswa */}
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#d6f4ea] via-[#e3f8f0] to-[#c1ecdd] border border-[#8fd7be] p-4 flex flex-col justify-between gap-3 shadow-[0_12px_24px_-12px_rgba(5,150,105,0.26)]">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-2xl bg-[#059669] text-white flex items-center justify-center shadow-xs shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#065f46]">
                Total Siswa
              </span>
            </div>
            <div className="rounded-xl bg-white/90 border border-[#a9e2cd] px-3 py-2 text-center">
              <p className="text-2xl font-black text-[#047857] leading-none">
                {counts.studentsCount}
              </p>
            </div>
          </div>

          {/* Card 4: Game Aktif */}
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#fdecc8] via-[#fef2d9] to-[#fbdba0] border border-[#efc06e] p-4 flex flex-col justify-between gap-3 shadow-[0_12px_24px_-12px_rgba(217,119,6,0.26)]">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-2xl bg-[#d97706] text-white flex items-center justify-center shadow-xs shrink-0">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#92400e]">
                Game Aktif
              </span>
            </div>
            <div className="rounded-xl bg-white/90 border border-[#f5d08a] px-3 py-2 text-center">
              <p className="text-2xl font-black text-[#b45309] leading-none">
                {counts.gamesCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Panel Kanan (Soft Framed Panel ala Referensi untuk 2 Kartu Akses Cepat) */}
      {showSideCards && (
        <div className="xl:col-span-4 rounded-[28px] bg-[#e2eff7] border border-[#c6dfee] p-4 sm:p-5 space-y-4 shadow-[0_12px_28px_-14px_rgba(14,70,90,0.14)]">
          {/* Card Aksi 1: Kelola Siswa & Kode Akses */}
          <div className="rounded-[22px] bg-white border border-[#d0e2ee] overflow-hidden shadow-xs flex flex-col justify-between">
            <div className="px-4 py-3 bg-[#0e465a] text-white flex items-center gap-2.5">
              <span className="p-1.5 rounded-xl bg-white/15">
                <Users className="w-4 h-4 shrink-0" />
              </span>
              <h3 className="font-extrabold text-sm leading-tight">
                Kelola Siswa &amp; Kode Akses
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Tambahkan profil siswa TK tanpa akun login, terbitkan kode penghubung wali murid,
                atau buat kode Quick Access untuk siswa SD/SMP.
              </p>
              <Link to="/dashboard/students" className="block">
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full rounded-full bg-[#0e465a] hover:bg-[#093545] text-white font-bold shadow-xs"
                >
                  Buka Data Siswa
                </Button>
              </Link>
            </div>
          </div>

          {/* Card Aksi 2: Siapkan Perangkat IFP TK */}
          <div className="rounded-[22px] bg-white border border-[#d0e2ee] overflow-hidden shadow-xs flex flex-col justify-between">
            <div className="px-4 py-3 bg-[#0284c7] text-white flex items-center gap-2.5">
              <span className="p-1.5 rounded-xl bg-white/15">
                <KeyRound className="w-4 h-4 shrink-0" />
              </span>
              <h3 className="font-extrabold text-sm leading-tight">
                Siapkan Perangkat IFP TK
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Kelola kode unik 6 digit agar papan IFP langsung memuat nama anak asli dan
                menyimpan hasil permainan ke database.
              </p>
              <Link to="/dashboard/account" className="block">
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full rounded-full bg-[#0e465a] hover:bg-[#093545] text-white font-bold shadow-xs"
                >
                  Kelola Kode Unik IFP
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
