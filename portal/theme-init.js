/* Aplica el tema guardado antes de pintar (evita el destello). Antes era un script en línea; ahora es un archivo para cumplir la CSP. */
try{var t=JSON.parse(localStorage.getItem("bhs_theme"));if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.dataset.theme="dark"}catch(e){}
