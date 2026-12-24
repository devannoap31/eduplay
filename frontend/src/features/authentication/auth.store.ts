import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  apiClient,
  getApiErrorMessage,
  REFRESH_TOKEN_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
} from '../../services/api.client';

export type UserRole = 'ROOT' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export interface SchoolSubscriptionDto {
  plan: 'TRIAL_7_DAYS' | 'MONTH_1' | 'MONTH_3' | 'MONTH_6' | 'YEAR_1' | 'UNLIMITED';
  status: 'UNLIMITED' | 'ACTIVE' | 'GRACE_PERIOD' | 'EXPIRED';
  startsAt: string | null;
  expiresAt: string | null;
  graceEndsAt: string | null;
  daysRemaining: number | null;
  graceDaysRemaining: number | null;
  isAccessAllowed: boolean;
  isGameCenterAllowed: boolean;
  isGracePeriod: boolean;
}

export interface SchoolContextDto {
  schoolId: string;
  schoolName: string;
  schoolCode: string;
  schoolStage?: 'TK' | 'SD' | 'SMP';
  subscription: SchoolSubscriptionDto;
  enabledModules: string[];
  disabledGameSlugs?: string[];
}

export interface AuthUser {
  id: string;
  email: string | null;
  fullName: string;
  roles: UserRole[];
  schoolId: string | null;
  schoolContext?: SchoolContextDto | null;
}

export interface QuickAccessStudent {
  id: string;
  fullName: string;
  nickname: string | null;
  schoolId: string;
  schoolName: string;
  class?: { id: string; name: string; level: string } | null;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

interface QuickAccessResponse {
  accessToken: string;
  student: QuickAccessStudent;
}

interface RegisterParentPayload {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  occupation?: string;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  student: QuickAccessStudent | null;
  isLoading: boolean;
  error: string | null;
  login: (identifier: string, password: string) => Promise<AuthUser>;
  studentQuickLogin: (schoolCode: string, code: string) => Promise<QuickAccessStudent>;
  registerParent: (payload: RegisterParentPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setUser: (user: AuthUser) => void;
  clearError: () => void;
}

function syncTokensToStorage(accessToken: string | null, refreshToken: string | null) {
  if (accessToken) {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      student: null,
      isLoading: false,
      error: null,

      login: async (identifier, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = (await apiClient.post('/auth/login', {
            identifier,
            password,
          })) as unknown as LoginResponse;

          syncTokensToStorage(res.accessToken, res.refreshToken);
          set({
            accessToken: res.accessToken,
            refreshToken: res.refreshToken,
            user: res.user,
            student: null,
            isLoading: false,
          });
          return res.user;
        } catch (err) {
          const message = getApiErrorMessage(err, 'Login gagal');
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },

      studentQuickLogin: async (schoolCode, code) => {
        set({ isLoading: true, error: null });
        try {
          const res = (await apiClient.post('/student-access/login', {
            schoolCode,
            code,
          })) as unknown as QuickAccessResponse;

          syncTokensToStorage(res.accessToken, null);
          const studentUser: AuthUser = {
            id: res.student.id,
            email: null,
            fullName: res.student.fullName,
            roles: ['STUDENT'],
            schoolId: res.student.schoolId,
          };

          set({
            accessToken: res.accessToken,
            refreshToken: null,
            user: studentUser,
            student: res.student,
            isLoading: false,
          });
          return res.student;
        } catch (err) {
          const message = getApiErrorMessage(err, 'Kode akses siswa tidak valid');
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },

      registerParent: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          const res = (await apiClient.post(
            '/parent/register',
            payload,
          )) as unknown as LoginResponse;

          syncTokensToStorage(res.accessToken, res.refreshToken);
          set({
            accessToken: res.accessToken,
            refreshToken: res.refreshToken,
            user: res.user,
            student: null,
            isLoading: false,
          });
          return res.user;
        } catch (err) {
          const message = getApiErrorMessage(err, 'Registrasi wali murid gagal');
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },

      logout: async () => {
        const refreshToken = get().refreshToken;
        if (refreshToken) {
          try {
            await apiClient.post('/auth/logout', { refreshToken });
          } catch {
            // Best-effort logout even if backend is unreachable
          }
        }
        syncTokensToStorage(null, null);
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          student: null,
          error: null,
        });
      },

      clearError: () => set({ error: null }),
      setUser: (user) => set({ user }),
      refreshProfile: async () => {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (!token) return;
        try {
          const me = (await apiClient.get('/auth/me')) as unknown as AuthUser;
          if (me?.id) {
            set({ user: me });
          }
        } catch (err: unknown) {
          const status = (err as { response?: { status?: number } })?.response?.status;
          if (status === 403) {
            syncTokensToStorage(null, null);
            set({
              accessToken: null,
              refreshToken: null,
              user: null,
              student: null,
            });
          }
        }
      },
    }),
    {
      name: 'tirtanusa-auth-store',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        student: state.student,
      }),
    },
  ),
);
