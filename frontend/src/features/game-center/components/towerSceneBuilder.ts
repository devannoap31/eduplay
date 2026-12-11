import * as THREE from 'three';
import { GameDefinition } from '@/types';
import { getGameAssetUrl } from '@/utils/asset.util';
import {
  TOWER_FLOORS,
  TOWER_WINDOW_PLACEMENTS,
  TowerWindowPlacement,
} from './towerConfig';

export interface InteractiveWindowHandle {
  slug: string;
  placement: TowerWindowPlacement;
  definition: GameDefinition;
  group: THREE.Group;
  frameMat: THREE.MeshStandardMaterial;
  screenMat: THREE.MeshStandardMaterial;
  hitMesh: THREE.Mesh;
  hoverWeight: number;
}

export interface TowerSceneHandles {
  towerRoot: THREE.Group;
  windows: InteractiveWindowHandle[];
  hitMeshes: THREE.Object3D[];
  kelpParts: THREE.Object3D[];
  clockHands: {
    hourHand: THREE.Object3D;
    minuteHand: THREE.Object3D;
    secondHand: THREE.Object3D;
  };
  bubbleData: Array<{ mesh: THREE.Mesh; speed: number; baseX: number; baseZ: number; phase: number }>;
  dispose: () => void;
}

const WINDOW_ASSET_URLS: Record<string, string[]> = {
  'number-ordering': [
    getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-1.svg'),
    getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-2.svg'),
    getGameAssetUrl('kindergarten', 'number-ordering', 'angka/card-3.svg'),
  ],
  'picture-word-match': [
    getGameAssetUrl('kindergarten', 'picture-word-match', 'animals/cat.svg'),
  ],
  'guided-writing': [
    getGameAssetUrl('kindergarten', 'guided-writing', 'properti/menu-guidedwriting-huruf.webp'),
    getGameAssetUrl('kindergarten', 'guided-writing', 'properti/menu-guidedwriting-angka.webp'),
  ],
  'number-rush': [
    getGameAssetUrl('kindergarten', 'number-rush', 'bubble_blue.png'),
    getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pink.png'),
    getGameAssetUrl('kindergarten', 'number-rush', 'bubble_yellow.png'),
    getGameAssetUrl('kindergarten', 'number-rush', 'ship.png'),
  ],
  mathquest: [getGameAssetUrl('kindergarten', 'number-rush', 'ship.png')],
};

function drawBadgePill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bg: string,
  text: string,
  textColor: string,
  font = '900 32px system-ui, sans-serif',
): void {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = textColor;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1, w - 24);
  ctx.restore();
}

