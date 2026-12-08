import React from 'react';
import { PopVariant, usePopEffect } from '../utils/usePopEffect';

export interface PopBubbleRenderContext {
  isPopping: boolean;
  bodyAnimClass: string;
  iconAnimClass: string;
  textAnimClass: string;
  trigger: () => void;
}

interface PopBubbleProps {
  variant?: PopVariant;
  particleRadiusPx?: number;
  disabled?: boolean;
  dimmed?: boolean;
  ringColorClass?: string;
  className?: string;
  onPop?: () => void;
  onPopStart?: () => void;
  children: (ctx: PopBubbleRenderContext) => React.ReactNode;
}

/**
 * Pembungkus efek letupan bubble + cincin gelombang + percikan air acak.
 * Partikel hanya di-render selama animasi berlangsung lalu langsung dibersihkan dari DOM.
 */
export const PopBubble: React.FC<PopBubbleProps> = ({
  variant = 'leave',
  particleRadiusPx,
  disabled = false,
  dimmed = false,
  ringColorClass = 'border-white/90',
  className = '',
  onPop,
  onPopStart,
  children,
}) => {
  const {
    isPopping,
    isReducedMotion,
    droplets,
    shards,
    triggerPop,
    getBodyAnimationClass,
    getIconAnimationClass,
    getTextAnimationClass,
  } = usePopEffect({
    variant,
    particleRadiusPx,
    onTrigger: onPop,
  });

  const handleTrigger = () => {
    if (disabled || isPopping) return;
    onPopStart?.();
    triggerPop();
  };

  return (
    <div
      className={`relative flex items-center justify-center transition-all duration-200 ${className} ${
        dimmed && !isPopping ? 'pointer-events-none scale-90 opacity-40' : ''
      }`}
    >
      {children({
        isPopping,
        bodyAnimClass: getBodyAnimationClass(),
        iconAnimClass: getIconAnimationClass(),
        textAnimClass: getTextAnimationClass(),
        trigger: handleTrigger,
      })}

      {/* Cincin gelombang, pecahan selaput bubble & semburan percikan air ("pyar") */}
      {isPopping && !isReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
        >
          {/* Kilatan cahaya air sesaat ketika balon air pecah */}
          {variant === 'leave' && (
            <span className="gw-pop-splash-core absolute h-[74%] w-[74%] rounded-full bg-radial from-white/75 via-sky-200/45 to-transparent" />
          )}

          {/* Cincin gelombang utama & sekunder */}
          <span
            className={`absolute h-[84%] w-[84%] rounded-full border-3 ${ringColorClass} ${
              variant === 'leave' ? 'gw-pop-ring' : 'gw-pop-ring-small'
            }`}
          />
          {variant === 'leave' && (
            <span className="gw-pop-ring-inner absolute h-[66%] w-[66%] rounded-full border-2 border-cyan-100/85" />
          )}

          {/* Pecahan selaput bubble melengkung yang terbang berpencar */}
          {shards.map((shard) => (
            <span
              key={shard.id}
              className="gw-shard absolute top-1/2 left-1/2 rounded-[60%_40%_55%_45%] border-t-3 border-white/90 bg-gradient-to-b from-white/70 to-sky-200/35 shadow-[0_0_8px_rgba(255,255,255,0.65)]"
              style={
                {
                  width: `${shard.width}px`,
                  height: `${shard.height}px`,
                  '--gw-sx': `${shard.startX}px`,
                  '--gw-sy': `${shard.startY}px`,
                  '--gw-dx': `${shard.dx}px`,
                  '--gw-dy': `${shard.dy}px`,
                  '--gw-rot': `${shard.rotationDeg}deg`,
                  '--gw-spin': `${shard.spinDeg}deg`,
                  '--gw-dur': `${shard.durationMs}ms`,
                  '--gw-delay': `${shard.delayMs}ms`,
                } as React.CSSProperties
              }
            />
          ))}

          {/* Semburan tetesan air radial */}
          {droplets.map((drop) => (
            <span
              key={drop.id}
              className={`gw-droplet absolute top-1/2 left-1/2 ${
                drop.teardrop ? 'rounded-[50%_50%_50%_15%]' : 'rounded-full'
              } ${
                drop.tone === 'cyan'
                  ? 'bg-cyan-200/95 shadow-[0_0_10px_rgba(165,243,252,0.95)]'
                  : drop.tone === 'blue'
                    ? 'bg-sky-300/95 shadow-[0_0_10px_rgba(125,211,252,0.95)]'
                    : 'bg-white/95 shadow-[0_0_10px_rgba(255,255,255,0.95)]'
              }`}
              style={
                {
                  width: `${drop.size}px`,
                  height: `${drop.size}px`,
                  '--gw-dx': `${drop.dx}px`,
                  '--gw-dy': `${drop.dy}px`,
                  '--gw-grav': `${drop.gravity}px`,
                  '--gw-scale': String(drop.scale),
                  '--gw-rot': `${drop.rotationDeg}deg`,
                  '--gw-dur': `${drop.durationMs}ms`,
                  '--gw-delay': `${drop.delayMs}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
