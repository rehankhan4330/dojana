/**
 * Shared sofa configuration constants (3D model, SVG renderer, configurator, WhatsApp text).
 * Width formula for DISPLAY ONLY — adjust the constants here.
 *   width = seats * perSeat + armsAllowance + (lshape ? lshapeAdd : ushape ? ushapeAdd : 0)   [cm]
 */
export const WIDTH = {
  perSeat: 68,
  armsAllowance: 30,
  lshapeAdd: 70,
  ushapeAdd: 140,
};

export function sofaWidthCm({ seats = 3, shape = 'straight' } = {}) {
  const s = Math.min(4, Math.max(1, Number(seats) || 1));
  return s * WIDTH.perSeat + WIDTH.armsAllowance + (shape === 'lshape' ? WIDTH.lshapeAdd : shape === 'ushape' ? WIDTH.ushapeAdd : 0);
}

export const SEAT_OPTIONS = [1, 2, 3, 4];
export const SHAPES = ['straight', 'lshape', 'ushape'];
export const ARMS = ['round', 'track'];
export const LEGS = ['wood', 'black', 'brass'];
export const LEG_STYLES = ['taper', 'block'];
export const MATERIALS = ['velvet', 'linen', 'chenille', 'boucle', 'leather'];

export const SHAPE_LABELS = { straight: 'Straight', lshape: 'L-shape corner', ushape: 'U-shape' };
export const ARM_LABELS = { round: 'Round arms', track: 'Track arms' };
export const LEG_LABELS = { wood: 'Wood legs', black: 'Black legs', brass: 'Brass legs' };
export const MATERIAL_LABELS = { velvet: 'Velvet', linen: 'Linen', chenille: 'Chenille', boucle: 'Bouclé', leather: 'Leather' };

/** What a product/category illustration shows. Only the sofa kinds have a 3D model. */
export const KINDS = ['sofa', 'lshape', 'ushape', 'recliner', 'chair', 'bed', 'headboard'];
export const KIND_LABELS = {
  sofa: 'Sofa (straight)',
  lshape: 'L-shape sofa',
  ushape: 'U-shape sofa',
  recliner: 'Recliner',
  chair: 'Chair (accent / dining)',
  bed: 'Bed with headboard',
  headboard: 'Headboard panel',
};
export const SOFA_KINDS = ['sofa', 'lshape', 'ushape'];

/** Kind from a model3d / sampleModel3d object; old data without "kind" falls back to its shape. */
export function resolveKind(m = {}) {
  // Old docs default to kind "sofa": their shape still decides straight / L / U.
  if (KINDS.includes(m?.kind) && m.kind !== 'sofa') return m.kind;
  return m?.shape === 'lshape' ? 'lshape' : m?.shape === 'ushape' ? 'ushape' : 'sofa';
}
export const isSofaKind = (m) => SOFA_KINDS.includes(resolveKind(m));
/** The sofa shape implied by a sofa kind (keeps the 3D model and pricing in step). */
export const shapeForKind = (kind) => (kind === 'lshape' ? 'lshape' : kind === 'ushape' ? 'ushape' : 'straight');

export const DEFAULT_CONFIG ={ seats: 3, shape: 'straight', arms: 'round', legs: 'wood', legStyle: 'taper' };

/** Visual default only (before fabrics load). Not a product claim. */
export const DEFAULT_FABRIC = { name: 'Butter velvet', hex: '#F5DB84', material: 'velvet' };

export const LEG_COLORS = { wood: '#8A5A33', black: '#1C1D24', brass: '#C9A24A' };

export function clampConfig(c = {}) {
  return {
    seats: SEAT_OPTIONS.includes(Number(c.seats)) ? Number(c.seats) : DEFAULT_CONFIG.seats,
    shape: SHAPES.includes(c.shape) ? c.shape : DEFAULT_CONFIG.shape,
    arms: ARMS.includes(c.arms) ? c.arms : DEFAULT_CONFIG.arms,
    legs: LEGS.includes(c.legs) ? c.legs : DEFAULT_CONFIG.legs,
    legStyle: LEG_STYLES.includes(c.legStyle) ? c.legStyle : c.legs === 'wood' || c.legs === 'brass' ? 'taper' : 'block',
  };
}
