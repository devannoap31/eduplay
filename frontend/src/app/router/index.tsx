import { Suspense, lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { GameLayout } from '../layouts/GameLayout';

// Lazy-loaded pages
const LandingPage = lazy(() =>
  import('../../features/landing/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const LoginPage = lazy(() =>
  import('../../features/authentication/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const DashboardPage = lazy(() =>
  import('../../features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const GameCenterHome = lazy(() =>
  import('../../features/game-center/GameCenterHome').then((m) => ({ default: m.GameCenterHome })),
);
const GameRunner = lazy(() =>
  import('../../features/game-center/GameRunner').then((m) => ({ default: m.GameRunner })),
);

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-3">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm font-bold text-slate-600">Memuat TIRTANUSA...</p>
    </div>
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <LandingPage />
          </Suspense>
        ),
      },
      {
        path: 'login',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: 'game-center',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <GameCenterHome />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '/game-center/play',
    element: <GameLayout />,
    children: [
      {
        path: ':slug',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <GameRunner />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '/dashboard',
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <DashboardPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
