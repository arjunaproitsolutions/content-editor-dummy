// Copy to the CLIENT SITE at netlify/edge-functions/staging-password.js
//
// Password-protects every non-production deploy (the content-edits branch, PR previews,
// deploy permalinks) on any Netlify plan. Production is never affected.
// Set STAGING_PASSWORD in Netlify's environment variables (scope: Functions).
// Browsers show a username + password box: any username, the password is STAGING_PASSWORD.

export default async (request, context) => {
  if (!isProtected(request, context)) return context.next();

  const password = globalThis.Netlify?.env.get('STAGING_PASSWORD');
  if (!password) {
    // Fail closed: staging is never public by accident.
    return new Response('Staging password is not configured.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }

  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    let given = '';
    try {
      const decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
      given = decoded.slice(decoded.indexOf(':') + 1);
    } catch { /* malformed header */ }
    if (await sameSecret(given, password)) {
      const res = await context.next();
      const out = new Response(res.body, res);
      out.headers.set('X-Robots-Tag', 'noindex, nofollow');
      out.headers.set('Cache-Control', 'private, no-store');
      return out;
    }
  }
  return new Response('Password required.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Staging", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
};

// Netlify's non-production hostnames always contain "--" (content-edits--site.netlify.app,
// deploy-preview-3--site.netlify.app, 64ab...--site.netlify.app). The deploy context is
// checked too, when Netlify provides it.
export function isProtected(request, context) {
  const host = new URL(request.url).hostname;
  if (host.includes('--')) return true;
  const ctx = context && context.deploy && context.deploy.context;
  return Boolean(ctx) && ctx !== 'production';
}

// Constant-time comparison (hash both, compare every byte).
async function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const ax = new Uint8Array(x), ay = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < ax.length; i++) diff |= ax[i] ^ ay[i];
  return diff === 0;
}

export const config = { path: '/*' };
