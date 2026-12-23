window.NSViews = window.NSViews || {};

window.NSViews.review = function (container) {
  const esc = window.NSRenderer.esc;
  const renderRich = window.NSRenderer.renderRich;
  const lectures = window.NS_LECTURES || [];
  let modeFilter = 'all'; // all | dont_know | partial | favorites | due | mistakes
  let lecFilter = 'all';

  function gather() {
    const state = window.NSStore.getState();
    const now = Date.now();
    const out = [];
    lectures.forEach(lec => {
      if (lecFilter !== 'all' && lec.id !== lecFilter) return;
      (lec.questions || []).forEach(q => {
        const st = state.questionStatus[q.id];
        const isFav = Boolean(state.favorites[q.id]);
        const isDontKnow = st && st.rating === 'dont_know';
        const isPartial = st && st.rating === 'partial';
        const isDue = st && st.nextReview && new Date(st.nextReview).getTime() <= now;

        const include =
          (modeFilter === 'all' && (isDontKnow || isPartial || isFav || isDue)) ||
          (modeFilter === 'dont_know' && isDontKnow) ||
          (modeFilter === 'partial' && isPartial) ||
          (modeFilter === 'favorites' && isFav) ||
          (modeFilter === 'due' && isDue);

        if (include) {
          out.push({ ...q, lectureId: lec.id, lectureNumber: lec.number, rating: st ? st.rating : 'new', isFav });
        }
      });
    });
    return out;
  }

  function render() {
    const items = gather();
    const mistakesCount = Object.keys(window.NSStore.getState().quizMistakes || {}).length;

    container.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Повторение</h1>
        <p class="page-subtitle">Сюда автоматически попадают вопросы со статусами «Не знаю», «Частично знаю», избранные и вопросы с наступившим сроком интервального повторения.</p>
      </div>

      <div class="tabs">
        ${[
          ['all', 'Все для повторения'],
          ['dont_know', 'Не знаю'],
          ['partial', 'Частично знаю'],
          ['favorites', 'Избранные'],
          ['due', 'Пора повторить']
        ].map(([k, lbl]) => `<button class="tab-btn ${modeFilter === k ? 'active' : ''}" data-rmode="${k}">${lbl}</button>`).join('')}
        ${mistakesCount ? `<a href="#/quiz" class="btn btn-danger btn-sm">Ошибки тестов (${mistakesCount}) →</a>` : ''}
      </div>

      <div class="filter-bar">
        <select class="select-input" id="rev-lec-filter">
          <option value="all">Все лекции</option>
          ${lectures.map(l => `<option value="${l.id}" ${lecFilter === l.id ? 'selected' : ''}>Лекция ${l.number}: ${esc(l.title.slice(0, 48))}</option>`).join('')}
        </select>
        <span class="badge badge-neutral">Вопросов: ${items.length}</span>
      </div>

      ${items.length ? items.map(q => `
        <div class="q-card">
          <div class="q-card-header">
            <div>
              <div class="q-card-meta">
                <span class="lecture-num">Лекция ${q.lectureNumber}</span>
                ${q.rating === 'dont_know' ? '<span class="badge badge-danger">Не знаю</span>'
                  : q.rating === 'partial' ? '<span class="badge badge-warning">Частично</span>'
                  : q.rating === 'know' ? '<span class="badge badge-success">Знаю</span>'
                  : '<span class="badge badge-neutral">Новый</span>'}
                ${q.isFav ? '<span class="badge badge-warning">★ Избранное</span>' : ''}
              </div>
              <h3 class="q-card-title">${esc(q.question)}</h3>
            </div>
            <button class="btn btn-ghost btn-sm" data-unfav="${esc(q.id)}">${q.isFav ? 'Убрать ★' : 'В избранное ☆'}</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" data-rev-toggle="${esc(q.id)}">Показать ответ</button>
            <button class="btn btn-success btn-sm" data-rev-rate="${esc(q.id)}" data-val="know">Знаю</button>
            <button class="btn btn-warning btn-sm" data-rev-rate="${esc(q.id)}" data-val="partial">Частично</button>
            <button class="btn btn-danger btn-sm" data-rev-rate="${esc(q.id)}" data-val="dont_know">Не знаю</button>
          </div>
          <div class="q-answer-panel" id="rev-ans-${esc(q.id)}" hidden>
            <p class="q-short-answer">${renderRich(q.shortAnswer)}</p>
            <div class="q-source-ref">Источник: ${esc(q.sourceReference || `Лекция ${q.lectureNumber}`)}</div>
          </div>
        </div>`).join('') : `
        <div class="empty-state">
          <h3>Список повторения пока пуст</h3>
          <p>Отмечайте сложные вопросы как «Не знаю» или «Частично знаю» либо добавляйте их в избранное.</p>
          <a href="#/questions" class="btn btn-primary">Открыть контрольные вопросы</a>
        </div>`}
    `;

    container.querySelectorAll('[data-rmode]').forEach(b => b.addEventListener('click', () => { modeFilter = b.getAttribute('data-rmode'); render(); }));
    container.querySelector('#rev-lec-filter').addEventListener('change', e => { lecFilter = e.target.value; render(); });
    container.querySelectorAll('[data-rev-toggle]').forEach(b => b.addEventListener('click', () => {
      const p = container.querySelector('#rev-ans-' + b.getAttribute('data-rev-toggle'));
      if (p) { p.hidden = !p.hidden; b.textContent = p.hidden ? 'Показать ответ' : 'Скрыть ответ'; }
    }));
    container.querySelectorAll('[data-rev-rate]').forEach(b => b.addEventListener('click', () => {
      window.NSStore.rateQuestion(b.getAttribute('data-rev-rate'), b.getAttribute('data-val'));
      window.NSRenderer.toast('Статус обновлён');
      render();
    }));
    container.querySelectorAll('[data-unfav]').forEach(b => b.addEventListener('click', () => {
      window.NSStore.toggleFavorite(b.getAttribute('data-unfav'));
      render();
    }));
  }

  render();
};
