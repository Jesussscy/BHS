# Preparación comercial y salida a producción

Estado basado solo en el repositorio revisado el 11 de diciembre de 2026. No es concepto jurídico, certificación de seguridad ni garantía de cumplimiento. La evidencia local no acredita que exista un despliegue seguro ni que controles externos estén configurados. No cargar datos personales reales hasta completar los controles bloqueantes y obtener validación jurídica y técnica.

## Puertas de salida

| Estado | Puerta | Evidencia requerida |
|---|---|---|
| Bloqueante | Definir la oferta: demo, implementación o SaaS operado; identificar proveedor legal, cliente, alcance, soporte y subencargados. | Oferta, contrato firmado, inventario de proveedores y matriz de responsabilidades. |
| Bloqueante | Identificar responsable de datos por institución y verificar política, autorizaciones y canales del responsable. | Certificado/nombre legal, NIT, domicilio, política aprobada, avisos y autorización versionados. |
| Bloqueante | Tratar datos de menores con interés superior, derechos prevalentes, autorización válida del representante y opinión del menor en función de madurez y capacidad. Separar consentimientos opcionales (imagen, marketing, avisos no esenciales). | Flujos probados, evidencia consultable de autorización, revocación y auditoría de finalidades. |
| Bloqueante | Eliminar datos ficticios personales y credenciales de demo del código público; sembrar solo datos claramente sintéticos. | Revisión de código y artefactos publicados; prueba de demo con usuario efímero o recorrido guiado. |
| Bloqueante | Verificar autenticación de servidor y persistencia PostgreSQL; denegar por defecto y aplicar autorización en cada operación. El backend activo es Node/PostgreSQL; Auth histórico de Supabase no protege esta API. Las tablas usan RLS con una política del rol runtime que no sustituye la autorización por estudiante/tenant de Node. | Suite de integración PostgreSQL sintética; pruebas de acceso cruzado entre estudiantes, acudientes, docentes y roles; revisión endpoint por endpoint de Node, RLS y permisos SQL efectivos. |
| Bloqueante | Elegir y operar Vercel o el modelo VPS/Docker/Nginx; no asumir que ambos están configurados. En VPS: desplegar el contenedor detrás de TLS y proxy; crear el primer administrador mediante bootstrap único; confirmar PostgreSQL privado y API solo HTTPS. | Para VPS: build CI de imagen de producción ejecutada como `node`, migración y bootstrap en base vacía, validación `nginx -t`, puerto Node en loopback y `/api/health` en HTTPS. Para Vercel: configuración comprobada por entorno, headers efectivos, origen, base TLS y salud HTTP. No hay despliegue remoto ni workflow CI observado en esta auditoría. |
| Bloqueante | Configurar aislamiento por cliente, secretos, MFA para cuentas privilegiadas, rotación, ambientes separados y gestión de cambios. El portal actual no implementa MFA; añadirlo o imponer un control externo que cubra todas las rutas de portal/API y evite acceso directo al backend. | Diagrama, lista de secretos sin valores, responsables y evidencia de revisión de acceso; prueba de MFA y de que no se puede eludir por el endpoint/API. |
| Bloqueante | Contrato de transmisión/encargo y anexos: instrucciones, finalidades, confidencialidad, subencargados, ubicación, incidentes, auditoría, derechos, devolución/borrado y terminación. | Anexo revisado por abogado colombiano y firmado antes de migración. |
| Bloqueante | Completar el flujo de derechos de titulares. El portal ahora permite a cuentas autenticadas radicar consulta/reclamo y a administración registrar revisión de identidad, estado, notas y respuesta; sigue faltando recepción para personas sin cuenta, procedimiento institucional de verificación/representación, localización y exportación integral, aprobación de cambios/supresión y reglas de conservación. No presentar la función prototipo como canal oficial ni ejecutar borrados sin aprobación del Responsable. | Canal y responsable definidos; procedimientos revisados; identidad/representación verificadas; alcance por titular e institución; registro auditable; exportación protegida; actualización/supresión con retenciones; plazos atendidos y pruebas autorizadas. |
| Bloqueante | Definir y construir el retiro/archivo de perfiles de estudiantes sin cascada destructiva. La API actual no permite archivar o borrar perfiles; las FK mantienen registros y referencias históricas. Acordar qué ocurre con nuevos accesos, entregas, historial y revocación de sesiones antes de añadir la acción. | Flujo autorizado, reglas de conservación y consultas históricas aprobadas, sesiones revocadas, escrituras nuevas bloqueadas según el estado y pruebas de integridad/restauración. |
| Bloqueante | Controles operativos: retención y exportación de auditoría, borrado, copias, restauración probada, monitoreo, vulnerabilidades y respuesta a incidentes. El portal tiene una bitácora paginada solo para admin sobre una vista limitada; el procedimiento aún debe definir retención, exportación operativa y alertas de crecimiento. | Procedimientos, responsables, acceso de operador, período aprobado, simulacro y resultados de recuperación. |
| Alta | Confirmar si el responsable cliente debe inscribir bases en RNBD según naturaleza y umbral vigente; mantener inventario y reportes aplicables. | Confirmación documentada por cliente/asesor y registro si aplica. |
| Alta | Evaluación de transferencias/transmisiones internacionales y subprocesadores cloud, correo, push y soporte. | Inventario de flujos, ubicaciones, términos y salvaguardas revisados. |
| Alta | Revisión de propiedad intelectual, derechos de marca/fotos/textos, dominios y autorizaciones para portafolio. | Licencias, cesiones o permisos por activo. |
| Alta | Revisar validez de contenido institucional, matrículas, tarifas, calendarios, direcciones y canales por institución. | Aprobación escrita del cliente; contenido/versión/fecha y responsable editorial. |
| Comercial | Definir SLA, disponibilidad, mantenimiento, límites, soporte, precio/impuestos, cambios, salida de datos, responsabilidad y seguros. | Orden/contrato comercial completo y flujo de baja. |
| Verificación | Evaluación externa de seguridad y privacidad, corrección de hallazgos y pruebas funcionales/accesibilidad. | Informe, severidades, remediaciones y aceptación formal del riesgo residual. |

