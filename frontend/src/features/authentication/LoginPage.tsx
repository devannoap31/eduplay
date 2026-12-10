import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  School,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore, type UserRole } from './auth.store';

type LoginTab = 'staff' | 'student';

function getDefaultRouteForRoles(roles: UserRole[]): string {
  if (roles.includes('PARENT')) return '/parent';
  if (roles.includes('STUDENT')) return '/student';
  return '/dashboard';
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, studentQuickLogin, isLoading, error, clearError } = useAuthStore();

  const [tab, setTab] = useState<LoginTab>('staff');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [schoolCode, setSchoolCode] = useState('TK-ALKAUTSAR');
  const [accessCode, setAccessCode] = useState('');

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await login(identifier.trim(), password);
      navigate(getDefaultRouteForRoles(user.roles), { replace: true });
    } catch {
      // Error is handled in store
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await studentQuickLogin(schoolCode.trim(), accessCode.trim());
      navigate('/student', { replace: true });
    } catch {
      // Error is handled in store
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-600 text-white rounded-2xl mb-3">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Masuk ke TIRTANUSA</h2>
          <p className="text-sm text-slate-500 mt-1">
            Portal Guru, Wali Murid, Administrator, dan Quick Access Siswa
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              clearError();
              setTab('staff');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
              tab === 'staff'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Staf &amp; Wali Murid
          </button>
          <button
            type="button"
            onClick={() => {
              clearError();
              setTab('student');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
              tab === 'student'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Quick Access Siswa
          </button>
        </div>

        {/* Notice for TK Students */}
        <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed font-medium">
            <strong>Siswa TK tidak perlu login di sini!</strong> Anak dapat langsung bermain di{' '}
            <Link to="/game-center" className="underline font-bold text-amber-900">
              Game Center TK
            </Link>
            .
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {tab === 'staff' ? (
          <form onSubmit={handleStaffLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email atau Username
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                <Input
                  type="text"
                  required
                  placeholder="guru.alkautsar@tirtanusa.local"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                <Input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full mt-2" disabled={isLoading}>
              {isLoading ? 'Memproses...' : 'Masuk'}
            </Button>

            <p className="text-center text-xs text-slate-500 pt-1">
              Wali murid baru?{' '}
              <Link to="/parent/register" className="font-bold text-indigo-600 hover:underline">
                Daftar Akun Wali Murid
              </Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleStudentLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Kode Sekolah
              </label>
              <div className="relative">
                <School className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                <Input
                  type="text"
                  required
                  placeholder="TK-ALKAUTSAR"
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value)}
                  className="pl-10 uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Kode Akses Siswa
              </label>
              <div className="relative">
                <KeyRound className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                <Input
                  type="text"
                  required
                  placeholder="Contoh: A1B2C3D4"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  className="pl-10 uppercase tracking-widest font-bold"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full mt-2" disabled={isLoading}>
              {isLoading ? 'Memeriksa...' : 'Masuk Sebagai Siswa'}
            </Button>
          </form>
        )}

        <div className="mt-6 pt-6 border-t border-slate-100 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
