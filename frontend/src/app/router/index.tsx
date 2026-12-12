import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { GameLayout } from '../layouts/GameLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from '../../features/authentication/ProtectedRoute';

// Lazy loaded feature pages
const LandingPage = lazy(() =>
  import('../../features/landing/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const LoginPage = lazy(() =>
  import('../../features/authentication/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const ParentRegisterPage = lazy(() =>
  import('../../features/parents/ParentRegisterPage').then((m) => ({
    default: m.ParentRegisterPage,
  })),
);
const ParentPortalPage = lazy(() =>
  import('../../features/parents/ParentPortalPage').then((m) => ({ default: m.ParentPortalPage })),
);
const StudentPortalPage = lazy(() =>
  import('../../features/students/StudentPortalPage').then((m) => ({
    default: m.StudentPortalPage,
  })),
);
const DashboardPage = lazy(() =>
  import('../../features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const ClassesStudentsPage = lazy(() =>
  import('../../features/dashboard/ClassesStudentsPage').then((m) => ({
    default: m.ClassesStudentsPage,
  })),
);
const KioskTokensPage = lazy(() =>
  import('../../features/dashboard/KioskTokensPage').then((m) => ({
    default: m.KioskTokensPage,
  })),
);
const SchoolsModulesPage = lazy(() =>
  import('../../features/dashboard/SchoolsModulesPage').then((m) => ({
    default: m.SchoolsModulesPage,
  })),
);
const MaterialsPage = lazy(() =>
  import('../../features/dashboard/MaterialsPage').then((m) => ({
    default: m.MaterialsPage,
  })),
);
const TeachersSubjectsPage = lazy(() =>
  import('../../features/dashboard/TeachersSubjectsPage').then((m) => ({
    default: m.TeachersSubjectsPage,
  })),
);
const QuizzesReportsPage = lazy(() =>
  import('../../features/dashboard/QuizzesReportsPage').then((m) => ({
    default: m.QuizzesReportsPage,
  })),
);
const LiveSessionPage = lazy(() =>
  import('../../features/game-center/LiveSessionPage').then((m) => ({
    default: m.LiveSessionPage,
  })),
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
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <LandingPage />
      </Suspense>
    ),
  },
  {
    path: '/game-center',
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <GameCenterHome />
      </Suspense>
    ),
  },
  {
    path: '/live',
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <LiveSessionPage isHost={false} />
      </Suspense>
    ),
  },
  {
    path: '/live/:sessionId',
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <LiveSessionPage isHost={false} />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        path: 'login',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: 'parent/register',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ParentRegisterPage />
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
    element: <ProtectedRoute allowedRoles={['ROOT', 'SCHOOL_ADMIN', 'TEACHER']} />,
    children: [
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
            path: 'schools',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <SchoolsModulesPage />
              </Suspense>
            ),
          },
          {
            path: 'classes',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <ClassesStudentsPage />
              </Suspense>
            ),
          },
          {
            path: 'kiosk',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <KioskTokensPage />
              </Suspense>
            ),
          },
          {
            path: 'materials',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <MaterialsPage />
              </Suspense>
            ),
          },
          {
            element: <ProtectedRoute allowedRoles={['ROOT', 'SCHOOL_ADMIN']} />,
            children: [
              {
                path: 'teachers',
                element: (
                  <Suspense fallback={<LoadingFallback />}>
                    <TeachersSubjectsPage />
                  </Suspense>
                ),
              },
            ],
          },
          {
            path: 'quizzes',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <QuizzesReportsPage />
              </Suspense>
            ),
          },
          {
            path: 'live',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <LiveSessionPage isHost />
              </Suspense>
            ),
          },
          {
            path: '*',
            element: <Navigate to="/dashboard" replace />,
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['PARENT', 'ROOT']} />,
    children: [
      {
        path: '/parent',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ParentPortalPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['STUDENT', 'ROOT']} />,
    children: [
      {
        path: '/student',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <StudentPortalPage />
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
