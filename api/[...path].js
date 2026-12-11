import { handleRequest } from '../server/index.js';

export const config = { api: { bodyParser: false } };

export default function vercelHandler(req, res) {
  let pathname;
  try {
    const url = new URL(req.url, 'https://vercel.invalid');
    pathname = url.pathname;
    const routes = url.searchParams.getAll('__bhs_route');
    if (routes.length === 1 && /^[a-zA-Z0-9_/-]+$/.test(routes[0]) && !routes[0].includes('..') && (pathname === '/api/router' || pathname === '/api/' + routes[0])) {
      url.searchParams.delete('__bhs_route');
      pathname = '/api/' + routes[0];
      req.url = pathname + url.search;
    }
  } catch {
    res.statusCode = 400;
    res.end('Solicitud inválida.');
    return;
  }
  if (!pathname.startsWith('/api/')) {
    res.statusCode = 404;
    res.setHeader('Cache-Control', 'no-store');
    res.end('Ruta no disponible.');
    return;
  }
  return handleRequest(req, res);
}
