let backend;

export const config = { api: { bodyParser: false } };

export default async function router(req, res) {
  const url = new URL(req.url, 'https://vercel.invalid');
  const route = url.searchParams.getAll('__bhs_route');
  if (route.length !== 1 || !/^[a-zA-Z0-9_/-]+$/.test(route[0]) || route[0].includes('..')) {
    res.writeHead(404, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end('Ruta no disponible.');
    return;
  }
  url.searchParams.delete('__bhs_route');
  // Vercel can include the rewrite capture as query metadata too.
  if (url.searchParams.getAll('path').length === 1 && url.searchParams.get('path') === route[0]) url.searchParams.delete('path');
  req.url = '/api/' + route[0] + (url.search ? url.search : '');
  try {
    backend ??= import('../server/index.js');
    const {handleRequest} = await backend;
    return await handleRequest(req, res);
  } catch (error) {
    const missing = ['DATABASE_URL', 'RATE_LIMIT_SECRET'].filter(name => !process.env[name]);
    console.error('BHS: fallo al iniciar la API', {code: error.code || 'STARTUP_FAILED', missing});
    res.writeHead(503, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    res.end(JSON.stringify({error:missing.length
      ? 'Falta configurar el servidor en Vercel: '+missing.join(', ')+'.'
      : 'No se pudo iniciar el servidor del portal. El administrador debe revisar los registros de Vercel.'}));
  }
}
