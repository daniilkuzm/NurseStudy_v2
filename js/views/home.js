window.NSViews = window.NSViews || {};

window.NSViews.home = function (container) {
  const esc = window.NSRenderer.esc;
  const stats = window.NSStore.getGlobalStats();
  const state = window.NSStore.getState();
  const lectures = window.NS_LECTURES || [];

  let continueHTML = '';
  if (state.lastOpened && state.lastOpened.lectureId) {
    const lec = lectures.find(l => l.id === state.lastOpened.lectureId);
    if (lec) {
      const sec = (lec.sections || []).find(s => s.id === state.lastOpened.sectionId);
      const target = sec ? `#/lecture/${lec.id}/${sec.id}` : `#/lecture/${lec.id}`;
      continueHTML = `
        <div class="continue-card">
          <div>
            <div class="continue-label">Продолжить обучение</div>
            <div class="continue-title">Лекция ${lec.number}. ${esc(lec.title)}${sec ? ` — ${esc(sec.title)}` : ''}</div>
          </div>
          <a href="${target}" class="btn btn-primary">Продолжить изучение</a>
        </div>`;
    }
  } else if (lectures.length) {
    continueHTML = `
      <div class="continue-card">
        <div>
          <div class="continue-label">Начните обучение</div>
          <div class="continue-title">Лекция ${lectures[0].number}. ${esc(lectures[0].title)}</div>
        </div>
        <a href="#/lecture/${lectures[0].id}" class="btn btn-primary">Открыть первую лекцию</a>
      </div>`;
  }

  const catalogHTML = lectures.map(lec => {
    const lp = window.NSStore.getLectureProgress(lec);
    const qCount = (lec.questions || []).length;
    return `
      <article class="lecture-card">
        <div class="lecture-card-top">
          <span class="lecture-num">Лекция ${lec.number}</span>
          <span class="badge ${lp.pct === 100 ? 'badge-success' : 'badge-neutral'}">${lp.pct}% изучено</span>
        </div>
        <h3 class="lecture-card-title">${esc(lec.title)}</h3>
        <p class="lecture-card-desc">${esc(lec.shortDescription || '')}</p>
        <div class="progress-track"><div class="progress-fill" style="width:${lp.pct}%"></div></div>
        <div class="lecture-card-meta">
          <span>${lp.doneSections}/${lp.totalSections} разд. · ${qCount} вопр.</span>
          <a href="#/lecture/${lec.id}" class="btn btn-secondary btn-sm">Открыть</a>
        </div>
      </article>`;
  }).join('');

  container.innerHTML = `
    <section class="home-hero">
      <div class="home-hero-text">
        <h1>NurseStudy</h1>
        <p>Персональная медицинская образовательная платформа по специальности «Сестринское дело» (Казахстан): 12 переработанных лекций, эталонные ответы к контрольным вопросам, таблицы, карты триажа и тестирование.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="#/quiz" class="btn btn-primary">Начать тест</a>
        <a href="#/questions" class="btn btn-secondary">Вопросы</a>
      </div>
    </section>

    ${continueHTML}

    <div class="grid-4" style="margin-bottom:20px;">
      <div class="stat-tile">
        <div class="stat-value">${stats.doneLectures} / ${stats.totalLectures}</div>
        <div class="stat-label">Изучено лекций</div>
      </div>
      <div class="stat-tile">
        <div class="stat-value">${stats.pct}%</div>
        <div class="stat-label">Общий прогресс (${stats.doneSections}/${stats.totalSections} разд.)</div>
      </div>
      <div class="stat-tile">
        <div class="stat-value">${stats.answeredQuestions} / ${stats.totalQuestions}</div>
        <div class="stat-label">Пройдено контрольных вопросов</div>
      </div>
      <div class="stat-tile">
        <div class="stat-value">${stats.avgQuiz !== null ? stats.avgQuiz + '%' : '—'}</div>
        <div class="stat-label">Средний результат тестов (${stats.quizCount})</div>
      </div>
    </div>

    <div class="quick-links">
      <a href="#/review" class="btn btn-secondary btn-sm">Повторение (${stats.reviewCount})</a>
      <a href="#/favorites" class="btn btn-secondary btn-sm">Избранное (${stats.favCount})</a>
      <a href="#/quiz" class="btn btn-secondary btn-sm">Тестирование</a>
      <a href="#/glossary" class="btn btn-secondary btn-sm">Словарь терминов</a>
      <a href="#/progress" class="btn btn-secondary btn-sm">Статистика и результаты</a>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
      <h2 style="margin:0;font-size:1.22rem;">Каталог лекций (${lectures.length})</h2>
    </div>

    <div class="grid-3">${catalogHTML}</div>
  `;
};
