# TIRTANUSA &mdash; Interactive Learning Platform

TIRTANUSA adalah platform pembelajaran interaktif berbasis multimedia dan game-based learning untuk jenjang **TK, SD, dan SMP**. Proyek ini dikembangkan secara modular untuk mendukung kolaborasi tim mahasiswa beranggotakan 7 orang dengan arsitektur modern, bersih, dan scalable.

Target penerapan awal adalah **TK Al Kautsar**, dengan fondasi database dan backend yang mendukung multi-sekolah (**multi-school multi-tenant**).

---

## 🚀 Tech Stack

### Frontend
- **Framework & Tooling**: [React 19](https://react.dev/), [Vite 8](https://vitejs.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Routing**: [React Router 7](https://reactrouter.com/)
- **Networking**: [Axios](https://axios-http.com/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Testing**: [Vitest](https://vitest.dev/)

### Backend
- **Framework**: [NestJS 12](https://nestjs.com/) (Modular Monolith)
- **Language**: TypeScript
- **Database ORM**: [Prisma ORM 6](https://www.prisma.io/)
- **Database**: MySQL
- **Validation**: `class-validator`, `class-transformer`
- **Testing**: Vitest / Jest

---

## 📁 Struktur Root Project

```
TIRTANUSA/
│
├── frontend/             # Single Page Application (React + Vite + Tailwind)
├── backend/              # Modular Monolith REST API (NestJS + Prisma + MySQL)
├── docs/                 # Dokumentasi Teknis Sistem
│   ├── ARCHITECTURE.md
│   ├── FOLDER-STRUCTURE.md
│   ├── DATABASE-OVERVIEW.md
│   ├── GAME-ARCHITECTURE.md
│   ├── API-STRUCTURE.md
│   └── DEVELOPMENT-GUIDE.md
├── .env.example          # Template konfigurasi environment root
├── .gitignore            # Git ignore rule
└── README.md             # Dokumentasi utama proyek
```

---

## ⚙️ Persyaratan Sistem & Instalasi

1. **Node.js**: Versi LTS (v20.x, v22.x, atau v24.x)
2. **NPM**: Versi 10.x atau 11.x
3. **MySQL**: MySQL 8.x atau MariaDB (aktif pada port 3306)

---

## 🛠️ Cara Menjalankan Project

### 1. Konfigurasi Environment

Salin file `.env.example` ke file `.env` di masing-masing direktori:

**Frontend:**
```bash
cp frontend/.env.example frontend/.env
```

**Backend:**
```bash
cp backend/.env.example backend/.env
```

Pastikan variabel `DATABASE_URL` pada `backend/.env` telah disesuaikan dengan user dan password MySQL Anda.

---

### 2. Menjalankan Backend (NestJS)

```bash
cd backend
npm install
npm run start:dev
```

Server backend akan berjalan pada:
- **API Base URL**: `http://localhost:3000/api/v1`
- **Health Check Endpoint**: `http://localhost:3000/api/v1/health`
- **Game Catalog Endpoint**: `http://localhost:3000/api/v1/game-center/catalog`

---

### 3. Menjalankan Frontend (Vite)

Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```

Aplikasi frontend akan terbuka di browser pada:
- **Landing Page**: `http://localhost:5173/`
- **Game Center TK**: `http://localhost:5173/game-center`
- **Dashboard Guru/Admin**: `http://localhost:5173/dashboard`
- **Login Portal**: `http://localhost:5173/login`

---

### 4. Menjalankan Database Migration (Prisma)

Setelah service MySQL Anda aktif dan database telah dibuat:

```bash
cd backend
npx prisma migrate dev --name init
```

Untuk melihat database GUI:
```bash
npx prisma studio
```

---

## 🧪 Menjalankan Unit Testing & Build Check

### Frontend Testing & Build
```bash
cd frontend
npm run test     # Menjalankan Vitest
npm run build    # Memeriksa kompilasi TypeScript & bundling
```

### Backend Testing & Build
```bash
cd backend
npm run test     # Menjalankan unit test Vitest
npm run build    # Memeriksa kompilasi NestJS
```

---

## 🎮 5 Permainan Awal Jenjang TK

1. **Susun Angka** (`number-ordering`): Numerasi menyusun angka 1-5 dan melengkapi angka hilang.
2. **Pasangkan Gambar dan Kata** (`picture-word-match`): Mencocokkan gambar benda lucu dengan kosakata Bahasa Inggris.
3. **Belajar Menulis** (`guided-writing`): Menulis angka dan huruf Arab dengan stylus/jari pada Interactive Flat Panel (IFP).
4. **Kelompokkan Benda** (`sort-it`): Memilah objek berdasarkan warna, bentuk, atau kategori (buah vs hewan).
5. **Tebalkan Huruf dan Angka** (`trace-it`): Menebalkan huruf alfabet Latin A-Z dan angka 1-10.

---

## 📖 Dokumentasi Lanjutan

Silakan baca folder [docs/](file:///d:/data/KULIAH/Matkul/semester_5/PBL/eduplay/docs) untuk panduan arsitektur lebih lengkap:
- [ARCHITECTURE.md](file:///d:/data/KULIAH/Matkul/semester_5/PBL/eduplay/docs/ARCHITECTURE.md)
- [FOLDER-STRUCTURE.md](file:///d:/data/KULIAH/Matkul/semester_5/PBL/eduplay/docs/FOLDER-STRUCTURE.md)
- [DATABASE-OVERVIEW.md](file:///d:/data/KULIAH/Matkul/semester_5/PBL/eduplay/docs/DATABASE-OVERVIEW.md)
- [GAME-ARCHITECTURE.md](file:///d:/data/KULIAH/Matkul/semester_5/PBL/eduplay/docs/GAME-ARCHITECTURE.md)
- [API-STRUCTURE.md](file:///d:/data/KULIAH/Matkul/semester_5/PBL/eduplay/docs/API-STRUCTURE.md)
- [DEVELOPMENT-GUIDE.md](file:///d:/data/KULIAH/Matkul/semester_5/PBL/eduplay/docs/DEVELOPMENT-GUIDE.md)
