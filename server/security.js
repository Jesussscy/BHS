import {randomBytes,scrypt as derive,timingSafeEqual,createHash,createHmac} from 'node:crypto';
import {promisify} from 'node:util';
import {hasNullByte} from './validation.js';
import {createConcurrencyGate} from './concurrency.js';
const deriveAsync=promisify(derive);
// Compartido por login, cambios de clave, administración y bootstrap.
const runDerivation=createConcurrencyGate(8,24,()=>Object.assign(new Error('Servicio ocupado. Intenta de nuevo.'),{status:503,retryAfter:1}));
const scrypt=(...args)=>runDerivation(()=>deriveAsync(...args));
export const token=()=>randomBytes(32).toString('hex');
export const digest=value=>createHash('sha256').update(value).digest('hex');
// HMAC evita que una filtración de login_attempts permita probar diccionarios
// de correos/IP sin conocer también el secreto de configuración del servidor.
export const privateDigest=value=>createHmac('sha256',process.env.RATE_LIMIT_SECRET).update(value).digest('hex');
export async function hashPassword(value){const salt=token();return salt+':'+(await scrypt(value,salt,64)).toString('hex');}
export async function verifyPassword(value,stored){const parts=typeof stored==='string'?stored.split(':'):[];const [salt,hash,...extra]=parts;const valid=extra.length===0&&/^[a-f0-9]{64}$/.test(salt||'')&&/^[a-f0-9]{128}$/.test(hash||'');const actual=await scrypt(value,valid?salt:'0'.repeat(64),64);const expected=valid?Buffer.from(hash,'hex'):Buffer.alloc(64);return valid&&timingSafeEqual(actual,expected);}
export const roles=['acudiente','estudiante','docente','coordinacion','admin','tesoreria'];
export const modules=['notas','tareas','asistencia','comunicados','observaciones','pagos'];
export function sessionCookieConfig(environment){const production=environment==='production';return {name:production?'__Host-bhs_session':'bhs_session',secureAttribute:production?'; Secure':''};}
export function readableModules(role){if(role==='tesoreria')return ['pagos'];if(['docente','estudiante'].includes(role))return modules.filter(module=>module!=='pagos');if(['admin','coordinacion','acudiente'].includes(role))return [...modules];return [];}
export function canWrite(role,module){return modules.includes(module)&&(role==='admin'||(role==='coordinacion'&&module!=='pagos')||(role==='docente'&&['notas','tareas','asistencia','observaciones'].includes(module))||(role==='tesoreria'&&module==='pagos'));}
export function validateRecord(body,editing=false){if(!body||typeof body!=='object'||Array.isArray(body))throw new Error('Se requiere un objeto de registro.');const allowed=editing?['title','detail','studentId','metadata','version']:['title','detail','studentId','metadata'];if(Object.keys(body).some(key=>!allowed.includes(key)))throw new Error('Campo de registro no permitido.');if(typeof body.title!=='string'||hasNullByte(body.title)||body.title.trim().length<3||body.title.length>160||typeof body.detail!=='string'||hasNullByte(body.detail)||body.detail.length>4000)throw new Error('Título de 3 a 160 caracteres y detalle de hasta 4000 caracteres requeridos.');if(body.studentId!=null&&!/^[1-9]\d{0,8}$/.test(String(body.studentId)))throw new Error('Estudiante inválido.');return {title:body.title.trim(),detail:body.detail.trim(),studentId:body.studentId??null};}
