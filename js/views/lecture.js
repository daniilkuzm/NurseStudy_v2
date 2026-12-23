window.NSViews = window.NSViews || {};

window.NSViews.lecture = function (container, params) {
  const esc = window.NSRenderer.esc;
  const lectures = window.NS_LECTURES || [];
  const lec = lectures.find(l => l.id === params.lectureId) || lectures[0];
  if (!lec) {
    container.innerHTML = `<div class="empty-state"><h3>Лекция не найдена</h3><a href="#/" class="btn btn-primary">На главную</a></div>`;
    return;
  }

  const sections = lec.sections || [];
  const activeSec = (params.sectionId && sections.find(s => s.id === params.sectionId)) || sections[0];
  const activeIdx = sections.findIndex(s => s.id === activeSec.id);
  const lp = window.NSStore.getLectureProgress(lec);
  const isDone = window.NSStore.isSectionComplete(activeSec.id);

  window.NSStore.setLastOpened(lec.id, activeSec.id);

  const tocHTML = sections.map((s, idx) => {
    const done = window.NSStore.isSectionComplete(s.id);
    const active = s.id === activeSec.id;
    return `<li>
      <button class="toc-item ${active ? 'active' : ''} ${done ? 'done' : ''}" data-sec-id="${esc(s.id)}">
        <span class="toc-check">${done ? '✓' : ''}</span>
        <span>${idx + 1}. ${esc(s.title)}</span>
      </button>
    </li>`;
  }).join('');

  const prevSec = activeIdx > 0 ? sections[activeIdx - 1] : null;
  const nextSec = activeIdx < sections.length - 1 ? sections[activeIdx + 1] : null;

  const noteHTML = lec.auditNote
    ? `<div class="block-warning" style="margin:12px 0 18px;">
        <span class="block-label">Примечание редактора</span>
        <div style="font-size:0.88rem;">${esc(lec.auditNote)}</div>
      </div>`
    : '';

  const goalHTML = lec.goal
    ? `<div class="lecture-goal-box">
        <h4>Цель занятия</h4>
        <div style="white-space:pre-line;">${esc(lec.goal)}</div>
      </div>`
    : '';

  container.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
      <a href="#/" class="btn btn-ghost btn-sm">← Все лекции</a>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="#/questions/${lec.id}" class="btn btn-secondary btn-sm">Контрольные вопросы (${(lec.questions || []).length})</a>
        <a href="#/quiz?lecture=${lec.id}" class="btn btn-primary btn-sm">Пройти тест</a>
      </div>
    </div>

    <button class="btn btn-secondary btn-sm mobile-toc-toggle" id="mobile-toc-btn">☰ Содержание (${activeIdx + 1}/${sections.length})</button>

    <div class="study-layout">
      <aside class="study-toc" id="study-toc">
        <div class="study-toc-header">
          <span>Содержание</span>
          <span>${lp.pct}%</span>
        </div>
        <div class="progress-track" style="margin-bottom:12px;"><div class="progress-fill" style="width:${lp.pct}%"></div></div>
        <ul class="toc-list">${tocHTML}</ul>
        <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--color-border);display:flex;flex-direction:column;gap:6px;">
          <a href="#/questions/${lec.id}" class="btn btn-secondary btn-sm" style="width:100%;">Вопросы лекции (${(lec.questions || []).length})</a>
          <a href="#/quiz?lecture=${lec.id}" class="btn btn-primary btn-sm" style="width:100%;">Тест по лекции</a>
        </div>
      </aside>

      <article class="study-article">
        <div class="study-article-inner">
          <div class="lecture-meta-bar">
            <span class="lecture-num">Лекция ${lec.number}</span>
            <span class="badge badge-neutral">${lp.doneSections} из ${lp.totalSections} разделов изучено</span>
            ${lec.sourceFile ? `<span class="badge badge-neutral" title="Исходный файл">Файл: ${esc(lec.sourceFile)}</span>` : ''}
          </div>
          <h1 class="lecture-h1">${esc(lec.title)}</h1>
          ${noteHTML}
          ${activeIdx === 0 ? goalHTML : ''}

          <div class="section-header-bar">
            <h2 class="section-h2">${activeIdx + 1}. ${esc(activeSec.title)}</h2>
            <button class="btn ${isDone ? 'btn-success' : 'btn-secondary'} btn-sm" id="toggle-sec-done">
              ${isDone ? '✓ Раздел изучен' : 'Отметить изученным'}
            </button>
          </div>

          <div class="section-body">
            ${window.NSRenderer.renderBlocks(activeSec.blocks)}
          </div>

          <div class="section-nav-footer">
            <div>
              ${prevSec ? `<a href="#/lecture/${lec.id}/${prevSec.id}" class="btn btn-secondary btn-sm">← ${esc(prevSec.title)}</a>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${nextSec
                ? `<a href="#/lecture/${lec.id}/${nextSec.id}" class="btn btn-primary btn-sm">Далее: ${esc(nextSec.title)} →</a>`
                : `<a href="#/questions/${lec.id}" class="btn btn-primary btn-sm">Перейти к вопросам (${(lec.questions || []).length}) →</a>`}
            </div>
          </div>
        </div>
      </article>
    </div>
  `;

  window.NSRenderer.bindGlobalModalTriggers(container);

  container.querySelectorAll('[data-sec-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.location.hash = `#/lecture/${lec.id}/${btn.getAttribute('data-sec-id')}`;
    });
  });

  const mobileTocBtn = container.querySelector('#mobile-toc-btn');
  const tocEl = container.querySelector('#study-toc');
  if (mobileTocBtn && tocEl) {
    mobileTocBtn.addEventListener('click', () => tocEl.classList.toggle('open'));
  }

  const toggleBtn = container.querySelector('#toggle-sec-done');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      window.NSStore.toggleSectionComplete(activeSec.id);
      window.NSViews.lecture(container, params);
      window.NSRenderer.toast(window.NSStore.isSectionComplete(activeSec.id) ? 'Раздел отмечен изученным' : 'Отметка снята');
    });
  }
};
