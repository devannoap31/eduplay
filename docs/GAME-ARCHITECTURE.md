# TIRTANUSA &mdash; GAME CENTER ARCHITECTURE

## 1. Konsep Desain Arsitektur Game

Game Center dirancang agar **setiap modul permainan bersifat modular, independen, dan terisolasi**, namun tetap menggunakan **fondasi komponen bersama (shared foundations)** untuk pengelolaan sesi, giliran main, dan pencatatan nilai.

```
Game Center
    │
    ├── Game Catalog (Katalog Permainan Terdaftar)
    │
    ├── TK Game Session Manager
    │      ├── Participant Management
    │      ├── Turn Management ("Ayo Giliranmu!")
    │      ├── Team Management
    │      └── Session Lifecycle (Start -> Play -> Score -> Complete)
    │
    ├── Shared Game Components
    │      ├── Instructions (Audio & Text)
    │      ├── GameTimer
    │      ├── GameFeedback (Modal Bintang & Suara)
    │      ├── ProgressIndicator (Level & Stars)
    │      └── CanvasDrawing (Reusable Engine untuk Tracing/Writing)
    │
    ├── Shared Scoring (Scoring Rules & Persistence)
    │
    └── Individual Game Modules
           ├── 1. Number Ordering (Susun Angka)
           ├── 2. Picture Word Match (Pasangkan Gambar & Kata)
           ├── 3. Guided Writing (Belajar Menulis Huruf Arab & Angka)
           ├── 4. Sort It! (Kelompokkan Benda)
           └── 5. Trace It! (Tebalkan Huruf Alfabet & Angka)
```

---

## 2. Lima Permainan Awal Jenjang TK

| No | Modul Game | Nama Tampilan | Kategori | Mekanisme Interaksi |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `number-ordering` | **Susun Angka** | Matematika | Drag and drop / Tap card untuk melengkapi urutan angka ascending atau mengisi angka yang hilang. |
| 2 | `picture-word-match` | **Pasangkan Gambar & Kata** | Bahasa Inggris | Melihat ilustrasi objek dari CDN, lalu memilih kartu kosakata Bahasa Inggris yang cocok. |
| 3 | `guided-writing` | **Belajar Menulis** | Matematika & Huruf Arab | Tracing pola angka dan huruf Arab menggunakan jari atau stylus pada Interactive Flat Panel (IFP). |
| 4 | `sort-it` | **Kelompokkan Benda** | Matematika & Kategori | Memilah objek ke dalam kotak kategori berdasarkan warna, bentuk, atau jenis (buah vs hewan). |
| 5 | `trace-it` | **Tebalkan Huruf & Angka** | Literasi & Numerasi | Menebalkan huruf alfabet Latin (A-Z) dan angka (1-10) dengan panduan titik-titik pada HTML Canvas. |

> **Catatan Arsitektur:** Modul `guided-writing` dan `trace-it` dipisahkan secara modul, namun berbagi komponen dasar gambar yang sama (`CanvasDrawing.tsx`).

---

## 3. Multiplayer TK &amp; Turn Calling Engine

Arsitektur mendukung 3 mode permainan di kelas:

### 1. Individual Mode
- Anak bermain satu per satu secara bergantian.
- Sistem menampilkan dialog **"Giliran Kamu!"** dengan nama anak.
- Anak menyentuh tombol **"Mulai Main!"** pada layar sentuh IFP.
- Skor dicatat khusus untuk anak tersebut, lalu sesi memanggil anak berikutnya.

### 2. Cooperative Mode
- Beberapa anak bekerja sama memecahkan misi.
- Hasil kerja sama dicatat sebagai skor kelompok, dengan rekaman kontribusi individu.

### 3. Team Battle Mode
- Siswa dibagi menjadi kelompok (misal: "Tim Merah" vs "Tim Biru").
- Tiap giliran pemain menyumbangkan poin bagi timnya.
- Skor akhir membandingkan capaian kedua tim setelah sesi selesai.

---

## 4. Cara Menambahkan Permainan Baru (Game Registry)

Untuk menambahkan game baru tanpa mengubah struktur inti Game Center:

1. Buat folder baru di `frontend/src/features/game-center/kindergarten/<game-slug>/` (atau `elementary-junior/`).
2. Buat komponen utama game (misal: `NewGame.tsx`).
3. Daftarkan game pada file `frontend/src/features/game-center/game.registry.ts`:

```typescript
export const GAME_REGISTRY: Record<string, RegisteredGame> = {
  // ... game yang sudah ada
  'new-game-slug': {
    definition: {
      slug: 'new-game-slug',
      title: 'Nama Permainan Baru',
      category: 'Sains',
      stage: 'TK',
      description: 'Deskripsi singkat permainan.',
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE'],
    },
    component: NewGameComponent,
  },
};
```
Game baru akan langsung otomatis muncul di Katalog Game Center dan dapat dimainkan melalui rute `/game-center/play/new-game-slug`.
