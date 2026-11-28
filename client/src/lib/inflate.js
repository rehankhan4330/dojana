/**
 * Inflate-on-scroll fallback. Browsers with scroll-driven animations (animation-timeline: view())
 * use pure CSS. Others: html.io-inflate + IntersectionObserver adds .is-in to each .inflate.
 */
export function initInflate() {
  if (typeof window === 'undefined') return;
  if (window.CSS?.supports?.('animation-timeline: view()')) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('io-inflate');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  );
  const scan = (root) => {
    if (root.nodeType !== 1) return;
    if (root.classList?.contains('inflate') && !root.classList.contains('is-in')) io.observe(root);
    root.querySelectorAll?.('.inflate:not(.is-in)').forEach((el) => io.observe(el));
  };
  scan(document.body);
  new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
}
