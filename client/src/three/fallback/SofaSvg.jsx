import { memo } from 'react';
import { clampConfig, DEFAULT_FABRIC } from '../config.js';
import { jitter, Leg, Pillow, Puff, SvgFrame, useJelly, useSvgBase } from './parts.jsx';

/**
 * Rich layered SVG sofa (front three-quarter elevation): straight, L-shape and U-shape.
 * Same props as the 3D model.
 * Used as: instant placeholder before the 3D chunk, the "none" quality tier,
 * product cards without photos, category tiles, and the showroom grid.
 *
 * Props: seats, shape, arms, legs, legStyle, fabric {hex, material}, pillow, headrest,
 *        jellyKey (any value; a change replays the jelly re-form), className, title, drop
 *
 * L/U-shapes: each chaise is drawn as a module that projects towards the viewer
 * (deeper seat top, lower front face, longer arm), with a cast shadow on the main run.
 */
const SEAT = 92;
const CHAISE = 104;
const ARM = { round: 40, track: 26 };
const D = 48; // how far a chaise projects forward (screen px)

function SofaSvgInner({
  seats: seatsIn,
  shape: shapeIn,
  arms: armsIn,
  legs: legsIn,
  legStyle: legStyleIn,
  fabric = DEFAULT_FABRIC,
  pillow = '#EDE6D8',
  headrest = false,
  jellyKey,
  className = '',
  title,
  drop = false,
}) {
  const { seats, shape, arms, legs, legStyle } = clampConfig({ seats: seatsIn, shape: shapeIn, arms: armsIn, legs: legsIn, legStyle: legStyleIn });
  const k = useSvgBase({ fabric, pillow, legs });
  const { c, u, isLeather } = k;
  const jelly = useJelly([jellyKey, seats, shape, arms, legs, k.base, k.material]);

  const armW = ARM[arms];
  const chaiseLeft = shape === 'ushape';
  const chaiseRight = shape === 'lshape' || shape === 'ushape';
  const hasChaise = chaiseLeft || chaiseRight;
  const innerW = seats * SEAT + (chaiseLeft ? CHAISE : 0) + (chaiseRight ? CHAISE : 0);
  const totalW = innerW + armW * 2;
  const pad = 34;
  const vbW = Math.max(520, totalW + pad * 2);
  const vbH = 310 + (hasChaise ? D : 0);
  const x0 = (vbW - totalW) / 2;
  const innerX = x0 + armW;

  const backTop = headrest ? 60 : 82;
  const seatTop = 180;
  const seatFrontTop = 204;
  const seatFrontBot = 240;
  const baseBot = 258;
  const legH = legStyle === 'block' ? 18 : 26;

  // Segments (left to right)
  const segs = [];
  let x = innerX;
  if (chaiseLeft) {
    segs.push({ x, w: CHAISE, chaise: 'L' });
    x += CHAISE;
  }
  for (let i = 0; i < seats; i++) {
    segs.push({ x, w: SEAT, chaise: null });
    x += SEAT;
  }
  if (chaiseRight) segs.push({ x, w: CHAISE, chaise: 'R' });
  const mains = segs.filter((s) => !s.chaise);
  const chaises = segs.filter((s) => s.chaise);
  const mainL = mains[0].x;
  const mainR = mains[mains.length - 1].x + SEAT;

  // Legs
  const mainLegs = [];
  if (!chaiseLeft) mainLegs.push(x0 + 10);
  if (!chaiseRight) mainLegs.push(x0 + totalW - 10);
  if (mainR - mainL > 300 || hasChaise) mainLegs.push((mainL + mainR) / 2);
  const chaiseLegs = [];
  if (chaiseLeft) chaiseLegs.push(x0 + 10, innerX + CHAISE - 8);
  if (chaiseRight) chaiseLegs.push(innerX + innerW - CHAISE + 8, x0 + totalW - 10);
  const splayOf = (cx) => (cx < vbW / 2 - 1 ? -2.5 : cx > vbW / 2 + 1 ? 2.5 : 0);

  // Scatter pillows
  const pillows = [];
  const firstSeat = mains[0];
  const lastSeat = mains[mains.length - 1];
  if (chaiseLeft) pillows.push({ x: innerX + 16, rot: -7 });
  pillows.push({ x: firstSeat.x + 14, rot: -9 });
  if (segs.length > 1) pillows.push({ x: (chaiseRight ? innerX + innerW - CHAISE : lastSeat.x) + (chaiseRight ? 22 : lastSeat.w - 80), rot: 8 });
  if (seats >= 3) pillows.push({ x: mains[Math.floor(mains.length / 2)].x + 22, rot: -3, small: true });

  const groundY = baseBot + legH + (hasChaise ? D * 0.7 : 0) + 4;

  return (
    <SvgFrame
      k={k}
      vbW={vbW}
      vbH={vbH}
      title={title}
      className={className}
      jelly={jelly}
      drop={drop}
      shadow={{ cx: vbW / 2, cy: groundY, rx: totalW / 2 + 26, ry: hasChaise ? 26 : 18 }}
    >
      {/* Legs (behind the base) */}
      {mainLegs.map((lx) => (
        <Leg key={`l${lx}`} k={k} cx={lx} top={baseBot - 2} h={legH} legStyle={legStyle} splay={splayOf(lx)} />
      ))}
      {chaiseLegs.map((lx) => (
        <Leg key={`c${lx}`} k={k} cx={lx} top={baseBot + D - 2} h={legH} legStyle={legStyle} splay={splayOf(lx)} />
      ))}

      {/* Back frame */}
      <rect x={innerX - 6} y={backTop - 14} width={innerW + 12} height={seatTop - backTop + 40} rx="30" fill={u('frame')} />
      <rect x={innerX - 6} y={backTop - 14} width={innerW + 12} height={seatTop - backTop + 40} rx="30" fill={u('tex')} />
      <path d={`M${innerX + 18} ${backTop - 8} H${innerX + innerW - 18}`} stroke={c.hi} strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />

      {/* Back cushions (corner seats included) */}
      {segs.map((s, i) => {
        const jy = jitter(i, 2) * 2.5;
        const bx = s.x + 4;
        const bw = s.w - 8;
        const by = backTop + 2 + jy;
        const bh = seatTop - backTop + 6 - jy;
        return (
          <g key={`b${i}`}>
            <Puff k={k} x={bx} y={by} w={bw} h={bh} rx={24} />
            {isLeather && <path d={`M${bx + bw / 2} ${by + 20} V${by + bh - 14}`} stroke={c.seam} strokeOpacity=".28" strokeWidth="1.2" strokeDasharray="3 3" />}
          </g>
        );
      })}

      {/* Scatter pillows */}
      {pillows.map((p, i) => {
        const w = p.small ? 56 : 66;
        const h = p.small ? 48 : 58;
        return <Pillow key={`p${i}`} k={k} x={p.x} y={seatTop - h + 8} w={w} h={h} rot={p.rot} />;
      })}

      {/* Main-run seat cushions */}
      {mains.map((s, i) => {
        const jy = jitter(i, 3) * 1.6;
        const sx = s.x + 2;
        const sw = s.w - 4;
        const topY = seatTop + jy;
        const top = `M${sx + 10} ${topY} Q${sx + sw / 2} ${topY - 6} ${sx + sw - 10} ${topY} L${sx + sw - 2} ${seatFrontTop + 2} L${sx + 2} ${seatFrontTop + 2} Z`;
        return (
          <g key={`s${i}`}>
            <path d={top} fill={u('seat')} />
            <path d={top} fill={u('tex')} />
            <rect x={sx} y={seatFrontTop} width={sw} height={seatFrontBot - seatFrontTop} rx="14" fill={u('front')} />
            <rect x={sx} y={seatFrontTop} width={sw} height={seatFrontBot - seatFrontTop} rx="14" fill={u('tex')} />
            <rect x={sx} y={seatFrontTop} width={sw} height={seatFrontBot - seatFrontTop} rx="14" fill={u('sheen')} />
            <path d={`M${sx + 8} ${seatFrontTop + 1.5} H${sx + sw - 8}`} stroke={c.hi} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
            <path d={`M${sx + 8} ${seatFrontTop + 3.5} H${sx + sw - 8}`} stroke={c.seam} strokeOpacity=".35" strokeWidth="1" strokeLinecap="round" />
            <path d={`M${sx + 12} ${seatFrontBot - 9} H${sx + sw - 12}`} stroke={c.seam} strokeOpacity=".3" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        );
      })}
      {mains.slice(1).map((s, i) => (
        <path key={`gap${i}`} d={`M${s.x} ${seatTop + 2} L${s.x} ${seatFrontBot - 3}`} stroke={c.deep} strokeOpacity=".55" strokeWidth="2.2" />
      ))}

      {/* Main base rail */}
      <rect x={mainL - 4} y={seatFrontBot - 4} width={mainR - mainL + 8} height={baseBot - seatFrontBot + 4} rx="8" fill={u('frame')} />
      <path d={`M${mainL + 6} ${seatFrontBot + 2} H${mainR - 6}`} stroke={c.hi} strokeOpacity=".18" strokeWidth="1.5" strokeLinecap="round" />

      {/* Chaise modules (project towards the viewer) */}
      {chaises.map((s) => {
        const right = s.chaise === 'R';
        const sx = s.x;
        const sw = s.w;
        const fTop = seatFrontTop + D;
        const fBot = seatFrontBot + D;
        const inner = right ? sx : sx + sw;
        const top = `M${sx + 8} ${seatTop} Q${sx + sw / 2} ${seatTop - 6} ${sx + sw - 8} ${seatTop} L${sx + sw + 1} ${fTop + 2} L${sx - 1} ${fTop + 2} Z`;
        return (
          <g key={`ch${s.chaise}`}>
            {/* cast shadow on the main run */}
            {right ? (
              <rect x={inner - 18} y={seatTop + 4} width="18" height={baseBot - seatTop - 4} fill={u('castL')} />
            ) : (
              <rect x={inner} y={seatTop + 4} width="18" height={baseBot - seatTop - 4} fill={u('castR')} />
            )}
            {/* base under the chaise */}
            <rect x={sx - 3} y={fBot - 6} width={sw + 6} height={baseBot + D - fBot + 6} rx="8" fill={u('frame')} />
            {/* inner side face (gives depth) */}
            <path
              d={right ? `M${sx + 1} ${seatTop + 4} L${sx - 5} ${seatTop + 10} L${sx - 5} ${baseBot + D - 4} L${sx + 1} ${baseBot + D}` : `M${sx + sw - 1} ${seatTop + 4} L${sx + sw + 5} ${seatTop + 10} L${sx + sw + 5} ${baseBot + D - 4} L${sx + sw - 1} ${baseBot + D}`}
              fill={c.deep}
              fillOpacity=".7"
            />
            {/* long seat top */}
            <path d={top} fill={u('seat')} />
            <path d={top} fill={u('tex')} />
            <path d={top} fill={u('sheen')} />
            <ellipse cx={sx + sw / 2} cy={seatTop + 14} rx={sw / 2 - 16} ry="6" fill="#fff" fillOpacity={isLeather ? 0.22 : 0.14} />
            {/* cushion split + stitch across the length */}
            <path d={`M${sx + 4} ${seatTop + (fTop - seatTop) * 0.52} H${sx + sw - 4}`} stroke={c.deep} strokeOpacity=".35" strokeWidth="1.8" />
            <path d={`M${sx + 10} ${seatTop + (fTop - seatTop) * 0.52 + 4} H${sx + sw - 10}`} stroke={c.seam} strokeOpacity=".25" strokeWidth="1" strokeDasharray="3 3" />
            {/* front face */}
            <rect x={sx - 1} y={fTop} width={sw + 2} height={fBot - fTop} rx="14" fill={u('front')} />
            <rect x={sx - 1} y={fTop} width={sw + 2} height={fBot - fTop} rx="14" fill={u('tex')} />
            <rect x={sx - 1} y={fTop} width={sw + 2} height={fBot - fTop} rx="14" fill={u('sheen')} />
            <path d={`M${sx + 8} ${fTop + 1.5} H${sx + sw - 8}`} stroke={c.hi} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
            <path d={`M${sx + 12} ${fBot - 9} H${sx + sw - 12}`} stroke={c.seam} strokeOpacity=".3" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        );
      })}

      {/* Arms */}
      {[
        { ax: x0, side: 'L', d: chaiseLeft ? D : 0 },
        { ax: x0 + totalW - armW, side: 'R', d: chaiseRight ? D : 0 },
      ].map(({ ax, side, d }) => {
        const round = arms === 'round';
        const ay = round ? 128 : 140;
        const ah = baseBot - ay + d;
        const rx = round ? 20 : 9;
        const fy = ay + d; // where the arm's front face starts
        return (
          <g key={`a${side}`}>
            <rect x={ax} y={ay} width={armW} height={ah} rx={rx} fill={u('arm')} />
            <rect x={ax} y={ay} width={armW} height={ah} rx={rx} fill={u('tex')} />
            {d > 0 && (
              <>
                {/* arm top running forward along the chaise */}
                <rect x={ax + 2} y={ay + 2} width={armW - 4} height={d + 8} rx={rx - 2} fill={u('armtop')} fillOpacity=".75" />
                <path d={`M${ax + 6} ${ay + d * 0.5} H${ax + armW - 6}`} stroke={c.seam} strokeOpacity=".2" strokeWidth="1" strokeDasharray="3 3" />
              </>
            )}
            {round ? (
              <>
                <ellipse cx={ax + armW / 2} cy={fy + 16} rx={armW / 2 - 3} ry="13" fill={c.top} />
                <ellipse cx={ax + armW / 2} cy={fy + 16} rx={armW / 2 - 9} ry="7" fill="none" stroke={c.seam} strokeOpacity=".3" strokeWidth="1.2" />
                <ellipse cx={ax + armW / 2 - 4} cy={fy + 11} rx={armW / 4} ry="3.5" fill="#fff" fillOpacity=".3" />
              </>
            ) : (
              <path d={`M${ax + 4} ${fy + 3} H${ax + armW - 4}`} stroke={c.hi} strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
            )}
            <rect x={ax + 1.5} y={ay + 1.5} width={armW - 3} height={ah - 3} rx={rx - 1} fill="none" stroke={c.seam} strokeOpacity=".3" strokeWidth="1.2" />
            <rect x={ax} y={ay} width={armW} height={ah} rx={rx} fill={u('sheen')} />
          </g>
        );
      })}
    </SvgFrame>
  );
}

export const SofaSvg = memo(SofaSvgInner);
export default SofaSvg;
