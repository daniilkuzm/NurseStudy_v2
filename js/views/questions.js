window.NSViews = window.NSViews || {};

window.NSViews.questions = function (container, params) {
  const esc = window.NSRenderer.esc;
  const renderRich = window.NSRenderer.renderRich;
  const lectures = window.NS_LECTURES || [];
  let selectedLec = params.lectureId || 'all';
  let statusFilter = 'all';
  const focusId = params.focus || null;

  function collectQuestions() {
    const list = [];
    lectures.forEach(lec => {
      if (selectedLec !== 'all' && lec.id !== selectedLec) return;
      (lec.questions || []).forEach(q => {
        const st = window.NSStore.getQuestionStatus(q.id);
        const rating = st ? st.rating : 'new';
        if (statusFilter !== 'all' && statusFilter !== rating) return;
        list.push({ ...q, lectureId: lec.id, lectureNumber: lec.number, lectureTitle: lec.title, rating });
      });
    });
    return list;
  }

  function renderRatingBadge(r) {
    if (r === 'know') return '<span class="badge badge-success">Знаю</span>';
    if (r === 'partial') return '<span class="badge badge-warning">Частично знаю</span>';
    if (r === 'dont_know') return '<span class="badge badge-danger">Не знаю</span>';
    return '<span class="badge badge-neutral">Не оценен</span>';
  }

  function formatDetailedAnswer(text) {
    if (!text) return '';
    const lines = String(text).split('\n').filter(Boolean);
    let html = '';
    let inUl = false;
    let inOl = false;
    const closeLists = () => {
      if (inUl) { html += '</ul>'; inUl = false; }
      if (inOl) { html += '</ol>'; inOl = false; }
    };
    lines.forEach(raw => {
      const l = raw.trim();
      if (/^[-•]\s+/.test(l)) {
        if (inOl) { html += '</ol>'; inOl = false; }
        if (!inUl) { html += '<ul>'; inUl = true; }
        html += `<li>${renderRich(l.replace(/^[-•]\s+/, ''))}</li>`;
      } else if (/^\d+[\.\)]\s+/.test(l)) {
        if (inUl) { html += '</ul>'; inUl = false; }
        if (!inOl) { html += '<ol>'; inOl = true; }
        html += `<li>${renderRich(l.replace(/^\d+[\.\)]\s+/, ''))}</li>`;
      } else {
        closeLists();
        html += `<p>${renderRich(l)}</p>`;
      }
    });
    closeLists();
    return html;
  }

  function renderCard(q) {
    const fav = window.NSStore.isFavorite(q.id);
    const expanded = focusId === q.id;
    return `
      <div class="q-card" id="qcard-${esc(q.id)}">
        <div class="q-card-header">
          <div>
            <div class="q-card-meta">
              <span class="lecture-num">Лекция ${q.lectureNumber}</span>
              ${renderRatingBadge(q.rating)}
            </div>
            <h3 class="q-card-title">${esc(q.question)}</h3>
          </div>
          <button class="btn ${fav ? 'btn-warning' : 'btn-ghost'} btn-sm" data-fav-btn="${esc(q.id)}" title="${fav ? 'Убрать из избранного' : 'В избранное'}">
            ${fav ? '★ В избранном' : '☆'}
          </button>
        </div>

        <textarea class="textarea-input" placeholder="Сформулируйте свой ответ здесь (по желанию, для тренировки перед устным ответом)..." data-user-ans="${esc(q.id)}"></textarea>

        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center;">
          <button class="btn btn-primary btn-sm" data-toggle-ans="${esc(q.id)}">${expanded ? 'Скрыть эталонный ответ' : 'Показать эталонный ответ'}</button>
          <a href="#/lecture/${esc(q.lectureId)}" class="btn btn-ghost btn-sm">К лекции</a>
        </div>

        <div class="q-answer-panel" id="ans-${esc(q.id)}" ${expanded ? '' : 'hidden'}>
          <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-primary-dark);margin-bottom:4px;">Краткий ответ</div>
          <p class="q-short-answer">${renderRich(q.shortAnswer)}</p>

          ${q.detailedAnswer ? `<div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-primary-dark);margin-bottom:4px;">Подробный ответ</div>
            <div class="q-detailed-answer">${formatDetailedAnswer(q.detailedAnswer)}</div>` : ''}

          ${Array.isArray(q.keyPoints) && q.keyPoints.length ? `
            <div class="q-keypoints">
              <strong>Главное запомнить:</strong>
              <ul style="margin:4px 0 0;padding-left:18px;">
                ${q.keyPoints.map(k => `<li>${renderRich(k)}</li>`).join('')}
              </ul>
            </div>` : ''}

          ${q.simpleExplanation ? `
            <div class="q-simple">
              <strong>Простыми словами:</strong> ${renderRich(q.simpleExplanation)}
            </div>` : ''}

          <div class="q-source-ref">Источник: ${esc(q.sourceReference || `Лекция ${q.lectureNumber}`)}</div>

          <div class="q-self-rate">
            <span style="font-size:0.84rem;font-weight:600;color:var(--color-text-secondary);">Оцените свой ответ:</span>
            <button class="btn ${q.rating === 'know' ? 'btn-success' : 'btn-secondary'} btn-sm" data-rate-q="${esc(q.id)}" data-rate-val="know">Знаю</button>
            <button class="btn ${q.rating === 'partial' ? 'btn-warning' : 'btn-secondary'} btn-sm" data-rate-q="${esc(q.id)}" data-rate-val="partial">Частично знаю</button>
            <button class="btn ${q.rating === 'dont_know' ? 'btn-danger' : 'btn-secondary'} btn-sm" data-rate-q="${esc(q.id)}" data-rate-val="dont_know">Не знаю</button>
          </div>
        </div>
      </div>`;
  }

  function render() {
    const items = collectQuestions();
    container.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Контрольные вопросы</h1>
        <p class="page-subtitle">Сформулируйте ответ самостоятельно, затем откройте структурированный эталонный ответ и оцените свои знания.</p>
      </div>

      <div class="filter-bar">
        <select class="select-input" id="q-lec-filter" aria-label="Фильтр по лекции">
          <option value="all" ${selectedLec === 'all' ? 'selected' : ''}>Все лекции</option>
          ${lectures.map(l => `<option value="${l.id}" ${selectedLec === l.id ? 'selected' : ''}>Лекция ${l.number}: ${esc(l.title.slice(0, 48))}${l.title.length > 48 ? '…' : ''}</option>`).join('')}
        </select>

        <select class="select-input" id="q-status-filter" aria-label="Фильтр по статусу">
          <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Любой статус</option>
          <option value="new" ${statusFilter === 'new' ? 'selected' : ''}>Не оценены</option>
          <option value="dont_know" ${statusFilter === 'dont_know' ? 'selected' : ''}>Не знаю</option>
          <option value="partial" ${statusFilter === 'partial' ? 'selected' : ''}>Частично знаю</option>
          <option value="know" ${statusFilter === 'know' ? 'selected' : ''}>Знаю</option>
        </select>

        <span class="badge badge-neutral">Показано: ${items.length}</span>
      </div>

      ${items.length ? items.map(renderCard).join('') : `<div class="empty-state"><h3>Вопросов по выбранным фильтрам нет</h3><p>Попробуйте сбросить фильтр статуса или выбрать другую лекцию.</p></div>`}
    `;

    container.querySelector('#q-lec-filter').addEventListener('change', e => {
      selectedLec = e.target.value;
      render();
    });
    container.querySelector('#q-status-filter').addEventListener('change', e => {
      statusFilter = e.target.value;
      render();
    });

    container.querySelectorAll('[data-toggle-ans]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-toggle-ans');
        const panel = container.querySelector('#ans-' + qid);
        if (!panel) return;
        const willOpen = panel.hidden;
        panel.hidden = !willOpen;
        btn.textContent = willOpen ? 'Скрыть эталонный ответ' : 'Показать эталонный ответ';
      });
    });

    container.querySelectorAll('[data-fav-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-fav-btn');
        window.NSStore.toggleFavorite(qid);
        render();
      });
    });

    container.querySelectorAll('[data-rate-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-rate-q');
        const val = btn.getAttribute('data-rate-val');
        window.NSStore.rateQuestion(qid, val);
        const label = val === 'know' ? 'Отмечено: Знаю' : val === 'partial' ? 'Отмечено: Частично знаю' : 'Отмечено: Не знаю (добавлено в повторение)';
        window.NSRenderer.toast(label);
        render();
        const ans = container.querySelector('#ans-' + qid);
        const tbtn = container.querySelector(`[data-toggle-ans="${qid}"]`);
        if (ans) ans.hidden = false;
        if (tbtn) tbtn.textContent = 'Скрыть эталонный ответ';
      });
    });

    if (focusId) {
      const target = container.querySelector('#qcard-' + focusId);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }
  }

  render();
};
