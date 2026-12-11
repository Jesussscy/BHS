# Plantilla de anexo de tratamiento y seguridad

**Borrador para completar y revisar con abogado colombiano. No firmar ni tratar datos reales con campos pendientes.** No sustituye la política de tratamiento del cliente, las autorizaciones de titulares ni el contrato comercial.

## 1. Partes y alcance

- Responsable: `[razón social, NIT, domicilio, representante y contacto de privacidad]`.
- Encargado/proveedor: `[razón social, NIT, domicilio, representante y contacto de seguridad]`.
- Servicio, módulos y ambiente: `[descripción, URL, institución, sedes]`.
- Vigencia y terminación: `[fechas, evento de terminación, transición y exportación]`.
- Instrucciones documentadas del Responsable: `[anexo/instrucción y control de cambios]`.

## 2. Tratamiento permitido

| Elemento | Completar antes de firmar |
|---|---|
| Finalidades | `[instrucción explícita del Responsable]` |
| Titulares | `[estudiantes, acudientes, docentes, administrativos, aspirantes]` |
| Datos | `[identificación, contacto, académicos, asistencia, disciplina, pagos, salud u otros; justificar minimización]` |
| Datos sensibles y menores | `[categorías, necesidad, salvaguardas, autorización aplicable y opinión del menor]` |
| Operaciones | `[recolección, consulta, almacenamiento, transmisión, respaldo, eliminación]` |
| Retención | `[plazo por categoría, bloqueo/archivo legal y método de borrado]` |

El Encargado tratará los datos únicamente por cuenta e instrucciones documentadas del Responsable, con finalidad limitada, acceso restringido, calidad y confidencialidad. No los venderá, combinará para publicidad, entrenará modelos ni los usará para fines propios sin autorización contractual y base legal independiente, información previa a titulares y revisión jurídica.

## 3. Instrucciones del Responsable

El Responsable garantiza que define finalidades y medios, atiende sus obligaciones, entrega información y autorizaciones aplicables, determina la base legal, mantiene exactos los datos, limita la información a lo necesaria y autoriza por escrito cada subencargado/flujo internacional indicado. El Encargado notificará instrucciones que considere contrarias a la norma y pausará el tratamiento afectado hasta recibir instrucción válida.

## 4. Confidencialidad y seguridad mínima

- Control de acceso por rol y mínimo privilegio; MFA para operadores; alta/baja y revisión periódica de cuentas.
- TLS en tránsito y cifrado en reposo donde el proveedor lo soporte; secretos fuera del código, con rotación y acceso registrado.
- Separación lógica por cliente, validación del tenant en servidor y pruebas de acceso horizontal/vertical.
- Autorización en cada endpoint, RLS y permisos efectivos mínimos de base de datos revisados; no atribuir aislamiento por estudiante/cliente a la política runtime permisiva. Si existen archivos, almacenamiento privado, autorización por titular y URLs temporales.
- Registro de accesos y acciones administrativas, con retención limitada, protección contra modificación y revisión.
- Gestión de vulnerabilidades, dependencias, parches, cambios, pruebas y revisión independiente basada en riesgo.
- Copias cifradas, acceso separado y restauración probada; RPO `[ ]`, RTO `[ ]`.
- Capacitación, deber de confidencialidad y proceso de salida del personal.

## 5. Subencargados y ubicación

| Proveedor/servicio | Función | Entidad/país de datos | Datos/flujo | Salvaguarda/contrato | Aprobación |
|---|---|---|---|---|---|
| `[hosting]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `[base de datos/auth]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `[correo/notificaciones/soporte]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |

Ningún cambio que implique un nuevo subencargado, país o finalidad se activa antes de notificar y obtener la aprobación definida por las partes, y de cumplir requisitos de transferencia/transmisión aplicables.

## 6. Derechos y solicitudes

El Encargado remite al Responsable, dentro de `[1]` día hábil, solicitudes recibidas de titulares y no responde sobre el fondo salvo instrucción. Apoya búsqueda, copia, corrección, actualización, supresión, revocación o prueba de autorización en `[plazo de asistencia]`. El Responsable conserva el canal y cumple los plazos legales aplicables.

## 7. Incidentes

El Encargado notificará al Responsable sin dilación indebida y en todo caso dentro de `[24]` horas desde que confirme o razonablemente sospeche acceso, pérdida, alteración, divulgación o indisponibilidad no autorizados. Incluirá hechos conocidos, categorías y volumen estimado, titulares afectados, impacto, contención, contacto y actualizaciones. Preservará evidencia, cooperará en investigación y remediación, y no notificará públicamente a titulares o autoridad en nombre del Responsable sin instrucción, salvo obligación legal directa. Las partes asignarán responsable y canal 24/7: `[ ]`.

## 8. Auditoría y evidencia

El Encargado entregará evidencia razonable de los controles acordados y facilitará auditoría con aviso de `[30]` días, sujeta a confidencialidad, seguridad de otros clientes y protección de secretos. Los hallazgos críticos tendrán plan de mitigación, responsable y plazo. Certificaciones solo se afirmarán cuando exista evidencia vigente y alcance aplicable.

## 9. Devolución, borrado y terminación

Al finalizar, el Responsable elige exportación en formato `[ ]` durante `[ ]` días. Luego el Encargado suprime copias activas en `[ ]` días y respalda en el ciclo de expiración de `[ ]`, salvo retención legal documentada. Entrega constancia de borrado y revoca credenciales/llaves. Excepciones legales deben identificarse, bloquearse y limitarse a ese fin.

## 10. Responsabilidad, contacto y firma

Responsabilidad, indemnidad, límites, seguro, ley/foro, fuerza mayor y precedencia contractual: `[revisión de abogado]`.

Contacto de privacidad del Responsable: `[ ]`. Contacto de seguridad 24/7 del Encargado: `[ ]`.

Firmas y fechas: `[ ]`.
