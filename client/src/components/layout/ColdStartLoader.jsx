import { useEffect, useState } from 'react';
import { retryAll, subscribeApiStatus } from '../../lib/api.js';
import { Icon } from '../ui/Icon.jsx';
import { CallButton, WhatsAppButton } from '../enquiry/ContactButtons.jsx';

/** "Please wait, waking up our server…" (free hosting sleeps) + clear failure with Retry. */
export function ColdStartLoader() {
  const [st, setSt] = useState({ slow: false, failed: false });
  useEffect(() => subscribeApiStatus(setSt), []);
  if (!st.slow && !st.failed) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-[60] flex justify-center px-4" role="status" aria-live="polite">
      <div className="glass pop-in pointer-events-auto flex max-w-md items-center gap-4 rounded-[28px] px-5 py-4">
        {st.failed ? (
          <>
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-butter">
              <Icon name="retry" size={22} />
            </div>
            <div>
              <p className="font-semibold">We couldn&apos;t load this right now.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="btn btn-sm btn-cobalt" onClick={retryAll}>
                  Retry
                </button>
                <WhatsAppButton className="btn btn-sm btn-butter" iconSize={16}>
                  WhatsApp
                </WhatsAppButton>
                <CallButton className="btn btn-sm btn-paper" iconSize={16}>
                  Call
                </CallButton>
              </div>
            </div>
          </>
        ) : (
          <>
            <svg viewBox="0 0 64 40" width="56" height="36" aria-hidden="true" className="sofa-squish shrink-0">
              <rect x="8" y="4" width="48" height="20" rx="9" fill="#3A55D6" />
              <rect x="1" y="14" width="13" height="20" rx="6" fill="#2B45B5" />
              <rect x="50" y="14" width="13" height="20" rx="6" fill="#2B45B5" />
              <rect x="11" y="21" width="42" height="12" rx="5" fill="#5B76E6" />
              <rect x="8" y="33" width="4" height="6" rx="1.5" fill="#1A2150" />
              <rect x="52" y="33" width="4" height="6" rx="1.5" fill="#1A2150" />
            </svg>
            <p className="font-semibold">Please wait, waking up our server…</p>
          </>
        )}
      </div>
    </div>
  );
}

export default ColdStartLoader;
