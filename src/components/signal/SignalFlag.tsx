import React, { useId } from 'react';
import { FLAG_COLORS, FLAG_H, FLAG_W, OUTLINES, SIGNALS, SignalSpec } from '@/lib/signals';

const toPoints = (pts: ReadonlyArray<readonly [number, number]>) =>
  pts.map(([x, y]) => `${x},${y}`).join(' ');

/** Isi bendera sebagai elemen SVG, supaya bisa dipasang di dalam ilustrasi lain. */
export function FlagArtwork({ spec, clipId }: { spec: SignalSpec; clipId: string }) {
  const outline = toPoints(OUTLINES[spec.outline]);
  return (
    <>
      <clipPath id={clipId}>
        <polygon points={outline} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {spec.shapes.map((shape, i) => {
          const fill = FLAG_COLORS[shape.fill];
          if (shape.kind === 'rect') {
            return <rect key={i} x={shape.x} y={shape.y} width={shape.w} height={shape.h} fill={fill} />;
          }
          if (shape.kind === 'disc') {
            return <circle key={i} cx={shape.cx} cy={shape.cy} r={shape.r} fill={fill} />;
          }
          return <polygon key={i} points={toPoints(shape.points)} fill={fill} />;
        })}
      </g>
      {/* Tepi tipis supaya bidang putih tetap terbaca di atas latar terang. */}
      <polygon
        points={outline}
        fill="none"
        stroke="#0A2147"
        strokeOpacity="0.16"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}

interface SignalFlagProps extends Omit<React.SVGProps<SVGSVGElement>, 'children'> {
  code: string;
  /** Beri teks kalau bendera ini membawa arti. Tanpa label ia dianggap hiasan. */
  label?: string;
}

/** Satu bendera isyarat internasional. */
export default function SignalFlag({ code, label, className, ...props }: SignalFlagProps) {
  const id = useId().replace(/:/g, '');
  const spec = SIGNALS[code.toUpperCase()];
  if (!spec) return null;

  return (
    <svg
      viewBox={`0 0 ${FLAG_W} ${FLAG_H}`}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
    >
      <FlagArtwork spec={spec} clipId={`flag-${id}`} />
    </svg>
  );
}
