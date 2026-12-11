import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GameDefinition } from '@/types';
import { buildUnderwaterTowerScene, InteractiveWindowHandle } from './towerSceneBuilder';
import { TOWER_FLOORS, TOWER_WINDOW_PLACEMENTS } from './towerConfig';

export interface CameraFocusCommand {
  floor: number | 'all';
  nonce: number;
}

interface UnderwaterTower3DProps {
  gamesBySlug: Record<string, GameDefinition>;
  cameraCommand: CameraFocusCommand;
  activeFloor: number | 'all';
  onActiveFloorChange: (floor: number) => void;
  onSelectGame: (slug: string) => void;
}

interface HoveredTooltipState {
  slug: string;
  title: string;
  shortAction: string;
  x: number;
  y: number;
}

const MIN_CAM_Y = -1.75;
const MAX_CAM_Y = 4.65;
const OVERVIEW_CAM_Y = 0.72;
const OVERVIEW_DIST = 16.4;
const FLOOR_FOCUS_DIST = 11.4;

// Pose awal setelah animasi pembuka selesai (menampilkan menara atas-tengah agak miring ke kanan)
const INTRO_START_YAW = 0.42;
const INTRO_END_YAW = -0.34;
const INTRO_START_CAM_Y = -1.55;
const INTRO_END_CAM_Y = 3.15;
const INTRO_START_DIST = 11.8;
const INTRO_END_DIST = 12.4;
const INTRO_START_PITCH = 0.02;
const INTRO_END_PITCH = -0.05;
const INTRO_DURATION_SEC = 2.45;

