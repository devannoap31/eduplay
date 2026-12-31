import React, { useEffect, useState } from 'react';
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
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
  ChevronDown,
  Gamepad2,
  FileBarChart2,
  BookMarked,
} from 'lucide-react';
import { getAssetUrl } from '@/utils/asset.util';
import { useAuthStore, type UserRole } from '../../features/authentication/auth.store';
import { GAME_QUESTION_EDITORS } from '../../features/dashboard/game-questions/game-questions.registry';

function formatIndoDate(iso: string | null | undefined): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getRoleDisplayLabel(roles: UserRole[] | undefined): string {
  if (!roles || roles.length === 0) return 'Pengguna';
  if (roles.includes('ROOT')) return 'Root Admin';
  if (roles.includes('SCHOOL_ADMIN')) return 'Admin Sekolah';
  if (roles.includes('TEACHER')) return 'Guru';
  if (roles.includes('PARENT')) return 'Wali Murid';
  if (roles.includes('STUDENT')) return 'Siswa';
  return roles[0];
}

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, refreshProfile } = useAuthStore();

  const [drawerOpenedPath, setDrawerOpenedPath] = useState<string | null>(null);
  const isMobileMenuOpen = drawerOpenedPath === location.pathname;
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(() =>
    location.pathname.startsWith('/dashboard/game-questions'),
  );
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    // Start compact on tablet portrait widths so main workspace stays roomy
    return window.innerWidth >= 768 && window.innerWidth < 1024;
  });

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpenedPath(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const logoUrl = getAssetUrl('branding/logo/eduplay-logo.svg');
  const isRoot = user?.roles.includes('ROOT');
  const isAdmin = Boolean(isRoot || user?.roles.includes('SCHOOL_ADMIN'));
  const isTeacherOnly = Boolean(
    user?.roles.includes('TEACHER') && !isRoot && !user?.roles.includes('SCHOOL_ADMIN'),
  );
  const schoolContext = user?.schoolContext;
  const isTkSchool = Boolean(!isRoot && schoolContext?.schoolStage === 'TK');
  const isTkSchoolAdmin = Boolean(!isRoot && user?.roles.includes('SCHOOL_ADMIN') && isTkSchool);
  const isGracePeriod = Boolean(!isRoot && schoolContext?.subscription.isGracePeriod);
  const enabledModules = schoolContext?.enabledModules;
  const disabledGameSlugs = schoolContext?.disabledGameSlugs ?? [];

  const roleLabel = getRoleDisplayLabel(user?.roles);
  const userName = user?.fullName || 'Pengguna';
  const schoolLabel = isRoot
    ? 'Multi-Sekolah'
    : schoolContext?.schoolName
      ? `${schoolContext.schoolName}${schoolContext.schoolStage ? ` (${schoolContext.schoolStage})` : ''}`
      : null;

  const isModuleEnabled = (code: string) => {
    if (isRoot || !enabledModules) return true;
    return enabledModules.includes(code);
  };

  const navItems = isGracePeriod
    ? [{ label: 'Ringkasan', path: '/dashboard', icon: BarChart3 }]
    : [
        { label: 'Ringkasan', path: '/dashboard', icon: BarChart3 },
        ...(isRoot ? [{ label: 'Sekolah & Modul', path: '/dashboard/schools', icon: School }] : []),
        ...(isAdmin
          ? [
              { label: 'Guru', path: '/dashboard/teachers', icon: UserCheck },
              ...(!isTkSchoolAdmin
                ? [{ label: 'Mata Pelajaran', path: '/dashboard/subjects', icon: BookMarked }]
                : []),
            ]
          : []),
        ...(isAdmin
          ? [
              { label: 'Kelas', path: '/dashboard/classes', icon: Layers },
              { label: 'Siswa', path: '/dashboard/students', icon: Users },
            ]
          : [{ label: 'Siswa', path: '/dashboard/students', icon: Users }]),
        ...(!isRoot && !isTkSchool && isModuleEnabled('M04')
          ? [{ label: 'Materi Belajar', path: '/dashboard/materials', icon: BookOpen }]
          : []),
        ...(!isRoot && !isTkSchool && isModuleEnabled('M09')
          ? [{ label: 'Kuis', path: '/dashboard/quizzes', icon: ClipboardList }]
          : []),
        ...(!isRoot && isModuleEnabled('M10')
          ? [{ label: 'Laporan', path: '/dashboard/reports', icon: FileBarChart2 }]
          : []),
        ...(!isRoot && isModuleEnabled('M08') && !isTkSchool
          ? [{ label: 'Live Session', path: '/dashboard/live', icon: Radio }]
          : []),
        {
          label: isRoot ? 'Profil' : 'Kode Unik & Profil',
          path: '/dashboard/account',
          icon: KeyRound,
        },
      ];

  const showGameQuestionsDropdown = !isGracePeriod && !isRoot && isModuleEnabled('M13');
  const isOnGameQuestionRoute = location.pathname.startsWith('/dashboard/game-questions');
  const activeGameTitle = isOnGameQuestionRoute
    ? GAME_QUESTION_EDITORS.find((g) => location.pathname === `/dashboard/game-questions/${g.slug}`)
        ?.title
    : null;
  const activeNavItem = activeGameTitle
    ? { label: activeGameTitle }
    : location.pathname.startsWith('/dashboard/reports')
      ? { label: 'Laporan' }
      : (navItems.find((item) => item.path === location.pathname) ?? navItems[0]);

  const handleLogout = async () => {
    setDrawerOpenedPath(null);
    await logout();
    navigate('/login', { replace: true });
  };

  const renderBrandLogo = (sizeClass = 'w-9 h-9') =>
    logoUrl ? (
      <img
        src={logoUrl}
        alt="Logo Aplikasi"
        className={`${sizeClass} rounded-xl object-contain shrink-0`}
      />
    ) : (
      <div className="bg-indigo-600 p-2 rounded-xl text-white shrink-0">
        <GraduationCap className="w-5 h-5" />
      </div>
    );

  const renderNavLinks = (
    collapsed: boolean,
    onNavigate?: () => void,
    withCurvedActive = false,
  ) => (
    <nav aria-label="Navigasi Dashboard" className="flex flex-col gap-1 py-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active =
          item.path === '/dashboard/reports'
            ? location.pathname.startsWith('/dashboard/reports')
            : location.pathname === item.path;
        return (
          <React.Fragment key={item.path}>
            <Link
              to={item.path}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex items-center text-sm transition-colors ${
                collapsed
                  ? active && withCurvedActive
                    ? 'justify-center py-3 pl-2 pr-2 tn-sidebar-active'
                    : active
                      ? 'justify-center rounded-xl px-2 py-3 bg-[#eef5f9] text-[#0e465a] font-bold shadow-sm'
                      : `justify-center rounded-l-full py-3 pl-2 pr-2 text-sky-100/90 hover:bg-white/10 hover:text-white font-medium ${
                          withCurvedActive ? 'mr-2' : 'rounded-xl'
                        }`
                  : active && withCurvedActive
                    ? 'gap-3 pl-4 pr-4 py-2.5 tn-sidebar-active'
                    : active
                      ? 'gap-3 px-4 py-2.5 rounded-xl bg-[#eef5f9] text-[#0e465a] font-bold shadow-sm'
                      : `gap-3 px-4 py-2.5 rounded-l-full font-medium text-sky-100/90 hover:bg-white/10 hover:text-white ${
                          withCurvedActive ? 'mr-3 lg:mr-4' : 'rounded-xl'
                        }`
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {collapsed ? (
                <span className="sr-only">{item.label}</span>
              ) : (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
            {item.path === '/dashboard/students' && showGameQuestionsDropdown && (
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    if (collapsed) {
                      setIsSidebarCollapsed(false);
                      setIsGameMenuOpen(true);
                    } else {
                      setIsGameMenuOpen((prev) => !prev);
                    }
                  }}
                  title={collapsed ? 'Edit Soal Game Center' : undefined}
                  aria-label="Edit Soal Game Center"
                  aria-expanded={!collapsed && isGameMenuOpen}
                  className={`group relative flex items-center rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                    collapsed
                      ? `justify-center py-3 pl-2 pr-2 ${withCurvedActive ? 'mr-2' : ''}`
                      : `justify-between gap-2 px-4 py-2.5 ${withCurvedActive ? 'mr-3 lg:mr-4' : ''}`
                  } ${
                    isOnGameQuestionRoute
                      ? 'bg-white/15 text-white border border-white/20'
                      : 'text-sky-100/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Gamepad2 className="w-4 h-4 shrink-0" />
                    {collapsed ? (
                      <span className="sr-only">Edit Soal Game Center</span>
                    ) : (
                      <span className="truncate">Edit Soal Game Center</span>
                    )}
                  </span>
                  {!collapsed && (
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                        isGameMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </button>
                {!collapsed && isGameMenuOpen && (
                  <div className="ml-4 pl-2.5 border-l border-white/20 flex flex-col gap-1 py-1.5">
                    {GAME_QUESTION_EDITORS.map((game) => {
                      const gamePath = `/dashboard/game-questions/${game.slug}`;
                      const gameActive = location.pathname === gamePath;
                      const isDisabled = disabledGameSlugs.includes(game.slug);
                      return (
                        <Link
                          key={game.slug}
                          to={gamePath}
                          onClick={onNavigate}
                          aria-current={gameActive ? 'page' : undefined}
                          className={`flex items-center justify-between gap-2 px-3 py-2 text-xs transition-colors ${
                            gameActive && withCurvedActive
                              ? 'tn-sidebar-active pr-4'
                              : gameActive
                                ? 'rounded-xl bg-[#eef5f9] text-[#0e465a] font-bold shadow-sm'
                                : isDisabled
                                  ? `rounded-l-full text-sky-200/70 hover:bg-white/10 hover:text-white font-medium ${
                                      withCurvedActive ? 'mr-3 lg:mr-4' : 'rounded-lg'
                                    }`
                                  : `rounded-l-full text-sky-100/90 hover:bg-white/10 hover:text-white font-medium ${
                                      withCurvedActive ? 'mr-3 lg:mr-4' : 'rounded-lg'
                                    }`
                          }`}
                        >
                          <span className="truncate">{game.title}</span>
                          {isDisabled && (
                            <span
                              className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                gameActive
                                  ? 'bg-[#0e465a]/15 text-[#0e465a]'
                                  : 'bg-rose-500/25 text-rose-200'
                              }`}
                            >
                              Nonaktif
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex flex-col md:flex-row bg-[#eef5f9] overflow-x-hidden print:block print:h-auto print:overflow-visible print:bg-white">
      {/* Mobile Top Bar (< 768px) */}
      <header className="md:hidden sticky top-0 z-30 bg-[#164a5d] text-white border-b border-white/15 px-3 py-2.5 flex items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            data-testid="dashboard-mobile-menu-btn"
            onClick={() => setDrawerOpenedPath(location.pathname)}
            aria-label="Buka menu navigasi"
            aria-expanded={isMobileMenuOpen}
            aria-controls="dashboard-mobile-drawer"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          {renderBrandLogo('w-8 h-8')}
          <div className="min-w-0">
            <p className="font-bold text-sm leading-tight truncate">TIRTANUSA Portal</p>
            <p className="text-[11px] text-slate-300 truncate">
              {activeNavItem?.label || 'Ringkasan'} &bull; {roleLabel}
            </p>
          </div>
        </div>

        <span className="shrink-0 max-w-[110px] truncate rounded-full bg-indigo-500/25 border border-indigo-400/40 px-2.5 py-1 text-[11px] font-semibold text-indigo-100">
          {userName}
        </span>
      </header>

      {/* Mobile Slide-Over Drawer Overlay */}
      {isMobileMenuOpen && (
        <div
          data-testid="dashboard-mobile-overlay"
          onClick={() => setDrawerOpenedPath(null)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Mobile Slide-Over Drawer */}
      <aside
        id="dashboard-mobile-drawer"
        data-testid="dashboard-mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu Navigasi Dashboard"
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#164a5d] text-white flex flex-col justify-between p-4 shadow-2xl transition-transform duration-200 ease-out md:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              {renderBrandLogo('w-9 h-9')}
              <div className="min-w-0">
                <h2 className="font-bold text-sm leading-tight">TIRTANUSA Portal</h2>
                <p className="text-xs text-slate-300 truncate">{userName}</p>
              </div>
            </div>
            <button
              type="button"
              data-testid="dashboard-mobile-close-btn"
              onClick={() => setDrawerOpenedPath(null)}
              aria-label="Tutup menu navigasi"
              className="p-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-3 px-2.5 py-2 rounded-xl bg-slate-800/75 border border-slate-700/80 space-y-0.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              {roleLabel}
            </p>
            {schoolLabel && (
              <p className="text-xs font-medium text-slate-200 truncate">{schoolLabel}</p>
            )}
          </div>

          <div className="mt-4 overflow-y-auto flex-1 pr-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {renderNavLinks(false, () => setDrawerOpenedPath(null))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 mt-3 flex flex-col gap-1.5">
          <Link
            to="/"
            onClick={() => setDrawerOpenedPath(null)}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Beranda</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-300 hover:text-rose-200 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Tablet & Desktop Collapsible Sticky Sidebar (>= 768px) */}
      <aside
        data-testid="dashboard-desktop-sidebar"
        className={`hidden md:flex md:sticky md:top-0 md:h-screen bg-[#164a5d] text-white shrink-0 flex-col justify-between py-4 transition-[width] duration-200 ease-out print:hidden ${
          isSidebarCollapsed ? 'md:w-20 pl-2 pr-0' : 'md:w-64 pl-3 lg:pl-4 pr-0'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div
            className={`relative flex flex-col items-center border-b border-white/15 ${
              isSidebarCollapsed ? 'pr-2 pb-5 pt-1 gap-4' : 'pr-3 lg:pr-4 pb-4'
            }`}
          >
            <button
              type="button"
              data-testid="dashboard-sidebar-collapse-btn"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              aria-label={isSidebarCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
              aria-expanded={!isSidebarCollapsed}
              title={isSidebarCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
              className={`${
                isSidebarCollapsed ? '' : 'absolute top-0 right-3 lg:right-4'
              } p-2 rounded-xl text-sky-100/85 hover:bg-white/12 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-300 shrink-0 cursor-pointer transition-colors`}
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <div className="rounded-full p-1 bg-white/10 ring-2 ring-white/25">
              {renderBrandLogo(isSidebarCollapsed ? 'w-10 h-10 rounded-full' : 'w-13 h-13 rounded-full')}
            </div>

            {!isSidebarCollapsed && (
              <div className="mt-2.5 text-center min-w-0 w-full px-1">
                <h2 className="font-bold text-sm text-white leading-tight truncate" title={userName}>
                  {userName}
                </h2>
                <p className="text-[11px] text-sky-100/80 truncate mt-0.5" title={schoolLabel || roleLabel}>
                  {roleLabel}
                  {schoolLabel ? ` • ${schoolLabel}` : ''}
                </p>
              </div>
            )}
          </div>

          <div className="mt-3 overflow-y-auto overflow-x-hidden flex-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {renderNavLinks(isSidebarCollapsed, undefined, true)}
          </div>
        </div>

        <div
          className={`pt-3 border-t border-white/15 mt-3 flex flex-col gap-1 ${
            isSidebarCollapsed ? 'pr-2' : 'pr-3 lg:pr-4'
          }`}
        >
          <Link
            to="/"
            title={isSidebarCollapsed ? 'Beranda' : undefined}
            aria-label="Beranda"
            className={`flex items-center rounded-xl py-2 text-xs font-semibold text-sky-100/85 hover:text-white hover:bg-white/10 transition-colors ${
              isSidebarCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3.5'
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>Beranda</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title={isSidebarCollapsed ? 'Keluar' : undefined}
            aria-label="Keluar"
            className={`flex items-center rounded-xl py-2 text-xs font-semibold text-rose-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer ${
              isSidebarCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3.5'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 min-h-0 p-3 sm:p-5 lg:p-8 overflow-y-scroll overflow-x-hidden print:p-0 print:overflow-visible">
        <div className="max-w-6xl mx-auto space-y-6">
          {isGracePeriod && (
            <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3.5 sm:px-5 sm:py-4 flex items-start gap-3 text-rose-900 shadow-sm">
              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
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
          {isGracePeriod && location.pathname !== '/dashboard' ? (
            <Navigate to="/dashboard" replace />
          ) : isTeacherOnly && location.pathname === '/dashboard/classes' ? (
            <Navigate to="/dashboard/students" replace />
          ) : isTkSchool &&
            (location.pathname === '/dashboard/live' ||
              location.pathname === '/dashboard/quizzes' ||
              location.pathname === '/dashboard/subjects') ? (
            <Navigate to="/dashboard" replace />
          ) : isRoot &&
            (location.pathname === '/dashboard/materials' ||
              location.pathname === '/dashboard/quizzes' ||
              location.pathname === '/dashboard/reports' ||
              location.pathname === '/dashboard/live' ||
              location.pathname.startsWith('/dashboard/game-questions')) ? (
            <Navigate to="/dashboard" replace />
          ) : !isRoot &&
            !isModuleEnabled('M13') &&
            location.pathname.startsWith('/dashboard/game-questions') ? (
            <Navigate to="/dashboard" replace />
          ) : isTkSchool && location.pathname === '/dashboard/materials' ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Outlet />
          )}
        </div>
      </main>
    </div>
  );
};
