// =====================================================================
// Portal BHS · Edge Function "enviar-aviso" (Supabase, Deno)
// Envía notificaciones Web Push a los dispositivos de las personas indicadas.
//
// Seguridad:
//   * Exige sesión válida (JWT) y rol admin / coordinación / tesorería (solo pagos).
//   * Solo acepta peticiones del origen del portal (CORS cerrado).
//   * Límite: 1 envío por minuto y 30 por hora por autor.
//   * Texto saneado y corto; sin detalles si la persona eligió avisos privados.
//   * Respeta el horario de silencio (9 p. m. – 6 a. m., hora de Colombia).
//   * Borra solas las suscripciones vencidas (404/410).
//   * La clave privada VAPID y la service_role key solo viven en los secretos de Supabase.
//
// Secretos necesarios (supabase secrets set ...):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:...), PORTAL_ORIGIN
// =====================================================================
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const ORIGEN = Deno.env.get('PORTAL_ORIGIN') ?? 'https://beverlyhills-portal.vercel.app';
webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT') ?? 'mailto:beverlyhillsschool@hotmail.com',
  Deno.env.get('VAPID_PUBLIC_KEY') ?? '',
  Deno.env.get('VAPID_PRIVATE_KEY') ?? '',
);

const CATEGORIAS = ['comunicados', 'tareas', 'notas', 'pagos'] as const;
const ROLES: Record<string, readonly string[]> = {
  admin: CATEGORIAS, coordinacion: CATEGORIAS, tesoreria: ['pagos'],
};
const CORS = {
  'Access-Control-Allow-Origin': ORIGEN,
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const limpiar = (v: unknown, n: number) =>
  String(v ?? '').replace(/[\u0000-\u001F\u007F<>‪-‮⁦-⁩]/g, '').trim().slice(0, n);
const horaColombia = () => Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Bogota' }).format(new Date()));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const origin = req.headers.get('origin');
  if (origin && origin !== ORIGEN) return json({ error: 'Origen no permitido' }, 403);
  if (Number(req.headers.get('content-length') ?? 0) > 50_000) return json({ error: 'Petición demasiado grande' }, 413);

  // 1. ¿Quién llama? (con su propio token: aplica RLS)
  const jwt = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!jwt) return json({ error: 'Falta la sesión' }, 401);
  const comoUsuario = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: `Bearer ${jwt}` } }, auth: { persistSession: false } });
  const { data: sesion, error: errSesion } = await comoUsuario.auth.getUser(jwt);
  if (errSesion || !sesion?.user) return json({ error: 'Sesión inválida' }, 401);
  const { data: perfil } = await comoUsuario.from('perfiles').select('rol, activo').eq('id', sesion.user.id).single();
  if (!perfil?.activo || !ROLES[perfil.rol]) return json({ error: 'Sin permiso para enviar avisos' }, 403);

  // 2. Validar el contenido
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: 'JSON inválido' }, 400); }
  const categoria = String(b.categoria ?? '');
  if (!ROLES[perfil.rol].includes(categoria)) return json({ error: 'Categoría no permitida para tu rol' }, 403);
  const titulo = limpiar(b.titulo, 60);
  const cuerpo = limpiar(b.cuerpo, 140);
  const url = typeof b.url === 'string' && /^app\.html(#[a-z]{3,20})?$/.test(b.url) ? b.url : 'app.html';
  const perfiles = Array.isArray(b.perfiles)
    ? [...new Set(b.perfiles.filter((x): x is string => typeof x === 'string' && /^[0-9a-f-]{36}$/.test(x)))].slice(0, 2000)
    : [];
  if (titulo.length < 3 || !perfiles.length) return json({ error: 'Faltan el título o los destinatarios' }, 400);

  // 3. Límite de ritmo por autor
  const servidor = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const desde = (ms: number) => new Date(Date.now() - ms).toISOString();
  const [{ count: ultimoMinuto }, { count: ultimaHora }] = await Promise.all([
    servidor.from('envios_avisos').select('id', { count: 'exact', head: true }).eq('autor', sesion.user.id).gte('creado', desde(60_000)),
    servidor.from('envios_avisos').select('id', { count: 'exact', head: true }).eq('autor', sesion.user.id).gte('creado', desde(3_600_000)),
  ]);
  if ((ultimoMinuto ?? 0) >= 1 || (ultimaHora ?? 0) >= 30) return json({ error: 'Espera un momento antes de enviar otro aviso' }, 429);

  // 4. Enviar a cada dispositivo
  const { data: subs, error } = await servidor.from('push_suscripciones')
    .select('id, endpoint, p256dh, auth, privado, silencio')
    .in('perfil_id', perfiles).contains('categorias', [categoria]);
  if (error) return json({ error: 'No se pudieron leer las suscripciones' }, 500);
  const hora = horaColombia();
  const silencioAhora = hora >= 21 || hora < 6;
  let enviados = 0, omitidos = 0;
  const vencidas: string[] = [];
  for (const s of subs ?? []) {
    if (s.silencio && silencioAhora) { omitidos++; continue; }
    const payload = JSON.stringify({ titulo, cuerpo: s.privado ? undefined : cuerpo, privado: s.privado, url, tag: categoria });
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86_400, urgency: categoria === 'comunicados' ? 'normal' : 'low' });
      enviados++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) vencidas.push(s.id); else omitidos++;
    }
  }
  if (vencidas.length) await servidor.from('push_suscripciones').delete().in('id', vencidas);
  await servidor.from('envios_avisos').insert({ autor: sesion.user.id, categoria, destinatarios: enviados });
  return json({ enviados, omitidos, eliminadas: vencidas.length });
});
