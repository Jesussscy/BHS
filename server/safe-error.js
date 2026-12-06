export function safeOperationalError(error,fallback='Error operativo.'){
 const code=typeof error?.code==='string'&&/^[A-Z0-9_]+$/.test(error.code)?error.code:null;
 if(code)return `Fallo operativo (${code}). Consulta la configuración y el registro protegido del servidor.`;
 return typeof error?.message==='string'&&error.message?error.message:fallback;
}
