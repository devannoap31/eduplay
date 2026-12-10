# DOKUMEN RANCANGAN SISTEM TIRTANUSA — INTERACTIVE LEARNING PLATFORM

**Multi-School Multimedia Learning & Game-Based Learning Platform**

**Revisi 03 (v1.3)** · 30 November 2026 · Proyek Kelompok UAS Multimedia · Calon mitra: TK Al Kautsar, Colomadu

| Anggota | Nama | Peran |
|---|---|---|
| 1 (Ketua) | Devanno | Project Manager / System Analyst |
| 2 | Amin | Backend: Identity & School |
| 3 | Alex | Backend: Game Center & Real-Time |
| 4 | Mifta | Backend: Content & Assessment |
| 5 | Annissa | Frontend: Dashboard |
| 6 | Isna | Frontend: Student & Game UI |
| 7 | Rima | UI/UX, Multimedia & QA |

---

## Daftar Isi

- [1. Informasi Dokumen](#1-informasi-dokumen)
  - [1.1 Data tim pengembang](#11-data-tim-pengembang)
  - [1.2 Legenda penanda](#12-legenda-penanda)
  - [1.3 Riwayat revisi](#13-riwayat-revisi)
  - [1.4 Pemetaan perubahan Revisi 02 → Revisi 03](#14-pemetaan-perubahan-revisi-02--revisi-03)
  - [1.5 Konflik Revisi 02 yang ditemukan dan diperbaiki](#15-konflik-revisi-02-yang-ditemukan-dan-diperbaiki)
  - [1.6 Pemeriksaan akhir (15 poin)](#16-pemeriksaan-akhir-15-poin)
- [2. Ringkasan Eksekutif](#2-ringkasan-eksekutif)
- [3. Latar Belakang](#3-latar-belakang)
- [4. Tujuan dan Ruang Lingkup](#4-tujuan-dan-ruang-lingkup)
  - [4.1 Tujuan](#41-tujuan)
  - [4.2 Ruang lingkup (MVP / PBL)](#42-ruang-lingkup-mvp--pbl)
  - [4.3 Prioritas MVP (tiga tahap)](#43-prioritas-mvp-tiga-tahap)
  - [4.4 Mata pelajaran awal dan sifat dinamis](#44-mata-pelajaran-awal-dan-sifat-dinamis)
  - [4.5 Kriteria keberhasilan](#45-kriteria-keberhasilan)
- [5. Gambaran Sistem](#5-gambaran-sistem)
  - [5.1 Gambaran umum (flowchart 1)](#51-gambaran-umum-flowchart-1)
  - [5.2 Komponen](#52-komponen)
  - [5.3 Perangkat dan cara akses](#53-perangkat-dan-cara-akses)
  - [5.4 Prinsip desain](#54-prinsip-desain)
- [6. Stakeholder dan Role](#6-stakeholder-dan-role)
  - [6.1 Stakeholder](#61-stakeholder)
  - [6.2 Lima role pengguna (DITETAPKAN)](#62-lima-role-pengguna-ditetapkan)
  - [6.3 Jalur akses dan principal (flowchart 2)](#63-jalur-akses-dan-principal-flowchart-2)
  - [6.4 Matriks hak akses (acuan tunggal RBAC)](#64-matriks-hak-akses-acuan-tunggal-rbac)
  - [6.5 Hak akses Root (Full System Control)](#65-hak-akses-root-full-system-control)
  - [6.6 Batasan khusus Siswa dan Wali Murid](#66-batasan-khusus-siswa-dan-wali-murid)
- [7. Proses Bisnis](#7-proses-bisnis)
  - [7.1 Registrasi sekolah (flowchart 3)](#71-registrasi-sekolah-flowchart-3)
  - [7.2 Registrasi Admin Sekolah (flowchart 4)](#72-registrasi-admin-sekolah-flowchart-4)
  - [7.3 Registrasi guru (flowchart 5)](#73-registrasi-guru-flowchart-5)
  - [7.4 Pengelolaan siswa (flowchart 6)](#74-pengelolaan-siswa-flowchart-6)
  - [7.5 Alur pembelajaran (flowchart 10)](#75-alur-pembelajaran-flowchart-10)
  - [7.6 Pengelolaan laporan (flowchart 18)](#76-pengelolaan-laporan-flowchart-18)
  - [7.7 Status akun dan data](#77-status-akun-dan-data)
- [8. Daftar Modul](#8-daftar-modul)
  - [8.1 Modul final](#81-modul-final)
  - [8.2 Pemeriksaan tumpang tindih dengan Revisi 02](#82-pemeriksaan-tumpang-tindih-dengan-revisi-02)
  - [8.3 Kepemilikan tabel, service, dan API](#83-kepemilikan-tabel-service-dan-api)
  - [8.4 Dependensi dan batas komunikasi](#84-dependensi-dan-batas-komunikasi)
- [9. Daftar Fitur](#9-daftar-fitur)
  - [9.1 Root (Full System Control)](#91-root-full-system-control)
  - [9.2 Admin Sekolah](#92-admin-sekolah)
  - [9.3 Guru — Pembelajaran dan Asesmen](#93-guru--pembelajaran-dan-asesmen)
  - [9.4 Guru — Game Center SD/SMP](#94-guru--game-center-sdsmp)
  - [9.5 Siswa SD/SMP](#95-siswa-sdsmp)
  - [9.6 Wali Murid (Parent Portal)](#96-wali-murid-parent-portal)
  - [9.7 TK Learning Mode (IFP, tanpa login anak)](#97-tk-learning-mode-ifp-tanpa-login-anak)
  - [9.8 Lisensi dan Administrasi Platform](#98-lisensi-dan-administrasi-platform)
  - [9.9 IFP dan Sistem Internal](#99-ifp-dan-sistem-internal)
- [10. Business Rules dan System Rules](#10-business-rules-dan-system-rules)
  - [10.1 Aturan dasar (BR-001 – BR-091)](#101-aturan-dasar-br-001--br-091)
  - [10.2 Aturan baru Revisi 03 (BR-NEW)](#102-aturan-baru-revisi-03-br-new)
  - [10.3 Pemeriksaan konflik antar aturan](#103-pemeriksaan-konflik-antar-aturan)
- [11. Arsitektur Sistem](#11-arsitektur-sistem)
  - [11.1 Lapisan dan tanggung jawab](#111-lapisan-dan-tanggung-jawab)
  - [11.2 Lima jenis scope](#112-lima-jenis-scope)
  - [11.3 Penegakan multi-tenant dan pembeda Root](#113-penegakan-multi-tenant-dan-pembeda-root)
  - [11.4 Penegakan modul dan lisensi](#114-penegakan-modul-dan-lisensi)
  - [11.5 Batas modul dan komunikasi](#115-batas-modul-dan-komunikasi)
- [12. Rancangan Database dan ERD](#12-rancangan-database-dan-erd)
  - [12.1 Prinsip](#121-prinsip)
  - [12.2 Perubahan dari Revisi 02](#122-perubahan-dari-revisi-02)
  - [12.3 ERD (Mermaid)](#123-erd-mermaid)
  - [12.4 Kamus tabel (ringkas)](#124-kamus-tabel-ringkas)
  - [12.5 Model sesi permainan dan hasil](#125-model-sesi-permainan-dan-hasil)
  - [12.6 Index dan constraint penting](#126-index-dan-constraint-penting)
- [13. API dan Real-Time Architecture](#13-api-dan-real-time-architecture)
  - [13.1 Konvensi REST API](#131-konvensi-rest-api)
  - [13.2 Endpoint per modul](#132-endpoint-per-modul)
  - [13.3 WebSocket (Socket.IO) — Live Session SD/SMP](#133-websocket-socketio--live-session-sdsmp)
- [14. Rancangan Game Center (M07 Library + M08 Live Session)](#14-rancangan-game-center-m07-library--m08-live-session)
  - [14.1 Arsitektur](#141-arsitektur)
  - [14.2 Tiga mode SD/SMP](#142-tiga-mode-sdsmp)
  - [14.3 Katalog template dan kompatibilitas mode](#143-katalog-template-dan-kompatibilitas-mode)
  - [14.4 Prioritas MVP Game Center](#144-prioritas-mvp-game-center)
  - [14.5 Aturan skor (rancangan awal)](#145-aturan-skor-rancangan-awal)
  - [14.6 Siklus hidup sesi](#146-siklus-hidup-sesi)
  - [14.7 Penanganan gangguan](#147-penanganan-gangguan)
  - [14.8 Pencegahan kecurangan](#148-pencegahan-kecurangan)
- [15. TK Learning Mode (Individual, Cooperative, Team Battle)](#15-tk-learning-mode-individual-cooperative-team-battle)
  - [15.1 Keputusan](#151-keputusan)
  - [15.2 Akun pengguna vs profil siswa](#152-akun-pengguna-vs-profil-siswa)
  - [15.3 Akses Kiosk / Class Access](#153-akses-kiosk--class-access)
  - [15.4 Perbandingan tiga mode](#154-perbandingan-tiga-mode)
  - [15.5 Rencana sesi dan alur per mode](#155-rencana-sesi-dan-alur-per-mode)
  - [15.6 Antrean dan giliran](#156-antrean-dan-giliran)
  - [15.7 Audio pemanggilan nama (TTS)](#157-audio-pemanggilan-nama-tts)
  - [15.8 Permainan, penilaian, dan hasil](#158-permainan-penilaian-dan-hasil)
  - [15.9 Template dan konten TK](#159-template-dan-konten-tk)
  - [15.10 Dashboard guru untuk TK (submenu kontekstual)](#1510-dashboard-guru-untuk-tk-submenu-kontekstual)
  - [15.11 Keamanan dan privasi anak (TK)](#1511-keamanan-dan-privasi-anak-tk)
- [16. Student Quick Access (SD/SMP)](#16-student-quick-access-sdsmp)
  - [16.1 Konfigurasi sekolah](#161-konfigurasi-sekolah)
  - [16.2 Alur akses (flowchart 7)](#162-alur-akses-flowchart-7)
  - [16.3 Aturan keamanan](#163-aturan-keamanan)
  - [16.4 Komponen teknis](#164-komponen-teknis)
- [17. Parent Portal (M12)](#17-parent-portal-m12)
  - [17.1 Prinsip](#171-prinsip)
  - [17.2 Registrasi wali murid (flowchart 8)](#172-registrasi-wali-murid-flowchart-8)
  - [17.3 Penghubungan wali murid dengan anak (flowchart 9)](#173-penghubungan-wali-murid-dengan-anak-flowchart-9)
  - [17.4 Dashboard wali murid (mobile-first)](#174-dashboard-wali-murid-mobile-first)
  - [17.5 Keamanan Parent Portal](#175-keamanan-parent-portal)
- [18. Lisensi dan Platform Administration (M13)](#18-lisensi-dan-platform-administration-m13)
  - [18.1 Struktur](#181-struktur)
  - [18.2 Aktivasi modul oleh Root (flowchart 17)](#182-aktivasi-modul-oleh-root-flowchart-17)
  - [18.3 Efek status lisensi dan modul (REKOMENDASI; OD-29)](#183-efek-status-lisensi-dan-modul-rekomendasi-od-29)
  - [18.4 Konfigurasi global dan audit](#184-konfigurasi-global-dan-audit)
- [19. Rancangan UI/UX](#19-rancangan-uiux)
  - [19.1 Gaya dan prinsip](#191-gaya-dan-prinsip)
  - [19.2 Responsif berdasarkan konteks (bukan sekadar mengecilkan desktop)](#192-responsif-berdasarkan-konteks-bukan-sekadar-mengecilkan-desktop)
  - [19.3 Dashboard Guru (mobile-first, 5 menu)](#193-dashboard-guru-mobile-first-5-menu)
  - [19.4 Dashboard Wali Murid (mobile-first, 5 menu)](#194-dashboard-wali-murid-mobile-first-5-menu)
  - [19.5 TK Kiosk (IFP)](#195-tk-kiosk-ifp)
  - [19.6 Student Quick Access dan Dashboard Siswa](#196-student-quick-access-dan-dashboard-siswa)
  - [19.7 Daftar halaman per role](#197-daftar-halaman-per-role)
  - [19.8 Alur navigasi](#198-alur-navigasi)
  - [19.9 Panduan IFP dan Tailwind](#199-panduan-ifp-dan-tailwind)
- [20. Struktur Repository](#20-struktur-repository)
  - [20.1 Monorepo GitHub](#201-monorepo-github)
  - [20.2 Backend](#202-backend)
  - [20.3 Frontend](#203-frontend)
- [21. Pembagian Tugas 7 Anggota](#21-pembagian-tugas-7-anggota)
  - [21.1 Peran dan modul](#211-peran-dan-modul)
  - [21.2 Matriks paket kerja](#212-matriks-paket-kerja)
  - [21.3 Pemeriksaan beban kerja](#213-pemeriksaan-beban-kerja)
  - [21.4 Matriks RACI](#214-matriks-raci)
- [22. Strategi Kolaborasi GitHub](#22-strategi-kolaborasi-github)
  - [22.1 Struktur dan branch](#221-struktur-dan-branch)
  - [22.2 Aturan wajib](#222-aturan-wajib)
  - [22.3 Konvensi commit dan PR](#223-konvensi-commit-dan-pr)
  - [22.4 Contoh alur kerja harian](#224-contoh-alur-kerja-harian)
  - [22.5 Template Pull Request](#225-template-pull-request)
- [23. Tech Stack](#23-tech-stack)
  - [23.1 Ringkasan tech stack](#231-ringkasan-tech-stack)
  - [23.2 Tailwind CSS pada TIRTANUSA](#232-tailwind-css-pada-TIRTANUSA)
- [24. Hosting dan Deployment](#24-hosting-dan-deployment)
  - [24.1 Kondisi hosting](#241-kondisi-hosting)
  - [24.2 Checklist verifikasi hosting (wajib, Minggu 1–2)](#242-checklist-verifikasi-hosting-wajib-minggu-12)
  - [24.3 Arsitektur deployment yang direkomendasikan](#243-arsitektur-deployment-yang-direkomendasikan)
  - [24.4 Environment](#244-environment)
  - [24.5 CI/CD](#245-cicd)
  - [24.6 Risiko deployment pada satu akun cPanel bersama](#246-risiko-deployment-pada-satu-akun-cpanel-bersama)
  - [24.7 Rencana cadangan jika Node.js App tidak memadai](#247-rencana-cadangan-jika-nodejs-app-tidak-memadai)
  - [24.8 Backup, rollback, dan migrasi](#248-backup-rollback-dan-migrasi)
- [25. CDN dan Media Storage](#25-cdn-dan-media-storage)
  - [25.1 Dua penggunaan CDN](#251-dua-penggunaan-cdn)
  - [25.2 Perbedaan istilah](#252-perbedaan-istilah)
  - [25.3 Opsi layanan (rekomendasi awal)](#253-opsi-layanan-rekomendasi-awal)
  - [25.4 Arsitektur dan alur upload](#254-arsitektur-dan-alur-upload)
  - [25.5 Pengamanan dan pemeliharaan](#255-pengamanan-dan-pemeliharaan)
- [26. Non-Functional Requirements](#26-non-functional-requirements)
- [27. Timeline dan Milestone](#27-timeline-dan-milestone)
  - [27.1 Rencana fase](#271-rencana-fase)
  - [27.2 Milestone](#272-milestone)
- [28. Testing Strategy](#28-testing-strategy)
  - [28.1 Jenis pengujian](#281-jenis-pengujian)
  - [28.2 Test case inti](#282-test-case-inti)
  - [28.3 Isolasi multi-tenant, Root, dan multiplayer (wajib)](#283-isolasi-multi-tenant-root-dan-multiplayer-wajib)
  - [28.4 Student Quick Access, Parent Portal, Lisensi, dan UI mobile-first](#284-student-quick-access-parent-portal-lisensi-dan-ui-mobile-first)
  - [28.5 Uji kompatibilitas IFP](#285-uji-kompatibilitas-ifp)
  - [28.6 TK Learning Mode (Individual, Cooperative, Team Battle)](#286-tk-learning-mode-individual-cooperative-team-battle)
  - [28.7 Deployment test dan UAT](#287-deployment-test-dan-uat)
- [29. Persiapan Implementasi](#29-persiapan-implementasi)
- [30. Risk Register](#30-risk-register)
- [31. Open Decisions dan Assumptions](#31-open-decisions-dan-assumptions)
  - [31.1 Keputusan final Revisi 03 (tidak perlu ditanyakan kembali)](#311-keputusan-final-revisi-03-tidak-perlu-ditanyakan-kembali)
  - [31.2 Open Decisions](#312-open-decisions)
  - [31.3 Asumsi](#313-asumsi)
- [32. Definition of Done](#32-definition-of-done)
- [33. Penutup](#33-penutup)

---

# 1. Informasi Dokumen

| Atribut | Keterangan |
|---|---|
| Nama dokumen | Dokumen Rancangan Sistem TIRTANUSA — Interactive Learning Platform |
| Versi / status | **1.3 — Revisi 03** (draf untuk direview tim dan dosen pembimbing) |
| Tanggal | Penyusunan awal 22 November 2026; Revisi 01–02: 24 November 2026; Revisi 03: 30 November 2026 |
| Konteks | Proyek kelompok luaran UAS Multimedia (7 mahasiswa); dipersiapkan agar berpotensi dikembangkan menjadi produk komersial multi-sekolah |
| Calon mitra penerapan awal | TK Al Kautsar, Colomadu (kebutuhan final: **Menunggu observasi mitra**) |
| Pengguna dokumen | Anggota 1–7, dosen pembimbing, mitra (sebagai referensi) |
| Sumber revisi | Dokumen Revisi 02 + keputusan terbaru tim dan dosen pembimbing |

## 1.1 Data tim pengembang

| Anggota | Nama | Peran |
|---|---|---|
| 1 (Ketua) | Devanno | Project Manager / System Analyst |
| 2 | Amin | Backend: Identity & School |
| 3 | Alex | Backend: Game Center & Real-Time |
| 4 | Mifta | Backend: Content & Assessment |
| 5 | Annissa | Frontend: Dashboard |
| 6 | Isna | Frontend: Student & Game UI |
| 7 | Rima | UI/UX, Multimedia & QA |

Nama, ejaan, dan peran sama dengan sampul Revisi 02. Pembagian paket kerja ada di bagian 21.

## 1.2 Legenda penanda

| Penanda | Arti |
|---|---|
| **DITETAPKAN** | Keputusan final tim/dosen; tidak diubah tanpa alasan teknis kuat |
| **REKOMENDASI** | Usulan dokumen ini; belum final sampai disetujui |
| **PERLU KONFIRMASI** | Informasi belum ada; dicatat sebagai asumsi / Open Decision (bagian 31) |
| **Menunggu observasi mitra** | Menunggu data dari TK Al Kautsar; tidak diasumsikan |
| ID | M = modul, RT/SA/TC/ST/PR/TK/LS/IF/SY = fitur, BR = business rule, WP = paket kerja, R = risiko, OD = open decision, AS = asumsi, T- = test case, A1–A7 = Anggota 1–7 |

## 1.3 Riwayat revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 22 Nov 2026 | Dokumen rancangan awal |
| 1.1 | 24 Nov 2026 | Revisi 01: Root Full System Control, Tailwind CSS |
| 1.2 | 24 Nov 2026 | Revisi 02: TK Turn-Based Learning Mode (kiosk, antrean, audio, profil siswa TK tanpa akun) |
| **1.3** | 30 Nov 2026 | **Revisi 03**: lima role (Wali Murid), Student Quick Access, Parent Portal, TK Learning Mode 3 mode, dashboard mobile-first, 13 modul, mata pelajaran dinamis, persiapan lisensi |
| 1.4 | (isi) | (isi setelah review tim) |

## 1.4 Pemetaan perubahan Revisi 02 → Revisi 03

| Bagian | Kondisi lama (Rev 02) | Perubahan | Alasan |
|---|---|---|---|
| Role | 4 role | **5 role** (+ Wali Murid); matriks, JWT scope, guard ikut berubah | Keputusan 4.1 |
| Login siswa SD/SMP | Akun login (username/password) | **Student Quick Access** (nama / nomor absen / kode unik) → sesi terautentikasi server | Keputusan 6 |
| TK | Turn-Based (satu mode) | **TK Learning Mode: Individual, Cooperative, Team Battle** | Keputusan 5 |
| Parent Portal | Tidak ada | Modul baru M12 + tabel relasi wali–anak + kode penghubung | Keputusan 7 |
| Dashboard | Dashboard guru kompleks | Guru **mobile-first** (5 menu); wali **mobile-first**; fitur TK sebagai submenu | Keputusan 8 |
| Mata pelajaran | Umum | Fokus awal Matematika, Bahasa Inggris, IPAS; **dinamis** (`subjects` + `subject_levels`) | Keputusan 9 |
| Komersial | Hanya status sekolah | Lisensi, paket, aktivasi modul (tanpa pembayaran) | Keputusan 10 |
| Modul | M01–M10 | **M01–M13** (Game Center dipecah M07/M08; + Parent Portal M12; + Platform Administration M13) | Keputusan 11 |
| Database | `students.user_id` nullable, TK_TURN | + `roles`, siswa `QUICK_ACCESS`, tabel wali, lisensi, sesi TK 3 mode | Keputusan 12 |
| ERD | Gambar | **Mermaid** per domain | Format output |
| Business Rules | BR-001–BR-091 | BR lama disesuaikan + **BR-NEW-01…40** | Keputusan 13 |
| Diagram | Gambar | 18 flowchart **Mermaid** | Keputusan 14 |
| UI/UX | Role Root/Admin/Guru/Siswa/IFP | Halaman 5 role + kiosk; wireframe teks | Keputusan 15 |
| MVP | Satu daftar | Tiga tahap (MVP / Lanjutan / Di luar PBL) | Keputusan 16 |
| Tetap | NestJS, React, Tailwind, MySQL, Socket.IO, Modular Monolith, GitHub, deployment | **Tidak diubah (frontend disesuaikan ke React 19)** | Keputusan 17 |

## 1.5 Konflik Revisi 02 yang ditemukan dan diperbaiki

| Temuan | Perbaikan |
|---|---|
| BR-003 “hanya empat role”, matriks 4 kolom, jalur akses 3 jalur | Diganti 5 role dan 4 jalur kredensial (Root/Admin/Guru, Wali, Siswa Quick Access, Kiosk) |
| BR-071 “siswa SD/SMP wajib `user_id`” dan login siswa dengan akun | `user_id` tetap untuk SD/SMP tetapi `password_hash` NULL dan `auth_method=QUICK_ACCESS` |
| `game_sessions.mode` memuat `TK_TURN` sebagai mode | Dipisah: `channel` (STANDARD / TK_KIOSK) + `game_mode` (INDIVIDUAL / LIVE_MULTIPLAYER / TEAM_BATTLE / COOPERATIVE) |
| API `/game-assignments` dan `/quizzes/:id/assign` tanpa tabel | Ditambah tabel `assignments` (M09) |
| `subjects.level_id` (satu jenjang per mapel) | Diganti `subject_levels` agar mapel dapat dipakai lintas jenjang (mis. IPAS TK/SD/SMP) |
| M07 memuat library game dan sesi sekaligus; konfigurasi global/lisensi tidak punya modul | Dipecah M07 (library) / M08 (sesi); M13 untuk konfigurasi, lisensi, audit |
| Observasi guru tidak dapat dilihat wali murid | `student_observations.visibility` (TEACHER_ONLY / SHARED_WITH_PARENT) |
| BR Rev02 disebut “BR-068 s.d. BR-090” padahal ada 91 aturan | Dikoreksi: BR-068–BR-091 |
| Riwayat penghubungan wali murid belum ada | Dicatat lewat status relasi + `audit_logs` (tanpa tabel baru) |

## 1.6 Pemeriksaan akhir (15 poin)

| No | Pemeriksaan | Hasil | Lokasi |
|---|---|---|---|
| 1 | Lima role tercantum | ✅ Root, Admin Sekolah, Guru, Siswa, Wali Murid | 6.2 |
| 2 | TK memiliki tiga mode | ✅ Individual, Cooperative, Team Battle | 15 |
| 3 | SD/SMP memakai Student Quick Access | ✅ | 16 |
| 4 | Parent Portal terintegrasi | ✅ modul, DB, API, UI, test | 17 |
| 5 | Relasi wali–anak benar (many-to-many) | ✅ `parent_student_links` | 12, 17 |
| 6 | Dashboard guru dan wali mobile-first | ✅ | 19 |
| 7 | Tiga mapel fokus awal | ✅ | 4.4, 12 |
| 8 | Sistem tetap dinamis | ✅ mapel, template, modul tidak hardcode | 4.4, 12 |
| 9 | Persiapan komersialisasi | ✅ | 18 |
| 10 | Tidak ada pembayaran | ✅ eksplisit di luar cakupan | 4.3, 18 |
| 11 | Database dan ERD konsisten | ✅ kamus tabel = ERD | 12 |
| 12 | Modular Monolith terjaga | ✅ 13 modul, kepemilikan tabel | 8, 11 |
| 13 | Multi-tenant aman | ✅ TenantScope + scope wali/siswa/kiosk | 11.3 |
| 14 | Nama anggota tim benar | ✅ | 1.1 |
| 15 | Bagian saling konsisten | ✅ pemetaan 1.4 dan rujukan bagian diperiksa | seluruhnya |

> Catatan: tanda ✅ menyatakan **rancangan** telah mencakup poin tersebut, bukan bahwa fitur sudah diterapkan atau diuji.

# 2. Ringkasan Eksekutif

TIRTANUSA adalah platform pembelajaran interaktif multi-sekolah (multi-tenant) untuk TK, SD, dan SMP: pembelajaran multimedia, aktivitas interaktif, kuis, **Game Center**, **TK Learning Mode** di IFP, **Parent Portal**, dashboard guru, dan laporan perkembangan. Dirancang agar siap dikembangkan menjadi produk komersial multi-sekolah, tetapi **versi PBL tidak membangun pembayaran**.

## Keputusan utama

| Aspek | Keputusan |
|---|---|
| Role | **5 role**: Root, Admin Sekolah, Guru, Siswa, Wali Murid. Root = Super Administrator (kontrol penuh, tidak terikat `school_id`, tetap diaudit) |
| Siswa TK | Tanpa akun login; punya profil siswa; bermain lewat **TK Kiosk** (token kelas) |
| Siswa SD/SMP | **Student Quick Access** (nama / nomor absen / kode unik, sesuai konfigurasi sekolah) → sesi terautentikasi di backend |
| Wali Murid | Akun mandiri; terhubung ke anak lewat **Parent Linking Code**; hanya-baca |
| TK Learning Mode | **Individual** (antrean, panggil nama, PLAY), **Cooperative**, **Team Battle** — satu IFP sebagai layar utama |
| Dashboard | Guru dan wali murid **mobile-first**; guru 5 menu, wali 5 menu; IFP punya UI khusus |
| Mata pelajaran awal | Matematika, Bahasa Inggris, IPAS — **dinamis** (bukan hardcode) |
| Komersialisasi | Multi-tenant SaaS: status sekolah, lisensi, paket, aktivasi modul oleh Root |
| Arsitektur | React SPA + Tailwind CSS, NestJS **Modular Monolith (13 modul)**, MySQL, Socket.IO, object storage + CDN, ArenHost (belum diverifikasi) |
| Multi-tenant | Satu DB, `school_id`; `TenantScope` (tenant / platform) + scope khusus siswa, wali, kiosk |

> **Prioritas awal:** verifikasi hosting (Node.js App, WebSocket, RAM) di Minggu 1–2; observasi TK Al Kautsar; kunci kontrak API/WS; selesaikan Open Decisions yang menghambat desain (bagian 31).

# 3. Latar Belakang

Pembelajaran jenjang dasar membutuhkan media visual dan interaktif. Banyak sekolah memiliki IFP, tetapi materi, permainan, evaluasi, dan laporan tersebar di banyak aplikasi, dan orang tua sulit memantau perkembangan anak. TIRTANUSA menyatukan hal tersebut dalam satu platform multi-sekolah.

| Masalah | Dampak | Jawaban TIRTANUSA |
|---|---|---|
| Materi dan permainan tersebar | Guru repot; data hasil tidak terkumpul | Satu platform: materi, aktivitas, kuis, game, laporan |
| Pembelajaran kurang interaktif di IFP | Siswa pasif, terutama TK | TK Learning Mode (3 mode) dan UI IFP khusus |
| Anak TK belum dapat login | Sistem berbasis akun tidak cocok | Profil siswa tanpa akun + TK Kiosk |
| Login siswa SD/SMP dengan email/password merepotkan | Siswa lupa kredensial | Student Quick Access (tetap terautentikasi) |
| Orang tua kurang terinformasi | Dukungan belajar di rumah rendah | Parent Portal (hanya-baca, mobile-first) |
| Data antar sekolah harus terpisah | Risiko privasi | Multi-tenant dengan isolasi ketat |
| Potensi komersial | Perlu kesiapan lisensi | Lisensi, paket, aktivasi modul (tanpa pembayaran) |

Proyek dikerjakan sebagai tugas kelompok UAS Multimedia. TK Al Kautsar (Colomadu) adalah calon mitra penerapan awal; kebutuhan detail **menunggu observasi mitra** dan tidak diasumsikan dalam dokumen ini.

# 4. Tujuan dan Ruang Lingkup

## 4.1 Tujuan

- Platform pembelajaran multimedia multi-sekolah untuk TK, SD, SMP.
- Game Center (Individual, Live Multiplayer, Team Battle) untuk SD/SMP dan **TK Learning Mode** (Individual, Cooperative, Team Battle) untuk TK.
- Student Quick Access untuk SD/SMP dan Parent Portal untuk wali murid.
- Dashboard guru dan wali murid mobile-first; UI khusus IFP.
- Konten awal Matematika, Bahasa Inggris, IPAS dengan struktur mata pelajaran dinamis.
- Kesiapan arsitektur komersial: status sekolah, lisensi, paket, aktivasi modul.
- CDN dan object storage sesuai arahan dosen; dokumen ini menjadi pedoman kerja 7 anggota.

## 4.2 Ruang lingkup (MVP / PBL)

| Termasuk | Tidak termasuk |
|---|---|
| Multi-tenant; Root, Admin Sekolah, Guru, Siswa, Wali Murid | Pembayaran online, payment gateway, invoice, transaksi, penagihan otomatis |
| Student Quick Access; profil siswa TK tanpa login | Aplikasi native Android/iOS |
| Parent Portal dasar + Parent Linking Code | AI generator soal |
| Materi (Matematika, B. Inggris, IPAS), media, aktivitas interaktif | Integrasi Dapodik |
| Assessment dasar, Game Center, TK Individual/Cooperative/Team Battle | Fitur lain yang belum disetujui tim |
| Dashboard guru dan wali murid, laporan dasar | Mode offline penuh |
| Status sekolah, lisensi, paket, aktivasi modul (tanpa pembayaran) | Berbagi konten antar sekolah (OD-03) |

## 4.3 Prioritas MVP (tiga tahap)

| Tahap | Isi |
|---|---|
| **MVP — Wajib** | Multi-tenant; Root; Admin Sekolah; Guru; **Student Quick Access**; **profil siswa TK tanpa login**; **Parent Portal dasar**; **Parent Linking Code**; materi Matematika/B. Inggris/IPAS; Learning Content Management; Media Management; Assessment dasar; Game Center; **TK Individual, Cooperative, Team Battle**; dashboard guru; dashboard wali murid; laporan dasar; **aktivasi modul sekolah**; IFP Learning App |
| **Tahap Lanjutan** | Analitik lebih lengkap dan mendalam; notifikasi wali murid (`parent_notifications`); konten premium; batas pengguna sekolah; pengelolaan paket lebih kompleks; impor siswa massal; cetak kartu kode siswa; template TK tambahan; rekaman audio nama anak |
| **Di luar versi PBL** | Pembayaran online, invoice, payment gateway, aplikasi native, AI generator soal, integrasi Dapodik, fitur yang belum disetujui tim |

> **REKOMENDASI urutan implementasi MVP** (karena cakupan besar untuk 7 orang): 1) fondasi (auth, tenant, akademik, lisensi dasar); 2) konten + Quick Access; 3) Game Center + TK Individual; 4) Parent Portal; 5) TK Cooperative dan Team Battle; 6) polishing mobile-first, QA, deployment. Bila waktu mepet, potong **cakupan template dan konten**, bukan keamanan atau pengujian (lihat 27).

## 4.4 Mata pelajaran awal dan sifat dinamis

| Jenjang | Matematika | Bahasa Inggris | IPAS |
|---|---|---|---|
| TK | angka, bentuk, pola | warna, hewan, angka | hewan, tumbuhan, lingkungan |
| SD | operasi hitung, pecahan, pengukuran | vocabulary, grammar dasar | makhluk hidup dan lingkungan |
| SMP | aljabar, geometri, statistika | vocabulary, grammar, reading | materi IPA dan IPS sesuai kurikulum |

- Tabel di atas **contoh cakupan, bukan kurikulum final**; konten awal TK Al Kautsar **menunggu observasi mitra**.
- Mata pelajaran disimpan di `subjects` (+ `subject_levels`, `categories`), bukan konstanta kode. Root atau pihak berwenang dapat menambah mapel baru tanpa mengubah struktur utama (BR-NEW-37).
- Ketiga mapel dibuat sebagai **data seed** (`school_id` NULL = bawaan) dan dapat dinonaktifkan atau disalin per sekolah.

## 4.5 Kriteria keberhasilan

- Demo end-to-end: Root membuat/menyetujui sekolah dan mengaktifkan modul → Admin menyiapkan kelas, guru, siswa → siswa SD/SMP masuk lewat Quick Access dan bermain → wali murid menautkan anak dan melihat perkembangan.
- Demo TK: guru menyiapkan sesi di dashboard HP; kiosk IFP menjalankan Individual, Cooperative, dan Team Battle tanpa login; hasil tercatat di profil anak.
- Uji isolasi: sekolah A tidak dapat mengakses data sekolah B; wali murid tidak dapat melihat anak yang belum terhubung.
- Berjalan di hosting nyata (atau rencana cadangan) dan di minimal satu IFP uji; setiap anggota berkontribusi terlihat di GitHub.

# 5. Gambaran Sistem

## 5.1 Gambaran umum (flowchart 1)

```mermaid
flowchart TB
  subgraph Klien["Perangkat pengguna"]
    HP["HP: Guru dan Wali Murid<br/>mobile-first"]
    LAP["Laptop: Root, Admin, Guru"]
    SIS["Perangkat Siswa SD/SMP<br/>Student Quick Access"]
    IFP["IFP: mode guru-login<br/>dan TK Kiosk tanpa login"]
  end
  CDNLIB["CDN library: font, ikon"]
  FE["Frontend React SPA + Tailwind<br/>statis: /root /admin /teacher /student /parent /ifp /tk"]
  subgraph BE["Backend NestJS Modular Monolith"]
    REST["REST API + guard<br/>JWT: platform, tenant, student, parent, kiosk"]
    WS["Socket.IO Gateway<br/>Live Session SD/SMP"]
    MOD["M01 IAM | M02 School | M03 Academic | M04 Content | M05 Media<br/>M06 Interactive | M07 Game Library | M08 Live Session | M09 Assessment<br/>M10 Report | M11 IFP/Kiosk | M12 Parent Portal | M13 Platform Admin"]
  end
  DB[("MySQL")]
  ST[("Object Storage")]
  CDNM["CDN media"]
  HP --> FE
  LAP --> FE
  SIS --> FE
  IFP --> FE
  CDNLIB -.-> FE
  FE -->|"REST"| REST
  FE -->|"WebSocket"| WS
  REST --> MOD
  WS --> MOD
  MOD --> DB
  MOD -->|"upload tervalidasi"| ST
  ST --> CDNM
  CDNM -.->|"media"| FE
```

## 5.2 Komponen

| Komponen | Fungsi | Dipakai oleh |
|---|---|---|
| Frontend React SPA | Satu aplikasi, rute per konteks: `/root`, `/admin`, `/teacher`, `/student`, `/parent`, `/ifp`, `/tk` | Semua |
| Backend NestJS | REST + WebSocket; aturan bisnis, keamanan, skor, lisensi | Frontend |
| MySQL | Data utama; hanya diakses backend | Backend |
| Object Storage + CDN | Gambar, audio, video | Backend (upload), klien (unduh) |
| CDN library | Font, ikon, library opsional; Tailwind dikompilasi saat build | Browser |
| GitHub + Actions | Kolaborasi, build, deployment | Tim |

## 5.3 Perangkat dan cara akses

| Perangkat | Pengguna | Catatan |
|---|---|---|
| HP | Guru, Wali Murid | **Mobile-first**: bottom navigation, kartu ringkasan, tombol besar |
| Laptop/PC | Root, Admin, Guru | Sidebar ringkas, tabel + filter, statistik |
| Perangkat siswa | Siswa SD/SMP | Student Quick Access; responsif |
| IFP (Android/Android TV, browser) | Guru (mode kelas), anak TK (kiosk) | Kemampuan/ versi browser berbeda; wajib diuji (28.5). **Detail perangkat: Menunggu observasi mitra** |

## 5.4 Prinsip desain

- **Server menentukan kebenaran**: skor, waktu, hak akses, lisensi tidak dipercayakan ke frontend.
- **Tenant dulu** dan **relasi dulu**: data sekolah ter-scope `school_id`; data anak bagi wali murid ter-scope relasi terverifikasi.
- **Modular monolith**: satu aplikasi NestJS; setiap tabel dimiliki satu modul (bagian 8.3).
- **Dinamis**: mapel, template game/aktivitas, modul sekolah adalah data, bukan kode.
- **Responsif per konteks**, bukan sekadar mengecilkan desktop (bagian 19).
- **Jangan klaim yang belum diuji**: kemampuan hosting dan IFP selalu diverifikasi.

# 6. Stakeholder dan Role

## 6.1 Stakeholder

| Stakeholder | Peran |
|---|---|
| Dosen pembimbing | Penilai; arahan (termasuk CDN); persetujuan keputusan tertentu |
| Tim pengembang (7 mahasiswa) | Merancang, membangun, menguji, mempresentasikan |
| TK Al Kautsar (calon mitra) | Calon pengguna awal; sumber kebutuhan, konten, perangkat IFP — **menunggu observasi mitra** |
| Pengelola hosting kelas | Akses cPanel bersama; perubahan konfigurasi server harus dikoordinasikan |

## 6.2 Lima role pengguna (DITETAPKAN)

| Role | Kode | Tanggung jawab | Batas |
|---|---|---|---|
| **Root** (Super Administrator) | `ROOT` | Kontrol penuh platform: sekolah, akun dan role, akademik, konten global, Game Center, asesmen dan laporan, konfigurasi global, media/CDN, **lisensi dan modul sekolah**, monitoring dan audit | Tidak terikat `school_id`; wajib autentikasi, otorisasi, validasi, audit; bukan host sesi dan tidak mengerjakan kuis atas nama siswa |
| **Admin Sekolah** | `SCHOOL_ADMIN` | Profil sekolah, kelas dan jenjang, validasi guru dan siswa, data akademik, penugasan guru, laporan sekolah, konfigurasi yang diizinkan Root (termasuk Student Quick Access) | Hanya sekolahnya sendiri |
| **Guru** | `TEACHER` | Materi, aktivitas, soal, kuis, evaluasi, permainan, sesi multiplayer, tim, **sesi TK dan antrean**, hasil siswa, **kode penghubung wali murid** sesuai kewenangan | Hanya kelas yang ditugaskan |
| **Siswa** | `STUDENT` | Mengikuti pembelajaran dan permainan. **SD/SMP**: Student Quick Access. **TK**: tanpa akun login, profil di database, bermain lewat TK Kiosk | Hanya data/hak milik sendiri; tanpa dashboard administratif |
| **Wali Murid** | `PARENT` | Akun mandiri; melihat profil, perkembangan, riwayat, hasil permainan dan kuis, aktivitas, catatan guru yang dibagikan; mengelola profil dan relasi anak | **Hanya-baca**; hanya anak yang terhubung dan terverifikasi; tidak dapat mengubah nilai, materi, data akademik, hasil evaluasi |

Relasi wali murid–anak: satu wali dapat terhubung ke beberapa anak, dan satu anak dapat terhubung ke beberapa wali (mis. ayah dan ibu).

> **Aturan TK (berlaku di seluruh dokumen):** anak TK **tidak memiliki akun login konvensional** (tidak ada baris `users`), **memiliki profil siswa** (`students`), bermain lewat **TK Kiosk** tanpa guru login saat bermain, dan hasilnya tercatat per profil anak.

## 6.3 Jalur akses dan principal (flowchart 2)

| Jalur | Siapa | Kredensial | `scope` token | Cakupan data |
|---|---|---|---|---|
| Staf terautentikasi | Root | email/username + password | `platform` | Lintas sekolah melalui `/admin/*`, target eksplisit |
| Staf terautentikasi | Admin Sekolah, Guru | email/username + password | `tenant` | Satu sekolah (`schoolId` dari token); guru dibatasi kelas |
| Wali murid | Wali Murid | email/HP + password (kontak terverifikasi) | `parent` | Hanya siswa pada `parent_student_links` berstatus VERIFIED |
| Student Quick Access | Siswa SD/SMP | nama / nomor absen / kode unik → konfirmasi identitas → **sesi** | `student` | Hanya data siswa itu; sekolah + kelas dari sesi |
| TK Kiosk | IFP kelas TK | token akses kelas (opaque) → kiosk session | `kiosk` | Hanya `/kiosk/*` untuk satu kelas TK |

```mermaid
flowchart LR
  subgraph Pengguna
    R["Root"]
    A["Admin Sekolah"]
    G["Guru"]
    W["Wali Murid"]
    S["Siswa SD/SMP"]
    K["Anak TK di IFP"]
  end
  R -->|"password"| T1["JWT platform"]
  A -->|"password"| T2["JWT tenant"]
  G -->|"password"| T2
  W -->|"password + kontak terverifikasi"| T3["JWT parent"]
  S -->|"Quick Access + konfirmasi"| T4["Sesi + JWT student"]
  K -->|"token kelas"| T5["Kiosk session scope kiosk"]
  T1 --> SC1["TenantScope platform<br/>/admin/*"]
  T2 --> SC2["TenantScope tenant<br/>guru: kelas ditugaskan"]
  T3 --> SC3["ParentScope<br/>anak terhubung VERIFIED"]
  T4 --> SC4["StudentScope<br/>diri sendiri"]
  T5 --> SC5["KioskScope<br/>satu kelas, /kiosk/*"]
  SC1 --> MG["ModuleGuard + LicenseGuard<br/>untuk modul sekolah"]
  SC2 --> MG
  SC3 --> MG
  SC4 --> MG
  SC5 --> MG
```

## 6.4 Matriks hak akses (acuan tunggal RBAC)

**Full Access** = seluruh operasi relevan dalam modul, tanpa batas tenant (hanya Root).

| Fitur | Root | Admin Sekolah | Guru | Siswa | Wali Murid |
|---|---|---|---|---|---|
| School Management | Full Access | Sekolah sendiri | - | - | - |
| User Management | Full Access | Pengguna sekolah sendiri | Terbatas sesuai kelas | Profil sendiri (lihat) | Profil wali sendiri |
| Academic Management | Full Access | Full Access sekolah sendiri | Kelas yang ditugaskan | Melihat kelas sendiri | Melihat kelas anak |
| Learning Content | Full Access | Sesuai kebijakan sekolah | Kelola materi sendiri | Mengakses materi yang diberikan | - |
| Game Center (SD/SMP) | Full Access | Monitoring sekolah | Membuat dan mengelola game, host sesi | Bermain | Melihat hasil anak |
| TK Learning Mode | Full Access | Kelola profil anak TK dan kiosk sekolah | Kelola sesi TK kelasnya | - (anak bermain via kiosk) | Melihat partisipasi dan hasil anak |
| Assessment | Full Access | Monitoring sekolah | Membuat dan menilai | Mengerjakan | Melihat hasil anak |
| Reporting | Full Access | Laporan sekolah | Laporan kelas | Hasil pribadi | Perkembangan anak terhubung |
| Parent Portal | Full Access | Kelola kode/relasi wali sekolahnya | Kode penghubung kelasnya (sesuai kewenangan) + bagikan catatan | - | Profil dan relasi sendiri |
| Licensing & Modules | Full Access | Lihat status lisensi sekolahnya | - | - | - |
| System Configuration | Full Access | Pengaturan sekolah terbatas (mis. Quick Access) | - | - | - |
| Audit Log | Full Access | Aktivitas sekolah sesuai izin | Aktivitas sendiri | - | - |

Aturan pelaksanaan: BR-001–BR-028, BR-NEW-01–40 (bagian 10) dan 11.3.

## 6.5 Hak akses Root (Full System Control)

| Area | Kemampuan Root | Modul |
|---|---|---|
| Sekolah | Lihat semua, tambah, ubah, hapus logis/pulihkan, validasi pendaftaran, aktif/nonaktif | M02 |
| Akun dan role | Semua akun lintas sekolah (CRUD, status, **ubah role**, reset kredensial aman); validasi Admin Sekolah | M01 |
| Akademik | Semua kelas, guru, siswa, wali murid (relasi); jenjang, mapel, struktur akademik | M03 |
| Konten | Semua materi, kategori, materi global, status publikasi | M04, M05 |
| Game Center | Semua game, template, sesi, hasil; akhiri sesi paksa (diaudit) | M07, M08 |
| Asesmen dan laporan | Laporan lintas sekolah, statistik, hasil evaluasi | M09, M10 |
| Konfigurasi | Konfigurasi global, media/CDN, integrasi, batas Quick Access | M13 |
| **Lisensi dan modul** | Status lisensi, paket, masa berlaku, aktif/nonaktif modul per sekolah | M13 |
| Monitoring dan audit | Audit log seluruh pengguna, riwayat perubahan, aktivitas lintas sekolah | M13 |

> **Ketentuan Root:** tidak terikat `school_id` tetapi tetap melalui autentikasi, otorisasi, validasi, dan audit; aksi sensitif memakai konfirmasi eksplisit + re-autentikasi dan soft delete; tidak dapat menghapus/menurunkan diri sendiri atau Root terakhir; hak penuh tidak melewati validasi aplikasi.

## 6.6 Batasan khusus Siswa dan Wali Murid

| Hal | Siswa | Wali Murid |
|---|---|---|
| Autentikasi | Quick Access → sesi server berumur terbatas | Email/HP + password, kontak terverifikasi |
| Data yang boleh dilihat | Materi/aktivitas/kuis/game dan hasil **miliknya** | Anak terhubung VERIFIED saja; data sesuai jenjang |
| Tidak boleh | Melihat profil siswa lain; dashboard administratif | Mengubah nilai, materi, data akademik, hasil evaluasi; melihat anak yang belum terhubung |
| Pembeda dari akun lain | `scope=student`, `users.auth_method=QUICK_ACCESS` | Role `PARENT` terpisah; **bukan** akun siswa |

# 7. Proses Bisnis

## 7.1 Registrasi sekolah (flowchart 3)

```mermaid
flowchart TD
  A(["Mulai: calon Admin Sekolah"]) --> B["Isi form pendaftaran sekolah<br/>data sekolah, jenjang, kontak, akun admin"]
  B --> C["Sistem membuat sekolah PENDING<br/>dan akun admin PENDING"]
  C --> D["Root meninjau data"]
  D --> E{"Disetujui?"}
  E -->|"ya"| F["Sekolah ACTIVE"]
  F --> G["Root menetapkan paket dan lisensi<br/>modul default aktif"]
  G --> H["Akun Admin ACTIVE"]
  H --> I(["Selesai: Admin dapat login"])
  E -->|"tidak"| J["Sekolah REJECTED<br/>alasan dicatat + audit"]
  J --> K(["Selesai: dapat mengajukan ulang"])
  R0["Alternatif: Root menambah sekolah + Admin langsung<br/>ACTIVE + diaudit"] -.-> F
```

| Langkah | Pelaku | Status | Catatan |
|---|---|---|---|
| Daftar | Calon Admin | school PENDING, user PENDING | Kontak diverifikasi (24.x / 17.2) |
| Validasi | Root | ACTIVE / REJECTED | Alasan penolakan dicatat; audit |
| Lisensi awal | Root | `school_subscriptions` (TRIAL/ACTIVE) + `school_module_access` | Tanpa pembayaran (BR-NEW-36) |

## 7.2 Registrasi Admin Sekolah (flowchart 4)

```mermaid
flowchart TD
  A(["Mulai"]) --> B{"Jalur pembuatan akun admin"}
  B -->|"bagian dari pendaftaran sekolah"| C["Akun admin dibuat PENDING"]
  B -->|"dibuat Root"| D["Root membuat akun admin ACTIVE<br/>untuk sekolah target + audit"]
  C --> E["Verifikasi kontak admin"]
  E --> F{"Root menyetujui sekolah?"}
  F -->|"ya"| G["Akun ACTIVE"]
  F -->|"tidak"| H(["Akun ditolak"])
  D --> G
  G --> I["Login pertama: wajib ganti password"]
  I --> J["Lengkapi profil sekolah dan konfigurasi<br/>yang diizinkan Root"]
  J --> K(["Selesai: siap menyiapkan kelas, guru, siswa"])
```

## 7.3 Registrasi guru (flowchart 5)

```mermaid
flowchart TD
  A(["Mulai: calon guru"]) --> B["Buka halaman registrasi guru<br/>isi kode/slug sekolah"]
  B --> C["Isi data dan password; verifikasi kontak"]
  C --> D["Akun guru PENDING"]
  D --> E["Admin Sekolah meninjau"]
  E --> F{"Disetujui?"}
  F -->|"ya"| G["Akun ACTIVE"]
  G --> H["Admin menugaskan guru ke kelas dan mapel<br/>teacher_assignments"]
  H --> I(["Selesai: guru melihat Kelas Saya"])
  F -->|"tidak"| J["REJECTED + alasan"]
  J --> K(["Selesai"])
```

## 7.4 Pengelolaan siswa (flowchart 6)

```mermaid
flowchart TD
  A(["Mulai: Admin atau Guru TK"]) --> B{"Jenjang kelas"}
  B -->|"TK"| C["Buat profil siswa tanpa akun<br/>students.user_id = NULL"]
  B -->|"SD / SMP"| D["Buat profil siswa + akun QUICK_ACCESS<br/>tanpa password"]
  C --> E["Masukkan ke kelas<br/>class_members + urutan daftar"]
  D --> E
  D --> F["Isi nomor absen pada class_members<br/>dan terbitkan kode unik siswa jika metode aktif"]
  E --> G["Siswa aktif"]
  F --> G
  G --> H{"Perubahan?"}
  H -->|"pindah kelas"| I["Perbarui class_members<br/>riwayat hasil tetap"]
  H -->|"nonaktif"| J["is_active = false<br/>sesi dan kode dicabut"]
  H -->|"tidak"| K(["Selesai"])
  I --> K
  J --> K
```

Impor massal siswa: **Tahap Lanjutan** (OD-04). Perubahan daftar siswa masuk audit log.

## 7.5 Alur pembelajaran (flowchart 10)

```mermaid
flowchart TD
  A(["Mulai: Guru"]) --> B["Pilih mapel dan kategori<br/>Matematika, B. Inggris, IPAS atau mapel lain"]
  B --> C["Buat materi DRAFT + blok konten"]
  C --> D["Lampirkan media<br/>media library via CDN"]
  D --> E["Tambah aktivitas interaktif, soal/kuis, atau game"]
  E --> F["Publish dan berikan ke kelas / tugaskan"]
  F --> G{"Jenjang"}
  G -->|"SD / SMP"| H["Siswa masuk lewat Student Quick Access<br/>mengakses materi, aktivitas, kuis, game"]
  G -->|"TK"| I["Anak bermain di IFP lewat TK Kiosk<br/>Individual / Cooperative / Team Battle"]
  H --> J["Backend menilai dan menyimpan hasil"]
  I --> J
  J --> K["learning_results per siswa"]
  K --> L["Laporan guru, kelas, sekolah"]
  K --> M["Dashboard wali murid<br/>anak terhubung VERIFIED"]
  L --> N(["Selesai"])
  M --> N
```

## 7.6 Pengelolaan laporan (flowchart 18)

```mermaid
flowchart TD
  A(["Mulai: permintaan laporan"]) --> B["Identifikasi principal dan scope"]
  B --> C{"Siapa?"}
  C -->|"Root"| D["Lintas sekolah via /admin/reports<br/>agregat dan detail"]
  C -->|"Admin Sekolah"| E["Laporan sekolah sendiri"]
  C -->|"Guru"| F["Laporan kelas yang ditugaskan"]
  C -->|"Siswa"| G["Hasil pribadi"]
  C -->|"Wali Murid"| H["Anak terhubung VERIFIED<br/>data sesuai jenjang dan yang dibagikan"]
  D --> I["Query learning_results + catatan<br/>difilter scope dan modul aktif"]
  E --> I
  F --> I
  G --> I
  H --> I
  I --> J["Ringkasan, grafik, riwayat"]
  J --> K{"Guru membagikan catatan?"}
  K -->|"ya"| L["student_observations SHARED_WITH_PARENT<br/>tampil di dashboard wali"]
  K -->|"tidak"| M(["Selesai"])
  L --> M
```

Hasil TK Cooperative/Team Battle ditampilkan sebagai **partisipasi dan hasil kelompok**, bukan peringkat antar anak (BR-NEW-29–31).

## 7.7 Status akun dan data

| Status | Arti | Dapat masuk? |
|---|---|---|
| PENDING | Menunggu validasi / verifikasi kontak | Tidak |
| ACTIVE | Aktif | Ya (mengikuti jalur masing-masing) |
| REJECTED | Ditolak (alasan dicatat) | Tidak |
| SUSPENDED | Dinonaktifkan sementara | Tidak (token dan sesi dicabut) |
| DELETED (soft) | Dihapus logis; data historis tetap | Tidak |

Status sekolah (`schools.status`) bersifat administratif; status lisensi (`school_subscriptions.status`) bersifat layanan (bagian 18). Keduanya mempengaruhi akses seluruh pengguna sekolah.

# 8. Daftar Modul

Backend memakai **Modular Monolith**: satu aplikasi NestJS dengan 13 modul. Tidak ada microservices (DITETAPKAN).

## 8.1 Modul final

| ID | Modul | Tanggung jawab | PJ backend | PJ frontend |
|---|---|---|---|---|
| M01 | Identity & Access Management | Akun, role, login, JWT/refresh token, **Student Quick Access**, **kiosk TK (token + session)**, verifikasi kontak | A2 | A5 (staf), A6 (siswa) |
| M02 | School Management | Sekolah, tenant, status sekolah, registrasi/validasi sekolah, pengaturan sekolah | A2 | A5 |
| M03 | Academic Management | Jenjang, kelas, mapel, guru, siswa (profil), anggota kelas, penugasan guru, **kode penghubung dan relasi wali–anak** | A2 (buddy A4) | A5 |
| M04 | Learning Content Management | Materi, kategori/topik, blok konten, status publikasi | A4 | A5 |
| M05 | Media Management | Upload, media library, storage, CDN | A4 | A5 |
| M06 | Interactive Learning | Template dan konfigurasi aktivitas interaktif | A4 | A6 (player), A5 (builder) |
| M07 | Game Center | **Library**: template game, game, soal, ketersediaan game per kelas | A3 | A5 (builder) |
| M08 | Live Session Management | **Sesi** (SD/SMP multiplayer/tim; TK Individual/Cooperative/Team Battle), peserta, tim, giliran, jawaban, skor, hasil, WebSocket | A3 | A6 |
| M09 | Assessment Management | Kuis, soal, percobaan, penilaian, penugasan (`assignments`) | A4 | A5, A6 |
| M10 | Report & Analytics | Konsolidasi hasil, perkembangan, catatan guru, laporan | A4 (A2: laporan sekolah) | A5 |
| M11 | IFP Learning App | Aplikasi IFP, **TK Kiosk** (halaman anak + endpoint tipis `/kiosk/*`), diagnostik perangkat | A3 (API), A2 (guard) | A6 (desain A7) |
| M12 | Parent Portal | Akun wali murid, registrasi, pemantauan anak, notifikasi (lanjutan) | A4 (A2: auth) | A5 |
| M13 | Platform Administration | Konfigurasi global, **lisensi, paket, aktivasi modul**, audit, fasad `/admin/*` untuk Root | A2 (A1 review) | A5 |

## 8.2 Pemeriksaan tumpang tindih dengan Revisi 02

| Rev 02 | Rev 03 | Penyesuaian |
|---|---|---|
| M01 Identity & Authentication | M01 Identity & Access Management | + Quick Access, kiosk, verifikasi kontak |
| M02 School Management (+ audit, `system_settings`) | M02 + **M13** | Audit, konfigurasi global, lisensi dipindah ke M13 agar M02 fokus tenant/sekolah |
| M03 Academic | M03 | + wali murid (kode penghubung, relasi) |
| M07 Game Center (library + sesi) | **M07 + M08** | Library (M07) dipisah dari sesi (M08); mencegah satu modul memegang dua tanggung jawab |
| M08 Assessment | M09 | Hanya penomoran |
| M09 Report | M10 | + catatan guru (`student_observations`) |
| M10 IFP Learning App | M11 | Tetap; kiosk API tipis memanggil M08/M01 |
| — | **M12 Parent Portal** | Baru |

Hasil: **tidak ada tabel dengan dua pemilik**. Tanggung jawab yang berpotensi tumpang tindih diputuskan sebagai berikut:

| Isu | Keputusan |
|---|---|
| Kode penghubung: dibuat sekolah/guru vs dipakai wali | **Penerbitan dan relasi di M03** (`parent_linking_codes`, `parent_student_links`); **pemakaian oleh wali di M12** memanggil `ParentLinkService` M03 |
| Token kiosk: autentikasi vs sesi TK | Token + kiosk session di **M01**; sesi permainan TK di **M08**; endpoint `/kiosk/*` dirakit di **M11** |
| Hasil TK/SD/SMP | Ditulis **M10** lewat event dari M08/M09; modul asal tidak menulis `learning_results` |
| Catatan guru | **M10** (`student_observations`), bukan M03 |
| Aktivitas interaktif vs blok konten | M06 memiliki `interactive_activities`; M04 hanya mereferensikan (`content_blocks.activity_id`) |
| `assignments` (tugas kuis/game/materi) | **M09**; M08 dan M07 hanya membaca lewat service |

## 8.3 Kepemilikan tabel, service, dan API

Aturan: **modul hanya menulis ke tabel miliknya**; modul lain memakai service yang diekspor (tidak mengimpor repository modul lain).

| Modul | Tabel dimiliki | Service yang dapat dipanggil modul lain | API disediakan (prefix) |
|---|---|---|---|
| M01 | `roles`, `users`, `refresh_tokens`, `contact_verifications`, `student_access_codes`, `student_sessions`, `student_access_attempts`, `kiosk_access_tokens` | `AuthService`, `UserService`, `StudentAccessService`, `KioskAccessService` | `/auth`, `/student-access`, `/kiosk/session`, `/tk/classes/:id/kiosk-tokens` |
| M02 | `schools`, `school_settings` | `SchoolService`, `SchoolSettingsService` | `/schools`, `/school/settings` |
| M03 | `levels`, `classes`, `class_members`, `subjects`, `subject_levels`, `teachers`, `students`, `teacher_assignments`, `parent_linking_codes`, `parent_student_links` | `ClassService`, `StudentService`, `SubjectService`, `ParentLinkService` | `/classes`, `/teachers`, `/students`, `/subjects`, `/parent-codes`, `/parent-links` |
| M04 | `categories`, `learning_materials`, `content_blocks` | `MaterialService` | `/categories`, `/materials` |
| M05 | `media_assets` | `MediaService` | `/media` |
| M06 | `activity_templates`, `interactive_activities` | `ActivityService` | `/activity-templates`, `/activities` |
| M07 | `game_templates`, `games`, `game_questions`, `tk_class_games` | `GameLibraryService` | `/game-templates`, `/games`, `/tk/classes/:id/games` |
| M08 | `game_sessions`, `game_participants`, `game_teams`, `game_team_members`, `game_turns`, `game_answers`, `game_scores`, `game_team_scores`, `game_results`, `tk_class_settings` | `SessionService`, `TurnQueueService`, `ScoringService` | `/game-sessions`, `/tk/classes/:id/settings`, `/tk/session-plans`, WebSocket `/game` |
| M09 | `quizzes`, `quiz_questions`, `quiz_attempts`, `quiz_answers`, `assignments` | `QuizService`, `AssignmentService` | `/quizzes`, `/quiz-attempts`, `/assignments` |
| M10 | `learning_results`, `student_observations` | `ResultService`, `ProgressService` | `/reports`, `/tk/students/:id/progress`, `/tk/students/:id/observations` |
| M11 | (tidak memiliki tabel) | — | `/kiosk/*` (fasad tipis), aplikasi `/ifp`, `/tk` |
| M12 | `parents`, `parent_notifications` | `ParentService` | `/parent/*` |
| M13 | `audit_logs`, `system_settings`, `school_modules`, `school_module_access`, `subscription_plans`, `plan_modules`, `school_subscriptions` | `AuditService`, `ModuleAccessService`, `LicenseService`, `SettingsService` | `/admin/*` |

## 8.4 Dependensi dan batas komunikasi

```mermaid
flowchart LR
  subgraph Common["common: guard, TenantScope, audit hook"]
    G["JwtAuthGuard, RolesGuard, ModuleGuard, LicenseGuard"]
  end
  M13["M13 Platform Admin"] --> M02["M02 School"]
  M13 --> M01["M01 IAM"]
  M13 -.->|"facade /admin/* memanggil service semua modul"| ALL["M01-M12"]
  M03["M03 Academic"] --> M01
  M03 --> M02
  M04["M04 Content"] --> M03
  M04 --> M05["M05 Media"]
  M06["M06 Interactive"] --> M04
  M07["M07 Game Library"] --> M05
  M07 --> M03
  M08["M08 Live Session"] --> M07
  M08 --> M03
  M09["M09 Assessment"] --> M03
  M09 --> M04
  M10["M10 Report"] -.->|"event game.finished, quiz.submitted"| M08
  M10 -.-> M09
  M10 --> M03
  M11["M11 IFP/Kiosk"] --> M01
  M11 --> M08
  M11 --> M07
  M12["M12 Parent Portal"] --> M10
  M12 --> M03
  M12 --> M01
  G --> M13
```

| Event internal | Penerbit | Pendengar | Tujuan |
|---|---|---|---|
| `game.finished` | M08 | M10 | Tulis `learning_results` |
| `quiz.submitted` | M09 | M10 | Tulis `learning_results` |
| `school.status_changed` / `school.module_changed` | M02 / M13 | M01, M08, M11, M12 | Cabut sesi/token, hentikan sesi aktif, segarkan cache modul |
| `student.deactivated` / `student.moved` | M03 | M01, M08 | Cabut sesi Quick Access dan kode; batalkan giliran |
| `parent.link_revoked` | M03 | M12 | Hapus akses wali ke anak |
| `kiosk.token_revoked` | M01 | M11 | Kiosk menampilkan “hubungi guru” |

Aturan lain: tanpa dependensi melingkar (pakai event); kontrak service dan payload event ditulis di `docs/contracts/` dan diubah lewat PR yang direview kedua pemilik modul.

# 9. Daftar Fitur

Prioritas: M = Must Have, S = Should Have, C = Could Have. Status: **MVP** atau **Lanjutan** (Future Development). Setiap fitur memiliki modul pemilik (bagian 8).

## 9.1 Root (Full System Control)

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| RT-01 | Login Root | JWT + refresh; Root dibuat lewat seeding | M01 | M | MVP |
| RT-02 | Validasi pendaftaran sekolah/Admin | Setujui/tolak + alasan | M02 | M | MVP |
| RT-03 | Kelola sekolah (CRUD) | Lihat semua, tambah, ubah, hapus logis, pulihkan | M02 | M | MVP |
| RT-04 | Status sekolah | Aktif, nonaktif, suspend | M02 | M | MVP |
| RT-05 | Manajemen akun lintas sekolah | CRUD, status, hapus logis, pulihkan, semua role | M01/M13 | M | MVP |
| RT-06 | Ubah role | Dengan konfirmasi ulang + audit | M01 | S | MVP |
| RT-07 | Reset kredensial aman | Token sekali pakai / password sementara | M01 | M | MVP |
| RT-08 | Akademik lintas sekolah | Kelas, guru, siswa, jenjang, mapel, struktur | M03 | M | MVP |
| RT-09 | Kelola mapel dinamis | Tambah/ubah mapel dan topik tanpa ubah kode | M03/M04 | M | MVP |
| RT-10 | Konten lintas sekolah dan global | Semua materi, kategori, materi bawaan, publikasi | M04 | S | MVP |
| RT-11 | Kelola game dan template | Semua game, template, konfigurasi | M07 | S | MVP |
| RT-12 | Monitoring sesi dan hasil | Lihat semua sesi/hasil; akhiri paksa (audit) | M08 | S | MVP |
| RT-13 | Laporan dan statistik lintas sekolah | Statistik penggunaan, hasil evaluasi | M10 | S | MVP |
| RT-14 | Konfigurasi global | Platform, integrasi, media/CDN, batas Quick Access | M13 | S | MVP |
| RT-15 | Audit log dan monitoring | Semua pengguna, perubahan data penting | M13 | M | MVP |
| RT-16 | Dashboard platform | Sekolah, pengguna, sesi aktif, status lisensi | M13 | S | MVP |
| RT-17 | Relasi wali–anak lintas sekolah | Lihat/cabut relasi dan kode penghubung | M03 | S | MVP |
| RT-18 | Monitoring resource | Storage, koneksi WebSocket, error | M13 | C | Lanjutan |

## 9.2 Admin Sekolah

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| SA-01 | Login dan profil | Login, ganti password | M01 | M | MVP |
| SA-02 | Profil sekolah | Data sekolah, logo, jenjang | M02 | M | MVP |
| SA-03 | Validasi pendaftaran guru | Setujui/tolak | M01 | M | MVP |
| SA-04 | Kelola guru | Tambah, ubah, nonaktifkan, reset password | M03 | M | MVP |
| SA-05 | Kelola profil siswa | SD/SMP: profil + akun Quick Access; TK: profil tanpa akun | M03 | M | MVP |
| SA-06 | Kelola kelas dan jenjang | Kelas, tahun ajaran, kode kelas | M03 | M | MVP |
| SA-07 | Anggota kelas | Siswa ke kelas, nomor absen, urutan daftar | M03 | M | MVP |
| SA-08 | Penugasan guru | Kelas dan mapel | M03 | M | MVP |
| SA-09 | Konfigurasi Student Quick Access | Metode aktif, masa sesi, batas percobaan (dalam batas Root) | M02 | M | MVP |
| SA-10 | Kode unik siswa | Terbit, rotasi, cabut | M01 | M | MVP |
| SA-11 | Kode penghubung wali murid | Terbit, cabut, setujui/cabut relasi | M03 | M | MVP |
| SA-12 | Kelola kiosk TK sekolah | Lihat/cabut/rotasi token kiosk | M01 | S | MVP |
| SA-13 | Monitoring Game Center dan kuis sekolah | Tanpa menjadi host | M08/M09 | S | MVP |
| SA-14 | Laporan sekolah | Rekap penggunaan dan hasil | M10 | S | MVP |
| SA-15 | Lihat status lisensi dan modul sekolah | Baca saja | M13 | S | MVP |
| SA-16 | Impor siswa massal | CSV (OD-04) | M03 | S | Lanjutan |
| SA-17 | Cetak kartu kode siswa | PDF/print | M01 | C | Lanjutan |

## 9.3 Guru — Pembelajaran dan Asesmen

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| TC-01 | Login dan profil guru | | M01 | M | MVP |
| TC-02 | Kelas Saya | Kelas, siswa, profil siswa (sesuai penugasan) | M03 | M | MVP |
| TC-03 | Kelola materi | Draft/published/archived per mapel dan topik | M04 | M | MVP |
| TC-04 | Kategori/topik | Pengelompokan per mapel dan jenjang | M04 | S | MVP |
| TC-05 | Media library | Upload gambar/audio/video tervalidasi | M05 | M | MVP |
| TC-06 | Aktivitas interaktif: matching/drag-drop | Template reusable | M06 | S | MVP |
| TC-07 | Template aktivitas lain | Ordering dll. | M06 | C | Lanjutan |
| TC-08 | Bank soal dan kuis | Soal, kuis, evaluasi, percobaan, batas waktu | M09 | M | MVP |
| TC-09 | Penugasan | Kuis/game ke kelas dengan tenggat | M09 | M | MVP |
| TC-10 | Laporan guru | Hasil individu, kelas, perkembangan, rekap permainan, evaluasi | M10 | M | MVP |
| TC-11 | Catatan perkembangan | Catatan observasi; opsi **dibagikan ke wali** | M10 | S | MVP |
| TC-12 | Kode penghubung wali (kelasnya) | Terbit/cabut sesuai kewenangan | M03 | S | MVP |
| TC-13 | Salin materi bawaan | | M04 | C | Lanjutan |

## 9.4 Guru — Game Center SD/SMP

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| TG-01 | Game Builder: Quiz Battle | Pilihan ganda | M07 | M | MVP |
| TG-02 | Game Builder: Match It! | Pasangan | M07 | M | MVP |
| TG-03 | Template lanjutan | True or False, Word Scramble, Arrange It!, Guess the Picture | M07 | C | Lanjutan |
| TG-04 | Library game | Publish/arsip; game terpakai tidak diubah destruktif | M07 | M | MVP |
| TG-05 | Assign game Individual | Tenggat, batas percobaan | M09 | M | MVP |
| TG-06 | Live Multiplayer (host) | Sesi, Game PIN, lobby, start/pause/resume/end | M08 | M | MVP |
| TG-07 | Team Battle SD/SMP | Tim otomatis/manual, nama/warna, skor tim | M08 | M | MVP |
| TG-08 | Leaderboard live dan rekap | Individu dan tim | M08 | M | MVP |
| TG-09 | Bank soal game, analisis soal, ekspor | | M07/M10 | S | Lanjutan |

## 9.5 Siswa SD/SMP

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| ST-01 | Student Quick Access | Nama / nomor absen / kode unik sesuai konfigurasi sekolah; konfirmasi identitas; sesi terautentikasi | M01 | M | MVP |
| ST-02 | Student Dashboard | Tugas, materi terbaru, riwayat singkat | M03 | M | MVP |
| ST-03 | Materi | Hanya PUBLISHED untuk kelasnya | M04 | M | MVP |
| ST-04 | Aktivitas interaktif | | M06 | S | MVP |
| ST-05 | Kuis | Timer, kirim, hasil | M09 | M | MVP |
| ST-06 | Game: Individual, Teacher Assignment | Free Practice dan tugas | M08 | M | MVP |
| ST-07 | Game: join PIN / via kelas, lobby, leaderboard, tim | Live Multiplayer dan Team Battle | M08 | M | MVP |
| ST-08 | Hasil belajar dan riwayat | Milik sendiri | M10 | M | MVP |
| ST-09 | Keluar dan pengakhiran sesi | Logout, sesi kedaluwarsa | M01 | M | MVP |

## 9.6 Wali Murid (Parent Portal)

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| PR-01 | Registrasi wali murid | Nama, email atau HP, password | M12 | M | MVP |
| PR-02 | Verifikasi kontak | Email (rekomendasi MVP); HP/OTP bergantung OD-27 | M01 | M | MVP |
| PR-03 | Login wali murid | scope `parent` | M01 | M | MVP |
| PR-04 | Penghubungan anak (Parent Linking Code) | Pratinjau terbatas → konfirmasi → relasi VERIFIED | M12/M03 | M | MVP |
| PR-05 | Beranda | Ringkasan aktivitas dan perkembangan, aktivitas terbaru, informasi penting | M12 | M | MVP |
| PR-06 | Anak Saya | Daftar anak, kelas, peralihan profil | M12 | M | MVP |
| PR-07 | Aktivitas | Riwayat permainan, kuis, materi diselesaikan | M12 | M | MVP |
| PR-08 | Perkembangan | Per mapel, riwayat evaluasi, grafik, catatan guru yang dibagikan | M12 | M | MVP |
| PR-09 | Profil dan relasi | Data wali, pengaturan akun, kelola relasi anak | M12 | S | MVP |
| PR-10 | Tampilan sesuai jenjang | TK: aktivitas, partisipasi, kompetensi dasar; SD/SMP: nilai, kuis, tugas, aktivitas, mapel | M12/M10 | M | MVP |
| PR-11 | Notifikasi wali murid | Email/in-app | M12 | S | Lanjutan |

## 9.7 TK Learning Mode (IFP, tanpa login anak)

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| TK-01 | TK Kiosk Access | Token kelas → kiosk session; hanya `/kiosk/*` | M01/M11 | M | MVP |
| TK-02 | Profil siswa TK tanpa akun | `user_id` NULL; terikat sekolah dan kelas | M03 | M | MVP |
| TK-03 | Game Selection | Kartu besar; game yang diaktifkan guru | M07/M11 | M | MVP |
| TK-04 | Individual: antrean (3 metode) | Urut daftar, acak, lanjut sesi sebelumnya | M08 | M | MVP |
| TK-05 | Pemanggilan nama + TTS | Tampil besar, audio, fallback teks, ulangi suara | M11 | M | MVP |
| TK-06 | Tombol PLAY | Permainan mulai hanya setelah PLAY | M08/M11 | M | MVP |
| TK-07 | Hasil dan apresiasi | Rekap singkat, bintang, tanpa leaderboard | M08/M11 | M | MVP |
| TK-08 | Cooperative Mode | Satu kelompok; bergiliran; hasil kelompok + partisipasi | M08 | M | MVP |
| TK-09 | Team Battle TK | 2+ tim, auto/manual, skor tim sederhana | M08 | M | MVP |
| TK-10 | Rencana sesi (dashboard) | Pilih mode, game, peserta, tim, antrean sebelum main | M08 | M | MVP |
| TK-11 | Mode pendamping (PIN) | LEWATI, batalkan, ulang/akhiri | M01/M08 | M | MVP |
| TK-12 | Pengaturan TK per kelas | Game aktif, jumlah soal, kesulitan, antrean, audio, ULANGI | M07/M08 | M | MVP |
| TK-13 | Manajemen akses kiosk | Buat tautan, cabut, rotasi | M01 | M | MVP |
| TK-14 | Perkembangan individu dan kelas TK | Per kategori/kompetensi; observasi guru terpisah | M10 | S | MVP |
| TK-15 | Template TK tambahan | Sorting Game, Arrange It!, Puzzle Edukasi (OD-25) | M07 | S | Lanjutan |
| TK-16 | Rekaman audio nama anak | Pengganti TTS | M05/M11 | C | Lanjutan |

## 9.8 Lisensi dan Administrasi Platform

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| LS-01 | Katalog modul | Daftar modul yang dapat diaktifkan | M13 | M | MVP |
| LS-02 | Paket layanan | Definisi paket dan modul bawaan (tanpa harga) | M13 | M | MVP |
| LS-03 | Lisensi sekolah | Status, masa berlaku, paket | M13 | M | MVP |
| LS-04 | Aktivasi/nonaktifkan modul sekolah | Oleh Root; tidak menghapus data historis | M13 | M | MVP |
| LS-05 | Penegakan modul/lisensi | `ModuleGuard`, `LicenseGuard` | M13/Common | M | MVP |
| LS-06 | Batas penggunaan paket | Maks siswa/guru/storage (disimpan, belum ditegakkan) | M13 | C | Lanjutan |
| LS-07 | Pembayaran, invoice, payment gateway | **Tidak dibangun** | — | — | Di luar PBL |

## 9.9 IFP dan Sistem Internal

| ID | Fitur | Deskripsi | Modul | Prioritas | Status |
|---|---|---|---|---|---|
| IF-01 | Mode kelas guru-login | Guru login di IFP, pilih kelas/materi | M11 | M | MVP |
| IF-02 | Pemilihan materi, media player, aktivitas sentuh | Tombol besar, alternatif tap | M11/M06 | M | MVP |
| IF-03 | Diagnostik perangkat | Browser, audio/TTS, video, WebSocket, sentuh | M11 | S | MVP |
| IF-04 | Cache media ringan | | M11 | C | Lanjutan |
| SY-01 | JWT + refresh + sesi siswa | Scope platform/tenant/parent/student/kiosk | M01 | M | MVP |
| SY-02 | RBAC + scope guard | Roles, TenantScope, ParentScope, StudentScope, KioskScope | M01/Common | M | MVP |
| SY-03 | Validasi input dan upload | DTO, tipe/ukuran | Common/M05 | M | MVP |
| SY-04 | Rate limiting dan lockout | Login, Quick Access, kode penghubung, join PIN, kiosk | Common | M | MVP |
| SY-05 | Audit log + perlindungan aksi sensitif | Konfirmasi + before/after | M13 | M | MVP |
| SY-06 | Timer dan skor server | Server-authoritative | M08 | M | MVP |
| SY-07 | Soft delete, migrasi, backup | | Common/Ops | M | MVP |
| SY-08 | Health check dan logging | | Common | S | MVP |
| SY-09 | Pembersihan media yatim | | M05 | C | Lanjutan |

# 10. Business Rules dan System Rules

Aturan bersifat mengikat saat implementasi dan pengujian. Developer mengutip ID aturan di Pull Request; QA memakainya sebagai dasar test case. Aturan Revisi 02 (BR-001–BR-091) dipertahankan dan **disesuaikan** bila bertentangan dengan keputusan Revisi 03; aturan baru memakai kode **BR-NEW-xx** (bagian 10.2).

## 10.1 Aturan dasar (BR-001 – BR-091)

| ID | Kategori | Aturan | Modul |
|---|---|---|---|
| BR-001 | Role & Permission | Root memvalidasi pendaftaran Admin Sekolah; akun Admin Sekolah baru berstatus PENDING sampai disetujui. | M01/M02 |
| BR-002 | Role & Permission | Admin Sekolah memvalidasi pendaftaran guru dan membuat/mengimpor profil siswa serta kode akses cepat siswa untuk sekolahnya sendiri. | M01/M03 |
| BR-003 | Role & Permission | Hanya ada **lima role**: ROOT, SCHOOL_ADMIN, TEACHER, STUDENT, PARENT. Role disimpan di `roles` (seed) dan `users.role_id`; satu pengguna satu role; tidak dapat diubah oleh pengguna sendiri; hanya Root yang dapat mengubah role (dengan konfirmasi dan audit). | M01 |
| BR-004 | Role & Permission | Guru hanya mengelola kelas dan data yang ditugaskan kepadanya (`teacher_assignments`) atau yang ia buat sendiri. | M03 |
| BR-005 | Role & Permission | Siswa hanya melihat data dan hasil miliknya sendiri; wali murid hanya anak terhubung terverifikasi; Teacher dan School Admin tidak dapat melihat atau mengubah akun/role di luar kewenangannya. | M01 |
| BR-006 | Role & Permission | Anak TK tidak memiliki akun login (tidak ada baris `users`) tetapi memiliki profil siswa; permainan TK berjalan lewat TK Kiosk dan hasil tercatat per anak (kategori TK Learning Mode). | M03/M08 |
| BR-007 | Role & Permission | Akun berstatus selain ACTIVE tidak dapat login/masuk; token, sesi Quick Access, dan refresh token dicabut saat status berubah. | M01 |
| BR-008 | Role & Permission | Setiap endpoint wajib dilindungi guard role; default-nya adalah menolak (deny by default). | Common |
| BR-009 | Root (Full System Control) | Root adalah Super Administrator dengan Full Access pada seluruh modul (school, user, academic, content, Game Center, assessment dan reporting, system configuration, audit) lintas seluruh tenant. | Semua |
| BR-010 | Root (Full System Control) | Root tidak terikat `school_id`: `users.school_id` NULL dan token Root membawa `role=ROOT` serta `scope=platform`; identitas Root hanya dipercaya dari token terverifikasi, bukan dari body/query. (Wali murid juga `school_id` NULL tetapi `scope=parent`; lihat BR-NEW-22.) | M01 |
| BR-011 | Root (Full System Control) | Akses lintas sekolah hanya melalui jalur administratif (`/admin/*`) yang dilindungi `RolesGuard(ROOT)`; filter tenant tidak dimatikan secara implisit, melainkan diganti `TenantScope` bertipe platform yang hanya dapat dibuat untuk Root. | Common |
| BR-012 | Root (Full System Control) | Operasi tulis Root pada data sekolah harus menyebut sekolah target secara eksplisit (parameter jalur `schoolId` atau data target); backend memvalidasi bahwa target ada dan sesuai. | Common |
| BR-013 | Root (Full System Control) | Seluruh tindakan sensitif Root wajib masuk audit log: aktor, aksi, entitas dan ID, sekolah target, nilai sebelum/sesudah, IP, waktu. | Common |
| BR-014 | Root (Full System Control) | Penghapusan data penting memakai soft delete dengan konfirmasi eksplisit (ketik nama/ID target) dan konfirmasi ulang password; tidak ada hard delete lewat UI/API. Pembersihan permanen hanya lewat prosedur terjadwal setelah masa retensi (OD-17). | Common |
| BR-015 | Root (Full System Control) | Full access tidak melewati validasi aplikasi: validasi DTO, rate limit, aturan integritas data, dan aturan siklus game tetap berlaku untuk Root. | Common |
| BR-016 | Root (Full System Control) | Root tidak dapat menghapus, menonaktifkan, atau menurunkan role dirinya sendiri, dan sistem menolak menghapus/menonaktifkan akun Root terakhir. | M01 |
| BR-017 | Root (Full System Control) | Perubahan role, pembuatan akun Root, dan reset kredensial memerlukan konfirmasi ulang dan dicatat; reset memakai token sekali pakai atau password sementara dengan wajib ganti; password pengguna tidak pernah ditampilkan. | M01 |
| BR-018 | Root (Full System Control) | Akun Root pertama dibuat lewat seeding terkendali (kredensial dari environment/secret); Root tambahan hanya dibuat oleh Root lain; jumlah akun Root dibatasi minimum yang diperlukan. | M01 |
| BR-019 | Root (Full System Control) | Root dapat mengelola game, konten, dan hasil milik guru serta melihat/mengakhiri paksa sesi (diaudit), tetapi tidak menjadi host sesi dan tidak mengerjakan kuis atas nama siswa. | M07/M08 |
| BR-020 | Root (Full System Control) | Root tetap dapat mengakses dan mengelola data sekolah berstatus SUSPENDED atau REJECTED untuk keperluan administrasi dan pemulihan. | M02 |
| BR-021 | Multi-Tenant | Data milik sekolah diberi `school_id` dan terisolasi antar sekolah (shared database, shared schema). | Semua |
| BR-022 | Multi-Tenant | Untuk School Admin, Teacher, dan Student (sesi Quick Access), `school_id` selalu diambil dari token/sesi terautentikasi di backend; nilai `school_id` dari body/query/URL diabaikan atau divalidasi sama dengan token. Wali murid tidak terikat satu sekolah: akses ditentukan relasi `parent_student_links` terverifikasi. | Common |
| BR-023 | Multi-Tenant | Setiap operasi baca/ubah/hapus terhadap data sekolah memeriksa kepemilikan (`school_id` + hak role). | Semua |
| BR-024 | Multi-Tenant | Bagi pengguna non-Root, akses ke ID sumber daya milik sekolah lain mengembalikan 404 (bukan 403) agar keberadaan data tidak bocor; endpoint `/admin/*` bagi non-Root mengembalikan 403. | Common |
| BR-025 | Multi-Tenant | Hanya Root yang boleh lintas sekolah, dan hanya melalui jalur administratif `/admin/*` dengan sekolah target eksplisit serta audit (lihat kategori Root). | M02 |
| BR-026 | Multi-Tenant | Sekolah berstatus non-ACTIVE: seluruh penggunanya (staf, siswa Quick Access, kiosk, akses wali murid ke data sekolah itu) ditolak dan sesi game aktif dihentikan; Root tetap dapat mengelola. | M02 |
| BR-027 | Multi-Tenant | Data bawaan pengembang (materi/game/mapel/topik) memiliki `school_id` NULL, bersifat baca-saja bagi sekolah; penyalinan menjadi milik sekolah. | M04/M07 |
| BR-028 | Multi-Tenant | Query lintas tenant dari job/skrip internal harus melewati service resmi dan dicatat di log. | Common |
| BR-029 | Konten & Media | Guru hanya dapat mengubah konten yang ia buat atau yang ia berwenang kelola di kelasnya; Admin Sekolah dapat melihat/mengelola konten sekolahnya sesuai kebijakan sekolah; Root dapat mengelola seluruh konten. | M04 |
| BR-030 | Konten & Media | Materi memiliki status DRAFT, PUBLISHED, ARCHIVED; siswa hanya melihat PUBLISHED yang diberikan ke kelasnya. | M04 |
| BR-031 | Konten & Media | Materi/game yang sudah dipakai pada tugas atau sesi tidak boleh dihapus permanen; perubahan setelah dipakai memakai versi baru atau diarsipkan agar hasil lama tetap konsisten. | M04/M07 |
| BR-032 | Konten & Media | Perubahan soal pada game yang sedang ada sesi RUNNING ditolak. | M07 |
| BR-033 | Konten & Media | Kebijakan berbagi konten antar sekolah belum ditetapkan (OD-03); default sementara: tidak dibagikan. | M04 |
| BR-034 | Konten & Media | Upload hanya untuk tipe dan ukuran yang diizinkan; ekstensi dan MIME diperiksa di backend dan diverifikasi ulang setelah file sampai di storage. | M05 |
| BR-035 | Konten & Media | File multimedia besar disimpan di storage eksternal, bukan di hosting utama; database hanya menyimpan metadata dan `storage_key`. | M05 |
| BR-036 | Konten & Media | Media PRIVATE hanya diakses lewat URL bertanda tangan berumur pendek yang dibuat backend setelah pemeriksaan hak. | M05 |
| BR-037 | Konten & Media | Referensi media memakai `media_assets.id`; URL CDN tidak menjadi satu-satunya referensi penyimpanan. | M05 |
| BR-038 | Game Center | Guru selalu menjadi host sesi **Live Multiplayer** dan **Team Battle SD/SMP** (kanal STANDARD); siswa tidak dapat membuat/mengontrol sesi. Sesi **kanal TK_KIOSK** dijalankan kiosk di IFP dan direncanakan guru lewat dashboard (bukan host real-time). Root dan School Admin hanya memantau (Root dapat mengakhiri paksa dengan audit). | M08 |
| BR-039 | Game Center | Game PIN (6 digit) unik di antara sesi aktif dan hanya berlaku selama sesi berstatus LOBBY/RUNNING/PAUSED; PIN kedaluwarsa saat sesi FINISHED/CANCELLED atau lobby idle melewati batas. | M08 |
| BR-040 | Game Center | Siswa hanya dapat bergabung jika sekolahnya sama dengan sesi dan (jika sesi dibatasi kelas) ia anggota kelas yang diizinkan. | M08 |
| BR-041 | Game Center | Guru menentukan mode permainan dan daftar peserta yang diizinkan (kelas, daftar siswa, atau terbuka dengan PIN dalam sekolahnya). | M08 |
| BR-042 | Game Center | Sesi memiliki siklus hidup: CREATED, LOBBY, RUNNING, PAUSED, FINISHED, CANCELLED; hanya transisi yang diizinkan (bagian 14.6). | M08 |
| BR-043 | Game Center | Peserta yang terputus dapat bergabung kembali selama sesi belum FINISHED, dengan skor dan jawaban sebelumnya dipertahankan. | M08 |
| BR-044 | Game Center | Satu peserta hanya boleh satu jawaban final per pertanyaan per percobaan; jawaban kedua ditolak (unique constraint `participant_id + question_id + attempt_no`). | M08 |
| BR-045 | Game Center | Waktu permainan ditentukan server: batas waktu soal dihitung dari timestamp server; jawaban setelah batas (ditambah toleransi jaringan kecil) ditolak. | M08 |
| BR-046 | Game Center | Skor dihitung di backend dari kunci jawaban dan waktu respons; frontend tidak pernah mengirim skor. | M08 |
| BR-047 | Game Center | Kunci jawaban tidak dikirim ke klien siswa sebelum soal berakhir. | M08 |
| BR-048 | Game Center | Skor individu (`game_scores`) dan skor tim (`game_team_scores`) disimpan di tabel terpisah. | M08 |
| BR-049 | Game Center | Anggota tim hanya dapat dipindahkan guru saat sesi LOBBY (atau PAUSED jika diizinkan pengaturan); tidak saat soal berjalan. | M08 |
| BR-050 | Game Center | Jawaban, skor, dan hasil akhir permainan wajib tercatat; hasil akhir tidak diubah setelah sesi FINISHED (hanya dikoreksi lewat prosedur admin yang diaudit). | M08/M10 |
| BR-051 | Game Center | Pada sesi kanal TK_KIOSK, peserta dicatat di `game_participants` dengan `student_id` terisi (profil siswa TK, tanpa akun) dan `display_name` sebagai salinan nama saat sesi. | M08 |
| BR-052 | Game Center | Pesan WebSocket dari klien divalidasi (skema, session, status, role) dan dibatasi lajunya. | M08 |
| BR-053 | Asesmen & Laporan | Kuis dinilai otomatis di backend; jumlah percobaan dan batas waktu mengikuti pengaturan kuis. | M09 |
| BR-054 | Asesmen & Laporan | Hasil kuis dan hasil game dikonsolidasikan ke `learning_results` (dengan `source_type` dan `scope`) untuk laporan. | M10 |
| BR-055 | Asesmen & Laporan | Laporan guru hanya mencakup kelas yang ditugaskan; laporan sekolah hanya untuk Admin sekolah tersebut. | M10 |
| BR-056 | Asesmen & Laporan | Laporan siswa hanya dapat dilihat oleh siswa itu sendiri, gurunya di kelas tersebut, Admin sekolahnya, Root, dan wali murid terhubung terverifikasi (data yang diizinkan). | M10 |
| BR-057 | Keamanan & Operasional | Password disimpan sebagai hash (bcrypt atau argon2), tidak pernah dicatat di log. | M01 |
| BR-058 | Keamanan & Operasional | Access token berumur pendek; refresh token disimpan sebagai hash di DB, dirotasi tiap pemakaian, dan dapat dicabut. | M01 |
| BR-059 | Keamanan & Operasional | Environment variables (`.env`, kunci DB, JWT secret, kunci storage, kunci SSH) tidak pernah masuk GitHub. | Ops |
| BR-060 | Keamanan & Operasional | Semua input divalidasi (DTO + whitelist); query memakai parameter terikat (ORM) untuk mencegah SQL injection. | Common |
| BR-061 | Keamanan & Operasional | Rate limiting untuk login (lebih ketat untuk Root), registrasi, **Student Quick Access**, **kode penghubung**, verifikasi kontak, join PIN, kiosk, upload, dan submit jawaban; MFA untuk Root menjadi pertimbangan (OD-17). | Common |
| BR-062 | Keamanan & Operasional | Tindakan penting (approve/reject, ubah status sekolah, hapus data, ubah penugasan, akhiri sesi) masuk audit log. | Common |
| BR-063 | Keamanan & Operasional | CORS hanya mengizinkan origin frontend TIRTANUSA; header keamanan (helmet) aktif. | Common |
| BR-064 | Keamanan & Operasional | Backend adalah satu-satunya komponen yang mengakses database; kredensial DB tidak ada di frontend. | Ops |
| BR-065 | Keamanan & Operasional | Setiap perubahan skema database melalui file migrasi yang direview di Pull Request; dilarang mengubah skema manual di production. | Ops |
| BR-066 | Keamanan & Operasional | Deployment production hanya dari branch `main` setelah review dan pengujian; pipeline tidak boleh menyentuh folder/DB kelompok lain di hosting bersama. | Ops |
| BR-067 | Keamanan & Operasional | Data pribadi siswa (nama, kelas, hasil) hanya dikumpulkan seperlunya; izin mitra untuk pemakaian data dan media harus ada sebelum uji coba nyata. | Ops |
| BR-068 | TK Learning Mode | Anak TK tidak perlu login (tidak ada login guru maupun anak) untuk bermain di IFP. | M01/M11 |
| BR-069 | TK Learning Mode | Guru tetap login dengan akun Teacher untuk dashboard, pengelolaan data anak, pengaturan game/antrean, dan akses kiosk. | M01 |
| BR-070 | TK Learning Mode | Profil siswa TK tetap disimpan di database (`students`), terikat sekolah dan kelas. | M03 |
| BR-071 | TK Learning Mode | Siswa TK tidak memiliki akun autentikasi: `students.user_id` NULL dan tidak ada kredensial. Siswa SD/SMP memiliki `users` ber-`auth_method=QUICK_ACCESS` tanpa password (login hanya lewat Student Quick Access). | M03/M01 |
| BR-072 | TK Learning Mode | Kiosk hanya dapat menjalankan permainan TK untuk kelas TK yang telah diaktivasi (kelas berjenjang TK dengan token ACTIVE). | M01/M08 |
| BR-073 | TK Learning Mode | Kiosk tidak boleh mengakses dashboard, endpoint administrasi (`/admin/*`, `/tk/*`), atau data pengelolaan; semua di luar `/kiosk/*` ditolak 403. | M01 |
| BR-074 | TK Learning Mode | Kiosk hanya dapat mengakses sekolah dan kelas yang terikat dengan token aksesnya; `school_id`/`class_id` dari URL atau frontend tidak menjadi dasar otorisasi. | M01 |
| BR-075 | TK Learning Mode | Permainan tidak boleh dimulai sebelum tombol PLAY disentuh; PLAY baru aktif setelah pengumuman selesai (audio selesai atau fallback teks). | M08 |
| BR-076 | TK Learning Mode | Urutan antrean disimpan di database (`game_turns.turn_no`) dan tidak bergantung pada memori halaman. | M08 |
| BR-077 | TK Learning Mode | Anak yang telah bermain tidak dipanggil ulang sebelum semua anak mendapat giliran, kecuali sesi diulang atau ULANGI diizinkan konfigurasi. | M08 |
| BR-078 | TK Learning Mode | Anak yang dilewati berstatus SKIPPED dan dimasukkan kembali ke antrean sebagai giliran baru; LEWATI hanya lewat mode pendamping (PIN). | M08 |
| BR-079 | TK Learning Mode | Perubahan status giliran hanya mengikuti transisi yang diizinkan (bagian 15.6); hanya satu giliran aktif (CALLED/READY/PLAYING) per sesi. | M08 |
| BR-080 | TK Learning Mode | Hasil permainan TK disimpan berdasarkan identitas anak (sekolah, kelas, sesi, anak, game, kategori/kompetensi); dihitung dan divalidasi server. | M08/M10 |
| BR-081 | TK Learning Mode | Hasil tidak boleh hilang saat halaman direfresh: jawaban disimpan per soal di server dan kiosk memulihkan giliran aktif. | M08 |
| BR-082 | TK Learning Mode | Sistem menangani koneksi terputus: aksi bersifat idempoten; giliran PLAYING yang menganggur melewati batas menjadi CANCELLED dan dapat dipanggil ulang. | M08 |
| BR-083 | TK Learning Mode | Hasil permainan TK tidak dipakai untuk leaderboard kompetitif antar anak; pada Team Battle hanya skor tim sederhana dengan bahasa positif (tanpa label kalah/peringkat penuh); kiosk tidak menampilkan hasil anak lain. | M08/M11 |
| BR-084 | TK Learning Mode | Hasil permainan otomatis dan catatan observasi guru disimpan terpisah (`learning_results` vs `student_observations`); perkembangan anak tidak disimpulkan dari skor saja. | M10/M03 |
| BR-085 | TK Learning Mode | Seluruh data TK menerapkan isolasi multi-tenant (`school_id` pada semua tabel TK) dan scope guru terbatas pada kelas yang ditugaskan. | Semua |
| BR-086 | TK Learning Mode | Akses kiosk dapat dicabut atau dirotasi oleh Teacher kelas tersebut, School Admin sekolahnya, atau Root; token lama langsung tidak berlaku. | M01 |
| BR-087 | TK Learning Mode | Token kiosk berupa string acak panjang (opaque), disimpan sebagai hash, tidak ada di repository, dibatasi rate limit, dan penggunaannya dicatat. | M01 |
| BR-088 | TK Learning Mode | Endpoint kiosk tidak dapat mengubah data siswa; kiosk hanya menulis giliran dan jawaban permainan. | M01/M08 |
| BR-089 | TK Learning Mode | Hanya satu sesi TK berstatus RUNNING/PAUSED per kelas pada satu waktu; sesi CREATED (rencana) boleh lebih dari satu; sesi baru mengakhiri atau melanjutkan sesi aktif sesuai pilihan. | M08 |
| BR-090 | TK Learning Mode | Audit log mencatat pembuatan/pencabutan/rotasi token kiosk, perubahan daftar siswa TK, perubahan pengaturan TK, dan tindakan pendamping (LEWATI, batal, akhiri sesi). | Common |
| BR-091 | TK Learning Mode | Mode pendamping (LEWATI, batalkan, ulang/akhiri sesi) dilindungi PIN pendamping yang dikelola guru; PIN disimpan sebagai hash. | M01/M08 |

## 10.2 Aturan baru Revisi 03 (BR-NEW)

Semua aturan di bawah **bersifat final** (keputusan tim/dosen) kecuali yang merujuk OD.

| Kode | Kategori | Aturan | Modul |
|---|---|---|---|
| BR-NEW-01 | Parent Portal | Wali murid wajib mempunyai akun mandiri (`users` role PARENT); tidak memakai akun siswa atau akun guru. | M12/M01 |
| BR-NEW-02 | Parent Portal | Wali murid hanya mengakses anak yang sudah terhubung dan terverifikasi (`parent_student_links.status = VERIFIED`). | M12/M03 |
| BR-NEW-03 | Parent Portal | Satu wali murid dapat memiliki beberapa anak. | M03 |
| BR-NEW-04 | Parent Portal | Satu anak dapat terhubung dengan beberapa wali murid (mis. ayah dan ibu). | M03 |
| BR-NEW-05 | Parent Portal | Kode penghubung memiliki masa berlaku dan dapat dicabut oleh penerbit/Admin/Root. | M03 |
| BR-NEW-06 | Student Quick Access | Student Quick Access mengikuti konfigurasi sekolah (`school_settings`): metode yang aktif, masa sesi, batas percobaan, dalam batas yang ditetapkan Root. | M01/M02 |
| BR-NEW-07 | Student Quick Access | Student Quick Access hanya memberikan hak akses siswa (`scope=student`); tidak dapat mengakses dashboard administratif atau data siswa lain. | M01 |
| BR-NEW-08 | TK Learning Mode | Setiap sesi TK harus mempunyai mode permainan (INDIVIDUAL, COOPERATIVE, atau TEAM_BATTLE) yang ditetapkan sebelum sesi berjalan. | M08 |
| BR-NEW-09 | TK Learning Mode | Cooperative mencatat hasil kelompok dan partisipasi individu. | M08/M10 |
| BR-NEW-10 | TK Learning Mode | Team Battle mencatat skor tim dan partisipasi anggota. | M08/M10 |
| BR-NEW-11 | TK Learning Mode | Individual TK tidak menggunakan leaderboard kompetitif. | M08/M11 |
| BR-NEW-12 | Hasil | Hasil permainan dikaitkan dengan profil siswa (`student_id`) agar guru dan wali murid dapat melihat perkembangan yang relevan. | M08/M10 |
| BR-NEW-13 | Role | Guru hanya mengakses kelas yang ditugaskan (`teacher_assignments`). | M03 |
| BR-NEW-14 | Parent Portal | Dashboard wali murid hanya menampilkan data yang diizinkan: sesuai jenjang, anak terhubung, dan catatan guru berstatus dibagikan. | M12/M10 |
| BR-NEW-15 | Akademik | Mata pelajaran dapat ditambahkan tanpa mengubah struktur utama (data di `subjects`, bukan konstanta kode). | M03 |
| BR-NEW-16 | Lisensi | Modul sekolah dapat diaktifkan atau dinonaktifkan hanya oleh Root (`school_module_access`). | M13 |
| BR-NEW-17 | Lisensi | Penonaktifan modul tidak menghapus data historis. | M13 |
| BR-NEW-18 | Lisensi | Lisensi sekolah tidak memberikan akses lintas tenant. | M13/Common |
| BR-NEW-19 | Parent Portal | Kode penghubung berupa string acak minimal 8 karakter (alfabet tanpa karakter ambigu), disimpan sebagai hash, tampil sekali kepada penerbit, dan dibatasi rate limit. | M03 |
| BR-NEW-20 | Parent Portal | Validasi kode tidak langsung menampilkan informasi pribadi anak: pratinjau hanya inisial dan jenjang; data lengkap muncul setelah relasi VERIFIED. | M12 |
| BR-NEW-21 | Parent Portal | Relasi memiliki status PENDING/VERIFIED/REVOKED; perubahan status dicatat (status + `audit_logs`) sebagai riwayat penghubungan. | M03/M13 |
| BR-NEW-22 | Parent Portal | Wali murid tidak terikat satu `school_id` (`users.school_id` NULL); akses ditentukan relasi terverifikasi, dan modul PARENT_PORTAL sekolah anak harus aktif. | M12/M13 |
| BR-NEW-23 | Parent Portal | Wali murid bersifat hanya-baca: tidak dapat mengubah nilai, materi, data akademik, atau hasil evaluasi. | M12 |
| BR-NEW-24 | Parent Portal | Kontak (email/HP) wali murid harus terverifikasi sebelum memasukkan kode penghubung. | M01/M12 |
| BR-NEW-25 | Student Quick Access | Quick Access menghasilkan sesi terautentikasi di backend (`student_sessions`) dengan masa berlaku; tanpa email/password bukan berarti tanpa autentikasi. | M01 |
| BR-NEW-26 | Student Quick Access | Nama siswa tidak boleh menjadi identitas tanpa konteks kelas dan konfirmasi; nomor absen selalu dikombinasikan dengan konteks kelas; kode unik acak dan sulit ditebak. | M01 |
| BR-NEW-27 | Student Quick Access | Percobaan akses berulang dibatasi (rate limit + lockout sementara); respons tidak membedakan “tidak ada” dan “salah”, dan tidak pernah mengembalikan daftar nama siswa. | M01 |
| BR-NEW-28 | Student Quick Access | Kode unik siswa dan kode kelas dapat dirotasi/dicabut; kode disimpan sebagai hash. | M01/M03 |
| BR-NEW-29 | TK Learning Mode | Cooperative: satu kelompok tanpa kompetisi antar tim; tujuan bersama; tanpa pengurangan skor atau eliminasi. | M08 |
| BR-NEW-30 | TK Learning Mode | Team Battle TK: dua atau lebih tim, pembagian otomatis atau manual sebelum sesi berjalan; kompetisi sederhana tanpa eliminasi, tanpa tekanan waktu berlebihan, dan tanpa label kalah. | M08 |
| BR-NEW-31 | TK Learning Mode | Pada Cooperative dan Team Battle, partisipasi setiap anak (jumlah giliran, jawaban, benar) tercatat di profilnya; tidak ada anak yang dilewatkan tanpa alasan tercatat. | M08/M10 |
| BR-NEW-32 | TK Learning Mode | Mode permainan sesi TK tidak dapat diubah setelah sesi RUNNING; perubahan tim hanya sebelum RUNNING. | M08 |
| BR-NEW-33 | Lisensi | Modul inti (M01, M02, M03, M04, M05, M13) tidak dapat dinonaktifkan per sekolah. | M13 |
| BR-NEW-34 | Lisensi | Modul nonaktif: endpoint membuat/menjalankan fitur menolak dengan `MODULE_DISABLED`; data historis tetap tersimpan dan, secara default (REKOMENDASI, OD-29), tetap dapat dibaca baca-saja. | M13/Common |
| BR-NEW-35 | Lisensi | Lisensi EXPIRED/SUSPENDED membatasi fitur sesuai kebijakan (OD-29) tetapi tidak menghapus data; Root tetap dapat mengelola. | M13 |
| BR-NEW-36 | Komersial | Sistem tidak memiliki pembayaran online, payment gateway, invoice, transaksi, atau penagihan otomatis; `school_subscriptions` hanya menyimpan paket, status, dan masa berlaku. | M13 |
| BR-NEW-37 | Akademik | Mapel bawaan (Matematika, Bahasa Inggris, IPAS) adalah data seed (`school_id` NULL) yang dapat dinonaktifkan/disalin; mapel baru oleh Root atau pihak berwenang. | M03 |
| BR-NEW-38 | Student Quick Access | Kode kelas pada `classes.class_code` dapat dirotasi oleh Admin Sekolah atau guru kelas; rotasi tidak mengakhiri sesi yang sudah berjalan kecuali dicabut. | M03/M01 |
| BR-NEW-39 | Keamanan | Data pribadi anak tidak ditampilkan publik: halaman Student Access, registrasi wali, dan kiosk tidak membocorkan data anak lain. | Semua |
| BR-NEW-40 | Keamanan | Token kiosk bukan akun administrator atau akun guru; tidak dapat mengubah data siswa dan tidak dapat memanggil endpoint di luar `/kiosk/*`. | M01/M11 |

## 10.3 Pemeriksaan konflik antar aturan

| Potensi konflik | Penyelesaian |
|---|---|
| BR-038 (guru host) vs sesi TK tanpa guru login | Dua kanal: STANDARD (guru host) dan TK_KIOSK (kiosk menjalankan; guru merencanakan di dashboard) |
| BR-071 (siswa SD/SMP `user_id`) vs “tanpa email/password” | Baris `users` ada tetapi `password_hash` NULL, `auth_method=QUICK_ACCESS`; login hanya Quick Access |
| BR-010 (users.school_id NULL untuk Root) vs wali murid | Wali murid juga NULL, dibedakan `scope=parent` dan relasi; bukan lintas tenant (BR-NEW-18, 22) |
| BR-NEW-11 (tanpa leaderboard TK) vs BR-NEW-10 (skor tim) | Skor tim sederhana boleh; tanpa peringkat antar anak dan tanpa label kalah (BR-083) |
| BR-NEW-17 (data historis tetap) vs BR-026 (sekolah non-ACTIVE ditolak) | Status sekolah menghentikan akses pengguna; data tetap; Root dapat mengelola |
| BR-NEW-34 (modul nonaktif) vs hasil di dashboard wali | Hasil historis tetap baca-saja secara default (OD-29) |

# 11. Arsitektur Sistem

## 11.1 Lapisan dan tanggung jawab

| Lapisan | Teknologi | Tanggung jawab | Tidak dilakukan |
|---|---|---|---|
| Klien | Browser HP, laptop, perangkat siswa, IFP | Menampilkan UI, mengirim aksi | Menghitung skor, menentukan hak akses/lisensi |
| Frontend | React 19 + Vite + TypeScript, React Router, Zustand, **Tailwind CSS** | Rute per konteks, state UI, REST + Socket.IO | Menyimpan secret; akses DB/storage dengan kunci |
| API | NestJS controller + guard + pipe | Validasi, autentikasi, otorisasi, scope, modul/lisensi | Logika bisnis berat di controller |
| Domain | NestJS service per modul (13 modul) | Aturan bisnis, skor, penilaian, siklus sesi | Menulis tabel modul lain |
| Data | TypeORM + MySQL | Persistensi, migrasi, transaksi | Dipakai langsung dari frontend |
| Media | Object storage + CDN | File multimedia | Data relasional |

Arsitektur tingkat tinggi: lihat flowchart 1 (bagian 5.1). Real-time (Socket.IO) hanya untuk Live Session SD/SMP; **TK Learning Mode memakai REST** sehingga tidak bergantung pada WebSocket hosting (OD-07).

## 11.2 Lima jenis scope

| `scope` | Dibuat oleh | Isi token/sesi | Filter data |
|---|---|---|---|
| `platform` | Login Root | `sub`, `role=ROOT` | Tanpa filter sekolah pada `/admin/*`; target eksplisit |
| `tenant` | Login Admin/Guru | `sub`, `role`, `schoolId` | `school_id = :schoolId`; guru + `teacher_assignments` |
| `student` | Student Quick Access | `sub` (user siswa), `studentId`, `schoolId`, `classId`, `sessionId` | Hanya data `studentId`; sesi dicek di `student_sessions` |
| `parent` | Login Wali Murid | `sub`, `role=PARENT` | `student_id ∈ {links VERIFIED}` + modul PARENT_PORTAL aktif |
| `kiosk` | Tukar token kelas | `kioskTokenId`, `schoolId`, `classId` | Hanya `/kiosk/*`, satu kelas |

## 11.3 Penegakan multi-tenant dan pembeda Root

```mermaid
flowchart TD
  REQ(["Request masuk"]) --> J["JwtAuthGuard: verifikasi token / sesi"]
  J --> SC{"scope token"}
  SC -->|"platform"| P["TenantScope platform<br/>hanya /admin/*, role ROOT"]
  SC -->|"tenant"| T["TenantScope tenant(schoolId)<br/>guru: kelas ditugaskan"]
  SC -->|"student"| S["StudentScope<br/>cek student_sessions aktif"]
  SC -->|"parent"| PA["ParentScope<br/>links VERIFIED"]
  SC -->|"kiosk"| K["KioskScope<br/>cek token ACTIVE, hanya /kiosk/*"]
  P --> R["RolesGuard: deny by default"]
  T --> R
  S --> R
  PA --> R
  K --> R
  R --> M["ModuleGuard + LicenseGuard<br/>modul sekolah aktif? lisensi berlaku?"]
  M -->|"tidak"| X(["403 MODULE_DISABLED / LICENSE_INACTIVE"])
  M -->|"ya"| SV["Service menerima scope<br/>query terfilter"]
  SV --> A["AuditInterceptor untuk aksi sensitif"]
  A --> OUT(["Respons"])
```

| Aspek | Root | Admin/Guru | Siswa (Quick Access) | Wali Murid | Kiosk |
|---|---|---|---|---|---|
| `users.school_id` | NULL | terisi | terisi | NULL | (tidak ada user) |
| Akses data sekolah lain | Ya (`/admin/*`, diaudit) | 404 | 404 | Hanya anak terhubung | 403 |
| Endpoint administratif | Ya | 403 | 403 | 403 | 403 |
| Tulis data | Ya (konfirmasi aksi destruktif) | Sesuai role | Hanya jawaban/hasil sendiri | **Tidak ada** (kecuali profil/relasi sendiri) | Hanya giliran dan jawaban TK |

```ts
// pola (bukan kode final)
type Scope =
  | { kind: 'platform' }
  | { kind: 'tenant'; schoolId: number; teacherClassIds?: number[] }
  | { kind: 'student'; schoolId: number; studentId: number; classId: number }
  | { kind: 'parent'; parentId: number; studentIds: number[] } // dari link VERIFIED
  | { kind: 'kiosk'; schoolId: number; classId: number; tokenId: number };

scoped(qb, scope, alias) {
  switch (scope.kind) {
    case 'tenant':  return qb.andWhere(`${alias}.school_id = :s`, { s: scope.schoolId });
    case 'student': return qb.andWhere(`${alias}.student_id = :id`, { id: scope.studentId });
    case 'parent':  return qb.andWhere(`${alias}.student_id IN (:...ids)`, { ids: scope.studentIds });
    case 'kiosk':   return qb.andWhere(`${alias}.class_id = :c`, { c: scope.classId });
    case 'platform': return qb; // hanya dapat dibuat untuk ROOT di /admin/*
  }
}
```

> Hak penuh Root bukan “melewati semua pemeriksaan”: token, role, validasi, rate limit, konfirmasi destruktif, dan audit tetap berlaku. Yang berbeda hanya cakupan data. Scope bertipe eksplisit menjaga bug filter pada pengguna biasa agar tidak membuka akses lintas sekolah.

## 11.4 Penegakan modul dan lisensi

- `@RequireModule('GAME_CENTER')` pada controller memanggil `ModuleAccessService` (M13): modul harus aktif di `school_module_access` untuk sekolah dari scope **dan** lisensi sekolah berstatus aktif/trial dan belum kedaluwarsa.
- Untuk wali murid, modul dicek pada sekolah **anak yang diakses**.
- Hasil pengecekan di-cache singkat dan dibatalkan oleh event `school.module_changed`.
- Penolakan tidak menghapus apa pun; hanya menutup akses fitur (BR-NEW-17, 34).

## 11.5 Batas modul dan komunikasi

Dependensi, event, dan kepemilikan tabel: bagian 8.3–8.4. Ringkasan aturan: modul hanya menulis tabelnya sendiri; komunikasi lewat service yang diekspor atau event internal; tanpa dependensi melingkar; fasad `/admin/*` (M13) dan `/kiosk/*` (M11) bersifat tipis dan memanggil service modul.

# 12. Rancangan Database dan ERD

## 12.1 Prinsip

- **Shared database, shared schema**; tabel milik sekolah memiliki `school_id` NOT NULL, kecuali data bawaan (NULL) dan akun Root/Wali Murid (`users.school_id` NULL).
- Semua tabel utama: `created_at`, `updated_at`; soft delete (`deleted_at`, `deleted_by`) pada tabel yang perlu pemulihan.
- PK `BIGINT UNSIGNED AUTO_INCREMENT`; FK `ON DELETE RESTRICT` untuk data historis.
- Index komposit diawali `school_id` pada tabel besar. Kode (kode penghubung, kode siswa, token kiosk, PIN) hanya disimpan sebagai **hash**.
- **Satu tabel satu pemilik modul** (bagian 8.3). Daftar tabel lama dipertahankan; tabel baru hanya jika fungsinya belum tertangani.
- Relasi siswa–kelas hanya lewat `class_members`; relasi wali–anak hanya lewat `parent_student_links`.

## 12.2 Perubahan dari Revisi 02

| Perubahan | Alasan |
|---|---|
| **+ `roles`** (seed 5 role) dan `users.role_id` | 5 role; hubungan users–roles eksplisit |
| `users.password_hash` nullable; **+ `auth_method`** (PASSWORD / QUICK_ACCESS); `email` nullable, **+ `phone`** | Siswa SD/SMP tanpa password; wali murid email atau HP |
| `students.user_id` nullable (TK = NULL; SD/SMP = user QUICK_ACCESS) | TK tanpa akun; SD/SMP via Quick Access |
| **+ `student_access_codes`, `student_sessions`, `student_access_attempts`** | Quick Access: kode unik, sesi terautentikasi, pembatasan percobaan |
| `classes` + `class_code`; `class_members` + `roll_number` | Nomor absen dan kode kelas sebagai konteks identifikasi |
| **+ `parents`, `parent_linking_codes`, `parent_student_links`, `parent_notifications`, `contact_verifications`** | Parent Portal |
| `subjects.level_id` → **`subject_levels`**; `categories.subject_id` | Mapel dinamis lintas jenjang |
| **+ `activity_templates`, `interactive_activities`**; `content_blocks.activity_id` | Kepemilikan aktivitas jelas (M06) |
| `game_sessions`: `mode` → **`channel`** + **`game_mode`** (+ COOPERATIVE); `host_id` nullable; `planned_by`, `config` | Tiga mode TK + SD/SMP dalam satu model |
| `game_turns` + `team_id`, `assigned_question_ids` | Giliran pada Cooperative/Team Battle |
| `game_team_scores` dipakai juga untuk hasil kelompok Cooperative (satu tim) | Tanpa tabel baru |
| `learning_results` + `result_kind` (PERFORMANCE/PARTICIPATION), `team_id`; scope GROUP | Hasil kelompok dan partisipasi individu |
| `student_observations` + `visibility` (TEACHER_ONLY/SHARED_WITH_PARENT) → dimiliki M10 | Catatan guru dibagikan ke wali |
| **+ `assignments`** (M09) | Menutup celah tugas kuis/game |
| **+ `school_settings`** (M02) | Konfigurasi sekolah (Quick Access, kebijakan kode wali) |
| **+ `school_modules`, `school_module_access`, `subscription_plans`, `plan_modules`, `school_subscriptions`** (M13) | Lisensi dan aktivasi modul tanpa pembayaran |
| Riwayat penghubungan wali: **tanpa tabel baru** — status relasi/kode + `audit_logs` | Hindari duplikasi fungsi |

## 12.3 ERD (Mermaid)

ERD dibagi per domain agar terbaca; entitas ber-tanda `_ref` hanya referensi relasi.

### ERD 1 — Identity, role, tenant, Quick Access, kiosk

```mermaid
erDiagram
  roles ||--o{ users : "role_id"
  schools ||--o{ users : "school_id (NULL utk Root/Wali)"
  schools ||--o{ school_settings : "memiliki"
  users ||--o{ refresh_tokens : "memiliki"
  users ||--o{ contact_verifications : "verifikasi kontak"
  users ||--o{ student_sessions : "sesi Quick Access"
  students ||--o{ student_access_codes : "kode unik"
  students ||--o{ student_sessions : "identitas sesi"
  schools ||--o{ student_access_attempts : "percobaan akses"
  classes ||--o{ kiosk_access_tokens : "token kiosk"
  schools ||--o{ kiosk_access_tokens : "tenant"
  roles {
    bigint id PK
    string code "ROOT SCHOOL_ADMIN TEACHER STUDENT PARENT"
    string name
  }
  users {
    bigint id PK
    bigint school_id FK "nullable"
    bigint role_id FK
    string username "nullable"
    string email "nullable"
    string phone "nullable"
    string password_hash "NULL utk siswa"
    string auth_method "PASSWORD QUICK_ACCESS"
    string status
    datetime deleted_at
  }
  schools {
    bigint id PK
    string name
    string slug "kode sekolah"
    string status "PENDING ACTIVE REJECTED SUSPENDED"
  }
  school_settings {
    bigint id PK
    bigint school_id FK
    string key "UQ dengan school_id"
    json value
    bigint updated_by FK
  }
  student_access_codes {
    bigint id PK
    bigint school_id FK
    bigint student_id FK
    string code_hash "UQ"
    string status "ACTIVE ROTATED REVOKED"
    datetime expires_at
  }
  student_sessions {
    bigint id PK
    bigint school_id FK
    bigint student_id FK
    bigint user_id FK
    string method "NAME ROLL_NUMBER UNIQUE_CODE"
    string token_hash
    datetime expires_at
    datetime revoked_at
  }
  student_access_attempts {
    bigint id PK
    bigint school_id FK
    string ip_hash
    string identifier_hash
    boolean success
    datetime created_at
  }
  kiosk_access_tokens {
    bigint id PK
    bigint school_id FK
    bigint class_id FK
    string token_hash "UQ"
    string status "ACTIVE REVOKED EXPIRED"
    datetime expires_at
    bigint created_by FK
  }
  contact_verifications {
    bigint id PK
    bigint user_id FK
    string channel "EMAIL PHONE"
    string code_hash
    datetime expires_at
    datetime verified_at
  }
  refresh_tokens {
    bigint id PK
    bigint user_id FK
    string token_hash
    datetime expires_at
    datetime revoked_at
  }
```

### ERD 2 — Academic, wali murid, mata pelajaran

```mermaid
erDiagram
  schools ||--o{ classes : "tenant"
  levels ||--o{ classes : "jenjang"
  classes ||--o{ class_members : "anggota"
  students ||--o{ class_members : "keanggotaan"
  users ||--o| teachers : "profil guru"
  users |o--o| students : "user_id (NULL = TK)"
  teachers ||--o{ teacher_assignments : "mengampu"
  classes ||--o{ teacher_assignments : "kelas"
  subjects ||--o{ teacher_assignments : "mapel"
  subjects ||--o{ subject_levels : "berlaku di"
  levels ||--o{ subject_levels : "jenjang"
  users ||--o| parents : "profil wali"
  parents ||--o{ parent_student_links : "terhubung"
  students ||--o{ parent_student_links : "terhubung"
  students ||--o{ parent_linking_codes : "kode"
  parent_linking_codes ||--o{ parent_student_links : "dipakai via"
  parents ||--o{ parent_notifications : "menerima"
  classes {
    bigint id PK
    bigint school_id FK
    bigint level_id FK
    string name
    string class_code "kode kelas Quick Access"
    string academic_year
  }
  class_members {
    bigint id PK
    bigint class_id FK
    bigint student_id FK
    int roll_number "nomor absen"
    int sort_order
    datetime left_at
  }
  students {
    bigint id PK
    bigint school_id FK
    bigint user_id FK "nullable"
    string student_name
    string call_name
    string student_code "nullable"
    boolean is_active
  }
  teachers {
    bigint id PK
    bigint user_id FK
    bigint school_id FK
  }
  teacher_assignments {
    bigint id PK
    bigint teacher_id FK
    bigint class_id FK
    bigint subject_id FK
  }
  subjects {
    bigint id PK
    bigint school_id FK "NULL = bawaan"
    string code
    string name
    boolean is_active
  }
  subject_levels {
    bigint subject_id FK
    bigint level_id FK
  }
  levels {
    bigint id PK
    string code "TK SD SMP"
  }
  parents {
    bigint id PK
    bigint user_id FK "UQ"
    string full_name
    string status
  }
  parent_linking_codes {
    bigint id PK
    bigint school_id FK
    bigint student_id FK
    string code_hash "UQ"
    string status "ACTIVE USED REVOKED EXPIRED"
    int max_uses
    int used_count
    datetime expires_at
    bigint created_by FK
  }
  parent_student_links {
    bigint id PK
    bigint school_id FK
    bigint parent_id FK
    bigint student_id FK
    string relation "AYAH IBU WALI LAINNYA"
    string status "PENDING VERIFIED REVOKED"
    bigint linked_via_code_id FK
    datetime verified_at
    datetime revoked_at
  }
  parent_notifications {
    bigint id PK
    bigint parent_id FK
    bigint student_id FK
    string type
    datetime read_at
  }
```

### ERD 3 — Konten, mata pelajaran, media, aktivitas

```mermaid
erDiagram
  subjects ||--o{ categories : "topik"
  categories ||--o{ categories : "parent_id"
  categories ||--o{ learning_materials : "kategori"
  subjects ||--o{ learning_materials : "mapel"
  learning_materials ||--o{ content_blocks : "blok"
  media_assets ||--o{ content_blocks : "media"
  activity_templates ||--o{ interactive_activities : "template"
  interactive_activities ||--o{ content_blocks : "activity_id"
  schools ||--o{ media_assets : "tenant"
  categories {
    bigint id PK
    bigint school_id FK "NULL = bawaan"
    bigint subject_id FK
    bigint level_id FK
    bigint parent_id FK
    string name
  }
  learning_materials {
    bigint id PK
    bigint school_id FK "NULL = bawaan"
    bigint subject_id FK
    bigint category_id FK
    bigint created_by FK
    string status "DRAFT PUBLISHED ARCHIVED"
  }
  content_blocks {
    bigint id PK
    bigint material_id FK
    string type "TEXT IMAGE AUDIO VIDEO ACTIVITY"
    int order_no
    json payload
    bigint media_id FK
    bigint activity_id FK
  }
  media_assets {
    bigint id PK
    bigint school_id FK
    string storage_key "UQ"
    string mime_type
    string visibility "PUBLIC PRIVATE"
  }
  activity_templates {
    bigint id PK
    string code
    json config_schema
  }
  interactive_activities {
    bigint id PK
    bigint school_id FK
    bigint template_id FK
    json config
    string status
  }
```

### ERD 4 — Game Center, sesi, peserta, tim, giliran, hasil (SD/SMP dan TK)

```mermaid
erDiagram
  game_templates ||--o{ games : "template"
  games ||--o{ game_questions : "soal"
  games ||--o{ game_sessions : "dimainkan"
  classes ||--o{ game_sessions : "kelas"
  kiosk_access_tokens |o--o{ game_sessions : "dijalankan via"
  game_sessions ||--o{ game_participants : "peserta"
  students ||--o{ game_participants : "profil"
  game_sessions ||--o{ game_teams : "tim / kelompok"
  game_teams ||--o{ game_team_members : "anggota"
  game_participants ||--o{ game_team_members : "anggota"
  game_sessions ||--o{ game_turns : "giliran"
  game_participants ||--o{ game_turns : "giliran"
  game_teams |o--o{ game_turns : "tim"
  game_turns ||--o{ game_answers : "jawaban"
  game_participants ||--o{ game_answers : "menjawab"
  game_questions ||--o{ game_answers : "soal"
  game_participants ||--o{ game_scores : "skor/partisipasi"
  game_teams ||--o{ game_team_scores : "skor tim/kelompok"
  game_sessions ||--|| game_results : "ringkasan"
  classes ||--o{ tk_class_games : "game aktif"
  games ||--o{ tk_class_games : "tersedia"
  classes ||--|| tk_class_settings : "pengaturan"
  game_sessions {
    bigint id PK
    bigint school_id FK
    bigint game_id FK
    bigint host_id FK "NULL utk TK_KIOSK"
    bigint class_id FK
    bigint kiosk_token_id FK
    string channel "STANDARD TK_KIOSK"
    string game_mode "INDIVIDUAL LIVE_MULTIPLAYER TEAM_BATTLE COOPERATIVE"
    string status "CREATED LOBBY RUNNING PAUSED FINISHED CANCELLED"
    string pin
    json config
  }
  game_participants {
    bigint id PK
    bigint session_id FK
    bigint student_id FK
    string display_name
    string status
  }
  game_teams {
    bigint id PK
    bigint session_id FK
    string name
    string color
  }
  game_team_members {
    bigint id PK
    bigint team_id FK
    bigint participant_id FK
  }
  game_turns {
    bigint id PK
    bigint school_id FK
    bigint session_id FK
    bigint participant_id FK
    bigint student_id FK
    bigint team_id FK "nullable"
    int turn_no
    int attempt_no
    string status "WAITING CALLED READY PLAYING COMPLETED SKIPPED CANCELLED"
    json assigned_question_ids
    datetime started_at
    datetime finished_at
  }
  game_answers {
    bigint id PK
    bigint session_id FK
    bigint participant_id FK
    bigint question_id FK
    bigint turn_id FK "TK"
    int attempt_no
    boolean is_correct
  }
  game_scores {
    bigint id PK
    bigint session_id FK
    bigint participant_id FK
    bigint turn_id FK "TK"
    int attempt_no
    int score
    int correct_count
    int total_questions
    int stars
    int duration_ms
  }
  game_team_scores {
    bigint id PK
    bigint session_id FK
    bigint team_id FK
    int score
    int stars
  }
  game_results {
    bigint id PK
    bigint session_id FK "UQ"
    json summary
  }
  games {
    bigint id PK
    bigint school_id FK "NULL = bawaan"
    bigint template_id FK
    bigint subject_id FK
    bigint level_id FK
    bigint category_id FK
    string status
  }
  game_questions {
    bigint id PK
    bigint game_id FK
    json payload
    json answer_key
    int points
  }
  game_templates {
    bigint id PK
    string code
    json supported_modes "per channel"
  }
  tk_class_games {
    bigint id PK
    bigint class_id FK
    bigint game_id FK
    boolean is_enabled
    int question_count
    string difficulty
  }
  tk_class_settings {
    bigint id PK
    bigint class_id FK "UQ"
    string queue_method "ORDERED RANDOM CONTINUE"
    boolean tts_enabled
    boolean allow_replay
    string companion_pin_hash
  }
```

### ERD 5 — Asesmen, hasil, laporan

```mermaid
erDiagram
  quizzes ||--o{ quiz_questions : "soal"
  quizzes ||--o{ quiz_attempts : "percobaan"
  students ||--o{ quiz_attempts : "mengerjakan"
  quiz_attempts ||--o{ quiz_answers : "jawaban"
  quiz_questions ||--o{ quiz_answers : "soal"
  classes ||--o{ assignments : "ditugaskan ke"
  subjects ||--o{ quizzes : "mapel"
  students ||--o{ learning_results : "hasil per anak"
  classes ||--o{ learning_results : "kelas"
  categories ||--o{ learning_results : "kompetensi"
  students ||--o{ student_observations : "diamati"
  users ||--o{ student_observations : "guru penulis"
  quizzes {
    bigint id PK
    bigint school_id FK
    bigint class_id FK
    bigint subject_id FK
    int time_limit
    int max_attempts
  }
  assignments {
    bigint id PK
    bigint school_id FK
    bigint class_id FK
    string assignable_type "QUIZ GAME MATERIAL"
    bigint assignable_id
    datetime due_at
    bigint created_by FK
  }
  quiz_attempts {
    bigint id PK
    bigint quiz_id FK
    bigint student_id FK
    int score
  }
  quiz_answers {
    bigint id PK
    bigint attempt_id FK
    bigint question_id FK
    boolean is_correct
  }
  learning_results {
    bigint id PK
    bigint school_id FK
    bigint class_id FK
    bigint student_id FK "NULL utk hasil kelas/kelompok"
    bigint category_id FK
    string source_type "QUIZ GAME ACTIVITY"
    bigint source_id
    string scope "INDIVIDUAL GROUP CLASS"
    string result_kind "PERFORMANCE PARTICIPATION"
    int score
    datetime recorded_at
  }
  student_observations {
    bigint id PK
    bigint school_id FK
    bigint student_id FK
    bigint teacher_id FK
    bigint category_id FK
    string level "MANDIRI DIBANTU PERLU_LATIHAN"
    string visibility "TEACHER_ONLY SHARED_WITH_PARENT"
    text note
  }
```

### ERD 6 — Lisensi, paket, modul sekolah, audit

```mermaid
erDiagram
  schools ||--o{ school_subscriptions : "lisensi"
  subscription_plans ||--o{ school_subscriptions : "paket"
  subscription_plans ||--o{ plan_modules : "memuat"
  school_modules ||--o{ plan_modules : "modul bawaan paket"
  schools ||--o{ school_module_access : "status modul"
  school_modules ||--o{ school_module_access : "modul"
  users ||--o{ audit_logs : "aktor"
  users ||--o{ system_settings : "diubah oleh"
  school_modules {
    bigint id PK
    string code "GAME_CENTER TK_MODE PARENT_PORTAL ..."
    string name
    boolean is_core "tidak dapat dinonaktifkan"
  }
  subscription_plans {
    bigint id PK
    string code
    string name
    json limits "batas penggunaan (lanjutan)"
    boolean is_active
  }
  plan_modules {
    bigint plan_id FK
    bigint module_id FK
  }
  school_subscriptions {
    bigint id PK
    bigint school_id FK
    bigint plan_id FK
    string status "TRIAL ACTIVE SUSPENDED EXPIRED CANCELLED"
    date starts_at
    date ends_at
    string notes "tanpa data pembayaran"
  }
  school_module_access {
    bigint id PK
    bigint school_id FK
    bigint module_id FK
    boolean is_enabled
    bigint changed_by FK
    datetime changed_at
  }
  audit_logs {
    bigint id PK
    bigint actor_id FK
    string actor_role
    bigint target_school_id "NULL = platform"
    string action
    json before_after
    boolean is_root_action
    datetime created_at
  }
  system_settings {
    bigint id PK
    string key "UQ"
    json value
    string scope "GLOBAL MEDIA_CDN INTEGRATION"
    bigint updated_by FK
  }
```

## 12.4 Kamus tabel (ringkas)

Setiap tabel memiliki `id`, `created_at`, `updated_at`; **(sd)** = juga `deleted_at`. Pemilik modul pada kolom kiri.

| Modul | Tabel | Kolom utama | Key / relasi | Fungsi |
|---|---|---|---|---|
| M01 | `roles` | code, name | UQ code | 5 role (seed) |
| M01 | `users` (sd) | school_id (null), role_id, username, email, phone, password_hash (null), auth_method, full_name, status, last_login_at | FK role_id, school_id; UQ (school_id, username); UQ email; UQ phone | Akun semua role (siswa SD/SMP: QUICK_ACCESS) |
| M01 | `refresh_tokens` | user_id, token_hash, expires_at, revoked_at | FK user_id | Rotasi/pencabutan |
| M01 | `contact_verifications` | user_id, channel, code_hash, expires_at, attempts, verified_at | FK user_id | Verifikasi email/HP |
| M01 | `student_access_codes` | school_id, student_id, code_hash, status, expires_at | FK student_id; UQ code_hash | Kode unik siswa |
| M01 | `student_sessions` | school_id, student_id, user_id, method, token_hash, ip_hash, expires_at, revoked_at | FK student_id | Sesi Quick Access terautentikasi |
| M01 | `student_access_attempts` | school_id, ip_hash, identifier_hash, success | index (school_id, ip_hash, created_at) | Rate limit/lockout persisten |
| M01 | `kiosk_access_tokens` | school_id, class_id, token_hash, label, status, expires_at, last_used_at, created_by, revoked_by, rotated_from_id | FK class_id; UQ token_hash | Token kiosk TK |
| M02 | `schools` (sd) | name, slug, npsn, address, contact, levels_served, status | UQ slug | Profil tenant |
| M02 | `school_settings` | school_id, key, value(JSON), updated_by | UQ (school_id, key) | Konfigurasi sekolah (Quick Access, kebijakan kode wali) |
| M03 | `levels` | code | UQ code | TK/SD/SMP |
| M03 | `classes` (sd) | school_id, level_id, name, academic_year, class_code | UQ (school_id, name, year); UQ (school_id, class_code) | Kelas |
| M03 | `class_members` | class_id, student_id, roll_number, sort_order, joined_at, left_at | UQ (class_id, student_id); UQ (class_id, roll_number) aktif | Keanggotaan, nomor absen |
| M03 | `subjects` (sd) | school_id (null), code, name, is_active | UQ (school_id, code) | Mapel dinamis |
| M03 | `subject_levels` | subject_id, level_id | PK gabungan | Mapel ↔ jenjang |
| M03 | `teachers` | user_id, school_id, nip | UQ user_id | Profil guru |
| M03 | `students` (sd) | school_id, user_id (null), student_name, call_name, student_code (null), is_active | UQ user_id; UQ (school_id, student_code) | Profil siswa semua jenjang |
| M03 | `teacher_assignments` | teacher_id, class_id, subject_id | UQ gabungan | Guru–kelas–mapel |
| M03 | `parent_linking_codes` | school_id, student_id, code_hash, relation_hint, status, max_uses, used_count, expires_at, created_by, revoked_by | UQ code_hash | Kode penghubung |
| M03 | `parent_student_links` | school_id, parent_id, student_id, relation, status, linked_via_code_id, verified_at, revoked_at, revoked_by | UQ (parent_id, student_id) | Relasi wali–anak many-to-many |
| M04 | `categories` (sd) | school_id (null), subject_id, level_id, parent_id, name | FK parent_id (self) | Topik/kompetensi |
| M04 | `learning_materials` (sd) | school_id (null), subject_id, category_id, created_by, title, status | | Materi |
| M04 | `content_blocks` | material_id, type, order_no, payload, media_id, activity_id | FK material_id | Isi materi |
| M05 | `media_assets` (sd) | school_id, uploaded_by, storage_key, mime_type, size_bytes, visibility, status | UQ storage_key | Metadata media |
| M06 | `activity_templates` | code, name, config_schema | UQ code | Template aktivitas (seed) |
| M06 | `interactive_activities` (sd) | school_id, template_id, title, config, status | FK template_id | Aktivitas |
| M07 | `game_templates` | code, name, supported_modes (per channel), config_schema | UQ code | Katalog template |
| M07 | `games` (sd) | school_id (null), template_id, subject_id, level_id, category_id, created_by, title, status | | Game |
| M07 | `game_questions` | game_id, type, payload, answer_key, points, time_limit_s, order_no, media_id | FK game_id | Item game |
| M07 | `tk_class_games` | school_id, class_id, game_id, is_enabled, question_count, difficulty, sort_order | UQ (class_id, game_id) | Game tersedia per kelas TK |
| M08 | `game_sessions` | school_id, game_id, host_id (null), planned_by, class_id, kiosk_token_id, channel, game_mode, status, pin, config, started_at, ended_at | index (pin, status), (class_id, channel, status) | Sesi |
| M08 | `game_participants` | session_id, student_id, display_name, status | UQ (session_id, student_id) | Peserta |
| M08 | `game_teams` | session_id, name, color | UQ (session_id, name) | Tim / kelompok (Cooperative = 1) |
| M08 | `game_team_members` | team_id, participant_id | UQ peserta per sesi | Anggota tim |
| M08 | `game_turns` | school_id, session_id, participant_id, student_id, team_id, turn_no, attempt_no, status, requeued_from_id, assigned_question_ids, called_at, ready_at, started_at, finished_at | index (session_id, status, turn_no); satu giliran aktif per sesi | Antrean dan giliran TK |
| M08 | `game_answers` | session_id, participant_id, question_id, turn_id, attempt_no, answer, is_correct, response_ms | UQ (participant_id, question_id, attempt_no) | Jawaban |
| M08 | `game_scores` | session_id, participant_id, turn_id, attempt_no, score, correct_count, total_questions, stars, duration_ms, rank | UQ (session_id, participant_id, attempt_no) | Skor/partisipasi individu |
| M08 | `game_team_scores` | session_id, team_id, score, stars, rank | UQ (session_id, team_id) | Skor tim / hasil kelompok |
| M08 | `game_results` | session_id, summary, finished_at | UQ session_id | Ringkasan beku |
| M08 | `tk_class_settings` | school_id, class_id, queue_method, tts_enabled, allow_replay, announcement_template, companion_pin_hash | UQ class_id | Pengaturan TK |
| M09 | `quizzes` (sd), `quiz_questions`, `quiz_attempts`, `quiz_answers` | seperti Revisi 02 | | Kuis |
| M09 | `assignments` | school_id, class_id, assignable_type, assignable_id, due_at, max_attempts, created_by | index (class_id, due_at) | Tugas |
| M10 | `learning_results` | school_id, class_id, student_id (null), category_id, source_type, source_id, scope, result_kind, team_id, score, recorded_at | index (school_id, class_id, recorded_at), (student_id, recorded_at) | Konsolidasi hasil |
| M10 | `student_observations` (sd) | school_id, student_id, class_id, teacher_id, category_id, level, visibility, note, observed_at | FK student_id | Catatan guru |
| M12 | `parents` (sd) | user_id, full_name, phone, status | UQ user_id | Profil wali |
| M12 | `parent_notifications` | parent_id, student_id, type, payload, read_at | index (parent_id, read_at) | Notifikasi (lanjutan) |
| M13 | `audit_logs` | actor_id, actor_role, target_school_id, action, entity, entity_id, before_after, ip, is_root_action | index (target_school_id, created_at) | Audit |
| M13 | `system_settings` | key, value, scope, updated_by | UQ key | Konfigurasi global |
| M13 | `school_modules` | code, name, is_core, default_enabled | UQ code | Katalog modul |
| M13 | `school_module_access` | school_id, module_id, is_enabled, changed_by, changed_at | UQ (school_id, module_id) | Modul aktif per sekolah |
| M13 | `subscription_plans` | code, name, limits(JSON), is_active | UQ code | Paket |
| M13 | `plan_modules` | plan_id, module_id | PK gabungan | Modul bawaan paket |
| M13 | `school_subscriptions` | school_id, plan_id, status, starts_at, ends_at, notes, changed_by | index (school_id, status) | Lisensi sekolah (tanpa pembayaran) |

## 12.5 Model sesi permainan dan hasil

| `channel` | `game_mode` | Host | Peserta | Hasil utama |
|---|---|---|---|---|
| STANDARD | INDIVIDUAL | — (siswa sendiri) | 1 siswa (Quick Access) | `game_scores` per percobaan |
| STANDARD | LIVE_MULTIPLAYER | Guru | Banyak siswa (PIN/kelas) | `game_scores` + leaderboard |
| STANDARD | TEAM_BATTLE | Guru | Siswa dalam tim | `game_scores` + `game_team_scores` |
| TK_KIOSK | INDIVIDUAL | — (kiosk, dipandu pendamping) | Anak bergiliran | `game_turns` + `game_scores` per anak |
| TK_KIOSK | COOPERATIVE | — | Satu kelompok (`game_teams` = 1) | `game_team_scores` (hasil kelompok) + `game_scores` (partisipasi) |
| TK_KIOSK | TEAM_BATTLE | — | 2+ tim | `game_team_scores` + `game_scores` (partisipasi) |

Setiap hasil memicu event `game.finished`; M10 menulis `learning_results` (per anak: PERFORMANCE/PARTICIPATION; per kelompok: scope GROUP).

## 12.6 Index dan constraint penting

| Kebutuhan | Constraint |
|---|---|
| Isolasi tenant | Index komposit diawali `school_id` |
| Anti jawaban ganda | UQ (`participant_id`, `question_id`, `attempt_no`) |
| Satu giliran aktif per sesi | Kolom generated `active_slot` (1 jika CALLED/READY/PLAYING) + UQ (`session_id`, `active_slot`) |
| Satu sesi TK RUNNING/PAUSED per kelas | Dijaga service dalam transaksi + index (`class_id`, `channel`, `status`) |
| Nomor absen unik di kelas | UQ (`class_id`, `roll_number`) pada keanggotaan aktif (dijaga service) |
| Relasi wali–anak unik | UQ (`parent_id`, `student_id`) |
| Kode/token | UQ pada kolom hash; tanpa nilai asli |
| Modul sekolah | UQ (`school_id`, `module_id`) |

# 13. API dan Real-Time Architecture

## 13.1 Konvensi REST API

| Aspek | Ketentuan |
|---|---|
| Base path | `/api/v1` pada `api-TIRTANUSA.trpl24ab.com`; OpenAPI/Swagger di `/api/docs` (dilindungi/dimatikan di production) |
| Autentikasi | `Authorization: Bearer <token>`; refresh token cookie HttpOnly (staf/wali); sesi siswa dan kiosk session juga berupa token berumur pendek yang divalidasi ke DB (`student_sessions`, `kiosk_access_tokens`) |
| Format | JSON, camelCase, waktu ISO-8601 UTC |
| Error | `{ statusCode, code, message, details? }`; kode aplikasi mis. `PIN_INVALID`, `MODULE_DISABLED`, `LICENSE_INACTIVE`, `LINK_NOT_VERIFIED` |
| Paginasi | `?page=1&limit=20&sort=...` |
| Status | 200/201, 400 validasi, 401 belum masuk, 403 tidak berhak/modul nonaktif, 404 tidak ada atau lintas tenant, 409 konflik, 429 rate limit |
| Kontrak | DTO NestJS → OpenAPI; perubahan lewat PR dan diberitahukan PJ frontend |

Singkatan akses: **R** Root, **SA** Admin Sekolah, **T** Guru, **S** Siswa (Quick Access), **W** Wali Murid, **K** Kiosk, **P** publik. Semua endpoint selain P/K ter-scope (bagian 11.2). Endpoint fitur modul sekolah juga melewati `ModuleGuard`/`LicenseGuard`. Root memakai varian `/admin/*`.

## 13.2 Endpoint per modul

### M01 Identity & Access

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| POST | `/auth/login` | Login staf/wali (email/username/HP + password) | P |
| POST | `/auth/refresh`, `/auth/logout` | Rotasi / cabut refresh token | semua terautentikasi |
| GET | `/auth/me` | Profil, role, scope | semua |
| PATCH | `/auth/password` | Ganti password sendiri | R, SA, T, W |
| POST | `/auth/password/reset-request`, `/reset-confirm` | Lupa password lewat kontak terverifikasi | P + rate limit |
| POST | `/auth/verify-contact` | Konfirmasi kode/tautan verifikasi kontak | P/ W |
| POST | `/teachers/register` | Pendaftaran guru ke sekolah (PENDING) | P |
| GET | `/registrations`; POST `/registrations/:id/approve | reject` | Validasi guru/siswa (SA) atau sekolah/Admin (R) | R, SA |
| POST | `/tk/classes/:classId/kiosk-tokens`, `/kiosk-tokens/:id/revoke | rotate` | Kelola token kiosk | T (kelasnya), SA |

### Student Quick Access (M01)

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| GET | `/student-access/schools/:slug` | Nama sekolah dan **metode yang aktif** (tanpa data siswa) | P |
| POST | `/student-access/identify` | `{schoolSlug, classCode?, method, identity}` → token konfirmasi sekali pakai + konfirmasi minimal (nama depan, kelas) | P + rate limit/lockout |
| POST | `/student-access/confirm` | Konfirmasi “Ini aku” → membuat `student_sessions`, mengembalikan access token | P (token konfirmasi) |
| POST | `/student-access/logout` | Akhiri sesi | S |
| GET | `/student/me` | Profil dasar siswa | S |
| POST | `/students/:id/access-codes`; POST `/access-codes/:id/rotate | revoke` | Terbit/rotasi/cabut kode unik siswa | SA, T (kelasnya) |
| POST | `/classes/:id/class-code/rotate` | Rotasi kode kelas | SA, T |
| POST | `/students/:id/sessions/revoke` | Cabut semua sesi siswa | SA, T |

### M02 School

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| POST | `/schools/register` | Daftar sekolah + akun Admin (PENDING) | P |
| GET, PATCH | `/schools/me` | Profil sekolah sendiri | SA |
| GET, PATCH | `/school/settings` | Konfigurasi sekolah (Quick Access, kebijakan kode wali) dalam batas Root | SA |
| GET | `/health` | Status layanan | P (terbatas) |

### M03 Academic dan relasi wali

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| GET | `/levels` | Jenjang | semua |
| GET, POST | `/classes`; GET, PATCH, DELETE `/classes/:id` | Kelas | SA; T (baca kelasnya) |
| POST, PATCH, DELETE | `/classes/:id/members` | Anggota, nomor absen, urutan daftar | SA |
| GET, POST | `/students`; PATCH, DELETE `/students/:id` | Profil siswa; TK dibuat tanpa akun (`withoutAccount`, hanya kelas TK) | SA, T (TK kelasnya) |
| GET, POST | `/subjects`, `/subjects/:id/levels` | Mapel dinamis dan jenjang | R, SA (mapel sekolah); T baca |
| GET, POST | `/teachers`; POST `/teacher-assignments` | Guru, penugasan | SA |
| POST | `/students/:id/parent-codes` | Terbitkan kode penghubung | SA, T (sesuai kewenangan) |
| GET | `/students/:id/parent-codes`; POST `/parent-codes/:id/revoke` | Daftar / cabut kode | SA, T |
| GET | `/students/:id/parent-links`; POST `/parent-links/:id/approve | revoke` | Kelola relasi wali | SA, T (baca) |

### M04–M06 Konten, media, aktivitas

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| GET, POST | `/categories` | Topik (per mapel) | T; SA baca |
| GET, POST | `/materials`; GET, PATCH, DELETE `/materials/:id` | Materi (siswa: PUBLISHED untuk kelasnya) | T, S (baca), SA (baca) |
| PUT | `/materials/:id/blocks` | Susunan blok | T |
| POST | `/materials/:id/publish | archive` | Status publikasi | T |
| POST | `/media/uploads`, `/media/uploads/:id/complete` | Izin upload dan konfirmasi | T |
| GET, DELETE | `/media`, `/media/:id`; GET `/media/:id/access-url` | Daftar, hapus, URL privat | T, SA; S jika berhak |
| GET, POST | `/activity-templates`, `/activities` | Template dan aktivitas | T |

### M07 Game Center (library)

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| GET | `/game-templates` | Katalog template dan mode per kanal | T |
| GET, POST | `/games`; GET, PATCH, DELETE `/games/:id` | Game (ditolak ubah destruktif jika ada sesi RUNNING) | T; S baca yang diizinkan |
| POST, PATCH, DELETE | `/games/:id/questions(/:qid)`; POST `/games/:id/publish` | Soal, publish | T |
| GET, PUT | `/tk/classes/:classId/games` | Game aktif untuk kelas TK | T, SA |

### M08 Live Session Management

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| POST | `/game-sessions` | Buat sesi STANDARD (LIVE_MULTIPLAYER/TEAM_BATTLE), guru host | T |
| POST | `/games/:id/play` | Individual SD/SMP (Free Practice / Assignment) | S |
| POST | `/game-sessions/join`, `/join-by-class` | Join PIN / via kelas | S |
| GET | `/game-sessions/:id`, `/leaderboard`, `/results` | Status, peringkat, hasil | T (host), S (peserta) |
| POST | `/game-sessions/:id/start | pause | resume | end` | Kontrol sesi (cadangan REST) | T (host) |
| POST, PATCH, PUT | `/game-sessions/:id/teams`, `/teams/:teamId`, `/team-members` | Tim (saat LOBBY) | T |
| GET, PATCH | `/tk/classes/:classId/settings` | Antrean, audio, ULANGI, templat pengumuman, PIN pendamping | T, SA |
| POST | `/tk/classes/:classId/session-plans` | **Rencana sesi TK**: `gameId`, `gameMode`, peserta, tim, `itemsPerTurn`, antrean | T |
| GET, PATCH, DELETE | `/tk/session-plans/:id` | Lihat/ubah/hapus rencana (status CREATED) | T |
| POST, PUT | `/tk/session-plans/:id/teams/auto`, `/teams/members` | Bagi tim otomatis / pindah manual | T |
| GET | `/tk/classes/:classId/sessions` | Riwayat dan status sesi TK | T, SA |
| POST | `/tk/sessions/:id/pause | resume | end | restart` | Kontrol sesi dari dashboard | T, SA |

### TK Kiosk (`/kiosk/*`, scope kiosk, tanpa login) — M11

Autorisasi: kiosk session (`scope=kiosk`); `KioskGuard` hanya mengizinkan `/kiosk/*`; sekolah/kelas hanya dari token. Aksi bertanda (P) memerlukan `X-Companion-Token` dari PIN pendamping. Aksi idempoten.

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/kiosk/session` | Tukar token kelas → kiosk session (publik + rate limit) |
| GET | `/kiosk/me`, `/kiosk/games` | Info minimal kelas; game aktif |
| GET | `/kiosk/sessions/planned` | Sesi hasil rencana guru yang siap dimulai |
| POST | `/kiosk/sessions` | Mulai Individual cepat (gameId + pengaturan kelas) |
| POST | `/kiosk/sessions/:id/start` | Mulai sesi terencana (Individual/Cooperative/Team Battle) |
| GET | `/kiosk/sessions/current` | Pulihkan state (sesi, giliran aktif, progres) setelah refresh |
| POST | `/kiosk/sessions/:id/turns/next` | Panggil giliran berikutnya (CALLED) |
| POST | `/kiosk/turns/:id/ready` | Pengumuman selesai/fallback → READY |
| POST | `/kiosk/turns/:id/play` | Tombol PLAY → PLAYING; soal tanpa kunci |
| POST | `/kiosk/turns/:id/answers` | Jawaban; server menilai |
| POST | `/kiosk/turns/:id/finish` | Selesaikan giliran |
| GET | `/kiosk/turns/:id/result`, `/kiosk/sessions/:id/summary` | Rekap singkat (anak ini / kelompok / tim) |
| POST | `/kiosk/turns/:id/replay` | ULANGI (jika diizinkan) |
| POST | `/kiosk/companion/verify` | Verifikasi PIN pendamping |
| POST | `/kiosk/turns/:id/skip | cancel` (P); `/kiosk/sessions/:id/restart | end` (P) | LEWATI, batalkan, ulang/akhiri |

### M09 Assessment

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| GET, POST | `/quizzes`; GET, PATCH `/quizzes/:id`; POST `/quizzes/:id/questions` | Kuis dan soal | T; S (yang ditugaskan) |
| POST, GET | `/assignments`; GET `/assignments/me` | Tugas kuis/game/materi | T; S |
| POST | `/quizzes/:id/attempts`; POST `/quiz-attempts/:id/answers | submit` | Mengerjakan; skor server | S |

### M10 Report

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| GET | `/reports/me` | Hasil pribadi | S |
| GET | `/reports/classes/:id`, `/reports/students/:id`, `/reports/games/:sessionId`, `/reports/school` | Laporan kelas/siswa/sesi/sekolah | T, SA (R via `/admin`) |
| GET | `/tk/students/:id/progress | history`; `/tk/classes/:classId/dashboard | progress` | Perkembangan TK | T, SA |
| GET, POST | `/students/:id/observations`; PATCH, DELETE `/observations/:id` | Catatan guru; `visibility` | T |

### M12 Parent Portal (`/parent/*`, scope parent)

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| POST | `/parent/register` | Nama, email/HP, password → akun PARENT PENDING + verifikasi kontak | P + rate limit |
| POST | `/parent/links/preview` | `{code}` → pratinjau minimal (inisial + jenjang); tidak membuat relasi | W (kontak terverifikasi) |
| POST | `/parent/links` | `{code, relation}` → relasi (VERIFIED, atau PENDING bila sekolah mewajibkan persetujuan) | W |
| GET | `/parent/children` | Anak terhubung VERIFIED | W |
| GET | `/parent/children/:studentId/summary | activities | progress | notes` | Data sesuai jenjang; hanya anak VERIFIED | W |
| GET, PATCH | `/parent/profile` | Profil wali | W |
| DELETE | `/parent/links/:id` | Ajukan putus relasi (diaudit) | W |
| GET | `/parent/notifications` | Notifikasi (lanjutan) | W |

### M13 Platform Administration (`/admin/*`, hanya Root)

Aksi tulis sensitif memerlukan `X-Confirmation-Token` (dari `POST /admin/confirmations`), soft delete, dan audit.

| Area | Method dan endpoint | Fungsi |
|---|---|---|
| Sekolah | GET, POST `/admin/schools`; PATCH `/admin/schools/:id(/status)`; DELETE, POST `/admin/schools/:id(/restore)`; POST `/admin/registrations/:id/approve | reject` | Kelola dan validasi sekolah |
| Akun | GET, POST `/admin/users`; PATCH `/admin/users/:id(/status | /role)`; POST `/admin/users/:id/reset-credentials`; DELETE `/admin/users/:id` | Akun lintas sekolah dan role |
| Akademik | GET `/admin/schools/:schoolId/classes | teachers | students`; POST, PATCH `/admin/levels`, `/admin/subjects` | Struktur akademik dan mapel |
| Konten/Game | GET `/admin/materials`, `/admin/games`; POST `/admin/materials/global`; POST, PATCH `/admin/game-templates`; GET `/admin/game-sessions`; POST `/admin/game-sessions/:id/force-end` | Konten global, game, sesi |
| Wali dan kiosk | GET `/admin/parent-links`; POST `/admin/parent-links/:id/revoke`; GET `/admin/kiosk-tokens`; POST `/admin/kiosk-tokens/:id/revoke` | Relasi wali dan token kiosk |
| Laporan | GET `/admin/reports/platform | schools/:id` | Statistik lintas sekolah |
| **Lisensi** | GET, POST `/admin/plans`; GET, PUT `/admin/schools/:id/subscription` | Paket dan status lisensi (tanpa pembayaran) |
| **Modul** | GET `/admin/modules`; GET `/admin/schools/:id/modules`; PUT `/admin/schools/:id/modules/:code` `{enabled}` | Aktivasi modul sekolah |
| Konfigurasi | GET, PATCH `/admin/settings` (GLOBAL / MEDIA_CDN / INTEGRATION / batas Quick Access) | Konfigurasi global |
| Audit | GET `/admin/audit-logs`; GET `/admin/monitoring/summary` | Audit dan monitoring |
| Konfirmasi | POST `/admin/confirmations` | Re-autentikasi → token konfirmasi singkat |

Admin Sekolah memiliki `GET /school/license` (baca status lisensi dan modul sekolahnya) tanpa kemampuan mengubah.

## 13.3 WebSocket (Socket.IO) — Live Session SD/SMP

Namespace `/game`. Hanya untuk Live Multiplayer dan Team Battle **STANDARD**. **TK Learning Mode tidak memakai Socket.IO** (REST + pemulihan state di server; REKOMENDASI karena satu layar IFP dan agar tidak bergantung pada dukungan WebSocket hosting, OD-07). Kontrol jarak jauh real-time untuk guru TK adalah pengembangan lanjutan.

| Aspek | Ketentuan |
|---|---|
| Autentikasi | Token pada handshake (`auth: { token }`): JWT staf atau sesi siswa; wali dan kiosk **ditolak** |
| Room | `session:{id}`; host di `session:{id}:host` |
| Validasi | Setiap event: skema, status sesi, role, tenant, modul GAME_CENTER/LIVE_SESSION aktif, rate limit |

| Event client → server | Pengirim | Fungsi |
|---|---|---|
| `session:join` / `session:rejoin` | S | Gabung / gabung kembali |
| `host:attach`, `session:start | pause | resume | end`, `question:next` | T | Kontrol sesi |
| `answer:submit` | S | Jawaban (tanpa skor/waktu dari klien) |
| `team:assign | move`, `lobby:kick` | T | Tim dan lobby |

| Event server → client | Fungsi |
|---|---|
| `lobby:update`, `session:state` | Lobby dan status |
| `question:show` (`deadlineAt`, `serverNow`, tanpa kunci), `timer:tick` | Soal dan timer server |
| `answer:ack` (ACCEPTED / ALREADY_ANSWERED / TOO_LATE), `question:reveal` | Konfirmasi dan pengungkapan |
| `leaderboard:update`, `game:finished`, `error` | Peringkat, akhir, kesalahan |

```mermaid
sequenceDiagram
  participant G as Guru host
  participant S as Siswa
  participant SV as Server Socket.IO
  participant DB as MySQL
  G->>SV: POST /game-sessions (game, mode)
  SV->>DB: simpan sesi LOBBY + PIN
  S->>SV: session:join (PIN)
  SV-->>G: lobby:update
  G->>SV: session:start
  SV-->>S: question:show (deadlineAt server)
  S->>SV: answer:submit
  SV->>DB: simpan jawaban + skor
  SV-->>S: answer:ack
  SV-->>G: leaderboard:update
  G->>SV: session:end
  SV->>DB: simpan hasil (transaksi)
  SV-->>S: game:finished
```

Timer, reconnect, finish, dan restart server mengikuti Revisi 02: timer otoritatif server; reconnect lewat `session:rejoin`; hasil ditulis dalam satu transaksi lalu event `game.finished`; setelah restart sesi RUNNING dipulihkan sebagai PAUSED.

# 14. Rancangan Game Center (M07 Library + M08 Live Session)

Game Center SD/SMP **tidak berubah konsepnya** dari Revisi 02 (tiga mode: Individual, Live Multiplayer, Team Battle). Revisi 03 hanya: siswa masuk lewat Student Quick Access, pemecahan modul **M07 (library)** dan **M08 (sesi)**, dan model sesi yang menampung kanal TK (bagian 15).

## 14.1 Arsitektur

```mermaid
flowchart TB
  subgraph Klien
    TH["Host Panel Guru<br/>HP / laptop"]
    SD["Perangkat Siswa<br/>sesi Quick Access"]
    IFP["IFP / layar kelas"]
    KS["TK Kiosk"]
  end
  subgraph M07["M07 Game Center - library"]
    TR["Template Registry"]
    GB["Game + soal + ketersediaan per kelas"]
  end
  subgraph M08["M08 Live Session Management"]
    SM["Session Manager<br/>PIN, lobby, status, peserta, tim"]
    TQ["Turn Queue<br/>kanal TK_KIOSK"]
    TM["Timer server"]
    SC["Scoring Engine"]
    LB["Leaderboard"]
    WS["Socket.IO Gateway"]
    RR["Result Recorder"]
  end
  M10["M10 Report: learning_results"]
  DB[("MySQL")]
  TH --> SM
  TH --> WS
  SD --> WS
  IFP -.-> WS
  KS -->|"REST /kiosk/*"| TQ
  SM --> GB
  TQ --> GB
  GB --> TR
  WS --> TM
  WS --> SC
  TQ --> SC
  SC --> LB
  SC --> RR
  RR --> DB
  RR -.->|"event game.finished"| M10
```

## 14.2 Tiga mode SD/SMP

### A. Individual (flowchart 14)

- **Free Practice**: game yang diizinkan, tanpa tenggat. **Teacher Assignment**: tugas dari guru (`assignments`) dengan tenggat dan batas percobaan.
- Skor individu dihitung server; evaluasi jawaban ditampilkan setelah selesai; riwayat tersimpan.

```mermaid
flowchart TD
  A(["Mulai: siswa masuk lewat Quick Access"]) --> B["Buka Game Center<br/>modul GAME_CENTER aktif?"]
  B -->|"tidak"| X(["Menu tidak tersedia"])
  B -->|"ya"| C{"Sumber game"}
  C -->|"Free Practice"| D["Pilih game yang diizinkan"]
  C -->|"Teacher Assignment"| E["Pilih tugas dari guru"]
  D --> F["Backend cek hak akses, status game,<br/>batas percobaan"]
  E --> F
  F --> G["Mulai percobaan<br/>server mencatat waktu mulai"]
  G --> H["Tampilkan pertanyaan"]
  H --> I["Siswa menjawab"]
  I --> J["Server menilai dan menghitung skor"]
  J --> K["Umpan balik benar/salah"]
  K --> L{"Masih ada pertanyaan?"}
  L -->|"ya"| H
  L -->|"tidak"| M["Ringkasan dan evaluasi jawaban"]
  M --> N["Simpan hasil dan riwayat<br/>event game.finished"]
  N --> O(["Selesai"])
```

### B. Live Multiplayer (flowchart 15)

- Guru host; siswa bergabung lewat **Game PIN** atau **kelas**; lobby; start/pause/resume/end; soal dan timer disinkronkan WebSocket; leaderboard real-time; hasil disimpan.

```mermaid
flowchart TD
  A(["Mulai: guru"]) --> B["Buat sesi: pilih game, kelas/peserta"]
  B --> C["Sesi LOBBY + Game PIN aktif"]
  C --> D["Siswa bergabung<br/>PIN atau lewat kelas"]
  D --> E{"Sekolah dan kelas sesuai?"}
  E -->|"tidak"| F["Ditolak"]
  E -->|"ya"| G["Peserta masuk lobby"]
  G --> H["Guru memulai: RUNNING"]
  H --> I["Server kirim soal + deadline"]
  I --> J["Siswa mengirim jawaban"]
  J --> K["Server nilai, simpan, perbarui leaderboard"]
  K --> L{"Guru menjeda?"}
  L -->|"ya"| M["PAUSED: timer berhenti"]
  M --> N["Guru melanjutkan"]
  N --> I
  L -->|"tidak"| O{"Soal habis atau guru mengakhiri?"}
  O -->|"belum"| I
  O -->|"ya"| P["FINISHED: simpan hasil dalam transaksi"]
  P --> Q(["Selesai: peringkat dan rekap"])
```

### C. Team Battle SD/SMP (flowchart 16)

- Guru membuat permainan tim; pembagian **otomatis** atau **manual**; nama dan warna tim; skor individu dan skor tim; leaderboard individu dan tim. Kolaborasi lanjutan tidak termasuk SD/SMP MVP.

```mermaid
flowchart TD
  A(["Mulai: guru membuat Team Battle"]) --> B["Pilih game, jumlah tim, aturan skor tim"]
  B --> C["Atur nama dan warna tim"]
  C --> D["Lobby dibuka dengan PIN"]
  D --> E["Siswa bergabung"]
  E --> F{"Pembagian tim"}
  F -->|"otomatis"| G["Acak / seimbang"]
  F -->|"manual"| H["Guru memindahkan siswa"]
  G --> I["Guru mengunci tim dan memulai"]
  H --> I
  I --> J["Siswa menjawab:<br/>skor individu dihitung server"]
  J --> K["Skor tim dihitung server"]
  K --> L["Leaderboard individu dan tim"]
  L --> M{"Selesai?"}
  M -->|"belum"| J
  M -->|"ya"| N["Simpan game_scores dan game_team_scores"]
  N --> O(["Selesai: hasil akhir"])
```

## 14.3 Katalog template dan kompatibilitas mode

`game_templates.supported_modes` menyimpan matriks per kanal. Tidak semua template mendukung semua mode.

| Template | Tipe item (player) | SD/SMP Individual | SD/SMP Live | SD/SMP Team | TK Individual | TK Cooperative | TK Team Battle | Status |
|---|---|---|---|---|---|---|---|---|
| Quiz Battle | ChoiceItem | Ya | Ya | Ya | Ya (opsi bergambar) | Ya | Ya | **MVP** |
| Match It! | PairItem | Ya | Ya | Lanjutan | Ya | Ya | Ya | **MVP** |
| Guess the Picture | ChoiceItem bergambar | Ya | Ya | Ya | Ya | Ya | Ya | **MVP (TK)** |
| True or False | ChoiceItem | Ya | Ya | Ya | Tidak untuk MVP | — | — | Lanjutan |
| Word Scramble | SequenceItem huruf | Ya | Terbatas | Tidak | Tidak | — | — | Lanjutan |
| Arrange It! | SequenceItem | Ya | Terbatas | Tidak | Ya | Ya | Terbatas | Lanjutan (TK: OD-25) |
| Sorting Game | GroupItem | Lanjutan | — | — | Ya | Ya | Ya | Lanjutan (OD-25) |
| Puzzle Edukasi | PuzzleItem | — | — | — | Ya | Ya | Terbatas | Lanjutan (OD-25) |

Satu **skema item** dan satu **komponen player** per tipe item dipakai bersama oleh banyak template (bukan engine terpisah per game).

## 14.4 Prioritas MVP Game Center

| Prioritas | Isi |
|---|---|
| MVP | Quiz Battle, Match It!, Guess the Picture (TK), Individual (Free Practice + Assignment), Live Multiplayer, Team Battle sederhana SD/SMP, Game PIN, Lobby, Leaderboard, rekap hasil, reconnect dasar |
| Lanjutan | True or False, Word Scramble, Arrange It!, Sorting, Puzzle, bank soal, analisis soal, ekspor, QR join, Redis adapter |

## 14.5 Aturan skor (rancangan awal)

| Hal | Rancangan |
|---|---|
| Soal benar | Poin dasar × (0,5 + 0,5 × sisa waktu / batas waktu); salah/tidak menjawab = 0; dapat dikonfigurasi |
| Match It! | Poin per pasangan benar; bonus waktu |
| Skor individu | Akumulasi `game_scores`; seri ditentukan waktu respons total |
| Skor tim (SD/SMP) | Rata-rata skor anggota bila ukuran tim berbeda (OD-14) atau jumlah |
| TK | Bintang apresiasi dan skor sederhana; **tanpa peringkat kompetitif antar anak** (bagian 15.8) |

## 14.6 Siklus hidup sesi

| Dari | Ke | Pemicu | Siapa | Syarat |
|---|---|---|---|---|
| CREATED | LOBBY | Guru membuka lobby; PIN terbit | Host | Game PUBLISHED; sekolah ACTIVE; modul aktif |
| LOBBY | RUNNING | `session:start` | Host | Peserta minimal 1 (2 tim untuk Team Battle) |
| RUNNING | PAUSED / RUNNING | pause / resume | Host | Sisa waktu soal disimpan; deadline baru saat resume |
| RUNNING | FINISHED | Soal habis atau `session:end` | Host / sistem | Hasil disimpan dalam transaksi |
| LOBBY/RUNNING/PAUSED | CANCELLED | Host batal, sekolah non-ACTIVE, modul dinonaktifkan | Host / Root / sistem | PIN kedaluwarsa |

Sesi kanal TK_KIOSK memakai status yang sama dengan penyesuaian (CREATED = rencana; tanpa LOBBY/PIN): bagian 15.6.

## 14.7 Penanganan gangguan

| Kejadian | Penanganan |
|---|---|
| Peserta terputus | Skor dipertahankan; `session:rejoin` |
| Host terputus | Sesi PAUSED; `host:attach`; batas waktu → CANCELLED |
| Jawaban ganda / terlambat | `ALREADY_ANSWERED` / `TOO_LATE` |
| Server restart | RUNNING → PAUSED; host melanjutkan |
| WebSocket tidak tersedia | Polling; bila tetap gagal → rencana cadangan hosting (24.7) |
| Sesi Quick Access siswa berakhir | Siswa diarahkan masuk ulang; skor yang sudah tersimpan aman |

## 14.8 Pencegahan kecurangan

- Skor dan waktu dihitung server; kunci jawaban tidak dikirim sebelum soal berakhir.
- Validasi event + rate limit; satu jawaban per peserta per soal per percobaan; satu koneksi aktif per siswa per sesi.

# 15. TK Learning Mode (Individual, Cooperative, Team Battle)

TK Learning Mode adalah bagian dari Game Center yang dijalankan di **IFP lewat TK Kiosk**. Anak bermain **tanpa login**; guru login (HP/laptop) untuk mengelola data anak, merencanakan sesi, mengatur antrean, dan melihat perkembangan. Revisi 02 (Turn-Based) menjadi **Individual Mode**; Cooperative dan Team Battle ditambahkan.

## 15.1 Keputusan

| Hal | Isi | Status |
|---|---|---|
| Tiga mode | Individual, Cooperative, Team Battle (`game_mode`) pada kanal `TK_KIOSK` | DITETAPKAN |
| Perangkat | Satu IFP sebagai layar utama; anak bergiliran lewat layar sentuh; tanpa perangkat pribadi anak | DITETAPKAN |
| Akun anak | Tanpa akun login; profil siswa di database | DITETAPKAN |
| Guru login saat anak bermain | Tidak perlu pada kiosk yang sudah diaktifkan | DITETAPKAN |
| Individual | Antrean, panggil nama, tombol PLAY, hasil per anak, tanpa leaderboard kompetitif | DITETAPKAN |
| Hasil | Terhubung ke profil anak agar guru dan wali murid dapat melihat perkembangan | DITETAPKAN |
| Mekanisme | REST (tanpa Socket.IO); state di server | REKOMENDASI |
| Audio | TTS browser + fallback teks; rekaman nama sebagai lanjutan | REKOMENDASI |
| Jumlah item per giliran, jumlah tim, bintang | Nilai awal di bagian 15.8 | PERLU KONFIRMASI (OD-35, OD-22) |
| Isi konten TK Al Kautsar, perangkat IFP | **Menunggu observasi mitra** | — |

## 15.2 Akun pengguna vs profil siswa

| Aspek | `users` (akun) | `students` (profil) |
|---|---|---|
| Fungsi | Autentikasi | Identitas dan data akademik |
| Siswa TK | **Tidak ada** | Ada, `user_id` NULL |
| Siswa SD/SMP | Ada (`QUICK_ACCESS`, tanpa password) | Ada, `user_id` terisi |
| Kelas | — | Melalui `class_members` |
| Hasil belajar | — | Dikaitkan ke `students.id` (BR-NEW-12) |

## 15.3 Akses Kiosk / Class Access

```mermaid
flowchart TD
  A(["Guru: dashboard HP/laptop"]) --> B["Kelola Kiosk: buat tautan akses kelas TK"]
  B --> C["Backend: token acak, hanya hash disimpan<br/>terikat school_id dan class_id"]
  C --> D["Tautan tampil sekali"]
  D --> E["IFP membuka tautan khusus TK"]
  E --> F["POST /kiosk/session: tukar token"]
  F --> G{"Token ACTIVE dan kelas TK aktif?"}
  G -->|"tidak"| H(["Ditolak: hubungi guru"])
  G -->|"ya"| I["Kiosk session scope kiosk<br/>schoolId + classId dari token"]
  I --> J["Home TK: game atau sesi siap"]
  J --> K{"Guru mencabut / merotasi token?"}
  K -->|"ya"| H
  K -->|"tidak"| J
```

| Aspek | Rancangan (REKOMENDASI; nilai PERLU KONFIRMASI, OD-23) |
|---|---|
| Token | Acak ≥ 32 byte; hanya hash di DB; tampil sekali; tidak di repo/log; token di fragment URL (`#k=`) lalu dihapus |
| Cakupan | Satu kelas TK; hanya `/kiosk/*`; respons minimal (nama panggilan anak yang sedang giliran saja) |
| Mode pendamping | LEWATI, batalkan, ulang/akhiri sesi hanya dengan **PIN pendamping** (hash di `tk_class_settings`) |
| Pembatasan | Rate limit per token dan IP; log kegagalan; cabut dan rotasi oleh guru kelas, Admin Sekolah, atau Root |
| Bukan akun | Token kiosk **bukan** akun admin/guru; tidak dapat mengubah data siswa (BR-NEW-40) |

## 15.4 Perbandingan tiga mode

| Aspek | Individual | Cooperative | Team Battle |
|---|---|---|---|
| Tujuan | Anak menyelesaikan satu permainan sendiri | Kelompok menyelesaikan tujuan bersama | Dua atau lebih tim mengumpulkan poin |
| Peserta | Anak bergiliran satu per satu | Satu kelompok (`game_teams` = 1) | 2+ tim (otomatis/manual) |
| Giliran | Satu giliran = satu permainan penuh | Satu giliran = `itemsPerTurn` item (default 1) bergiliran antar anak | Giliran bergantian antar tim; tiap tim bergantian anak |
| Kompetisi | Tidak (tanpa leaderboard) | **Tidak ada** | Sederhana; tanpa eliminasi/label kalah |
| Penilaian | Hasil masing-masing anak | Hasil kelompok + partisipasi individu | Skor tim + partisipasi anggota + riwayat sesi |
| Rencana sesi | Opsional (mulai cepat dari kiosk) | Wajib dari dashboard | Wajib dari dashboard |
| Tersimpan | `game_scores`, `learning_results` INDIVIDUAL/PERFORMANCE | `game_team_scores` + `game_scores` (partisipasi) + `learning_results` GROUP & PARTICIPATION | `game_team_scores` + `game_scores` + `learning_results` GROUP & PARTICIPATION |

Contoh permainan Cooperative: tebak gambar bersama, mencocokkan pasangan, mengelompokkan benda, menyusun urutan gambar, memilih jawaban bersama.

## 15.5 Rencana sesi dan alur per mode

Guru menyiapkan sesi **sebelum** permainan di dashboard (submenu **Kelas Saya → Sesi TK**): mode, game, peserta, tim (untuk Team Battle), antrean, item per giliran. Hasilnya `game_sessions` berstatus CREATED yang muncul di kiosk sebagai “sesi siap”. Individual juga dapat dimulai cepat dari kartu game di kiosk.

### Individual (flowchart 11)

```mermaid
flowchart TD
  A(["Mulai: kiosk aktif"]) --> B["Anak/pendamping memilih kartu game<br/>atau sesi Individual yang disiapkan"]
  B --> C["Sesi TK_KIOSK INDIVIDUAL dibuat<br/>antrean dari daftar siswa kelas"]
  C --> D["Ambil anak berikutnya: CALLED"]
  D --> E["Tampil nama besar + audio pemanggilan"]
  E --> F{"Audio selesai atau fallback teks?"}
  F -->|"ya"| G["READY: tombol PLAY aktif"]
  F -->|"belum"| E
  G --> H{"Anak menyentuh PLAY?"}
  H -->|"tidak maju"| I["Pendamping: LEWATI dengan PIN<br/>SKIPPED, masuk antrean lagi"]
  I --> D
  H -->|"ya"| J["PLAYING: anak bermain, jawaban dinilai server"]
  J --> K["COMPLETED: hasil dicatat pada profil anak"]
  K --> L["Rekap singkat + bintang apresiasi"]
  L --> M{"ULANGI atau LANJUTKAN?"}
  M -->|"ULANGI jika diizinkan"| G
  M -->|"LANJUTKAN"| N{"Masih ada anak belum bermain?"}
  N -->|"ya"| D
  N -->|"tidak"| O(["Selesai: Semua anak selesai"])
```

### Cooperative (flowchart 12)

```mermaid
flowchart TD
  A(["Mulai: guru merencanakan di dashboard"]) --> B["Pilih game, peserta, item per giliran<br/>satu kelompok dibuat"]
  B --> C["Sesi CREATED muncul di kiosk"]
  C --> D["Pendamping/anak menekan Mulai: RUNNING"]
  D --> E["Papan kelompok: progres bersama"]
  E --> F["Panggil anak sesuai antrean: CALLED lalu READY"]
  F --> G{"Anak menyentuh PLAY?"}
  G -->|"tidak maju"| H["LEWATI dengan PIN; masuk antrean lagi"]
  H --> F
  G -->|"ya"| I["Anak mengerjakan item; teman boleh membantu"]
  I --> J{"Jawaban benar?"}
  J -->|"ya"| K["Progres kelompok bertambah"]
  J -->|"belum"| L["Pesan menyemangati; coba lagi tanpa pengurangan"]
  L --> I
  K --> M["Catat partisipasi anak: giliran, jawaban, benar"]
  M --> N{"Tujuan kelompok tercapai atau item habis?"}
  N -->|"belum"| F
  N -->|"ya"| O["Hasil kelompok + partisipasi tiap anak disimpan"]
  O --> P(["Selesai: layar apresiasi bersama"])
```

### Team Battle (flowchart 13)

```mermaid
flowchart TD
  A(["Mulai: guru merencanakan di dashboard"]) --> B["Pilih game, jumlah tim, item per giliran"]
  B --> C{"Pembagian tim"}
  C -->|"otomatis"| D["Acak / seimbang"]
  C -->|"manual"| E["Guru memindahkan anak antar tim"]
  D --> F["Atur nama dan warna tim; kunci tim"]
  E --> F
  F --> G["Sesi CREATED muncul di kiosk"]
  G --> H["Mulai: RUNNING"]
  H --> I["Giliran bergantian antar tim;<br/>dalam tim bergantian anak"]
  I --> J["CALLED, READY, PLAY, PLAYING"]
  J --> K["Server menilai; poin masuk ke tim;<br/>partisipasi anak dicatat"]
  K --> L{"Item/ronde selesai?"}
  L -->|"belum"| I
  L -->|"ya"| M["Hasil: skor tiap tim + bintang<br/>tanpa label kalah"]
  M --> N["Simpan game_team_scores, game_scores, learning_results"]
  N --> O(["Selesai: layar perayaan semua tim"])
```

## 15.6 Antrean dan giliran

### Metode antrean (diatur guru di `tk_class_settings.queue_method`)

| Metode | Cara kerja | Catatan |
|---|---|---|
| ORDERED | Urutan `class_members.sort_order`, lalu nama | Siswa aktif saja |
| RANDOM | Diacak saat sesi dibuat dan **disimpan** (`turn_no`) | Tidak berubah saat refresh |
| CONTINUE | Mulai dari anak setelah anak terakhir bermain pada sesi TK sebelumnya (daftar diputar) | Semantik tepat: PERLU KONFIRMASI (OD-20) |

Pada Cooperative/Team Battle, metode yang sama menentukan urutan anak **dalam kelompok/tim**; pada Team Battle giliran bergantian antar tim (round-robin).

### Aturan

- Semua peserta dibuat sebagai baris `game_turns` WAITING dengan `turn_no` tetap; urutan tersimpan di database.
- Permainan **tidak mulai otomatis** setelah nama dipanggil; hanya setelah **PLAY**; PLAY aktif hanya setelah pengumuman selesai (atau fallback teks).
- Anak yang sudah bermain tidak dipanggil lagi sebelum semua anak mendapat giliran, kecuali sesi diulang atau ULANGI diizinkan.
- LEWATI → SKIPPED + baris WAITING baru di akhir antrean; hanya lewat mode pendamping.
- Hanya satu giliran aktif (CALLED/READY/PLAYING) per sesi; `turns/next` idempoten.
- Siswa ditambah saat sesi → akhir antrean; dinonaktifkan → gilirannya CANCELLED (event `student.deactivated`).

### Status giliran

```mermaid
stateDiagram-v2
  [*] --> WAITING
  WAITING --> CALLED: giliran dipanggil
  CALLED --> READY: audio selesai atau fallback teks
  READY --> PLAYING: tombol PLAY
  PLAYING --> COMPLETED: item selesai atau waktu habis
  CALLED --> SKIPPED: LEWATI (PIN)
  READY --> SKIPPED: LEWATI (PIN)
  PLAYING --> CANCELLED: batal atau idle melewati batas
  CALLED --> CANCELLED: dibatalkan pendamping
  READY --> CANCELLED: dibatalkan pendamping
  SKIPPED --> WAITING: baris baru di akhir antrean
  CANCELLED --> WAITING: dipanggil ulang (baris baru)
  COMPLETED --> READY: ULANGI (attempt baru)
  COMPLETED --> [*]
```

| Dari | Ke | Pemicu | Syarat |
|---|---|---|---|
| WAITING | CALLED | `turns/next` | Tidak ada giliran aktif lain |
| CALLED | READY | `/ready` | Pengumuman selesai/fallback |
| READY | PLAYING | `/play` | Hanya dari READY |
| PLAYING | COMPLETED | `/finish` | Hasil dihitung server |
| CALLED/READY | SKIPPED | `/skip` | PIN pendamping |
| CALLED/READY/PLAYING | CANCELLED | `/cancel` atau idle | Jawaban parsial tetap tersimpan |
| COMPLETED | READY (baru) | `/replay` | Diizinkan; `attempt_no` + 1 |

### Kondisi khusus

| Kondisi | Penanganan |
|---|---|
| Halaman direfresh | `GET /kiosk/sessions/current` memulihkan giliran aktif; jawaban tersimpan per item |
| Koneksi terputus | Aksi idempoten; kiosk menampilkan status koneksi dan mencoba ulang; PLAYING idle melewati batas (PERLU KONFIRMASI) → CANCELLED |
| Anak tidak maju / batal | Pendamping LEWATI / batalkan |
| Dua perangkat membuka kelas yang sama | Satu sesi aktif; kiosk kedua menampilkan sesi yang sama |
| Token dicabut | 401/403; kiosk menampilkan “hubungi guru” |
| Modul TK_MODE dinonaktifkan Root | Sesi aktif dihentikan; data tetap |

## 15.7 Audio pemanggilan nama (TTS)

| Opsi | Cara kerja | Catatan | Status |
|---|---|---|---|
| Web Speech API | `speechSynthesis` membaca teks pengumuman | Ketersediaan suara Indonesia **berbeda** antar browser/IFP; wajib diuji | REKOMENDASI (default) |
| Rekaman audio | Kalimat tetap + nama anak direkam | Kualitas konsisten; butuh upaya rekam | Lanjutan (TK-16) |
| Layanan TTS eksternal | Backend memanggil penyedia | Biaya dan privasi nama anak perlu dikaji | Tidak untuk MVP |

- Templat: “Sekarang giliran Adik {nama}! Silakan maju ke depan dan tekan tombol Play jika sudah siap.” Pujian: “Hebat sekali, {nama}!”.
- PLAY aktif setelah pengumuman selesai; jika audio gagal: nama tetap tampil besar, tombol **ulangi suara**, permainan tetap dapat dilanjutkan. Tidak diasumsikan semua IFP memiliki voice engine yang sama.
- Pada Cooperative/Team Battle audio memanggil anak yang mendapat giliran, dan menyebut nama tim bila relevan.

## 15.8 Permainan, penilaian, dan hasil

| Hal | Rancangan |
|---|---|
| Permainan | Interaksi sentuh; jawaban dikirim per item; server menilai dan mencatat durasi; kunci jawaban tidak dikirim; timer opsional dan longgar |
| Bintang (REKOMENDASI, OD-22) | Selalu ≥ 1 bintang; ≥ 50% benar → 2; ≥ 80% → 3 |
| Individual | Rekap: nama, game, jumlah soal, benar, salah, bintang, pesan positif; tombol ULANGI (bila diizinkan) dan LANJUTKAN |
| Cooperative | Progres kelompok (“Kita sudah menyelesaikan 8 dari 10!”); hasil kelompok di `game_team_scores`; partisipasi tiap anak di `game_scores` |
| Team Battle | Skor tim = jumlah poin giliran anggota (OD-14 untuk tim tak seimbang); tiap tim mendapat bintang; tim dengan poin tertinggi dirayakan tanpa menyebut tim lain “kalah”; seri = “Seri!” |
| Partisipasi | Jumlah giliran, item dijawab, benar — mengikuti anak ke profilnya |
| Leaderboard | **Tidak ada** peringkat antar anak; tidak menampilkan hasil anak lain |
| Penyimpanan | `game_scores` (per giliran/anak), `game_team_scores`, `game_results` (sesi), `learning_results` lewat event `game.finished` |

Pemetaan `learning_results`: Individual → INDIVIDUAL/PERFORMANCE; Cooperative & Team Battle → per anak INDIVIDUAL/PARTICIPATION + per kelompok/tim GROUP/PERFORMANCE (`team_id`).

## 15.9 Template dan konten TK

- Template mengikuti katalog bagian 14.3; urutan implementasi TK: **Guess the Picture dan Match It!** dahulu (REKOMENDASI), lalu Sorting Game, Arrange It!, Puzzle Edukasi (OD-25).
- Contoh kategori (mapel awal): Matematika (angka, bentuk, pola), Bahasa Inggris (warna, hewan, angka), IPAS (hewan, tumbuhan, lingkungan). Konten final TK Al Kautsar: **Menunggu observasi mitra**.
- Guru mengaktifkan/menonaktifkan game per kelas lewat `tk_class_games`.

## 15.10 Dashboard guru untuk TK (submenu kontekstual)

Tidak menambah menu utama (bagian 19.3). Fitur TK berada di **Kelas Saya → Sesi TK** dan **Game Center → TK**:

| Submenu | Isi |
|---|---|
| Ringkasan kelas TK | Anak terdaftar, sudah/belum bermain, jumlah sesi, rata-rata hasil, aktivitas terakhir |
| Sesi TK | Rencana sesi (3 mode), status sesi, ulang/akhiri |
| Antrean dan pengaturan | Metode antrean, audio, ULANGI, game aktif, jumlah soal, tingkat kesulitan |
| Kiosk | Buat/cabut/rotasi tautan, PIN pendamping |
| Perkembangan anak | Riwayat, benar/salah, tren, kompetensi dikuasai/perlu latihan (ambang: OD-22) |
| Perkembangan kelas | Per kategori (warna, angka, hewan, buah, mencocokkan, mengelompokkan) |
| Catatan observasi | Opsional; terpisah dari hasil otomatis; opsi bagikan ke wali |

## 15.11 Keamanan dan privasi anak (TK)

| Kebutuhan | Penerapan |
|---|---|
| Data pribadi minimal | Kiosk hanya menampilkan nama panggilan anak yang sedang giliran; tanpa daftar anak atau data pribadi |
| Akses publik terbatas | Hanya `/kiosk/*`; tidak dapat mengubah data siswa; tanpa akses dashboard/admin |
| Token | Acak, hash, tampil sekali, rate limit, cabut/rotasi |
| Guru | Hanya kelas yang ditugaskan; Root tetap Full Access (Revisi 01) |
| Wali murid | Hanya melihat anak terhubung (bagian 17) |
| Audit | Perubahan daftar siswa, pengaturan kiosk/TK, token, tindakan pendamping |
| Tidak mempermalukan anak | Tanpa leaderboard/label kalah; pesan positif |
| Izin data anak dan media | Menunggu izin mitra (OD-13, OD-26) |

# 16. Student Quick Access (SD/SMP)

Menggantikan login username/password siswa Revisi 02. **Tanpa email dan password bukan berarti tanpa autentikasi**: Quick Access menghasilkan **sesi terautentikasi di backend** (`student_sessions` + token `scope=student`). Siswa TK tidak memakai fitur ini (mereka memakai TK Kiosk).

## 16.1 Konfigurasi sekolah

Admin Sekolah mengaktifkan satu atau beberapa metode (`school_settings`, dalam batas yang ditetapkan Root di `system_settings`).

| Kunci `school_settings` | Isi | Default (REKOMENDASI) |
|---|---|---|
| `student_access.methods` | Subset dari `NAME`, `ROLL_NUMBER`, `UNIQUE_CODE` | `["UNIQUE_CODE"]` (OD-34) |
| `student_access.require_school_code` | Minta kode sekolah bila URL tidak spesifik sekolah | `true` |
| `student_access.session_ttl_minutes` / `idle_minutes` | Masa berlaku dan idle sesi | dalam batas Root (OD-34) |
| `student_access.max_attempts` / `lock_minutes` | Pembatasan percobaan | dalam batas Root |

| Metode | Identitas yang diminta | Aturan keamanan |
|---|---|---|
| Nama siswa | Kode kelas + nama | Nama **tidak** unik tanpa konteks kelas; cocok persis dalam satu kelas; bila lebih dari satu kecocokan → wajib nomor absen; selalu ada konfirmasi identitas |
| Nomor absen | Kode kelas + nomor absen (+ nama depan sebagai konfirmasi bila diaktifkan) | Nomor absen hanya bermakna dalam konteks kelas (`class_members.roll_number`) |
| Kode unik | Kode siswa (± kode sekolah) | Acak ≥ 8 karakter, tanpa karakter ambigu, hash, tidak dapat ditebak; dapat dirotasi/dicabut |

## 16.2 Alur akses (flowchart 7)

```mermaid
flowchart TD
  A(["Mulai: siswa membuka Student Access"]) --> B{"Sekolah diketahui dari URL?"}
  B -->|"tidak"| C["Masukkan kode sekolah"]
  B -->|"ya"| D
  C --> D["Sistem menampilkan metode yang diaktifkan sekolah"]
  D --> E["Siswa memilih metode identifikasi"]
  E --> F["Masukkan identitas<br/>kode kelas + nama / nomor absen, atau kode unik"]
  F --> G["POST identify: validasi di backend"]
  G --> H{"Identitas sesuai sekolah dan kelas?"}
  H -->|"tidak"| I["Pesan umum: tidak dikenali<br/>hitung percobaan"]
  I --> J{"Batas percobaan terlampaui?"}
  J -->|"ya"| K(["Dikunci sementara"])
  J -->|"tidak"| E
  H -->|"ya"| L["Tampilkan konfirmasi identitas<br/>nama depan + kelas saja"]
  L --> M{"Siswa menekan: Ini aku?"}
  M -->|"bukan"| E
  M -->|"ya"| N["Backend membuat student_sessions<br/>token scope student + masa berlaku"]
  N --> O["Student Dashboard"]
  O --> P{"Keluar / sesi berakhir / dicabut?"}
  P -->|"ya"| Q(["Sesi diakhiri"])
  P -->|"tidak"| O
```

## 16.3 Aturan keamanan

| Aturan | Penerapan |
|---|---|
| Identitas sesuai sekolah dan kelas | Pencarian selalu dibatasi `school_id` + kelas; tidak ada pencarian nama lintas kelas/sekolah |
| Tidak membocorkan data | Respons gagal seragam; tidak pernah mengembalikan daftar nama; konfirmasi hanya nama depan + kelas |
| Pembatasan percobaan | Rate limit per IP dan per identitas (`student_access_attempts`) + lockout sementara; persisten (tahan restart) |
| Masa berlaku sesi | `expires_at` + idle timeout; logout; dicabut saat siswa nonaktif/pindah/kode dirotasi |
| Hak akses | `scope=student` hanya data siswa itu; tanpa dashboard administratif; tidak melihat siswa lain |
| Perangkat bersama | Sesi singkat, tombol keluar jelas, tidak menyimpan kode di perangkat |
| Kode | Hash; tampil sekali kepada penerbit; rotasi/cabut oleh Admin/guru kelas |
| Audit | Penerbitan/rotasi/pencabutan kode dan lockout dicatat |

Risiko yang diterima (REKOMENDASI untuk dikonfirmasi): metode **nama/nomor absen** lebih lemah daripada kode unik karena teman sekelas dapat menebak; mitigasi: kode kelas tidak publik, rate limit, konfirmasi identitas, masa sesi pendek, serta hak akses siswa yang kecil. Sekolah yang membutuhkan keamanan lebih kuat dapat mengaktifkan hanya kode unik (OD-34).

## 16.4 Komponen teknis

- **M01** memiliki `student_access_codes`, `student_sessions`, `student_access_attempts`; **M03** memiliki `classes.class_code` dan `class_members.roll_number`; **M02** menyimpan konfigurasi.
- Endpoint: bagian 13.2 (Student Quick Access). Frontend: rute `/student/access` (PJ A6, desain A7).
- Siswa SD/SMP memiliki baris `users` (`auth_method=QUICK_ACCESS`, tanpa password) agar audit dan relasi konsisten; tidak ada kredensial yang dapat dipakai login password.

# 17. Parent Portal (M12)

Wali murid memiliki **akun mandiri** (role `PARENT`) dan hanya dapat **melihat** perkembangan anak yang telah terhubung dan terverifikasi. Akun wali murid **berbeda** dari akun siswa dan akun guru.

## 17.1 Prinsip

| Prinsip | Penerapan |
|---|---|
| Akun mandiri | `users` role PARENT, `school_id` NULL; profil di `parents` |
| Relasi many-to-many | `parent_student_links`: satu wali ↔ banyak anak, satu anak ↔ banyak wali |
| Hanya anak terverifikasi | Query selalu `student_id ∈ links VERIFIED`; modul PARENT_PORTAL sekolah anak aktif |
| Hanya-baca | Tidak ada endpoint ubah nilai/materi/data akademik/hasil |
| Data sesuai jenjang | TK: aktivitas, partisipasi, kompetensi dasar; SD/SMP: nilai, kuis, tugas, aktivitas, mapel |
| Privasi | Kode tidak langsung membuka data pribadi; tidak ada data anak lain; catatan guru hanya yang dibagikan |

## 17.2 Registrasi wali murid (flowchart 8)

```mermaid
flowchart TD
  A(["Mulai: wali murid"]) --> B["Buka halaman registrasi"]
  B --> C["Isi nama, email atau nomor HP, password"]
  C --> D["Akun PARENT PENDING dibuat"]
  D --> E["Kirim verifikasi kontak<br/>email: tautan/kode (MVP); HP: OTP bila tersedia"]
  E --> F{"Kontak terverifikasi?"}
  F -->|"belum / kedaluwarsa"| G["Kirim ulang (dibatasi)"]
  G --> E
  F -->|"ya"| H["Akun ACTIVE"]
  H --> I["Login"]
  I --> J["Masukkan kode penghubung anak"]
  J --> K(["Lanjut ke penghubungan anak (17.3)"])
```

Verifikasi lewat email dipakai pada MVP (REKOMENDASI); verifikasi HP/OTP bergantung layanan pengiriman dan biaya (**PERLU KONFIRMASI**, OD-27). Lupa password: lewat kontak terverifikasi.

## 17.3 Penghubungan wali murid dengan anak (flowchart 9)

Kode dibuat oleh **sekolah (Admin) atau guru** sesuai kewenangan, untuk satu siswa.

```mermaid
flowchart TD
  A(["Mulai: Admin atau Guru menerbitkan kode"]) --> B["Pilih siswa; terbitkan Parent Linking Code<br/>acak, hash, masa berlaku, batas pakai"]
  B --> C["Kode ditampilkan sekali; diserahkan ke wali"]
  C --> D["Wali login lalu memasukkan kode"]
  D --> E["POST preview: validasi kode"]
  E --> F{"Kode valid, belum kedaluwarsa, belum dicabut?"}
  F -->|"tidak"| G["Pesan umum + hitung percobaan"]
  G --> H{"Batas percobaan terlampaui?"}
  H -->|"ya"| I(["Dikunci sementara"])
  H -->|"tidak"| D
  F -->|"ya"| J["Pratinjau minimal: inisial + jenjang"]
  J --> K{"Wali menekan: Hubungkan?"}
  K -->|"tidak"| L(["Batal"])
  K -->|"ya"| M{"Sekolah mewajibkan persetujuan?"}
  M -->|"ya"| N["Relasi PENDING; Admin/guru menyetujui"]
  M -->|"tidak"| O["Relasi VERIFIED"]
  N --> O
  O --> P["Kode USED (atau used_count bertambah)<br/>audit tercatat"]
  P --> Q(["Wali dapat melihat perkembangan anak"])
```

| Ketentuan kode | Rancangan (REKOMENDASI; OD-28) |
|---|---|
| Format | ≥ 8 karakter acak, alfabet tanpa karakter ambigu |
| Penyimpanan | Hash; tampil sekali kepada penerbit |
| Masa berlaku | Ada (`expires_at`; usulan beberapa hari); dapat dicabut kapan saja |
| Batas pakai | Default 1 kali (`max_uses`); untuk wali kedua diterbitkan kode baru |
| Pratinjau | Tanpa informasi pribadi lengkap; data lengkap hanya setelah VERIFIED |
| Persetujuan | Opsi sekolah: `parent_link.require_approval` (default: tidak) |
| Pemutusan | Wali dapat mengajukan putus; sekolah/Root dapat mencabut (status REVOKED) |
| Riwayat | Status relasi/kode + `audit_logs` (tidak ada tabel baru) |
| Penerbit | Admin Sekolah dan guru kelas bila `parent_link.teacher_can_issue` = true (OD-28) |

## 17.4 Dashboard wali murid (mobile-first)

Bottom navigation lima menu; satu kolom; kartu ringkasan; tombol besar; hindari tabel lebar.

| Menu | Isi |
|---|---|
| Beranda | Ringkasan aktivitas dan perkembangan, aktivitas terbaru, informasi penting (catatan dibagikan guru, status kode/relasi) |
| Anak Saya | Daftar anak terhubung, identitas dan kelas, pengalih profil bila lebih dari satu anak |
| Aktivitas | Riwayat permainan, riwayat kuis, materi yang telah diselesaikan |
| Perkembangan | Per mapel, riwayat hasil evaluasi, grafik, catatan guru yang dibagikan |
| Profil | Data wali, pengaturan akun, pengelolaan relasi anak |

| Jenjang anak | Yang ditampilkan |
|---|---|
| TK | Aktivitas, partisipasi permainan (Individual/Cooperative/Team Battle), perkembangan kompetensi dasar; tanpa peringkat |
| SD/SMP | Nilai, kuis, tugas, aktivitas, perkembangan per mapel |

## 17.5 Keamanan Parent Portal

- Verifikasi relasi: seluruh endpoint `/parent/children/:studentId/*` memeriksa `studentId ∈ link VERIFIED` (404 jika bukan).
- Rate limit pada registrasi, verifikasi kontak, preview/penautan kode; lockout sementara.
- Kode dilindungi (hash, kedaluwarsa, cabut); data anak tidak ditampilkan publik.
- Notifikasi wali (`parent_notifications`) adalah **Tahap Lanjutan**.
- Kebijakan retensi data anak dan izin penggunaan data: OD-30 dan OD-13.

# 18. Lisensi dan Platform Administration (M13)

Persiapan komersial multi-tenant SaaS. **Versi PBL hanya membangun kesiapan arsitektur dan pengelolaan lisensi — tidak ada pembayaran online, payment gateway, invoice, transaksi, atau penagihan otomatis** (BR-NEW-36).

## 18.1 Struktur

| Konsep | Tabel | Keterangan |
|---|---|---|
| Katalog modul | `school_modules` | Kode modul, nama, `is_core` |
| Paket layanan | `subscription_plans` + `plan_modules` | Paket dan modul bawaan; `limits` (JSON) untuk batas penggunaan masa depan; **tanpa harga** |
| Lisensi sekolah | `school_subscriptions` | `plan_id`, `status` (TRIAL / ACTIVE / SUSPENDED / EXPIRED / CANCELLED), `starts_at`, `ends_at`, `notes` |
| Aktivasi modul | `school_module_access` | `is_enabled` per sekolah-modul; diubah hanya oleh Root |

Modul yang dapat diaktifkan per sekolah (REKOMENDASI kode):

| Kode | Mencakup | Inti? |
|---|---|---|
| `CORE` | M01, M02, M03, M04, M05, M13, laporan dasar, IFP dasar | Ya (tidak dapat dinonaktifkan) |
| `INTERACTIVE` | M06 aktivitas interaktif | Tidak |
| `ASSESSMENT` | M09 kuis dan penugasan | Tidak |
| `GAME_CENTER` | M07 + M08 mode STANDARD | Tidak |
| `TK_MODE` | Kanal TK_KIOSK (3 mode TK) | Tidak |
| `PARENT_PORTAL` | M12 | Tidak |
| `ADVANCED_REPORTS` | Analitik lanjutan (Tahap Lanjutan) | Tidak |

## 18.2 Aktivasi modul oleh Root (flowchart 17)

```mermaid
flowchart TD
  A(["Mulai: Root"]) --> B["Pilih sekolah"]
  B --> C["Tetapkan / ubah paket dan lisensi<br/>status, masa berlaku"]
  C --> D["Modul bawaan paket diterapkan ke school_module_access"]
  D --> E{"Ubah modul tertentu?"}
  E -->|"aktifkan"| F["is_enabled = true"]
  E -->|"nonaktifkan"| G{"Modul inti?"}
  G -->|"ya"| H(["Ditolak: modul inti"])
  G -->|"tidak"| I["Konfirmasi + re-autentikasi"]
  I --> J["is_enabled = false<br/>data historis TIDAK dihapus"]
  F --> K["Audit log: aktor, sekolah, modul, sebelum/sesudah"]
  J --> K
  K --> L["Event school.module_changed"]
  L --> M["Sesi aktif modul dihentikan; cache dibatalkan"]
  M --> N(["Selesai"])
```

## 18.3 Efek status lisensi dan modul (REKOMENDASI; OD-29)

| Kondisi | Efek |
|---|---|
| Lisensi TRIAL/ACTIVE (belum lewat `ends_at`) | Semua modul aktif beroperasi |
| EXPIRED / SUSPENDED / CANCELLED | Fitur modul non-inti dibatasi; pengguna dapat melihat data historis baca-saja; Root tetap mengelola; **tidak ada penghapusan data** |
| Modul dinonaktifkan | Endpoint membuat/menjalankan fitur → `MODULE_DISABLED`; menu disembunyikan; hasil historis tetap baca-saja |
| Modul diaktifkan kembali | Fitur dan data lama langsung kembali |
| Sekolah `schools.status` ≠ ACTIVE | Akses pengguna sekolah ditutup (BR-026), terlepas dari lisensi |

Lisensi tidak pernah memberi akses lintas tenant (BR-NEW-18). Batas penggunaan (jumlah siswa/guru/storage) disimpan di `limits` tetapi **belum ditegakkan** pada versi PBL (Tahap Lanjutan).

## 18.4 Konfigurasi global dan audit

- `system_settings`: konfigurasi global, media/CDN, integrasi, batas pengaturan Quick Access yang boleh diubah sekolah.
- `audit_logs`: seluruh aksi sensitif Root dan aksi penting sekolah (aktor, peran, sekolah target, sebelum/sesudah, IP).
- Fasad `/admin/*` (bagian 13.2) hanya Root; non-Root mendapat 403.

# 19. Rancangan UI/UX

## 19.1 Gaya dan prinsip

| Aspek | Rancangan (dibuat A7, direview A5/A6) |
|---|---|
| Gaya | Modern, ramah anak, bersih, konsisten, tidak terlalu ramai, mudah digunakan |
| Warna | Biru tua `#1F3864` (navigasi/judul), biru `#2E75B6` (aksi utama), biru muda `#DEEAF6` (latar), aksen hijau/kuning untuk status; kontras cukup; warna tim selalu disertai ikon/label |
| Tipografi | Sans-serif mudah dibaca; ukuran dasar lebih besar pada IFP |
| Komponen | Tailwind CSS + token `@theme`; komponen reusable: tombol besar, kartu ringkasan, bottom nav, sidebar, timer, kartu game, modal, toast |
| Ilustrasi | Ramah anak untuk TK/SD; lebih netral untuk SMP; aset oleh A7 dengan lisensi jelas |

## 19.2 Responsif berdasarkan konteks (bukan sekadar mengecilkan desktop)

| Konteks | Pola | Navigasi | Data |
|---|---|---|---|
| **HP** (Guru, Wali — mobile-first) | Satu kolom, kartu ringkasan, form sederhana, tombol besar | **Bottom navigation** (5 menu) | Daftar kartu; hindari tabel lebar; detail di halaman sendiri |
| **Laptop** (Root, Admin, Guru) | Area kerja luas | **Sidebar ringkas** | Tabel + filter, dashboard statistik |
| **IFP** (TK Kiosk, mode kelas) | Layar penuh, interaksi permainan | Minim; tombol Beranda/Kembali besar | Teks minimal, ikon dan gambar besar, **audio** |
| Perangkat siswa | Responsif ringan | Bar atas sederhana | Kartu tugas dan permainan |

Setiap konteks dirancang sendiri: tampilan HP disusun dari awal (mobile-first), lalu diperluas ke laptop; IFP memakai layout dan komponen khusus.

## 19.3 Dashboard Guru (mobile-first, 5 menu)

| Menu | Isi | Submenu kontekstual |
|---|---|---|
| Beranda | Ringkasan kelas, aktivitas terbaru, informasi tugas, ringkasan perkembangan | — |
| Kelas Saya | Daftar kelas, daftar siswa, profil siswa | **Sesi TK**, antrean, Kiosk, kode penghubung wali (sesuai kewenangan) |
| Pembelajaran | Materi, aktivitas interaktif, soal, kuis, evaluasi | — |
| Game Center | Permainan individual, multiplayer, Team Battle, pengelolaan sesi, pengaturan tim, library game | **TK: Individual, Cooperative, Team Battle** |
| Laporan | Hasil individu, hasil kelas, perkembangan siswa, rekap permainan, hasil evaluasi | Catatan perkembangan (bagikan ke wali) |

```text
HP - Dashboard Guru (Beranda)          Laptop - Dashboard Guru
+--------------------------------+     +------+---------------------------------------+
| TIRTANUSA      Kelas: TK-A   (o) |     | Menu | Beranda                               |
+--------------------------------+     |------|---------------------------------------|
| [ 18 anak ] [ 12 sudah main ]  |     | Beranda  | [Ringkasan]  [Aktivitas terbaru]  |
| [ Sesi hari ini: Kooperatif ]  |     | Kelas Saya| tabel siswa + filter + grafik    |
| Aktivitas terbaru              |     | Pembelaj. |                                   |
|  - Alya menyelesaikan Hewan    |     | Game Ctr  |                                   |
|  - Kuis Pecahan dikumpulkan    |     | Laporan   |                                   |
| [ Mulai Sesi TK ]              |     +------+---------------------------------------+
+--------------------------------+
|Beranda|Kelas|Belajar|Game|Lapor|     <- bottom navigation (HP)
+--------------------------------+
```

## 19.4 Dashboard Wali Murid (mobile-first, 5 menu)

```text
HP - Wali Murid (Beranda)              HP - Anak Saya
+--------------------------------+     +--------------------------------+
| Halo, Ibu Sari          (o)    |     | Anak Saya                      |
| Anak: [ Alya TK-A v ]          |     | ( Alya  - TK A )   >           |
+--------------------------------+     | ( Raka  - SD 3B )  >           |
| Ringkasan minggu ini           |     | + Hubungkan anak (kode)        |
|  Aktivitas: 5   Bintang: 12    |     +--------------------------------+
| Perkembangan                   |
|  Angka   [#####-]  Warna [####]|
| Catatan guru (dibagikan)       |
|  "Alya makin berani menjawab"  |
+--------------------------------+
|Beranda|Anak|Aktivitas|Kembang|Profil|
+--------------------------------+
```

Wali murid hanya-baca; tampilan sederhana, bukan dashboard administrator.

## 19.5 TK Kiosk (IFP)

Halaman: **Halaman pembuka → Pemilihan permainan / sesi siap → Pemanggilan nama → Tombol PLAY → Permainan → Hasil → Anak berikutnya → Semua anak selesai**.

```text
Pemanggilan nama                       Menunggu PLAY
+----------------------------------+   +----------------------------------+
|  [ ilustrasi ceria ]             |   |                                  |
|                                  |   |             A L Y A              |
|        Giliran:  A L Y A         |   |                                  |
|   "Silakan maju ke depan..."     |   |        [  >  PLAY  ]  (besar)    |
|   [ (o) Ulangi suara ]           |   |        PLAY aktif setelah suara  |
+----------------------------------+   +----------------------------------+

Hasil                                  Cooperative / Team Battle
+----------------------------------+   +----------------------------------+
|     Hebat sekali, Alya!          |   | Tim Merah ***   Tim Biru ***     |
|     * * *   8 benar dari 10      |   | Giliran: Raka (Tim Biru)         |
|  [ ULANGI ]      [ LANJUTKAN ]   |   | Progres bersama [########--]     |
+----------------------------------+   +----------------------------------+
```

Tombol LEWATI/Batalkan tidak tampil bagi anak; hanya melalui mode pendamping (PIN).

## 19.6 Student Quick Access dan Dashboard Siswa

```text
Student Access                         Konfirmasi
+------------------------------+       +------------------------------+
| Kode sekolah: [ ______ ]     |       | Apakah kamu  "Raka" - 5B ?   |
| Masuk dengan:                |       |  [ Bukan ]       [ Ini aku ] |
|  (o) Kode unik  ( ) Nomor absen |    +------------------------------+
|  ( ) Nama                    |
| [ Lanjut ]                   |
+------------------------------+
```

## 19.7 Daftar halaman per role

Prioritas: **P1** wajib MVP, **P2** MVP tahap akhir, **P3** lanjutan.

| Role | Halaman | Prioritas | PJ |
|---|---|---|---|
| Root | Dashboard; Manajemen sekolah; Validasi sekolah; Manajemen pengguna; Pengaturan sistem; Audit log | P1 | A5 |
| Root | Manajemen konten; **Manajemen modul**; **Lisensi** | P1 | A5 |
| Admin Sekolah | Dashboard; Profil sekolah; Kelas; Guru; Siswa; Validasi pendaftaran; Konfigurasi sekolah (Quick Access) | P1 | A5 |
| Admin Sekolah | Laporan sekolah; Kode penghubung wali; Kiosk TK | P1/P2 | A5 |
| Guru | Beranda; Kelas Saya; Pembelajaran; Game Center; Laporan (+ submenu TK) | P1 | A5 (+ A6 sesi live/TK) |
| Siswa | Student Quick Access; Student Dashboard; Materi; Aktivitas; Game Center; Kuis; Hasil belajar | P1 | A6 |
| Wali Murid | Registrasi; Login; Penghubungan anak; Beranda; Anak Saya; Aktivitas; Perkembangan; Profil | P1 | A5 |
| TK Kiosk | Halaman pembuka; Pemilihan permainan; Pemanggilan nama; Tombol PLAY; Permainan; Hasil; Anak berikutnya; Semua anak selesai | P1 | A6 (desain A7) |
| IFP (guru-login) | Tampilan kelas; Pemilihan materi; Media player; Aktivitas interaktif; Diagnostik perangkat | P1/P2 | A6 |

## 19.8 Alur navigasi

| Role | Alur utama |
|---|---|
| Root | Login → Dashboard → Validasi sekolah → Manajemen sekolah → Lisensi/Modul → Pengguna → Audit |
| Admin | Login → Dashboard → Validasi guru → Kelas → Siswa (+ kode) → Konfigurasi → Laporan |
| Guru | Login → Beranda → Kelas Saya → (Sesi TK) / Pembelajaran → Game Center → Laporan |
| Siswa | Student Access → Konfirmasi → Dashboard → Materi/Kuis/Game → Hasil |
| Wali | Registrasi → Verifikasi → Login → Hubungkan anak → Beranda → Anak Saya → Perkembangan |
| TK Kiosk | Buka tautan → Pilih game/sesi → Panggil nama → PLAY → Bermain → Hasil → Berikutnya → Selesai |

## 19.9 Panduan IFP dan Tailwind

- Tombol besar, jarak longgar, tanpa hover, alternatif tap untuk drag-and-drop, navigasi dangkal, audio dengan kontrol besar, layar penuh; **nilai pasti** (ukuran target sentuh, teks, breakpoint layar besar) ditetapkan dari **uji perangkat IFP nyata**, bukan asumsi (**Menunggu observasi mitra** untuk detail perangkat).
- Tailwind: token di `@theme`; `IFPLayout` menandai mode (`data-ui="ifp"`) yang menaikkan skala teks dan target sentuh; mobile-first memakai breakpoint `sm` dan seterusnya; Tailwind dikompilasi saat build (bukan Play CDN) — bagian 23.2.

# 20. Struktur Repository

## 20.1 Monorepo GitHub

```text
TIRTANUSA_Interactive-Learning-Platform/
├── frontend/                 # React 19 + Vite + TypeScript + Tailwind
├── backend/                  # NestJS (modular monolith)
├── docs/                     # dokumen, kontrak API/WS, ERD, panduan
├── .github/                  # workflows, pull_request_template.md, CODEOWNERS
├── README.md
└── .gitignore
```

## 20.2 Backend

```text
backend/src/
├── main.ts, app.module.ts
├── common/        # guards (jwt, roles, module, license, confirm-action), scope, audit, pipes, filters
├── config/
├── modules/
│   ├── identity/        # M01: auth, users, roles, student-access/, kiosk/, contact-verification/
│   ├── school/          # M02
│   ├── academic/        # M03: classes, students, subjects, parent-link/
│   ├── content/         # M04
│   ├── media/           # M05
│   ├── interactive/     # M06
│   ├── game-library/    # M07: templates, games, questions, tk-class-games
│   ├── live-session/    # M08: sessions, teams, turns (tk-turn/), scoring, gateway/
│   ├── assessment/      # M09: quizzes, assignments
│   ├── report/          # M10: results, observations, progress
│   ├── ifp/             # M11: controller /kiosk/* (tipis)
│   ├── parent-portal/   # M12
│   └── platform-admin/  # M13: audit, settings, licensing, modules, controller /admin/*
└── database/            # migrations/, seeds/ (roles, levels, mapel awal, modul, paket)
```

## 20.3 Frontend

```text
frontend/src/
├── router/              # rute + guard per konteks: /root /admin /teacher /student /parent /ifp /tk
├── stores/              # Pinia: auth, student-session, parent, session, game
├── api/  realtime/      # klien REST dan Socket.IO
├── layouts/             # DashboardLayout (sidebar), MobileLayout (bottom nav), StudentLayout, IFPLayout
├── views/               # root/ admin/ teacher/ student/ parent/ ifp/ tk-kiosk/
├── components/          # ui/ (BaseButton, BaseCard, BottomNav...), game/, activity/, media/
└── styles/              # main.css (@import tailwindcss, @theme), ifp.css
```

# 21. Pembagian Tugas 7 Anggota

Pembagian ini **rekomendasi awal** (dapat disesuaikan di rapat tim). Peran anggota tidak berubah dari Revisi 02 (bagian 1.1); paket kerja (WP) disusun ulang untuk 13 modul dan fitur Revisi 03. Prinsip: setiap modul punya PJ; jalur kritis (auth/tenant/scope, Quick Access, kiosk, Game Center real-time, hosting) dipegang anggota yang sesuai; tidak ada fitur baru yang dibebankan ke satu orang; Anggota 7 memegang output terstruktur dan terukur serta tidak menjadi satu-satunya PJ fitur inti.

## 21.1 Peran dan modul

| Anggota | Nama | Peran | Modul / fokus Revisi 03 |
|---|---|---|---|
| 1 (Ketua) | Devanno | Project Manager / System Analyst | Prioritas, timeline, desain DB, hosting dan CI/CD, review PR, integrasi dan konsistensi dokumen |
| 2 | Amin | Backend: Identity & School | M01 (auth, **Student Quick Access**, **kiosk TK**), M02, M03 (termasuk profil siswa TK tanpa akun), M13 (lisensi dan modul), scope guard |
| 3 | Alex | Backend: Game Center & Real-Time | M07, M08 (sesi SD/SMP, **TK Individual/Cooperative/Team Battle**, antrean, skor) |
| 4 | Mifta | Backend: Content & Assessment | M04, M05, M09, M10, **M12 Parent Portal**, audit/rate limit/hardening, validasi dan testing API |
| 5 | Annissa | Frontend: Dashboard | Dashboard Root/Admin; **Dashboard Guru mobile-first**; **Parent Portal UI**; builder; submenu TK |
| 6 | Isna | Frontend: Student & Game UI | **Student Quick Access UI**, aplikasi siswa, Game UI, host panel, **TK Kiosk UI**, IFP UI, M06 (aktivitas interaktif) |
| 7 | Rima | UI/UX, Multimedia & QA | Desain mobile-first/IFP/TK, design system, aset dan audio, konten contoh 3 mapel, test case, QA, dokumentasi |

## 21.2 Matriks paket kerja

| WP | Pekerjaan | Modul | PJ | Pendukung | Dependensi | Kesulitan | Kriteria selesai |
|---|---|---|---|---|---|---|---|
| WP01 | Requirement, scope, backlog, standar coding | Semua | A1 | A2–A7 | — | Sedang | Backlog MVP disetujui tim |
| WP02 | Monorepo, lint, CI dasar, branch protection | — | A1 | A4 | WP01 | Rendah | Semua anggota dapat menjalankan proyek |
| WP03 | Desain database + ERD final | Semua | A1 | A2, A3, A4 | WP01 | Sedang | ERD 6 domain + kamus direview |
| WP04 | Migrasi awal + seed (roles, jenjang, mapel awal, modul, paket) | Common | A1 | A2 | WP03 | Sedang | Migrasi jalan di DB bersih; seed terisi |
| WP05 | UI/UX + design system (mobile-first guru/wali, IFP/TK) | Desain | A7 | A5, A6 | WP01 | Sedang | Mockup P1 disetujui; token Tailwind |
| WP06 | M01 auth, JWT, refresh, `roles`, RBAC | M01 | A2 | A1 | WP04 | Tinggi | Test auth/role lulus |
| WP07 | Scope guard (tenant/student/parent/kiosk) + registrasi sekolah | M01, M02 | A2 | A1, A4 | WP06 | Tinggi | T-TEN, T-ROOT lulus |
| WP08 | M03 Academic: kelas, mapel dinamis, profil siswa (TK tanpa akun), penugasan | M03 | A2 | A4 | WP07 | Sedang | CRUD + izin guru terscope lulus |
| WP09 | Student Quick Access (BE): kode, sesi, lockout | M01 | A2 | A4 | WP07, WP08 | Tinggi | T-QA lulus |
| WP10 | Audit, rate limit, hardening, konfirmasi aksi, fasad `/admin` | M13, Common | A4 | A2 | WP06 | Sedang | Checklist keamanan; audit sensitif tercatat |
| WP11 | Lisensi, paket, aktivasi modul + `ModuleGuard`/`LicenseGuard` | M13 | A2 | A1 | WP08 | Sedang | T-LIC lulus; data historis tetap |
| WP12 | Kiosk TK: token, kiosk session, PIN pendamping, `KioskGuard` | M01, M11 | A2 | A3 | WP08 | Tinggi | T-TK-01…03, token cabut/rotasi lulus |
| WP13 | M04 Content API + seed materi awal Matematika/B. Inggris/IPAS | M04 | A4 | A7 (konten) | WP08 | Sedang | Materi per mapel tersimpan; status publikasi |
| WP14 | M05 Media API + storage/CDN | M05 | A4 | A1 | WP08, OD-08 | Tinggi | Upload via CDN berhasil |
| WP15 | M06 aktivitas interaktif: skema + player | M06 | A6 | A4 | WP13 | Sedang | Aktivitas matching berjalan di web dan IFP |
| WP16 | M09 Assessment + `assignments` | M09 | A4 | A5, A6 | WP13 | Sedang | Skor otomatis benar |
| WP17 | M10 Report: `learning_results`, observasi, progres | M10 | A4 | A2 | WP16, WP21–23 | Sedang | Laporan cocok dengan sumber |
| WP18 | M12 Parent Portal (BE): registrasi, verifikasi, pemakaian kode, `/parent/*` | M12 | A4 | A2 | WP06, WP08 | Tinggi | T-PAR lulus (anak lain tidak terlihat) |
| WP19 | M07 library: template, game, soal, `tk_class_games` | M07 | A3 | A4 | WP08 | Sedang | Quiz Battle/Match It!/Guess the Picture tersimpan |
| WP20 | M08 sesi STANDARD: PIN, lobby, Socket.IO, multiplayer | M08 | A3 | A2 | WP19; verifikasi WS | Tinggi | 10+ peserta di lobby |
| WP21 | Scoring, timer server, leaderboard, Team Battle SD/SMP, hasil | M08 | A3 | A1 | WP20 | Tinggi | T-GAME lulus |
| WP22 | TK Individual (BE): antrean, giliran, state machine, `/kiosk/*` | M08, M11 | A3 | A2 | WP12, WP19 | Tinggi | T-TK Individual lulus |
| WP23 | TK Cooperative + Team Battle (BE): rencana sesi, tim, giliran per tim, skor | M08 | A3 | A4 | WP22 | Tinggi | T-TK Coop/Team lulus |
| WP24 | Shell frontend + halaman Root/Admin (termasuk modul, lisensi, audit) | UI | A5 | A7 | WP05, WP06, WP11 | Sedang | Alur registrasi–validasi–modul end-to-end |
| WP25 | Dashboard Guru mobile-first (5 menu) + materi/kuis/laporan + submenu TK | UI | A5 | A7 | WP13, WP16, WP17 | Tinggi | Guru membuat materi/kuis dan melihat laporan dari HP |
| WP26 | Game/quiz builder UI + rencana sesi TK + manajemen kiosk | UI | A5 | A3 | WP19, WP22, WP23 | Sedang | Sesi TK 3 mode dapat direncanakan |
| WP27 | Parent Portal UI mobile-first | UI | A5 | A7, A4 | WP18 | Sedang | Wali menautkan anak dan melihat perkembangan |
| WP28 | Student Quick Access UI + aplikasi siswa + Game UI (individual/live/tim) | UI | A6 | A3, A7 | WP09, WP20, WP21 | Tinggi | Siswa masuk dan bermain |
| WP29 | Host panel guru (live session) | UI | A6 | A3 | WP20 | Tinggi | Guru mengontrol sesi penuh |
| WP30 | TK Kiosk UI: 3 mode, TTS + fallback | UI | A6 | A7, A3 | WP22, WP23 | Tinggi | Alur lengkap di minimal 1 IFP |
| WP31 | IFP UI (mode guru-login) + diagnostik | UI | A6 | A7 | WP05 | Sedang | Berjalan di IFP uji |
| WP32 | Aset multimedia, ilustrasi, ikon, audio TK, konten contoh 3 mapel | Aset | A7 | A5, A6 | WP05 | Rendah | Paket aset berlisensi jelas terpakai |
| WP33 | Test case, data uji, QA, UAT | QA | A7 | A1 | Berjalan | Sedang | Test case P1 dieksekusi dan dilaporkan |
| WP34 | Dokumentasi pengguna + materi presentasi | Dok | A7 | A1 | Fitur MVP | Rendah | Panduan guru/wali/siswa siap |
| WP35 | Hosting: verifikasi Node.js/WebSocket, subdomain, DB, SSL | Ops | A1 | A4 | — | Tinggi | Checklist 24.2 selesai Minggu 2 |
| WP36 | CI/CD GitHub Actions + deployment | Ops | A1 | A4 | WP35, WP02 | Tinggi | Deploy dari `main` + rollback teruji |
| WP37 | Integrasi, review PR, kontrak API/WS | Semua | A1 | Semua | — | Sedang | Integrasi mingguan lulus |

## 21.3 Pemeriksaan beban kerja

| Anggota | WP (PJ) | Jumlah | Catatan keseimbangan |
|---|---|---|---|
| A1 | 01, 02, 03, 04, 35, 36, 37 | 7 | Manajerial/desain; WP35–36 kritis di Minggu 1–3 dan 12–14 |
| A2 | 06, 07, 08, 09, 11, 12 | 6 | Beban terberat di Minggu 3–8; **buddy A4**; WP11 (lisensi) dapat digeser ke A1 bila terlambat |
| A3 | 19, 20, 21, 22, 23 | 5 | Kompleksitas tertinggi (real-time + TK); WP22–23 setelah WP12 dan WP19; didukung A2/A4 |
| A4 | 10, 13, 14, 16, 17, 18 | 6 | WP18 (Parent Portal) setelah WP08; A2 membantu autentikasi wali |
| A5 | 24, 25, 26, 27 | 4 | Banyak halaman; komponen dibagi bersama A6/A7 |
| A6 | 15, 28, 29, 30, 31 | 5 | WP30 memakai ulang komponen WP28/WP31 |
| A7 | 05, 32, 33, 34 | 4 | Output terstruktur dan mudah diperiksa; mendukung seluruh frontend |

> **Risiko beban:** cakupan Revisi 03 besar untuk 7 orang. Mitigasi: urutan implementasi 4.3, MVP berlapis, buddy system (A2↔A4, A3↔A2, A5↔A6, A1 mereview semua), dan pemotongan cakupan template/konten bila ada WP terlambat > 3 hari (bukan memangkas pengujian atau keamanan).

## 21.4 Matriks RACI

R = mengerjakan, A = penanggung akhir, C = dikonsultasi, I = diinformasikan.

| Deliverable | A1 | A2 | A3 | A4 | A5 | A6 | A7 |
|---|---|---|---|---|---|---|---|
| Requirement, backlog, standar | A/R | C | C | C | C | C | C |
| Desain DB dan migrasi | A/R | R | C | C | I | I | I |
| Auth, RBAC, scope guard | A | R | I | C | C | C | I |
| Student Quick Access (BE + UI) | A | R | I | C | C | R | C |
| Kiosk TK (token/guard) | A | R | R | I | I | C | I |
| Lisensi dan modul sekolah | A | R | I | C | R (UI) | I | I |
| Academic, profil siswa TK, kode wali | A | R | I | C | C | I | I |
| Content, Media, Assessment, Report | A | C | C | R | C | C | I |
| Parent Portal (BE + UI) | A | C | I | R | R | I | C |
| Game library dan sesi SD/SMP | A | C | R | C | C | C | I |
| TK Individual/Cooperative/Team Battle (BE) | A | C | R | C | I | C | I |
| TK Kiosk UI, IFP UI | A | I | C | I | I | R | C |
| Dashboard Guru mobile-first | A | I | C | C | R | I | C |
| UI/UX, design system, aset, audio | A | I | I | I | C | C | R |
| Test case, UAT, QA | A | C | C | C | C | C | R |
| Hosting dan CI/CD | R/A | C | I | C | I | I | I |
| Integrasi dan rilis | A/R | R | R | R | R | R | C |
| Presentasi dan demo | A/R | C | C | C | C | C | R |

# 22. Strategi Kolaborasi GitHub

## 22.1 Struktur dan branch

| Branch | Fungsi | Aturan |
|---|---|---|
| `main` | Kode stabil, siap deploy production | Dilindungi; tanpa push langsung; merge hanya lewat PR dari `development` setelah uji; deploy otomatis dari sini |
| `development` | Integrasi seluruh fitur untuk pengujian | Dilindungi; merge lewat PR feature; CI wajib hijau |
| `feature/<nama>` | Satu fitur/modul | Dibuat dari `development`; contoh: `feature/authentication`, `feature/student-quick-access`, `feature/parent-portal`, `feature/tk-learning-mode`, `feature/game-center`, `feature/dashboard`, `feature/licensing`, `feature/media-management` |
| `fix/<nama>` | Perbaikan bug | Dari `development` (atau `hotfix/` dari `main` untuk darurat production) |

```mermaid
gitGraph
  commit id: "init"
  branch development
  checkout development
  commit id: "setup"
  branch feature/authentication
  checkout feature/authentication
  commit id: "auth"
  commit id: "scope-guard"
  checkout development
  merge feature/authentication tag: "PR + review"
  branch feature/tk-learning-mode
  checkout feature/tk-learning-mode
  commit id: "queue"
  commit id: "kiosk-api"
  checkout development
  merge feature/tk-learning-mode tag: "PR + review"
  checkout main
  merge development tag: "v0.1 rilis"
```

Aturan: tidak ada push langsung ke `main` atau `development`; semua lewat Pull Request.

## 22.2 Aturan wajib

- Tidak ada push langsung ke `main` (dan `development`); semua perubahan lewat Pull Request.
- Minimal **1 reviewer** menyetujui; PR modul kritis (auth, tenant, game scoring, deployment) direview A1 dan satu PJ terkait.
- `main` selalu stabil: CI (lint, test, build) wajib hijau sebelum merge.
- Deployment production hanya dari `main` setelah review dan pengujian.
- File `.env`, password, token, secret, dan kunci SSH tidak boleh diunggah (ada `.gitignore`, `.env.example`, dan secret scanning).
- Migrasi database berupa file di repo, direview, dan tidak diedit setelah merge (buat migrasi baru).
- PR kecil (maksimal sekitar 400 baris perubahan jika memungkinkan), satu tujuan per PR.

## 22.3 Konvensi commit dan PR

| Hal | Konvensi |
|---|---|
| Commit | Conventional Commits: `feat(game): tambah lobby`, `fix(auth): perbaiki refresh`, `docs:`, `refactor:`, `test:`, `chore:` |
| Nama branch | `feature/<modul>-<deskripsi-singkat>` huruf kecil, tanda hubung |
| Judul PR | `[Modul] ringkasan` + tautan issue (`Closes #12`) + ID WP/BR terkait |
| Isi PR | Apa yang berubah, cara uji, tangkapan layar (UI), catatan migrasi, checklist DoD |
| Issue | Label: `backend`, `frontend`, `design`, `bug`, `mvp`, `blocked`; assignee wajib; milestone MS1–MS5 |
| Task management | GitHub Projects (Backlog → Todo → In progress → In review → Done) |

## 22.4 Contoh alur kerja harian

1. Pagi: `git checkout development && git pull`; cek papan Projects dan notifikasi PR.
2. Ambil issue → `git checkout -b feature/game-lobby`.
3. Kerjakan perubahan kecil, commit sering dengan pesan konvensi.
4. Sebelum push: `git fetch && git rebase origin/development` (atau merge), jalankan lint dan test lokal.
5. `git push -u origin feature/game-lobby` → buka Pull Request ke `development`.
6. Reviewer memberi komentar maksimal 24 jam; perbaiki → push ulang.
7. Setelah disetujui dan CI hijau: squash and merge; hapus branch.
8. Setiap akhir minggu: A1 mengintegrasikan ke `development`, uji bersama, lalu (jika siap) PR `development → main`.

## 22.5 Template Pull Request

```
## Ringkasan
## Terkait (issue / WP / BR)
## Cara menguji
## Tangkapan layar (jika UI)
## Migrasi database? [ ] ya [ ] tidak
## Checklist
- [ ] Lint & test lokal lulus   - [ ] Tidak ada secret/.env
- [ ] Pemeriksaan tenant/role diterapkan   - [ ] Dokumen/kontrak diperbarui
```

# 23. Tech Stack

## 23.1 Ringkasan tech stack

| Bagian | Pilihan | Fungsi & alasan | Kelebihan | Keterbatasan |
|---|---|---|---|---|
| Frontend | React 19 + **TypeScript**, React Router, Zustand | UI reaktif; ekosistem luas; cocok untuk banyak halaman role | Ekosistem rapi, dokumentasi bagus | Perlu disiplin struktur agar tak berantakan |
| Build | Vite | Build cepat, hasil file statis untuk hosting biasa | Dev server cepat; output statis | Perlu konfigurasi base path/subdomain |
| Styling | **Tailwind CSS** (utility-first), dikompilasi lewat Vite | Dipilih untuk konsistensi desain berbasis token, cepat membangun UI custom (IFP/anak), dan CSS tidak bentrok antar anggota (rincian 23.2) | Bundle CSS kecil, desain konsisten, mudah disesuaikan | Class panjang → wajib komponen reusable; tidak ada komponen siap pakai (dibuat bersama A7) |
| Backend | NestJS (TypeScript) | Struktur modular bawaan sesuai Modular Monolith; guard/pipe/interceptor untuk keamanan | Terstruktur, mudah diuji | Kurva belajar; butuh Node.js yang kompatibel di hosting |
| Bahasa | TypeScript | Tipe statis di frontend dan backend; DTO jelas | Lebih sedikit bug runtime | Butuh proses build |
| Database | MySQL | Tersedia di cPanel; relasional cocok untuk data akademik/skor | Dukungan hosting, transaksi | Pengaturan resource bersama |
| ORM | **TypeORM** (rekomendasi) | Integrasi NestJS native, migrasi, tanpa binary engine terpisah sehingga lebih aman di hosting bersama | Dekorator entity, migrasi | Fitur dan kenyamanan query lebih sederhana dibanding Prisma; Prisma tetap dapat dipakai jika tim lebih nyaman dan hosting terbukti mendukung |
| API | REST + OpenAPI (Swagger) | Operasi CRUD, mudah diuji Postman | Sederhana | Bukan real-time |
| Real-time | Socket.IO (WebSocket) | Live Session SD/SMP: lobby, soal, timer, leaderboard (**TK Learning Mode memakai REST**) | Reconnect, room, fallback long-polling | State sesi di satu proses (tanpa Redis pada MVP) |
| Verifikasi kontak wali | Email via SMTP (kuota email hosting PERLU KONFIRMASI); OTP HP bergantung layanan pengirim (OD-27) | Verifikasi akun wali murid | Sederhana | Biaya/kuota belum diverifikasi |
| Auth | JWT access + refresh token (staf, wali), **sesi Student Quick Access** (`student_sessions`), **kiosk session**, bcrypt/argon2 | Satu mekanisme token dengan lima `scope`; sesi siswa/kiosk dapat dicabut | Cocok SPA | Harus dikelola aman; sesi siswa wajib divalidasi ke DB |
| Keamanan | helmet, @nestjs/throttler, class-validator | Header aman, rate limit, validasi input | Standar ekosistem | - |
| Version control | Git + GitHub | Kolaborasi, PR, review | Standar industri | Butuh disiplin alur |
| CI/CD | GitHub Actions | Test, build, deploy otomatis | Gratis untuk skala kecil (cek kuota) | Bergantung kemampuan hosting (SSH) |
| Testing | Jest (backend), Vitest (frontend), Postman, Playwright (opsional) | Unit, integrasi, API, e2e | Otomasi di CI | Waktu menulis test |
| CDN | CDN library + CDN media | Font/ikon (dan library opsional) via CDN; aset media via CDN; Tailwind dikompilasi saat build (OD-18) | Memenuhi kewajiban dosen | Ketergantungan pihak ketiga; interpretasi “CDN” perlu dikonfirmasi (OD-18) |
| Hosting | ArenHost Advance (cPanel) | Frontend statis + backend (jika Node.js App mendukung) | Terjangkau, sudah dibeli | Bersama seluruh kelas; resource terbatas |
| Media storage | Object storage eksternal | File gambar/audio/video | Tidak membebani hosting | Biaya/kuota perlu diverifikasi |

> **Yang sengaja TIDAK dipakai pada MVP**
> - Microservices, GraphQL, Redis, Kubernetes/Docker wajib, message broker. Semuanya menambah kompleksitas tanpa kebutuhan jelas. Redis (adapter Socket.IO) hanya dipertimbangkan jika perlu lebih dari satu proses/server.

## 23.2 Tailwind CSS pada TIRTANUSA

Keputusan: styling frontend TIRTANUSA memakai **Tailwind CSS** sebagai satu-satunya framework CSS utama. Bootstrap tidak dipakai; kedua framework tidak dicampur.

### Alasan pemilihan

- **Utility-first**: UI dibangun dari kelas utilitas langsung di komponen React (JSX/TSX), sehingga tidak perlu menulis dan menamai banyak CSS kustom.
- **Konsistensi lewat token**: warna, spasi, tipografi, dan radius didefinisikan sekali (tema) dan dipakai semua anggota, sehingga tampilan Root, Guru, Siswa, dan IFP seragam.
- **Cocok untuk UI kustom**: desain ramah anak dan layar besar IFP tidak terikat gaya komponen bawaan framework lain.
- **Hasil build kecil**: hanya kelas yang dipakai yang masuk ke CSS akhir.
- **Kerja paralel aman**: styling lokal di komponen mengurangi konflik CSS global dan konflik Git antar 7 anggota.
- **Keterbatasan** yang dikelola: kelas panjang (diatasi komponen reusable dan formatter), tidak ada komponen siap pakai (dibuat bersama A7), dan kurva belajar singkat bagi anggota baru.

### Integrasi dengan React 19 dan Vite

1. Instal di `frontend/`: `npm i tailwindcss @tailwindcss/vite` (versi dipin di `package.json`; jika tim memilih Tailwind v3, integrasi memakai PostCSS dengan `tailwind.config.ts`).
2. Daftarkan plugin di `vite.config.ts` bersama plugin React.
3. Buat `src/styles/main.css` berisi `@import "tailwindcss";` dan blok `@theme { ... }` untuk token TIRTANUSA.
4. Impor `main.css` di `src/main.ts`.
5. Pasang formatter kelas (mis. prettier-plugin-tailwindcss) dan lint di CI agar urutan kelas seragam.

```
/* src/styles/main.css (kerangka; nilai final dari design system A7) */
@import "tailwindcss";
@theme {
  --color-brand-900: #1F3864;   /* biru tua: navigasi, judul */
  --color-brand-600: #2E75B6;   /* biru: aksi utama */
  --color-brand-100: #DEEAF6;   /* biru muda: latar */
  --font-sans: "Nama Font", system-ui, sans-serif;
  /* spacing, radius, ukuran teks, ukuran target sentuh: ditetapkan setelah uji IFP */
}
```

### Struktur file styling

| File/folder | Isi |
|---|---|
| `src/styles/main.css` | Impor Tailwind, token tema (`@theme`), gaya dasar (font, warna latar) |
| `src/styles/ifp.css` | Penyesuaian khusus mode IFP (skala teks dan target sentuh) bila diperlukan |
| `src/components/ui/` | Komponen dasar reusable: BaseButton, BaseCard, BaseInput, BaseModal, BaseTable, Badge, Toast |
| `src/components/game/` | Komponen Game Center: TimerBar, AnswerOption, LeaderboardRow, TeamBadge |
| `docs/design-system/` | Dokumentasi token, komponen, dan aturan pemakaian (dikelola A7, direview A5/A6) |

### Utility-first, komponen reusable, dan konsistensi

- Gaya dasar ditulis sebagai kelas utilitas di JSX; pola yang berulang **dibungkus menjadi komponen React** (bukan disalin), dengan prop `variant` dan `size` yang memetakan ke kumpulan kelas.
- `@apply` dipakai hemat (mis. gaya elemen dasar); nilai sembarang (arbitrary value) dihindari kecuali ada alasan, agar semua nilai berasal dari token.
- Warna, tipografi, jarak, dan komponen hanya diambil dari token/komponen design system; perubahan token dilakukan lewat PR yang direview A7 dan A5/A6.
- Sketsa dan mockup A7 memakai nama token yang sama dengan `@theme` agar desain dan kode selaras.

### Responsive design, IFP, dan layar sentuh

- **Mobile-first**: layout dasar untuk HP, lalu variasi breakpoint (`sm`, `md`, `lg`, `xl`, `2xl`) untuk tablet, laptop, dan layar besar.
- **Mode IFP**: `IFPLayout` menandai mode tampilan (mis. atribut `data-ui="ifp"`) yang menaikkan skala teks dan target sentuh lewat token, sehingga komponen yang sama membesar tanpa duplikasi kode.
- **Touchscreen**: tombol dan area drag dibuat besar, jarak antar target longgar, tidak bergantung pada hover, dan selalu ada alternatif tap untuk drag-and-drop.
- **Nilai pasti** (ukuran target sentuh, ukuran font, breakpoint layar besar) **ditetapkan dari hasil uji pada perangkat IFP nyata** (bagian 28.5), bukan diasumsikan.
- **Aksesibilitas**: kontras warna cukup, indikator fokus jelas, ukuran teks dapat dibaca dari jarak kelas.

# 24. Hosting dan Deployment

## 24.1 Kondisi hosting

| Item | Informasi |
|---|---|
| Provider / paket | ArenHost, paket Advance, panel cPanel |
| Domain utama | trpl24ab.com |
| Biaya | Rp300.000 untuk masa hosting/domain satu tahun (informasi kelompok) |
| Benefit yang diinformasikan | 5 domain, SSD NVMe “unlimited”, visitor “unlimited”, email & subdomain “unlimited”, MySQL “unlimited”, Softaculous, SSH/Terminal, Free SSL, DDoS protection |
| Menu terlihat di cPanel | Setup Node.js App, Application Manager, Terminal, Git Version Control, MySQL Database |
| Subdomain rencana | TIRTANUSA.trpl24ab.com (frontend), api-TIRTANUSA.trpl24ab.com (backend) |

> **Hosting dipakai bersama seluruh kelas**
> - Seluruh kelompok memakai **satu akun cPanel** dengan username dan password yang sama. TIRTANUSA wajib memiliki folder, database, user database, dan subdomain **sendiri**.
> - Pipeline deployment **tidak boleh** mengubah file atau database kelompok lain. Gunakan path absolut khusus TIRTANUSA dan jangan memakai perintah yang menyapu direktori (mis. `rm -rf` pada root home).
> - Kredensial utama cPanel tidak boleh masuk repository; simpan di GitHub Secrets/pengelola password tim, dan minta pengelola hosting membuat kunci SSH/akses terbatas jika memungkinkan.
> - “Unlimited” bukan berarti CPU/RAM tanpa batas. Resource nyata (RAM, CPU, jumlah proses) bersama dan perlu dikonfirmasi.
> - Perubahan konfigurasi server harus dikoordinasikan dengan pengelola hosting sebelum dilakukan.

## 24.2 Checklist verifikasi hosting (wajib, Minggu 1–2)

Munculnya menu Setup Node.js App **tidak menjamin** NestJS dapat berjalan. Setiap butir di bawah harus diverifikasi dan hasilnya dicatat (PJ: A1, dibantu A4). Jangan membuat klaim kemampuan hosting sebelum diverifikasi.

| No | Yang diverifikasi | Cara cek | Hasil |
|---|---|---|---|
| 1 | Versi Node.js tersedia (dan cocok dengan versi NestJS/dependensi) | Setup Node.js App: daftar versi; `node -v` di Terminal | ☐ (catat versi) |
| 2 | NestJS dapat berjalan (build `dist/main.js` dijalankan Passenger) | Deploy app “hello” NestJS | ☐ |
| 3 | RAM dan CPU yang efektif | Tanya pengelola; uji beban ringan; lihat batas proses | ☐ |
| 4 | Proses aplikasi persisten (tidak mati saat idle/ditahan) | Pantau proses beberapa jam; cek kebijakan idle | ☐ |
| 5 | Passenger / Application Manager berfungsi | Buat aplikasi, cek log, restart | ☐ |
| 6 | SSH tersedia untuk akun | Login SSH; cek `npm`, `git` | ☐ |
| 7 | Git Version Control cPanel | Clone repo uji | ☐ |
| 8 | Port dan reverse proxy (app melayani lewat subdomain) | Akses `https://api-TIRTANUSA.../health` | ☐ |
| 9 | WebSocket/Socket.IO melewati proxy | Uji koneksi Socket.IO sederhana; coba transport websocket dan polling | ☐ (OD-07) |
| 10 | Environment variables dapat diset | Setup Node.js App → variabel | ☐ |
| 11 | Restart aplikasi dapat dilakukan (manual/otomatis dari deploy) | Restart via UI atau `touch tmp/restart.txt` | ☐ |
| 12 | Batas jumlah aplikasi Node.js per akun/kelas | Tanya pengelola | ☐ |
| 13 | Kebijakan provider (WebSocket, proses lama, penggunaan resource) | Baca ToS / tanya support | ☐ |
| 14 | MySQL: buat DB dan user khusus TIRTANUSA; akses dari app Node | cPanel → MySQL Database | ☐ |
| 15 | SSL untuk kedua subdomain | cPanel → SSL/TLS Status | ☐ |

## 24.3 Arsitektur deployment yang direkomendasikan

```mermaid
flowchart TB
  U["Pengguna: HP guru/wali, laptop, perangkat siswa, IFP"] --> DNS["DNS trpl24ab.com<br/>TIRTANUSA. dan api-TIRTANUSA.<br/>SSL: verifikasi di hosting"]
  subgraph HOST["ArenHost - 1 akun cPanel bersama seluruh kelas"]
    FE["Subdomain TIRTANUSA<br/>docroot khusus TIRTANUSA<br/>build React statis + rute /tk"]
    BE["Subdomain api-TIRTANUSA<br/>Node.js App - NestJS<br/>di luar public_html"]
    DB[("MySQL: TIRTANUSA_db<br/>user DB khusus TIRTANUSA")]
    OTH["Folder/DB/subdomain kelompok lain<br/>DILARANG disentuh"]
  end
  subgraph EXT["Layanan eksternal"]
    ST[("Object Storage")]
    CDN["CDN aset media dan library"]
  end
  GH["GitHub + Actions<br/>secret: SSH key, host, path"]
  VPS["Rencana cadangan: VPS / Node.js hosting"]
  DNS --> FE
  FE -->|"REST + WebSocket"| BE
  BE -->|"hanya backend"| DB
  BE -->|"upload tervalidasi"| ST
  ST --> CDN
  CDN -.->|"media"| U
  GH -->|"deploy SSH"| FE
  GH -->|"deploy + restart"| BE
  BE -.->|"fallback"| VPS
```

| Komponen | Rancangan |
|---|---|
| Frontend | React + Vite → build statis → document root `TIRTANUSA.trpl24ab.com`; aturan fallback SPA (`.htaccess` rewrite ke `index.html`) |
| Backend | NestJS sebagai Node.js App di `api-TIRTANUSA.trpl24ab.com` (jika terverifikasi); kode di luar direktori publik (mis. `~/TIRTANUSA/api`); env lewat pengaturan app |
| Database | MySQL khusus: `TIRTANUSA_db`, user `TIRTANUSA_user` dengan hak hanya pada DB itu; hanya backend yang terhubung |
| Media | Storage eksternal + CDN; tidak memakai disk hosting untuk video/gambar besar |
| TK Kiosk | Rute `/tk` pada subdomain frontend (subdomain terpisah: OD-24); token kiosk dan PIN tidak di repository; CORS dan rate limit berlaku sama; tidak memerlukan WebSocket |
| Akun Root awal | Dibuat sekali lewat skrip seeding dengan kredensial dari environment/secret (tidak di repo); password segera diganti; log seeding tidak memuat kredensial |
| CORS | Backend hanya mengizinkan origin `https://TIRTANUSA.trpl24ab.com` (dan localhost untuk dev) |

## 24.4 Environment

| Environment | Tujuan | Konfigurasi |
|---|---|---|
| Local Development | Kerja harian tiap anggota | MySQL lokal, `.env` lokal, storage uji (bucket terpisah) |
| Staging/Testing | Uji integrasi sebelum production | Jika resource hosting terbatas: subdomain/DB staging kecil di cPanel **atau** staging lokal bersama (satu laptop anggota + tunnel) **atau** layanan gratis sementara; keputusan setelah verifikasi 24.2 |
| Production | Dipakai pengguna nyata/demo | Domain final, DB produksi, secret produksi, backup aktif |

## 24.5 CI/CD

```mermaid
flowchart TD
  A(["Push ke feature branch"]) --> B["Pull Request ke development"]
  B --> C["CI: lint, test, build"]
  C --> D["Review minimal 1 orang"]
  D --> E["Merge ke development<br/>uji staging / lokal"]
  E --> F["PR development ke main<br/>setelah uji dan disetujui Ketua"]
  F --> G["Merge ke main"]
  G --> H["GitHub Actions: install, test, build"]
  H --> I["Deploy frontend: upload dist"]
  I --> J["Deploy backend: upload, npm ci --omit=dev,<br/>migration, restart app"]
  J --> K{"Health check /health"}
  K -->|"lulus"| L(["Sukses: catat versi rilis"])
  K -->|"gagal"| M["Rollback ke rilis sebelumnya"]
  M --> N(["Selesai: investigasi"])
```

### Alternatif A — Deployment via SSH (jika SSH dan Git/Node tersedia)

1. Workflow berjalan saat push ke `main`: `npm ci`, lint, test, build frontend dan backend.
2. Frontend: upload isi `dist/` ke document root frontend (rsync/scp) — path khusus TIRTANUSA.
3. Backend: upload `dist/`, `package.json`, `package-lock.json` ke `~/TIRTANUSA/api` (rilis baru di folder bertanda waktu, lalu ganti symlink agar rollback mudah).
4. Di server: `npm ci --omit=dev`, jalankan migrasi (`npm run migration:run`), restart app.
5. Verifikasi: `curl https://api-TIRTANUSA.../health`; jika gagal, kembalikan symlink rilis sebelumnya dan restart.

```
# .github/workflows/deploy.yml  (kerangka; sesuaikan setelah verifikasi hosting)
on: { push: { branches: [main] } }
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4        # versi Node mengikuti hasil verifikasi
      - run: npm ci && npm test && npm run build   # di frontend/ dan backend/
      - name: Deploy via SSH
        run: |   # kunci dari secrets.SSH_KEY, host dari secrets.SSH_HOST
          rsync -az frontend/dist/ $USER@$HOST:$FRONTEND_DIR/
          rsync -az backend/dist backend/package*.json $USER@$HOST:$API_DIR/releases/$GITHUB_SHA/
          ssh $USER@$HOST 'cd $API_DIR && ./deploy.sh '$GITHUB_SHA
```

### Alternatif B — jika SSH atau akses perintah terbatas

- **cPanel Git Version Control + `.cpanel.yml`**: GitHub push ke repo di cPanel, deployment lewat tugas di `.cpanel.yml` (ketersediaan fitur diverifikasi).
- **Deploy artefak build**: Actions membangun `dist/`, lalu mengunggah via FTPS/FTP ke folder TIRTANUSA (frontend); backend diperbarui manual lewat File Manager/Setup Node.js App, restart dari UI.
- **Manual terjadwal**: A1 melakukan deploy manual dari checklist rilis (pilihan terakhir; tetap hanya dari `main`).

## 24.6 Risiko deployment pada satu akun cPanel bersama

| Risiko | Mitigasi |
|---|---|
| Salah path menimpa/menghapus file kelompok lain | Path absolut tetap di variabel; tanpa wildcard; dry-run rsync (`--dry-run`) sebelum jalan pertama |
| Kredensial bersama bocor | Secret hanya di GitHub Secrets; jangan commit; minta akses SSH terpisah |
| Restart/beban mengganggu kelompok lain | Deploy di jam sepi; hindari proses berat; koordinasi |
| Resource habis (RAM/CPU) sehingga app dimatikan | Pantau, batasi koneksi, optimalkan query; siapkan rencana cadangan |
| Konflik versi Node/dependensi dengan kelompok lain | App Node.js terisolasi per aplikasi; tidak memakai global package |

## 24.7 Rencana cadangan jika Node.js App tidak memadai

- Frontend tetap di ArenHost (hosting statis).
- Backend dipindahkan ke VPS kecil atau layanan hosting Node.js eksternal (kandidat dan harga diverifikasi saat dibutuhkan; keputusan oleh A1 + tim).
- Subdomain `api-TIRTANUSA` diarahkan (DNS A/CNAME) ke server baru; CORS dan env disesuaikan.
- Database: tetap MySQL cPanel jika dapat diakses remote dengan aman, atau MySQL di server baru.
- Keputusan **go/no-go** diambil paling lambat Minggu 3 berdasarkan hasil 24.2.

## 24.8 Backup, rollback, dan migrasi

| Hal | Strategi |
|---|---|
| Backup database | Dump terjadwal (cron cPanel) harian + sebelum tiap migrasi production; simpan salinan di luar hosting; uji restore sebelum demo |
| Backup media | Bucket storage dengan versioning/replikasi jika tersedia; metadata ada di DB |
| Rollback aplikasi | Rilis disimpan per folder; kembalikan symlink + restart |
| Rollback database | Migrasi punya `down`; untuk perubahan destruktif gunakan pola expand → migrate → contract; restore dump bila terpaksa |
| Migrasi | File migrasi di repo, direview di PR, dijalankan pipeline sebelum restart; dilarang edit skema manual |

# 25. CDN dan Media Storage

## 25.1 Dua penggunaan CDN

| Penggunaan | Isi | Pelaksanaan |
|---|---|---|
| 1. CDN library frontend | Font web, set ikon, dan library opsional (mis. pustaka grafik yang berat). Tailwind CSS **dikompilasi saat build** (hasil CSS ikut build), bukan dimuat dari CDN | Tag `<link>`/`<script>` CDN di `index.html` dengan versi dipin (dan SRI bila tersedia); fallback lokal untuk library kritis. Opsi: aset hasil build (JS/CSS) juga dilayani lewat CDN pull-zone (OD-18) |
| 2. CDN aset multimedia | Gambar, audio, video, ilustrasi pembelajaran | Aset disimpan di object storage; dikirim ke pengguna lewat domain CDN |

> **Catatan Tailwind dan kewajiban CDN (OD-18)**
> - Tailwind CSS pada produksi dikompilasi lewat Vite menjadi berkas CSS statis; **Tailwind Play CDN hanya untuk prototipe/uji cepat**, bukan production. Apakah penggunaan CDN untuk font/ikon, library lain, dan aset media (serta opsional aset hasil build) sudah memenuhi kewajiban dosen perlu dikonfirmasi ke dosen.

## 25.2 Perbedaan istilah

| Istilah | Fungsi | Contoh | Catatan |
|---|---|---|---|
| CDN | Mendistribusikan salinan (cache) file dari edge dekat pengguna agar cepat | Cloudflare, Bunny CDN, CDN penyedia font/ikon | Bukan tempat penyimpanan utama |
| Object Storage | Menyimpan file (objek) sebagai sumber asli (origin) | Cloudflare R2, S3-compatible, Bunny Storage | Biasanya di belakang CDN |
| Database | Menyimpan data terstruktur (relasi, skor, metadata) | MySQL | Hanya menyimpan metadata/`storage_key`, bukan file besar |
| File hosting | Folder file di server web hosting | Disk ArenHost | Hanya untuk file kecil/statis; tidak untuk video |

## 25.3 Opsi layanan (rekomendasi awal)

Harga, kuota gratis, dan kebijakan setiap layanan **harus diverifikasi** langsung di situs penyedia sebelum diputuskan; dokumen ini tidak mengklaim layanan gratis atau tarif tertentu.

| Opsi | Cocok untuk | Pertimbangan |
|---|---|---|
| Cloudflare R2 (object storage S3-compatible) + CDN | Penyimpanan + distribusi dengan API S3 yang didukung AWS SDK di NestJS | Verifikasi biaya, kuota, metode pembayaran, dan domain kustom |
| Bunny.net (Storage + CDN) | Distribusi cepat, panel sederhana | Verifikasi tarif dan integrasi upload dari backend |
| Cloudinary | Manajemen gambar/video dengan transformasi otomatis | Paling cepat diintegrasikan; verifikasi batas paket dan biaya |

> **Keputusan terbuka (OD-08)**
> - Pilihan akhir ditentukan A1 + A4 berdasarkan: transparansi biaya, ketersediaan akun/pembayaran mahasiswa, kemudahan integrasi, dan restriksi dosen. Rekomendasi teknis awal: **object storage S3-compatible + CDN** (mis. R2) karena API standar dan mudah dipindah.

## 25.4 Arsitektur dan alur upload

Frontend → CDN → External Storage (unduh); Backend → External Storage (kontrol upload dan metadata).

1. Guru memilih file; frontend meminta izin ke `POST /media/uploads` (nama, tipe, ukuran).
2. Backend memvalidasi role, tenant, tipe, dan ukuran; membuat `media_assets` berstatus PENDING dan **URL upload bertanda tangan** berumur pendek.
3. Frontend mengunggah langsung ke storage (kunci API tidak pernah ada di frontend).
4. Frontend memanggil `POST /media/uploads/:id/complete`; backend memeriksa objek (ukuran, tipe) lalu menandai READY.
5. Konten merujuk `media_assets.id`; URL CDN dibangun dari `storage_key` + domain CDN.

## 25.5 Pengamanan dan pemeliharaan

- API key/secret storage hanya di backend (environment variable).
- Batas ukuran: ditetapkan per tipe (mis. gambar, audio, video) di konfigurasi; nilai final menunggu OD-08.
- Tipe yang diizinkan: whitelist (mis. JPEG/PNG/WebP, MP3/AAC, MP4); SVG tidak diizinkan kecuali disanitasi.
- Media PRIVATE diakses lewat URL bertanda tangan berumur pendek yang dibuat backend setelah cek hak.
- Jangan menjadikan URL sebagai satu-satunya referensi: simpan `storage_key` dan metadata di DB.
- Backup: versioning/replikasi bucket bila tersedia; daftar `media_assets` ikut backup database.
- File yatim (tanpa referensi) ditandai dan dibersihkan terjadwal (tahap lanjut, SY-13).

# 26. Non-Functional Requirements

Target di bawah adalah **target awal** yang diukur saat pengujian; angka dapat disesuaikan setelah hosting dan perangkat IFP diverifikasi.

| Aspek | Kebutuhan | Cara verifikasi |
|---|---|---|
| Security | HTTPS wajib; kiosk TK: token opaque (hash), `KioskGuard` hanya `/kiosk/*`, PIN pendamping, rate limit; password di-hash; JWT berumur pendek; RBAC + tenant scope; Root: jalur `/admin/*`, konfirmasi aksi destruktif, audit sensitif, rate limit lebih ketat (MFA: OD-17); validasi input/upload; secret tidak di repo | Test role/tenant/Root; checklist keamanan; pemindaian dependensi |
| Performance | Respons REST umum cepat untuk beban satu kelas (target awal: p95 < 500 ms untuk 40 pengguna bersamaan); aset media via CDN | Uji beban ringan (k6/Artillery) dan pengukuran browser |
| Reliability | Sesi game pulih setelah reconnect/restart; migrasi aman; health check | Test reconnect; simulasi restart |
| Maintainability | Modular monolith, lint/format, review PR, dokumentasi kontrak, test pada modul kritis | Review PR; cakupan test modul kritis |
| Scalability | Target awal: satu sekolah ~ satu kelas bermain bersamaan (asumsi 40 peserta/sesi, AS-05); desain memungkinkan Redis adapter dan pemisahan layanan nanti | Uji beban sesi 40 peserta |
| Usability | Alur ≤ 3 langkah untuk tugas utama; bahasa Indonesia; umpan balik jelas | UAT dengan guru/siswa |
| Accessibility | Kontras cukup, ukuran teks besar, ikon+teks, tidak bergantung warna saja (warna tim + label/ikon) | Checklist aksesibilitas |
| Compatibility | Browser modern (Chrome/Edge/Firefox/Safari terbaru) dan browser IFP Android/Android TV sesuai hasil uji | Matriks uji perangkat (28.5) |
| Data privacy | Data siswa seperlunya; isolasi antar sekolah; akses sesuai role; izin penggunaan data mitra; kebijakan retensi (OD-13) | Test tenant; tinjauan privasi |
| Usability mobile-first | Dashboard Guru dan Wali Murid dirancang mobile-first: bottom navigation, kartu ringkasan, tombol besar, tanpa tabel lebar; laptop memakai sidebar + tabel | Uji di HP nyata (T-UI) |
| Keamanan siswa dan wali | Student Quick Access: sesi server, lockout, kode hash; Parent Portal: relasi VERIFIED saja, kode kedaluwarsa/cabut, hanya-baca | T-QA, T-PAR |
| Lisensi dan modul | `ModuleGuard`/`LicenseGuard` pada setiap endpoint modul; penonaktifan tidak menghapus data | T-LIC |
| Privasi anak | Minimalisasi data pribadi; tanpa data anak publik; izin data dan media; kebijakan retensi (OD-30) | Tinjauan privasi; test akses |
| Backup & recovery | Backup DB harian, uji restore, rollback rilis | Latihan restore sebelum demo |

## Khusus TK Learning Mode (Individual, Cooperative, Team Battle)

- Audio: TTS browser dengan fallback teks dan tombol ulangi suara; tidak diasumsikan semua IFP punya suara Indonesia.
- Pemulihan: state giliran di server; refresh tidak merusak antrean dan tidak menghilangkan jawaban.
- Privasi: kiosk hanya menampilkan anak yang sedang giliran; tanpa peringkat.
- Latensi kecil pada PLAY/jawaban; indikator koneksi; tanpa ketergantungan WebSocket.
- Cooperative dan Team Battle: tanpa tekanan waktu berlebihan; tidak ada eliminasi atau label kalah; partisipasi setiap anak tercatat.

## Khusus IFP

- Responsif untuk layar besar; layout memanfaatkan ruang.
- Touchscreen: target sentuh besar; tidak ada hover; multi-touch tidak diwajibkan.
- Kompatibilitas browser bervariasi → uji tiap perangkat.
- Uji audio/video (codec, autoplay, volume).
- Koneksi internet: indikator koneksi, retry, media dioptimalkan.
- Kinerja pada spesifikasi berbeda: animasi ringan, ukuran aset dibatasi.

## Khusus multiplayer

- Sinkronisasi real-time (soal dan timer) dengan toleransi jaringan kecil.
- Reconnect otomatis dan pemulihan status.
- Timer otoritatif di server.
- Pencegahan manipulasi skor (skor hanya dihitung server).
- Penanganan koneksi terputus (peserta dan host).

# 27. Timeline dan Milestone

Estimasi **mingguan**, bukan tanggal kalender; harus disesuaikan dengan jadwal UAS (**OD-11 — menunggu persetujuan dosen**). Cakupan Revisi 03 lebih besar dari Revisi 02; bila waktu lebih pendek, potong cakupan (template, konten, fitur lanjutan) mengikuti urutan 4.3 — jangan memangkas pengujian dan keamanan.

```mermaid
timeline
  title Rencana pengembangan (estimasi 14 minggu)
  section Persiapan
    Minggu 1-2 : Requirement dan desain sistem : Verifikasi hosting dan observasi mitra : Desain DB
    Minggu 2-5 : UI/UX mobile-first, IFP, TK : Project setup
  section Fondasi
    Minggu 3-6 : Auth, scope guard, registrasi sekolah : Student Quick Access (BE)
    Minggu 5-7 : Academic, mapel dinamis, lisensi dan modul : Kiosk access
  section Fitur
    Minggu 5-9 : Content, Media, seed 3 mapel : Interactive Learning
    Minggu 6-10 : Game Center SD/SMP
    Minggu 8-11 : Parent Portal, Assessment dan Report
    Minggu 8-13 : TK Learning Mode (Individual, Cooperative, Team Battle)
  section Penutupan
    Minggu 11-14 : Integrasi, testing, UAT : Deployment : Dokumentasi dan presentasi
```

## 27.1 Rencana fase

| Fase | Minggu | Aktivitas dan output | PJ | Dependensi | Kriteria selesai |
|---|---|---|---|---|---|
| 1. Requirement Analysis | 1 | Backlog MVP, keputusan Revisi 03, daftar OD | A1 | — | Backlog disetujui |
| 2. System Design | 1–2 | Arsitektur 13 modul, kontrak API/WS awal, standar coding; dokumen ini final | A1 | Fase 1 | Dokumen disetujui; hasil verifikasi hosting |
| 3. Database Design | 2 | ERD final + migrasi awal + seed | A1, A2 | Fase 1 | Migrasi jalan di DB bersih |
| 4. UI/UX Design | 2–5 | Wireframe/mockup: guru dan wali mobile-first, siswa, IFP/TK; design system | A7 | Fase 1 | Mockup P1 disetujui |
| 5. Project Setup | 2–3 | Monorepo, CI lint, branch protection, hosting dasar | A1 | Fase 2 | Semua dapat menjalankan proyek |
| 6. Core Auth, Scope & Quick Access | 3–6 | Auth, scope guard (tenant/student/parent/kiosk), registrasi sekolah, Student Quick Access BE | A2 | Fase 3, 5 | T-AUTH, T-ROLE, T-TEN, T-QA lulus |
| 7. Academic Management & Lisensi | 5–7 | Kelas, mapel dinamis, profil siswa, kode penghubung; lisensi dan modul; kiosk access | A2 | Fase 6 | Admin menyiapkan sekolah penuh; T-LIC lulus |
| 8. Content & Media | 5–9 | Materi, media + CDN, seed Matematika/B. Inggris/IPAS | A4, A5 | Fase 6; OD-08 | Guru membuat materi per mapel dengan media via CDN |
| 9. Interactive Learning | 7–9 | Template aktivitas + player | A6, A4 | Fase 8 | Aktivitas berjalan di web dan IFP |
| 10. Game Center SD/SMP | 6–10 | Library, sesi, PIN, lobby, WS, skor, Team Battle | A3, A6 | Fase 7; verifikasi WS | T-GAME, T-WS lulus |
| 10b. TK Learning Mode | 8–13 | Kiosk, antrean/giliran, Individual → Cooperative → Team Battle; UI kiosk; dashboard TK | A3, A6, A2, A5 | Fase 7, 8, 10 | T-TK lulus; demo kiosk di IFP |
| 10c. Parent Portal | 8–11 | Registrasi/verifikasi, kode penghubung, dashboard wali mobile-first | A4, A5, A2 | Fase 7 | T-PAR lulus |
| 11. Assessment & Reporting | 8–12 | Kuis, tugas, laporan, catatan guru dibagikan | A4, A5 | Fase 7, 10 | Laporan kelas/anak akurat |
| 12. Integration | 11–13 | Integrasi lintas modul dan UI | A1 | Fase 7–11 | Alur end-to-end lulus di staging |
| 13. Testing | 12–14 | Eksekusi test, UAT, uji IFP dan HP | A7 | Fase 12 | Bug kritis 0; laporan uji |
| 14. Deployment | 13–14 | Deploy production, backup, uji restore | A1 | Fase 13 | Aplikasi online + rollback teruji |
| 15. Dokumentasi & Presentasi | 13–14 | Panduan guru/wali/siswa, slide, demo | A7, A1 | Fase 13 | Demo latihan berhasil |

## 27.2 Milestone

| Milestone | Minggu | Isi | Bukti |
|---|---|---|---|
| MS1 Rancangan final | 2 | Dokumen, backlog, hasil verifikasi hosting, ERD, repo | Dokumen v1.x + checklist 24.2 |
| MS2 Fondasi | 6 | Auth, scope guard, registrasi, Student Quick Access | Demo + laporan test |
| MS3 Konten dan lisensi | 8 | Kelas/siswa, mapel dinamis, materi + media via CDN, lisensi dan modul | Demo guru dan Root |
| MS4 Game dan Parent Portal | 11 | Game SD/SMP, Parent Portal dasar, kuis | Demo siswa dan wali |
| MS5 TK Learning Mode | 13 | 3 mode TK di IFP, dashboard guru TK | Demo kiosk |
| MS6 Rilis produksi | 14 | Deploy, UAT, dokumentasi | Aplikasi online + laporan UAT |

# 28. Testing Strategy

## 28.1 Jenis pengujian

| Jenis | Cakupan | Alat | PJ |
|---|---|---|---|
| Unit test | Service, skor, validator, aturan antrean | Jest / Vitest | Pemilik modul |
| Integration + API | Modul + DB; kontrak endpoint | Jest + Supertest; Postman/Newman | A2, A3, A4; A7 eksekusi |
| Autentikasi dan role | Login staf/wali, Quick Access, kiosk; 5 role | Jest + Postman | A2 |
| Multi-tenant dan scope | Sekolah A vs B; siswa; wali; kiosk; Root | Integration + manual | A2, A7 |
| Student Quick Access | Metode, lockout, sesi | Integration + manual | A2, A7 |
| Parent Portal | Registrasi, kode, relasi, hanya-baca | Integration + manual | A4, A7 |
| Lisensi dan modul | Aktivasi, penolakan, data historis | Integration | A2 |
| Game Center dan WebSocket | Sesi, PIN, tim, timer, reconnect | Jest + socket.io-client; multi-perangkat | A3, A7 |
| TK Learning Mode | Kiosk, antrean, 3 mode, hasil per anak, TTS/fallback | Integration + Postman + uji IFP | A3, A2, A7 |
| UI dan mobile-first | HP, laptop, IFP | Manual + checklist (opsional Playwright) | A7, A5, A6 |
| IFP compatibility | Browser, sentuh, audio/video, TTS, kinerja | Perangkat nyata | A6, A7 |
| Deployment dan UAT | Smoke test, rollback, skenario guru/siswa/wali | Skrip + manual | A1, A7 |

## 28.2 Test case inti

| Test Case ID | Fitur | Skenario | Langkah | Expected Result | Priority |
|---|---|---|---|---|---|
| T-AUTH-01 | Login | Login valid | 1. Buka halaman login 2. Isi kredensial valid 3. Kirim | Berhasil; access token + refresh token; diarahkan ke dashboard sesuai role | Tinggi |
| T-AUTH-02 | Login | Password salah / akun PENDING | Login dengan password salah; login akun PENDING | Ditolak (401/403); pesan umum; rate limit aktif setelah percobaan berulang | Tinggi |
| T-AUTH-03 | Refresh token | Rotasi dan pencabutan | Refresh dua kali dengan token yang sama | Token lama ditolak setelah dipakai; logout mencabut token | Tinggi |
| T-ROLE-01 | RBAC | Siswa mengakses endpoint guru | Login siswa; panggil `POST /games` | 403 Forbidden | Tinggi |
| T-ROLE-02 | RBAC | Guru mengakses kelas yang bukan miliknya | Guru A memanggil `/reports/classes/{kelas guru B}` | 404/403; tidak ada data | Tinggi |
| T-REG-01 | Registrasi | Alur sekolah → Root → Admin | Daftar sekolah; Root approve; Admin login | Status PENDING → ACTIVE; Admin dapat login; audit log tercatat | Tinggi |
| T-REG-02 | Registrasi | Admin memvalidasi guru sekolah lain | Admin sekolah A approve pendaftaran guru sekolah B | Ditolak/404 | Tinggi |
| T-CON-01 | Materi | Status publikasi | Guru membuat DRAFT; siswa membuka; guru publish | DRAFT tidak terlihat siswa; PUBLISHED terlihat hanya oleh kelasnya | Sedang |
| T-MED-01 | Upload | Validasi file | Upload file .exe dan gambar melebihi batas | Ditolak dengan pesan jelas; file valid berhasil dan tampil via CDN | Tinggi |
| T-QUZ-01 | Kuis | Penilaian otomatis | Siswa mengerjakan kuis 5 soal | Skor sesuai kunci; percobaan melebihi batas ditolak | Sedang |
| T-ROLE-03 | RBAC 5 role | Wali murid memanggil endpoint guru/admin/siswa | Login wali; panggil `POST /games`, `GET /classes`, `/student/me`, `/admin/users` | 403 untuk semua; tidak ada data | Tinggi |
| T-ROLE-04 | RBAC 5 role | Admin Sekolah memanggil `/admin/*` | Login Admin; `GET /admin/schools` | 403 | Tinggi |
| T-ROLE-05 | Role tunggal | Satu pengguna satu role | Coba memberi akun wali role guru oleh non-Root | Ditolak; hanya Root mengubah role dengan konfirmasi + audit | Sedang |

## 28.3 Isolasi multi-tenant, Root, dan multiplayer (wajib)

| Test Case ID | Fitur | Skenario | Langkah | Expected Result | Priority |
|---|---|---|---|---|---|
| T-TEN-01 | Isolasi tenant | Sekolah A tidak dapat membaca data sekolah B | 1. Siapkan sekolah A dan B dengan data 2. Login guru A 3. Panggil GET detail materi/kelas/game/hasil dengan ID milik B | 404 (tidak ada data bocor); diuji untuk semua modul | Tinggi |
| T-TEN-02 | Isolasi tenant | Manipulasi `school_id` dari klien | Kirim `schoolId` sekolah B pada body/query saat membuat data sebagai guru A | `schoolId` diabaikan; data dibuat di sekolah A | Tinggi |
| T-TEN-03 | Isolasi tenant | Siswa sekolah A bergabung ke sesi sekolah B | Siswa A memasukkan PIN milik sesi sekolah B | Ditolak (`NOT_ALLOWED`/`PIN_INVALID`) | Tinggi |
| T-TEN-04 | Isolasi tenant | Sekolah SUSPENDED | Root suspend sekolah A; pengguna A mencoba login/lanjut | Login ditolak; token dicabut; sesi aktif dihentikan | Sedang |
| T-ROOT-01 | Root lintas sekolah | Root mengakses data semua sekolah | Login Root; GET `/admin/schools`, `/admin/users`, kelas/materi/game sekolah A dan B | Data kedua sekolah dapat dilihat dan dikelola; tidak terikat school_id | Tinggi |
| T-ROOT-02 | Root CRUD | Root menambah/mengubah sekolah dan pengguna | Root membuat sekolah + Admin; mengubah data pengguna sekolah B | Berhasil; entri audit dengan aktor, target, sebelum/sesudah | Tinggi |
| T-ROOT-03 | Root vs non-Root | Non-Root memanggil `/admin/*` | Login Admin Sekolah/Guru/Siswa; panggil `GET /admin/users` | 403 Forbidden; tidak ada data | Tinggi |
| T-ROOT-04 | Root vs non-Root | Admin Sekolah memakai `schoolId` sekolah lain | Admin A memanggil endpoint umum dengan `schoolId` sekolah B pada query/body | Diabaikan; hanya data sekolah A; ID sekolah B → 404 | Tinggi |
| T-ROOT-05 | Aksi destruktif | Hapus sekolah/pengguna tanpa konfirmasi | Root DELETE tanpa `X-Confirmation-Token`; lalu dengan token valid | Tanpa token ditolak; dengan token soft delete + audit; data dapat dipulihkan | Tinggi |
| T-ROOT-06 | Perlindungan Root | Root menghapus/menurunkan diri atau Root terakhir | Root menghapus akunnya; menurunkan role sendiri; menghapus Root terakhir | Ditolak dengan pesan jelas | Tinggi |
| T-ROOT-07 | Reset kredensial | Reset aman | Root reset kredensial pengguna | Token sekali pakai/password sementara wajib ganti; password lama tidak pernah tampil; audit tercatat | Tinggi |
| T-ROOT-08 | Audit | Audit aksi sensitif Root | Ubah role, suspend sekolah, ubah `system_settings` | Setiap aksi tercatat (`is_root_action`); Root melihat semua, Admin hanya sekolahnya | Tinggi |
| T-ROOT-09 | Game Center Root | Root memantau dan mengakhiri paksa sesi | Root GET sesi sekolah A; force-end sesi RUNNING; coba `session:start` sebagai host | Pantau dan force-end berhasil (audit); Root tidak dapat menjadi host | Sedang |
| T-GAME-01 | Join dengan PIN | Siswa bergabung via PIN valid | Guru buat sesi; siswa memasukkan PIN | Siswa muncul di lobby guru dan siswa lain | Tinggi |
| T-GAME-02 | Join via kelas | Siswa bergabung dari daftar sesi kelas | Siswa kelas yang diizinkan membuka Game Center → sesi aktif | Bergabung; siswa dari kelas lain tidak melihat sesi | Tinggi |
| T-GAME-03 | Peserta terputus | Reconnect | Matikan koneksi siswa saat RUNNING lalu nyalakan lagi | Rejoin otomatis; skor dan posisi dipertahankan; soal aktif tampil | Tinggi |
| T-GAME-04 | Guru menjeda | Pause | Host menekan pause saat soal berjalan | Timer berhenti di semua klien; jawaban tidak diterima | Tinggi |
| T-GAME-05 | Guru memulai kembali | Resume | Host menekan resume | Timer melanjutkan dari sisa waktu; `deadlineAt` baru | Tinggi |
| T-GAME-06 | Jawaban ganda | Kirim dua kali | Siswa mengirim `answer:submit` dua kali (juga via dua tab) | Jawaban kedua `ALREADY_ANSWERED`; skor tidak bertambah | Tinggi |
| T-GAME-07 | Timer habis | Jawaban terlambat | Kirim jawaban setelah `deadlineAt` | `TOO_LATE`; tidak ada skor; soal lanjut/terungkap sesuai pengaturan | Tinggi |
| T-GAME-08 | Skor tim | Team Battle Competition | Buat 2 tim (auto), semua menjawab beberapa soal | Skor individu dan skor tim sesuai rumus; leaderboard individu + tim benar | Tinggi |
| T-GAME-09 | Tim manual | Pindah anggota | Guru memindahkan siswa saat LOBBY dan saat RUNNING | Berhasil saat LOBBY; ditolak saat soal berjalan | Sedang |
| T-GAME-10 | Hasil akhir | Penyimpanan hasil | Selesaikan game | `game_scores`, `game_team_scores`, `game_results` tersimpan; muncul di laporan guru; tidak berubah saat game diedit | Tinggi |
| T-GAME-11 | Server authoritative | Manipulasi klien | Kirim skor/waktu palsu lewat payload | Diabaikan; skor hanya dari server | Tinggi |
| T-WS-01 | WebSocket | Autentikasi koneksi | Connect tanpa/dengan token kedaluwarsa | Koneksi ditolak | Tinggi |
| T-WS-02 | WebSocket | Event host oleh siswa | Siswa mengirim `session:start` | Ditolak (`NOT_ALLOWED`) | Tinggi |

## 28.4 Student Quick Access, Parent Portal, Lisensi, dan UI mobile-first

### Student Quick Access

| Test Case ID | Fitur | Skenario | Langkah | Expected Result | Priority |
|---|---|---|---|---|---|
| T-QA-01 | Quick Access | Metode mengikuti konfigurasi sekolah | Sekolah hanya mengaktifkan kode unik; coba metode nama | Ditolak (`METHOD_DISABLED`) | Tinggi |
| T-QA-02 | Quick Access | Nama tanpa konteks kelas | Kirim nama saja tanpa kode kelas | Ditolak; tidak ada pencarian lintas kelas | Tinggi |
| T-QA-03 | Quick Access | Nama + kelas benar | Kode kelas + nama → konfirmasi → “Ini aku” | Konfirmasi hanya nama depan + kelas; sesi `scope=student` dibuat | Tinggi |
| T-QA-04 | Quick Access | Nama kembar dalam kelas | Dua siswa bernama sama | Wajib nomor absen; tidak ada tebakan | Sedang |
| T-QA-05 | Quick Access | Nomor absen | Kelas + nomor absen benar; nomor absen tanpa kelas | Berhasil dengan kelas; tanpa kelas ditolak | Tinggi |
| T-QA-06 | Quick Access | Kode unik salah/benar | Kode salah lalu benar | Salah: pesan umum; benar: konfirmasi identitas | Tinggi |
| T-QA-07 | Quick Access | Lockout | Percobaan salah berulang melewati batas | Dikunci sementara; respons tidak membedakan “tidak ada” dan “salah” | Tinggi |
| T-QA-08 | Quick Access | Sesi berakhir | Tunggu kedaluwarsa; logout; guru mencabut sesi | Token lama 401; harus masuk ulang | Tinggi |
| T-QA-09 | Quick Access | Hak akses siswa | Siswa memanggil `/students/:lain`, `/classes`, `/admin/*`, `/parent/*` | 403/404; hanya data sendiri | Tinggi |
| T-QA-10 | Quick Access | Tidak ada enumerasi nama | Coba berbagai input; periksa semua respons | Tidak pernah mengembalikan daftar nama siswa | Tinggi |
| T-QA-11 | Quick Access | Siswa dinonaktifkan/pindah | Admin menonaktifkan siswa saat sesi aktif | Sesi dan kode dicabut | Sedang |
| T-QA-12 | Quick Access | Lintas sekolah | Kode sekolah A dengan identitas siswa sekolah B | Ditolak | Tinggi |

### Parent Portal

| Test Case ID | Fitur | Skenario | Langkah | Expected Result | Priority |
|---|---|---|---|---|---|
| T-PAR-01 | Parent Portal | Registrasi dan verifikasi kontak | Daftar → verifikasi → login; coba tautkan sebelum verifikasi | Tautan ditolak sebelum kontak terverifikasi | Tinggi |
| T-PAR-02 | Parent Portal | Penghubungan dengan kode | Masukkan kode valid → pratinjau → Hubungkan | Pratinjau hanya inisial + jenjang; relasi VERIFIED; kode USED | Tinggi |
| T-PAR-03 | Parent Portal | Kode tidak valid | Kode kedaluwarsa, dicabut, atau sudah terpakai | Ditolak dengan pesan umum; percobaan dihitung | Tinggi |
| T-PAR-04 | Parent Portal | Wali tidak melihat anak lain | Wali A memanggil `/parent/children/{anak B}/progress` | 404; tidak ada data | Tinggi |
| T-PAR-05 | Parent Portal | Beberapa anak | Hubungkan dua anak; ganti profil | Daftar dan data tiap anak benar | Sedang |
| T-PAR-06 | Parent Portal | Beberapa wali untuk satu anak | Ayah dan ibu memakai kode berbeda | Keduanya terhubung; saling tidak melihat akun | Sedang |
| T-PAR-07 | Parent Portal | Hanya-baca | Wali mencoba PATCH nilai/materi/hasil | 403/404; tidak ada perubahan | Tinggi |
| T-PAR-08 | Parent Portal | Catatan guru | Catatan TEACHER_ONLY dan SHARED_WITH_PARENT | Wali hanya melihat yang dibagikan | Tinggi |
| T-PAR-09 | Parent Portal | Relasi dicabut | Admin mencabut relasi | Akses wali langsung hilang (event `parent.link_revoked`) | Tinggi |
| T-PAR-10 | Parent Portal | Modul dinonaktifkan | Root menonaktifkan PARENT_PORTAL sekolah anak | `MODULE_DISABLED`; data tetap | Tinggi |
| T-PAR-11 | Parent Portal | Tampilan sesuai jenjang | Anak TK vs anak SD | TK: aktivitas, partisipasi, kompetensi dasar; SD: nilai, kuis, tugas | Sedang |
| T-PAR-12 | Parent Portal | Token wali di kanal lain | Pakai token wali di Socket.IO dan `/kiosk/*` | Ditolak | Tinggi |

### Lisensi, modul, dan mapel dinamis

| Test Case ID | Fitur | Skenario | Langkah | Expected Result | Priority |
|---|---|---|---|---|---|
| T-LIC-01 | Lisensi | Nonaktifkan modul | Root menonaktifkan GAME_CENTER sekolah A | Endpoint `MODULE_DISABLED`; sesi aktif dihentikan; data tetap; audit tercatat | Tinggi |
| T-LIC-02 | Lisensi | Aktifkan kembali | Root mengaktifkan lagi | Fitur kembali; data lama utuh | Tinggi |
| T-LIC-03 | Lisensi | Non-Root mengubah modul | Admin Sekolah memanggil `PUT /admin/schools/:id/modules/..` | 403 | Tinggi |
| T-LIC-04 | Lisensi | Modul inti | Coba menonaktifkan modul inti | Ditolak | Sedang |
| T-LIC-05 | Lisensi | Lisensi kedaluwarsa | Set EXPIRED | Sesuai kebijakan OD-29 (rekomendasi: baca-saja); tidak ada data dihapus | Tinggi |
| T-LIC-06 | Lisensi | Tidak lintas tenant | Lisensi sekolah A aktif; akses data sekolah B | Tetap 404 | Tinggi |
| T-LIC-07 | Komersial | Tidak ada pembayaran | Inspeksi endpoint, tabel, UI | Tidak ada payment/invoice/transaksi | Sedang |
| T-SUB-01 | Mapel dinamis | Tambah mapel baru | Root menambah mapel + jenjang + topik | Tersedia untuk guru tanpa perubahan kode/migrasi struktur | Tinggi |

### UI mobile-first

| Test Case ID | Fitur | Skenario | Langkah | Expected Result | Priority |
|---|---|---|---|---|---|
| T-UI-01 | Mobile-first | Dashboard Guru di HP | Buka Beranda/Kelas Saya/Pembelajaran/Game Center/Laporan | Bottom nav 5 menu; kartu ringkasan; tanpa scroll horizontal | Tinggi |
| T-UI-02 | Mobile-first | Dashboard Wali di HP | Beranda, Anak Saya, Aktivitas, Perkembangan, Profil | Bottom nav; satu kolom; tombol besar | Tinggi |
| T-UI-03 | Responsif | Laptop | Dashboard Guru di laptop | Sidebar ringkas; tabel + filter | Sedang |
| T-UI-04 | IFP/TK | Tombol besar dan minim teks | Kiosk di IFP | Tombol besar; teks minimal; audio; tidak ada menu administrasi | Tinggi |

## 28.5 Uji kompatibilitas IFP

Tidak diasumsikan semua IFP sama. Catat spesifikasi dan versi browser dari hasil pengecekan (**Menunggu observasi mitra** untuk perangkat mitra).

| Test ID | Item | Langkah | Expected | Priority |
|---|---|---|---|---|
| T-IFP-01 | Identitas perangkat | Buka halaman diagnostik (IF-07); catat model, Android/Android TV, browser, versi | Data tercatat di matriks perangkat | Tinggi |
| T-IFP-02 | Render layout | Buka Dashboard Guru, mode kelas, game | Tidak terpotong; teks terbaca dari jarak kelas | Tinggi |
| T-IFP-03 | Sentuhan | Tap, drag-and-drop, scroll | Responsif; alternatif tap berfungsi | Tinggi |
| T-IFP-04 | Audio/video | Putar MP3/MP4 dari CDN | Berjalan; volume dan kontrol berfungsi | Tinggi |
| T-IFP-05 | WebSocket | Host game dari IFP | Koneksi stabil selama sesi 15 menit | Tinggi |
| T-IFP-08 | Audio TTS TK | Panggil nama di kiosk; uji suara Indonesia pada tiap perangkat | Catat ketersediaan suara; fallback teks bila tidak ada | Tinggi |
| T-IFP-06 | Kinerja | Sesi game dengan 30+ peserta | Tidak lag signifikan | Sedang |
| T-IFP-07 | Koneksi buruk | Batasi bandwidth/putus sebentar | Indikator koneksi, reconnect, tidak crash | Sedang |
| T-IFP-09 | Kiosk 3 mode | Jalankan Individual, Cooperative, Team Battle di IFP | Sesi lengkap tanpa error; sentuh responsif; audio/TTS atau fallback | Tinggi |

## 28.6 TK Learning Mode (Individual, Cooperative, Team Battle)

| Test Case ID | Fitur | Skenario | Langkah | Expected Result | Priority |
|---|---|---|---|---|---|
| T-TK-01 | Kiosk Access | Kiosk mengakses kelas yang benar | Buat token kelas TK-A; buka tautan; panggil `/kiosk/me`, `/kiosk/games` | Kiosk session `scope=kiosk` kelas TK-A; daftar game kelas tampil | Tinggi |
| T-TK-02 | Kiosk Access | Kiosk tidak dapat mengakses kelas sekolah lain | Dengan token kelas A, kirim `classId`/`schoolId` kelas sekolah B di URL/body | Diabaikan/ditolak; data hanya kelas A; tidak ada data sekolah B | Tinggi |
| T-TK-03 | Kiosk Access | Kiosk tidak dapat membuka dashboard | Dengan kiosk session panggil `/tk/*`, `/admin/*`, `/students`, `/reports/*`; buka rute dashboard | 403 untuk semua; rute dashboard meminta login | Tinggi |
| T-TK-04 | Antrean | Nama dipanggil sesuai antrean | Mulai sesi metode urut daftar; panggil `turns/next` berulang | Urutan sesuai `sort_order`; nama dan teks pengumuman benar | Tinggi |
| T-TK-05 | Antrean | Tidak terpilih dua kali sebelum semua anak | Selesaikan beberapa giliran tanpa ULANGI | Anak yang COMPLETED tidak dipanggil lagi sampai semua anak mendapat giliran | Tinggi |
| T-TK-06 | PLAY | Game tidak dimulai otomatis setelah pemanggilan | Panggil nama; tunggu tanpa menekan PLAY | Status tetap CALLED/READY; tidak ada soal/timer berjalan | Tinggi |
| T-TK-07 | PLAY | Game hanya dimulai setelah PLAY | Coba `/play` saat CALLED; lalu setelah READY | Ditolak saat CALLED; berhasil saat READY (PLAYING) | Tinggi |
| T-TK-08 | Lewati | Anak dapat dilewati | Tekan LEWATI tanpa PIN; lalu dengan PIN pendamping | Tanpa PIN ditolak; dengan PIN status SKIPPED | Tinggi |
| T-TK-09 | Lewati | Anak yang dilewati dipanggil kembali | Selesaikan antrean awal | Anak SKIPPED muncul lagi di akhir antrean (baris baru) | Tinggi |
| T-TK-10 | Hasil | Hasil tersimpan atas nama anak yang benar | Anak X menyelesaikan giliran | `game_scores`, `game_answers`, `learning_results` terkait `student_id` X dan kategori | Tinggi |
| T-TK-11 | Pemulihan | Hasil tetap tersimpan setelah refresh | Refresh halaman saat PLAYING dan saat hasil tampil | Giliran dipulihkan; jawaban sebelumnya tidak hilang; tidak ada giliran ganda | Tinggi |
| T-TK-12 | Giliran | Giliran berikutnya berjalan benar | Tekan LANJUTKAN; sampai anak terakhir | Anak berikutnya dipanggil; setelah habis layar “Semua anak selesai” | Tinggi |
| T-TK-13 | Audio | Audio berfungsi | Panggil nama di IFP uji; tekan ulangi suara | Nama diucapkan; PLAY aktif setelah selesai; ulangi suara bekerja | Sedang |
| T-TK-14 | Audio | Fallback jika audio gagal | Nonaktifkan suara/TTS tidak tersedia | Nama tetap tampil besar; tombol ulangi suara; PLAY tetap dapat diaktifkan | Tinggi |
| T-TK-15 | Dashboard | Guru melihat hasil individu | Login guru kelas; buka detail anak | Riwayat, benar/salah, tren, kompetensi tampil; guru kelas lain tidak dapat melihat | Tinggi |
| T-TK-16 | Dashboard | Guru melihat laporan kelas | Buka ringkasan dan analisis kategori | Angka sesuai data sumber; observasi guru terpisah dari hasil otomatis | Tinggi |
| T-TK-17 | Profil siswa | Anak tanpa akun tetap punya riwayat | Buat profil TK tanpa akun; mainkan; cek riwayat; coba login anak | Tidak ada kredensial; riwayat permainan tercatat atas profil | Tinggi |
| T-TK-18 | Regresi SD/SMP | Siswa SD/SMP tetap memakai Student Quick Access | Masuk lewat Quick Access; bermain Game Center; coba token kiosk | Quick Access berfungsi; Game Center SD/SMP tidak berubah; token kiosk tidak memberi akses siswa | Tinggi |
| T-TK-19 | Token | Cabut dan rotasi token | Cabut token saat kiosk aktif; rotasi token | Permintaan berikutnya ditolak; token baru berfungsi; audit tercatat | Tinggi |
| T-TK-20 | Rencana sesi | Guru merencanakan Cooperative | Dashboard: pilih mode, game, peserta → CREATED; buka kiosk | Sesi muncul di “sesi siap”; mode tidak dapat diubah setelah RUNNING | Tinggi |
| T-TK-21 | Cooperative | Hasil kelompok dan partisipasi | Jalankan Cooperative dengan 4 anak | Setiap anak bergiliran dan tercatat; hasil kelompok di `game_team_scores`; partisipasi di `game_scores` | Tinggi |
| T-TK-22 | Cooperative | Tanpa kompetisi atau pengurangan | Beri jawaban salah | Pesan menyemangati; coba lagi; tidak ada pengurangan skor atau peringkat | Tinggi |
| T-TK-23 | Team Battle | Pembagian tim | Auto (seimbang) dan manual; ubah nama dan warna | Tim sesuai; anggota unik per sesi | Tinggi |
| T-TK-24 | Team Battle | Giliran bergantian | Jalankan 2 tim | Giliran bergantian antar tim dan antar anggota; tidak ada anak terlewat | Tinggi |
| T-TK-25 | Team Battle | Skor tim dan tampilan hasil | Selesaikan sesi | Skor tim + partisipasi tersimpan; tampilan tanpa label kalah; seri ditangani | Tinggi |
| T-TK-26 | Team Battle | Ubah tim saat RUNNING | Coba pindahkan anak | Ditolak | Sedang |
| T-TK-27 | Hasil ke profil | Partisipasi terlihat guru dan wali | Setelah Cooperative/Team Battle | Tampil di profil anak, dashboard guru, dan dashboard wali (partisipasi, bukan peringkat) | Tinggi |
| T-TK-28 | Aturan mode | Sesi tanpa mode | Buat rencana tanpa `gameMode` | Ditolak (BR-NEW-08) | Tinggi |
| T-TK-29 | Lisensi | Modul TK_MODE dinonaktifkan | Root menonaktifkan TK_MODE | Rencana/kiosk ditolak; data tetap | Tinggi |

## 28.7 Deployment test dan UAT

| Test ID | Item | Langkah | Expected | Priority |
|---|---|---|---|---|
| T-DEP-01 | Smoke test production | Setelah deploy: `/health`, login, buka materi, buat sesi | Semua hijau | Tinggi |
| T-DEP-02 | Rollback | Simulasikan rilis gagal | Rilis sebelumnya pulih < 10 menit | Tinggi |
| T-DEP-03 | Backup/restore | Restore dump ke DB uji | Data lengkap dan aplikasi berjalan | Tinggi |
| T-DEP-04 | Isolasi hosting | Pastikan deploy tidak mengubah folder kelompok lain | Tidak ada perubahan di luar path TIRTANUSA | Tinggi |
| T-UAT-01 | UAT guru | Guru mitra membuat materi dan game, menjalankan sesi | Tugas selesai tanpa bantuan; umpan balik dicatat | Tinggi |
| T-UAT-02 | UAT siswa | Siswa SD/SMP bermain game dan kuis | Mengerti alur; tidak ada error kritis | Sedang |
| T-UAT-03 | UAT TK | Guru TK mengaktifkan kiosk; anak bermain bergiliran di IFP | Guru tidak perlu login saat bermain; anak memahami PLAY; guru membaca dashboard | Tinggi |

# 29. Persiapan Implementasi

Checklist sebelum coding (centang saat selesai).

| Kelompok | Checklist | PJ |
|---|---|---|
| A. Tim | • Nama dan kontak anggota tercatat<br>• Pembagian tanggung jawab disepakati (bagian 21)<br>• Akun GitHub semua anggota, repository dibuat, branch protection aktif<br>• Aturan komunikasi (grup, waktu respons) dan jadwal rapat mingguan<br>• Papan GitHub Projects dan milestone MS1–MS5 | A1 |
| B. Teknis | • Node.js (versi sama dengan hasil verifikasi hosting), npm, Git, VS Code<br>• React + Vite, NestJS CLI, MySQL lokal, Postman/alat API<br>• Browser modern + akses IFP untuk pengujian<br>• ESLint/Prettier, `.editorconfig`, `.env.example` | A1, semua |
| C. Hosting | • Akses cPanel (kredensial hanya diketahui yang perlu) dan SSH<br>• Rencana seeding akun Root (kredensial dari secret, bukan repo)<br>• Subdomain TIRTANUSA dan api-TIRTANUSA; SSL aktif<br>• Database dan user MySQL khusus TIRTANUSA<br>• Checklist 24.2 selesai; Node.js App diuji<br>• Akun CDN + storage eksternal; backup DB terjadwal | A1, A4 |
| D. Mitra | • Data sekolah, jenjang, struktur kelas, mata pelajaran<br>• Kebutuhan guru dan siswa; observasi TK Al Kautsar<br>• Daftar anak TK (nama panggilan; izin penggunaan data anak), jumlah anak per kelas, jumlah IFP per kelas<br>• Kategori kompetensi TK dan jumlah soal per permainan<br>• Perangkat IFP (model, OS, browser) dan koneksi internet<br>• Konten pembelajaran yang akan dipakai<br>• Izin penggunaan data dan media | A1, A7 |
| E. Konten | • Materi contoh, gambar, audio, video<br>• Aset game TK (gambar hewan/buah/warna/angka), audio instruksi dan pujian<br>• Soal dan jawaban untuk Quiz Battle/Match It!<br>• Template game awal, ilustrasi dan ikon<br>• Daftar aset beserta lisensi | A7 |
| F. Quick Access dan Parent Portal | • Konfigurasi default metode Quick Access (OD-34)<br>• Kode kelas dan nomor absen per kelas dari sekolah mitra<br>• Kebijakan kode penghubung wali (masa berlaku, persetujuan, penerbit) — OD-28<br>• Kanal verifikasi kontak (email/SMTP; OTP HP bila ada) — OD-27<br>• Format kartu kode siswa/wali (cetak: lanjutan) | A1, A2, A4 |
| G. Lisensi dan modul | • Daftar modul dan paket awal (seed)<br>• Kebijakan lisensi kedaluwarsa dan modul nonaktif (OD-29)<br>• Konfirmasi: tidak ada fitur pembayaran | A1, A2 |
| H. Mata pelajaran | • Daftar mapel awal Matematika, Bahasa Inggris, IPAS per jenjang (contoh, bukan kurikulum final)<br>• Topik/kategori awal; konten TK Al Kautsar: **Menunggu observasi mitra** | A1, A7 |

# 30. Risk Register

| ID | Risiko | Prob. | Dampak | Level | Mitigasi | PJ |
|---|---|---|---|---|---|---|
| R-01 | Waktu UAS terbatas | Tinggi | Tinggi | Tinggi | Fokus MVP; potong cakupan; milestone mingguan; fitur lanjutan ditunda | A1 |
| R-02 | Kemampuan anggota tidak merata | Sedang | Sedang | Sedang | WP berbasis kompleksitas; buddy system; review PR; sesi berbagi pengetahuan | A1 |
| R-03 | Konflik Git | Sedang | Sedang | Sedang | Branch pendek, PR kecil, rebase rutin, CODEOWNERS, pembagian folder per modul | A1 |
| R-04 | Modul tidak terintegrasi | Sedang | Tinggi | Sedang | Kontrak API/WS lebih awal; integrasi mingguan di `development`; Swagger sebagai kontrak | A1 |
| R-05 | Hosting dipakai bersama (konflik/ketergantungan kelompok lain) | Tinggi | Sedang | Sedang | Folder/DB/subdomain terpisah; path tetap; koordinasi pengelola; jam deploy | A1 |
| R-06 | Keterbatasan RAM/CPU hosting | Sedang | Tinggi | Sedang | Pantau; optimasi; batasi koneksi; rencana cadangan VPS | A1 |
| R-07 | NestJS tidak didukung baik di cPanel | Sedang | Tinggi | Sedang | Verifikasi Minggu 1–2; go/no-go Minggu 3; backend ke VPS/hosting Node.js lain | A1 |
| R-08 | Masalah CDN/storage (biaya, kuota, akses) | Sedang | Sedang | Sedang | Verifikasi layanan lebih awal; abstraksi storage; opsi cadangan; batas upload | A4 |
| R-09 | Gangguan WebSocket (proxy/hosting/jaringan sekolah) | Sedang | Tinggi | Sedang | Uji di hosting; fallback polling; reconnect; REST cadangan untuk kontrol | A3 |
| R-10 | Kompatibilitas IFP berbeda-beda | Sedang | Tinggi | Sedang | Uji perangkat nyata sejak awal; halaman diagnostik; fitur sederhana; polyfill terbatas | A6 |
| R-11 | Kebocoran data antar sekolah | Rendah | Tinggi | Sedang | Tenant guard di backend; test T-TEN wajib di CI; review PR ketat | A2 |
| R-12 | Kehilangan data | Rendah | Tinggi | Sedang | Backup harian + uji restore; soft delete; migrasi terkontrol | A1 |
| R-13 | Perubahan kebutuhan mitra | Sedang | Sedang | Sedang | Observasi awal; backlog terkontrol; perubahan lewat persetujuan A1 | A1 |
| R-14 | Scope creep | Tinggi | Sedang | Sedang | Definisi MVP; fitur lanjutan masuk backlog; evaluasi tiap minggu | A1 |
| R-15 | Bug skor/timer pada multiplayer | Sedang | Tinggi | Sedang | Server-authoritative; unit test scoring; uji multi-perangkat | A3 |
| R-16 | Aset multimedia bermasalah lisensi | Sedang | Sedang | Sedang | Gunakan aset buatan sendiri/berlisensi terbuka; catat sumber di daftar aset | A7 |
| R-17 | Akun Root disalahgunakan/bocor (hak penuh) | Rendah | Tinggi | Sedang | Seeding terkendali; password kuat; rate limit ketat; MFA (OD-17); audit sensitif; jumlah Root minimum | A2 |
| R-18 | Penghapusan data tidak sengaja oleh Root | Sedang | Tinggi | Sedang | Soft delete; konfirmasi eksplisit + re-autentikasi; fitur restore; backup harian | A2 |
| R-19 | Bug TenantScope membuka akses lintas sekolah bagi non-Root | Rendah | Tinggi | Sedang | Scope dibuat server; platform hanya untuk ROOT; T-TEN dan T-ROOT di CI; review ketat | A2 |
| R-20 | Token kiosk bocor atau dipakai pihak tak berwenang | Sedang | Tinggi | Sedang | Hash di DB, tampil sekali, scope satu kelas, rate limit, cabut/rotasi cepat, audit, notifikasi penggunaan baru | A2 |
| R-21 | Anak menekan LEWATI/akhiri sesi tanpa sengaja | Sedang | Sedang | Sedang | Aksi pendamping dilindungi PIN; tombol tidak tampil bagi anak | A6 |
| R-22 | TTS tidak tersedia atau berbeda di IFP | Tinggi | Sedang | Sedang | Fallback teks + tombol ulangi; uji tiap perangkat; opsi rekaman audio (OD-21) | A6 |
| R-23 | Antrean/giliran rusak karena refresh atau koneksi putus | Sedang | Tinggi | Sedang | State di server, aksi idempoten, satu giliran aktif per sesi, test T-TK-11 | A3 |
| R-24 | Data anak (nama) terekspos atau privasi tidak terjaga | Rendah | Tinggi | Sedang | Kiosk hanya menampilkan anak yang sedang giliran; respons minimal; izin mitra (OD-13, OD-26); audit | A2 |
| R-25 | Skor/kompetensi disalahartikan sebagai penilaian anak | Sedang | Sedang | Sedang | Observasi guru terpisah; ambang dikonfirmasi guru (OD-22); bahasa dashboard netral | A1 |

| R-26 | Student Quick Access (nama/nomor absen) ditebak atau disalahgunakan | Sedang | Sedang | Sedang | Rate limit + lockout, konfirmasi identitas, masa sesi pendek, hak akses siswa kecil; opsi hanya kode unik (OD-34) | A2 |
| R-27 | Wali murid melihat data anak yang salah (relasi keliru/kode bocor) | Rendah | Tinggi | Sedang | Kode hash + kedaluwarsa + dapat dicabut; pratinjau minimal; persetujuan opsional; scope parent; test T-PAR | A4 |
| R-28 | Verifikasi kontak wali (biaya OTP, email tidak terkirim) | Sedang | Sedang | Sedang | Verifikasi email dahulu; OTP HP hanya bila layanan tersedia (OD-27) | A4 |
| R-29 | Cakupan Revisi 03 terlalu besar (13 modul, 5 role, 3 mode TK) | Tinggi | Tinggi | Tinggi | Urutan MVP 4.3; buddy system; potong template/konten; fitur lanjutan ditunda | A1 |
| R-30 | Konfigurasi lisensi/modul salah memutus akses sekolah | Rendah | Tinggi | Sedang | Konfirmasi + audit; data tidak dihapus; modul inti tidak dapat dinonaktifkan; test T-LIC | A2 |
| R-31 | Dashboard mobile-first kurang teruji di HP nyata | Sedang | Sedang | Sedang | Uji di beberapa HP; QA A7; komponen bottom-nav bersama | A5 |
| R-32 | Cooperative/Team Battle TK terlalu kompleks atau menekan anak | Sedang | Sedang | Sedang | Kompetisi sederhana; parameter dapat diatur; uji dengan guru mitra; mulai dari Individual | A3 |
| R-33 | Kebijakan retensi dan izin data anak belum ada | Sedang | Tinggi | Sedang | Minimalkan data; OD-30 dan OD-13; izin tertulis mitra sebelum uji nyata | A1 |

> **Level risiko**
> - Level = kombinasi Probabilitas dan Dampak (Tinggi/Sedang/Rendah). Risiko Level Tinggi dibahas di rapat mingguan.

# 31. Open Decisions dan Assumptions

Bagian ini mencatat hal yang belum/sudah diputuskan. Keputusan Revisi 03 yang **final** dicantumkan di 31.1. Hasil observasi TK Al Kautsar **tidak diasumsikan**: bila belum ada, tertulis “Menunggu observasi mitra”.

**Label status:** Sudah diputuskan · Menunggu observasi mitra · Menunggu persetujuan dosen · Menunggu verifikasi teknis hosting/IFP · Menjadi pengembangan berikutnya.

## 31.1 Keputusan final Revisi 03 (tidak perlu ditanyakan kembali)

| Keputusan | Status |
|---|---|
| 5 role (Root, Admin Sekolah, Guru, Siswa, Wali Murid); Root kontrol penuh | Sudah diputuskan |
| Siswa TK tanpa login + profil siswa; TK Kiosk | Sudah diputuskan |
| Siswa SD/SMP memakai Student Quick Access (nama / nomor absen / kode unik, dikonfigurasi sekolah) | Sudah diputuskan |
| Parent Portal dengan akun mandiri dan Parent Linking Code | Sudah diputuskan |
| TK Learning Mode: Individual, Cooperative, Team Battle; satu IFP layar utama | Sudah diputuskan |
| Dashboard Guru dan Wali Murid mobile-first; IFP UI khusus | Sudah diputuskan |
| Mapel awal Matematika, Bahasa Inggris, IPAS; sistem dinamis | Sudah diputuskan |
| Persiapan lisensi (status, paket, modul) tanpa pembayaran | Sudah diputuskan |
| 13 modul, Modular Monolith, tanpa microservices; teknologi utama tidak berubah | Sudah diputuskan |

## 31.2 Open Decisions

| ID | Pertanyaan | Mengapa penting | Opsi | Rekomendasi awal (bukan final) | Konfirmasi oleh | Status |
|---|---|---|---|---|---|---|
| OD-01 | Multiplayer menampilkan soal di perangkat siswa, IFP saja, atau keduanya? | Menentukan UI, beban data, dan kebutuhan perangkat siswa | (a) siswa saja (b) IFP saja (c) keduanya | (c): soal di IFP/host + opsi di perangkat siswa; mode “IFP saja” untuk kelas tanpa perangkat siswa | A1 + guru mitra | Menunggu observasi mitra |
| OD-02 | Urutan soal sama untuk semua peserta atau boleh berbeda? | Memengaruhi leaderboard dan sinkronisasi | (a) sama (b) diacak per siswa | Live: sama; Individual: acak opsional | A1, A3 | Sudah diputuskan (REKOMENDASI): urutan sama untuk Live; acak untuk Individual |
| OD-03 | Game/materi buatan guru boleh dibagikan ke sekolah lain? | Memengaruhi tenant, skema `school_id`, privasi | (a) tidak (b) bagikan ke publik (c) bank konten dengan persetujuan | (a) untuk MVP; (c) tahap lanjut | Dosen/A1 + mitra | Menunggu persetujuan dosen |
| OD-04 | Pendaftaran siswa SD/SMP: satu per satu, impor massal, atau keduanya? | Beban Admin; fitur impor | (a) satuan (b) impor CSV (c) keduanya | (a) MVP, (b) tahap lanjut | A1 + Admin mitra | Menjadi pengembangan berikutnya (impor massal); satuan diputuskan MVP |
| OD-05 | Detail paket dan resource hosting yang benar-benar dialokasikan? | Menentukan kelayakan backend dan jumlah peserta | Tanya pengelola; uji nyata | Verifikasi Minggu 1–2 | A1 + pengelola hosting | Menunggu verifikasi teknis hosting |
| OD-06 | Versi Node.js yang tersedia di ArenHost? | Kompatibilitas NestJS/dependensi | Tersedia/tidak sesuai | Sesuaikan versi dependensi dengan hasil cek | A1, A4 | Menunggu verifikasi teknis hosting |
| OD-07 | Dukungan WebSocket dan proses NestJS di hosting? | Menentukan Game Center real-time | (a) didukung (b) hanya polling (c) tidak | Uji Minggu 2; jika (c) pindahkan backend (21.7) | A1, A3 | Menunggu verifikasi teknis hosting |
| OD-08 | Kapasitas dan batas layanan storage eksternal? | Biaya, batas upload, kelayakan video | R2 / Bunny / Cloudinary / lainnya | Storage S3-compatible + CDN; verifikasi harga/kuota | A1, A4 + dosen | Menunggu persetujuan dosen |
| OD-09 | Detail IFP dan versi browser Android/Android TV? | Kompatibilitas UI dan WebSocket | Cek langsung perangkat | Kumpulkan data saat observasi; uji di perangkat | A6, A7 | Menunggu observasi mitra |
| OD-10 | Kebutuhan mitra setelah observasi? | Dapat mengubah prioritas fitur | Hasil observasi TK Al Kautsar | Observasi Minggu 1–2 dan perbarui backlog | A1 | Menunggu observasi mitra |
| OD-11 | Deadline UAS dan target implementasi? | Menentukan timeline dan cakupan MVP | Tanya dosen | Kunci tanggal; sesuaikan bagian 24 | A1 + dosen | Menunggu persetujuan dosen |
| OD-12 | Jenis materi dan mata pelajaran prioritas? | Menentukan template, konten contoh, dan data uji | Mapel/tema TK, SD, SMP | Pilih 2–3 tema per jenjang untuk demo | A1, A7 + mitra | Sudah diputuskan: Matematika, Bahasa Inggris, IPAS; konten TK menunggu observasi mitra |
| OD-13 | Kebijakan retensi data dan izin orang tua/sekolah? | Privasi data anak | Retensi per tahun ajaran; izin tertulis | Minimalkan data pribadi; izin tertulis mitra sebelum uji nyata | A1 + mitra | Menunggu observasi mitra |
| OD-14 | Aturan skor tim Competition (jumlah vs rata-rata)? | Keadilan jika ukuran tim berbeda | Jumlah / rata-rata / seimbangkan tim | Rata-rata jika ukuran berbeda; tim seimbang saat auto | A3 + A1 | Sudah diputuskan (REKOMENDASI): rata-rata bila ukuran berbeda |
| OD-15 | Format login siswa (NIS, username, atau email)? | UX dan keunikan akun | NIS / username buatan Admin | Username dari Admin, unik per sekolah | A1, A2 + mitra | Diganti: login siswa kini Student Quick Access (OD-34) |
| OD-16 | Batas peserta per sesi dan waktu idle lobby? | Beban server dan keamanan PIN | Mis. 40 peserta; idle 30 menit | Konfigurabel; mulai 40 dan 30 menit | A3 + A1 | Sudah diputuskan (REKOMENDASI): konfigurabel 40 / 30 menit |
| OD-17 | Perlindungan akun Root: apakah MFA dipakai, berapa jumlah Root, dan berapa lama data soft-delete disimpan sebelum purge? | Root berhak penuh sehingga risiko tinggi bila bocor; retensi memengaruhi privasi | MFA: tidak / TOTP; Root: 1–2; retensi: 30/90 hari | Minimal 2 akun Root (satu cadangan); MFA TOTP dipertimbangkan setelah MVP; retensi 30–90 hari | A1, A2 + dosen | Menunggu persetujuan dosen/tim |
| OD-18 | Apakah penggunaan CDN untuk font/ikon/library opsional + aset media (dan opsional aset hasil build) memenuhi kewajiban CDN, mengingat Tailwind dikompilasi saat build? | Menentukan kepatuhan terhadap arahan dosen | (a) font/ikon/library via CDN + media via CDN (b) tambah aset build via CDN pull-zone (c) Tailwind Play CDN (hanya prototipe) | (a), dan (b) jika diminta; (c) tidak untuk production | A1 + dosen | Menunggu persetujuan dosen |
| OD-19 | Apakah satu sesi TK = satu game untuk semua anak, atau tiap anak memilih game sendiri saat gilirannya? | Memengaruhi antrean, UI, dan laporan | (a) satu game per sesi (b) anak memilih tiap giliran | (a): sederhana dan adil; (b) tahap lanjut bila diminta guru | Guru TK mitra + A1 | Sudah diputuskan (REKOMENDASI): satu game per sesi; pilihan per giliran menjadi pengembangan berikutnya |
| OD-20 | Arti “urutan giliran berlanjut dari sesi sebelumnya”: memutar daftar mulai setelah anak terakhir, atau hanya anak yang belum pernah bermain? | Menentukan logika antrean | (a) putar daftar (b) prioritaskan yang belum bermain | (b) dengan fallback (a); dikonfirmasi guru | Guru TK + A3 | Menunggu observasi mitra |
| OD-21 | Suara pemanggilan: TTS browser, rekaman nama, atau layanan TTS? Bahasa/suara apa? | Kualitas dan ketersediaan di IFP bervariasi | TTS browser / rekaman / layanan eksternal | TTS browser + fallback; rekaman sebagai lanjutan | A6, A7 + mitra | Menunggu verifikasi teknis IFP |
| OD-22 | Ambang kompetensi “dikuasai / perlu latihan” dan aturan bintang? | Agar laporan tidak menyesatkan | Mis. dikuasai ≥80% pada 3 permainan terakhir; bintang ≥50%/≥80% | Gunakan angka awal sebagai default yang dapat diatur | Guru TK + A4 | Menunggu observasi mitra |
| OD-23 | Masa berlaku token kiosk, umur kiosk session, penyimpanan di IFP, dan format PIN pendamping? | Keseimbangan keamanan dan kemudahan guru | Tanpa kedaluwarsa / per semester; PIN 4–6 digit | Kedaluwarsa opsional, mudah dicabut; PIN 4–6 digit | A1, A2 + guru | Menunggu persetujuan tim |
| OD-24 | Alamat khusus TK: rute `/tk` pada subdomain yang ada atau subdomain terpisah? Berapa IFP per kelas? | DNS/SSL hosting bersama dan jumlah perangkat aktif | Rute `/tk` / subdomain tk | Rute `/tk` (tanpa subdomain baru) | A1 + pengelola hosting | Menunggu verifikasi teknis hosting |
| OD-25 | Template TK mana yang masuk MVP (dari lima template) dan jumlah soal per game? | Menentukan beban A3/A6/A7 | Dua (Guess the Picture, Match It!) atau lima | Dua pada MVP; tiga lainnya bertahap | A1 + mitra | Menunggu observasi mitra |
| OD-26 | Data anak yang disimpan dan ditampilkan: nama lengkap atau nama panggilan; foto; izin orang tua/sekolah? | Privasi anak | Nama panggilan saja / nama lengkap; tanpa foto | Nama panggilan di kiosk; nama lengkap hanya di dashboard; tanpa foto; izin tertulis mitra | A1 + mitra (terkait OD-13) | Menunggu observasi mitra |
| OD-27 | Kanal verifikasi kontak wali murid: email saja, atau juga OTP HP (SMS/WhatsApp)? | Biaya, deliverability, dan kemudahan wali | Email / OTP HP / keduanya | Email pada MVP; OTP HP bila ada layanan dan anggaran | A1, A4 + dosen | Menunggu verifikasi teknis hosting |
| OD-28 | Kebijakan kode penghubung: masa berlaku, batas pakai, siapa penerbit (guru/Admin), perlu persetujuan sekolah? | Keamanan relasi wali–anak dan beban kerja sekolah | Masa berlaku beberapa hari; 1 kali pakai; persetujuan opsional | Berlaku terbatas, sekali pakai, penerbit Admin dan guru kelas, persetujuan opsional per sekolah | A1, A2 + mitra | Menunggu observasi mitra |
| OD-29 | Perilaku lisensi kedaluwarsa/dinonaktifkan dan modul nonaktif: baca-saja atau tutup total? | Pengalaman pengguna dan kebijakan data | Baca-saja / tutup / masa tenggang | Baca-saja untuk data historis; fitur modul ditutup; data tidak dihapus | A1 + dosen | Menunggu persetujuan dosen |
| OD-30 | Kebijakan retensi data anak (hasil, sesi, kode, token) dan penghapusan permanen | Privasi anak dan kepatuhan | Retensi per tahun ajaran; purge setelah N hari soft delete | Retensi per tahun ajaran; purge terjadwal setelah masa soft delete (30–90 hari) | A1 + mitra + dosen | Menunggu observasi mitra |
| OD-31 | Detail lisensi dan batas penggunaan paket (jumlah siswa/guru/storage) serta daftar paket | Struktur komersial masa depan | Paket tunggal / beberapa paket; batas hanya dicatat / ditegakkan | Satu–dua paket contoh; batas dicatat (`limits`) dan belum ditegakkan pada PBL | A1 + dosen | Menjadi pengembangan berikutnya |
| OD-32 | Format laporan yang diinginkan mitra (guru/wali): isi, grafik, ekspor | Menentukan desain laporan dan dashboard wali | Ringkasan visual / tabel / ekspor PDF-CSV | Ringkasan visual di dashboard; ekspor sebagai lanjutan | A1, A7 + mitra | Menunggu observasi mitra |
| OD-33 | Akun wali murid bersifat global (satu akun lintas sekolah) atau per sekolah? | Wali dengan anak di dua sekolah; isolasi tenant | Global / per sekolah | Global (`school_id` NULL) dengan relasi per anak; akses dibatasi relasi VERIFIED | A1, A2 + dosen | Sudah diputuskan (REKOMENDASI) — menunggu persetujuan tim |
| OD-34 | Default metode Student Quick Access dan batas Root (TTL sesi, lockout); apakah nama/nomor absen diizinkan sekolah? | Keseimbangan kemudahan dan keamanan siswa | Kode unik saja / + nomor absen / + nama | Kode unik sebagai default; nama/nomor absen opsional per sekolah dengan kode kelas + konfirmasi | A1, A2 + mitra | Menunggu observasi mitra |
| OD-35 | Parameter Cooperative/Team Battle TK: item per giliran, jumlah tim maksimum, ada/tidak timer | Beban anak dan kesederhanaan | 1–3 item; 2–4 tim; tanpa timer/timer longgar | 1 item per giliran; 2–3 tim; timer longgar opsional | Guru TK mitra + A3 | Menunggu observasi mitra |
| OD-36 | Detail perangkat IFP (model, OS, browser) dan jumlah IFP per kelas TK | Kompatibilitas, TTS, WebSocket | Data perangkat mitra | Uji di perangkat nyata | A6, A7 + mitra | Menunggu observasi mitra |

## 31.3 Asumsi

| ID | Asumsi | Dampak jika salah |
|---|---|---|
| AS-01 | Hosting mendukung Node.js App untuk NestJS (belum diverifikasi) | Backend dipindah ke VPS/hosting Node.js lain |
| AS-02 | Satu kelompok memakai subdomain dan database terpisah di cPanel bersama | Perlu koordinasi tambahan atau staging lokal |
| AS-03 | IFP memiliki browser modern yang dapat menjalankan aplikasi web | Perlu penyederhanaan UI/polyfill atau perangkat lain |
| AS-04 | Siswa SD/SMP memiliki perangkat atau akses perangkat bersama untuk Live Multiplayer | Gunakan mode IFP-saja atau mode individual |
| AS-05 | Ukuran satu sesi game sekitar 40 peserta | Perlu uji beban dan optimasi bila lebih besar |
| AS-06 | Mitra mengizinkan penggunaan data/media untuk uji coba | Gunakan data dan konten dummy |
| AS-07 | Jadwal UAS memungkinkan ±14 minggu | Potong cakupan sesuai prioritas MVP |
| AS-08 | Siswa SD/SMP memiliki akses perangkat (sendiri atau bersama) untuk Student Quick Access | Pakai perangkat kelas bersama/IFP atau mode guru-login |
| AS-09 | Wali murid memiliki email atau HP untuk registrasi | Registrasi dibantu sekolah (mekanisme alternatif: OD-27) |
| AS-10 | Satu IFP per kelas TK cukup untuk tiga mode (anak bergiliran) | Jadwal sesi diatur guru; lihat OD-36 |

# 32. Definition of Done

| Level | Kriteria selesai |
|---|---|
| Fitur / task | • Memenuhi kriteria penerimaan dan business rule terkait (ID BR dikutip)<br>• Pemeriksaan role dan tenant diterapkan serta diuji<br>• Validasi input dan penanganan error ada<br>• Unit/integration test relevan lulus<br>• Tidak ada secret di kode; dokumentasi/kontrak diperbarui |
| Pull Request | • CI hijau; minimal 1 reviewer menyetujui (modul kritis: A1 + PJ)<br>• Deskripsi PR lengkap; migrasi (jika ada) direview<br>• UI: tangkapan layar dan uji di layar kecil + besar |
| Fitur TK Kiosk | • Hanya memakai `/kiosk/*` dengan `KioskGuard`; sekolah/kelas dari token<br>• Aksi idempoten dan pulih setelah refresh<br>• Hasil tersimpan per anak; tanpa leaderboard<br>• Fallback audio berfungsi; diuji di minimal satu IFP<br>• T-TK relevan lulus |
| Fitur Root / endpoint administratif | • Berada di jalur `/admin/*` dengan `@Roles(ROOT)`<br>• Sekolah target eksplisit; aksi destruktif memakai konfirmasi + soft delete<br>• Audit log mencatat aktor, target, sebelum/sesudah<br>• T-ROOT dan T-TEN relevan lulus |
| Modul | • Seluruh endpoint modul terdokumentasi (Swagger) dan teruji<br>• Test role dan tenant modul lulus<br>• Terintegrasi dengan frontend dan diuji end-to-end |
| MVP | • Semua fitur MVP (bagian 9) berjalan<br>• Test case prioritas Tinggi bagian 28 lulus, termasuk T-TEN dan T-GAME<br>• Diuji pada minimal satu IFP<br>• Deployment dan backup teruji; dokumentasi pengguna siap |
| Deployment | • Rilis dari `main`; smoke test lulus<br>• Backup sebelum migrasi; rollback teruji<br>• Tidak ada perubahan di luar folder/DB TIRTANUSA |
| Parent Portal / Quick Access | • Scope `parent`/`student` diperiksa di backend<br>• Relasi VERIFIED / sesi server diuji<br>• Rate limit + lockout aktif<br>• T-QA / T-PAR relevan lulus |
| TK Learning Mode (3 mode) | • Mode ditetapkan sebelum sesi berjalan<br>• Partisipasi tiap anak tercatat<br>• Tanpa leaderboard antar anak<br>• T-TK relevan lulus; diuji di minimal satu IFP |
| Lisensi dan modul | • `ModuleGuard` aktif<br>• Data historis tidak terhapus saat modul nonaktif<br>• T-LIC lulus; tidak ada fitur pembayaran |

# 33. Penutup

Dokumen ini adalah pedoman kerja internal tim TIRTANUSA. Keputusan yang sudah ditetapkan diikuti; hal yang belum jelas dicatat di bagian 31 agar diputuskan bersama dosen, mitra, dan pengelola hosting. Seluruh fitur dalam dokumen ini masih **rancangan** — belum ada yang diterapkan atau diuji.

## Langkah berikutnya (Minggu 1–2)

- [ ] Rapat tim: setujui Revisi 03, pembagian WP (bagian 21), dan aturan GitHub.
- [ ] Buat repository, branch protection, papan proyek (A1, A4).
- [ ] Verifikasi hosting (checklist 24.2) termasuk Node.js App dan WebSocket (A1, A4, A3).
- [ ] Observasi TK Al Kautsar: jawab OD-01, OD-09, OD-10, OD-12, OD-25, OD-26, OD-32 (A1, A7).
- [ ] Konfirmasi dosen: OD-11 (jadwal UAS), OD-18 (CDN), OD-29 (kebijakan lisensi).
- [ ] Mulai desain UI (A7) dan desain DB final (A1, A2).
