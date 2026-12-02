/*
 * Content Editor: i18next post-processor for STAGING builds only.
 *
 * It appends an invisible marker to every translated text, carrying its language,
 * namespace and key, so the editor widget knows exactly which JSON value the client
 * clicked. Never enable it in production.
 *
 *   import i18n from 'i18next';
 *   import { contentEditorMarker } from './i18next-marker.mjs';
 *
 *   if (import.meta.env.VITE_CONTENT_EDITOR === 'true') {   // staging only
 *     i18n.use(contentEditorMarker);
 *   }
 *   i18n.init({
 *     ...,
 *     postProcess: import.meta.env.VITE_CONTENT_EDITOR === 'true' ? ['contentEditor'] : [],
 *   });
 *
 * Format (must match widget/content-editor.js):
 *   START + payload + END, payload = UTF-8 bytes of "lng\u0001ns\u0001key",
 *   each byte written as 4 base-4 digits using four zero-width characters.
 */
export const MARK_START = '\u2062\u2063';
export const MARK_END = '\u2063\u2062';
const DIGITS = ['\u200B', '\u200C', '\u200D', '\u2060'];

export function encodeMarker(lng, ns, key) {
  const bytes = new TextEncoder().encode(`${lng}\u0001${ns}\u0001${key}`);
  let s = MARK_START;
  for (const b of bytes) s += DIGITS[(b >> 6) & 3] + DIGITS[(b >> 4) & 3] + DIGITS[(b >> 2) & 3] + DIGITS[b & 3];
  return s + MARK_END;
}

// Values that are probably not visible text (URLs, ids, class names) are left alone,
// so links and logic on the staging site keep working.
export function looksLikeText(value) {
  if (typeof value !== 'string' || value.length < 2) return false;
  if (/^(\/|#|\.|https?:|mailto:|tel:|data:)/i.test(value)) return false;
  if (!/[\p{L}]/u.test(value)) return false;
  return /\s/.test(value) || /^[\p{Lu}]/u.test(value) || value.length > 12;
}

export const contentEditorMarker = {
  type: 'postProcessor',
  name: 'contentEditor',
  process(value, key, options, translator) {
    if (!looksLikeText(value)) return value;
    const k = Array.isArray(key) ? key[0] : key;
    if (typeof k !== 'string') return value;
    const opts = translator && translator.options ? translator.options : {};
    let ns = options && options.ns;
    if (Array.isArray(ns)) ns = ns[0];
    let bareKey = k;
    const nsSep = opts.nsSeparator === undefined ? ':' : opts.nsSeparator;
    if (nsSep && k.includes(nsSep)) {
      const at = k.indexOf(nsSep);
      ns = k.slice(0, at);
      bareKey = k.slice(at + nsSep.length);
    }
    if (!ns) ns = Array.isArray(opts.defaultNS) ? opts.defaultNS[0] : (opts.defaultNS || 'translation');
    const lng = (options && options.lng) || (translator && translator.language) || 'en';
    return value + encodeMarker(lng, ns, bareKey);
  },
};

export default contentEditorMarker;
