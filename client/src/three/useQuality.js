import { useSyncExternalStore } from 'react';

/**
 * 3D quality tiers.
 *  high: dpr [1, 1.75], antialias, slow sway, contact shadows 1024, bump maps
 *  low:  dpr 1, no antialias, no sway, shadows 512, no bump maps
 *  none: SVG only (no WebGL, reduced-motion on a low device, save-data on a low device, or context lost twice)
 * QA override: add ?3d=none | ?3d=low | ?3d=high to any URL.
 */
let cached = null;
let contextLostCount = 0;
const listeners = new Set();

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    const ok = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function detectQuality() {
  if (typeof window === 'undefined') return 'none';
  const forced = new URLSearchParams(window.location.search).get('3d');
  if (forced === 'none' || forced === 'low' || forced === 'high') return forced;
  if (!webglAvailable()) return 'none';

  const nav = navigator;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(nav.connection?.saveData);
  const mem = nav.deviceMemory || 0; // GB, Chromium only
  const cores = nav.hardwareConcurrency || 0;
  const dpr = window.devicePixelRatio || 1;
  const smallScreen = window.matchMedia?.('(max-width: 767px)').matches;

  const veryLow = (mem && mem <= 2) || (cores && cores <= 2);
  if (veryLow && (reduced || saveData)) return 'none';
  if (saveData && smallScreen) return 'none';
  if (veryLow || reduced || saveData || (mem && mem <= 4) || (cores && cores <= 4) || (smallScreen && dpr >= 3)) return 'low';
  return 'high';
}

export function getQuality() {
  if (cached === null) cached = detectQuality();
  if (contextLostCount >= 2) return 'none';
  return cached;
}

/** Called by SofaCanvas when the WebGL context is lost. First loss: SVG then retry once. */
export function reportContextLost() {
  contextLostCount++;
  listeners.forEach((l) => l());
}
export function contextLosses() {
  return contextLostCount;
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useQuality() {
  return useSyncExternalStore(subscribe, getQuality, () => 'none');
}

export function useContextLosses() {
  return useSyncExternalStore(subscribe, contextLosses, () => 0);
}

export const QUALITY = {
  high: { dpr: [1, 1.75], antialias: true, sway: true, shadowRes: 1024, bump: true, texSize: 256, envRes: 256 },
  low: { dpr: 1, antialias: false, sway: false, shadowRes: 512, bump: false, texSize: 128, envRes: 64 },
};
