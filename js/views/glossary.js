window.NSViews = window.NSViews || {};

window.NSViews.glossary = function (container, params) {
  const esc = window.NSRenderer.esc;
  const all = (window.NS_GLOSSARY || []).slice().sort((a, b) => a.term.localeCompare(b.term, 'ru'));
  let query = params.q || '';

  function render() {
    const q = query.trim().toLowerCase();
    const list = q ? all.filter(g => (g.term + ' ' + g.definition).toLowerCase().includes(q)) : all;

    container.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Словарь медицинских терминов (${all.length})</h1>
        <p class="page-subtitle">Только определения из предоставленных 12 лекций — без неподтверждённых дополнений.</p>
      </div>

      <div class="filter-bar">
        <input type="text" class="text-input" id="gloss-search" style="flex:1;max-width:420px;" placeholder="Поиск термина..." value="${esc(query)}" />
        <span class="badge badge-neutral">Найдено: ${list.length}</span>
      </div>

      <div class="grid-2">
        ${list.map(g => `
          <div class="block-definition" style="margin:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
              <div class="block-definition-term" style="margin:0;">${esc(g.term)}</div>
              <a href="#/lecture/lec${String(g.lectureNumber).padStart(2, '0')}" class="badge badge-neutral">Лекция ${g.lectureNumber}</a>
            </div>
            <p class="block-definition-text">${esc(g.definition)}</p>
          </div>`).join('')}
      </div>
    `;

    const inp = container.querySelector('#gloss-search');
    inp.addEventListener('input', () => {
      query = inp.value;
      const pos = inp.selectionStart;
      render();
      const next = container.querySelector('#gloss-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
  }

  render();
};
