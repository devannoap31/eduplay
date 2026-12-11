export type TowerWindowStyle = 'arch' | 'cafe' | 'balcony' | 'porthole' | 'dormer';

export interface TowerFloorMeta {
  floor: number;
  label: string;
  shortLabel: string;
  cameraY: number;
  cameraPitch: number;
  wallColor: string;
  trimColor: string;
  yCenter: number;
  width: number;
  depth: number;
  height: number;
}

export interface TowerWindowPlacement {
  slug: string;
  floor: number;
  floorLabel: string;
  shortTitle: string;
  /** Kalimat singkat 3-4 kata untuk tooltip cursor */
  shortAction: string;
  /** Sudut kardinal (0 = Depan, 90 = Kanan, 180 = Belakang, -90 = Kiri) agar jendela pas di tengah dinding */
  angleDeg: 0 | 90 | 180 | -90;
  /** Jarak keluar dari pusat poros Y (di depan bidang dinding rata) */
  radialOffset: number;
  accentColor: string;
  glowColor: string;
  windowStyle: TowerWindowStyle;
}

export const TOWER_FLOORS: readonly TowerFloorMeta[] = [
  {
    floor: 1,
    label: 'Lantai 1 • Dermaga & Kedai',
    shortLabel: 'Lt. 1',
    cameraY: -1.65,
    cameraPitch: 0.02,
    wallColor: '#6D28D9',
    trimColor: '#FDE68A',
    yCenter: -3.0,
    width: 3.9,
    depth: 3.9,
    height: 2.35,
  },
  {
    floor: 2,
    label: 'Lantai 2 • Teras Terumbu',
    shortLabel: 'Lt. 2',
    cameraY: -0.4,
    cameraPitch: 0.02,
    wallColor: '#B45309',
    trimColor: '#38BDF8',
    yCenter: -0.5,
    width: 3.6,
    depth: 3.6,
    height: 2.3,
  },
  {
    floor: 3,
    label: 'Lantai 3 • Studio Keju Laut',
    shortLabel: 'Lt. 3',
    cameraY: 1.95,
    cameraPitch: -0.04,
    wallColor: '#FBBF24',
    trimColor: '#22C55E',
    yCenter: 1.98,
    width: 3.35,
    depth: 3.35,
    height: 2.25,
  },
  {
    floor: 4,
    label: 'Lantai 4 • Loteng Mercusuar',
    shortLabel: 'Lt. 4',
    cameraY: 4.35,
    cameraPitch: -0.14,
    wallColor: '#F472B6',
    trimColor: '#E2E8F0',
    yCenter: 4.32,
    width: 3.05,
    depth: 3.05,
    height: 2.05,
  },
] as const;

export const TOWER_WINDOW_PLACEMENTS: readonly TowerWindowPlacement[] = [
  {
    slug: 'number-ordering',
    floor: 1,
    floorLabel: 'Lantai 1 • Dermaga Angka',
    shortTitle: 'Susun Angka',
    shortAction: 'Belajar mengurutkan angka',
    angleDeg: 0,
    radialOffset: 1.96,
    accentColor: '#F59E0B',
    glowColor: '#FDE047',
    windowStyle: 'arch',
  },
  {
    slug: 'monster-tavern',
    floor: 1,
    floorLabel: 'Lantai 1 • Kedai Dermaga',
    shortTitle: 'Kedai Pantai',
    shortAction: 'Berhitung layani kedai pantai',
    angleDeg: 90,
    radialOffset: 1.96,
    accentColor: '#14B8A6',
    glowColor: '#5EEAD4',
    windowStyle: 'cafe',
  },
  {
    slug: 'picture-word-match',
    floor: 2,
    floorLabel: 'Lantai 2 • Teras Bahasa',
    shortTitle: 'Gambar & Kata',
    shortAction: 'Belajar kosakata bahasa Inggris',
    angleDeg: 0,
    radialOffset: 1.81,
    accentColor: '#22C55E',
    glowColor: '#86EFAC',
    windowStyle: 'balcony',
  },
  {
    slug: 'sort-it',
    floor: 2,
    floorLabel: 'Lantai 2 • Ruang Sortir',
    shortTitle: 'Kelompokkan',
    shortAction: 'Mengelompokkan warna dan bentuk',
    angleDeg: -90,
    radialOffset: 1.81,
    accentColor: '#10B981',
    glowColor: '#6EE7B7',
    windowStyle: 'arch',
  },
  {
    slug: 'guided-writing',
    floor: 3,
    floorLabel: 'Lantai 3 • Studio Menulis',
    shortTitle: 'Belajar Menulis',
    shortAction: 'Belajar menulis angka huruf',
    angleDeg: 0,
    radialOffset: 1.685,
    accentColor: '#FB7185',
    glowColor: '#FDA4AF',
    windowStyle: 'arch',
  },
  {
    slug: 'number-rush',
    floor: 3,
    floorLabel: 'Lantai 3 • Studio Gelembung',
    shortTitle: 'Number Rush',
    shortAction: 'Menembak gelembung target angka',
    angleDeg: 180,
    radialOffset: 1.685,
    accentColor: '#38BDF8',
    glowColor: '#7DD3FC',
    windowStyle: 'arch',
  },
  {
    slug: 'mathquest',
    floor: 4,
    floorLabel: 'Lantai 4 • Loteng Armada 3D',
    shortTitle: 'MathQuest 3D',
    shortAction: 'Berhitung di armada laut',
    angleDeg: 0,
    radialOffset: 1.535,
    accentColor: '#0EA5E9',
    glowColor: '#93C5FD',
    windowStyle: 'dormer',
  },
] as const;
