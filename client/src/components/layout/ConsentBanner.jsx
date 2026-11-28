import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getConsent, setConsent } from '../../lib/tracking.js';
import { useSettings } from '../../context/SettingsContext.jsx';

/**
 * Minimal cookie notice. Shown only when a tracking ID is configured and the visitor
 * has not chosen yet. Non-essential tracking loads only after Accept.
 */
export function ConsentBanner() {
  const s = useSettings();
  const needed = Boolean(s.metaPixelId || s.googleAnalyticsId);
  const [choice, setChoice] = useState(() => getConsent());
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!needed || choice) return undefined;
    const t = setTimeout(() => setShow(true), 1200); // after first paint
    return () => clearTimeout(t);
  }, [needed, choice]);

  if (!needed || choice || !show) return null;

  const decide = (v) => {
    setConsent(v);
    setChoice(v);
  };

  return (
    <div className="fixed inset-x-0 bottom-24 z-[55] flex justify-center px-3 lg:bottom-6" role="region" aria-label="Cookie notice">
      <div className="glass pop-in flex max-w-xl flex-col gap-3 rounded-[28px] p-5 sm:flex-row sm:items-center">
        <p className="text-sm text-ink">
          We use cookies to measure our ads and improve this site. Allow them?{' '}
          <Link to="/privacy" className="font-semibold underline">
            Privacy
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="btn btn-sm btn-paper" onClick={() => decide('declined')}>
            Decline
          </button>
          <button type="button" className="btn btn-sm btn-cobalt" onClick={() => decide('accepted')}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConsentBanner;
