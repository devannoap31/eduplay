/**
 * ColorModeScreen.tsx — Layar pilihan kategori Tebak Warna (4 Warna atau 6 Warna) sebelum masuk daftar murid.
 * Menampilkan aset ilustrasi WebP beresolusi penuh (color-4.webp & color-6.webp) di tengah lautan,
 * dan datanya tetap membaca TeacherColorModeConfig agar siap disesuaikan dengan input soal guru dari Dashboard nanti.
 */
import React from 'react'
import colorFourImg from '../assets/color-4.webp'
import colorSixImg from '../assets/color-6.webp'
import { ModeBannerGrid } from '../components/ModeBannerGrid'
import type { ColorCountOption, TeacherColorModeConfig } from '../types'

interface ColorModeScreenProps {
  modes: readonly TeacherColorModeConfig[]
  selectedColorCount: ColorCountOption
  onSelectMode: (count: ColorCountOption) => void
}

export const ColorModeScreen: React.FC<ColorModeScreenProps> = ({
  modes,
  selectedColorCount,
  onSelectMode,
}) => {
  return (
    <ModeBannerGrid
      items={modes.map((mode) => {
        const customCount = mode.customItems?.length ?? 0
        const countLabel =
          customCount > 0
            ? `${customCount} Benda`
            : mode.minDrawCount < mode.drawCount
              ? `${mode.minDrawCount}–${mode.drawCount} Benda`
              : `${mode.drawCount} Benda`

        return {
          key: String(mode.colorCount),
          imageSrc: mode.colorCount === 4 ? colorFourImg : colorSixImg,
          ariaLabel: `${mode.title} — ${mode.subtitle} (${countLabel})`,
          subtitle: mode.subtitle,
          countBadge: countLabel,
          showCustomBadge: customCount > 0,
          isActive: selectedColorCount === mode.colorCount,
          onSelect: () => onSelectMode(mode.colorCount),
        }
      })}
    />
  )
}
