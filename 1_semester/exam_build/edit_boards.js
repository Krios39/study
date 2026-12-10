(() => {
  const KEY = 'examBoards:v2:';
  const boards = [...document.querySelectorAll('.eb-unit[data-topic]')];
  if (!boards.length) return;
  const built = new Map(boards.map(b => [b.dataset.topic, b.innerHTML]));
  const btnSave = document.getElementById('eb-save');
  const btnResetAll = document.getElementById('eb-reset-all');
  const status = document.getElementById('eb-status');
  let fileHandle = null;
  const timers = new Map();

  const clean = b => {
    const c = b.cloneNode(true);
    c.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable'));
    return c.innerHTML;
  };

  const updateStatus = () => {
    const local = boards.filter(b => b.classList.contains('eb-local')).length;
    const file = boards.filter(b => b.dataset.fileEdit).length;
    const parts = [];
    if (local) parts.push(`не сохранено в файл: ${local}`);
    if (file) parts.push(`правки из файла: ${file}`);
    status.textContent = parts.join(' · ');
  };

  const persist = b => {
    const n = b.dataset.topic;
    const html = clean(b);
    if (html === built.get(n)) {
      localStorage.removeItem(KEY + n);
      b.classList.remove('eb-local');
    } else {
      localStorage.setItem(KEY + n, html);
      b.classList.add('eb-local');
    }
    syncTools(b);
    updateStatus();
  };

  const lockInner = b => {
    b.querySelectorAll('svg, .katex').forEach(e => e.setAttribute('contenteditable', 'false'));
  };

  const isEditing = b => b.classList.contains('eb-editing');

  const setEditing = (b, on) => {
    b.classList.toggle('eb-editing', on);
    if (on) {
      b.setAttribute('contenteditable', 'true');
      b.spellcheck = false;
      lockInner(b);
      b.focus();
    } else {
      b.removeAttribute('contenteditable');
      b.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable'));
      clearTimeout(timers.get(b));
      persist(b);
    }
    syncTools(b);
  };

  const tools = new Map();

  const syncTools = b => {
    const t = tools.get(b);
    if (!t) return;
    const on = isEditing(b);
    t.edit.textContent = on ? '✓ Готово' : '✎ Редактировать доску';
    t.edit.classList.toggle('eb-primary', on);
    t.undo.hidden = !b.classList.contains('eb-local');
    t.hint.hidden = !on;
    t.mark.hidden = on || !(b.classList.contains('eb-local') || b.dataset.fileEdit);
    t.mark.textContent = b.classList.contains('eb-local') ? 'изменено, не сохранено в файл' : 'правка из файла';
  };

  for (const b of boards) {
    const saved = localStorage.getItem(KEY + b.dataset.topic);
    if (saved !== null) {
      if (saved === built.get(b.dataset.topic)) localStorage.removeItem(KEY + b.dataset.topic);
      else { b.innerHTML = saved; b.classList.add('eb-local'); }
    }
    const bar = document.createElement('div');
    bar.className = 'eb-tools';
    const edit = document.createElement('button');
    edit.onclick = () => setEditing(b, !isEditing(b));
    const undo = document.createElement('button');
    undo.textContent = '↺ Вернуть как было';
    undo.onclick = () => {
      if (!confirm('Вернуть доску темы ' + b.dataset.topic + ' к версии страницы? Несохранённые правки этой доски пропадут.')) return;
      b.innerHTML = built.get(b.dataset.topic);
      if (isEditing(b)) lockInner(b);
      persist(b);
    };
    const mark = document.createElement('span');
    mark.className = 'eb-mark';
    const hint = document.createElement('span');
    hint.className = 'eb-hint';
    hint.textContent = 'печатай прямо на доске и в объяснении под ней · двойной клик по формуле или подписи на схеме — изменить её';
    bar.append(edit, undo, mark, hint);
    b.before(bar);
    tools.set(b, { edit, undo, mark, hint });
    syncTools(b);
  }
  updateStatus();

  document.addEventListener('input', e => {
    const b = e.target.closest && e.target.closest('.eb-unit[data-topic]');
    if (!b) return;
    clearTimeout(timers.get(b));
    timers.set(b, setTimeout(() => persist(b), 300));
  });

  document.addEventListener('dblclick', e => {
    const b = e.target.closest && e.target.closest('.eb-unit[data-topic]');
    if (!b || !isEditing(b)) return;
    const k = e.target.closest('.katex');
    if (k) {
      e.preventDefault();
      const ann = k.querySelector('annotation[encoding="application/x-tex"]');
      const tex = prompt('Формула (LaTeX):', ann ? ann.textContent : '');
      if (tex === null || !window.katex) return;
      const display = k.closest('.katex-display');
      const target = display || k;
      const tmp = document.createElement('span');
      katex.render(tex, tmp, { displayMode: !!display, throwOnError: false, strict: 'ignore', output: 'htmlAndMathml' });
      target.replaceWith(tmp.firstElementChild);
      lockInner(b);
      persist(b);
      return;
    }
    const txt = e.target.closest('svg text, svg tspan');
    if (txt) {
      e.preventDefault();
      const v = prompt('Подпись на схеме:', txt.textContent);
      if (v === null) return;
      txt.textContent = v;
      persist(b);
    }
  });

  const collect = () => {
    const out = {};
    for (const b of boards) {
      if (b.classList.contains('eb-local') || b.dataset.fileEdit) out[b.dataset.topic] = { html: clean(b) };
    }
    return JSON.stringify(out, null, 1);
  };

  const save = async () => {
    boards.filter(isEditing).forEach(persist);
    const data = collect();
    if (window.showSaveFilePicker) {
      try {
        if (!fileHandle) fileHandle = await showSaveFilePicker({ suggestedName: 'exam_topics_edits.json', types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] });
        const w = await fileHandle.createWritable();
        await w.write(data);
        await w.close();
        status.textContent = 'сохранено в ' + fileHandle.name + ' — пересобери страницу, чтобы правки стали её частью';
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = 'exam_topics_edits.json';
    a.click();
    status.textContent = 'файл скачан — положи его рядом с exam_topics.html и пересобери страницу';
  };

  btnSave.onclick = save;
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && boards.some(isEditing)) { e.preventDefault(); save(); }
    if (e.key === 'Escape') {
      const b = document.activeElement && document.activeElement.closest && document.activeElement.closest('.eb-unit.eb-editing');
      if (b) setEditing(b, false);
    }
  });

  btnResetAll.onclick = () => {
    const local = boards.filter(b => b.classList.contains('eb-local'));
    if (!local.length) return;
    if (!confirm('Сбросить несохранённые правки на ' + local.length + ' досках?')) return;
    for (const b of local) {
      localStorage.removeItem(KEY + b.dataset.topic);
      b.innerHTML = built.get(b.dataset.topic);
      b.classList.remove('eb-local');
      if (isEditing(b)) lockInner(b);
      syncTools(b);
    }
    updateStatus();
  };
})();
