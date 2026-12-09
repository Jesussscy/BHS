import { handleRequest } from '../server/index.js';

export const config = { api: { bodyParser: false } };

export default function vercelHandler(req, res) {
  let pathname;
  try {
    pathname = new URL(req.url, 'https://vercel.invalid').pathname;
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
