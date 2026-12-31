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
        const effectiveQuestionCount = Math.max(mode.questionLimit, customCount)
        const hasCustomOps =
          Boolean(mode.operators && (mode.operators.length !== 1 || mode.operators[0] !== '+'))
        const showBadge =
          customCount > 0 ||
          hasCustomOps ||
          mode.range === '5-10' ||
          effectiveQuestionCount !== 6

        return {
          key: mode.range,
          imageSrc: mode.range === '1-5' ? additionOneFiveImg : additionOneTenImg,
          ariaLabel: `${mode.title} — ${mode.subtitle} (${effectiveQuestionCount} Soal)`,
          subtitle: `${mode.title} • ${mode.subtitle}`,
          countBadge: `${effectiveQuestionCount} Soal`,
          showCustomBadge: showBadge,
          isActive: selectedRange === mode.range,
          onSelect: () => onSelectMode(mode.range),
        }
      })}
    />
  )
}
