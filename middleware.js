// Vercel Routing Middleware: server-side login for the internal outreach dashboard.
// Credentials come from the OUTREACH_USER / OUTREACH_PASSWORD env vars (production only).
// No env var -> access denied (fail closed).
export const config = { matcher: ['/outreach', '/outreach.html'] };

const deny = () => new Response('Accesso riservato', {
  status: 401,
  headers: { 'WWW-Authenticate': 'Basic realm="Oliveti outreach", charset="UTF-8"', 'Cache-Control': 'no-store' },
});

export default function middleware(request) {
  const user = process.env.OUTREACH_USER;
  const pass = process.env.OUTREACH_PASSWORD;
  if (!user || !pass) return deny();
  const [scheme, encoded] = (request.headers.get('authorization') || '').split(' ');
  if (scheme !== 'Basic' || !encoded) return deny();
  let given;
  try { given = atob(encoded); } catch { return deny(); }
  if (given !== `${user}:${pass}`) return deny();
  // continue to the static file (what next() from @vercel/functions returns)
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}