function drawGameArtToCanvas(
  ctx: CanvasRenderingContext2D,
  placement: TowerWindowPlacement,
  loadedImgs: HTMLImageElement[],
): void {
  const W = 512;
  const H = 400;

  ctx.clearRect(0, 0, W, H);

  // Latar belakang gradien ceria per game (di dalam kotak jendela)
  const bgMap: Record<string, [string, string]> = {
    'number-ordering': ['#E0F2FE', '#7DD3FC'],
    'monster-tavern': ['#FEF3C7', '#FDE047'],
    'picture-word-match': ['#D1FAE5', '#6EE7B7'],
    'sort-it': ['#ECFDF5', '#34D399'],
    'guided-writing': ['#FFE4E6', '#FDA4AF'],
    'number-rush': ['#CFFAFE', '#38BDF8'],
    mathquest: ['#DBEAFE', '#60A5FA'],
  };
  const [cTop, cBot] = bgMap[placement.slug] ?? ['#E0F2FE', '#BAE6FD'];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, cTop);
  grad.addColorStop(1, cBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Sorot cahaya lembut di belakang objek utama
  const glow = ctx.createRadialGradient(256, 152, 20, 256, 152, 210);
  glow.addColorStop(0, 'rgba(255,255,255,0.8)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const areaY = 152;

  if (placement.slug === 'number-ordering') {
    if (loadedImgs.length >= 3 && loadedImgs.every((im) => im.complete && im.naturalWidth > 0)) {
      const specs = [
        { img: loadedImgs[0], x: 118, y: 162, s: 164, rot: -0.14 },
        { img: loadedImgs[2], x: 394, y: 162, s: 164, rot: 0.14 },
        { img: loadedImgs[1], x: 256, y: 142, s: 188, rot: 0 },
      ];
      specs.forEach(({ img, x, y, s, rot }) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
        ctx.restore();
      });
    } else {
      [
        { n: '1', x: 128, col: '#F59E0B', rot: -0.1 },
        { n: '2', x: 256, col: '#0284C7', rot: 0 },
        { n: '3', x: 384, col: '#EF4444', rot: 0.1 },
      ].forEach((b) => {
        ctx.save();
        ctx.translate(b.x, areaY);
        ctx.rotate(b.rot);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.roundRect(-58, -76, 116, 152, 26);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = b.col;
        ctx.font = '900 84px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.n, 0, 5);
        ctx.restore();
      });
    }
  } else if (placement.slug === 'picture-word-match') {
    if (loadedImgs[0]?.complete && loadedImgs[0].naturalWidth > 0) {
      ctx.drawImage(loadedImgs[0], 54, 46, 212, 212);
    } else {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(160, 152, 76, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFFDF5';
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(272, 92, 198, 118, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F766E';
    ctx.font = '900 58px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CAT', 371, 153);
  } else if (placement.slug === 'guided-writing') {
    if (loadedImgs.length >= 2 && loadedImgs.every((im) => im.complete && im.naturalWidth > 0)) {
      ctx.save();
      ctx.translate(164, 150);
      ctx.rotate(-0.07);
      ctx.drawImage(loadedImgs[0], -134, -134, 268, 268);
      ctx.restore();

      ctx.save();
      ctx.translate(348, 150);
      ctx.rotate(0.07);
      ctx.drawImage(loadedImgs[1], -134, -134, 268, 268);
      ctx.restore();
    } else {
      ctx.fillStyle = '#FFF7ED';
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.roundRect(98, 54, 316, 196, 38);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E11D48';
      ctx.font = '900 88px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('١ ٢', 256, 152);
    }
  } else if (placement.slug === 'sort-it') {
    const shapes = [
      { col: '#F43F5E', x: 108, y: 150, kind: 'circle' },
      { col: '#F59E0B', x: 206, y: 150, kind: 'square' },
      { col: '#10B981', x: 306, y: 150, kind: 'triangle' },
      { col: '#0EA5E9', x: 404, y: 150, kind: 'diamond' },
    ];
    shapes.forEach((s) => {
      ctx.fillStyle = s.col;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      if (s.kind === 'circle') {
        ctx.arc(s.x, s.y, 44, 0, Math.PI * 2);
      } else if (s.kind === 'square') {
        ctx.roundRect(s.x - 40, s.y - 40, 80, 80, 18);
      } else if (s.kind === 'triangle') {
        ctx.moveTo(s.x, s.y - 46);
        ctx.lineTo(s.x + 46, s.y + 38);
        ctx.lineTo(s.x - 46, s.y + 38);
        ctx.closePath();
      } else {
        ctx.moveTo(s.x, s.y - 48);
        ctx.lineTo(s.x + 44, s.y);
        ctx.lineTo(s.x, s.y + 48);
        ctx.lineTo(s.x - 44, s.y);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();
    });
  } else if (placement.slug === 'number-rush') {
    const bubbles = [
      { x: 118, y: 112, r: 58, col: '#0284C7', label: '5', img: loadedImgs[0] },
      { x: 256, y: 96, r: 64, col: '#E11D48', label: '8', img: loadedImgs[1] },
      { x: 394, y: 114, r: 58, col: '#D97706', label: '3', img: loadedImgs[2] },
    ];
    bubbles.forEach((b) => {
      if (b.img?.complete && b.img.naturalWidth > 0) {
        ctx.drawImage(b.img, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      } else {
        ctx.fillStyle = b.col;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 50px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x, b.y);
    });
    if (loadedImgs[3]?.complete && loadedImgs[3].naturalWidth > 0) {
      ctx.drawImage(loadedImgs[3], 176, 174, 160, 122);
    }
  } else if (placement.slug === 'mathquest') {
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(0, 198, W, 202);
    if (loadedImgs[0]?.complete && loadedImgs[0].naturalWidth > 0) {
      ctx.drawImage(loadedImgs[0], 144, 86, 224, 186);
    } else {
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.roundRect(142, 184, 228, 56, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.moveTo(256, 56);
      ctx.lineTo(342, 176);
      ctx.lineTo(170, 176);
      ctx.closePath();
      ctx.fill();
    }
    drawBadgePill(ctx, 146, 30, 220, 56, '#FEF08A', '3 + 2 = 5', '#0C4A6E', '900 34px system-ui');
  } else if (placement.slug === 'monster-tavern') {
    ctx.fillStyle = '#B45309';
    ctx.fillRect(52, 214, 408, 68);
    [
      { x: 146, col: '#F43F5E' },
      { x: 256, col: '#14B8A6' },
      { x: 366, col: '#F59E0B' },
    ].forEach((cup) => {
      ctx.fillStyle = cup.col;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(cup.x - 40, 82, 80, 134, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cup.x + 20, 80, 20, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Pita nama game lebih besar & jelas di bagian bawah dalam bingkai jendela
  drawBadgePill(
    ctx,
    24,
    292,
    464,
    84,
    '#0C4A6E',
    placement.shortTitle,
    '#FFFFFF',
    '900 42px system-ui, -apple-system, sans-serif',
  );
}

function createGameWindowTexture(placement: TowerWindowPlacement): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const assetUrls = WINDOW_ASSET_URLS[placement.slug] ?? [];
  const loadedImgs: HTMLImageElement[] = [];

  if (ctx) {
    drawGameArtToCanvas(ctx, placement, loadedImgs);
    tex.needsUpdate = true;
  }

  if (assetUrls.length > 0 && typeof Image !== 'undefined') {
    assetUrls.forEach((url) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (ctx) {
          drawGameArtToCanvas(ctx, placement, loadedImgs);
          tex.needsUpdate = true;
        }
      };
      img.src = url;
      loadedImgs.push(img);
    });
  }

  return tex;
}

function createClockFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(128, 128, 98, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.fillStyle = '#7F1D1D';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const ang = ((i - 3) * Math.PI) / 6;
      const rx = 128 + Math.cos(ang) * 74;
      const ry = 128 + Math.sin(ang) * 74;
      ctx.fillText(String(i), rx, ry);
    }

    // Label kecil "WIB" di bagian bawah tengah dial jam
    ctx.fillStyle = '#DC2626';
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.fillText('WIB', 128, 166);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildInteractiveWindow(
  placement: TowerWindowPlacement,
  definition: GameDefinition,
  floorY: number,
  floorHeight: number,
): InteractiveWindowHandle {
  const winGroup = new THREE.Group();
  const rad = THREE.MathUtils.degToRad(placement.angleDeg);

  // Tempatkan jendela pas di luar bidang dinding rata agar nol z-fighting & nol tabrakan pilar
  winGroup.position.set(
    Math.sin(rad) * placement.radialOffset,
    floorY,
    Math.cos(rad) * placement.radialOffset,
  );
  winGroup.rotation.y = rad;

  const isTopFloor = placement.floor === 4;
  const winW = isTopFloor ? 1.56 : 1.78;
  const winH = Math.min(floorHeight * 0.72, isTopFloor ? 1.24 : 1.44);

  const frameMat = new THREE.MeshStandardMaterial({
    color: placement.accentColor,
    roughness: 0.36,
    emissive: new THREE.Color(placement.accentColor),
    emissiveIntensity: 0.14,
  });

  const screenTex = createGameWindowTexture(placement);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    roughness: 0.32,
    emissive: new THREE.Color('#FFFFFF'),
    emissiveMap: screenTex,
    emissiveIntensity: 0.25,
  });

  // Semua 7 jendela memakai bentuk bingkai kotak jendela seragam agar rapi dan konsisten
  const frameBox = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.14), frameMat);
  frameBox.position.z = 0.04;
  frameBox.castShadow = true;
  winGroup.add(frameBox);

  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(winW + 0.14, 0.12, 0.24),
    new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.4 }),
  );
  sill.position.set(0, -winH / 2 - 0.04, 0.08);
  sill.castShadow = true;
  winGroup.add(sill);

  if (placement.windowStyle === 'cafe') {
    const stripeColors = ['#F43F5E', '#FFFDF7', '#F43F5E', '#FFFDF7', '#F43F5E'];
    const segW = (winW + 0.1) / 5;
    stripeColors.forEach((hex, idx) => {
      const aw = new THREE.Mesh(
        new THREE.BoxGeometry(segW, 0.12, 0.36),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45 }),
      );
      aw.position.set((idx - 2) * segW, winH / 2 + 0.06, 0.14);
      aw.rotation.x = 0.28;
      winGroup.add(aw);
    });
  } else if (placement.windowStyle === 'balcony') {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.12, 0.14, 0.22),
      new THREE.MeshStandardMaterial({ color: '#E0F2FE', roughness: 0.4 }),
    );
    rail.position.set(0, -winH / 2 + 0.04, 0.14);
    winGroup.add(rail);
  }

  // Bidang gambar visual game utuh memenuhi 1 kotak jendela
  const screenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(winW - 0.18, winH - 0.18),
    screenMat,
  );
  screenPlane.position.z = 0.12;
  winGroup.add(screenPlane);

  // Hitbox raycasting persis selebar kotak jendela agar nyaman diklik & disentuh
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.4),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  hitMesh.position.z = 0.12;
  hitMesh.userData.slug = placement.slug;
  winGroup.add(hitMesh);

  return {
    slug: placement.slug,
    placement,
    definition,
    group: winGroup,
    frameMat,
    screenMat,
    hitMesh,
    hoverWeight: 0,
  };
}

