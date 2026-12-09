import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { NUMBER_RUSH_ASSETS } from '../assets';
import type { ProjectileEntity } from '../types';

interface OceanShipProps {
  cannonPivotRef: React.RefObject<HTMLDivElement | null>;
  cannonRotationDeg: number;
  shotPulseKey: number;
  isStopped: boolean;
  isCompact: boolean;
}

export const OceanShip: React.FC<OceanShipProps> = ({
  cannonPivotRef,
  cannonRotationDeg,
  shotPulseKey,
  isStopped,
  isCompact,
}) => {
  const shipFloatRef = useRef<HTMLDivElement | null>(null);
  const cannonSpriteRef = useRef<HTMLImageElement | null>(null);

  // Gentle floating bobbing on ocean surface
  useEffect(() => {
    const shipEl = shipFloatRef.current;
    if (!shipEl || isStopped) return;

    const bobAnim = animate(shipEl, {
      translateY: [-6, 6],
      rotate: [-1.8, 1.8],
      duration: 2400,
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });

    return () => {
      bobAnim.cancel();
    };
  }, [isStopped]);

  // Smooth cannon aim rotation + recoil on each shot
  useEffect(() => {
    const cannonEl = cannonSpriteRef.current;
    if (!cannonEl || isStopped) return;

    const aimAnim = animate(cannonEl, {
      rotate: cannonRotationDeg,
      duration: 140,
      ease: 'outQuad',
    });

    return () => {
      aimAnim.cancel();
    };
  }, [cannonRotationDeg, isStopped]);

  useEffect(() => {
    const cannonEl = cannonSpriteRef.current;
    if (!cannonEl || shotPulseKey === 0 || isStopped) return;

    const recoilAnim = animate(cannonEl, {
      scale: [1, 1.14, 1],
      duration: 190,
      ease: 'outBack',
    });

    return () => {
      recoilAnim.cancel();
    };
  }, [shotPulseKey, isStopped]);

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 z-15 pointer-events-none select-none"
      style={{
        top: isCompact ? '6%' : '4%',
        width: isCompact ? 'clamp(92px, 14vh, 280px)' : 'clamp(112px, 17vh, 360px)',
      }}
    >
      <div ref={shipFloatRef} className="relative w-full aspect-square">
        <img
          src={NUMBER_RUSH_ASSETS.ship}
          alt="Kapal Petualang"
          draggable={false}
          className="w-full h-full object-contain drop-shadow-[0_8px_18px_rgba(0,18,45,0.45)]"
        />

        {/* Cannon pivot mounted on lower ship deck */}
        <div
          ref={cannonPivotRef}
          className="absolute left-[46%] top-[54%] w-[44%] aspect-square -translate-x-1/2 -translate-y-1/2"
        >
          <img
            ref={cannonSpriteRef}
            src={NUMBER_RUSH_ASSETS.shipCannon}
            alt="Meriam Kapal"
            draggable={false}
            style={{ transformOrigin: '48% 42%' }}
            className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
          />
        </div>
      </div>
    </div>
  );
};

interface ProjectileShotProps {
  projectile: ProjectileEntity;
  isStopped: boolean;
  isCompact: boolean;
  onArrive: (projectile: ProjectileEntity) => void;
}

export const ProjectileShot: React.FC<ProjectileShotProps> = ({
  projectile,
  isStopped,
  isCompact,
  onArrive,
}) => {
  const elRef = useRef<HTMLDivElement | null>(null);
  const onArriveRef = useRef(onArrive);

  useEffect(() => {
    onArriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    const el = elRef.current;
    if (!el || isStopped) return;

    const dx = projectile.toX - projectile.fromX;
    const dy = projectile.toY - projectile.fromY;

    const anim = animate(el, {
      translateX: [0, dx],
      translateY: [0, dy],
      scale: [0.65, 1.15],
      rotate: [0, 180],
      duration: 210,
      ease: 'outQuad',
      onComplete: () => {
        onArriveRef.current(projectile);
      },
    });

    return () => {
      anim.cancel();
    };
  }, [isStopped, projectile]);

  return (
    <div
      ref={elRef}
      style={{
        left: `${projectile.fromX}px`,
        top: `${projectile.fromY}px`,
        width: isCompact ? 'clamp(36px, 3.8vh, 86px)' : 'clamp(46px, 4.8vh, 108px)',
        marginLeft: isCompact ? 'clamp(-43px, -1.9vh, -18px)' : 'clamp(-54px, -2.4vh, -23px)',
        marginTop: isCompact ? 'clamp(-43px, -1.9vh, -18px)' : 'clamp(-54px, -2.4vh, -23px)',
      }}
      className="absolute aspect-square pointer-events-none z-25 will-change-transform"
    >
      <img
        src={NUMBER_RUSH_ASSETS.projectile}
        alt=""
        draggable={false}
        style={{ transform: `rotate(${projectile.angleDeg}deg)` }}
        className="w-full h-full object-contain drop-shadow-[0_0_14px_rgba(56,189,248,0.95)]"
      />
    </div>
  );
};
