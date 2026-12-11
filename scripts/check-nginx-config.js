import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function inspectNginxConfig(config) {
  const failures = [];
  const required = [
    ['IP enviada al backend debe reemplazarse con la IP del peer', /proxy_set_header\s+X-Forwarded-For\s+\$remote_addr\s*;/],
    ['El protocolo reenviado debe derivarse de TLS del proxy', /proxy_set_header\s+X-Forwarded-Proto\s+\$scheme\s*;/],
    ['El backend debe escuchar solo en loopback', /proxy_pass\s+http:\/\/127\.0\.0\.1:3000\s*;/],
    ['La API no debe usar caché proxy', /proxy_cache\s+off\s*;/],
    ['No deben habilitarse protocolos TLS obsoletos', /ssl_protocols\s+TLSv1\.2\s+TLSv1\.3\s*;/],
    ['Nginx no debe revelar su versión', /server_tokens\s+off\s*;/],
    ['HSTS debe aplicarse en respuestas HTTPS', /add_header\s+Strict-Transport-Security\s+"max-age=31536000"\s+always\s*;/],
    ['El cuerpo HTTP debe limitarse a 16 KiB', /client_max_body_size\s+16k\s*;/],
    ['La recepción del encabezado debe tener timeout', /client_header_timeout\s+15s\s*;/],
    ['La recepción del cuerpo debe tener timeout', /client_body_timeout\s+15s\s*;/],
    ['La escritura de respuesta debe tener timeout', /send_timeout\s+30s\s*;/],
    ['Los logs deben registrar una ruta sin query ni contenido de solicitud', /log_format\s+bhs_safe\s+'[^']*\$request_method\s+\$uri\s+\$server_protocol[^']*'\s*;/],
    ['El formato de acceso seguro debe estar habilitado', /access_log\s+\/var\/log\/nginx\/access\.log\s+bhs_safe\s*;/],
  ];
  for (const [message, pattern] of required) if (!pattern.test(config)) failures.push(message);
  if (!/limit_req_zone\s+\$binary_remote_addr\s+zone=bhs_login:10m\s+rate=10r\/s\s*;/.test(config)) {
    failures.push('El limitador de login debe usar una zona por IP del peer');
  }
  if (!/limit_req_status\s+429\s*;/.test(config)) failures.push('El limitador debe devolver 429 al exceder la cuota');
  const loginBlock = config.match(/location\s*=\s*\/api\/auth\/login\s*\{([^}]*)\}/)?.[1] || '';
  if (!/limit_req\s+zone=bhs_login\s+burst=100\s+nodelay\s*;/.test(loginBlock)) {
    failures.push('La ruta de login debe aplicar el limitador de intentos de Nginx');
  }
  const healthBlock = config.match(/location\s*=\s*\/internal\/health\s*\{([^}]*)\}/)?.[1] || '';
  if (!/\breturn\s+404\s*;/.test(healthBlock) || /\bproxy_pass\b/.test(healthBlock)) {
    failures.push('Health interno debe denegarse públicamente');
  }
  if (/proxy_set_header\s+X-Forwarded-For\s+\$proxy_add_x_forwarded_for\s*;/i.test(config)) {
    failures.push('No se debe añadir una cadena X-Forwarded-For potencialmente controlada por el cliente');
  }
  if (/proxy_set_header\s+X-Forwarded-Proto\s+\$http_/i.test(config)) {
    failures.push('El protocolo reenviado no debe derivarse de encabezados del cliente');
  }
  const safeLogFormat = config.match(/log_format\s+bhs_safe\s+'([^']*)'\s*;/)?.[1] || '';
  if (/\$(?:request_uri|request|args|http_referer|request_body)\b/i.test(safeLogFormat)) {
    failures.push('El log no debe guardar query string, Referer ni cuerpo de solicitudes');
  }
  return failures;
}

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'deploy', 'nginx-portal.conf.example');
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const failures = inspectNginxConfig(await readFile(file, 'utf8'));
  if (failures.length) {
    console.error('Configuración Nginx de ejemplo requiere revisión:');
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
  } else {
    console.log('La configuración Nginx conserva los controles críticos de proxy.');
  }
}
