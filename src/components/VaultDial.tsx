import { useMemo } from 'react';
import classes from './VaultDial.module.css';

interface VaultDialProps {
  size?: number;
  /** 0-1, sweeps the brass indicator around the dial. Purely decorative. */
  progress?: number;
  spinning?: boolean;
}

const TICKS = 48;

/**
 * The signature element of SecureVault: a brushed-steel combination dial.
 * Used on the landing hero, create/unlock screens, and as a loading motif —
 * the one place the design spends its visual "boldness".
 */
export function VaultDial({ size = 240, progress = 0.72, spinning = false }: VaultDialProps) {
  const ticks = useMemo(() => Array.from({ length: TICKS }, (_, i) => i), []);
  const radius = size / 2;
  const indicatorAngle = progress * 360;

  return (
    <div
      className={classes.dial}
      style={{ width: size, height: size, animationPlayState: spinning ? 'running' : 'paused' }}
      aria-hidden="true"
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={radius} cy={radius} r={radius - 4} className={classes.ring} />
        {ticks.map((i) => {
          const angle = (i / TICKS) * 360;
          const major = i % 6 === 0;
          const len = major ? 14 : 7;
          const r1 = radius - 14;
          const r2 = r1 - len;
          const rad = (angle * Math.PI) / 180;
          const x1 = radius + r1 * Math.sin(rad);
          const y1 = radius - r1 * Math.cos(rad);
          const x2 = radius + r2 * Math.sin(rad);
          const y2 = radius - r2 * Math.cos(rad);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={major ? classes.tickMajor : classes.tickMinor}
            />
          );
        })}
        <g style={{ transform: `rotate(${indicatorAngle}deg)`, transformOrigin: `${radius}px ${radius}px` }}>
          <line x1={radius} y1={radius} x2={radius} y2={radius * 0.32} className={classes.indicator} />
        </g>
        <circle cx={radius} cy={radius} r={radius * 0.22} className={classes.hub} />
      </svg>
    </div>
  );
}
