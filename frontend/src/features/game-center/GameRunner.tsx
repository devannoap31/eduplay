import React, { Component, Suspense } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { getRegisteredGame } from './game.registry';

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

const GameLoadingFallback: React.FC<{ title: string }> = ({ title }) => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-100 to-cyan-50 p-6">
    <div className="flex flex-col items-center gap-4 bg-white/90 px-8 py-6 rounded-3xl border-4 border-sky-300 shadow-md">
      <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-base font-extrabold text-sky-900">Memuat {title}...</p>
    </div>
  </div>
);

export const GameRunner: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/game-center" replace />;
  }

  const registered = getRegisteredGame(slug);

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

  const GameComponent = registered.component;

  return (
    <GameLoadErrorBoundary gameTitle={registered.definition.title}>
      <Suspense fallback={<GameLoadingFallback title={registered.definition.title} />}>
        <GameComponent />
      </Suspense>
    </GameLoadErrorBoundary>
  );
};
