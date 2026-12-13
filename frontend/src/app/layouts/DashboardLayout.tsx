import React, { useEffect } from 'react';
import { Outlet, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BarChart3,
  School,
  ArrowLeft,
  KeyRound,
  LogOut,
  BookOpen,
  ClipboardList,
  Radio,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { useAuthStore } from '../../features/authentication/auth.store';

function formatIndoDate(iso: string | null | undefined): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, refreshProfile } = useAuthStore();

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const isRoot = user?.roles.includes('ROOT');
  const isAdmin = Boolean(isRoot || user?.roles.includes('SCHOOL_ADMIN'));
  const schoolContext = user?.schoolContext;
  const isTkSchool = Boolean(!isRoot && schoolContext?.schoolStage === 'TK');
  const isGracePeriod = Boolean(!isRoot && schoolContext?.subscription.isGracePeriod);
  const enabledModules = schoolContext?.enabledModules;

  const isModuleEnabled = (code: string) => {
    if (isRoot || !enabledModules) return true;
    return enabledModules.includes(code);
  };

  const navItems = isGracePeriod
    ? [{ label: 'Ringkasan', path: '/dashboard', icon: BarChart3 }]
    : [
        { label: 'Ringkasan', path: '/dashboard', icon: BarChart3 },
        ...(isRoot ? [{ label: 'Sekolah & Modul', path: '/dashboard/schools', icon: School }] : []),
        ...(isAdmin ? [{ label: 'Guru & Mapel', path: '/dashboard/teachers', icon: UserCheck }] : []),
        { label: 'Kelas & Siswa', path: '/dashboard/classes', icon: Users },
        ...(isModuleEnabled('M04')
          ? [{ label: 'Materi Belajar', path: '/dashboard/materials', icon: BookOpen }]
          : []),
        ...(isModuleEnabled('M09') || isModuleEnabled('M10')
          ? [{ label: 'Kuis & Laporan', path: '/dashboard/quizzes', icon: ClipboardList }]
          : []),
        ...(isModuleEnabled('M08') && !isTkSchool
          ? [{ label: 'Live Session', path: '/dashboard/live', icon: Radio }]
          : []),
        { label: 'Kode Unik & Profil', path: '/dashboard/account', icon: KeyRound },
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100">
      {/* Sidebar for Desktop / Top Header for Mobile */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between md:justify-start gap-3 px-3 py-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-base">TIRTANUSA Portal</h2>
                <p className="text-xs text-slate-400 truncate max-w-[140px]">
                  {user?.fullName || 'Guru & Admin'}
                </p>
              </div>
            </div>
          </div>

          <nav className="mt-4 flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800 mt-4 flex items-center justify-between md:flex-col md:items-stretch gap-2">
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Beranda</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-300 hover:text-rose-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          {isGracePeriod && (
            <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 px-5 py-4 flex items-start gap-3 text-rose-900 shadow-sm">
              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-sm md:text-base">
                  Masa aktif habis, segera hubungi admin maksimal 5 hari setelah tanggal{' '}
                  {formatIndoDate(schoolContext?.subscription.expiresAt)} untuk memperpanjang masa aktif.
                </p>
                <p className="text-xs font-medium text-rose-700 mt-1">
                  Selama masa tenggang (sisa {schoolContext?.subscription.graceDaysRemaining ?? 0} hari),
                  fitur dashboard selain Ringkasan dan akses Game Center dikunci sementara.
                </p>
              </div>
            </div>
          )}
          {(isGracePeriod && location.pathname !== '/dashboard') ||
          (isTkSchool && location.pathname === '/dashboard/live') ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Outlet />
          )}
        </div>
      </main>
    </div>
  );
};
