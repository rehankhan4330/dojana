import { Link } from 'react-router';
import { FurnitureSvg } from '../../three/fallback/FurnitureSvg.jsx';
import { Icon } from '../ui/Icon.jsx';
import { cl } from '../../lib/images.js';

// Full-strength brand colours with matching, readable text.
export const ACCENT_STYLES = {
  butter: { bg: 'bg-butter', text: 'text-ink', sub: 'text-ink/80', arrow: 'bg-ink text-white', well: 'bg-[#efd06e]' },
  paper: { bg: 'bg-paper', text: 'text-ink', sub: 'text-muted', arrow: 'bg-cobalt text-white', well: 'bg-cream' },
  cobalt: { bg: 'bg-cobalt', text: 'text-white', sub: 'text-sky-pale', arrow: 'bg-butter text-ink', well: 'bg-cobalt-deep' },
  sky: { bg: 'bg-sky', text: 'text-ink', sub: 'text-ink/80', arrow: 'bg-navy text-white', well: 'bg-sky-pale' },
  navy: { bg: 'bg-navy', text: 'text-white', sub: 'text-sky-pale', arrow: 'bg-butter text-ink', well: 'bg-[#232b63]' },
  cream: { bg: 'bg-cream border-2 border-line', text: 'text-ink', sub: 'text-muted', arrow: 'bg-cobalt text-white', well: 'bg-paper' },
};

export function CategoryTile({ category: c }) {
  const a = ACCENT_STYLES[c.accent] || ACCENT_STYLES.paper;
  const m = c.sampleModel3d || {};
  return (
    <Link
      to={`/collections/${c.slug}`}
      className={`inflate card-tile flat group relative flex min-h-[320px] flex-col overflow-hidden rounded-[44px] p-6 ${a.bg} ${a.text} ${['cobalt', 'navy'].includes(c.accent) ? 'on-dark' : ''}`}
    >
      <div className={`relative -mx-2 mb-4 flex aspect-[16/10] items-end justify-center overflow-hidden rounded-[32px] ${a.well} px-3 pb-2`}>
        {c.image?.url ? (
          <img src={cl(c.image.url, 600)} alt="" width="600" height="375" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <FurnitureSvg {...m} fabric={{ hex: m.fabricHex, material: m.material }} pillow={m.pillow || undefined} title={c.name} className="h-full w-full" />
        )}
      </div>
      <div className="mt-auto flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h3 className="display break-words text-3xl sm:text-4xl">{c.name}</h3>
          {c.description && <p className={`mt-2 text-sm ${a.sub}`}>{c.description}</p>}
        </div>
        <span className={`tile-arrow grid h-12 w-12 shrink-0 place-items-center rounded-full ${a.arrow}`} aria-hidden="true">
          <Icon name="arrow" size={20} />
        </span>
      </div>
    </Link>
  );
}

export default CategoryTile;