type EmptyWallDecorType =
  | 'vent-grille'
  | 'pipes-porthole'
  | 'shutter-flowerbox'
  | 'pipes-lanterns'
  | 'music-vent'
  | 'awning-shutter'
  | 'lifebuoy-vent'
  | 'attic-flower-shutter'
  | 'chimney-vent';

interface EmptyWallDecorSpec {
  floor: number;
  angleDeg: 0 | 90 | 180 | -90;
  type: EmptyWallDecorType;
}

const EMPTY_WALL_DECORS: readonly EmptyWallDecorSpec[] = [
  { floor: 1, angleDeg: -90, type: 'vent-grille' },
  { floor: 1, angleDeg: 180, type: 'pipes-porthole' },
  { floor: 2, angleDeg: 90, type: 'shutter-flowerbox' },
  { floor: 2, angleDeg: 180, type: 'pipes-lanterns' },
  { floor: 3, angleDeg: 90, type: 'music-vent' },
  { floor: 3, angleDeg: -90, type: 'awning-shutter' },
  { floor: 4, angleDeg: 90, type: 'lifebuoy-vent' },
  { floor: 4, angleDeg: -90, type: 'attic-flower-shutter' },
  { floor: 4, angleDeg: 180, type: 'chimney-vent' },
] as const;

