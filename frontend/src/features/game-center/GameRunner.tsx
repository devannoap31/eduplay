import React, { Component, Suspense } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { getRegisteredGame } from './game.registry';
import { getStoredGameAccessContext, getStoredGameCode } from '../../services/kiosk.service';

interface ErrorBoundaryState {
  hasError: boolean;
}

class GameLoadErrorBoundary extends Component<
  { children: React.ReactNode; gameTitle: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-sky-50 p-6">
          <div className="max-w-md w-full text-center p-8 bg-white rounded-3xl border-4 border-rose-300 shadow-lg">
            <h2 className="text-2xl font-black text-rose-800">Gagal Memuat Permainan</h2>
            <p className="text-slate-600 mt-2 font-medium">
              Terjadi kendala jaringan saat membuka <strong>{this.props.gameTitle}</strong>.
              Silakan periksa koneksi lalu coba lagi.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-2xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition cursor-pointer"
              >
                Coba Lagi
              </button>
              <Link
                to="/game-center"
                className="px-5 py-2.5 rounded-2xl bg-slate-200 text-slate-800 font-bold hover:bg-slate-300 transition"
              >
                Kembali ke Game Center
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const REQUIRE_GAME_ACCESS_CODE = false;

export const GameRunner: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/game-center" replace />;
  }

  const registered = getRegisteredGame(slug);
  const storedCode = getStoredGameCode();
  const storedContext = getStoredGameAccessContext();

  if (REQUIRE_GAME_ACCESS_CODE && (!storedCode || !storedContext)) {
    return <Navigate to="/game-center" replace />;
  }

  if (!registered) {
    return (
      <div className="text-center p-8 bg-white rounded-3xl border-4 border-rose-300">
        <h2 className="text-2xl font-black text-rose-800">Game Tidak Ditemukan</h2>
        <p className="text-slate-600 mt-2 font-medium">
          Modul permainan dengan slug &quot;{slug}&quot; belum terdaftar di Game Registry.
        </p>
      </div>
    );
  }

  if (REQUIRE_GAME_ACCESS_CODE && storedContext?.disabledGameSlugs.includes(slug)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50 p-6">
        <div className="max-w-md w-full text-center p-8 bg-white rounded-3xl border-4 border-slate-300 shadow-lg">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
            <Lock className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-800">Permainan Terkunci</h2>
          <p className="text-slate-600 mt-2 font-medium">
            Permainan <strong>{registered.definition.title}</strong> sedang dinonaktifkan untuk{' '}
            <strong>{storedContext.schoolName}</strong>.
          </p>
          <Link
            to="/game-center"
            className="mt-6 inline-block px-5 py-2.5 rounded-2xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition"
          >
            Kembali ke Game Center
          </Link>
        </div>
      </div>
    );
  }

  const GameComponent = registered.component;

  return (
    <GameLoadErrorBoundary gameTitle={registered.definition.title}>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-sky-50">
            <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <GameComponent />
      </Suspense>
    </GameLoadErrorBoundary>
  );
};
