import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Gamepad2, GraduationCap, LayoutDashboard, LogIn } from 'lucide-react';
import { getAssetUrl } from '@/utils/asset.util';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const logoUrl = getAssetUrl('branding/logo/eduplay-logo.svg');

  const isCurrent = (path: string) => location.pathname === path;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          {logoUrl ? (
            <img src={logoUrl} alt="TIRTANUSA Logo" className="w-10 h-10 rounded-xl object-contain" />
          ) : (
            <div className="bg-indigo-600 text-white p-2 rounded-xl">
              <GraduationCap className="w-6 h-6" />
            </div>
          )}
          <div>
            <span className="text-xl font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              TIRTANUSA
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full">
              Platform
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-4">
          <Link
            to="/game-center"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
              isCurrent('/game-center')
                ? 'bg-amber-100 text-amber-900'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-amber-500" />
            <span>Game Center TK</span>
          </Link>

          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
              isCurrent('/dashboard')
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/login"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors ml-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk</span>
          </Link>
        </nav>
      </div>
    </header>
  );
};
