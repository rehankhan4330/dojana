import { useEffect, useId, useRef, useState } from 'react';
import { shade, luminance } from '../color.js';
import { DEFAULT_FABRIC, LEG_COLORS } from '../config.js';

/**
 * Shared building blocks for the layered SVG furniture illustrations
 * (sofa / L-shape / U-shape / recliner / chair / bed / headboard).
 */

// Deterministic tiny "hand-made" jitter per cushion.
export const jitter = (i, salt = 1) => {
  const x = Math.sin((i + 1) * 12.9898 * salt) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2;
};

export function FabricPattern({ id, material, base }) {
  const dark = shade(base, -0.35);
  const light = shade(base, 0.45);
  switch (material) {
    case 'linen':
      return (
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 1.5H6M0 4.5H6" stroke={dark} strokeOpacity=".16" strokeWidth=".8" />
          <path d="M1.5 0V6M4.5 0V6" stroke={light} strokeOpacity=".22" strokeWidth=".7" />
        </pattern>
      );
    case 'chenille':
      return (
        <pattern id={id} width="8" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 2.5 Q2 1 4 2.5 T8 2.5" fill="none" stroke={light} strokeOpacity=".22" strokeWidth="1.1" />
          <path d="M0 4.6H8" stroke={dark} strokeOpacity=".14" strokeWidth=".8" />
        </pattern>
      );
    case 'boucle':
      return (
        <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.9" fill="none" stroke={light} strokeOpacity=".3" strokeWidth=".9" />
          <circle cx="7" cy="6.5" r="1.7" fill="none" stroke={dark} strokeOpacity=".12" strokeWidth=".8" />
          <circle cx="6.5" cy="1.5" r="1" fill={light} fillOpacity=".35" />
          <circle cx="2" cy="7.2" r="1.1" fill={dark} fillOpacity=".12" />
        </pattern>
      );
    case 'leather':
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r=".7" fill={dark} fillOpacity=".25" />
          <circle cx="10" cy="2" r=".5" fill={dark} fillOpacity=".2" />
          <circle cx="8" cy="10" r=".8" fill={dark} fillOpacity=".22" />
          <circle cx="1.5" cy="11" r=".5" fill={light} fillOpacity=".25" />
          <path d="M4 8 q2 -1 4 0" fill="none" stroke={dark} strokeOpacity=".12" strokeWidth=".5" />
        </pattern>
      );
    default: // velvet: fine directional pile
      return (
        <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
          <path d="M0 2H4" stroke={light} strokeOpacity=".12" strokeWidth=".6" />
        </pattern>
      );
  }
}

