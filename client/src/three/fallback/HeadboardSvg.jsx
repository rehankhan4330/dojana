import { memo } from 'react';
import { clampConfig, DEFAULT_FABRIC } from '../config.js';
import { Pillow, SvgFrame, useJelly, useSvgBase } from './parts.jsx';
import { TuftedPanel } from './BedSvg.jsx';

/**
 * Wall-mounted upholstered headboard panel (diamond button tufting by default,
 * arms="round" → vertical channels), floating off the wall with a soft shadow,
 * a slim trim ledge in the leg finish and a hint of the mattress in front.
 */
function HeadboardSvgInner({ arms: armsIn, legs: legsIn, fabric = DEFAULT_FABRIC, pillow = '#EDE6D8', jellyKey, className = '', title, drop = false }) {
  const { arms, legs } = clampConfig({ arms: armsIn, legs: legsIn });
  const k = useSvgBase({ fabric, pillow, legs });
  const { u, g, legC } = k;
  const jelly = useJelly([jellyKey, arms, legs, k.base, k.material, pillow]);
  const style = arms === 'round' ? 'channel' : 'diamond';

  return (
    <SvgFrame
      k={k}
      vbW={560}
      vbH={310}
      title={title}
      className={className}
      jelly={jelly}
      drop={drop}
      shadow={{ cx: 280, cy: 290, rx: 240, ry: 14 }}
      defs={
        <filter id={g('soft')} x="-10%" y="-10%" width="120%" height="130%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      }
    >
      {/* wall shadow (the panel floats a few cm off the wall) */}
      <rect x={72} y={42} width={416} height={188} rx="24" fill="#0A0F2C" fillOpacity=".22" filter={`url(#${g('soft')})`} transform="translate(0 10)" />
      {/* side wings */}
      <TuftedPanel k={k} x={40} y={66} w={44} h={150} rx={14} style="channel" idPrefix="wl" />
      <TuftedPanel k={k} x={476} y={66} w={44} h={150} rx={14} style="channel" idPrefix="wr" />
      {/* main panel */}
      <rect x={84} y={34} width={392} height={190} rx="22" fill={u('frame')} />
      <TuftedPanel k={k} x={92} y={42} w={376} h={174} rx={18} style={style} idPrefix="main" />
      {/* trim ledge in the leg finish */}
      <rect x={84} y={222} width={392} height={8} rx="3" fill={legs === 'brass' ? u('brass') : legC} />
      <rect x={84} y={222} width={392} height={2} fill="#fff" fillOpacity=".25" />

      {/* hint of the mattress in front */}
      <path d="M118 226 H442 L462 262 H98 Z" fill={u('linen')} />
      <rect x={98} y={260} width={364} height={22} rx="8" fill={u('linen')} />
      <path d="M106 271 H454" stroke="#B9AE98" strokeOpacity=".5" strokeWidth="1" strokeDasharray="3 3" />
      <Pillow k={k} x={140} y={196} w={118} h={50} rot={-3} fill={u('linen')} crease="#B9AE98" />
      <Pillow k={k} x={302} y={196} w={118} h={50} rot={3} fill={u('linen')} crease="#B9AE98" />
      <Pillow k={k} x={240} y={208} w={80} h={44} rot={-2} />
    </SvgFrame>
  );
}

export const HeadboardSvg = memo(HeadboardSvgInner);
export default HeadboardSvg;