function addLouverVentUnit(group: THREE.Group, width: number, height: number, frameHex: string): void {
  const frameMat = new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.45 });
  const slatMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.55 });
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.08),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.7 }),
  );
  back.position.z = 0.03;
  group.add(back);

  // Bingkai keliling ventilasi
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.1, 0.12), frameMat);
  topBar.position.set(0, height / 2, 0.05);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.1, 0.12), frameMat);
  botBar.position.set(0, -height / 2, 0.05);
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, height, 0.12), frameMat);
  leftBar.position.set(-width / 2, 0, 0.05);
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, height, 0.12), frameMat);
  rightBar.position.set(width / 2, 0, 0.05);
  group.add(topBar, botBar, leftBar, rightBar);

  // Kisi-kisi bilah miring
  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.07, 0.1), slatMat);
    slat.position.set(0, i * (height * 0.16), 0.06);
    slat.rotation.x = 0.42;
    group.add(slat);
  }
}

function addShutterAndFlowers(group: THREE.Group, shutterHex: string): void {
  const shutterMat = new THREE.MeshStandardMaterial({ color: shutterHex, roughness: 0.5 });
  [-0.38, 0.38].forEach((sx) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.98, 0.09), shutterMat);
    panel.position.set(sx, 0.08, 0.04);
    panel.castShadow = true;
    group.add(panel);
  });

  // Pot kotak bunga karang di ambang bawah
  const trough = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.24, 0.28),
    new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.45 }),
  );
  trough.position.set(0, -0.48, 0.12);
  trough.castShadow = true;
  group.add(trough);

  const leafBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.1, 0.2),
    new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.6 }),
  );
  leafBar.position.set(0, -0.34, 0.13);
  group.add(leafBar);

  ['#F43F5E', '#FACC15', '#EC4899', '#38BDF8', '#F59E0B'].forEach((col, idx) => {
    const blossom = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 }),
    );
    blossom.position.set((idx - 2) * 0.26, -0.26, 0.15);
    group.add(blossom);
  });
}

