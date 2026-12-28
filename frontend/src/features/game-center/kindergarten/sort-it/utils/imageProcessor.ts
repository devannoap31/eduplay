/**
 * imageProcessor.ts — Pengolah foto unggahan guru di browser (tanpa beban server tambahan):
 * 1) Deteksi & hapus latar belakang otomatis (edge flood-fill agar bagian putih di dalam objek tidak ikut terhapus)
 * 2) Pangkas ruang kosong tepi & posisikan objek rapi di tengah kanvas persegi 280x280
 * 3) Ekspor ke format .webp ringan agar serasi dengan seluruh aset Sort It!.
 */

export interface ProcessedUploadResult {
  dataUrl: string
  width: number
  height: number
  removedBackground: boolean
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Gagal membaca file gambar. Pastikan format berupa PNG, JPG, atau WebP.'))
    }
    img.src = objectUrl
  })
}

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2
  const dg = g1 - g2
  const db = b1 - b2
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

/**
 * Menghapus background yang tersambung dari tepi gambar secara flood-fill (BFS)
 * + penghalusan tepi (feathering 1px) sehingga objek tampak rapi & transparan.
 */
function stripEdgeConnectedBackground(
  data: Uint8ClampedArray,
  width: number,
  height: number
): boolean {
  const totalPixels = width * height
  if (totalPixels === 0) return false

  // Cek apakah foto sudah memiliki transparansi alami di tepi (>12% tepi sudah transparan)
  let transparentEdgeCount = 0
  let totalEdgeCount = 0
  for (let x = 0; x < width; x += 1) {
    totalEdgeCount += 2
    if (data[x * 4 + 3] < 240) transparentEdgeCount += 1
    if (data[((height - 1) * width + x) * 4 + 3] < 240) transparentEdgeCount += 1
  }
  if (totalEdgeCount > 0 && transparentEdgeCount / totalEdgeCount > 0.12) {
    return false
  }

  // Kumpulkan contoh warna tepi (pojok & beberapa titik tepi) sebagai acuan latar belakang
  const sampleCoords: Array<[number, number]> = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
    [0, Math.floor(height / 2)],
    [width - 1, Math.floor(height / 2)],
  ]

  const bgSamples: Array<[number, number, number]> = []
  for (const [sx, sy] of sampleCoords) {
    const idx = (sy * width + sx) * 4
    const r = data[idx]
    const g = data[idx + 1]
    const b = data[idx + 2]
    if (!bgSamples.some(([sr, sg, sb]) => colorDist(r, g, b, sr, sg, sb) < 28)) {
      bgSamples.push([r, g, b])
    }
  }
  if (bgSamples.length === 0) return false

  const visited = new Uint8Array(totalPixels)
  const removed = new Uint8Array(totalPixels)
  const queue = new Int32Array(totalPixels)
  let head = 0
  let tail = 0

  const matchesSeedBg = (pIdx: number): boolean => {
    const i4 = pIdx * 4
    if (data[i4 + 3] < 12) return true
    const r = data[i4]
    const g = data[i4 + 1]
    const b = data[i4 + 2]
    return bgSamples.some(([sr, sg, sb]) => colorDist(r, g, b, sr, sg, sb) <= 46)
  }

  const enqueueBorder = (x: number, y: number): void => {
    const pIdx = y * width + x
    if (visited[pIdx]) return
    visited[pIdx] = 1
    if (matchesSeedBg(pIdx)) {
      removed[pIdx] = 1
      queue[tail++] = pIdx
    }
  }

  for (let x = 0; x < width; x += 1) {
    enqueueBorder(x, 0)
    enqueueBorder(x, height - 1)
  }
  for (let y = 1; y < height - 1; y += 1) {
    enqueueBorder(0, y)
    enqueueBorder(width - 1, y)
  }

  const dx = [1, -1, 0, 0]
  const dy = [0, 0, 1, -1]

  while (head < tail) {
    const curr = queue[head++]
    const cx = curr % width
    const cy = Math.floor(curr / width)
    const c4 = curr * 4
    const cr = data[c4]
    const cg = data[c4 + 1]
    const cb = data[c4 + 2]

    for (let k = 0; k < 4; k += 1) {
      const nx = cx + dx[k]
      const ny = cy + dy[k]
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue
      const nIdx = ny * width + nx
      if (visited[nIdx]) continue
      visited[nIdx] = 1

      const n4 = nIdx * 4
      const nr = data[n4]
      const ng = data[n4 + 1]
      const nb = data[n4 + 2]
      const na = data[n4 + 3]

      const nearSeed = bgSamples.some(([sr, sg, sb]) => colorDist(nr, ng, nb, sr, sg, sb) <= 44)
      const nearNeighbor = colorDist(nr, ng, nb, cr, cg, cb) <= 24 && nearSeed
      if (na < 12 || nearSeed || nearNeighbor) {
        removed[nIdx] = 1
        queue[tail++] = nIdx
      }
    }
  }

  if (tail < 10) return false

  // Terapkan transparansi + soft feathering 1px pada batas objek
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pIdx = y * width + x
      if (removed[pIdx]) {
        data[pIdx * 4 + 3] = 0
        continue
      }

      let removedNeighbors = 0
      for (let k = 0; k < 4; k += 1) {
        const nx = x + dx[k]
        const ny = y + dy[k]
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && removed[ny * width + nx]) {
          removedNeighbors += 1
        }
      }
      if (removedNeighbors >= 2) {
        data[pIdx * 4 + 3] = Math.round(data[pIdx * 4 + 3] * 0.55)
      } else if (removedNeighbors === 1) {
        data[pIdx * 4 + 3] = Math.round(data[pIdx * 4 + 3] * 0.82)
      }
    }
  }

  return true
}

