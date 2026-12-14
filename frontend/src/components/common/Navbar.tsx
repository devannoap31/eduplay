import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Gamepad2, GraduationCap, LayoutDashboard, LogIn, Menu, X } from 'lucide-react';
import { getAssetUrl } from '@/utils/asset.util';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const logoUrl = getAssetUrl('branding/logo/eduplay-logo.svg');
  const [menuOpenedAtPath, setMenuOpenedAtPath] = useState<string | null>(null);
  const isMobileMenuOpen = menuOpenedAtPath === location.pathname;

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpenedAtPath(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const isCurrent = (path: string) => location.pathname === path;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <Link
          to="/"
          onClick={() => setMenuOpenedAtPath(null)}
          className="flex items-center gap-2 min-w-0 shrink-0"
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="TIRTANUSA Logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-contain shrink-0"
            />
          ) : (
            <div className="bg-indigo-600 text-white p-2 rounded-xl shrink-0">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          )}
          <div className="flex items-center min-w-0">
            <span className="text-lg sm:text-xl font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent truncate">
              TIRTANUSA
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full shrink-0">
              Platform
            </span>
          </div>
        </Link>

        {/* Desktop & Tablet Navigation (>= 768px) */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-4 shrink-0" aria-label="Navigasi Utama">
          <Link
            to="/game-center"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
              isCurrent('/game-center')
                ? 'bg-amber-100 text-amber-900'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Game Center TK</span>
          </Link>

          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
              isCurrent('/dashboard')
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/login"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors ml-1 whitespace-nowrap"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>Masuk</span>
          </Link>
        </nav>

        {/* Mobile Menu Button (< 768px) */}
        <button
          type="button"
          data-testid="navbar-mobile-toggle"
          onClick={() =>
            setMenuOpenedAtPath((prev) =>
              prev === location.pathname ? null : location.pathname,
            )
          }
          aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={isMobileMenuOpen}
          aria-controls="navbar-mobile-menu"
          className="md:hidden p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0 cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Panel (< 768px) */}
      {isMobileMenuOpen && (
        <nav
          id="navbar-mobile-menu"
          data-testid="navbar-mobile-menu"
          aria-label="Menu Mobile"
          className="md:hidden border-t border-slate-200 bg-white px-3 py-3 space-y-1.5 shadow-lg"
        >
          <Link
            to="/game-center"
            onClick={() => setMenuOpenedAtPath(null)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              isCurrent('/game-center')
                ? 'bg-amber-100 text-amber-900'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Game Center TK</span>
          </Link>

          <Link
            to="/dashboard"
            onClick={() => setMenuOpenedAtPath(null)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              isCurrent('/dashboard')
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/login"
            onClick={() => setMenuOpenedAtPath(null)}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>Masuk</span>
          </Link>
        </nav>
      )}
    </header>
  );
};
