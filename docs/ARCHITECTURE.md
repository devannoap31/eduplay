# TIRTANUSA &mdash; SYSTEM ARCHITECTURE

## 1. High-Level Architecture Overview

TIRTANUSA (Interactive Learning Platform) dirancang dengan arsitektur **Decoupled Client-Server**:
- **Frontend**: Single Page Application (SPA) berbasis **React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, dan Zustand**.
- **Backend**: **Modular Monolith** berbasis **NestJS, TypeScript, dan Prisma ORM**.
- **Database**: **MySQL** relational database dengan isolasi data multi-sekolah (`school_id`).
- **CDN / Object Storage**: Penyimpanan aset multimedia (gambar, sprite, audio, video) terpisah dari server aplikasi.

```mermaid
flowchart TD
    Client["Klien (Touchscreen IFP, Tablet, Laptop, HP)"]
    Frontend["Frontend (React + Vite + Tailwind)"]
    Backend["Backend REST API (NestJS Modular Monolith)"]
    Database[("MySQL Database (Prisma ORM)")]
    CDN["CDN / Static Assets Storage"]

    Client -->|Interaksi Web UI| Frontend
    Frontend -->|REST API Requests /api/v1| Backend
    Frontend -->|Fetch Media (getAssetUrl)| CDN
    Backend -->|Prisma Client Queries| Database
```

---

## 2. Multi-School Multi-Tenancy Architecture

Sistem mendukung implementasi awal di **TK Al Kautsar**, namun skema database dan business logic telah dirancang secara multi-tenant menggunakan strategi **Shared Database, Shared Schema with Discriminator Column (`school_id`)**:

1. Setiap entitas sekolah direpresentasikan dalam tabel `schools`.
2. Seluruh data operasional (`classes`, `students`, `teachers`, `subjects`, `game_sessions`) memiliki relasi langsung ke `school_id`.
3. Hak akses dibatasi menggunakan NestJS Guards (`SchoolScopeGuard` dan `RolesGuard`).

---

## 3. Role-Based Access Control (RBAC)

TIRTANUSA mendukung 5 hierarki role:

| Role | Tanggung Jawab & Hak Akses |
| :--- | :--- |
| **ROOT** | Akses platform global, manajemen sekolah, registrasi admin sekolah, konfigurasi platform lintas sekolah. |
| **SCHOOL_ADMIN** | Manajemen data internal sekolah, guru, kelas, siswa, mapping wali murid, dan laporan akademik sekolah. |
| **TEACHER (Guru)** | Manajemen materi pembelajaran, pelaksanaan sesi game TK di kelas, monitoring skor dan kemajuan belajar siswa. |
| **STUDENT (Siswa)** | **TK**: Akses instan tanpa login kredensial, pemanggilan giliran main (turn-call). **SD/SMP**: Akses dengan NISN / Nomor Siswa. |
| **PARENT (Wali Murid)**| Menghubungkan akun dengan siswa via `connection_code`, melihat grafik capaian belajar dan riwayat bermain anak. |

---

## 4. Frontend Architecture: Feature-Based

Frontend menggunakan **Feature-Based Architecture**:
- Setiap domain fungsional memiliki folder mandiri di dalam `src/features/`.
- Memisahkan komponen UI umum (`src/components/ui/`) dari komponen khusus game (`src/features/game-center/`).
- Mendukung lazy-loading per rute halaman untuk optimalisasi bundle size.

---

## 5. Backend Architecture: Modular Monolith

Backend mengadopsi prinsip **NestJS Modular Architecture**:
- Pemisahan ketat antara **Controller** (HTTP routing & DTO validation), **Service** (Core business logic), dan **Database layer** (Prisma ORM).
- **Global Pipes**: Validasi payload request otomatis menggunakan `class-validator` & `class-transformer`.
- **Global Interceptor**: Standardisasi struktur JSON response (`{ success: true, statusCode, data, timestamp }`).
- **Global Exception Filter**: Penanganan error terpusat yang aman dan informatif.
