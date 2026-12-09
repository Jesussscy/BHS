import { handleRequest } from '../server/index.js';

export const config = { api: { bodyParser: false } };

export default function router(req, res) {
  const url = new URL(req.url, 'https://vercel.invalid');
  const route = url.searchParams.getAll('__bhs_route');
  if (route.length !== 1 || !/^[a-zA-Z0-9_/-]+$/.test(route[0]) || route[0].includes('..')) {
    res.writeHead(404, { 'Cache-Control': 'no-store' });
    res.end('Ruta no disponible.');
    return;
  }
  url.searchParams.delete('__bhs_route');
  req.url = '/api/' + route[0] + (url.search ? url.search : '');
  return handleRequest(req, res);
}
