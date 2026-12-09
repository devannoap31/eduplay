# TIRTANUSA &mdash; FOLDER STRUCTURE GUIDE

Panduan struktur direktori TIRTANUSA untuk kolaborasi 7 orang anggota tim pengembang.

```
TIRTANUSA/
│
├── frontend/                     # Frontend Application (React + Vite + TS)
│   ├── public/                   # Static assets publik
│   ├── src/
│   │   ├── app/
│   │   │   ├── layouts/          # RootLayout, DashboardLayout, GameLayout
│   │   │   ├── providers/        # Context & Query providers
│   │   │   └── router/           # React Router 7 config & routes definition
│   │   │
│   │   ├── components/
│   │   │   ├── ui/               # Button, Card, Badge, Input, Modal
│   │   │   ├── common/           # Navbar, Footer, Header
│   │   │   └── feedback/         # Loading, ErrorBoundary, AlertBanner
│   │   │
│   │   ├── features/             # Feature-based modular modules
│   │   │   ├── landing/          # Beranda TIRTANUSA
│   │   │   ├── authentication/   # Form login & registrasi
│   │   │   ├── dashboard/        # Dashboard ringkasan guru & admin
│   │   │   ├── schools/          # Manajemen multi-sekolah
│   │   │   ├── students/         # Manajemen siswa
│   │   │   ├── teachers/         # Manajemen guru
│   │   │   ├── parents/          # Portal wali murid
│   │   │   ├── classes/          # Manajemen kelas
│   │   │   ├── subjects/         # Mata pelajaran (Matematika, Inggris, IPAS)
│   │   │   ├── learning-materials/ # Konten & materi belajar
│   │   │   ├── evaluations/      # Evaluasi & tes
│   │   │   ├── game-center/      # Game Center TK & Arsitektur Game
│   │   │   │   ├── shared/       # Instructions, Timer, Feedback, Canvas
│   │   │   │   ├── session-manager/ # Multi-player turn calling, Zustand store
│   │   │   │   ├── scoring/      # Shared scoring & rules
│   │   │   │   ├── kindergarten/ # 5 Modul Game Awal TK
│   │   │   │   │   ├── number-ordering/   # 1. Susun Angka
│   │   │   │   │   ├── picture-word-match/# 2. Pasangkan Gambar dan Kata
│   │   │   │   │   ├── guided-writing/    # 3. Belajar Menulis (Canvas/Stylus)
│   │   │   │   │   ├── sort-it/           # 4. Kelompokkan Benda
│   │   │   │   │   └── trace-it/          # 5. Tebalkan Huruf dan Angka
│   │   │   │   ├── elementary-junior/     # Modul masa depan SD/SMP
│   │   │   │   ├── game.registry.ts       # Registry permainan
│   │   │   │   ├── GameCenterHome.tsx     # Katalog game TK
│   │   │   │   └── GameRunner.tsx         # Dynamic game player
│   │   │   └── reports/          # Laporan nilai & progres
│   │   │
│   │   ├── config/               # Validasi environment (env.config.ts)
│   │   ├── hooks/                # Custom hooks reusable
│   │   ├── services/             # Axios API client (apiClient)
│   │   ├── stores/               # Zustand global state
│   │   ├── styles/               # Tailwind CSS v4 & custom responsive styles
│   │   ├── types/                # Shared TypeScript definitions
│   │   ├── utils/                # Helper utilities (asset.util.ts)
│   │   └── main.tsx              # Entry point React
│   │
│   ├── .env.example              # Template environment frontend
│   ├── package.json              # Frontend dependencies
│   ├── tsconfig.json             # TypeScript root config
│   ├── tsconfig.app.json         # TypeScript app config (path aliases @/*)
│   └── vite.config.ts            # Vite + Tailwind v4 config
│
├── backend/                      # Backend REST API (NestJS + Prisma + MySQL)
│   ├── prisma/
│   │   └── schema.prisma         # Prisma schema (19 model entitas lengkap)
│   │
│   ├── src/
│   │   ├── common/
│   │   │   ├── decorators/       # @Roles(), @CurrentUser()
│   │   │   ├── guards/           # RolesGuard
│   │   │   ├── filters/          # AllExceptionsFilter
│   │   │   ├── interceptors/     # TransformInterceptor
│   │   │   └── utils/            # getAssetUrl()
│   │   │
│   │   ├── config/               # App configuration service
│   │   ├── database/             # PrismaService & DatabaseModule
│   │   │
│   │   ├── modules/              # 17 Modular Monolith Domain Modules
│   │   │   ├── health/           # Healthcheck /api/v1/health
│   │   │   ├── auth/             # Autentikasi
│   │   │   ├── users/            # Pengguna sistem
│   │   │   ├── roles/            # RBAC (5 roles)
│   │   │   ├── schools/          # Multi-sekolah
│   │   │   ├── students/         # Siswa (TK non-login & SD/SMP)
│   │   │   ├── teachers/         # Guru
│   │   │   ├── parents/          # Wali murid
│   │   │   ├── classes/          # Kelas
│   │   │   ├── subjects/         # Mata pelajaran
│   │   │   ├── learning-materials/ # Materi pembelajaran
│   │   │   ├── evaluations/      # Evaluasi
│   │   │   ├── game-center/      # Katalog game & registry
│   │   │   ├── game-sessions/    # Sesi game (Individual, Co-op, Battle)
│   │   │   ├── game-participants/# Manajemen giliran main anak
│   │   │   ├── scoring/          # Rekap skor & akurasi
│   │   │   ├── progress/         # Capaian & ketuntasan belajar
│   │   │   └── reports/          # Pelaporan data
│   │   │
│   │   ├── app.module.ts         # Root module NestJS
│   │   └── main.ts               # Entry point, prefix /api/v1, CORS, pipes
│   │
│   ├── .env.example              # Template environment backend
│   ├── package.json              # Backend dependencies
│   ├── prisma.config.ts          # Konfigurasi runtime Prisma
│   └── tsconfig.json             # TypeScript backend config
│
├── docs/                         # Dokumentasi Arsitektur & Panduan
│   ├── ARCHITECTURE.md
│   ├── FOLDER-STRUCTURE.md
│   ├── DATABASE-OVERVIEW.md
│   ├── GAME-ARCHITECTURE.md
│   ├── API-STRUCTURE.md
│   └── DEVELOPMENT-GUIDE.md
│
├── .gitignore                    # Root gitignore
├── .env.example                  # Root environment template
└── README.md                     # Panduan komprehensif project
```
