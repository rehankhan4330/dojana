/**
 * Indian mobile numbers: accepts "98765 43210", "+91 98765-43210", "091...", "0987...".
 * Returns "+91XXXXXXXXXX" or null.
 */
export function normalizeIndianMobile(input) {
  if (typeof input !== 'string') return null;
  let d = input.replace(/[\s\-().]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (!/^\d+$/.test(d)) return null;
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 13 && d.startsWith('091')) d = d.slice(3);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (!/^[6-9]\d{9}$/.test(d)) return null;
  return `+91${d}`;
}

/** Digits only, for wa.me / tel links. */
export function digitsOnly(s) {
  return String(s || '').replace(/\D/g, '');
}
