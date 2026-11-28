import * as THREE from 'three';

/**
 * Runtime-generated, tileable fabric textures (no downloads). Generated once per
 * (material, size) and cached for the whole session; shared by every sofa instance.
 * Maps are near-white so the fabric hex tints them.
 */
const texCache = new Map();

function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function drawFabric(kind, size, forBump) {
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const r = rand(kind.length * 977 + size + (forBump ? 7 : 0));
  const base = forBump ? 128 : 236;
  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, size, size);
  const px = (x, y, v, a = 1, w = 1, h = 1) => {
    ctx.fillStyle = `rgba(${v},${v},${v},${a})`;
    // wrap for tileability
    for (const dx of [0, -size]) for (const dy of [0, -size]) ctx.fillRect(x + dx, y + dy, w, h);
  };

  if (kind === 'velvet') {
    // fine directional pile
    for (let i = 0; i < size * 30; i++) {
      const x = r() * size;
      const y = r() * size;
      const v = forBump ? 110 + r() * 50 : 220 + r() * 35;
      px(x, y, Math.round(v), 0.5, 1, 3);
    }
  } else if (kind === 'linen') {
    // weave
    for (let y = 0; y < size; y += 2) {
      const v = forBump ? (y % 4 === 0 ? 160 : 100) : y % 4 === 0 ? 250 : 222;
      ctx.fillStyle = `rgba(${v},${v},${v},0.55)`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let x = 0; x < size; x += 2) {
      const v = forBump ? (x % 4 === 0 ? 150 : 110) : x % 4 === 0 ? 246 : 226;
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.fillRect(x, 0, 1, size);
    }
    for (let i = 0; i < size * 3; i++) px(r() * size, r() * size, forBump ? 90 : 210, 0.4, 2 + r() * 4, 1);
  } else if (kind === 'chenille') {
    // soft ribs with noise
    for (let y = 0; y < size; y++) {
      const wave = Math.sin((y / size) * Math.PI * 2 * (size / 8));
      const v = forBump ? 128 + wave * 50 : 232 + wave * 18;
      ctx.fillStyle = `rgb(${v | 0},${v | 0},${v | 0})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < size * 12; i++) px(r() * size, r() * size, forBump ? 150 : 248, 0.35, 2, 1);
  } else if (kind === 'boucle') {
    // looped bumps
    const n = Math.round(size * size * 0.012);
    for (let i = 0; i < n; i++) {
      const x = r() * size;
      const y = r() * size;
      const rad = 1.5 + r() * 2.8;
      for (const dx of [0, size, -size]) {
        for (const dy of [0, size, -size]) {
          const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
          const hi = forBump ? 230 : 255;
          const lo = forBump ? 90 : 210;
          g.addColorStop(0, `rgba(${hi},${hi},${hi},0.9)`);
          g.addColorStop(0.7, `rgba(${hi},${hi},${hi},0.25)`);
          g.addColorStop(1, `rgba(${lo},${lo},${lo},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (kind === 'leather') {
    // grain
    for (let i = 0; i < size * size * 0.06; i++) {
      const v = forBump ? 80 + r() * 100 : 220 + r() * 30;
      px(r() * size, r() * size, Math.round(v), 0.35, 1 + r() * 2, 1 + r() * 2);
    }
    ctx.strokeStyle = forBump ? 'rgba(70,70,70,.25)' : 'rgba(200,200,200,.25)';
    for (let i = 0; i < size / 6; i++) {
      ctx.beginPath();
      const x = r() * size;
      const y = r() * size;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + r() * 10 - 5, y + r() * 10 - 5, x + r() * 14 - 7, y + r() * 14 - 7);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  if (!forBump) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getFabricTextures(kind, size, withBump) {
  const key = `${kind}-${size}-${withBump ? 1 : 0}`;
  if (!texCache.has(key)) {
    texCache.set(key, {
      map: drawFabric(kind, size, false),
      bump: withBump ? drawFabric(kind, size, true) : null,
    });
  }
  return texCache.get(key);
}

/** Physical properties per fabric type. */
export const FABRIC_PROPS = {
  velvet: { roughness: 0.82, sheen: 1, sheenRoughness: 0.35, sheenLift: 0.35, bumpScale: 0.6, clearcoat: 0, repeat: 5 },
  linen: { roughness: 0.95, sheen: 0.15, sheenRoughness: 0.8, sheenLift: 0.15, bumpScale: 1.2, clearcoat: 0, repeat: 6 },
  chenille: { roughness: 0.9, sheen: 0.45, sheenRoughness: 0.55, sheenLift: 0.25, bumpScale: 1.4, clearcoat: 0, repeat: 5 },
  boucle: { roughness: 1, sheen: 0.25, sheenRoughness: 0.9, sheenLift: 0.3, bumpScale: 2.6, clearcoat: 0, repeat: 3 },
  leather: { roughness: 0.48, sheen: 0, sheenRoughness: 0.5, sheenLift: 0, bumpScale: 0.5, clearcoat: 0.35, repeat: 4 },
};

/** Applies a fabric type to an existing MeshPhysicalMaterial (colour is lerped separately). */
export function applyFabricType(mat, kind, q) {
  const p = FABRIC_PROPS[kind] || FABRIC_PROPS.velvet;
  const tex = getFabricTextures(kind, q.texSize, q.bump);
  mat.map = tex.map;
  mat.bumpMap = q.bump ? tex.bump : null;
  mat.bumpScale = p.bumpScale;
  mat.roughness = p.roughness;
  mat.sheen = p.sheen;
  mat.sheenRoughness = p.sheenRoughness;
  mat.clearcoat = p.clearcoat;
  mat.clearcoatRoughness = 0.45;
  mat.userData.repeat = p.repeat;
  mat.userData.sheenLift = p.sheenLift;
  mat.needsUpdate = true;
}

export function createFabricMaterial(kind, q) {
  const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', sheenColor: new THREE.Color('#ffffff') });
  applyFabricType(mat, kind, q);
  return mat;
}

/** Shared, never-changing materials (legs, rug, piping). One instance for the whole app. */
let shared = null;
export function getSharedMaterials() {
  if (shared) return shared;
  shared = {
    wood: new THREE.MeshStandardMaterial({ color: '#8A5A33', roughness: 0.55, metalness: 0 }),
    black: new THREE.MeshStandardMaterial({ color: '#1C1D24', roughness: 0.4, metalness: 0.2 }),
    brass: new THREE.MeshStandardMaterial({ color: '#C9A24A', roughness: 0.28, metalness: 1 }),
    brassDark: new THREE.MeshStandardMaterial({ color: '#8E6B22', roughness: 0.35, metalness: 1 }),
    rug: new THREE.MeshStandardMaterial({ color: '#F4F7FF', roughness: 1, metalness: 0, emissive: '#DCE5FB', emissiveIntensity: 0.35 }),
    rugEdge: new THREE.MeshStandardMaterial({ color: '#C9D6F7', roughness: 1, metalness: 0, emissive: '#B9C9F4', emissiveIntensity: 0.3 }),
  };
  return shared;
}
