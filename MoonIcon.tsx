import React from 'react';

interface MoonIconProps {
  phase?: number; // 0 to 1
  size?: number;
  light?: string;
  dark?: string;
  className?: string;
}

export default function MoonIcon({ phase = 0, size = 24, light = '#ffffff', dark = '#1a1a1a', className = '' }: MoonIconProps) {
  const r = size / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const f = phase % 1;
  const isWaxing = f <= 0.5;

  let terminatorRx = r * Math.abs(Math.cos(2 * Math.PI * f));
  let outerSweep = isWaxing ? 1 : 0;
  let termSweep;
  if (isWaxing) {
    termSweep = f < 0.25 ? 0 : 1;
  } else {
    termSweep = f < 0.75 ? 1 : 0;
  }

  let pathData = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${terminatorRx} ${r} 0 0 ${termSweep} ${cx} ${cy - r}`;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} role="img">
      <circle cx={cx} cy={cy} r={r} fill={dark} stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
      <path d={pathData} fill={light} />
    </svg>
  );
}
