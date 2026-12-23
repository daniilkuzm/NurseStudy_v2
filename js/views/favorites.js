window.NSViews = window.NSViews || {};

window.NSViews.favorites = function (container) {
  const esc = window.NSRenderer.esc;
  const renderRich = window.NSRenderer.renderRich;
  const state = window.NSStore.getState();
  const favIds = Object.keys(state.favorites || {});
  const items = [];

  (window.NS_LECTURES || []).forEach(lec => {
    (lec.questions || []).forEach(q => {
      if (state.favorites[q.id]) {
        items.push({ ...q, lectureId: lec.id, lectureNumber: lec.number });
      }
    });
  });

  container.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Избранное (${items.length})</h1>
      <p class="page-subtitle">Сохранённые вами контрольные вопросы для быстрого доступа перед опросом или экзаменом.</p>
    </div>

    ${items.length ? items.map(q => `
      <div class="q-card">
        <div class="q-card-header">
          <div>
            <div class="q-card-meta">
              <span class="lecture-num">Лекция ${q.lectureNumber}</span>
            </div>
            <h3 class="q-card-title">${esc(q.question)}</h3>
          </div>
          <button class="btn btn-warning btn-sm" data-rm-fav="${esc(q.id)}">★ Убрать</button>
        </div>
        <div class="q-answer-panel" style="margin-top:8px;">
          <p class="q-short-answer" style="margin-bottom:6px;">${renderRich(q.shortAnswer)}</p>
          <a href="#/questions/${esc(q.lectureId)}?focus=${esc(q.id)}" style="font-size:0.84rem;font-weight:600;">Открыть полный ответ →</a>
        </div>
      </div>`).join('') : `
      <div class="empty-state">
        <h3>В избранном пока пусто</h3>
        <p>Нажимайте звёздочку «☆» рядом с любым контрольным вопросом, чтобы сохранить его здесь.</p>
        <a href="#/questions" class="btn btn-primary">Перейти к вопросам</a>
      </div>`}
  `;

  container.querySelectorAll('[data-rm-fav]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.NSStore.toggleFavorite(btn.getAttribute('data-rm-fav'));
      window.NSViews.favorites(container);
    });
  });
};