/** Mengonversi & merapikan foto unggahan guru menjadi aset .webp persegi transparan siap pakai di Sort It!. */
export async function processTeacherUploadedImage(
  file: File,
  options?: { removeBackground?: boolean }
): Promise<ProcessedUploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File yang dipilih harus berupa gambar (PNG, JPG, atau WebP).')
  }

  const img = await loadImageElement(file)
  const naturalW = img.naturalWidth || img.width
  const naturalH = img.naturalHeight || img.height
  if (naturalW <= 0 || naturalH <= 0) {
    throw new Error('Ukuran gambar tidak valid.')
  }

  // Skala kerja maksimal 440px agar proses flood-fill sangat cepat (<40ms) di browser/IFP
  const maxWork = 440
  const scale = Math.min(1, maxWork / Math.max(naturalW, naturalH))
  const workW = Math.max(1, Math.round(naturalW * scale))
  const workH = Math.max(1, Math.round(naturalH * scale))

  const workCanvas = document.createElement('canvas')
  workCanvas.width = workW
  workCanvas.height = workH
  const workCtx = workCanvas.getContext('2d')
  if (!workCtx) {
    throw new Error('Browser tidak mendukung pemrosesan kanvas gambar.')
  }
  workCtx.imageSmoothingEnabled = true
  workCtx.imageSmoothingQuality = 'high'
  workCtx.drawImage(img, 0, 0, workW, workH)

  let removedBackground = false
  if (options?.removeBackground !== false) {
    const imgData = workCtx.getImageData(0, 0, workW, workH)
    removedBackground = stripEdgeConnectedBackground(imgData.data, workW, workH)
    if (removedBackground) {
      workCtx.putImageData(imgData, 0, 0)
    }
  }

  // Cari batas kotak objek non-transparan untuk pemotongan rapi
  const finalData = workCtx.getImageData(0, 0, workW, workH).data
  let minX = workW
  let minY = workH
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < workH; y += 1) {
    for (let x = 0; x < workW; x += 1) {
      if (finalData[(y * workW + x) * 4 + 3] > 20) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    minX = 0
    minY = 0
    maxX = workW - 1
    maxY = workH - 1
  }

  const cropW = maxX - minX + 1
  const cropH = maxY - minY + 1
  const outputSize = 280
  const padding = 20
  const availSize = outputSize - padding * 2
  const fitScale = Math.min(availSize / cropW, availSize / cropH)
  const drawW = Math.round(cropW * fitScale)
  const drawH = Math.round(cropH * fitScale)
  const drawX = Math.round((outputSize - drawW) / 2)
  const drawY = Math.round((outputSize - drawH) / 2)

  const outCanvas = document.createElement('canvas')
  outCanvas.width = outputSize
  outCanvas.height = outputSize
  const outCtx = outCanvas.getContext('2d')
  if (!outCtx) {
    throw new Error('Gagal menyiapkan kanvas WebP.')
  }
  outCtx.imageSmoothingEnabled = true
  outCtx.imageSmoothingQuality = 'high'
  outCtx.drawImage(workCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH)

  const webpDataUrl = outCanvas.toDataURL('image/webp', 0.85)
  const fallbackDataUrl = webpDataUrl.startsWith('data:image/webp')
    ? webpDataUrl
    : outCanvas.toDataURL('image/png')

  return {
    dataUrl: fallbackDataUrl,
    width: outputSize,
    height: outputSize,
    removedBackground,
  }
}

export function suggestNameFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, '')
  const cleaned = withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return 'Foto Guru'
  return cleaned
    .split(' ')
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}
