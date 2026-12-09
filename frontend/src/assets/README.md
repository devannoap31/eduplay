# TIRTANUSA Local Asset Library (`frontend/src/assets`)

## 1. Tujuan Asset Library

Asset Library ini adalah pusat penyimpanan seluruh media lokal (**gambar, ilustrasi, background, ikon, audio, video, dan aset game**) untuk TIRTANUSA selama tahap pengembangan dan prototyping.

Seluruh aset dikelola melalui satu abstraksi terpusat di [asset.util.ts](../utils/asset.util.ts) menggunakan mekanisme bundling Vite (`import.meta.glob`), sehingga:
- Semua anggota tim (7 orang) dapat mengakses dan berbagi aset secara konsisten.
- Asset otomatis dioptimalkan dan di-hash oleh Vite saat `npm run build`.
- Komponen UI maupun modul game **tidak mengakses path fisik secara langsung** (`/src/assets/...`), sehingga saat migrasi ke CDN di masa depan, cukup mengubah implementasi di `asset.util.ts` tanpa menyentuh komponen React.

---

## 2. Struktur Folder

```text
src/assets/
├── branding/
│   ├── logo/                 # Logo utama TIRTANUSA, sekolah, atau partner
│   └── mascot/               # Maskot karakter utama TIRTANUSA
├── images/
│   ├── illustrations/        # Ilustrasi umum (landing, empty state, onboarding)
│   └── decorations/          # Ornamen/elemen dekoratif UI
├── backgrounds/
│   ├── landing/              # Background halaman landing
│   ├── dashboard/            # Background dashboard guru/admin/wali murid
│   └── games/                # Background umum area permainan
├── characters/
│   ├── animals/              # Karakter hewan reusable lintas fitur
│   └── people/               # Karakter siswa, guru, orang tua
├── icons/                    # Ikon custom non-Lucide (.svg)
├── audio/
│   ├── background-music/     # Musik latar (.mp3 / .ogg)
│   ├── sound-effects/        # SFX tombol, benar/salah, bintang (.mp3 / .ogg)
│   └── voice-instructions/   # Suara narasi instruksi anak TK (.mp3 / .ogg)
├── video/                    # Video materi pembelajaran (.mp4 / .webm)
└── games/
    ├── kindergarten/         # Aset khusus game jenjang TK
    │   ├── number-ordering/
    │   │   ├── objects/
    │   │   └── decorations/
    │   ├── picture-word-match/
    │   │   ├── animals/
    │   │   ├── fruits/
    │   │   └── objects/
    │   ├── guided-writing/
    │   │   ├── numbers/
    │   │   └── arabic-letters/
    │   ├── sort-it/
    │   │   ├── colors/
    │   │   ├── shapes/
    │   │   └── objects/
    │   └── trace-it/
    │       ├── alphabet/
    │       └── numbers/
    ├── elementary/           # Aset game jenjang SD (pengembangan lanjut)
    └── junior-high/          # Aset game jenjang SMP (pengembangan lanjut)
```

---

## 3. Standar Penamaan & Format File

1. **Format file yang direkomendasikan:**
   - **Gambar:** `.webp` sebagai pilihan utama (ringan), `.png` jika membutuhkan transparansi khusus, `.svg` untuk grafik vektor/ikon/ilustrasi datar.
   - **Audio:** `.mp3` atau `.ogg`.
   - **Video:** `.mp4` atau `.webm`.
2. **Penamaan file wajib `lowercase-kebab-case`:**
   - Benar: `red-apple.webp`, `correct-chime.mp3`, `number-one-guide.svg`
   - Salah: `Gambar1.png`, `apel_FINAL2.png`, `Sound Effect.MP3`

---

## 4. Cara Menambahkan Asset Baru

1. **Cek apakah asset sudah ada** di `src/assets/` agar tidak terjadi duplikasi.
2. Pilih folder yang paling sesuai dengan kategori atau modul permainannya.
3. Beri nama file dengan format `lowercase-kebab-case` dan ekstensi yang sesuai.
4. Simpan file ke folder tersebut — **tidak perlu melakukan registrasi manual** karena Vite `import.meta.glob` di `asset.util.ts` otomatis mendeteksi seluruh file media baru.

---

## 5. Cara Memanggil Asset dari React

Gunakan helper dari `@/utils/asset.util` (**DILARANG** menulis path string `/src/assets/...` secara langsung).

### Helper yang Tersedia:
- `getAssetUrl(path, options?)` — helper utama untuk path relatif terhadap `src/assets/`.
- `getGameAssetUrl(stage, gameSlug, subPath, options?)` — khusus aset di `games/{stage}/{gameSlug}/`.
- `getBackgroundAssetUrl(area, fileName, options?)` — khusus aset di `backgrounds/{area}/`.
- `getImageAssetUrl(category, fileName, options?)` — khusus aset di `images/{category}/`.
- `getAudioAssetUrl(category, fileName, options?)` — khusus aset di `audio/{category}/`.
- `getVideoAssetUrl(fileName, options?)` — khusus aset di `video/`.
- `hasAsset(path)` — mengecek apakah aset tersedia di registry lokal.

---

## 6. Contoh Pemanggilan (Gambar, Audio, Video, Background)

### A. Gambar Umum & Game
```tsx
import { getAssetUrl, getGameAssetUrl } from '@/utils/asset.util';

// Menggunakan path relatif penuh
<img
  src={getAssetUrl('games/kindergarten/number-ordering/objects/apple.webp')}
  alt="Apel"
/>

// Atau menggunakan helper game
<img
  src={getGameAssetUrl('kindergarten', 'picture-word-match', 'animals/cat.svg')}
  alt="Kucing"
/>
```

### B. Audio (Efek Suara & Narasi)
```tsx
import { getAudioAssetUrl } from '@/utils/asset.util';

const playSuccessSound = () => {
  const src = getAudioAssetUrl('sound-effects', 'correct-star.mp3');
  if (src) {
    new Audio(src).play().catch(() => {});
  }
};
```

### C. Video
```tsx
import { getVideoAssetUrl } from '@/utils/asset.util';

<video controls className="rounded-2xl w-full">
  <source src={getVideoAssetUrl('intro-angka.mp4')} type="video/mp4" />
</video>
```

### D. Background
```tsx
import { getBackgroundAssetUrl } from '@/utils/asset.util';

const bgUrl = getBackgroundAssetUrl('landing', 'hero-pattern.svg');

<section style={bgUrl ? { backgroundImage: `url(${bgUrl})` } : undefined}>
  {/* Konten */}
</section>
```

---

## 7. Aturan Penggunaan Asset untuk Seluruh Anggota Tim

1. **Gunakan ulang asset yang ada** di `characters/`, `images/`, atau `audio/` sebelum menambahkan file baru.
2. **Jangan menaruh file mentah berukuran besar** (PSD, AI, video ratusan MB, atau gambar resolusi 4K) ke dalam Git; kompres gambar/media terlebih dahulu.
3. **Selalu tangani fallback UI** jika asset belum tersedia (misalnya mengecek `if (url)` atau memakai opsi `{ fallback: ... }`).
4. **Jangan hardcode URL eksternal/CDN** di komponen game; seluruh panggilan harus lewat `asset.util.ts` agar siap bermigrasi ke CDN di masa depan.
