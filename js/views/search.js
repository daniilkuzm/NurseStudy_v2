window.NSViews = window.NSViews || {};

window.NSViews.search = function (container, params) {
  const esc = window.NSRenderer.esc;
  let query = params.q || '';

  function render() {
    const results = query.trim().length >= 2 ? window.NSSearch.search(query) : [];
    const typeLabel = t => t === 'lecture' ? 'Лекция' : t === 'section' ? 'Раздел' : t === 'question' ? 'Вопрос / ответ' : 'Термин';

    container.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Поиск по материалам</h1>
        <p class="page-subtitle">Ищет по названиям лекций, разделам, текстам, таблицам, терминам, контрольным вопросам и эталонным ответам.</p>
      </div>

      <div class="filter-bar">
        <input type="text" class="text-input" id="page-search-inp" style="flex:1;max-width:520px;" placeholder="Например: триаж, пролежни, пульс, Фаулер, шприц..." value="${esc(query)}" />
        <span class="badge badge-neutral">Результатов: ${results.length}</span>
      </div>

      ${query.trim().length < 2
        ? `<div class="empty-state"><h3>Введите минимум 2 символа</h3><p>Поиск мгновенно найдёт нужный раздел, термин или эталонный ответ.</p></div>`
        : results.length
          ? results.map(r => `
            <a class="search-result-card" href="${esc(r.route)}">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                <span class="lecture-num">${r.lectureNum ? 'Лекция ' + r.lectureNum : 'Словарь'}</span>
                <span class="badge badge-neutral">${typeLabel(r.type)}</span>
                <span style="font-size:0.82rem;color:var(--color-text-muted);">${esc(r.sectionTitle)}</span>
              </div>
              <div style="font-weight:700;color:var(--color-text);margin-bottom:3px;">${window.NSSearch.highlight(r.lectureTitle, query)}</div>
              <div style="font-size:0.88rem;color:var(--color-text-secondary);line-height:1.48;">${window.NSSearch.highlight(r.snippet, query)}</div>
            </a>`).join('')
          : `<div class="empty-state"><h3>Ничего не найдено</h3><p>По запросу «${esc(query)}» совпадений не обнаружено.</p></div>`}
    `;

    const inp = container.querySelector('#page-search-inp');
    inp.addEventListener('input', () => {
      query = inp.value;
      const pos = inp.selectionStart;
      render();
      const next = container.querySelector('#page-search-inp');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
  }

  render();
};
