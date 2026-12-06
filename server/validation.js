export function invalid(message){throw Object.assign(new Error(message),{status:400});}
export function object(value){if(!value||typeof value!=='object'||Array.isArray(value))invalid('Se requiere un objeto JSON.');return value;}
export function identifier(value){if(!/^[1-9]\d{0,8}$/.test(String(value)))invalid('Identificador inválido.');return Number(value);}
export function text(value,label,max=160){if(typeof value!=='string'||!value.trim()||value.trim().length>max)invalid(`${label}: entre 1 y ${max} caracteres.`);return value.trim();}
function date(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)invalid('Fecha inválida.');return value;}
function numeric(value,label){if((typeof value!=='number'&&typeof value!=='string')||(typeof value==='string'&&!value.trim()))invalid(`${label} debe ser numérico.`);const result=Number(value);if(!Number.isFinite(result))invalid(`${label} debe ser numérico.`);return result;}
export function todayInBogota(){const parts=new Intl.DateTimeFormat('en',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const part=type=>parts.find(item=>item.type===type)?.value||'';return part('year')+'-'+part('month')+'-'+part('day');}
export function details(module,input){const m=object(input??{});if(Object.keys(m).length===0){if(['notas','asistencia','tareas','pagos'].includes(module))invalid('Completa los campos específicos del módulo.');return {};}
 switch(module){
 case 'notas': {const score=numeric(m.score,'Nota'),period=numeric(m.period,'Periodo');if(score<0||score>5||!Number.isInteger(score*10)||!Number.isInteger(period)||period<1||period>4)invalid('Nota entre 0 y 5 con máximo un decimal; periodo entre 1 y 4.');return {subject:text(m.subject,'Materia',80),score,period};}
 case 'asistencia': if(!['presente','ausente','tarde','justificada'].includes(m.status))invalid('Estado de asistencia inválido.');return {date:date(m.date),status:m.status};
 case 'tareas': return {subject:text(m.subject,'Materia',80),due:date(m.due)};
 case 'pagos': {const amount=numeric(m.amount,'Valor'),due=date(m.due);if(!Number.isSafeInteger(amount)||amount<=0||amount>1000000000||!['pendiente','pagado','vencido'].includes(m.status))invalid('Valor entero COP positivo y estado válido requeridos.');const today=todayInBogota();if(m.status==='vencido'&&due>=today)invalid('Marca como vencido solo si la fecha ya pasó en hora de Bogotá.');if(m.status==='pendiente'&&due<today)invalid('La fecha ya pasó; marca el registro como vencido o pagado.');return {amount,currency:'COP',due,status:m.status};}
 default: return {};
 }
}
export function userInput(input,creating=false){const b=object(input);const result={name:text(b.name,'Nombre',120),email:text(b.email,'Correo',254).toLowerCase(),role:b.role,active:b.active};if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email))invalid('Correo inválido.');if(!['admin','coordinacion','tesoreria','docente','estudiante','acudiente'].includes(result.role)||typeof result.active!=='boolean')invalid('Rol o estado inválido.');if(creating||b.password){if(typeof b.password!=='string'||b.password.length<12||b.password.length>128)invalid('Contraseña de 12 a 128 caracteres requerida.');result.password=b.password;}return result;}
