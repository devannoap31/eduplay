/**
 * students.ts — Pengelola daftar murid dan avatar karakter untuk game Sort It!.
 * Mengubah data murid dari backend Kiosk (fetchKioskStudents) menjadi format SortStudent,
 * serta menyediakan daftar murid contoh saat game dibuka offline/tanpa kode kelas.
 */
import { getAssetUrl } from '@/utils/asset.util'
import type { KioskStudentDto } from '../../../../../services/kiosk.service'
import type { SortStudent } from '../types'

const AVATAR_URLS = {
  boy: getAssetUrl('characters/people/anak-rambut-pendek.svg'),
  hijab: getAssetUrl('characters/people/anak-jilbab.svg'),
  girl: getAssetUrl('characters/people/anak-rambut-panjang.svg'),
} as const

// Nama perempuan umum untuk memilih avatar yang paling cocok secara visual saat gender belum tersedia
const FEMALE_NAME_HINT =
  /^(aisyah|alya|citra|dinda|farah|hana|kayla|keisya|nabila|salsabila|sinta|sari|putri|rania|syifa|intan|cahya|dina)/i

/** Menentukan URL avatar SVG karakter anak berdasarkan avatarAsset, nama panggilan, atau urutan indeks. */
export function resolveSortStudentAvatar(name: string, idx: number, avatarAsset?: string | null): string {
  if (avatarAsset && (avatarAsset.startsWith('http') || avatarAsset.startsWith('/'))) {
    return avatarAsset
  }
  if (FEMALE_NAME_HINT.test(name.trim())) {
    return idx % 2 === 0 ? AVATAR_URLS.hijab : AVATAR_URLS.girl
  }
  if (idx % 3 === 0) return AVATAR_URLS.boy
  if (idx % 3 === 1) return AVATAR_URLS.hijab
  return AVATAR_URLS.girl
}

/** Mengubah daftar murid dari backend Kiosk menjadi tipe SortStudent yang dipakai SortItGame. */
export function mapKioskStudentsToSort(list: readonly KioskStudentDto[]): SortStudent[] {
  return list.map((item, idx) => {
    const displayName = (item.nickname || item.fullName || `Siswa ${idx + 1}`).trim()
    return {
      id: item.id,
      name: displayName,
      fullName: item.fullName ?? displayName,
      className: item.class?.name ?? undefined,
      avatarUrl: resolveSortStudentAvatar(displayName, idx, item.avatarAsset),
      isMock: false,
    }
  })
}

/** Daftar 10 murid contoh untuk simulasi di layar IFP jika belum terhubung dengan server/kode unik kelas. */
export const MOCK_SORT_STUDENTS: SortStudent[] = [
  { id: 'mock-aditya', name: 'Aditya', fullName: 'Aditya Pratama', className: 'TK A Ceria', avatarUrl: AVATAR_URLS.boy, isMock: true },
  { id: 'mock-aisyah', name: 'Aisyah', fullName: 'Aisyah Putri', className: 'TK A Ceria', avatarUrl: AVATAR_URLS.hijab, isMock: true },
  { id: 'mock-alif', name: 'Alif', fullName: 'Alif Ramadhan', className: 'TK A Ceria', avatarUrl: AVATAR_URLS.boy, isMock: true },
  { id: 'mock-alya', name: 'Alya', fullName: 'Alya Safitri', className: 'TK A Ceria', avatarUrl: AVATAR_URLS.girl, isMock: true },
  { id: 'mock-bima', name: 'Bima', fullName: 'Bima Saputra', className: 'TK A Ceria', avatarUrl: AVATAR_URLS.boy, isMock: true },
  { id: 'mock-citra', name: 'Citra', fullName: 'Citra Maharani', className: 'TK B Melati', avatarUrl: AVATAR_URLS.girl, isMock: true },
  { id: 'mock-daffa', name: 'Daffa', fullName: 'Daffa Akbar', className: 'TK B Melati', avatarUrl: AVATAR_URLS.boy, isMock: true },
  { id: 'mock-hana', name: 'Hana', fullName: 'Hana Zahra', className: 'TK B Melati', avatarUrl: AVATAR_URLS.hijab, isMock: true },
  { id: 'mock-nabila', name: 'Nabila', fullName: 'Nabila Rahma', className: 'TK B Melati', avatarUrl: AVATAR_URLS.hijab, isMock: true },
  { id: 'mock-zidan', name: 'Zidan', fullName: 'Zidan Prakoso', className: 'TK B Melati', avatarUrl: AVATAR_URLS.boy, isMock: true },
]
