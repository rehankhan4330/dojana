import { memo } from 'react';
import { clampConfig, DEFAULT_FABRIC } from '../config.js';
import { Leg, Pillow, Puff, SvgFrame, useJelly, useSvgBase } from './parts.jsx';

/**
 * Upholstered bed: tall headboard (arms="round" → arched channel tufting,
 * arms="track" → squared diamond button tufting), dressed mattress with linen
 * pillows, an accent cushion in the pillow colour, duvet + throw, upholstered base.
 */
const LINEN_CREASE = '#B9AE98';

export function TuftedPanel({ k, x, y, w, h, rx, style, idPrefix = 'hb' }) {
  const { c, u, g } = k;
  const clip = g(`${idPrefix}clip`);
  const lines = [];
  const buttons = [];
  if (style === 'diamond') {
    const sx = 52;
    const sy = 40;
    for (let r = 0, by = y + 26; by < y + h - 10; r++, by += sy) {
      for (let bx = x + 26 + (r % 2 ? sx / 2 : 0); bx < x + w - 10; bx += sx) {
        buttons.push([bx, by]);
        lines.push(`M${bx} ${by} L${bx + sx / 2} ${by + sy} M${bx} ${by} L${bx - sx / 2} ${by + sy}`);
      }
    }
  } else {
    const n = Math.max(5, Math.round(w / 56));
    const step = w / n;
    for (let i = 1; i < n; i++) lines.push(`M${x + i * step} ${y + 6} V${y + h - 6}`);
  }
  return (
    <g>
      <clipPath id={clip}>
        <rect x={x} y={y} width={w} height={h} rx={rx} />
      </clipPath>
      <Puff k={k} x={x} y={y} w={w} h={h} rx={rx} puff={false} />
      <g clipPath={`url(#${clip})`}>
        {style === 'diamond' ? (
          <>
            <path d={lines.join(' ')} stroke={c.deep} strokeOpacity=".38" strokeWidth="1.6" fill="none" />
            <path d={lines.join(' ')} stroke={c.hi} strokeOpacity=".16" strokeWidth="1" fill="none" transform="translate(1.5 1)" />
            {buttons.map(([bx, by]) => (
              <circle key={`${bx}-${by}`} cx={bx} cy={by} r="3.6" fill={u('button')} />
            ))}
          </>
        ) : (
          <>
            <path d={lines.join(' ')} stroke={c.deep} strokeOpacity=".45" strokeWidth="2.4" fill="none" />
            <path d={lines.join(' ')} stroke={c.hi} strokeOpacity=".22" strokeWidth="1.2" fill="none" transform="translate(3 0)" />
          </>
        )}
        <ellipse cx={x + w / 2} cy={y + 14} rx={Math.max(4, w / 2 - 30)} ry="8" fill="#fff" fillOpacity={k.isLeather ? 0.2 : 0.1} />
      </g>
    </g>
  );
}

function BedSvgInner({ arms: armsIn, legs: legsIn, legStyle: legStyleIn, fabric = DEFAULT_FABRIC, pillow = '#EDE6D8', jellyKey, className = '', title, drop = false }) {
  const { arms, legs, legStyle } = clampConfig({ arms: armsIn, legs: legsIn, legStyle: legStyleIn });
  const k = useSvgBase({ fabric, pillow, legs });
  const { c, u } = k;
  const jelly = useJelly([jellyKey, arms, legs, legStyle, k.base, k.material, pillow]);
  const style = arms === 'round' ? 'channel' : 'diamond';
  const hbRx = arms === 'round' ? 56 : 16;

  // Mattress top surface: back edge (y 168) to front edge (y 232), widening with perspective.
  const top = 'M96 168 H464 L492 232 H68 Z';
  const duvet = 'M84 200 Q280 190 476 200 L494 236 Q280 244 66 236 Z';

  return (
    <SvgFrame k={k} vbW={560} vbH={310} title={title} className={className} jelly={jelly} drop={drop} shadow={{ cx: 280, cy: 296, rx: 250, ry: 18 }}>
      {/* legs */}
      {[82, 280, 478].map((lx) => (
        <Leg key={lx} k={k} cx={lx} top={280} h={legStyle === 'block' ? 12 : 16} legStyle={legStyle} splay={lx < 280 ? -2 : lx > 280 ? 2 : 0} />
      ))}

      {/* headboard frame + tufted panel */}
      <rect x={74} y={30} width={412} height={186} rx={hbRx + 6} fill={u('frame')} />
      <rect x={74} y={30} width={412} height={186} rx={hbRx + 6} fill={u('tex')} />
      <TuftedPanel k={k} x={84} y={40} w={392} h={168} rx={hbRx} style={style} />

      {/* mattress top (fitted sheet) */}
      <path d={top} fill={u('linen')} />
      <path d="M110 176 H450" stroke={LINEN_CREASE} strokeOpacity=".35" strokeWidth="1" />

      {/* sleeping pillows + accent cushions */}
      <Pillow k={k} x={118} y={136} w={132} h={56} rot={-3} fill={u('linen')} crease={LINEN_CREASE} />
      <Pillow k={k} x={310} y={136} w={132} h={56} rot={3} fill={u('linen')} crease={LINEN_CREASE} />
      <Pillow k={k} x={176} y={160} w={78} h={46} rot={-7} />
      <Pillow k={k} x={240} y={164} w={74} h={42} rot={2} fill={u('back')} crease={c.deep} />
      <Pillow k={k} x={304} y={160} w={78} h={46} rot={7} />

      {/* duvet + throw */}
      <path d={duvet} fill={u('linen')} />
      <path d="M96 208 Q200 214 300 210 T470 212" fill="none" stroke={LINEN_CREASE} strokeOpacity=".4" strokeWidth="1.2" />
      <path d="M86 221 Q280 214 486 221 L494 236 Q280 244 66 236 Z" fill={u('pillow')} />
      <path d="M78 228 Q280 222 490 228" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="1.2" strokeDasharray="4 4" />
      {/* duvet drape over the front */}
      <path d="M66 236 Q280 244 494 236 L494 254 Q280 264 66 254 Z" fill={u('pillow')} />
      <path d="M66 254 Q280 264 494 254" fill="none" stroke="#0A0F2C" strokeOpacity=".15" strokeWidth="1.5" />

      {/* upholstered base */}
      <rect x={60} y={252} width={440} height={32} rx="12" fill={u('front')} />
      <rect x={60} y={252} width={440} height={32} rx="12" fill={u('tex')} />
      <rect x={60} y={252} width={440} height={32} rx="12" fill={u('sheen')} />
      <path d="M70 255.5 H490" stroke={c.hi} strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
      <path d="M76 276 H484" stroke={c.seam} strokeOpacity=".3" strokeWidth="1" strokeDasharray="3 3" />
    </SvgFrame>
  );
}

export const BedSvg = memo(BedSvgInner);
export default BedSvg;
