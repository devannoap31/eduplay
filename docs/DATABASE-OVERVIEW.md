# TIRTANUSA &mdash; DATABASE OVERVIEW &amp; ERD

## 1. Konsep Desain Database

Database TIRTANUSA menggunakan **MySQL** dengan **Prisma ORM** yang dioptimalkan untuk skalabilitas, integritas data referensial, dan kemudahan kolaborasi tim.

### Alasan Keputusan Desain:
1. **Multi-Tenancy (`school_id`)**: Seluruh entitas akademik (Kelas, Siswa, Guru, Sesi Game) memuat `school_id` berindeks untuk menjamin isolasi data antar sekolah.
2. **Akun Fleksibel Siswa TK (`userId` bernilai `null`)**: Anak usia TK tidak diwajibkan memiliki email atau username/password. Profil siswa TK langsung dibuat di tabel `students`.
3. **Kode Penghubung Wali Murid (`connection_code`)**: Wali murid menghubungkan diri dengan anak menggunakan token unik pada tabel `students`, kemudian dicatat di tabel relasi `parent_students`.
4. **Multiplayer & Sesi Game Terpusat**: Memisahkan definisi game (`games`) dari jalannya sesi (`game_sessions`), tim (`teams`), peserta (`game_participants`), dan perolehan nilai (`game_scores`).
5. **Asset Referencing**: Database tidak menyimpan file biner gambar/audio melainkan hanya menyimpan string referensi path atau URL aset CDN (`asset_key`).

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    SCHOOLS ||--o{ SCHOOL_MEMBERSHIPS : has
    SCHOOLS ||--o{ CLASSES : owns
    SCHOOLS ||--o{ SUBJECTS : offers
    SCHOOLS ||--o{ TEACHERS : employs
    SCHOOLS ||--o{ STUDENTS : enrolls
    SCHOOLS ||--o{ GAME_SESSIONS : hosts

    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    USERS ||--o{ SCHOOL_MEMBERSHIPS : participates
    USERS ||--o| TEACHERS : profile
    USERS ||--o| STUDENTS : profile
    USERS ||--o| PARENTS : profile

    PARENTS ||--o{ PARENT_STUDENTS : links
    STUDENTS ||--o{ PARENT_STUDENTS : linked_with

    CLASSES ||--o{ STUDENTS : contains
    TEACHERS ||--o{ CLASSES : advises
    TEACHERS ||--o{ LEARNING_MATERIALS : creates

    SUBJECTS ||--o{ LEARNING_MATERIALS : categorized
    SUBJECTS ||--o{ GAMES : related_to

    GAMES ||--o{ GAME_CONFIGURATIONS : configured_by
    GAMES ||--o{ GAME_SESSIONS : instantiated_as

    GAME_SESSIONS ||--o{ TEAMS : forms
    GAME_SESSIONS ||--o{ GAME_PARTICIPANTS : includes
    GAME_SESSIONS ||--o{ GAME_SCORES : records

    TEAMS ||--o{ GAME_PARTICIPANTS : groups
    TEAMS ||--o{ GAME_SCORES : gathers

    STUDENTS ||--o{ GAME_PARTICIPANTS : plays
    STUDENTS ||--o{ GAME_SCORES : scores
    STUDENTS ||--o{ LEARNING_PROGRESS : tracks
    LEARNING_MATERIALS ||--o{ LEARNING_PROGRESS : measured_by
```

---

## 3. Daftar Entitas & Tabel (19 Model)

1. `users`: Menyimpan kredensial login (Email/Username/Password Hash).
2. `roles`: Kamus role (`ROOT`, `SCHOOL_ADMIN`, `TEACHER`, `STUDENT`, `PARENT`).
3. `user_roles`: Relasi many-to-many user dan role.
4. `schools`: Data sekolah (Kode, Nama, Jenjang: TK/SD/SMP).
5. `school_memberships`: Keanggotaan user pada suatu sekolah.
6. `teachers`: Profil guru dan NIP.
7. `students`: Profil siswa, `connection_code` untuk wali murid, dan NISN.
8. `parents`: Profil wali murid.
9. `parent_students`: Relasi anak dan wali murid (Ayah/Ibu/Wali).
10. `classes`: Kelas (misal: "TK B Melati", Tahun Ajaran).
11. `subjects`: Mata pelajaran (Matematika, Bahasa Inggris, IPAS).
12. `learning_materials`: Materi multimedia dan dokumen pembelajaran.
13. `games`: Katalog game terdaftar (slug, kategori, supportedModes).
14. `game_configurations`: Pengaturan level, durasi, dan tingkat kesulitan.
15. `game_sessions`: Pelaksanaan permainan (status, tanggal, mode).
16. `teams`: Tim bermain untuk mode Team Battle.
17. `game_participants`: Daftar antrean giliran main siswa dalam sesi.
18. `game_scores`: Hasil skor, akurasi, dan durasi tiap sesi bermain.
19. `learning_progress`: Tingkat ketuntasan dan penguasaan materi belajar.

---

## 4. Panduan Menjalankan Migration Database

Ketika service MySQL lokal Anda sudah aktif:

1. Pastikan string koneksi di `backend/.env` sesuai dengan konfigurasi MySQL lokal Anda:
   ```env
   DATABASE_URL="mysql://root:password@localhost:3306/eduplay_db"
   ```
2. Buat database baru di MySQL (jika belum ada):
   ```sql
   CREATE DATABASE eduplay_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Jalankan migration Prisma:
   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```
4. Verifikasi status database menggunakan Prisma Studio:
   ```bash
   npx prisma studio
   ```
