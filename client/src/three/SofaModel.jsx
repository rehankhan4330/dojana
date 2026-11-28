import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { applyFabricType, createFabricMaterial, getSharedMaterials, FABRIC_PROPS } from './materials.js';
import { shade } from './color.js';
import { clampConfig, DEFAULT_FABRIC } from './config.js';

/**
 * Procedural, parametric sofa (metres). Same props as the SVG renderer.
 * Width follows config.js: seats * 0.68 + chaise 0.70 per chaise (+ arms).
 */
export const DIM = {
  seatW: 0.68,
  chaiseW: 0.7,
  chaiseExtra: 0.72,
  depth: 0.92,
  baseH: 0.16,
  arm: { round: 0.2, track: 0.13 },
};

const jitter = (i, salt) => {
  const x = Math.sin((i + 1) * 12.9898 * salt) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2;
};

export function sofaLayout(cfg) {
  const { seats, shape, arms, legs, legStyle } = clampConfig(cfg);
  const chaiseLeft = shape === 'ushape';
  const chaiseRight = shape === 'lshape' || shape === 'ushape';
  const armW = DIM.arm[arms];
  const innerW = seats * DIM.seatW + (chaiseLeft ? DIM.chaiseW : 0) + (chaiseRight ? DIM.chaiseW : 0);
  const totalW = innerW + armW * 2;
  const legH = legStyle === 'block' || legs === 'black' ? 0.1 : 0.13;
  const segs = [];
  let x = -innerW / 2;
  const push = (w, chaise) => {
    segs.push({ x: x + w / 2, w, chaise });
    x += w;
  };
  if (chaiseLeft) push(DIM.chaiseW, true);
  for (let i = 0; i < seats; i++) push(DIM.seatW, false);
  if (chaiseRight) push(DIM.chaiseW, true);
  return { seats, shape, arms, legs, legStyle, chaiseLeft, chaiseRight, armW, innerW, totalW, legH, segs };
}

function Leg({ position, kind, style, h, splay = 0 }) {
  const m = getSharedMaterials();
  if (kind === 'brass') {
    return (
      <group position={position}>
        <mesh position={[0, h / 2 + 0.012, 0]} material={m.brass} castShadow>
          <cylinderGeometry args={[0.017, 0.014, h - 0.024, 16]} />
        </mesh>
        <mesh position={[0, 0.012, 0]} material={m.brassDark}>
          <cylinderGeometry args={[0.02, 0.02, 0.024, 16]} />
        </mesh>
      </group>
    );
  }
  if (style === 'block' || kind === 'black') {
    return (
      <mesh position={[position[0], h / 2, position[2]]} material={kind === 'wood' ? m.wood : m.black} castShadow>
        <boxGeometry args={[0.06, h, 0.06]} />
      </mesh>
    );
  }
  return (
    <mesh position={[position[0], h / 2, position[2]]} rotation={[0, 0, splay]} material={m.wood} castShadow>
      <cylinderGeometry args={[0.024, 0.012, h, 14]} />
    </mesh>
  );
}

