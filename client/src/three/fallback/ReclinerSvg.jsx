import { memo } from 'react';
import { DEFAULT_FABRIC } from '../config.js';
import { jitter, Leg, Puff, SvgFrame, useJelly, useSvgBase } from './parts.jsx';

/**
 * Recliner (1–3 seats): three-tier "waterfall" back with pillow-top headrest,
 * padded console arms, footrest panels. With 2+ seats the last seat shows its
 * footrest raised so the recliner reads at a glance.
 */
const U = 112;
const A = 34;

function ReclinerSvgInner({ seats: seatsIn = 2, legs = 'black', fabric = DEFAULT_FABRIC, jellyKey, className = '', title, drop = false }) {
  const n = Math.min(3, Math.max(1, Number(seatsIn) || 2));
  const k = useSvgBase({ fabric, legs });
  const { c, u, isLeather } = k;
  const jelly = useJelly([jellyKey, n, legs, k.base, k.material]);

  const total = n * U + (n + 1) * A;
  const vbW = Math.max(520, total + 80);
  const vbH = 320;
  const x0 = (vbW - total) / 2;
  const baseBot = 262;
  const legH = 10;
  const seatX = (i) => x0 + A + i * (U + A);
  const armX = (i) => x0 + i * (U + A);
  const raised = n >= 2 ? n - 1 : -1;

  return (
    <SvgFrame k={k} vbW={vbW} vbH={vbH} title={title} className={className} jelly={jelly} drop={drop} shadow={{ cx: vbW / 2, cy: baseBot + legH + 8, rx: total / 2 + 30, ry: 20 }}>
      {/* low block feet */}
      {[x0 + 16, x0 + total / 2, x0 + total - 16].map((lx) => (
        <Leg key={lx} k={k} cx={lx} top={baseBot - 2} h={legH} legStyle="block" />
      ))}

      {/* back frame */}
      <rect x={x0 + A - 8} y={44} width={total - 2 * A + 16} height={160} rx="30" fill={u('frame')} />
      <rect x={x0 + A - 8} y={44} width={total - 2 * A + 16} height={160} rx="30" fill={u('tex')} />

      {Array.from({ length: n }, (_, i) => {
        const sx = seatX(i);
        const jy = jitter(i, 4) * 1.5;
        return (
          <g key={`seat${i}`}>
            {/* pillow-top headrest + two back bolsters */}
            <Puff k={k} x={sx + 8} y={50 + jy} w={U - 16} h={50} rx={22} />
            <Puff k={k} x={sx + 5} y={96 + jy} w={U - 10} h={50} rx={20} />
            <Puff k={k} x={sx + 5} y={142} w={U - 10} h={52} rx={20} />
            {[98, 144].map((y) => (
              <path key={y} d={`M${sx + 14} ${y + jy} Q${sx + U / 2} ${y + 5 + jy} ${sx + U - 14} ${y + jy}`} fill="none" stroke={c.deep} strokeOpacity=".45" strokeWidth="2" />
            ))}
            {isLeather && <path d={`M${sx + U / 2} ${60} V${188}`} stroke={c.seam} strokeOpacity=".22" strokeWidth="1.1" strokeDasharray="3 3" />}

            {/* seat */}
            <path
              d={`M${sx + 10} 188 Q${sx + U / 2} 182 ${sx + U - 10} 188 L${sx + U - 2} 208 L${sx + 2} 208 Z`}
              fill={u('seat')}
            />
            <path d={`M${sx + 10} 188 Q${sx + U / 2} 182 ${sx + U - 10} 188 L${sx + U - 2} 208 L${sx + 2} 208 Z`} fill={u('tex')} />
            <rect x={sx} y={206} width={U} height={32} rx="14" fill={u('front')} />
            <rect x={sx} y={206} width={U} height={32} rx="14" fill={u('tex')} />
            <rect x={sx} y={206} width={U} height={32} rx="14" fill={u('sheen')} />
            <path d={`M${sx + 8} 207.5 H${sx + U - 8}`} stroke={c.hi} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
            <path d={`M${sx + 12} 229 H${sx + U - 12}`} stroke={c.seam} strokeOpacity=".3" strokeWidth="1" strokeDasharray="3 3" />

            {i === raised ? (
              <g>
                {/* raised footrest: mechanism + padded rest */}
                <path d={`M${sx + 24} 238 L${sx + 18} 268 M${sx + U - 24} 238 L${sx + U - 18} 268`} stroke="#2A2C34" strokeWidth="4" strokeLinecap="round" />
                <path d={`M${sx + 30} 238 L${sx + 40} 264 M${sx + U - 30} 238 L${sx + U - 40} 264`} stroke="#3A3D47" strokeWidth="2.5" strokeLinecap="round" />
                <path d={`M${sx + 4} 250 L${sx + U - 4} 250 L${sx + U + 4} 268 L${sx - 4} 268 Z`} fill={u('seat')} />
                <path d={`M${sx + 4} 250 L${sx + U - 4} 250 L${sx + U + 4} 268 L${sx - 4} 268 Z`} fill={u('tex')} />
                <rect x={sx - 4} y={266} width={U + 8} height={20} rx="9" fill={u('front')} />
                <rect x={sx - 4} y={266} width={U + 8} height={20} rx="9" fill={u('sheen')} />
                <path d={`M${sx + 6} 267.5 H${sx + U - 6}`} stroke={c.hi} strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                {/* closed footrest panel */}
                <rect x={sx + 6} y={236} width={U - 12} height={24} rx="8" fill={u('frame')} />
                <rect x={sx + 6} y={236} width={U - 12} height={24} rx="8" fill={u('tex')} />
                <path d={`M${sx + 14} 248 H${sx + U - 14}`} stroke={c.seam} strokeOpacity=".3" strokeWidth="1" strokeDasharray="3 3" />
              </g>
            )}
          </g>
        );
      })}

      {/* plinth */}
      <rect x={x0 + 6} y={baseBot - 8} width={total - 12} height={10} rx="5" fill={c.deep} />

      {/* padded arms / consoles */}
      {Array.from({ length: n + 1 }, (_, i) => {
        const ax = armX(i);
        const outer = i === 0 || i === n;
        return (
          <g key={`arm${i}`}>
            <rect x={ax} y={132} width={A} height={baseBot - 132} rx="16" fill={u('arm')} />
            <rect x={ax} y={132} width={A} height={baseBot - 132} rx="16" fill={u('tex')} />
            <ellipse cx={ax + A / 2} cy={146} rx={A / 2 - 2} ry="12" fill={c.top} />
            <ellipse cx={ax + A / 2 - 3} cy={141} rx={A / 4} ry="3.5" fill="#fff" fillOpacity=".32" />
            <path d={`M${ax + A / 2} 164 V${baseBot - 14}`} stroke={c.seam} strokeOpacity=".25" strokeWidth="1" strokeDasharray="3 3" />
            <rect x={ax + 1.5} y={133.5} width={A - 3} height={baseBot - 135} rx="15" fill="none" stroke={c.seam} strokeOpacity=".3" strokeWidth="1.2" />
            <rect x={ax} y={132} width={A} height={baseBot - 132} rx="16" fill={u('sheen')} />
            {/* recline button on the outer arms */}
            {outer && <rect x={ax + A / 2 - 4} y={206} width="8" height="16" rx="4" fill={c.deep} fillOpacity=".8" />}
          </g>
        );
      })}
    </SvgFrame>
  );
}

export const ReclinerSvg = memo(ReclinerSvgInner);
export default ReclinerSvg;
