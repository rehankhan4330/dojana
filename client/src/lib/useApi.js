import { useCallback, useEffect, useRef, useState } from 'react';
import { api, onApiRetry } from './api.js';

const cache = new Map(); // path -> { data, at }
const MAX_AGE = 60 * 1000;

/** GET with an in-memory cache (instant back/forward navigation) and global Retry support. */
export function useApi(path, { enabled = true, critical = true } = {}) {
  const cached = path ? cache.get(path) : null;
  const [state, setState] = useState(() => ({
    data: cached?.data ?? null,
    error: null,
    loading: Boolean(enabled && path && !cached),
  }));
  const seq = useRef(0);

  const load = useCallback(
    async (force = false) => {
      if (!enabled || !path) return;
      const hit = cache.get(path);
      if (hit && !force) {
        setState({ data: hit.data, error: null, loading: false });
        if (Date.now() - hit.at < MAX_AGE) return;
      } else {
        setState((s) => ({ data: hit?.data ?? (s.data && !force ? s.data : null), error: null, loading: true }));
      }
      const id = ++seq.current;
      try {
        const data = await api(path, { critical });
        cache.set(path, { data, at: Date.now() });
        if (id === seq.current) setState({ data, error: null, loading: false });
      } catch (error) {
        if (id === seq.current) setState((s) => ({ data: s.data, error, loading: false }));
      }
    },
    [path, enabled, critical]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => onApiRetry(() => load(true)), [load]);

  return { ...state, reload: () => load(true) };
}

export function clearApiCache() {
  cache.clear();
}
