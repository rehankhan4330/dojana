import { memo } from 'react';
import { clampConfig, DEFAULT_FABRIC } from '../config.js';
import { Leg, Pillow, Puff, SvgFrame, useJelly, useSvgBase } from './parts.jsx';

/**
 * Chairs. arms="round" → accent tub chair (arched channel-tufted back, flared arms,
 * lumbar pillow). arms="track" → upholstered dining chair (tall buttoned back, no arms).
 */
function ChairSvgInner({ arms: armsIn, legs: legsIn, legStyle: legStyleIn, fabric = DEFAULT_FABRIC, pillow = '#EDE6D8', jellyKey, className = '', title, drop = false }) {
  const { arms, legs, legStyle } = clampConfig({ arms: armsIn, legs: legsIn, legStyle: legStyleIn });
  const k = useSvgBase({ fabric, pillow, legs });
  const { c, u, isLeather } = k;
  const jelly = useJelly([jellyKey, arms, legs, legStyle, k.base, k.material]);
  const cx = 200;

  if (arms === 'track') {
    // Dining chair
    const backPath = `M${cx - 68} 206 V86 Q${cx - 68} 44 ${cx - 28} 44 H${cx + 28} Q${cx + 68} 44 ${cx + 68} 86 V206 Z`;
    const buttons = [];
    for (const r of [0, 1, 2, 3]) for (const dx of r % 2 ? [-17, 17] : [-34, 0, 34]) buttons.push({ x: cx + dx, y: 84 + r * 30 });
    return (
      <SvgFrame k={k} vbW={400} vbH={310} title={title} className={className} jelly={jelly} drop={drop} shadow={{ cx, cy: 294, rx: 120, ry: 14 }}>
        {/* back legs */}
        <Leg k={k} cx={cx - 60} top={240} h={48} legStyle="taper" splay={-2} />
        <Leg k={k} cx={cx + 60} top={240} h={48} legStyle="taper" splay={2} />
        {/* back */}
        <path d={backPath} fill={u('back')} />
        <path d={backPath} fill={u('tex')} />
        <path d={backPath} fill={u('sheen')} />
        <path d={backPath} fill="none" stroke={c.seam} strokeOpacity=".4" strokeWidth="1.6" />
        <path d={`M${cx - 40} 50 H${cx + 40}`} stroke={c.hi} strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
        {buttons.map((b, i) => (
          <g key={i}>
            <path d={`M${b.x - 10} ${b.y - 8} Q${b.x} ${b.y} ${b.x + 10} ${b.y - 8}`} fill="none" stroke={c.deep} strokeOpacity=".3" strokeWidth="1" />
            <circle cx={b.x} cy={b.y} r="3.4" fill={u('button')} />
          </g>
        ))}
        {isLeather && <path d={`M${cx - 62} 196 H${cx + 62}`} stroke={c.seam} strokeOpacity=".3" strokeDasharray="3 3" />}
        {/* seat */}
        <path d={`M${cx - 74} 200 Q${cx} 194 ${cx + 74} 200 L${cx + 84} 222 L${cx - 84} 222 Z`} fill={u('seat')} />
        <path d={`M${cx - 74} 200 Q${cx} 194 ${cx + 74} 200 L${cx + 84} 222 L${cx - 84} 222 Z`} fill={u('tex')} />
        <rect x={cx - 86} y={220} width={172} height={26} rx="12" fill={u('front')} />
        <rect x={cx - 86} y={220} width={172} height={26} rx="12" fill={u('tex')} />
        <rect x={cx - 86} y={220} width={172} height={26} rx="12" fill={u('sheen')} />
        <path d={`M${cx - 78} 221.5 H${cx + 78}`} stroke={c.hi} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
        <path d={`M${cx - 74} 238 H${cx + 74}`} stroke={c.seam} strokeOpacity=".3" strokeDasharray="3 3" />
        {/* front legs */}
        <Leg k={k} cx={cx - 74} top={244} h={50} legStyle={legStyle} splay={-4} />
        <Leg k={k} cx={cx + 74} top={244} h={50} legStyle={legStyle} splay={4} />
      </SvgFrame>
    );
  }

  // Accent tub chair
  const shell = `M${cx - 116} 214 L${cx - 116} 132 Q${cx - 114} 54 ${cx} 50 Q${cx + 114} 54 ${cx + 116} 132 L${cx + 116} 214 Z`;
  const inner = `M${cx - 92} 204 L${cx - 92} 136 Q${cx - 90} 80 ${cx} 76 Q${cx + 90} 80 ${cx + 92} 136 L${cx + 92} 204 Z`;
  const topAt = (x) => 136 - 58 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 94) ** 2));
  const channels = [-60, -30, 0, 30, 60];
  return (
    <SvgFrame k={k} vbW={400} vbH={310} title={title} className={className} jelly={jelly} drop={drop} shadow={{ cx, cy: 292, rx: 150, ry: 16 }}>
      {/* back legs */}
      <Leg k={k} cx={cx - 74} top={250} h={30} legStyle={legStyle} splay={-2} />
      <Leg k={k} cx={cx + 74} top={250} h={30} legStyle={legStyle} splay={2} />
      {/* outer shell */}
      <path d={shell} fill={u('frame')} />
      <path d={shell} fill={u('tex')} />
      <path d={`M${cx - 104} 120 Q${cx - 100} 62 ${cx} 58 Q${cx + 100} 62 ${cx + 104} 120`} fill="none" stroke={c.hi} strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" />
      {/* inner back with channel tufting */}
      <path d={inner} fill={u('back')} />
      <path d={inner} fill={u('tex')} />
      <path d={inner} fill={u('sheen')} />
      {channels.map((dx) => (
        <path key={dx} d={`M${cx + dx} ${topAt(cx + dx) + 6} Q${cx + dx * 1.04} 160 ${cx + dx} 200`} fill="none" stroke={c.deep} strokeOpacity=".42" strokeWidth="2" />
      ))}
      {channels.map((dx) => (
        <path key={`h${dx}`} d={`M${cx + dx + 2} ${topAt(cx + dx) + 8} Q${cx + dx * 1.04 + 2} 160 ${cx + dx + 2} 198`} fill="none" stroke={c.hi} strokeOpacity=".22" strokeWidth="1.2" />
      ))}
      {/* lumbar pillow */}
      <Pillow k={k} x={cx - 44} y={150} w={88} h={48} rot={-4} />
      {/* seat */}
      <path d={`M${cx - 88} 198 Q${cx} 190 ${cx + 88} 198 L${cx + 94} 218 L${cx - 94} 218 Z`} fill={u('seat')} />
      <path d={`M${cx - 88} 198 Q${cx} 190 ${cx + 88} 198 L${cx + 94} 218 L${cx - 94} 218 Z`} fill={u('tex')} />
      <rect x={cx - 94} y={216} width={188} height={30} rx="15" fill={u('front')} />
      <rect x={cx - 94} y={216} width={188} height={30} rx="15" fill={u('tex')} />
      <rect x={cx - 94} y={216} width={188} height={30} rx="15" fill={u('sheen')} />
      <path d={`M${cx - 84} 217.5 H${cx + 84}`} stroke={c.hi} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
      <path d={`M${cx - 80} 238 H${cx + 80}`} stroke={c.seam} strokeOpacity=".3" strokeDasharray="3 3" />
      {/* apron */}
      <rect x={cx - 112} y={242} width={224} height={14} rx="7" fill={u('frame')} />
      {/* flared arms */}
      {[-1, 1].map((s) => {
        const ax = s < 0 ? cx - 126 : cx + 126 - 44;
        return (
          <g key={s}>
            <Puff k={k} x={ax} y={136} w={44} h={120} rx={22} fill="arm" puff={false} />
            <ellipse cx={ax + 22} cy={150} rx="20" ry="13" fill={c.top} />
            <ellipse cx={ax + 22} cy={150} rx="13" ry="7" fill="none" stroke={c.seam} strokeOpacity=".3" strokeWidth="1.2" />
            <ellipse cx={ax + 18} cy={145} rx="10" ry="3.5" fill="#fff" fillOpacity=".3" />
          </g>
        );
      })}
      {/* front legs */}
      <Leg k={k} cx={cx - 100} top={254} h={34} legStyle={legStyle} splay={-4} />
      <Leg k={k} cx={cx + 100} top={254} h={34} legStyle={legStyle} splay={4} />
    </SvgFrame>
  );
}

export const ChairSvg = memo(ChairSvgInner);
export default ChairSvg;
