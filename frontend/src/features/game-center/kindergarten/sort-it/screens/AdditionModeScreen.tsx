/**
 * AdditionModeScreen.tsx — Layar pilihan kategori berhitung (Tambah 1–5 atau Tambah 1–10) sebelum masuk daftar murid.
 * Menampilkan aset ilustrasi WebP beresolusi penuh (addition-1-5.webp & addition-1-10.webp) di tengah lautan,
 * dan datanya membaca TeacherAdditionModeConfig agar mudah disesuaikan dengan input soal guru dari Dashboard nanti.
 */
import React from 'react'
import additionOneFiveImg from '../assets/addition-1-5.webp'
import additionOneTenImg from '../assets/addition-1-10.webp'
import { ModeBannerGrid } from '../components/ModeBannerGrid'
import type { AdditionRangeOption, TeacherAdditionModeConfig } from '../types'

interface AdditionModeScreenProps {
  modes: readonly TeacherAdditionModeConfig[]
  selectedRange: AdditionRangeOption
  onSelectMode: (range: AdditionRangeOption) => void
}

export const AdditionModeScreen: React.FC<AdditionModeScreenProps> = ({
  modes,
  selectedRange,
  onSelectMode,
}) => {
  return (
    <ModeBannerGrid
      items={modes.map((mode) => {
        const customCount = mode.customQuestions?.length ?? 0
        const effectiveQuestionCount = customCount > 0 ? customCount : mode.questionLimit

        return {
          key: mode.range,
          imageSrc: mode.range === '1-5' ? additionOneFiveImg : additionOneTenImg,
          ariaLabel: `${mode.title} — ${mode.subtitle} (${effectiveQuestionCount} Soal)`,
          subtitle: mode.subtitle,
          countBadge: `${effectiveQuestionCount} Soal`,
          showCustomBadge: customCount > 0,
          isActive: selectedRange === mode.range,
          onSelect: () => onSelectMode(mode.range),
        }
      })}
    />
  )
}