## Modelo de roles a confirmar por operación

| Parte | Rol de trabajo probable | Debe confirmarse |
|---|---|---|
| Institución educativa que decide qué datos y para qué se usan | Responsable del tratamiento | Identidad legal, finalidades, bases jurídicas/autorizaciones y derechos. |
| Proveedor que aloja/soporta la plataforma por instrucciones | Encargado del tratamiento | Instrucciones, seguridad, confidencialidad, subencargados y supresión/devolución. |
| Proveedores cloud, correo y notificaciones | Subencargados/terceros según servicio y flujo | Ubicación, términos, transferencias y cadena contractual. |
| Proveedor que decide fines propios sobre datos del cliente | Puede tener rol de responsable separado | Evitar usos secundarios sin base, transparencia y acuerdo apropiados. |

## Evidencia que debe conservarse

- Inventario de datos, finalidades, bases de datos, usuarios, permisos y ciclo de vida.
- Evidencias de información y autorización: versión, fecha, canal, acudiente/representación y finalidades separadas.
- Solicitudes de consulta/reclamo, respuesta, revocación, actualización, supresión y fundamento de retención cuando proceda.
- Actas de alta/baja de personal, revisiones periódicas de acceso y capacitación/confidencialidad.
- Incidentes, evaluaciones, medidas, comunicaciones y reportes que resulten obligatorios.
- Pruebas de restauración, cambios de producción, escaneo de dependencias, pentest y resolución de hallazgos.

## Decisiones institucionales pendientes

Completar por cliente: nombre legal y NIT; domicilio; contacto de privacidad; delegado responsable; finalidades y bases aplicables; categorías de datos y datos sensibles; población menor; vigencias/retención; trámite de derechos y canal de reclamos; respuesta a incidentes; responsable de imagen; subencargados, región de almacenamiento y soporte; requisito RNBD; contacto 24/7; política escolar, calendario, valores, sedes y canales aprobados.
