# TIRTANUSA &mdash; TEAM DEVELOPMENT GUIDE

Panduan kolaborasi teknis untuk 7 anggota tim pengembang mahasiswa PBL.

---

## 1. Prinsip Kolaborasi Tim

1. **Modularitas**: Bekerjalah di dalam folder fitur masing-masing (`src/features/<feature-name>`). Hindari mengubah file bersama di luar kebutuhan tugas Anda.
2. **Kemandirian Frontend & Backend**: Frontend dan Backend berjalan mandiri dengan package.json masing-masing. Jangan mencampurkan kode frontend ke backend atau sebaliknya.
3. **TypeScript Strict Mode**: Hindari tipe `any`. Gunakan interface/type eksplisit dari `src/types/` atau DTO class di backend.
4. **Clean Code & Separation of Concerns**:
   - Controller hanya bertugas memetakan rute HTTP & DTO.
   - Business logic berada di dalam Service.
   - Akses data menggunakan Prisma ORM.

---

## 2. Git & GitHub Workflow

1. **Branching Strategy**:
   - `main`: Branch stabil production-ready.
   - `develop`: Branch integrasi utama.
   - `feature/<nama-fitur>`: Branch pekerjaan masing-masing anggota (contoh: `feature/auth-jwt`, `feature/game-number-ordering`).
2. **Pull Request (PR)**:
   - Setiap fitur harus diajukan melalui Pull Request ke `develop`.
   - Lakukan minimal 1 peer review sebelum merge.
   - Pastikan `npm run build` dan `npm run test` di frontend dan backend berhasil tanpa error sebelum merge.

---

## 3. Konvensi Asset & Multimedia (CDN)

Jangan menaruh gambar atau video besar langsung ke dalam repositori git atau MySQL!
Gunakan helper `getAssetUrl()`:

```typescript
import { getAssetUrl } from '@/utils/asset.util';

// Contoh penggunaan:
<img src={getAssetUrl('kindergarten/sort-it/objects/apple.webp')} alt="Apel" />
```

---

## 4. Panduan Menjalankan Unit Test

### Frontend (Vitest)
```bash
cd frontend
npm run test
```

### Backend (Vitest / Jest)
```bash
cd backend
npm run test
```

---

## 5. Checklist Sebelum Commit

- [ ] Kode terkompilasi bersih tanpa error TypeScript (`npm run build`).
- [ ] Test unit berhasil lulus (`npm run test`).
- [ ] Tidak ada kredensial atau password hardcoded di kode.
- [ ] File `.env` tidak ter-commit ke Git.
