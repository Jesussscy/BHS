(() => {
  const form = document.querySelector('#site-search-form');
  const input = document.querySelector('#site-search-input');
  const status = document.querySelector('#site-search-status');
  const results = document.querySelector('#site-search-results');
  const clear = document.querySelector('#site-search-clear');
  const topic = document.querySelector('#site-search-topic');
  const stage = document.querySelector('#site-search-stage');
  if (!form || !input || !status || !results || !clear || !topic || !stage) return;

  const pages = [
    { title: 'Inicio', href: '#inicio', category: 'Sitio', detail: 'Portada de Beverly Hills School.', terms: 'colegio bhs escuela cartagena' },
    { title: 'Preescolar', href: 'academica/preescolar.html', category: 'Académica · muestra', stage: 'preescolar', detail: 'Página de demostración; confirma la información académica con el colegio.', terms: 'niveles primera infancia inicial niños' },
    { title: 'Primaria', href: 'academica/primaria.html', category: 'Académica · muestra', stage: 'primaria', detail: 'Página de demostración; confirma la información académica con el colegio.', terms: 'niveles básica primaria grados' },
    { title: 'Bachillerato', href: 'academica/bachillerato.html', category: 'Académica · muestra', stage: 'bachillerato', detail: 'Página de demostración; confirma la información académica con el colegio.', terms: 'niveles secundaria media grados' },
    { title: 'Calendario académico', href: 'academica/calendario.html', category: 'Académica · muestra', detail: 'La página aclara que no contiene fechas oficiales.', terms: 'fechas periodos calendario año lectivo' },
    { title: 'Sistema de evaluación', href: 'academica/evaluacion.html', category: 'Académica · muestra', detail: 'Consulta la página de demostración del sistema de evaluación.', terms: 'notas calificaciones boletines evaluación' },
    { title: 'Manual de convivencia', href: 'academica/convivencia.html', category: 'Académica · muestra', detail: 'Contenido de demostración; solicita al colegio la versión vigente.', terms: 'normas convivencia estudiantes familias' },
    { title: 'Horario de clases', href: 'academica/horario.html', category: 'Académica · muestra', detail: 'La página contiene un ejemplo, no un horario oficial.', terms: 'jornada horas horario clases' },
    { title: 'Cronograma anual', href: 'academica/cronograma.html', category: 'Académica · muestra', detail: 'Contenido de demostración; confirma fechas con el colegio.', terms: 'fechas actividades eventos agenda' },
    { title: 'Bienestar institucional', href: 'academica/bienestar.html', category: 'Académica · muestra', detail: 'Página informativa de demostración.', terms: 'orientación apoyo bienestar estudiantes' },
    { title: 'Admisiones', href: '#admisiones', category: 'Admisiones', detail: 'Consulta el proceso y confirma condiciones vigentes directamente con el colegio.', terms: 'matrícula inscripción requisitos cupos ingreso' },
    { title: 'Criterios de admisión', href: 'admisiones/criterios.html', category: 'Admisiones · muestra', detail: 'No reemplaza los criterios oficiales del colegio.', terms: 'requisitos criterios ingreso documentos' },
    { title: 'Trámites de admisión', href: 'admisiones/tramites.html', category: 'Admisiones · muestra', detail: 'Confirma el proceso y documentos vigentes con la institución.', terms: 'inscripción pasos documentos proceso' },
    { title: 'Lista de útiles', href: 'admisiones/utiles.html', category: 'Admisiones · muestra', detail: 'No es una lista oficial de compra.', terms: 'materiales escolares cuadernos compras' },
    { title: 'Sedes y ubicación', href: '#experiencias', category: 'Sedes', detail: 'Directorio publicado en el sitio; confirma direcciones y teléfonos antes de desplazarte.', terms: 'crespo concepción country turbaco cartagena dirección mapa teléfono' },
    { title: 'Proyecto educativo', href: 'nosotros/proyecto.html', category: 'Nosotros', detail: 'Misión, visión, identidad y valores publicados en la maqueta.', terms: 'misión visión valores identidad educación' },
    { title: 'Historia', href: 'nosotros/historia.html', category: 'Nosotros', detail: 'La historia institucional está pendiente de confirmación.', terms: 'historia colegio fundación trayectoria' },
    { title: 'Equipo', href: 'nosotros/equipo.html', category: 'Nosotros', detail: 'Consulta la página del equipo institucional.', terms: 'docentes profesores personal' },
    { title: 'Preguntas frecuentes', href: '#preguntas', category: 'Ayuda', detail: 'Respuestas y enlaces para resolver dudas comunes.', terms: 'faq dudas respuestas información' },
    { title: 'Contacto y PQRSDF', href: '#contacto', category: 'Ayuda', detail: 'Encuentra los canales de contacto publicados en el sitio.', terms: 'contactar whatsapp petición queja reclamo sugerencia' },
    { title: 'Vida escolar', href: 'noticias.html', category: 'Vida escolar', detail: 'Página de muestra con imágenes provisionales y enlaces a perfiles sociales; no es un archivo oficial de publicaciones.', terms: 'noticias actualidad experiencias publicaciones actividades comunidad' },
    { title: 'Galería de fotos', href: 'galeria.html', category: 'Vida escolar', detail: 'Las miniaturas locales son provisionales; la página enlaza a la galería oficial y a los perfiles sociales.', terms: 'fotos imágenes fotografías momentos preescolar instagram' },
    { title: 'Portal BHS', href: 'portal/index.html', category: 'Portal académico', detail: 'Acceso al prototipo del portal; utiliza únicamente cuentas y datos sintéticos.', terms: 'iniciar sesión estudiante acudiente notas tareas asistencia comunicados' },
    { title: 'Privacidad', href: 'privacidad.html', category: 'Información legal', detail: 'Alcance y límites de privacidad de esta demostración.', terms: 'datos personales tratamiento seguridad política' },
  ];

  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  const closeEnough = (left, right, limit) => {
    if (Math.abs(left.length - right.length) > limit) return false;
    let beforePrevious = null;
    let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let row = 1; row <= left.length; row++) {
      const current = [row];
      for (let column = 1; column <= right.length; column++) {
        current[column] = Math.min(
          current[column - 1] + 1,
          previous[column] + 1,
          previous[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1),
        );
        if (row > 1 && column > 1 && left[row - 1] === right[column - 2] && left[row - 2] === right[column - 1]) {
          current[column] = Math.min(current[column], beforePrevious[column - 2] + 1);
        }
      }
      beforePrevious = previous;
      previous = current;
    }
    return previous[right.length] <= limit;
  };
  const matchesTerm = (term, haystack, tokens) => {
    if (haystack.includes(term)) return true;
    if (term.length < 5) return false;
    const limit = term.length >= 8 ? 2 : 1;
    return tokens.some(token => closeEnough(term, token, limit));
  };
  let statusTimer;
  const announceStatus = (message, immediate = false) => {
    clearTimeout(statusTimer);
    if (immediate) {
      status.textContent = message;
      return;
    }
    statusTimer = setTimeout(() => { status.textContent = message; }, 400);
  };
  const matchesTopic = (page, selected) => {
    if (!selected) return true;
    if (selected === 'niveles') return Boolean(page.stage);
    if (selected === 'academica') return page.category.startsWith('Académica');
    if (selected === 'admisiones') return page.category.startsWith('Admisiones');
    if (selected === 'sedes') return page.category === 'Sedes';
    if (selected === 'nosotros') return page.category === 'Nosotros';
    if (selected === 'ayuda') return page.category === 'Ayuda';
    if (selected === 'comunidad') return page.category === 'Vida escolar';
    if (selected === 'portal') return page.category === 'Portal académico';
    if (selected === 'privacidad') return page.category === 'Información legal';
    return false;
  };
  const render = (announceImmediately = false) => {
    const query = normalize(input.value.trim());
    const selectedTopic = topic.value;
    const selectedStage = stage.value;
    clear.hidden = !input.value.trim() && !selectedTopic && !selectedStage;
    results.replaceChildren();
    if (!query && !selectedTopic && !selectedStage) {
      announceStatus('Busca por nivel, admisiones, sede, calendario o portal.', announceImmediately);
      return;
    }
    if (query && query.length < 2) {
      announceStatus('Escribe al menos dos caracteres para buscar, o deja el campo vacío para usar solo los filtros.', announceImmediately);
      return;
    }
    const terms = query ? query.split(/[^a-z0-9]+/).filter(Boolean) : [];
    const ignoredQuery = Boolean(query && !terms.length);
    if (ignoredQuery && !selectedTopic && !selectedStage) {
      announceStatus('No encontré palabras para buscar. Escribe un término o elige un tema o nivel.', announceImmediately);
      return;
    }
    const ignoredQueryMessage = ignoredQuery ? ' No reconocí palabras en la consulta; estos resultados usan solo los filtros seleccionados.' : '';
    const matches = [];
    for (const page of pages) {
      const haystack = normalize(`${page.title} ${page.category} ${page.detail} ${page.terms}`);
      const tokens = haystack.split(/[^a-z0-9]+/).filter(Boolean);
      if (!matchesTopic(page, selectedTopic) || (selectedStage && page.stage !== selectedStage)) continue;
      if (!terms.every(term => matchesTerm(term, haystack, tokens))) continue;
      matches.push({ page, approximate: terms.some(term => !haystack.includes(term)) });
    }
    matches.sort((left, right) => Number(left.approximate) - Number(right.approximate));
    if (!matches.length) {
      const criteria = [];
      if (query && terms.length) criteria.push(`“${input.value.trim()}”`);
      if (selectedTopic) criteria.push(`tema «${topic.options[topic.selectedIndex].text}»`);
      if (selectedStage) criteria.push(`nivel «${stage.options[stage.selectedIndex].text}»`);
      const recoveryItem = document.createElement('li');
      const recoveryLink = document.createElement('a');
      recoveryLink.href = '#experiencias';
      recoveryLink.textContent = 'Ver sedes y canales de contacto';
      recoveryItem.append(recoveryLink);
      results.append(recoveryItem);
      announceStatus(`No hay resultados para ${criteria.join(' · ')}. Cambia o limpia los filtros, o consulta sedes y contacto.${ignoredQueryMessage}`, announceImmediately);
      return;
    }
    const approximateCount = matches.filter(match => match.approximate).length;
    const approximateMessage = approximateCount ? ` Incluye ${approximateCount} coincidencias aproximadas por posibles errores de escritura; aparecen al final.` : '';
    announceStatus(`${matches.length} ${matches.length === 1 ? 'resultado' : 'resultados'} encontrados.${approximateMessage}${ignoredQueryMessage}`, announceImmediately);
    for (const match of matches) {
      const page = match.page;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = page.href;
      const title = document.createElement('strong');
      title.textContent = page.title;
      const category = document.createElement('small');
      category.textContent = match.approximate ? `${page.category} · Coincidencia aproximada` : page.category;
      const detail = document.createElement('span');
      detail.textContent = page.detail;
      link.append(title, category, detail);
      item.append(link);
      results.append(item);
    }
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    render(true);
  });
  input.addEventListener('input', () => render());
  topic.addEventListener('change', () => render(true));
  stage.addEventListener('change', () => render(true));
  clear.addEventListener('click', () => {
    input.value = '';
    topic.value = '';
    stage.value = '';
    render(true);
    input.focus();
  });
  render(true);
})();
