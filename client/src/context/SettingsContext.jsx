import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, onApiRetry } from '../lib/api.js';
import { configureTracking } from '../lib/tracking.js';

/**
 * Public settings (contact info, pricing table, tracking IDs).
 * Empty values = unknown → every UI element that depends on them is hidden.
 * Cached in localStorage so repeat visits render contact buttons instantly.
 */
const CACHE_KEY = 'dj_settings_v1';

export const EMPTY_SETTINGS = {
  brandName: 'Dojana Studio',
  tagline: '',
  phone: '',
  whatsapp: '',
  email: '',
  instagram: '',
  facebook: '',
  mapsLinks: [],
  showrooms: [],
  factoryNote: '',
  deliveryLine: 'Delivery across Bengaluru. Charge quoted for your area.',
  leadTimeLine: 'Usually ready in about 10–15 days.',
  warranty: '',
  priorityRadius: '',
  legalName: '',
  gstin: '',
  pricing: null,
  metaPixelId: '',
  googleAnalyticsId: '',
  siteUrl: '',
};

const Ctx = createContext({ settings: EMPTY_SETTINGS, ready: false, fresh: false });

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function SettingsProvider({ children }) {
  const cached = typeof window !== 'undefined' ? readCache() : null;
  const [state, setState] = useState(() => ({
    settings: cached ? { ...EMPTY_SETTINGS, ...cached } : EMPTY_SETTINGS,
    ready: Boolean(cached),
    fresh: false,
  }));

  const load = useCallback(async () => {
    try {
      const s = await api('/settings/public', { critical: true });
      const merged = { ...EMPTY_SETTINGS, ...s };
      setState({ settings: merged, ready: true, fresh: true });
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(s));
      } catch {
        /* ignore */
      }
    } catch {
      setState((st) => ({ ...st, ready: true }));
    }
  }, []);

  useEffect(() => {
    load();
    return onApiRetry(load);
  }, [load]);

  useEffect(() => {
    if (state.fresh) configureTracking(state.settings);
  }, [state.fresh, state.settings]);

  const value = useMemo(() => state, [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  return useContext(Ctx).settings;
}

export function useSettingsState() {
  return useContext(Ctx);
}
