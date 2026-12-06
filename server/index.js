import http from 'node:http';
import {isIP} from 'node:net';
import {readFile,readdir,realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {db} from './db.js';
import {token,digest,privateDigest,hashPassword,verifyPassword,canWrite,modules,validateRecord} from './security.js';
import {object,identifier,details,userInput,todayInBogota} from './validation.js';
const root=await realpath(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'));const notFoundPage=await readFile(path.join(root,'404.html'));const portalNotFoundPage=await readFile(path.join(root,'portal','not-found.html'));const migrationNames=(await readdir(new URL('./migrations/',import.meta.url))).filter(n=>/^\d+(?:_[a-z0-9_-]+)?\.sql$/i.test(n)).sort((a,b)=>Number(a.match(/^\d+/)[0])-Number(b.match(/^\d+/)[0])||a.localeCompare(b));if(!migrationNames.length)throw new Error('No hay migraciones de base de datos para validar el estado del servicio.');const port=Number(process.env.PORT||3000);const origin=process.env.APP_ORIGIN||`http://localhost:${port}`;
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT debe ser un puerto entre 1 y 65535.');
const listenHost=process.env.HOST||'127.0.0.1';
if(!['127.0.0.1','0.0.0.0'].includes(listenHost))throw new Error('HOST debe ser 127.0.0.1 o 0.0.0.0.');
const trustedProxyAddress=process.env.TRUSTED_PROXY_ADDRESS||'127.0.0.1';
if(process.env.NODE_ENV==='production'&&!isIP(trustedProxyAddress))throw new Error('TRUSTED_PROXY_ADDRESS debe ser una dirección IP válida en producción.');
const isLoopbackAddress=address=>address==='::1'||address==='127.0.0.1'||/^::ffff:127(?:\.\d{1,3}){3}$/i.test(address||'');
const maxInFlightRequests=Number(process.env.MAX_IN_FLIGHT_REQUESTS??100);
if(!Number.isInteger(maxInFlightRequests)||maxInFlightRequests<25||maxInFlightRequests>1000)throw new Error('MAX_IN_FLIGHT_REQUESTS debe ser un entero entre 25 y 1000.');
const demoRateLimitSecret='local-demo-rate-limit-secret-change-before-production-000000000000';
if(typeof process.env.RATE_LIMIT_SECRET!=='string'||process.env.RATE_LIMIT_SECRET.length<32)throw new Error('RATE_LIMIT_SECRET debe tener al menos 32 caracteres aleatorios.');
let configuredOrigin;try{configuredOrigin=new URL(origin);}catch{throw new Error('APP_ORIGIN debe ser un origen válido.');}
if(configuredOrigin.origin!==origin||configuredOrigin.username||configuredOrigin.password||configuredOrigin.pathname!=='/'||configuredOrigin.search||configuredOrigin.hash)throw new Error('APP_ORIGIN debe contener solo un origen, sin credenciales, ruta, consulta ni fragmento.');
if(process.env.NODE_ENV==='production'){
 if(configuredOrigin.protocol!=='https:')throw new Error('APP_ORIGIN debe ser un origen HTTPS válido en producción.');
 if(process.env.MIGRATION_DATABASE_URL)throw new Error('No proporciones MIGRATION_DATABASE_URL al proceso HTTP; úsala solo en db:migrate.');
 if(process.env.RATE_LIMIT_SECRET===demoRateLimitSecret)throw new Error('Configura un RATE_LIMIT_SECRET único para producción.');
}else if(configuredOrigin.protocol!=='http:'||!['localhost','127.0.0.1'].includes(configuredOrigin.hostname)||Number(configuredOrigin.port||80)!==port){
 throw new Error('En desarrollo, APP_ORIGIN debe ser http://localhost:<PORT> o http://127.0.0.1:<PORT> y coincidir con PORT.');
}
const dummy=await hashPassword(token());
let lastAuthDataCleanup=0,authDataCleanupPromise=null;
const healthChecks=new Map();let lastHealthCleanup=0,healthSnapshot=null,healthQueryPromise=null;const readinessFailureLogs=new Map(),healthCacheMs=2_000;
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
const fail=(status,message,extra={})=>{throw Object.assign(new Error(message),{status,...extra});};
const paginatedModules=new Set(['tareas','asistencia','comunicados','observaciones']);
const secureCookie=process.env.NODE_ENV==='production'?'; Secure':'';
const sessionCookieName=process.env.NODE_ENV==='production'?'__Host-bhs_session':'bhs_session',sessionCookiePrefix=sessionCookieName+'=';
const clearSessionCookie=res=>res.setHeader('Set-Cookie',`${sessionCookieName}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureCookie}`);
async function cleanupExpiredAuthData(){if(authDataCleanupPromise)return authDataCleanupPromise;if(Date.now()-lastAuthDataCleanup<60_000)return;authDataCleanupPromise=(async()=>{await db.query('DELETE FROM login_attempts WHERE expires_at<now()');await db.query('DELETE FROM sessions WHERE expires_at<now()');lastAuthDataCleanup=Date.now();})().finally(()=>{authDataCleanupPromise=null;});return authDataCleanupPromise;}
const authDataCleanupTimer=setInterval(()=>{cleanupExpiredAuthData().catch(error=>console.error('No se pudo limpiar datos de autenticación:',error.code||'internal'));},60_000);authDataCleanupTimer.unref();
async function body(req,allowForm=false){const type=req.headers['content-type']?.split(';',1)[0].trim().toLowerCase(),requestError=(status,message)=>Object.assign(new Error(message),{status,closeConnection:true});if(type!=='application/json'&&!(allowForm&&type==='application/x-www-form-urlencoded')){req.pause();fail(415,'Se requiere un formato de solicitud admitido.',{closeConnection:true});}if(Number(req.headers['content-length'])>16384){req.pause();fail(413,'Solicitud demasiado grande.',{closeConnection:true});}return new Promise((resolve,reject)=>{let chunks=[],length=0,settled=false;const cleanup=()=>{req.off('data',onData);req.off('end',onEnd);req.off('error',onError);req.off('aborted',onAborted);};const rejectOnce=error=>{if(settled)return;settled=true;cleanup();req.pause();reject(error);};const onData=chunk=>{length+=chunk.length;if(length>16384){chunks=[];rejectOnce(requestError(413,'Solicitud demasiado grande.'));return;}chunks.push(chunk);};const onEnd=()=>{if(settled)return;settled=true;cleanup();let parsed;try{const source=Buffer.concat(chunks).toString();parsed=type==='application/json'?JSON.parse(source):Object.fromEntries(new URLSearchParams(source));resolve(object(parsed));}catch(error){if(error instanceof SyntaxError)reject(requestError(400,type==='application/json'?'JSON inválido.':'Formulario inválido.'));else reject(error);}};const onError=()=>rejectOnce(requestError(400,'Solicitud interrumpida.'));const onAborted=()=>rejectOnce(requestError(400,'Solicitud interrumpida.'));req.on('data',onData);req.once('end',onEnd);req.once('error',onError);req.once('aborted',onAborted);});}
async function access(user,studentId){if(!studentId)return false;if(['admin','coordinacion','tesoreria'].includes(user.role))return !!(await db.query('SELECT id FROM students WHERE id=$1',[studentId])).rowCount;return !!(await db.query('SELECT 1 FROM student_access WHERE user_id=$1 AND student_id=$2',[user.id,studentId])).rowCount;}
async function lockActor(client,user){const actor=(await client.query('SELECT id,role,active FROM users WHERE id=$1 FOR SHARE',[user.id])).rows[0];if(!actor||!actor.active)fail(401,'Inicia sesión.');return actor;}
async function lockAccess(client,user,studentId){if(!studentId)return false;if(['admin','coordinacion','tesoreria'].includes(user.role))return !!(await client.query('SELECT id FROM students WHERE id=$1 FOR KEY SHARE',[studentId])).rowCount;return !!(await client.query('SELECT 1 FROM student_access WHERE user_id=$1 AND student_id=$2 FOR KEY SHARE',[user.id,studentId])).rowCount;}
async function visible(user,module,studentId=null,dateRange=null,gradeFilters=null,before=null,paged=false,recordId=null){if(module==='pagos'&&['docente','estudiante'].includes(user.role))fail(403,'Sin permiso financiero.');if(module!=='pagos'&&user.role==='tesoreria')fail(403,'Sin permiso académico.');const rowLimit=recordId?1:((module==='notas'&&studentId)||module==='pagos'||paged)?201:200;return (await db.query(`SELECT r.*,u.name AS author,(r.module='comunicados' AND EXISTS(SELECT 1 FROM receipts rc WHERE rc.record_id=r.id AND rc.user_id=$3)) AS read_confirmed,(r.module='tareas' AND EXISTS(SELECT 1 FROM submissions sub WHERE sub.task_id=r.id AND sub.student_id=r.student_id)) AS has_submission FROM records r JOIN users u ON u.id=r.author_id WHERE r.module=$1 AND (r.student_id IS NULL OR $2 OR EXISTS(SELECT 1 FROM student_access a WHERE a.student_id=r.student_id AND a.user_id=$3)) AND ($4::integer IS NULL OR r.student_id=$4::integer) AND ($6::text IS NULL OR ((r.metadata->>'date') >= $6 AND (r.metadata->>'date') < $7)) AND ($8::text IS NULL OR r.metadata->>'subject'=$8) AND ($9::text IS NULL OR r.metadata->>'period'=$9) AND ($10::integer IS NULL OR r.id<$10) AND ($11::integer IS NULL OR r.id=$11::integer) ORDER BY r.id DESC LIMIT $5`,[module,['admin','coordinacion','tesoreria'].includes(user.role),user.id,studentId,rowLimit,dateRange?.start??null,dateRange?.end??null,gradeFilters?.subject??null,gradeFilters?.period??null,before,recordId])).rows;}
const handleRequest=async(req,res)=>{
 const requestId=token().slice(0,24);res.setHeader('X-Request-ID',requestId);
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
 res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), display-capture=(), fullscreen=(self)');
 res.setHeader('Cross-Origin-Opener-Policy','same-origin');res.setHeader('Cross-Origin-Resource-Policy','same-origin');res.setHeader('X-Permitted-Cross-Domain-Policies','none');res.setHeader('X-DNS-Prefetch-Control','off');res.setHeader('Origin-Agent-Cluster','?1');
 if(process.env.NODE_ENV==='production')res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains');
 let pathname;
 try{
 const url=new URL(req.url,origin);pathname=url.pathname;
 const internalHealth=pathname==='/internal/health';
 if(internalHealth&&(req.method!=='GET'||!isLoopbackAddress(req.socket.remoteAddress)))fail(404,'Archivo no disponible.');
 if(internalHealth)pathname='/api/health';
 const isPortalPath=pathname==='/portal'||pathname.startsWith('/portal/'),isApiPath=pathname.startsWith('/api/');
 const portalPolicy="default-src 'self'; script-src 'self'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; style-src-elem 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; media-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types default";
 const publicPolicy="default-src 'self'; script-src 'self'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; style-src-elem 'self'; img-src 'self' data: blob: https://beverlyhillsschool.aule.co; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; media-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types default";
 res.setHeader('Content-Security-Policy',(isPortalPath||isApiPath?portalPolicy:publicPolicy)+(process.env.NODE_ENV==='production'?'; upgrade-insecure-requests':''));
 if(isPortalPath||isApiPath||pathname==='/404.html')res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
 if(isPortalPath||isApiPath)res.setHeader('Cache-Control','private, no-store');
 if(process.env.NODE_ENV==='production'&&!internalHealth&&(req.socket.remoteAddress!==trustedProxyAddress||req.headers['x-forwarded-proto']!=='https'))fail(400,'La solicitud debe llegar por HTTPS desde el proxy configurado.');
 if(pathname.startsWith('/api/')){
  if(!['GET','POST','PUT','DELETE'].includes(req.method))fail(405,'Método no permitido.');
  if(req.method!=='GET'&&req.headers.origin!==origin)fail(403,'Origen no permitido.');
  if(pathname==='/api/health'&&req.method==='GET'){
   // El endpoint es público para readiness checks, pero el chequeo consulta la BD.
   // Limitar su frecuencia por IP evita que un monitor defectuoso o abuso ocupe el pool.
   const address=internalHealth?req.socket.remoteAddress:process.env.NODE_ENV==='production'&&req.socket.remoteAddress===trustedProxyAddress?req.headers['x-real-ip']:req.socket.remoteAddress;
   if(typeof address!=='string'||!isIP(address))fail(503,'La conexión segura no pudo identificar al cliente.');
   const addressKey=privateDigest('health|'+address);
   const now=Date.now(),windowMs=60_000,maxChecks=30,maxTrackedIps=5_000;
   if(now-lastHealthCleanup>=60_000){lastHealthCleanup=now;for(const [ip,state] of healthChecks)if(now-state.startedAt>=windowMs)healthChecks.delete(ip);}
   const state=healthChecks.get(addressKey);
   if(state&&now-state.startedAt<windowMs&&state.count>=maxChecks)fail(429,'Verificación de estado limitada; intenta más tarde.',{retryAfter:Math.max(1,Math.ceil((windowMs-(now-state.startedAt))/1000))});
    if(!state||now-state.startedAt>=windowMs){if(healthChecks.size>=maxTrackedIps)healthChecks.delete(healthChecks.keys().next().value);healthChecks.set(addressKey,{startedAt:now,count:1});}else state.count++;
   let health=healthSnapshot&&now-healthSnapshot.checkedAt<healthCacheMs?healthSnapshot.value:null;
   if(!health){
    if(!healthQueryPromise)healthQueryPromise=db.query(`SELECT
    EXISTS(SELECT 1 FROM unnest($1::text[]) expected(name) WHERE NOT EXISTS(SELECT 1 FROM schema_migrations applied WHERE applied.name=expected.name)) AS pending_migrations,
    COALESCE((SELECT r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls OR EXISTS(SELECT 1 FROM pg_roles s WHERE (s.rolsuper OR s.rolcreatedb OR s.rolcreaterole OR s.rolreplication OR s.rolbypassrls) AND pg_has_role(r.rolname,s.oid,'MEMBER')) FROM pg_roles r WHERE r.rolname=current_user),true) AS elevated_role,
    has_schema_privilege(current_user,'public','CREATE') AS can_create_public,
    has_schema_privilege(current_user,'public','USAGE WITH GRANT OPTION') AS can_delegate_schema_usage,
    EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','S','v','m','f') AND pg_has_role(current_user,c.relowner,'MEMBER')) AS owns_public_objects,
    EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','f') AND (has_table_privilege(current_user,c.oid,'TRUNCATE') OR has_any_column_privilege(current_user,c.oid,'REFERENCES') OR has_table_privilege(current_user,c.oid,'TRIGGER') OR has_table_privilege(current_user,c.oid,'SELECT WITH GRANT OPTION') OR has_table_privilege(current_user,c.oid,'INSERT WITH GRANT OPTION') OR has_table_privilege(current_user,c.oid,'UPDATE WITH GRANT OPTION') OR has_table_privilege(current_user,c.oid,'DELETE WITH GRANT OPTION') OR has_any_column_privilege(current_user,c.oid,'SELECT WITH GRANT OPTION') OR has_any_column_privilege(current_user,c.oid,'INSERT WITH GRANT OPTION') OR has_any_column_privilege(current_user,c.oid,'UPDATE WITH GRANT OPTION') OR (c.relname IN ('users','students','receipts','submissions') AND has_table_privilege(current_user,c.oid,'DELETE')) OR (c.relname IN ('student_access','receipts') AND has_any_column_privilege(current_user,c.oid,'UPDATE')) OR CASE WHEN current_setting('server_version_num')::integer>=170000 THEN has_table_privilege(current_user,c.oid,'MAINTAIN') ELSE false END)) AS table_privilege_drift,
    (has_table_privilege(current_user,'public.sessions','UPDATE') OR EXISTS(SELECT 1 FROM pg_attribute a WHERE a.attrelid='public.sessions'::regclass AND a.attnum>0 AND NOT a.attisdropped AND a.attname<>'last_seen' AND has_column_privilege(current_user,a.attrelid,a.attnum,'UPDATE')) OR NOT has_column_privilege(current_user,'public.sessions','last_seen','UPDATE')) AS session_privilege_drift,
    EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='S' AND (has_sequence_privilege(current_user,c.oid,'SELECT') OR has_sequence_privilege(current_user,c.oid,'UPDATE') OR has_sequence_privilege(current_user,c.oid,'USAGE WITH GRANT OPTION'))) AS sequence_privilege_drift,
    (has_any_column_privilege(current_user,'public.audit','SELECT') OR has_any_column_privilege(current_user,'public.audit','UPDATE') OR has_table_privilege(current_user,'public.audit','DELETE') OR has_table_privilege(current_user,'public.audit','TRUNCATE') OR has_any_column_privilege(current_user,'public.audit','REFERENCES') OR has_table_privilege(current_user,'public.audit','TRIGGER') OR has_table_privilege(current_user,'public.audit','INSERT WITH GRANT OPTION') OR has_any_column_privilege(current_user,'public.audit','INSERT WITH GRANT OPTION') OR CASE WHEN current_setting('server_version_num')::integer>=170000 THEN has_table_privilege(current_user,'public.audit','MAINTAIN') ELSE false END) AS audit_privilege_drift,
    (has_table_privilege(current_user,'public.schema_migrations','DELETE') OR has_table_privilege(current_user,'public.schema_migrations','TRUNCATE') OR has_table_privilege(current_user,'public.schema_migrations','TRIGGER') OR has_any_column_privilege(current_user,'public.schema_migrations','REFERENCES') OR has_any_column_privilege(current_user,'public.schema_migrations','INSERT') OR has_any_column_privilege(current_user,'public.schema_migrations','UPDATE') OR has_table_privilege(current_user,'public.schema_migrations','SELECT WITH GRANT OPTION') OR has_any_column_privilege(current_user,'public.schema_migrations','SELECT WITH GRANT OPTION') OR CASE WHEN current_setting('server_version_num')::integer>=170000 THEN has_table_privilege(current_user,'public.schema_migrations','MAINTAIN') ELSE false END) AS migration_ledger_privilege_drift`,[migrationNames]).then(result=>{healthSnapshot={checkedAt:Date.now(),value:result.rows[0]};return healthSnapshot.value;}).finally(()=>{healthQueryPromise=null;});
    health=await healthQueryPromise;
   }
   const readinessUnavailable=reason=>{const time=Date.now(),lastLogged=readinessFailureLogs.get(reason)||0;if(time-lastLogged>=60_000){readinessFailureLogs.set(reason,time);console.error('Readiness no disponible',requestId,reason);}fail(503,'Servicio no disponible.',{retryAfter:5});};
   if(health.pending_migrations)readinessUnavailable('migraciones_pendientes');
   if(health.session_privilege_drift)readinessUnavailable('privilegios_sesion');
   if(process.env.NODE_ENV==='production'&&(health.elevated_role||health.can_create_public||health.can_delegate_schema_usage||health.owns_public_objects||health.table_privilege_drift||health.sequence_privilege_drift||health.audit_privilege_drift||health.migration_ledger_privilege_drift))readinessUnavailable('privilegios_runtime');
   return send(res,200,{ok:true});
  }
   if(pathname==='/api/auth/login'&&req.method==='POST'){
   const b=await body(req,true);if(typeof b.email!=='string'||typeof b.password!=='string'||b.email.length>254||b.password.length>128)fail(400,'Credenciales inválidas.');const email=b.email.trim().toLowerCase();
   await cleanupExpiredAuthData();
   const clientAddress=process.env.NODE_ENV==='production'&&req.socket.remoteAddress===trustedProxyAddress?req.headers['x-real-ip']:req.socket.remoteAddress;
   if(typeof clientAddress!=='string'||!isIP(clientAddress))fail(503,'La conexión segura no pudo identificar al cliente.');
   const key=privateDigest(clientAddress+'|'+email),ipKey=privateDigest(clientAddress+'|*');
   const recordAttempt="INSERT INTO login_attempts(key,attempts,expires_at) VALUES($1,1,now()+interval '15 minutes') ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN login_attempts.expires_at<now() THEN 1 ELSE login_attempts.attempts+1 END, expires_at=CASE WHEN login_attempts.expires_at<now() THEN now()+interval '15 minutes' ELSE login_attempts.expires_at END";
   const ipAttempts=await db.query(recordAttempt+' RETURNING attempts',[ipKey]);
   if(ipAttempts.rows[0].attempts>50)fail(429,'Espera 15 minutos antes de reintentar.',{retryAfter:900});
   const pairAttempts=await db.query(recordAttempt+' RETURNING attempts',[key]);
   if(pairAttempts.rows[0].attempts>10)fail(429,'Espera 15 minutos antes de reintentar.',{retryAfter:900});
   const authClient=await db.connect();let user,sid,csrf;try{await authClient.query('BEGIN');user=(await authClient.query('SELECT * FROM users WHERE email=$1 FOR SHARE',[email])).rows[0];const valid=await verifyPassword(b.password,user?.password_hash||dummy);if(!valid||!user?.active)fail(401,'Correo o contraseña incorrectos.');sid=token();csrf=token();await authClient.query('INSERT INTO sessions(id_hash,user_id,csrf,expires_at) VALUES($1,$2,$3,now()+interval \'8 hours\')',[digest(sid),user.id,csrf]);await authClient.query('DELETE FROM login_attempts WHERE key=ANY($1::text[])',[[key,ipKey]]);await authClient.query('COMMIT');}catch(e){await authClient.query('ROLLBACK');throw e;}finally{authClient.release();}
   res.setHeader('Set-Cookie',`${sessionCookieName}=${sid}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800${secureCookie}`);if(req.headers.accept?.includes('text/html')&&!req.headers.accept?.includes('application/json')){res.writeHead(303,{Location:'/portal/app.html'});return res.end();}return send(res,200,{csrf});
  }
  const sessionCookieValues=(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(sessionCookiePrefix)).map(x=>x.slice(sessionCookiePrefix.length));
  const sessionCookies=[...new Set(sessionCookieValues.filter(value=>/^[a-f0-9]{64}$/.test(value)))];
  if(!sessionCookies.length){if(sessionCookieValues.length)clearSessionCookie(res);fail(401,'Inicia sesión.');}
  const sessionHashes=sessionCookies.map(digest);
  const session=(await db.query(`SELECT s.*,u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id_hash=ANY($1::text[]) AND s.expires_at>now() AND s.last_seen>now()-interval '30 minutes' AND u.active ORDER BY array_position($1::text[],s.id_hash) LIMIT 1`,[sessionHashes])).rows[0];
  if(!session){clearSessionCookie(res);fail(401,'Inicia sesión.');}
  const sid=sessionCookies.find(value=>digest(value)===session.id_hash);
  await db.query("UPDATE sessions SET last_seen=now() WHERE id_hash=$1 AND last_seen<now()-interval '5 seconds'",[digest(sid)]);
  if(req.method!=='GET'&&req.headers['x-csrf-token']!==session.csrf)fail(403,'Token de formulario inválido.');
  if(pathname==='/api/me'&&req.method==='GET')return send(res,200,{user:{id:session.id,name:session.name,email:session.email,role:session.role},csrf:session.csrf,sessionExpiresAt:session.expires_at,modules:modules.filter(m=>(session.role!=='tesoreria'||m==='pagos')&&(!['docente','estudiante'].includes(session.role)||m!=='pagos')),writable:modules.filter(m=>canWrite(session.role,m))});
  if(pathname==='/api/auth/logout'&&req.method==='POST'){await db.query('DELETE FROM sessions WHERE id_hash=$1',[digest(sid)]);clearSessionCookie(res);return send(res,200,{ok:true});}
  if(pathname==='/api/auth/password'&&req.method==='POST'){const b=await body(req);if(typeof b.current!=='string'||typeof b.password!=='string'||b.password.length<12||b.password.length>128)fail(400,'Clave nueva de 12 a 128 caracteres requerida.');const c=await db.connect();try{await c.query('BEGIN');const current=(await c.query('SELECT password_hash,active FROM users WHERE id=$1 FOR UPDATE',[session.id])).rows[0];if(!current?.active)fail(401,'Inicia sesión.');if(!await verifyPassword(b.current,current.password_hash))fail(403,'Clave actual incorrecta.');await c.query('UPDATE users SET password_hash=$1 WHERE id=$2',[await hashPassword(b.password),session.id]);await c.query('DELETE FROM sessions WHERE user_id=$1',[session.id]);await c.query("INSERT INTO audit(user_id,action) VALUES($1,'CHANGE password')",[session.id]);await c.query('COMMIT');}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}clearSessionCookie(res);return send(res,200,{ok:true});}
  if(pathname==='/api/students'&&req.method==='GET')return send(res,200,(await db.query('SELECT id,name,grade,site FROM students s WHERE $1 OR EXISTS(SELECT 1 FROM student_access a WHERE a.student_id=s.id AND a.user_id=$2) ORDER BY id',[['admin','coordinacion','tesoreria'].includes(session.role),session.id])).rows);
  if(pathname==='/api/dashboard/tasks'&&req.method==='GET'){
   const c=await db.connect();try{await c.query('BEGIN');const actor=await lockActor(c,session);if(!['admin','coordinacion','docente','estudiante','acudiente'].includes(actor.role))fail(403,'Sin permiso académico.');
    const rows=await c.query(
     `SELECT r.id,r.title,r.student_id,r.metadata
      FROM records r
      WHERE r.module='tareas'
        AND (r.student_id IS NULL OR $2::boolean OR EXISTS(SELECT 1 FROM student_access a WHERE a.student_id=r.student_id AND a.user_id=$3))
        AND CASE
          WHEN (r.metadata->>'due') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' THEN
            CASE
              WHEN substring(r.metadata->>'due',6,2)='02' THEN
                substring(r.metadata->>'due',9,2)::integer <= CASE
                  WHEN substring(r.metadata->>'due',1,4)::integer%400=0 OR (substring(r.metadata->>'due',1,4)::integer%4=0 AND substring(r.metadata->>'due',1,4)::integer%100<>0) THEN 29
                  ELSE 28
                END
              WHEN substring(r.metadata->>'due',6,2) IN ('04','06','09','11') THEN substring(r.metadata->>'due',9,2)::integer<=30
              ELSE true
            END
          ELSE false
        END
        AND r.metadata->>'due'>=$1
      ORDER BY r.metadata->>'due' ASC,r.id DESC
      LIMIT 3`,
     [todayInBogota(),['admin','coordinacion'].includes(actor.role),actor.id]
    );
   await c.query('COMMIT');return send(res,200,rows.rows);
   }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
  }
  if(pathname==='/api/students'&&req.method==='POST'){
   if(session.role!=='admin')fail(403,'Solo administración.');const b=await body(req);
   if(typeof b.name!=='string'||b.name.trim().length<3||b.name.length>120||typeof b.grade!=='string'||!b.grade.trim()||b.grade.length>40||typeof b.site!=='string'||!b.site.trim()||b.site.length>80)fail(400,'Nombre, grado y sede válidos requeridos.');
   const uid=b.userId?identifier(b.userId):null,c=await db.connect();try{await c.query('BEGIN');const actor=await lockActor(c,session);if(actor.role!=='admin')fail(403,'Solo administración.');
    if(uid&&!(await c.query("SELECT id FROM users WHERE id=$1 AND role='estudiante' FOR UPDATE",[uid])).rowCount)fail(400,'La cuenta debe tener rol estudiante.');
    const created=(await c.query('INSERT INTO students(name,grade,site,user_id) VALUES($1,$2,$3,$4) RETURNING id',[b.name.trim(),b.grade.trim(),b.site.trim(),uid])).rows[0];
    if(uid)await c.query('INSERT INTO student_access VALUES($1,$2)',[uid,created.id]);
    await c.query('INSERT INTO audit(user_id,action) VALUES($1,$2)',[actor.id,'CREATE student '+created.id]);await c.query('COMMIT');return send(res,201,{id:created.id});
   }catch(e){await c.query('ROLLBACK');if(e.code==='23505')fail(409,'Esa cuenta ya está vinculada a un estudiante.');throw e;}finally{c.release();}
  }
  if(pathname==='/api/users'&&req.method==='GET'){if(session.role!=='admin')fail(403,'Solo administración.');return send(res,200,(await db.query('SELECT id,name,email,role,active FROM users ORDER BY id')).rows);}
  const userRoute=pathname.match(/^\/api\/users(?:\/(\d+))?$/);
  if(userRoute&&['POST','PUT'].includes(req.method)){
   if(session.role!=='admin')fail(403,'Solo administración.');
   const id=userRoute[1]?identifier(userRoute[1]):null;
   if((req.method==='POST'&&id)||(req.method==='PUT'&&!id))fail(405,'Operación inválida.');
   const b=userInput(await body(req),!id);
   if(id===session.id&&(!b.active||b.role!=='admin'))fail(400,'No puedes desactivar tu cuenta ni retirarte la administración.');
   const c=await db.connect();try{await c.query('BEGIN');let result,changedFields=[];
    // Serialize administrator changes so two requests cannot remove the last administrator.
    await c.query('SELECT pg_advisory_xact_lock(48273620)');const actor=await lockActor(c,session);if(actor.role!=='admin')fail(403,'Solo administración.');
    if(id){const old=(await c.query('SELECT * FROM users WHERE id=$1 FOR UPDATE',[id])).rows[0];if(!old)fail(404,'Usuario inexistente.');
     if(old.role==='admin'&&old.active&&(b.role!=='admin'||!b.active)&&(await c.query("SELECT id FROM users WHERE role='admin' AND active")).rowCount<=1)fail(409,'Debe quedar un administrador activo.');
     if(old.role!==b.role&&(await c.query('SELECT 1 FROM student_access WHERE user_id=$1',[id])).rowCount)fail(409,'Retira las asignaciones antes de cambiar el rol.');
     changedFields=[...(old.name!==b.name?['name']:[]),...(old.email!==b.email?['email']:[]),...(old.role!==b.role?['role']:[]),...(old.active!==b.active?['active']:[]),...(b.password?['password']:[])];
     result=await c.query('UPDATE users SET name=$1,email=$2,role=$3,active=$4,password_hash=coalesce($5,password_hash) WHERE id=$6 RETURNING id',[b.name,b.email,b.role,b.active,b.password?await hashPassword(b.password):null,id]);
     await c.query('DELETE FROM sessions WHERE user_id=$1',[id]);
    }else result=await c.query('INSERT INTO users(name,email,role,active,password_hash) VALUES($1,$2,$3,$4,$5) RETURNING id',[b.name,b.email,b.role,b.active,await hashPassword(b.password)]);
    const action=id?`UPDATE user ${result.rows[0].id} fields ${changedFields.join(',')||'none'}`:`CREATE user ${result.rows[0].id}`;
    await c.query('INSERT INTO audit(user_id,action) VALUES($1,$2)',[actor.id,action]);await c.query('COMMIT');return send(res,200,{ok:true,id:result.rows[0].id});
   }catch(e){await c.query('ROLLBACK');if(e.code==='23505')fail(409,'Ese correo ya está registrado.');throw e;}finally{c.release();}
  }
  if(pathname==='/api/assignments'&&req.method==='GET'){if(session.role!=='admin')fail(403,'Solo administración.');return send(res,200,(await db.query('SELECT a.user_id,a.student_id,u.name AS user_name,u.role AS user_role,s.name AS student_name FROM student_access a JOIN users u ON u.id=a.user_id JOIN students s ON s.id=a.student_id ORDER BY a.user_id,a.student_id')).rows);}
  if(pathname==='/api/assignments'&&['POST','DELETE'].includes(req.method)){
   if(session.role!=='admin')fail(403,'Solo administración.');const b=await body(req),uid=identifier(b.userId),stid=identifier(b.studentId);
   const c=await db.connect();try{await c.query('BEGIN');const actor=await lockActor(c,session);if(actor.role!=='admin')fail(403,'Solo administración.');const target=(await c.query('SELECT role FROM users WHERE id=$1 FOR UPDATE',[uid])).rows[0];if(!target||!['docente','estudiante','acudiente'].includes(target.role))fail(400,'Usuario sin rol asignable.');
    const student=(await c.query('SELECT id,user_id FROM students WHERE id=$1 FOR UPDATE',[stid])).rows[0];if(!student)fail(404,'Estudiante inexistente.');
    let changed=false;
    if(req.method==='POST'){if(target.role==='estudiante'&&(await c.query('SELECT 1 FROM student_access WHERE user_id=$1 AND student_id<>$2',[uid,stid])).rowCount)fail(409,'Un estudiante solo puede estar vinculado a un perfil.');if(target.role==='estudiante'&&Number(student.user_id)!==uid){if(student.user_id!==null)fail(400,'La cuenta no corresponde a ese estudiante.');if((await c.query('SELECT 1 FROM students WHERE user_id=$1 AND id<>$2',[uid,stid])).rowCount)fail(409,'La cuenta ya está vinculada a otro perfil.');const claimed=await c.query('UPDATE students SET user_id=$1 WHERE id=$2 AND user_id IS NULL',[uid,stid]);if(!claimed.rowCount)fail(409,'El perfil fue vinculado a otra cuenta. Recarga las asignaciones.');}changed=(await c.query('INSERT INTO student_access VALUES($1,$2) ON CONFLICT DO NOTHING',[uid,stid])).rowCount>0;}
    else {changed=(await c.query('DELETE FROM student_access WHERE user_id=$1 AND student_id=$2',[uid,stid])).rowCount>0;if(changed&&target.role==='estudiante'&&Number(student.user_id)===uid)await c.query('UPDATE students SET user_id=NULL WHERE id=$1 AND user_id=$2',[stid,uid]);}
    if(changed){await c.query('DELETE FROM sessions WHERE user_id=$1',[uid]);await c.query('INSERT INTO audit(user_id,action) VALUES($1,$2)',[actor.id,`${req.method} assignment user ${uid} student ${stid}`]);}await c.query('COMMIT');return send(res,200,{ok:true,changed});
   }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
  }
  if(pathname==='/api/audit'&&req.method==='GET'){if(session.role!=='admin')fail(403,'Solo administración.');let before=null;if(url.searchParams.has('before')){const raw=url.searchParams.get('before');if(!/^[1-9]\d{0,19}$/.test(raw)||!Number.isSafeInteger(Number(raw)))fail(400,'Cursor de auditoría inválido.');before=Number(raw);}const page=(await db.query('SELECT a.id,a.action,a.record_id,a.created_at,u.name FROM audit a LEFT JOIN users u ON u.id=a.user_id WHERE ($1::bigint IS NULL OR a.id<$1) ORDER BY a.id DESC LIMIT 201',[before])).rows;const items=page.slice(0,200);return send(res,200,{items,hasMore:page.length>200,nextBefore:page.length>200?items.at(-1)?.id??null:null});}
  const match=pathname.match(/^\/api\/records\/([a-z]+)(?:\/(\d+))?(?:\/(read|submit))?$/);
  if(match){const [,module,id,action]=match;if(!modules.includes(module))fail(404,'Módulo desconocido.');const cursorPaging=req.method==='GET'&&!id&&paginatedModules.has(module)&&url.searchParams.get('paged')==='1';if(req.method==='GET'&&!id&&paginatedModules.has(module)&&url.searchParams.has('paged')&&!cursorPaging)fail(400,'Solicitud de paginación inválida.');let before=null;if(cursorPaging&&url.searchParams.has('before')){const rawBefore=url.searchParams.get('before');if(!/^[1-9]\d{0,9}$/.test(rawBefore)||Number(rawBefore)>2147483647)fail(400,'Cursor de registros inválido.');before=Number(rawBefore);}let records;if(req.method==='GET'&&!id&&module==='notas'&&(url.searchParams.has('studentId')||url.searchParams.has('subject')||url.searchParams.has('period'))){if(!url.searchParams.has('studentId'))fail(400,'Estudiante requerido para consultar calificaciones.');const studentId=identifier(url.searchParams.get('studentId'));if(!(await access(session,studentId)))fail(403,'Estudiante no autorizado.');let subject=null,period=null;if(url.searchParams.has('subject')){subject=url.searchParams.get('subject').trim();if(!subject||subject.length>80)fail(400,'Materia de 1 a 80 caracteres requerida.');}if(url.searchParams.has('period')){period=url.searchParams.get('period');if(!/^[1-4]$/.test(period))fail(400,'Periodo inválido.');}records=await visible(session,module,studentId,null,{subject,period});}else if(req.method==='GET'&&!id&&module==='asistencia'&&(url.searchParams.has('studentId')||url.searchParams.has('month'))){const studentId=url.searchParams.has('studentId')?identifier(url.searchParams.get('studentId')):null;if(studentId&&!(await access(session,studentId)))fail(403,'Estudiante no autorizado.');let dateRange=null;if(url.searchParams.has('month')){const month=url.searchParams.get('month');if(typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))fail(400,'Mes de asistencia inválido.');const [year,monthNumber]=month.split('-').map(Number);const nextYear=monthNumber===12?year+1:year;const nextMonth=monthNumber===12?1:monthNumber+1;dateRange={start:month+'-01',end:String(nextYear).padStart(4,'0')+'-'+String(nextMonth).padStart(2,'0')+'-01'};}records=await visible(session,module,studentId,dateRange,null,before,cursorPaging);}else if(req.method==='GET'&&!id&&module==='pagos'){let before=null;const rawBefore=url.searchParams.get('before');if(rawBefore!==null){if(!/^[1-9]\d{0,9}$/.test(rawBefore)||Number(rawBefore)>2147483647)fail(400,'Cursor de pagos inválido.');before=Number(rawBefore);}const page=await visible(session,module,null,null,null,before),items=page.slice(0,200);return send(res,200,{items,hasMore:page.length>200,nextBefore:page.length>200?items.at(-1)?.id??null:null});}else records=await visible(session,module,null,null,null,before,cursorPaging,id?identifier(id):null);
   if(req.method==='GET'&&!id){if(cursorPaging){const items=records.slice(0,200);return send(res,200,{items,hasMore:records.length>200,nextBefore:records.length>200?items.at(-1)?.id??null:null});}return send(res,200,records);}
   const current=id?records.find(r=>r.id===Number(id)):null;if(id&&!current)fail(404,'Registro no disponible.');
   if(action==='read'&&req.method==='POST'){
    if(module!=='comunicados')fail(400,'Solo los comunicados permiten confirmar lectura.');
    const c=await db.connect();try{await c.query('BEGIN');const actor=await lockActor(c,session);if(actor.role==='tesoreria')fail(403,'Sin permiso académico.');const notice=(await c.query("SELECT student_id FROM records WHERE id=$1 AND module='comunicados' FOR SHARE",[id])).rows[0];if(!notice)fail(404,'Registro no disponible.');if(notice.student_id!==null&&!await lockAccess(c,actor,notice.student_id))fail(404,'Registro no disponible.');const receipt=await c.query('INSERT INTO receipts(user_id,record_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING record_id',[actor.id,id]);if(receipt.rowCount)await c.query('INSERT INTO audit(user_id,action,record_id) VALUES($1,$2,$3)',[actor.id,'READ comunicados',id]);await c.query('COMMIT');return send(res,200,{ok:true});}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
   }
   if(action==='submit'&&req.method==='GET'){if(module!=='tareas')fail(400,'Solo tareas.');const c=await db.connect();try{await c.query('BEGIN');const actor=await lockActor(c,session);if(actor.role==='tesoreria')fail(403,'Sin permiso académico.');const task=(await c.query("SELECT student_id FROM records WHERE id=$1 AND module='tareas' FOR SHARE",[id])).rows[0];if(!task||Number(task.student_id)!==Number(current.student_id)||!await lockAccess(c,actor,task.student_id))fail(404,'Registro no disponible.');const rows=(await c.query('SELECT content,created_at,updated_at FROM submissions WHERE task_id=$1 AND student_id=$2',[id,task.student_id])).rows;await c.query('COMMIT');return send(res,200,rows);}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
   if(action==='submit'&&req.method==='POST'){if(module!=='tareas'||session.role!=='estudiante')fail(403,'Solo el estudiante entrega su tarea.');const b=await body(req);if(typeof b.content!=='string'||!b.content.trim()||b.content.length>4000)fail(400,'Entrega de 1 a 4000 caracteres.');const c=await db.connect();try{await c.query('BEGIN');const actor=await lockActor(c,session);if(actor.role!=='estudiante')fail(403,'Solo el estudiante entrega su tarea.');const task=(await c.query("SELECT student_id FROM records WHERE id=$1 AND module='tareas' FOR UPDATE",[id])).rows[0];if(!task||Number(task.student_id)!==Number(current.student_id))fail(409,'La tarea cambió de estudiante. Recarga la lista antes de entregar.');if(!await lockAccess(c,actor,task.student_id))fail(403,'Ya no tienes acceso al perfil asignado a esta tarea.');await c.query('INSERT INTO submissions(student_id,task_id,content) VALUES($1,$2,$3) ON CONFLICT(student_id,task_id) DO UPDATE SET content=excluded.content,updated_at=now()',[task.student_id,id,b.content.trim()]);await c.query('INSERT INTO audit(user_id,action,record_id) VALUES($1,$2,$3)',[actor.id,'SUBMIT tarea',id]);await c.query('COMMIT');return send(res,200,{ok:true});}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
   if(action)fail(405,'Acción no permitida.');
   if(!canWrite(session.role,module))fail(403,'No puedes modificar este módulo.');
   if(!['POST','PUT','DELETE'].includes(req.method)||(req.method==='POST'&&id)||(req.method!=='POST'&&!id))fail(405,'Operación no permitida.');
   const payload=req.method==='DELETE'?null:await body(req);let data;
   try{data=payload?validateRecord(payload):null;}catch(e){fail(400,e.message);}
   const metadata=data?details(module,payload.metadata):{};
   if(req.method==='PUT'&&(!Number.isInteger(payload.version)||payload.version<1))fail(400,'Versión requerida para editar.');
   if(data&&!(module==='comunicados'&&data.studentId===null)&&!await access(session,data.studentId))fail(403,'Estudiante no autorizado.');
   const c=await db.connect();try{await c.query('BEGIN');const actor=await lockActor(c,session);if(!canWrite(actor.role,module))fail(403,'No puedes modificar este módulo.');let lockedStudentId=null;if(req.method!=='POST'){const locked=(await c.query('SELECT student_id FROM records WHERE id=$1 AND module=$2 FOR UPDATE',[id,module])).rows[0];if(!locked)fail(404,'Registro no disponible.');lockedStudentId=locked.student_id;if(lockedStudentId!==null&&!await lockAccess(c,actor,lockedStudentId))fail(403,'Estudiante no autorizado.');}if(data&&!(module==='comunicados'&&data.studentId===null)&&!await lockAccess(c,actor,data.studentId))fail(403,'Estudiante no autorizado.');let result;
    if(req.method==='POST')result=await c.query('INSERT INTO records(module,student_id,title,detail,author_id,metadata) VALUES($1,$2,$3,$4,$5,$6) RETURNING id',[module,data.studentId,data.title,data.detail,actor.id,metadata]);
    if(req.method==='PUT'&&module==='tareas'&&Number(data.studentId)!==Number(current.student_id)){const locked=(await c.query("SELECT student_id FROM records WHERE id=$1 AND module='tareas' FOR UPDATE",[id])).rows[0];if(!locked||Number(locked.student_id)!==Number(current.student_id))fail(409,'La tarea cambió mientras la editabas. Recarga e inténtalo de nuevo.');if((await c.query('SELECT 1 FROM submissions WHERE task_id=$1 LIMIT 1',[id])).rowCount)fail(409,'No puedes cambiar el estudiante de una tarea que ya tiene entregas. Crea otra tarea para el nuevo perfil.');}
if(req.method==='PUT')result=await c.query('UPDATE records SET title=$1,detail=$2,student_id=$3,metadata=$4,version=version+1,updated_at=now() WHERE id=$5 AND version=$6 RETURNING id',[data.title,data.detail,data.studentId,metadata,id,payload.version]);
    if(req.method==='DELETE')result=await c.query('DELETE FROM records WHERE id=$1 RETURNING id',[id]);
    if(!result.rowCount)fail(409,'Otro usuario modificó el registro. Recarga los datos antes de editar.');
    await c.query('INSERT INTO audit(user_id,action,record_id) VALUES($1,$2,$3)',[actor.id,req.method+' '+module,result.rows[0].id]);await c.query('COMMIT');return send(res,200,{ok:true,id:result.rows[0].id});
   }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
  }
  fail(404,'Ruta inexistente.');
 }
 if(req.method!=='GET'&&req.method!=='HEAD')fail(405,'Método no permitido.');
 if(pathname==='/portal'||pathname==='/portal/'){res.writeHead(308,{'Location':'/portal/index.html','Cache-Control':'no-store'});return res.end();}
 let file;try{file=decodeURIComponent(pathname==='/'?'/index.html':pathname);}catch{fail(400,'Ruta inválida.');}
 if(!/^\/(?:index\.html|404\.html|privacidad\.html|admisiones\.html|nosotros\.html|galeria\.html|noticias\.html|(?:assets|css|js|public|academica|admisiones|nosotros|portal)\/[a-zA-Z0-9_./-]+)$/.test(file)||file.includes('..'))fail(404,'Archivo no disponible.');
 const ext=path.extname(file);const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
 if(!types[ext])fail(404,'Archivo no disponible.');
 if(file.startsWith('/portal/')&&!/^\/portal\/(?:index\.html|app\.html|not-found\.html|live\.js|file-protocol\.js|grades-view\.js|academic-fields\.js|manage-users\.js|live\.css|portal-fonts\.css)$/.test(file))fail(404,'Recurso legado no disponible.');
 const candidate=path.resolve(root,`.${file}`);if(candidate!==root&&!candidate.startsWith(root+path.sep))fail(404,'Archivo no disponible.');const resolved=await realpath(candidate);const samePath=process.platform==='win32'?resolved.toLocaleLowerCase('en-US')===candidate.toLocaleLowerCase('en-US'):resolved===candidate;if(!samePath)fail(404,'Archivo no disponible.');const data=await readFile(resolved);res.setHeader('Cache-Control',isPortalPath?'private, no-store':'public, max-age=300');res.writeHead(200,{'Content-Type':types[ext]});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){if(res.destroyed)return;const status=e.status||(e.code==='ENOENT'?404:503);if(e.closeConnection)res.setHeader('Connection','close');if(e.retryAfter)res.setHeader('Retry-After',String(e.retryAfter));if(!e.status&&e.code!=='ENOENT')console.error('Error interno',requestId,e.code||'internal');const wantsHtml=req.headers.accept?.includes('text/html')&&!req.headers.accept?.includes('application/json');const portalRoute=pathname==='/portal'||pathname?.startsWith('/portal/');if(status===404&&wantsHtml&&!pathname?.startsWith('/api/')&&(req.method==='GET'||req.method==='HEAD')){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive'});res.end(req.method==='HEAD'?undefined:portalRoute?portalNotFoundPage:notFoundPage);return;}if(pathname==='/api/auth/login'&&req.method==='POST'&&wantsHtml){const message=status===401?'Correo o contraseña incorrectos.':status===429?'Espera 15 minutos antes de reintentar.':status===503?'El portal no está disponible temporalmente. Inténtalo más tarde.':'No se pudo iniciar sesión. Revisa los datos e inténtalo de nuevo.';res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(`<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Acceso · Portal BHS</title><link rel="stylesheet" href="/portal/live.css"></head><body><header><h1>Portal BHS</h1></header><main class="login"><h2>No se pudo iniciar sesión</h2><p role="alert">${message}</p><a href="/portal/index.html">Volver al acceso</a></main></body></html>`);return;}const errorMessage=e.status?e.message:status===404?'Archivo no disponible.':'Servicio temporalmente no disponible. Intenta más tarde.';return send(res,status,{error:errorMessage,...(status>=500?{requestId}: {})});}
};
let inFlightRequests=0;
const server=http.createServer({maxHeaderSize:16*1024},(req,res)=>{
 if(inFlightRequests>=maxInFlightRequests){const requestId=token().slice(0,24);res.setHeader('X-Request-ID',requestId);res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('Cache-Control','no-store');res.setHeader('Retry-After','1');res.setHeader('Connection','close');return send(res,503,{error:'Servicio ocupado. Intenta de nuevo.',requestId});}
 inFlightRequests++;
 let handlerDone=false,responseDone=false,released=false;const release=()=>{if(handlerDone&&responseDone&&!released){released=true;inFlightRequests--;}};const responseFinished=()=>{responseDone=true;release();};res.once('finish',responseFinished);res.once('close',responseFinished);
 void handleRequest(req,res).then(()=>{handlerDone=true;release();},error=>{console.error('Error no controlado en solicitud',res.getHeader('X-Request-ID')||'sin-id',error.code||'internal');try{if(!res.destroyed&&!res.headersSent)send(res,503,{error:'Servicio temporalmente no disponible.',requestId:res.getHeader('X-Request-ID')});else if(!res.destroyed)res.destroy();}finally{handlerDone=true;release();}});
});
server.maxHeadersCount=100;server.keepAliveTimeout=5_000;server.maxRequestsPerSocket=1_000;server.timeout=60_000;server.requestTimeout=120_000;server.headersTimeout=60_000;server.on('timeout',socket=>socket.destroy());
// El portal local no se expone a la red; en producción el proxy HTTPS vive en el mismo host.
let shuttingDown=false;const shutdown=()=>{if(shuttingDown)return;shuttingDown=true;clearInterval(authDataCleanupTimer);const forceTimer=setTimeout(()=>{console.error('Tiempo de cierre agotado; se fuerzan las conexiones HTTP restantes.');server.closeAllConnections();process.exit(1);},20_000);forceTimer.unref();server.close(async error=>{if(error){console.error('No se pudo cerrar el servidor limpiamente.');process.exitCode=1;}try{if(authDataCleanupPromise)await authDataCleanupPromise;}catch{console.error('La limpieza de autenticación no terminó antes del cierre.');process.exitCode=1;}try{await db.end();}catch{console.error('No se pudo cerrar el pool de PostgreSQL.');process.exitCode=1;}finally{clearTimeout(forceTimer);}});};
server.on('error',error=>{console.error('Error del servidor HTTP:',error.code||'internal');process.exitCode=1;shutdown();});
process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
server.listen(port,listenHost,()=>console.log(`Portal: ${origin} (escucha en ${listenHost})`));
