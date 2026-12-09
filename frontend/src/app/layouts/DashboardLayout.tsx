import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  Trophy,
  BarChart3,
  School,
  Settings,
  ArrowLeft,
} from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: 'Ringkasan', path: '/dashboard', icon: BarChart3 },
    { label: 'Sekolah', path: '/dashboard/schools', icon: School },
    { label: 'Kelas & Siswa', path: '/dashboard/classes', icon: Users },
    { label: 'Materi Belajar', path: '/dashboard/materials', icon: BookOpen },
    { label: 'Sesi Game', path: '/dashboard/game-sessions', icon: Trophy },
    { label: 'Pengaturan', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100">
      {/* Sidebar for Desktop */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-3 px-3 py-4 border-b border-slate-800">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base">TIRTANUSA Portal</h2>
              <p className="text-xs text-slate-400">Guru &amp; Administrator</p>
            </div>
          </div>

          <nav className="mt-6 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800 mt-6">
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};
