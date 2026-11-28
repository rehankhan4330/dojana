import { MATERIAL_LABELS } from '../../three/config.js';

/** Clay fabric swatch (toggle). */
export function Swatch({ fabric, selected, onSelect, size = 'md' }) {
  const dim = size === 'sm' ? 'h-11 w-11' : 'h-14 w-14';
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${fabric.name}${fabric.material ? `, ${MATERIAL_LABELS[fabric.material] || fabric.material}` : ''}`}
      title={fabric.name}
      onClick={() => onSelect(fabric)}
      className={`squish relative shrink-0 rounded-full ${dim} ${selected ? 'clay ring-4 ring-ink ring-offset-2 ring-offset-paper' : 'clay-s'}`}
      style={{ background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,.55), transparent 42%), ${fabric.hex}` }}
    >
      {fabric.material === 'boucle' && (
        <span aria-hidden="true" className="absolute inset-2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,255,255,.45) 1px, transparent 1.6px) 0 0/6px 6px' }} />
      )}
      {fabric.material === 'leather' && <span aria-hidden="true" className="absolute left-2.5 top-2 h-2 w-4 rounded-full bg-white/40" />}
    </button>
  );
}

export function SwatchRow({ fabrics, value, onChange, size }) {
  if (!fabrics?.length) return null;
  return (
    <div className="flex flex-wrap gap-3" role="group" aria-label="Fabric">
      {fabrics.map((f) => (
        <Swatch key={f._id || f.name} fabric={f} size={size} selected={(value?._id || value?.name) === (f._id || f.name)} onSelect={onChange} />
      ))}
    </div>
  );
}

export default Swatch;
