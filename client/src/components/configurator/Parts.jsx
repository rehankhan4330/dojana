import { formatRange, ESTIMATE_NOTE } from '../../lib/pricing.js';

/** Clay toggle used in the configurator (pressed = clay butter, idle = dent). */
export function OptionButton({ selected, onClick, children, className = '', label }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      className={`squish min-h-12 rounded-full px-5 font-bold ${selected ? 'clay bg-butter text-ink' : 'dent bg-paper text-ink'} ${className}`}
    >
      {children}
    </button>
  );
}

export function SeatButton({ n, selected, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${n} seat${n > 1 ? 's' : ''}`}
      onClick={onClick}
      className={`squish display grid aspect-square w-full max-w-[84px] place-items-center rounded-[28px] text-4xl sm:text-5xl ${selected ? 'clay bg-butter text-ink' : 'dent bg-paper text-ink'}`}
    >
      {n}
    </button>
  );
}

/** Live estimate or "Get a quote" when the owner has not set prices yet. */
export function EstimateLine({ estimate, onQuote, dark = false }) {
  if (!estimate) {
    return (
      <div>
        <p className={`text-sm font-semibold ${dark ? 'text-sky-pale' : 'text-muted'}`}>Price</p>
        <button type="button" onClick={onQuote} className={`mt-1 text-2xl font-extrabold underline decoration-butter decoration-4 underline-offset-4 ${dark ? 'text-white' : 'text-ink'}`}>
          Get a quote
        </button>
      </div>
    );
  }
  return (
    <div>
      <p className={`text-sm font-semibold ${dark ? 'text-sky-pale' : 'text-muted'}`}>Estimated price</p>
      <p className={`mt-0.5 text-2xl font-extrabold sm:text-3xl ${dark ? 'text-white' : 'text-ink'}`} aria-live="polite">
        {formatRange(estimate)}
      </p>
      <p className={`mt-1 text-xs ${dark ? 'text-sky-pale' : 'text-muted'}`}>{ESTIMATE_NOTE}</p>
    </div>
  );
}