export const UnderwaterTower3D: React.FC<UnderwaterTower3DProps> = ({
  gamesBySlug,
  cameraCommand,
  onActiveFloorChange,
  onSelectGame,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hoveredTooltip, setHoveredTooltip] = useState<HoveredTooltipState | null>(null);
  const [webglError, setWebglError] = useState(false);

  // State kamera 3D disimpan di ref agar loop animasi 60fps bebas re-render React
  const camControlRef = useRef({
    targetYaw: INTRO_START_YAW,
    currentYaw: INTRO_START_YAW,
    velYaw: 0,
    targetCamY: INTRO_START_CAM_Y,
    currentCamY: INTRO_START_CAM_Y,
    velCamY: 0,
    targetDist: INTRO_START_DIST,
    currentDist: INTRO_START_DIST,
    targetPitch: INTRO_START_PITCH,
    currentPitch: INTRO_START_PITCH,
    introActive: true,
    lastReportedFloor: 4,
  });

  const onSelectGameRef = useRef(onSelectGame);
  const onActiveFloorChangeRef = useRef(onActiveFloorChange);

  useEffect(() => {
    onSelectGameRef.current = onSelectGame;
  }, [onSelectGame]);

  useEffect(() => {
    onActiveFloorChangeRef.current = onActiveFloorChange;
  }, [onActiveFloorChange]);

  // Terapkan preset kamera halus saat tombol lantai diklik di HUD
  useEffect(() => {
    if (cameraCommand.nonce === 0) return;
    const ctrl = camControlRef.current;
    ctrl.introActive = false;
    if (cameraCommand.floor === 'all') {
      ctrl.targetCamY = OVERVIEW_CAM_Y;
      ctrl.targetDist = OVERVIEW_DIST;
      ctrl.targetPitch = -0.02;
      ctrl.velYaw = 0;
      ctrl.velCamY = 0;
      return;
    }

    const meta = TOWER_FLOORS.find((f) => f.floor === cameraCommand.floor);
    if (!meta) return;

    ctrl.targetCamY = meta.cameraY;
    ctrl.targetDist = FLOOR_FOCUS_DIST;
    ctrl.targetPitch = meta.cameraPitch;
    ctrl.velYaw = 0;
    ctrl.velCamY = 0;

    // Arahkan putaran menara menuju jendela aktif pada lantai tersebut secara mulus
    const firstWindowOnFloor = TOWER_WINDOW_PLACEMENTS.find(
      (w) => w.floor === cameraCommand.floor,
    );
    if (firstWindowOnFloor) {
      const desiredYaw = -THREE.MathUtils.degToRad(firstWindowOnFloor.angleDeg);
      const tau = Math.PI * 2;
      const diff = (((desiredYaw - ctrl.currentYaw + Math.PI) % tau) + tau) % tau - Math.PI;
      ctrl.targetYaw = ctrl.currentYaw + diff;
    }
  }, [cameraCommand]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);

    const handles = buildUnderwaterTowerScene(scene, gamesBySlug);

    const updateViewportSize = () => {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    updateViewportSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateViewportSize);
      resizeObserver.observe(host);
    }
    window.addEventListener('resize', updateViewportSize);

    // Raycaster & interaksi drag/sentuh unified
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let hoveredSlug: string | null = null;
    let pointerScreenX = 0;
    let pointerScreenY = 0;
    let isPointerDown = false;
    let activePointerId: number | null = null;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let maxTravel = 0;

    const performRaycast = (clientX: number, clientY: number): InteractiveWindowHandle | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(handles.hitMeshes, false);
      if (hits.length === 0) return null;
      const slug = hits[0].object.userData.slug as string | undefined;
      if (!slug) return null;
      return handles.windows.find((w) => w.slug === slug) ?? null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      camControlRef.current.introActive = false;
      isPointerDown = true;
      activePointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      maxTravel = 0;
      camControlRef.current.velYaw = 0;
      camControlRef.current.velCamY = 0;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Abaikan jika browser tidak mengizinkan capture
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const ctrl = camControlRef.current;
      if (isPointerDown && e.pointerId === activePointerId) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;

        const distFromStart = Math.hypot(e.clientX - downX, e.clientY - downY);
        maxTravel = Math.max(maxTravel, distFromStart);

        // Drag kanan-kiri memutar menara 360 derajat secara halus + momentum inersia
        const yawDelta = dx * 0.0085;
        ctrl.targetYaw += yawDelta;
        ctrl.velYaw = yawDelta * 0.72;

        // Drag atas-bawah menggeser kamera & sudut perspektif menjelajahi seluruh lantai
        const camDelta = dy * 0.015;
        ctrl.targetCamY = THREE.MathUtils.clamp(
          ctrl.targetCamY + camDelta,
          MIN_CAM_Y,
          MAX_CAM_Y,
        );
        ctrl.velCamY = camDelta * 0.55;

        const normY = (ctrl.targetCamY - MIN_CAM_Y) / (MAX_CAM_Y - MIN_CAM_Y);
        ctrl.targetPitch = THREE.MathUtils.lerp(0.03, -0.18, normY);
        ctrl.targetDist = THREE.MathUtils.lerp(12.2, 12.6, Math.abs(normY - 0.5) * 2);

        if (maxTravel > 6 && hoveredSlug) {
          hoveredSlug = null;
          setHoveredTooltip(null);
        }
        return;
      }

      pointerScreenX = e.clientX;
      pointerScreenY = e.clientY;
      const hitWindow = performRaycast(e.clientX, e.clientY);
      const nextSlug = hitWindow?.slug ?? null;
      if (nextSlug !== hoveredSlug) {
        hoveredSlug = nextSlug;
        if (!hitWindow) {
          setHoveredTooltip(null);
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isPointerDown || e.pointerId !== activePointerId) return;
      isPointerDown = false;
      activePointerId = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Aman diabaikan
      }

      if (maxTravel < 10) {
        const hitWindow = performRaycast(e.clientX, e.clientY);
        if (hitWindow) {
          onSelectGameRef.current(hitWindow.slug);
        }
      }
    };

    const handlePointerLeave = () => {
      hoveredSlug = null;
      setHoveredTooltip(null);
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const ctrl = camControlRef.current;
      ctrl.introActive = false;
      ctrl.targetCamY = THREE.MathUtils.clamp(
        ctrl.targetCamY - e.deltaY * 0.008,
        MIN_CAM_Y,
        MAX_CAM_Y,
      );
      const normY = (ctrl.targetCamY - MIN_CAM_Y) / (MAX_CAM_Y - MIN_CAM_Y);
      ctrl.targetPitch = THREE.MathUtils.lerp(0.03, -0.18, normY);
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    // Animasi loop 60fps
    let rafId = 0;
    const clock = new THREE.Clock();
    const worldVec = new THREE.Vector3();
    let lastTooltipCommit = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const ctrl = camControlRef.current;

      if (ctrl.introActive) {
        const progress = Math.min(1, elapsed / INTRO_DURATION_SEC);
        const eased = 1 - Math.pow(1 - progress, 3);
        ctrl.targetYaw = THREE.MathUtils.lerp(INTRO_START_YAW, INTRO_END_YAW, eased);
        ctrl.targetCamY = THREE.MathUtils.lerp(INTRO_START_CAM_Y, INTRO_END_CAM_Y, eased);
        ctrl.targetDist = THREE.MathUtils.lerp(INTRO_START_DIST, INTRO_END_DIST, eased);
        ctrl.targetPitch = THREE.MathUtils.lerp(INTRO_START_PITCH, INTRO_END_PITCH, eased);
        if (progress >= 1) {
          ctrl.introActive = false;
        }
      } else if (!isPointerDown) {
        ctrl.targetYaw += ctrl.velYaw * (dt * 42);
        ctrl.velYaw *= Math.pow(0.9, dt * 60);
        if (Math.abs(ctrl.velYaw) < 0.0002) ctrl.velYaw = 0;

        if (Math.abs(ctrl.velCamY) > 0.0005) {
          ctrl.targetCamY = THREE.MathUtils.clamp(
            ctrl.targetCamY + ctrl.velCamY * (dt * 36),
            MIN_CAM_Y,
            MAX_CAM_Y,
          );
          ctrl.velCamY *= Math.pow(0.88, dt * 60);
        }
      }

      const smooth = 1 - Math.exp(-9.5 * dt);
      ctrl.currentYaw += (ctrl.targetYaw - ctrl.currentYaw) * smooth;
      ctrl.currentCamY += (ctrl.targetCamY - ctrl.currentCamY) * smooth;
      ctrl.currentDist += (ctrl.targetDist - ctrl.currentDist) * smooth;
      ctrl.currentPitch += (ctrl.targetPitch - ctrl.currentPitch) * smooth;

      handles.towerRoot.rotation.y = ctrl.currentYaw;
      camera.position.set(0, ctrl.currentCamY, ctrl.currentDist);
      camera.lookAt(0, ctrl.currentCamY + ctrl.currentPitch * 4.5, 0);

      const nearestFloor = TOWER_FLOORS.reduce((best, f) =>
        Math.abs(f.cameraY - ctrl.currentCamY) < Math.abs(best.cameraY - ctrl.currentCamY)
          ? f
          : best,
      );
      if (nearestFloor.floor !== ctrl.lastReportedFloor) {
        ctrl.lastReportedFloor = nearestFloor.floor;
        onActiveFloorChangeRef.current(nearestFloor.floor);
      }

      handles.kelpParts.forEach((part, idx) => {
        part.rotation.z = Math.sin(elapsed * 1.8 + idx * 0.9) * 0.1;
      });

      // Jam analog bekerja secara real-time mengikuti Waktu Indonesia Barat (WIB / UTC+7)
      const now = new Date();
      const totalUtcSeconds =
        now.getUTCHours() * 3600 +
        now.getUTCMinutes() * 60 +
        now.getUTCSeconds() +
        now.getUTCMilliseconds() / 1000;
      const wibSeconds12h = (totalUtcSeconds + 7 * 3600) % 43200;
      const wibHours12 = wibSeconds12h / 3600;
      const wibMinutes = (wibSeconds12h % 3600) / 60;
      const wibSeconds = wibSeconds12h % 60;
      handles.clockHands.hourHand.rotation.z = -(wibHours12 / 12) * Math.PI * 2;
      handles.clockHands.minuteHand.rotation.z = -(wibMinutes / 60) * Math.PI * 2;
      handles.clockHands.secondHand.rotation.z = -(wibSeconds / 60) * Math.PI * 2;

      handles.bubbleData.forEach((b) => {
        b.mesh.position.y += b.speed * dt;
        b.mesh.position.x = b.baseX + Math.sin(elapsed * 1.4 + b.phase) * 0.16;
        if (b.mesh.position.y > 7.4) {
          b.mesh.position.y = -4.3;
        }
      });

      // Animasi hover tiap jendela + proyeksi tooltip sederhana ke koordinat layar
      let activeHoverHandle: InteractiveWindowHandle | null = null;
      handles.windows.forEach((win) => {
        const isHovered = win.slug === hoveredSlug;
        const targetWeight = isHovered ? 1 : 0;
        win.hoverWeight += (targetWeight - win.hoverWeight) * Math.min(1, dt * 12);

        win.group.scale.setScalar(1 + win.hoverWeight * 0.065);
        win.frameMat.emissiveIntensity = 0.14 + win.hoverWeight * 0.45;
        win.screenMat.emissiveIntensity = 0.25 + win.hoverWeight * 0.22;

        if (isHovered) {
          activeHoverHandle = win;
        }
      });

      if (activeHoverHandle && elapsed - lastTooltipCommit > 0.025) {
        lastTooltipCommit = elapsed;
        const winRef = activeHoverHandle as InteractiveWindowHandle;
        const w = host.clientWidth;
        const h = host.clientHeight;
        // Gunakan koordinat kursor langsung bila ada agar ekor bubble chat menunjuk tepat ke kursor
        let px = pointerScreenX;
        let py = pointerScreenY - 16;
        if (px <= 0 && py <= 0) {
          winRef.group.getWorldPosition(worldVec);
          worldVec.y += 0.9;
          worldVec.project(camera);
          px = (worldVec.x * 0.5 + 0.5) * w;
          py = (-worldVec.y * 0.5 + 0.5) * h;
        }
        setHoveredTooltip({
          slug: winRef.slug,
          title: winRef.definition.title,
          shortAction: winRef.placement.shortAction,
          x: THREE.MathUtils.clamp(px, 120, w - 120),
          y: THREE.MathUtils.clamp(py, 82, h - 24),
        });
      }

      renderer.render(scene, camera);
    };

    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateViewportSize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('wheel', handleWheel);
      handles.dispose();
      renderer.dispose();
    };
  }, [gamesBySlug]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6 text-center text-white">
        <div className="max-w-md rounded-3xl border-2 border-white/60 bg-sky-950/75 p-6 backdrop-blur-md">
          <p className="font-kid-display text-2xl font-bold">Mode 3D Tidak Didukung</p>
          <p className="mt-2 text-sm text-sky-100">
            Perangkat atau browser saat ini menonaktifkan akselerasi WebGL untuk menampilkan menara 3D.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={`relative h-full w-full touch-none select-none ${
        hoveredTooltip ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      <canvas ref={canvasRef} className="block h-full w-full outline-none" />

      {/* Bubble Chat Kursor Sederhana Bertema Laut dengan Ekor Penunjuk ke Kursor */}
      {hoveredTooltip && (
        <div
          style={{
            left: `${hoveredTooltip.x}px`,
            top: `${hoveredTooltip.y}px`,
          }}
          className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-full"
        >
          <div className="relative flex flex-col items-center rounded-2xl border-2 border-[#7DD3FC] bg-gradient-to-b from-[#082F49]/95 to-[#0E7490]/95 px-4 py-2 text-center shadow-[0_12px_26px_rgba(8,47,73,0.48)] backdrop-blur-sm">
            <span className="font-kid-display text-base leading-tight font-bold text-[#FEF08A] sm:text-lg">
              {hoveredTooltip.title}
            </span>
            <span className="mt-0.5 text-xs font-extrabold text-sky-100">
              {hoveredTooltip.shortAction}
            </span>
            {/* Ekor Bubble Chat Menunjuk ke Kursor */}
            <span
              aria-hidden="true"
              className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#7DD3FC] bg-[#0E7490]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