/** Alternating class names so the jelly re-form replays on every change (not on first paint). */
export function useJelly(deps) {
  const [jelly, setJelly] = useState('');
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setJelly((j) => (j === 'jelly-a' ? 'jelly-b' : 'jelly-a'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return jelly;
}

/** Colours + id helpers shared by every illustration. */
export function useSvgBase({ fabric, pillow = '#EDE6D8', legs = 'wood' }) {
  const uid = useId().replace(/[:]/g, '');
  const material = fabric?.material || 'velvet';
  const base = fabric?.hex || DEFAULT_FABRIC.hex;
  const isLeather = material === 'leather';
  const isDark = luminance(base) < 0.12;
  const c = {
    top: shade(base, isLeather ? 0.28 : 0.2),
    mid: base,
    low: shade(base, -0.2),
    deep: shade(base, -0.38),
    seam: shade(base, isDark ? 0.25 : -0.45),
    hi: shade(base, 0.6),
  };
  const legC = LEG_COLORS[legs] || LEG_COLORS.wood;
  const g = (n) => `${uid}-${n}`;
  const u = (n) => `url(#${g(n)})`;
  return { uid, material, base, isLeather, isDark, c, legC, g, u, pillow, legs };
}

/** Gradients used by all kinds. */
export function CommonDefs({ k }) {
  const { c, g, legC, pillow, material, base, isLeather } = k;
  return (
    <>
      <linearGradient id={g('back')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.top} />
        <stop offset=".55" stopColor={c.mid} />
        <stop offset="1" stopColor={c.low} />
      </linearGradient>
      <linearGradient id={g('seat')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.hi} stopOpacity=".9" />
        <stop offset=".35" stopColor={c.top} />
        <stop offset="1" stopColor={c.mid} />
      </linearGradient>
      <linearGradient id={g('front')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.mid} />
        <stop offset="1" stopColor={c.deep} />
      </linearGradient>
      <linearGradient id={g('frame')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.low} />
        <stop offset="1" stopColor={c.deep} />
      </linearGradient>
      <linearGradient id={g('arm')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={c.low} />
        <stop offset=".35" stopColor={c.top} />
        <stop offset=".7" stopColor={c.mid} />
        <stop offset="1" stopColor={c.deep} />
      </linearGradient>
      <linearGradient id={g('armtop')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.hi} stopOpacity=".85" />
        <stop offset=".6" stopColor={c.top} />
        <stop offset="1" stopColor={c.mid} />
      </linearGradient>
      <linearGradient id={g('sheen')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset=".45" stopColor="#fff" stopOpacity={isLeather ? 0.34 : material === 'velvet' ? 0.22 : 0.1} />
        <stop offset=".6" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={g('castL')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0A0F2C" stopOpacity="0" />
        <stop offset="1" stopColor="#0A0F2C" stopOpacity=".32" />
      </linearGradient>
      <linearGradient id={g('castR')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0A0F2C" stopOpacity=".32" />
        <stop offset="1" stopColor="#0A0F2C" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={g('leg')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={shade(legC, -0.25)} />
        <stop offset=".45" stopColor={shade(legC, 0.25)} />
        <stop offset="1" stopColor={shade(legC, -0.35)} />
      </linearGradient>
      <linearGradient id={g('brass')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8E6B22" />
        <stop offset=".35" stopColor="#F3D98A" />
        <stop offset=".6" stopColor="#C9A24A" />
        <stop offset="1" stopColor="#7A5A1C" />
      </linearGradient>
      <linearGradient id={g('pillow')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={shade(pillow, 0.35)} />
        <stop offset=".6" stopColor={pillow} />
        <stop offset="1" stopColor={shade(pillow, -0.25)} />
      </linearGradient>
      <linearGradient id={g('linen')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFDF8" />
        <stop offset=".6" stopColor="#F3EEE4" />
        <stop offset="1" stopColor="#DCD3C2" />
      </linearGradient>
      <radialGradient id={g('shadow')} cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#0A0F2C" stopOpacity=".42" />
        <stop offset=".7" stopColor="#0A0F2C" stopOpacity=".12" />
        <stop offset="1" stopColor="#0A0F2C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={g('button')} cx=".4" cy=".35" r=".7">
        <stop offset="0" stopColor={c.hi} />
        <stop offset=".5" stopColor={c.low} />
        <stop offset="1" stopColor={c.deep} />
      </radialGradient>
      <FabricPattern id={g('tex')} material={material} base={base} />
    </>
  );
}

/** One upholstered block: gradient + texture + sheen + piping + top puff. */
export function Puff({ k, x, y, w, h, rx = 20, fill = 'back', piping = true, puff = true, sheen = true }) {
  const { u, c, isLeather } = k;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={u(fill)} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={u('tex')} />
      {sheen && <rect x={x} y={y} width={w} height={h} rx={rx} fill={u('sheen')} />}
      {piping && (
        <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} rx={Math.max(0, rx - 1.5)} fill="none" stroke={c.seam} strokeOpacity=".35" strokeWidth="1.4" />
      )}
      {puff && w > 30 && <ellipse cx={x + w / 2} cy={y + Math.min(16, h / 4)} rx={Math.max(6, w / 2 - 14)} ry={Math.min(7, h / 6)} fill="#fff" fillOpacity={isLeather ? 0.22 : 0.12} />}
    </g>
  );
}

/** Scatter / bed pillow with a soft sag and a crease. */
export function Pillow({ k, x, y, w, h, rot = 0, fill, crease }) {
  const f = fill || k.u('pillow');
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <path
        d={`M${x + 8} ${y + 4} Q${x + w / 2} ${y - 3} ${x + w - 8} ${y + 4} Q${x + w + 3} ${y + h / 2} ${x + w - 6} ${y + h - 3} Q${x + w / 2} ${y + h + 4} ${x + 6} ${y + h - 3} Q${x - 3} ${y + h / 2} ${x + 8} ${y + 4} Z`}
        fill={f}
      />
      <path
        d={`M${x + 14} ${y + 10} Q${x + w / 2} ${y + h / 2 + 2} ${x + w - 14} ${y + h - 10}`}
        fill="none"
        stroke={crease || '#0A0F2C'}
        strokeOpacity=".16"
        strokeWidth="1.2"
      />
      <ellipse cx={x + w / 2 - 6} cy={y + 12} rx={w / 3} ry="5" fill="#fff" fillOpacity=".28" />
    </g>
  );
}

/** Furniture leg: tapered (slight splay), block or brass. */
export function Leg({ k, cx, top, h, legStyle = 'taper', splay = 0 }) {
  const { u, legC, legs } = k;
  if (legs === 'brass') {
    return (
      <g>
        <path d={`M${cx - 4} ${top} L${cx + 4} ${top} L${cx + 3 + splay} ${top + h} L${cx - 3 + splay} ${top + h} Z`} fill={u('brass')} />
        <rect x={cx - 5 + splay} y={top + h - 5} width="10" height="5" rx="2" fill={shade(legC, -0.3)} />
      </g>
    );
  }
  if (legStyle === 'block') return <rect x={cx - 9} y={top} width="18" height={h} rx="3" fill={u('leg')} />;
  return <path d={`M${cx - 6} ${top} L${cx + 6} ${top} L${cx + 2.5 + splay} ${top + h} L${cx - 2.5 + splay} ${top + h} Z`} fill={u('leg')} />;
}

/** Outer <svg> with defs, a soft ground shadow and the jelly group. */
export function SvgFrame({ k, vbW, vbH, title, className, jelly, drop, shadow, defs, children }) {
  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio="xMidYMid meet"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <CommonDefs k={k} />
        {defs}
      </defs>
      {shadow && <ellipse cx={shadow.cx} cy={shadow.cy} rx={shadow.rx} ry={shadow.ry || 18} fill={k.u('shadow')} />}
      <g className={`${jelly} ${drop ? 'stage-drop' : ''}`} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
        {children}
      </g>
    </svg>
  );
}