export function SofaModel({ config, fabric = DEFAULT_FABRIC, pillow = '#EDE6D8', headrest = false, quality, reduced, onSettled }) {
  const L = useMemo(() => sofaLayout(config), [config]);
  const invalidate = useThree((s) => s.invalidate);
  const group = useRef();
  const kind = FABRIC_PROPS[fabric?.material] ? fabric.material : 'velvet';

  // One fabric material + seam + pillow material per sofa instance (disposed on unmount).
  const mats = useMemo(() => {
    const body = createFabricMaterial(kind, quality);
    const seam = new THREE.MeshStandardMaterial({ color: shade(fabric?.hex || '#999999', -0.4), roughness: 0.8 });
    const pil = createFabricMaterial('velvet', quality);
    pil.color.set(pillow);
    body.color.set(fabric?.hex || DEFAULT_FABRIC.hex);
    body.sheenColor.set(shade(fabric?.hex || DEFAULT_FABRIC.hex, FABRIC_PROPS[kind].sheenLift));
    return { body, seam, pil };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  // Fabric type swap (textures/roughness) — colour is cross-faded in useFrame.
  useEffect(() => {
    applyFabricType(mats.body, kind, quality);
    invalidate();
  }, [kind, mats, quality, invalidate]);

  const target = useRef({
    body: new THREE.Color(fabric?.hex || DEFAULT_FABRIC.hex),
    sheen: new THREE.Color(),
    seam: new THREE.Color(),
    pil: new THREE.Color(pillow),
  });
  useEffect(() => {
    const t = target.current;
    t.body.set(fabric?.hex || DEFAULT_FABRIC.hex);
    t.sheen.set(shade(fabric?.hex || DEFAULT_FABRIC.hex, FABRIC_PROPS[kind].sheenLift));
    t.seam.set(shade(fabric?.hex || DEFAULT_FABRIC.hex, -0.4));
    t.pil.set(pillow);
    anim.current.colour = true;
    invalidate();
  }, [fabric?.hex, kind, pillow, invalidate]);

  // Spring state: jelly on config change, drop on first reveal.
  const anim = useRef({ sx: 1, sy: 1, vx: 0, vy: 0, y: reduced ? 0 : 1.3, vyPos: 0, dropping: !reduced, colour: false, active: true });
  const configKey = `${L.seats}-${L.shape}-${L.arms}-${L.legs}-${L.legStyle}-${kind}-${fabric?.hex}`;
  const firstKey = useRef(configKey);
  useEffect(() => {
    if (configKey === firstKey.current) return;
    firstKey.current = '';
    if (reduced) {
      invalidate();
      return;
    }
    const a = anim.current;
    a.sx = 0.86;
    a.sy = 1.12;
    a.vx = 0;
    a.vy = 0;
    a.active = true;
    invalidate();
  }, [configKey, reduced, invalidate]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30);
    const a = anim.current;
    const g = group.current;
    if (!g) return;
    let busy = false;

    if (a.dropping) {
      a.vyPos -= 14 * dt;
      a.y += a.vyPos * dt;
      if (a.y <= 0) {
        a.y = 0;
        a.dropping = false;
        a.sx = 1.14;
        a.sy = 0.84;
        a.vx = 0;
        a.vy = 0;
        a.active = true;
      }
      busy = true;
    }
    if (a.active) {
      // Under-damped spring (zeta ~0.25) → 0.86/1.12 → ~1.06/0.94 → ~0.98/1.02 → 1
      const k = 170;
      const c = 6.5;
      a.vx += (-k * (a.sx - 1) - c * a.vx) * dt;
      a.vy += (-k * (a.sy - 1) - c * a.vy) * dt;
      a.sx += a.vx * dt;
      a.sy += a.vy * dt;
      if (Math.abs(a.sx - 1) < 0.0008 && Math.abs(a.sy - 1) < 0.0008 && Math.abs(a.vx) < 0.003 && Math.abs(a.vy) < 0.003) {
        a.sx = 1;
        a.sy = 1;
        a.active = false;
      } else busy = true;
    }
    if (a.colour) {
      const t = target.current;
      const f = 1 - Math.exp(-dt * 11); // ~350 ms
      mats.body.color.lerp(t.body, f);
      mats.body.sheenColor.lerp(t.sheen, f);
      mats.seam.color.lerp(t.seam, f);
      mats.pil.color.lerp(t.pil, f);
      const d = Math.abs(mats.body.color.r - t.body.r) + Math.abs(mats.body.color.g - t.body.g) + Math.abs(mats.body.color.b - t.body.b);
      if (d < 0.002) {
        mats.body.color.copy(t.body);
        mats.pil.color.copy(t.pil);
        a.colour = false;
      } else busy = true;
    }
    g.position.y = a.y;
    g.scale.set(a.sx, a.sy, 1 + (1 - a.sx) * 0.4);
    if (busy) invalidate();
    else onSettled?.();
  });

  // Texture repeat per fabric type (shared textures)
  useEffect(() => {
    const rep = mats.body.userData.repeat || 4;
    mats.body.map?.repeat.set(rep, rep);
    mats.body.bumpMap?.repeat.set(rep, rep);
    invalidate();
  }, [kind, mats, invalidate]);

  const { segs, armW, innerW, totalW, legH, chaiseLeft, chaiseRight } = L;
  const D = DIM.depth;
  const baseY = legH + DIM.baseH / 2;
  const seatH = 0.17;
  const seatTop = legH + DIM.baseH + seatH;
  const backH = headrest ? 0.52 : 0.4;
  const frameTop = seatTop + backH + 0.02;
  const frameDepth = 0.18;
  const seatZBack = -D / 2 + frameDepth;
  const armTop = L.arms === 'round' ? seatTop + 0.13 : seatTop + 0.17;

  const legs = [];
  const lx = totalW / 2 - 0.07;
  const lz = D / 2 - 0.07;
  legs.push([-lx, 0, -lz], [lx, 0, -lz]);
  legs.push([-lx, 0, chaiseLeft ? lz + DIM.chaiseExtra : lz], [lx, 0, chaiseRight ? lz + DIM.chaiseExtra : lz]);
  if (totalW > 2.1) legs.push([0, 0, -lz], [0, 0, lz]);
  if (chaiseRight) legs.push([innerW / 2 - DIM.chaiseW + 0.06, 0, lz + DIM.chaiseExtra]);
  if (chaiseLeft) legs.push([-innerW / 2 + DIM.chaiseW - 0.06, 0, lz + DIM.chaiseExtra]);

  const firstSeat = segs.find((s) => !s.chaise) || segs[0];
  const lastSeat = [...segs].reverse().find((s) => !s.chaise) || segs[segs.length - 1];
  const pillows = [{ x: firstSeat.x - firstSeat.w / 2 + 0.26, rz: 0.12, ry: 0.25 }];
  if (segs.length > 1) pillows.push({ x: lastSeat.x + lastSeat.w / 2 - 0.26, rz: -0.12, ry: -0.25 });
  if (L.seats >= 3) pillows.push({ x: segs[Math.floor(segs.length / 2)].x, rz: 0.05, ry: 0.05, small: true });

  return (
    <group ref={group}>
      {/* Legs */}
      {legs.map((p, i) => (
        <Leg key={i} position={p} kind={L.legs} style={L.legStyle} h={legH} splay={p[0] < 0 ? -0.08 : p[0] > 0 ? 0.08 : 0} />
      ))}

      {/* Base frame (slightly inset) */}
      {segs.map((s, i) => {
        const extra = s.chaise ? DIM.chaiseExtra : 0;
        return (
          <RoundedBox key={`base${i}`} args={[s.w + 0.002, DIM.baseH, D - 0.04 + extra]} radius={0.03} smoothness={3} position={[s.x, baseY, extra / 2]} material={mats.body} castShadow receiveShadow />
        );
      })}

      {/* Back frame */}
      <RoundedBox args={[innerW + 0.02, frameTop - legH, frameDepth]} radius={0.06} smoothness={4} position={[0, legH + (frameTop - legH) / 2, -D / 2 + frameDepth / 2]} material={mats.body} castShadow />

      {/* Seat cushions (crowned, one per seat) + piping */}
      {segs.map((s, i) => {
        const extra = s.chaise ? DIM.chaiseExtra : 0;
        const depth = D / 2 - seatZBack + extra - 0.01;
        const j = 1 + jitter(i, 3) * 0.012;
        const zc = seatZBack + depth / 2;
        return (
          <group key={`seat${i}`} position={[s.x, legH + DIM.baseH + seatH / 2, zc]} scale={[1, j, 1]}>
            <RoundedBox args={[s.w - 0.014, seatH, depth]} radius={0.065} smoothness={5} material={mats.body} castShadow receiveShadow />
            {/* crown */}
            <mesh position={[0, seatH / 2 - 0.02, 0]} scale={[(s.w - 0.1) / 2, 0.035, (depth - 0.1) / 2]} material={mats.body}>
              <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            {/* front piping */}
            <mesh position={[0, seatH / 2 - 0.018, depth / 2 - 0.016]} rotation={[0, 0, Math.PI / 2]} material={mats.seam}>
              <cylinderGeometry args={[0.008, 0.008, s.w - 0.11, 8]} />
            </mesh>
          </group>
        );
      })}

      {/* Back cushions (tilted) */}
      {segs.map((s, i) => {
        const j = jitter(i, 2) * 0.01;
        return (
          <group key={`back${i}`} position={[s.x, seatTop + backH / 2 - 0.03 + j, seatZBack + 0.1]} rotation={[-0.13, 0, 0]}>
            <RoundedBox args={[s.w - 0.02, backH, 0.2]} radius={0.085} smoothness={5} material={mats.body} castShadow />
            <mesh position={[0, backH / 2 - 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.seam}>
              <cylinderGeometry args={[0.007, 0.007, s.w - 0.14, 8]} />
            </mesh>
          </group>
        );
      })}

      {/* Arms */}
      {[-1, 1].map((side) => {
        const deep = (side === -1 && chaiseLeft) || (side === 1 && chaiseRight);
        const depth = D + (deep ? DIM.chaiseExtra : 0);
        const zc = (deep ? DIM.chaiseExtra : 0) / 2;
        const x = side * (innerW / 2 + armW / 2);
        const h = armTop - legH;
        if (L.arms === 'round') {
          return (
            <group key={side} position={[x, 0, zc]}>
              <RoundedBox args={[armW, h - armW * 0.4, depth]} radius={0.06} smoothness={4} position={[0, legH + (h - armW * 0.4) / 2, 0]} material={mats.body} castShadow />
              <mesh position={[side * 0.012, armTop - armW * 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.body} castShadow>
                <capsuleGeometry args={[armW * 0.54, depth - armW * 1.1, 6, 20]} />
              </mesh>
            </group>
          );
        }
        return <RoundedBox key={side} args={[armW, h, depth]} radius={0.028} smoothness={3} position={[x, legH + h / 2, zc]} material={mats.body} castShadow />;
      })}

      {/* Scatter pillows with a gentle sag */}
      {pillows.map((p, i) => (
        <RoundedBox
          key={`pil${i}`}
          args={p.small ? [0.36, 0.34, 0.12] : [0.44, 0.42, 0.13]}
          radius={0.06}
          smoothness={5}
          position={[p.x, seatTop + (p.small ? 0.16 : 0.2), seatZBack + 0.28]}
          rotation={[-0.32, p.ry, p.rz]}
          scale={[1, 0.96, 1]}
          material={mats.pil}
          castShadow
        />
      ))}
    </group>
  );
}

export default SofaModel;
