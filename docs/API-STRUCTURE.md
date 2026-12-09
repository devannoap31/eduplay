# TIRTANUSA &mdash; REST API FOUNDATION

## 1. Konvensi Endpoint

- **Base URL**: `http://localhost:3000/api/v1`
- **Global Prefix**: `/api/v1`
- **Header**: `Content-Type: application/json`
- **Autentikasi**: `Authorization: Bearer <jwt_token>` (untuk endpoint terproteksi)

---

## 2. Standard Response Envelope

Semua respons sukses dari backend dibungkus secara otomatis oleh `TransformInterceptor`:

```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "timestamp": "2026-11-30T07:08:40.921Z"
}
```

---

## 3. Standard Error Envelope

Semua error ditangani secara seragam oleh `AllExceptionsFilter`:

```json
{
  "success": false,
  "statusCode": 404,
  "timestamp": "2026-11-30T07:10:00.000Z",
  "path": "/api/v1/game-center/invalid",
  "error": {
    "message": "Resource not found"
  }
}
```

---

## 4. Daftar Endpoint Inti

### Health & Monitoring
| Method | Endpoint | Deskripsi | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Status aplikasi, uptime, dan koneksi MySQL | Aktif |

### Game Center
| Method | Endpoint | Deskripsi | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/game-center/catalog` | Katalog 5 permainan awal jenjang TK | Aktif |
| `POST` | `/api/v1/game-sessions` | Membuat sesi permainan baru | Fondasi |
| `GET` | `/api/v1/game-sessions/:id` | Status dan giliran sesi bermain | Fondasi |
| `POST` | `/api/v1/scoring/submit` | Merekam skor dan akurasi anak | Fondasi |

### Multi-School & Akademik
| Method | Endpoint | Deskripsi | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/schools` | Informasi sekolah aktif | Fondasi |
| `GET` | `/api/v1/subjects` | Daftar mata pelajaran (Matematika, Inggris, IPAS) | Aktif |
| `GET` | `/api/v1/students` | Data siswa dan kode koneksi wali murid | Fondasi |
| `GET` | `/api/v1/teachers` | Data guru pengajar | Fondasi |
| `GET` | `/api/v1/classes` | Data kelas | Fondasi |
| `GET` | `/api/v1/roles` | Daftar 5 role sistem | Aktif |
| `GET` | `/api/v1/reports/summary` | Ringkasan analitik dan pelaporan | Fondasi |
