import { lazy, Suspense, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { FurnitureSvg } from './fallback/FurnitureSvg.jsx';
import { isSofaKind } from './config.js';
import { useInView, usePageVisible } from './useInView.js';
import { useContextLosses, useQuality } from './useQuality.js';

/**
 * The only component pages use for a live sofa.
 * - Shows the SVG instantly (no layout shift: the box size comes from the parent/className).
 * - Loads the 3D chunk only when in view (rootMargin 200px) and the tier allows it.
 * - At most ONE live <Canvas> per page (slot registry below). Others keep the SVG.
 * - Unmounts the Canvas when it scrolls away or the tab is hidden.
 */
const LazyCanvas = lazy(() => import('./SofaCanvas.jsx'));

/* ---------- one-canvas-per-page slot ---------- */
const requesters = []; // ids in request order
const slotListeners = new Set();
const emit = () => slotListeners.forEach((l) => l());
function requestSlot(id) {
  if (!requesters.includes(id)) {
    requesters.push(id);
    emit();
  }
}
function releaseSlot(id) {
  const i = requesters.indexOf(id);
  if (i >= 0) {
    requesters.splice(i, 1);
    emit();
  }
}
const slotOwner = () => requesters[0] || null;
function useSlotOwner() {
  return useSyncExternalStore(
    (fn) => {
      slotListeners.add(fn);
      return () => slotListeners.delete(fn);
    },
    slotOwner,
    () => null
  );
}

/* ---------- when may the 3D chunk start loading? (keeps 3D off the LCP / TBT path) ----------
 * Desktop (fine pointer, wide screen): after window "load" + an idle period.
 * Phones / tablets (coarse pointer or narrow screen): only after the visitor's first
 * interaction (touch, scroll, key), then idle. Parsing ~270 KB gzip of three.js on a phone
 * would otherwise block the main thread during first load. The SVG is shown until then.
 */
let gateOpen = false;
const gateListeners = new Set();
function openGate() {
  if (gateOpen) return;
  gateOpen = true;
  gateListeners.forEach((l) => l());
}
let gateArmed = false;
function armGate() {
  if (gateArmed || typeof window === 'undefined') return;
  gateArmed = true;
  const idle = (fn, t) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: t }) : setTimeout(fn, 600));
  const touchFirst = window.matchMedia?.('(pointer: coarse), (max-width: 900px)').matches;
  if (touchFirst) {
    const events = ['pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'];
    const go = () => {
      events.forEach((e) => window.removeEventListener(e, go, true));
      idle(openGate, 1500);
    };
    events.forEach((e) => window.addEventListener(e, go, { capture: true, passive: true }));
  } else {
    const afterLoad = () => setTimeout(() => idle(openGate, 3000), 1200);
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });
  }
}
function usePageLoaded() {
  const [open, setOpen] = useState(gateOpen);
  useEffect(() => {
    if (open) return undefined;
    armGate();
    const fn = () => setOpen(true);
    gateListeners.add(fn);
    if (gateOpen) setOpen(true);
    return () => gateListeners.delete(fn);
  }, [open]);
  return open;
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function SofaStage({
  config,
  fabric,
  pillow,
  headrest,
  jellyKey,
  className = '',
  svgClassName = 'h-full w-full',
  interactive = true,
  showHint = false,
  drop = false,
  title,
  children,
}) {
  const id = useId();
  const box = useRef(null);
  const inView = useInView(box, '200px');
  const visible = usePageVisible();
  const tier = useQuality();
  const losses = useContextLosses();
  const loaded = usePageLoaded();
  const owner = useSlotOwner();
  const [ready, setReady] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [hint, setHint] = useState(false);
  const reduced = reducedMotion();

  // Only the sofa kinds (straight / L / U) have a 3D model; other kinds stay on the illustration.
  const has3d = isSofaKind(config);
  const wants3d = has3d && tier !== 'none' && inView && visible && loaded;
  useEffect(() => {
    if (wants3d) requestSlot(id);
    else releaseSlot(id);
    return () => releaseSlot(id);
  }, [wants3d, id]);

  // Context lost once: show SVG, then retry once after a pause.
  const [suspended, setSuspended] = useState(false);
  useEffect(() => {
    if (losses === 1) {
      setSuspended(true);
      setReady(false);
      const t = setTimeout(() => {
        setSuspended(false);
        setRetryTick((n) => n + 1);
      }, 1500);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [losses]);

  const live = wants3d && owner === id && !suspended && tier !== 'none';
  useEffect(() => {
    if (!live) setReady(false);
  }, [live]);

  useEffect(() => {
    if (ready && showHint && interactive) {
      try {
        if (!sessionStorage.getItem('dj_drag_hint')) setHint(true);
      } catch {
        setHint(true);
      }
    }
  }, [ready, showHint, interactive]);

  const svgProps = { ...config, fabric, pillow, headrest, jellyKey };

  return (
    <div ref={box} className={`relative ${className}`}>
      {/* SVG: instant, and the permanent fallback */}
      <div
        className="absolute inset-0 flex items-end justify-center transition-opacity duration-300"
        style={{ opacity: live && ready ? 0 : 1 }}
        aria-hidden={live && ready ? true : undefined}
      >
        <FurnitureSvg {...svgProps} className={svgClassName} title={title} drop={drop && !reduced} />
      </div>

      {live && (
        <div className="absolute inset-0 transition-opacity duration-300" style={{ opacity: ready ? 1 : 0 }}>
          <Suspense fallback={null}>
            <LazyCanvas
              key={retryTick}
              config={config}
              fabric={fabric}
              pillow={pillow}
              headrest={headrest}
              tier={tier}
              reduced={reduced}
              interactive={interactive}
              onReady={() => setReady(true)}
              onInteract={() => {
                setHint(false);
                try {
                  sessionStorage.setItem('dj_drag_hint', '1');
                } catch {
                  /* ignore */
                }
              }}
            />
          </Suspense>
        </div>
      )}

      {hint && live && ready && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full glass px-3 py-1.5 text-xs font-semibold text-ink fade-in">
          Drag to turn
        </div>
      )}
      {children}
    </div>
  );
}

export default SofaStage;
