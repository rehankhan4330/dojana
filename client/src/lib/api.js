/**
 * One fetch wrapper for every API call: timeout, retry with backoff, cold-start detection.
 * Render's free tier sleeps; the first request can take 30–50 s. If any request is still
 * pending after 2 s, the global "waking up our server" loader appears.
 */
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

/* ---------- tiny status store (used by <ColdStartLoader>) ---------- */
const listeners = new Set();
const retryListeners = new Set();
let status = { slow: false, failed: false };
let pending = 0;
let slowTimer = null;

function setStatus(next) {
  status = { ...status, ...next };
  listeners.forEach((l) => l(status));
}
export function subscribeApiStatus(fn) {
  listeners.add(fn);
  fn(status);
  return () => listeners.delete(fn);
}
export function getApiStatus() {
  return status;
}
/** Components that load data register a reload callback for the global Retry button. */
export function onApiRetry(fn) {
  retryListeners.add(fn);
  return () => retryListeners.delete(fn);
}
export function retryAll() {
  setStatus({ failed: false });
  retryListeners.forEach((fn) => fn());
}

function begin(silent) {
  if (silent) return;
  pending++;
  if (!slowTimer) {
    slowTimer = setTimeout(() => {
      slowTimer = null;
      if (pending > 0) setStatus({ slow: true });
    }, 2000);
  }
}
function end(silent, ok) {
  if (silent) return;
  pending = Math.max(0, pending - 1);
  if (pending === 0) {
    clearTimeout(slowTimer);
    slowTimer = null;
  }
  if (ok) setStatus({ slow: pending > 0 && status.slow, failed: false });
  else if (pending === 0) setStatus({ slow: false });
}

export class ApiError extends Error {
  constructor(message, { status = 0, fields = null, network = false } = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
    this.network = network;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RETRY_STATUS = new Set([502, 503, 504]);

/**
 * @param {string} path  e.g. "/products?limit=6"
 * @param {object} opts  { method, body, timeout, retries, silent, critical, formData }
 */
export async function api(path, opts = {}) {
  const method = (opts.method || 'GET').toUpperCase();
  const isGet = method === 'GET';
  const retries = opts.retries ?? (isGet ? 3 : 1);
  const timeout = opts.timeout ?? (isGet ? 25000 : 30000);
  const silent = Boolean(opts.silent);

  begin(silent);
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    let timedOut = false;
    try {
      const res = await fetch(`${BASE}${path}`, {
        method,
        credentials: 'same-origin',
        headers: opts.formData ? undefined : { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: opts.formData ? opts.formData : opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: controller.signal,
      }).catch((e) => {
        if (e?.name === 'AbortError') timedOut = true;
        throw e;
      });
      clearTimeout(timer);

      if (RETRY_STATUS.has(res.status) && attempt < retries) {
        lastErr = new ApiError('Server is starting', { status: res.status, network: true });
        await sleep(1000 * (attempt + 1));
        continue;
      }
      const isJson = (res.headers.get('content-type') || '').includes('application/json');
      const data = isJson ? await res.json().catch(() => null) : await res.text();
      if (!res.ok) {
        if (RETRY_STATUS.has(res.status)) {
          lastErr = new ApiError('Our server is not reachable right now.', { status: res.status, network: true });
          break;
        }
        end(silent, true); // the server answered; not a cold-start failure
        throw new ApiError((data && data.error) || 'Something went wrong.', { status: res.status, fields: data?.fields || null });
      }
      end(silent, true);
      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof ApiError) throw err;
      lastErr = new ApiError(timedOut ? 'The request timed out.' : 'Network error. Please check your connection.', { network: true });
      // Never retry a POST that may have reached the server (timeout); retry only clear network failures.
      if (!isGet && timedOut) break;
      if (attempt < retries) await sleep(1000 * (attempt + 1));
    }
  }
  end(silent, false);
  if (opts.critical && !silent) setStatus({ failed: true });
  throw lastErr;
}

/** Fire-and-forget warm-up so the backend starts waking while the page renders. */
export function prewarm() {
  fetch(`${BASE}/health`, { cache: 'no-store' }).catch(() => {});
}

export const apiBase = BASE;
