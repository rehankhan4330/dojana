import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SofaModel, sofaLayout, DIM } from './SofaModel.jsx';
import { QUALITY, reportContextLost } from './useQuality.js';
import { getSharedMaterials } from './materials.js';

/**
 * Lazy chunk (React.lazy). Only rendered by <SofaStage> while its box is in view.
 * frameloop="demand": a frame renders only when something changes (config, spring, drag, sway).
 */
const DEG = Math.PI / 180;

/** Keeps the whole sofa in frame: only the camera DISTANCE changes, never the visitor's angle. */
function CameraRig({ width, depth }) {
  const { camera, size, invalidate } = useThree();
  const goalDist = useRef(5);
  const tgt = useMemo(() => new THREE.Vector3(), []);
  const off = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const vFov = camera.fov * DEG;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const fitW = (width / 2 + 0.3) / Math.tan(hFov / 2);
    const fitH = (1.05 / 2 + 0.2) / Math.tan(vFov / 2);
    goalDist.current = Math.max(fitW, fitH, 2.4) + depth / 2;
    invalidate();
  }, [width, depth, size.width, size.height, camera, invalidate]);
  useFrame((_, dt) => {
    tgt.set(0, 0.42, depth > 1.2 ? 0.25 : 0);
    off.copy(camera.position).sub(tgt);
    const len = off.length();
    if (Math.abs(len - goalDist.current) > 0.002) {
      const next = THREE.MathUtils.lerp(len, goalDist.current, 1 - Math.exp(-dt * 6));
      camera.position.copy(tgt).add(off.setLength(next));
      camera.lookAt(tgt);
      invalidate();
    }
  });
  return null;
}

/** Slow ±12° sway while visible (high tier only); pauses after the visitor drags. */
function Sway({ enabled, target, interacted }) {
  const invalidate = useThree((s) => s.invalidate);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!enabled || !target.current || interacted.current || document.hidden) return;
    t.current += dt;
    target.current.rotation.y = Math.sin(t.current * 0.35) * 12 * DEG;
    invalidate();
  });
  useEffect(() => {
    if (enabled) invalidate();
  }, [enabled, invalidate]);
  return null;
}

function Rug({ radius }) {
  const m = getSharedMaterials();
  return (
    <group position={[0, -0.004, 0]}>
      <mesh material={m.rugEdge} receiveShadow>
        <cylinderGeometry args={[radius + 0.06, radius + 0.06, 0.008, 64]} />
      </mesh>
      <mesh position={[0, 0.003, 0]} material={m.rug} receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.008, 64]} />
      </mesh>
    </group>
  );
}

export default function SofaCanvas({ config, fabric, pillow, headrest, tier = 'high', interactive = true, reduced = false, onReady, onInteract }) {
  const q = QUALITY[tier] || QUALITY.low;
  const L = useMemo(() => sofaLayout(config), [config]);
  const depth = DIM.depth + (L.chaiseLeft || L.chaiseRight ? DIM.chaiseExtra : 0);
  const swayTarget = useRef();
  const interacted = useRef(false);
  const shadowKey = `${L.seats}-${L.shape}-${L.arms}-${L.legs}`;

  return (
    <Canvas
      className="sofa-canvas"
      frameloop="demand"
      dpr={q.dpr}
      gl={{ antialias: q.antialias, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
      camera={{ position: [0, 1.6, 5], fov: 30, near: 0.1, far: 40 }}
      onCreated={({ gl }) => {
        // Neutral keeps fabric hexes true to the swatch (ACES shifts butter towards olive).
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.1;
        gl.setClearColor(0x000000, 0);
        const canvas = gl.domElement;
        canvas.setAttribute('aria-hidden', 'true');
        canvas.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            reportContextLost();
          },
          { once: true }
        );
        // Wait one frame so the first image is drawn before the SVG fades out.
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <CameraRig width={L.totalW} depth={depth} />

      {/* Inline studio lighting: no HDRI download */}
      <Environment resolution={q.envRes} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[-3, 4, 3]} scale={[4, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#cfdcff" position={[4, 1.5, 1]} scale={[3, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.3} color="#ffe7c2" position={[0, 2.5, -4]} scale={[5, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={0.6} color="#ffffff" position={[0, 5, 0]} scale={3} target={[0, 0, 0]} />
      </Environment>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-2.5, 4, 3]} intensity={0.9} />

      <group ref={swayTarget}>
        <SofaModel config={config} fabric={fabric} pillow={pillow} headrest={headrest} quality={q} reduced={reduced} />
        <Rug radius={Math.max(1.2, L.totalW / 2 + 0.35)} />
      </group>

      {/* Baked once per shape change (frames=1) */}
      <ContactShadows key={shadowKey} position={[0, 0.006, depth > 1.2 ? 0.3 : 0]} frames={1} resolution={q.shadowRes} scale={Math.max(4, L.totalW + 1.6)} blur={2.4} opacity={0.55} far={1.4} color="#0A0F2C" />

      {interactive && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.12}
          rotateSpeed={0.6}
          minPolarAngle={60 * DEG}
          maxPolarAngle={88 * DEG}
          minAzimuthAngle={-35 * DEG}
          maxAzimuthAngle={35 * DEG}
          target={[0, 0.42, depth > 1.2 ? 0.25 : 0]}
          onStart={() => {
            interacted.current = true;
            onInteract?.();
          }}
        />
      )}
      <Sway enabled={q.sway && !reduced} target={swayTarget} interacted={interacted} />
    </Canvas>
  );
}
