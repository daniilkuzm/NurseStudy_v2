window.NSViews = window.NSViews || {};

window.NSViews.progress = function (container) {
  const esc = window.NSRenderer.esc;
  const stats = window.NSStore.getGlobalStats();
  const state = window.NSStore.getState();
  const lectures = window.NS_LECTURES || [];

  const lecRows = lectures.map(lec => {
    const lp = window.NSStore.getLectureProgress(lec);
    const qs = lec.questions || [];
    const know = qs.filter(q => state.questionStatus[q.id]?.rating === 'know').length;
    const part = qs.filter(q => state.questionStatus[q.id]?.rating === 'partial').length;
    const dk = qs.filter(q => state.questionStatus[q.id]?.rating === 'dont_know').length;
    return `
      <tr>
        <td><strong>${lec.number}.</strong> <a href="#/lecture/${lec.id}">${esc(lec.title)}</a></td>
        <td>${lp.doneSections}/${lp.totalSections} (${lp.pct}%)</td>
        <td>${know}</td>
        <td>${part}</td>
        <td>${dk}</td>
      </tr>`;
  }).join('');

  const historyRows = (state.quizHistory || []).map(h => `
    <tr>
      <td>${new Date(h.date).toLocaleString('ru-RU')}</td>
      <td>${esc(h.label)}</td>
      <td>${h.correct}/${h.total}</td>
      <td><span class="badge ${h.percent >= 70 ? 'badge-success' : 'badge-warning'}">${h.percent}%</span></td>
    </tr>`).join('');

  container.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Прогресс и результаты</h1>
      <p class="page-subtitle">Вся статистика рассчитывается локально на основе ваших реальных действий. Данные можно экспортировать и перенести на другое устройство.</p>
    </div>

    <div class="grid-4" style="margin-bottom:22px;">
      <div class="stat-tile"><div class="stat-value">${stats.pct}%</div><div class="stat-label">Разделов изучено (${stats.doneSections}/${stats.totalSections})</div></div>
      <div class="stat-tile"><div class="stat-value">${stats.answeredQuestions}/${stats.totalQuestions}</div><div class="stat-label">Вопросов оценено</div></div>
      <div class="stat-tile"><div class="stat-value">${stats.favCount}</div><div class="stat-label">В избранном</div></div>
      <div class="stat-tile"><div class="stat-value">${stats.avgQuiz !== null ? stats.avgQuiz + '%' : '—'}</div><div class="stat-label">Средний балл (${stats.quizCount} тест.)</div></div>
    </div>

    <div class="card" style="margin-bottom:20px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
        <h3 style="margin:0;font-size:1.05rem;">Управление данными</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="btn-export">Экспорт прогресса (JSON)</button>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            Импорт JSON
            <input type="file" id="inp-import" accept=".json,application/json" style="display:none;" />
          </label>
          <button class="btn btn-danger btn-sm" id="btn-reset">Сбросить прогресс</button>
        </div>
      </div>
      <p style="margin:0;font-size:0.84rem;color:var(--color-text-secondary);">Экспортируйте файл JSON перед очисткой браузера. При импорте проверяется корректность структуры файла.</p>
    </div>

    <div class="table-block" style="margin-bottom:20px;">
      <div class="table-toolbar"><span class="table-caption">Сводка по лекциям</span></div>
      <div class="table-scroll">
        <table class="med-table">
          <thead>
            <tr>
              <th>Лекция</th>
              <th>Разделы</th>
              <th>Знаю</th>
              <th>Частично</th>
              <th>Не знаю</th>
            </tr>
          </thead>
          <tbody>${lecRows}</tbody>
        </table>
      </div>
    </div>

    <div class="table-block">
      <div class="table-toolbar"><span class="table-caption">История тестирования (${(state.quizHistory || []).length})</span></div>
      ${historyRows ? `
        <div class="table-scroll">
          <table class="med-table">
            <thead><tr><th>Дата</th><th>Режим</th><th>Верно</th><th>Результат</th></tr></thead>
            <tbody>${historyRows}</tbody>
          </table>
        </div>` : `<div style="padding:20px;font-size:0.9rem;color:var(--color-text-secondary);">Тесты ещё не проходились. <a href="#/quiz">Пройти первый тест →</a></div>`}
    </div>
  `;

  container.querySelector('#btn-export').addEventListener('click', () => {
    window.NSStore.exportJSON();
    window.NSRenderer.toast('Файл прогресса экспортирован');
  });

  container.querySelector('#inp-import').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = window.NSStore.importJSON(reader.result);
      if (res.ok) {
        window.NSRenderer.toast('Прогресс успешно импортирован');
        window.NSViews.progress(container);
      } else {
        window.NSRenderer.toast('Ошибка импорта: ' + res.error);
      }
    };
    reader.readAsText(file);
  });

  container.querySelector('#btn-reset').addEventListener('click', () => {
    if (confirm('Вы уверены, что хотите полностью сбросить весь прогресс, избранное и историю тестов?')) {
      window.NSStore.resetAll();
      window.NSRenderer.toast('Прогресс сброшен');
      window.NSViews.progress(container);
    }
  });
};