function addVerticalPipes(group: THREE.Group, heightSpan: number, pipeHex: string): void {
  const pipeMat = new THREE.MeshStandardMaterial({ color: pipeHex, roughness: 0.35, metalness: 0.2 });
  [-0.78, 0.78].forEach((px) => {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, heightSpan, 12),
      pipeMat,
    );
    pipe.position.set(px, 0, 0.06);
    group.add(pipe);

    [-heightSpan * 0.3, heightSpan * 0.3].forEach((ry) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 12), pipeMat);
      collar.position.set(px, ry, 0.06);
      group.add(collar);
    });
  });
}

function buildEmptyWallDecor(spec: EmptyWallDecorSpec, yCenter: number, halfDepth: number, floorH: number): THREE.Group {
  const g = new THREE.Group();
  const rad = THREE.MathUtils.degToRad(spec.angleDeg);
  g.position.set(Math.sin(rad) * halfDepth, yCenter, Math.cos(rad) * halfDepth);
  g.rotation.y = rad;

  switch (spec.type) {
    case 'vent-grille':
      addLouverVentUnit(g, 1.44, 0.96, '#94A3B8');
      break;
    case 'pipes-porthole': {
      addVerticalPipes(g, floorH * 0.84, '#F59E0B');
      const ventRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.44, 0.08, 12, 24),
        new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.35 }),
      );
      ventRing.position.z = 0.05;
      const ventInner = new THREE.Mesh(
        new THREE.CircleGeometry(0.4, 24),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 }),
      );
      ventInner.position.z = 0.03;
      g.add(ventRing, ventInner);
      break;
    }
    case 'shutter-flowerbox':
      addShutterAndFlowers(g, '#FDE68A');
      break;
    case 'pipes-lanterns': {
      addVerticalPipes(g, floorH * 0.84, '#38BDF8');
      addLouverVentUnit(g, 1.05, 0.76, '#E2E8F0');
      [-0.45, 0.45].forEach((lx) => {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 12, 12),
          new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#FDE047', emissiveIntensity: 0.7 }),
        );
        bulb.position.set(lx, 0.62, 0.1);
        g.add(bulb);
      });
      break;
    }
    case 'music-vent': {
      addLouverVentUnit(g, 1.32, 0.78, '#EA580C');
      [-0.46, 0, 0.46].forEach((bx) => {
        const stud = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16),
          new THREE.MeshStandardMaterial({ color: '#EA580C', roughness: 0.35 }),
        );
        stud.rotation.x = Math.PI / 2;
        stud.position.set(bx, -0.68, 0.04);
        g.add(stud);
      });
      break;
    }
    case 'awning-shutter': {
      addLouverVentUnit(g, 1.24, 0.88, '#FFFDF7');
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.14, 0.34),
        new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.45 }),
      );
      awning.position.set(0, 0.56, 0.14);
      awning.rotation.x = 0.28;
      g.add(awning);
      break;
    }
    case 'lifebuoy-vent': {
      addLouverVentUnit(g, 1.0, 0.62, '#F1F5F9');
      const buoy = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.1, 12, 24),
        new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.4 }),
      );
      buoy.position.set(0.65, -0.32, 0.08);
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.105, 10, 24, Math.PI * 0.45),
        new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 }),
      );
      stripe.position.set(0.65, -0.32, 0.08);
      g.add(buoy, stripe);
      break;
    }
    case 'attic-flower-shutter':
      addShutterAndFlowers(g, '#E2E8F0');
      break;
    case 'chimney-vent': {
      addVerticalPipes(g, floorH * 0.8, '#94A3B8');
      const brassRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.08, 12, 24),
        new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 }),
      );
      brassRing.position.z = 0.05;
      const grill = new THREE.Mesh(
        new THREE.CircleGeometry(0.38, 24),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.65 }),
      );
      grill.position.z = 0.03;
      g.add(brassRing, grill);
      break;
    }
  }

  return g;
}

