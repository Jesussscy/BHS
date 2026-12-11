# Portal BHS · objetivo y progreso

Objetivo activo de este chat: completar una revisión y mejora integral del Portal BHS para una demostración con datos sintéticos; probar funciones y permisos por rol, experiencia móvil, accesibilidad, estados de interfaz, build y publicación Vercel. Conservar los cambios del usuario y no alterar secretos, configuración remota o datos existentes. Al completar el alcance del portal, continuar con mejoras cuidadosas de las animaciones del proyecto.

El portal activo usa Node.js y PostgreSQL. Las vistas `portal-ext-*` y referencias históricas a Supabase/localStorage no describen el sistema desplegado. Esta tarea no habilita datos escolares reales ni constituye auditoría o aprobación de producción.

## Matriz de permisos observada en el código

Basada en `server/security.js`, `server/index.js` y la navegación de `portal/live.js`; los recorridos de navegador pendientes se indican al final.

| Rol | Secciones de registros | Escritura | Administración y privacidad |
|---|---|---|---|
| admin | Notas, tareas, asistencia, comunicados, observaciones y pagos | Puede crear, editar y eliminar registros autorizados | Usuarios, estudiantes, asignaciones, auditoría y gestión de solicitudes de datos personales |
| coordinacion | Secciones académicas y pagos | Puede escribir secciones no financieras | Sin usuarios ni auditoría; puede radicar sus propias solicitudes de datos personales |
| docente | Secciones académicas, sin pagos | Notas, tareas, asistencia y observaciones | Sin usuarios ni auditoría; acceso limitado a perfiles asignados |
| acudiente | Secciones académicas y pagos | Solo lectura; la información se limita a estudiantes vinculados | Puede radicar y consultar sus solicitudes de datos personales |
| estudiante | Secciones académicas, sin pagos | Lectura de registros; puede enviar/actualizar sus respuestas de tareas | Solo su perfil; puede radicar y consultar solicitudes propias |
| tesoreria | Pagos | Pagos | Lista de estudiantes limitada a identificador y nombre; sin secciones académicas |

La API debe seguir siendo la autoridad de permisos. Los controles de navegación no sustituyen la autorización del servidor.
Coordinación y acudiente pueden consultar pagos; coordinación puede modificar solo módulos no financieros y acudiente es de lectura. Tesorería administra pagos; docentes y estudiantes no reciben ese módulo.

## Checkpoints de la primera tanda

1. [x] Confirmar la arquitectura activa y los documentos de despliegue/seguridad.
2. [x] Inventariar módulos, operaciones y funciones no implementadas.
3. [x] Derivar la matriz inicial de roles desde servidor y cliente.
4. [x] Ejecutar pruebas unitarias: 33/33 pasan.
5. [x] Ejecutar `npm run build:vercel` y `node scripts/check-public-output.js`: ambos pasan.
6. [x] Recorrer los 10 apartados del administrador en el sitio desplegado; inicio, registros, usuarios y auditoría cargan.
7. [x] Recorrer los apartados de Estudiante Demo Uno; nota, tarea, asistencia y comunicado ficticios visibles.
8. [x] Recorrer los apartados de Estudiante Demo Dos; no aparecen los registros privados del primer estudiante; sí aparece el comunicado global.
9. [x] Medir inicio en 320, 360, 390, 768, 1024 y 1440 px y los módulos admin a 390 px: no se encontró desbordamiento horizontal del documento.
10. [x] Acortar el texto introductorio del inicio y fijar altura táctil mínima de 44 px en las opciones móviles; pruebas y build vuelven a pasar.
11. [x] Ajustar el menú a dos columnas en pantallas de 360 px o menos; queda pendiente confirmar visualmente el texto de todas las opciones a 320 px.
12. [x] Corregir en la prueba de guard Nginx la sustitución del bloque de health para aceptar CRLF/LF; el test ahora demuestra que se detecta el acceso público no permitido.
13. [x] Añadir una prueba exhaustiva de la matriz `canWrite` para los seis roles y seis módulos; `npm test` pasa 36/36.
14. [x] Contrastar los módulos de `/api/me` con `visible()` y corregir el inventario: acudiente puede ver pagos de perfiles vinculados, solo en lectura.
15. [x] Centralizar módulos de lectura permitidos por rol en `readableModules()` y probar la matriz completa; `npm test` pasa 37/37 y build/inspección pública pasan.
16. [x] Inventariar la suite PostgreSQL de CI y detectar falta de recorridos de coordinación, tesorería y pagos.
17. [x] Ampliar la integración sintética para los seis roles, lectura/escritura visible, denegaciones financieras/académicas, alcance de perfiles y limpieza de registros; `node --check` pasa. Ejecución PostgreSQL queda para CI/base sintética aislada.
18. [x] Hacer que el escenario de integración derive IDs desde asignaciones consultadas y compruebe que docente y acudiente no ven perfiles fuera de sus vínculos.
19. [x] Validar la suite local ampliada: `npm test` pasa 39/39 y el archivo de integración pasa `node --check`.
20. [x] Repetir build Vercel, inspección del artefacto y `git diff --check`; segunda tanda de diez checkpoints lista para commit.

## Pendiente

- Completar recorridos de docente, acudiente, coordinación y tesorería con sus propias cuentas, incluida prueba explícita de permisos denegados. Dos intentos automatizados de login no llegaron al menú; no se forzaron más intentos ni se modificaron las contraseñas.
- Probar escrituras CRUD, entregas, confirmación de lectura, CSV, cambios de usuario/asignaciones y ciclo de solicitudes de privacidad en una base de integración sintética aislada, con limpieza verificada.
- La integración local no se ejecutó: `.env` no tiene autorización `BHS_ALLOW_INTEGRATION_MUTATIONS=1` ni `MIGRATION_DATABASE_URL` distinta; Docker no está disponible. No se debe apuntar la suite mutante a producción.
- Revisar uso por teclado/lector de pantalla, contraste de cada estado, consola, errores de red, diálogos, formularios y recuperación de errores.
- Medir las vistas principales, formularios y tablas en todos los anchos indicados, teclado virtual/orientación/zoom; tomar evidencia móvil tras las mejoras.
- Corregir inconsistencias detectadas en las guías de Vercel/Supabase antes de usar documentación de instalación como fuente operativa.
- No iniciar la ronda adicional de animaciones hasta completar las pruebas y correcciones funcionales/móviles del portal.
- Al incluir la nueva prueba de Nginx, la suite pasó a 35 tests; el primero falló porque el test no sustituía un bloque CRLF. Tras corregirlo, `npm test` pasó 35/35 y build/chequeo de salida volvieron a pasar.

## Notas de integridad del repositorio

Al iniciar había modificaciones locales en documentación/configuración y scripts de CI. Se dejaron intactas y no se incluyeron en los cambios propios. Antes de cada commit, revisar `git status` y agregar únicamente las rutas creadas o modificadas por esta ronda.
