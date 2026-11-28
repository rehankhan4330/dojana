import { Link } from 'react-router';

/** Wordmark with a small sofa glyph (no invented logo file). TODO(client): replace with the real logo if one exists. */
export function Logo({ dark = false, brand = 'Dojana Studio' }) {
  const [first, ...rest] = brand.split(' ');
  return (
    <Link to="/" className="group inline-flex min-h-11 items-center gap-2.5" aria-label={`${brand} home`}>
      <span className={`grid h-10 w-10 place-items-center rounded-[14px] clay-s ${dark ? 'bg-butter' : 'bg-cobalt'}`} aria-hidden="true">
        <svg viewBox="0 0 32 24" width="24" height="18">
          <rect x="4" y="3" width="24" height="11" rx="5" fill={dark ? '#1A2150' : '#F5DB84'} />
          <rect x="1" y="8" width="7" height="11" rx="3.5" fill={dark ? '#2B45B5' : '#FBF7EC'} />
          <rect x="24" y="8" width="7" height="11" rx="3.5" fill={dark ? '#2B45B5' : '#FBF7EC'} />
          <rect x="6" y="12" width="20" height="7" rx="3" fill={dark ? '#3A55D6' : '#FBF7EC'} />
          <rect x="5" y="19" width="2.4" height="3.5" rx="1" fill={dark ? '#1A2150' : '#FBF7EC'} />
          <rect x="24.6" y="19" width="2.4" height="3.5" rx="1" fill={dark ? '#1A2150' : '#FBF7EC'} />
        </svg>
      </span>
      <span className={`display text-[1.35rem] leading-none ${dark ? 'text-white' : 'text-ink'}`}>
        {first}
        {rest.length > 0 && <span className={dark ? 'text-butter' : 'text-cobalt'}> {rest.join(' ')}</span>}
      </span>
    </Link>
  );
}

export default Logo;