export function buildUnderwaterTowerScene(
  scene: THREE.Scene,
  gamesBySlug: Record<string, GameDefinition>,
): TowerSceneHandles {
  const towerRoot = new THREE.Group();
  scene.add(towerRoot);

  // 1. Pencahayaan Dunia Bawah Laut Cerah & Lembut
  const hemi = new THREE.HemisphereLight('#E0F2FE', '#0C4A6E', 1.65);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight('#FFFBEB', 1.55);
  sunLight.position.set(6, 12, 9);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#7DD3FC', 0.65);
  fillLight.position.set(-7, 2, -6);
  scene.add(fillLight);

  // 2. Gundukan Pasir Dasar Laut Tertanam Kokoh Hingga Batas Bawah (Tidak Melayang)
  const islandGroup = new THREE.Group();
  islandGroup.position.y = -4.55;
  towerRoot.add(islandGroup);

  const sandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(3.75, 5.9, 2.5, 36),
    new THREE.MeshStandardMaterial({ color: '#F5C469', roughness: 0.85 }),
  );
  sandBase.position.y = -0.85;
  sandBase.receiveShadow = true;
  islandGroup.add(sandBase);

  const grassRim = new THREE.Mesh(
    new THREE.CylinderGeometry(3.05, 3.38, 0.26, 30),
    new THREE.MeshStandardMaterial({ color: '#34D399', roughness: 0.72 }),
  );
  grassRim.position.y = 0.42;
  grassRim.receiveShadow = true;
  islandGroup.add(grassRim);

  [-2.55, 2.55].forEach((bx) => {
    const buoyGroup = new THREE.Group();
    buoyGroup.position.set(bx, 0.85, 1.75);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.14, 1.15, 16),
      new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 }),
    );
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.24, 0.24, 16),
      new THREE.MeshStandardMaterial({ color: '#F97316', roughness: 0.4 }),
    );
    stripe.position.y = -0.1;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 }),
    );
    cap.position.y = 0.56;
    buoyGroup.add(body, stripe, cap);
    islandGroup.add(buoyGroup);
  });

  const kelpParts: THREE.Object3D[] = [];
  const kelpPositions = [
    [-3.1, -0.8, '#22C55E'],
    [-2.75, 0.6, '#10B981'],
    [3.0, -0.6, '#22C55E'],
    [2.55, -2.0, '#EC4899'],
    [-1.0, -2.95, '#A855F7'],
    [0.9, -2.9, '#F43F5E'],
  ] as const;

  kelpPositions.forEach(([kx, kz, kcol]) => {
    const stem = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 1.15, 8),
      new THREE.MeshStandardMaterial({ color: kcol, roughness: 0.58 }),
    );
    stem.position.set(kx, 0.72, kz);
    islandGroup.add(stem);
    kelpParts.push(stem);
  });

  // 3. Bangun 4 Lantai Menara Proporsional
  TOWER_FLOORS.forEach((f) => {
    const wallMat = new THREE.MeshStandardMaterial({ color: f.wallColor, roughness: 0.6 });
    const trimMat = new THREE.MeshStandardMaterial({ color: f.trimColor, roughness: 0.45 });

    const wallBody = new THREE.Mesh(new THREE.BoxGeometry(f.width, f.height, f.depth), wallMat);
    wallBody.position.y = f.yCenter;
    wallBody.castShadow = true;
    wallBody.receiveShadow = true;
    towerRoot.add(wallBody);

    const halfW = f.width * 0.49;
    const halfD = f.depth * 0.49;
    [
      [-halfW, -halfD],
      [halfW, -halfD],
      [-halfW, halfD],
      [halfW, halfD],
    ].forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, f.height, 14),
        wallMat,
      );
      pillar.position.set(px, f.yCenter, pz);
      pillar.castShadow = true;
      towerRoot.add(pillar);
    });

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(f.width + 0.3, 0.22, f.depth + 0.3),
      trimMat,
    );
    slab.position.y = f.yCenter + f.height / 2 + 0.1;
    slab.castShadow = true;
    slab.receiveShadow = true;
    towerRoot.add(slab);

    // Lampu hias tipis tepat di bawah balkon Lantai 2 (tidak menutupi jendela)
    if (f.floor === 2) {
      [-0.78, 0, 0.78].forEach((lx) => {
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 14, 14),
          new THREE.MeshStandardMaterial({
            color: '#FEF08A',
            emissive: '#FDE047',
            emissiveIntensity: 0.85,
          }),
        );
        lamp.position.set(lx, f.yCenter + f.height / 2 - 0.1, f.depth / 2 + 0.12);
        towerRoot.add(lamp);
      });
    }

    // Dekorasi lubang keju & tombol musik pada dinding samping Lantai 3
    if (f.floor === 3) {
      const cheeseHoleMat = new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.8 });
      [
        [0.42, 0.35],
        [-0.36, -0.25],
        [0.48, -0.55],
      ].forEach(([hy, hz]) => {
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16), cheeseHoleMat);
        hole.rotation.z = Math.PI / 2;
        hole.position.set(-f.width / 2 - 0.01, f.yCenter + hy, hz);
        towerRoot.add(hole);
      });
    }
  });

  // 4. Atap Genteng Bertingkat Unik & Jam Real-Time WIB Utuh di Dormer Depan
  const f4 = TOWER_FLOORS[3];
  const roofBaseY = f4.yCenter + f4.height / 2 + 0.21;
  const roofGroup = new THREE.Group();
  roofGroup.position.y = roofBaseY;
  towerRoot.add(roofGroup);

  // Atap genteng berundak warna indigo-slate & lavender laut sehingga siluet atap lebih berkarakter
  const roofTiers = [
    { size: 3.38, h: 0.38, y: 0.19, col: '#475569' },
    { size: 2.86, h: 0.38, y: 0.56, col: '#6366F1' },
    { size: 2.26, h: 0.38, y: 0.93, col: '#475569' },
    { size: 1.58, h: 0.38, y: 1.30, col: '#818CF8' },
  ] as const;

  roofTiers.forEach((tier) => {
    const tierMesh = new THREE.Mesh(
      new THREE.BoxGeometry(tier.size, tier.h, tier.size),
      new THREE.MeshStandardMaterial({ color: tier.col, roughness: 0.52 }),
    );
    tierMesh.position.y = tier.y;
    tierMesh.castShadow = true;
    tierMesh.receiveShadow = true;
    roofGroup.add(tierMesh);
  });

  // Puncak piramida penutup genteng teratas + mahkota bintang emas
  const roofCap = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 0.75, 4),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.5 }),
  );
  roofCap.position.y = 1.85;
  roofCap.rotation.y = Math.PI / 4;
  roofCap.castShadow = true;
  roofGroup.add(roofCap);

  // Dormer penyangga jam menjorok ke depan agar lingkaran jam WIB utuh 100% tanpa terpotong atap
  const clockBacking = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 1.56, 1.15),
    new THREE.MeshStandardMaterial({ color: '#F472B6', roughness: 0.55 }),
  );
  clockBacking.position.set(0, 0.88, 1.24);
  clockBacking.castShadow = true;
  roofGroup.add(clockBacking);

  const dormerCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.16, 1.26),
    new THREE.MeshStandardMaterial({ color: '#818CF8', roughness: 0.45 }),
  );
  dormerCap.position.set(0, 1.72, 1.24);
  roofGroup.add(dormerCap);

  // Cerobong & bintang emas puncak
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.65, 0.42),
    new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.6 }),
  );
  chimney.position.set(0.65, 1.65, -0.42);
  const goldStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28),
    new THREE.MeshStandardMaterial({ color: '#FACC15', emissive: '#F59E0B', emissiveIntensity: 0.4 }),
  );
  goldStar.position.set(0.65, 2.15, -0.42);
  roofGroup.add(chimney, goldStar);

  [-0.58, -0.1, 0.3].forEach((tx, idx) => {
    const bush = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.48 + idx * 0.08, 10),
      new THREE.MeshStandardMaterial({ color: '#4ADE80', roughness: 0.65 }),
    );
    bush.position.set(tx, 1.72, -0.2);
    roofGroup.add(bush);
    kelpParts.push(bush);
  });

  // Jam Bundar Merah-Krem Lebih Besar & Berfungsi Real-Time WIB (Utuh di Depan Dormer)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, 0.9, 1.88);
  const clockTex = createClockFaceTexture();
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.2, 32),
    new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.36 }),
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.castShadow = true;
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 32),
    new THREE.MeshBasicMaterial({ map: clockTex }),
  );
  clockFace.position.z = 0.108;

  const hourHand = new THREE.Group();
  hourHand.position.z = 0.126;
  const hourBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.35, 0.03),
    new THREE.MeshStandardMaterial({ color: '#0F172A' }),
  );
  hourBar.position.y = 0.145;
  hourHand.add(hourBar);

  const minuteHand = new THREE.Group();
  minuteHand.position.z = 0.14;
  const minBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.49, 0.03),
    new THREE.MeshStandardMaterial({ color: '#1E293B' }),
  );
  minBar.position.y = 0.21;
  minuteHand.add(minBar);

  const secondHand = new THREE.Group();
  secondHand.position.z = 0.154;
  const secBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.54, 0.02),
    new THREE.MeshStandardMaterial({ color: '#DC2626' }),
  );
  secBar.position.y = 0.22;
  secondHand.add(secBar);

  const centerPin = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#F59E0B' }),
  );
  centerPin.position.z = 0.165;

  clockGroup.add(clockRim, clockFace, hourHand, minuteHand, secondHand, centerPin);
  roofGroup.add(clockGroup);

  // 5. Tempatkan Ke-7 Jendela Game Secara Presisi & Tidak Terpotong
  const windows: InteractiveWindowHandle[] = [];
  const hitMeshes: THREE.Object3D[] = [];

  TOWER_WINDOW_PLACEMENTS.forEach((placement) => {
    const def = gamesBySlug[placement.slug];
    const floorMeta = TOWER_FLOORS.find((f) => f.floor === placement.floor);
    if (!def || !floorMeta) return;

    const handle = buildInteractiveWindow(placement, def, floorMeta.yCenter, floorMeta.height);
    towerRoot.add(handle.group);
    windows.push(handle);
    hitMeshes.push(handle.hitMesh);
  });

  // 5b. Hiasi Semua Sisi Dinding Kosong Dengan Ventilasi, Pipa, Kotak Bunga & Pelampung
  EMPTY_WALL_DECORS.forEach((spec) => {
    const floorMeta = TOWER_FLOORS.find((f) => f.floor === spec.floor);
    if (!floorMeta) return;
    towerRoot.add(
      buildEmptyWallDecor(spec, floorMeta.yCenter, floorMeta.depth / 2, floorMeta.height),
    );
  });

  // 6. Gelembung 3D Mengapung di Sekeliling Menara
  const bubbleGeo = new THREE.SphereGeometry(0.1, 14, 14);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: '#E0F2FE',
    transparent: true,
    opacity: 0.56,
    roughness: 0.08,
    metalness: 0.1,
  });
  const bubbleData: TowerSceneHandles['bubbleData'] = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(bubbleGeo, bubbleMat);
    const angle = (i / 24) * Math.PI * 2;
    const rad = 2.95 + (i % 4) * 0.5;
    const bx = Math.cos(angle) * rad;
    const bz = Math.sin(angle) * rad;
    const startY = -4.2 + (i % 10) * 1.1;
    const scale = 0.45 + (i % 4) * 0.25;
    m.scale.setScalar(scale);
    m.position.set(bx, startY, bz);
    scene.add(m);
    bubbleData.push({
      mesh: m,
      speed: 0.45 + (i % 5) * 0.12,
      baseX: bx,
      baseZ: bz,
      phase: i * 0.7,
    });
  }

  const dispose = () => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshBasicMaterial) {
            mat.map?.dispose();
          }
          mat.dispose();
        });
      }
    });
  };

  return {
    towerRoot,
    windows,
    hitMeshes,
    kelpParts,
    clockHands: { hourHand, minuteHand, secondHand },
    bubbleData,
    dispose,
  };
}
