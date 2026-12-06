const make = (tag, text, props = {}) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  Object.assign(node, props);
  return node;
};

const csvCell = value => {
  let text = String(value ?? '');
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};
const formatScore = score => new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(score);

export function renderGrades(host, students, loadNotes, initialFilters = {}, onFiltersChange = () => {}, isViewActive = () => true, viewSignal, emptyState = {}) {
  const studentById = new Map(students.map(student => [Number(student.id), student]));
  const availableStudents = [...students].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  host.replaceChildren(make('h2', 'Resumen de calificaciones'));
  host.append(make('p', 'Promedios simples con hasta 200 calificaciones del estudiante seleccionado, según el orden de registro del portal. No es un boletín oficial.', { className: 'grade-note' }));
  if (!availableStudents.length) {
    host.append(make('p', emptyState.message || 'No tienes estudiantes asignados para consultar calificaciones.'));
    if (emptyState.action) host.append(emptyState.action);
    return;
  }

  const filters = make('form', null, { className: 'grade-filters' });
  filters.setAttribute('aria-label', 'Filtros de calificaciones');
  const studentLabel = make('label', 'Estudiante');
  const studentSelect = make('select', null, { name: 'grade-student' });
  if (availableStudents.length > 1) studentSelect.append(make('option', 'Selecciona un estudiante', { value: '' }));
  for (const student of availableStudents) {
    studentSelect.append(make('option', `${student.name} · ${student.grade}`, { value: String(student.id) }));
  }
  if (availableStudents.length === 1) studentSelect.value = String(availableStudents[0].id);
  else if (availableStudents.some(student => Number(student.id) === Number(initialFilters.studentId))) studentSelect.value = String(initialFilters.studentId);
  if (availableStudents.length > 1) {
    const studentHelp = make('span', 'Elige un estudiante para cargar sus promedios y calificaciones.', { className: 'grade-filter-help', id: 'grade-student-help' });
    studentSelect.setAttribute('aria-describedby', studentHelp.id);
    studentLabel.append(studentSelect, studentHelp);
  } else {
    studentLabel.append(studentSelect);
  }
  const isActive = () => host.contains(studentSelect) && isViewActive();

  const subjectLabel = make('label', 'Materia exacta (opcional)');
  const subjectInput = make('input', null, { name: 'grade-subject', type: 'search', value: String(initialFilters.subject || ''), maxLength: 80, placeholder: 'Escribe el nombre exacto' });
  subjectInput.disabled = !studentSelect.value;
  subjectLabel.append(subjectInput);

  const periodLabel = make('label', 'Periodo');
  const periodSelect = make('select', null, { name: 'grade-period', disabled: !studentSelect.value });
  periodSelect.append(make('option', 'Todos los periodos', { value: '' }));
  for (let period = 1; period <= 4; period++) periodSelect.append(make('option', `Periodo ${period}`, { value: String(period) }));
  periodSelect.value = String(initialFilters.period || '');
  periodLabel.append(periodSelect);
  const filterActions = make('div', null, { className: 'grade-filter-actions' });
  const applyFilters = make('button', 'Aplicar filtros', { type: 'submit', disabled: !studentSelect.value, className: 'grade-apply' });
  const clearFilters = make('button', 'Limpiar materia y periodo', { type: 'button', disabled: !subjectInput.value && !periodSelect.value, className: 'grade-clear' });
  const syncClearFilters = () => {
    clearFilters.disabled = !studentSelect.value || (!subjectInput.value.trim() && !periodSelect.value);
  };
  filterActions.append(applyFilters, clearFilters);
  filters.append(studentLabel, subjectLabel, periodLabel, filterActions);
  host.append(filters);

  const limitNote = make('p', 'Hay más de 200 registros para estos filtros. La gráfica, la tabla y el archivo incluyen hasta 200 calificaciones válidas de los registros consultados; puede haber registros anteriores fuera de esta vista.', { className: 'grade-limit-note' });
  limitNote.setAttribute('role', 'note');
  limitNote.hidden = true;
  const status = make('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const setStatus = (text, kind = 'info') => { status.textContent = text; status.className = `portal-state portal-state-${kind}`; status.setAttribute('role', kind === 'error' ? 'alert' : 'status'); if (kind === 'error') status.removeAttribute('aria-live'); else status.setAttribute('aria-live', 'polite'); };
  const results = make('div');
  results.setAttribute('aria-busy', 'false');
  host.append(limitNote, status, results);
  const syncOpenTableTabStop = () => {
    results.querySelectorAll('.grade-detail').forEach(detail => {
      const scrollRegion = detail.querySelector('.grade-table-scroll');
      const hint = detail.querySelector('.grade-table-hint');
      if (!scrollRegion || !hint) return;
      if (!detail.open) {
        scrollRegion.tabIndex = -1;
        hint.hidden = true;
        return;
      }
      requestAnimationFrame(() => {
        if (!detail.isConnected || !detail.open) return;
        const hasOverflow = scrollRegion.scrollWidth > scrollRegion.clientWidth + 1;
        scrollRegion.tabIndex = hasOverflow ? 0 : -1;
        hint.hidden = !hasOverflow;
      });
    });
  };
  if (viewSignal) window.addEventListener('resize', syncOpenTableTabStop, { passive: true, signal: viewSignal });

  let notes = [];
  let invalidNoteCount = 0;
  let requestId = 0;
  let notesController;
  const numericValue = value => (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) && Number.isFinite(Number(value));
  const saveFilters = () => onFiltersChange({ studentId: studentSelect.value, subject: subjectInput.value.trim(), period: periodSelect.value });

  const updateChart = (filtersInUse = { studentId: studentSelect.value, subject: subjectInput.value.trim(), period: periodSelect.value }) => {
    results.replaceChildren();
    const studentId = Number(filtersInUse.studentId);
    if (!studentId) return;

    const subject = filtersInUse.subject;
    const period = filtersInUse.period;
    const filtered = notes;
    const studentName = studentById.get(studentId).name;
    const filterContext = `${studentName}, ${subject ? `materia ${subject}` : 'todas las materias'}, ${period ? `periodo ${period}` : 'todos los periodos'}`;
    if (!filtered.length) {
      setStatus(`No hay calificaciones registradas para ${filterContext}.`, 'empty');
      return;
    }
    const omittedMessage = invalidNoteCount
      ? ` Se omitieron ${invalidNoteCount} ${invalidNoteCount === 1 ? 'registro' : 'registros'} con formato inválido; solicita una revisión a administración.`
      : '';
    setStatus(`Se muestran ${filtered.length} calificaciones para ${filterContext}.${omittedMessage}`, invalidNoteCount ? 'error' : 'info');

    const groups = new Map();
    for (const note of filtered) {
      const group = groups.get(note.subject) || { totalTenths: 0, count: 0 };
      group.totalTenths += Math.round(note.score * 10);
      group.count++;
      groups.set(note.subject, group);
    }
    const averages = [...groups].map(([subject, group]) => ({
      subject,
      average: Math.round(group.totalTenths / group.count) / 10,
      count: group.count,
    })).sort((a, b) => a.subject.localeCompare(b.subject, 'es'));
    results.append(make('h3', `Promedio simple · ${studentName}`));
    results.append(make('p', period ? `Periodo ${period} · Escala de 0 a 5` : 'Todos los periodos · calificaciones visibles combinadas · escala de 0 a 5'));
    const scale = make('div', null, { className: 'grade-scale' });
    scale.setAttribute('aria-hidden', 'true');
    scale.append(make('span', '0'), make('span', '2,5'), make('span', '5'));
    results.append(scale);

    const chartHelp = make('p', 'Cada barra muestra la media aritmética, redondeada a una décima, de las calificaciones visibles de una materia, sin ponderación, en escala de 0 a 5. Sin filtro de periodo, combina las notas cargadas de todos los periodos; el valor y la cantidad aparecen junto a cada barra.', { className: 'grade-chart-help', id: 'grade-chart-instructions' });
    results.append(chartHelp);
    const chart = make('ul', null, { className: 'grade-bars' });
    chart.setAttribute('aria-label', 'Promedios simples por materia, sobre cinco puntos');
    chart.setAttribute('aria-describedby', chartHelp.id);
    for (const { subject, average, count } of averages) {
      const item = make('li');
      const heading = make('div', null, { className: 'grade-bar-heading' });
      heading.append(make('strong', subject), make('span', `${formatScore(average)} / 5 · ${count} ${count === 1 ? 'nota' : 'notas'}`));
      const meter = make('div', null, { className: 'grade-meter' });
      meter.setAttribute('role', 'meter');
      meter.setAttribute('aria-label', `Promedio de ${subject}`);
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', '5');
      meter.setAttribute('aria-valuenow', String(average));
      meter.setAttribute('aria-valuetext', `${formatScore(average)} de 5, ${count} ${count === 1 ? 'calificación' : 'calificaciones'}`);
      const fill = make('span', null, { className: 'grade-meter-fill' });
      fill.style.width = `${Math.max(0, Math.min(100, average / 5 * 100))}%`;
      meter.append(fill);
      item.append(heading, meter);
      chart.append(item);
    }
    results.append(chart);

    const summaryDetail = make('details', null, { className: 'grade-detail grade-summary-detail' });
    summaryDetail.append(make('summary', `Ver tabla equivalente de ${averages.length} promedios por materia`));
    const summaryHint = make('p', 'Si no ves todas las columnas, desplázate horizontalmente dentro de la tabla.', { className: 'grade-table-hint', id: 'grade-summary-table-hint' });
    summaryHint.hidden = true;
    summaryDetail.append(summaryHint);
    const summaryScroll = make('div', null, { className: 'grade-table-scroll', tabIndex: -1 });
    summaryScroll.setAttribute('role', 'region');
    summaryScroll.setAttribute('aria-label', 'Tabla equivalente de promedios simples por materia');
    summaryScroll.setAttribute('aria-describedby', summaryHint.id);
    summaryDetail.addEventListener('toggle', syncOpenTableTabStop);
    const summaryTable = make('table');
    summaryTable.append(make('caption', `Promedios simples sin ponderación · ${filterContext} · escala de 0 a 5`));
    const summaryHead = make('thead'), summaryHeadRow = make('tr');
    for (const label of ['Materia', 'Promedio simple', 'Cantidad de calificaciones']) summaryHeadRow.append(make('th', label, { scope: 'col' }));
    summaryHead.append(summaryHeadRow);
    const summaryBody = make('tbody');
    for (const { subject, average, count } of averages) {
      const row = make('tr');
      row.append(make('th', subject, { scope: 'row' }), make('td', `${formatScore(average)} / 5`), make('td', `${count} ${count === 1 ? 'calificación' : 'calificaciones'}`));
      summaryBody.append(row);
    }
    summaryTable.append(summaryHead, summaryBody);
    summaryScroll.append(summaryTable);
    summaryDetail.append(summaryScroll);
    results.append(summaryDetail);

    const exportNote = make('p', 'El archivo incluye solo las calificaciones cargadas con estos filtros. Es una consulta, no un boletín oficial; guárdalo en un lugar privado. Usa coma como separador de columnas; si tu hoja de cálculo no las separa automáticamente, elige Coma al importar el CSV.', { className: 'grade-export-note', id: 'grade-export-note' });
    const exportButton = make('button', 'Descargar calificaciones visibles (CSV)', { type: 'button' });
    exportButton.setAttribute('aria-describedby', exportNote.id);
    exportButton.addEventListener('click', () => {
      const rows = [...filtered].sort((a, b) => a.period - b.period || a.subject.localeCompare(b.subject, 'es'));
      const lines = [
        ['Estudiante', 'Materia', 'Periodo', 'Calificación sobre 5', 'Evaluación'],
        ...rows.map(note => [studentName, note.subject, note.period, note.score.toFixed(1), note.row.title]),
      ].map(row => row.map(csvCell).join(',')).join('\r\n');
      const blob = new Blob(['\uFEFF', lines, '\r\n'], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = make('a', null, { href: url, download: 'consulta-no-oficial-calificaciones-visibles.csv', hidden: true });
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus(`CSV descargado: ${rows.length} ${rows.length === 1 ? 'calificación' : 'calificaciones'} visibles para el estudiante seleccionado, ${subject ? `materia ${subject}` : 'todas las materias'} y ${period ? `periodo ${period}` : 'todos los periodos'}. No es un boletín oficial; guárdalo en un lugar privado.`);
    });
    results.append(exportNote, exportButton);

    const printNote = make('p', 'La impresión contiene solo las calificaciones visibles de estos filtros. Es un resumen de consulta, no un boletín oficial; protege el documento impreso.', { className: 'grade-export-note', id: 'grade-print-note' });
    const printReport = make('section', null, { className: 'grade-print-report' });
    printReport.append(make('h1', 'Resumen de calificaciones consultadas'), make('p', 'Documento de consulta · No es un boletín oficial'), make('p', `Estudiante y filtros: ${filterContext}`));
    if (!limitNote.hidden) printReport.append(make('p', limitNote.textContent));
    if (invalidNoteCount) printReport.append(make('p', `Se omitieron ${invalidNoteCount} ${invalidNoteCount === 1 ? 'registro' : 'registros'} con formato inválido; solicita una revisión a administración.`));
    const generated = make('p');
    printReport.append(generated);
    const printSummary = make('table');
    printSummary.append(make('caption', `Promedios simples sin ponderación por materia · ${filterContext} · escala de 0 a 5`));
    const printSummaryHead = make('thead'), printSummaryHeadRow = make('tr');
    for (const label of ['Materia', 'Promedio simple', 'Cantidad de calificaciones']) printSummaryHeadRow.append(make('th', label, { scope: 'col' }));
    printSummaryHead.append(printSummaryHeadRow);
    const printSummaryBody = make('tbody');
    for (const { subject, average, count } of averages) {
      const row = make('tr');
      row.append(make('th', subject, { scope: 'row' }), make('td', `${formatScore(average)} / 5`), make('td', `${count} ${count === 1 ? 'calificación' : 'calificaciones'}`));
      printSummaryBody.append(row);
    }
    printSummary.append(printSummaryHead, printSummaryBody);
    printReport.append(printSummary);
    const printTable = make('table');
    printTable.append(make('caption', `${filtered.length} calificaciones visibles · escala de 0 a 5`));
    const printHead = make('thead'), printHeadRow = make('tr');
    for (const label of ['Materia', 'Periodo', 'Calificación', 'Evaluación']) printHeadRow.append(make('th', label, { scope: 'col' }));
    printHead.append(printHeadRow);
    const printBody = make('tbody');
    for (const note of [...filtered].sort((a, b) => a.period - b.period || a.subject.localeCompare(b.subject, 'es'))) {
      const row = make('tr');
      row.append(make('th', note.subject, { scope: 'row' }), make('td', `Periodo ${note.period}`), make('td', `${formatScore(note.score)} / 5`), make('td', note.row.title));
      printBody.append(row);
    }
    printTable.append(printHead, printBody);
    printReport.append(printTable);
    const printButton = make('button', 'Imprimir resumen visible (no oficial)', { type: 'button' });
    printButton.setAttribute('aria-describedby', printNote.id);
    printButton.addEventListener('click', () => {
      generated.textContent = `Generado el ${new Date().toLocaleString('es-CO')}`;
      window.print();
    });
    results.append(printNote, printButton, printReport);

    const detail = make('details', null, { className: 'grade-detail' });
    detail.append(make('summary', `Ver tabla de ${filtered.length} calificaciones de ${studentName}`));
    const tableHint = make('p', 'Si no ves todas las columnas, desplázate horizontalmente dentro de la tabla.', { className: 'grade-table-hint', id: 'grade-table-hint' });
    tableHint.hidden = true;
    detail.append(tableHint);
    const scrollRegion = make('div', null, { className: 'grade-table-scroll', tabIndex: -1 });
    scrollRegion.setAttribute('role', 'region');
    scrollRegion.setAttribute('aria-label', 'Tabla de calificaciones; si alguna columna no aparece, desplázate horizontalmente');
    scrollRegion.setAttribute('aria-describedby', tableHint.id);
    detail.addEventListener('toggle', syncOpenTableTabStop);
    const table = make('table');
    table.append(make('caption', `Detalle de ${filtered.length} calificaciones · ${filterContext}`));
    const head = make('thead');
    const headerRow = make('tr');
    for (const label of ['Materia', 'Periodo', 'Calificación', 'Evaluación']) headerRow.append(make('th', label, { scope: 'col' }));
    head.append(headerRow);
    const body = make('tbody');
    for (const note of [...filtered].sort((a, b) => a.period - b.period || a.subject.localeCompare(b.subject, 'es'))) {
      const row = make('tr');
      row.append(make('th', note.subject, { scope: 'row' }), make('td', `Periodo ${note.period}`), make('td', `${formatScore(note.score)} / 5`), make('td', note.row.title));
      body.append(row);
    }
    table.append(head, body);
    scrollRegion.append(table);
    detail.append(scrollRegion);
    results.append(detail);
  };

  const loadStudentNotes = async () => {
    notesController?.abort();
    notesController = new AbortController();
    const controller = notesController;
    const abortWithView = () => controller.abort();
    const currentRequest = ++requestId;
    const studentId = Number(studentSelect.value);
    const filtersInUse = { studentId: studentSelect.value, subject: subjectInput.value.trim(), period: periodSelect.value };
    notes = [];
    invalidNoteCount = 0;
    results.replaceChildren();
    limitNote.hidden = true;
    subjectInput.disabled = !studentId;
    periodSelect.disabled = !studentId;
    applyFilters.disabled = !studentId;
    syncClearFilters();
    saveFilters();
    if (!studentId) {
      results.setAttribute('aria-busy', 'false');
      setStatus('Selecciona un estudiante para consultar sus calificaciones.');
      return;
    }

    results.setAttribute('aria-busy', 'true');
    setStatus(`Cargando calificaciones de ${studentById.get(studentId).name}…`, 'loading');
    results.append(make('p', 'Cargando calificaciones…', { className: 'portal-state portal-state-loading', 'aria-hidden': 'true' }));
    viewSignal?.addEventListener('abort', abortWithView, { once: true });
    try {
      const rows = await loadNotes(studentId, controller.signal, { subject: filtersInUse.subject, period: filtersInUse.period });
      if (currentRequest !== requestId || !isActive()) return;
      results.setAttribute('aria-busy', 'false');
      const validNotes = rows.flatMap(row => {
        const metadata = row.metadata || {};
        if (!numericValue(metadata.score) || !numericValue(metadata.period) || typeof metadata.subject !== 'string') return [];
        const score = Number(metadata.score);
        const period = Number(metadata.period);
        if (Number(row.student_id) !== studentId || score < 0 || score > 5 || !Number.isInteger(score * 10) || !Number.isInteger(period) || period < 1 || period > 4) return [];
        const subject = metadata.subject.trim();
        return subject ? [{ row, score, period, studentId, subject }] : [];
      });
      invalidNoteCount = rows.length - validNotes.length;
      const hasMore = rows.length > 200;
      limitNote.hidden = !hasMore;
      notes = validNotes.slice(0, 200);
      if (!notes.length) {
        if (invalidNoteCount) {
          setStatus(`Se encontraron ${invalidNoteCount} ${invalidNoteCount === 1 ? 'registro' : 'registros'} de calificación, pero su formato no permite mostrarlos. Solicita una revisión a administración.`, 'error');
          return;
        }
        const subject = filtersInUse.subject;
        const period = filtersInUse.period;
        setStatus(`No hay calificaciones registradas para ${studentById.get(studentId).name}${subject ? ', materia '+subject : ''}${period ? ', periodo '+period : ''}.`, 'empty');
        return;
      }
      updateChart(filtersInUse);
    } catch (error) {
      if (currentRequest !== requestId || !isActive()) return;
      if (error.name === 'AbortError') return;
      results.setAttribute('aria-busy', 'false');
      setStatus('No se pudieron cargar las calificaciones. Comprueba la conexión e inténtalo de nuevo.', 'error');
      const retry = make('button', 'Intentar de nuevo', { type: 'button' });
      retry.addEventListener('click', loadStudentNotes);
      results.replaceChildren(retry);
    } finally {
      viewSignal?.removeEventListener('abort', abortWithView);
    }
  };

  studentSelect.addEventListener('change', () => {
    subjectInput.value = '';
    periodSelect.value = '';
    syncClearFilters();
    saveFilters();
    loadStudentNotes();
  });
  subjectInput.addEventListener('input', syncClearFilters);
  periodSelect.addEventListener('change', syncClearFilters);
  filters.addEventListener('submit', event => { event.preventDefault(); saveFilters(); loadStudentNotes(); });
  clearFilters.addEventListener('click', () => { subjectInput.value = ''; periodSelect.value = ''; syncClearFilters(); saveFilters(); loadStudentNotes(); });
  if (availableStudents.length === 1) loadStudentNotes();
  else { saveFilters(); setStatus('Selecciona un estudiante para consultar sus calificaciones.'); }
}
