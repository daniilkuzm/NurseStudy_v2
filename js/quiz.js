/* NurseStudy Quiz Engine — 4 types (single, multi, matching, input), 6 modes */
window.NSViews = window.NSViews || {};

window.NSViews.quiz = function (container, params) {
  const esc = window.NSRenderer.esc;
  const allQuestions = window.NS_QUIZZES || [];
  const lectures = window.NS_LECTURES || [];

  let session = null; // { label, mode, items, index, answers, checked, correctIds, wrongIds, finished }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normInput(s) {
    return String(s || '').trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ');
  }

  function startSession(mode, label, pool, limit) {
    const items = shuffle(pool).slice(0, limit || pool.length);
    if (!items.length) {
      window.NSRenderer.toast('Нет вопросов для выбранного режима.');
      return;
    }
    session = {
      mode,
      label,
      items,
      index: 0,
      checked: false,
      lastCorrect: false,
      selectedSingle: null,
      selectedMulti: new Set(),
      matchSelections: {},
      inputValue: '',
      correctIds: [],
      wrongIds: [],
      finished: false
    };
    render();
  }

  function renderSetup() {
    const mistakes = Object.keys(window.NSStore.getState().quizMistakes || {});
    const preLec = params.lecture || null;

    container.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Тестирование</h1>
        <p class="page-subtitle">Четыре типа заданий: один ответ, несколько ответов, установление соответствия и ввод термина.</p>
      </div>

      <div class="grid-3" style="margin-bottom:24px;">
        <div class="card card-hover">
          <span class="badge">Быстрая тренировка</span>
          <h3 style="margin:10px 0 6px;">5 вопросов</h3>
          <p style="font-size:0.88rem;color:var(--color-text-secondary);margin:0 0 14px;">Случайная выборка по всем 12 лекциям для быстрой разминки.</p>
          <button class="btn btn-primary btn-sm" id="btn-q5">Начать</button>
        </div>

        <div class="card card-hover">
          <span class="badge">Тренировка</span>
          <h3 style="margin:10px 0 6px;">10 вопросов</h3>
          <p style="font-size:0.88rem;color:var(--color-text-secondary);margin:0 0 14px;">Сбалансированный тест с разными типами заданий.</p>
          <button class="btn btn-primary btn-sm" id="btn-q10">Начать</button>
        </div>

        <div class="card card-hover">
          <span class="badge badge-danger">Ошибки</span>
          <h3 style="margin:10px 0 6px;">Повторение ошибок (${mistakes.length})</h3>
          <p style="font-size:0.88rem;color:var(--color-text-secondary);margin:0 0 14px;">Закрытие вопросов, в которых ранее были допущены ошибки.</p>
          <button class="btn btn-secondary btn-sm" id="btn-qmist" ${mistakes.length ? '' : 'disabled'}>Повторить ошибки</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:24px;">
        <div class="card">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Тест по конкретной лекции</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select class="select-input" id="sel-quiz-lec" style="flex:1;min-width:200px;">
              ${lectures.map(l => `<option value="${l.id}" ${preLec === l.id ? 'selected' : ''}>Лекция ${l.number}: ${esc(l.title.slice(0, 48))}${l.title.length > 48 ? '…' : ''}</option>`).join('')}
            </select>
            <button class="btn btn-primary btn-sm" id="btn-qlec">Начать</button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Итоговый тест</h3>
          <p style="font-size:0.88rem;color:var(--color-text-secondary);margin:0 0 12px;">Полная проверка по всем ${allQuestions.length} заданиям курса.</p>
          <button class="btn btn-primary btn-sm" id="btn-qfinal">Начать итоговый тест</button>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Проверка по нескольким лекциям</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin-bottom:14px;">
          ${lectures.map(l => `
            <label style="display:flex;align-items:center;gap:8px;font-size:0.86rem;cursor:pointer;padding:6px 8px;border:1px solid var(--color-border);border-radius:var(--radius-sm);">
              <input type="checkbox" class="multi-lec-chk" value="${l.id}" ${l.number <= 3 ? 'checked' : ''} />
              <span>Лекция ${l.number}</span>
            </label>`).join('')}
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-qmulti">Запустить по выбранным</button>
      </div>
    `;

    container.querySelector('#btn-q5').addEventListener('click', () => startSession('5q', 'Тренировка (5 вопросов)', allQuestions, 5));
    container.querySelector('#btn-q10').addEventListener('click', () => startSession('10q', 'Тренировка (10 вопросов)', allQuestions, 10));
    container.querySelector('#btn-qfinal').addEventListener('click', () => startSession('final', 'Итоговый тест', allQuestions, Math.min(allQuestions.length, 30)));
    container.querySelector('#btn-qmist').addEventListener('click', () => {
      const mSet = new Set(mistakes);
      startSession('mistakes', 'Повторение ошибок', allQuestions.filter(q => mSet.has(q.id)));
    });
    container.querySelector('#btn-qlec').addEventListener('click', () => {
      const lid = container.querySelector('#sel-quiz-lec').value;
      const lec = lectures.find(l => l.id === lid);
      startSession('lecture', `Лекция ${lec.number}`, allQuestions.filter(q => q.lectureId === lid));
    });
    container.querySelector('#btn-qmulti').addEventListener('click', () => {
      const checked = Array.from(container.querySelectorAll('.multi-lec-chk:checked')).map(c => c.value);
      if (!checked.length) {
        window.NSRenderer.toast('Выберите хотя бы одну лекцию.');
        return;
      }
      const cSet = new Set(checked);
      startSession('multi', `Выбранные лекции (${checked.length})`, allQuestions.filter(q => cSet.has(q.lectureId)));
    });
  }

  function evaluateCurrent() {
    const q = session.items[session.index];
    let ok = false;
    if (q.type === 'single') {
      ok = session.selectedSingle === q.correct;
    } else if (q.type === 'multi') {
      const chosen = Array.from(session.selectedMulti).sort();
      const target = (q.correct || []).slice().sort();
      ok = chosen.length === target.length && chosen.every((v, i) => v === target[i]);
    } else if (q.type === 'matching') {
      ok = (q.pairs || []).every((p, idx) => session.matchSelections[idx] === p.right);
    } else if (q.type === 'input') {
      const val = normInput(session.inputValue);
      const accepted = (q.acceptedAnswers || []).map(normInput);
      ok = accepted.includes(val);
    }
    session.checked = true;
    session.lastCorrect = ok;
    if (ok) session.correctIds.push(q.id);
    else session.wrongIds.push(q.id);
  }

  function renderFinished() {
    const total = session.items.length;
    const correct = session.correctIds.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const wrongItems = session.items.filter(q => session.wrongIds.includes(q.id));

    container.innerHTML = `
      <div class="card" style="max-width:740px;margin:0 auto;text-align:center;padding:32px 24px;">
        <span class="badge ${pct >= 70 ? 'badge-success' : 'badge-warning'}" style="margin-bottom:10px;">Тест завершён</span>
        <h2 style="margin:0 0 8px;font-size:1.8rem;">${pct}% правильных ответов</h2>
        <p style="margin:0 0 20px;color:var(--color-text-secondary);">Верно: <strong>${correct}</strong> из ${total} · Ошибок: <strong>${wrongItems.length}</strong></p>

        <div class="progress-track" style="height:10px;margin-bottom:24px;">
          <div class="progress-fill" style="width:${pct}%;background:${pct >= 70 ? 'var(--color-success)' : 'var(--color-warning)'};"></div>
        </div>

        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:22px;">
          <button class="btn btn-primary" id="btn-retry-all">Пройти заново</button>
          ${wrongItems.length ? `<button class="btn btn-danger" id="btn-retry-wrong">Повторить ошибки (${wrongItems.length})</button>` : ''}
          <button class="btn btn-secondary" id="btn-back-setup">К выбору режима</button>
        </div>

        ${wrongItems.length ? `
          <div style="text-align:left;border-top:1px solid var(--color-border);padding-top:18px;">
            <h4 style="margin:0 0 10px;">Ошибочные вопросы</h4>
            ${wrongItems.map(w => `
              <div style="padding:10px 12px;border:1px solid var(--color-danger-border);background:var(--color-danger-bg);border-radius:var(--radius-md);margin-bottom:8px;font-size:0.88rem;">
                <div style="font-weight:700;margin-bottom:4px;">${esc(w.prompt)}</div>
                <div style="color:var(--color-text-secondary);">${esc(w.explanation || '')}</div>
              </div>`).join('')}
          </div>` : ''}
      </div>
    `;

    container.querySelector('#btn-retry-all').addEventListener('click', () => startSession(session.mode, session.label, session.items));
    if (wrongItems.length) {
      container.querySelector('#btn-retry-wrong').addEventListener('click', () => startSession('mistakes', 'Повторение ошибок', wrongItems));
    }
    container.querySelector('#btn-back-setup').addEventListener('click', () => { session = null; renderSetup(); });
  }

  function renderQuestion() {
    const q = session.items[session.index];
    const typeLabel = q.type === 'single' ? 'Один правильный ответ'
      : q.type === 'multi' ? 'Несколько правильных ответов'
      : q.type === 'matching' ? 'Установление соответствия'
      : 'Ввод ответа';

    let bodyHTML = '';
    if (q.type === 'single') {
      bodyHTML = q.options.map((opt, idx) => {
        let cls = 'quiz-option';
        if (session.checked) {
          if (idx === q.correct) cls += ' correct';
          else if (idx === session.selectedSingle) cls += ' incorrect';
        } else if (idx === session.selectedSingle) cls += ' selected';
        return `<button class="${cls}" data-single="${idx}" ${session.checked ? 'disabled' : ''}><span><strong>${String.fromCharCode(65 + idx)}.</strong> ${esc(opt)}</span></button>`;
      }).join('');
    } else if (q.type === 'multi') {
      bodyHTML = q.options.map((opt, idx) => {
        let cls = 'quiz-option';
        const isSel = session.selectedMulti.has(idx);
        const isCorr = (q.correct || []).includes(idx);
        if (session.checked) {
          if (isCorr) cls += ' correct';
          else if (isSel) cls += ' incorrect';
        } else if (isSel) cls += ' selected';
        return `<button class="${cls}" data-multi="${idx}" ${session.checked ? 'disabled' : ''}><span>${isSel ? '☑' : '☐'} ${esc(opt)}</span></button>`;
      }).join('');
    } else if (q.type === 'matching') {
      const rightOptions = shuffle((q.pairs || []).map(p => p.right));
      if (!q._rightOptions) q._rightOptions = rightOptions;
      bodyHTML = (q.pairs || []).map((p, idx) => `
        <div class="match-row">
          <div class="match-left">${esc(p.left)}</div>
          <select class="select-input" data-match="${idx}" ${session.checked ? 'disabled' : ''}>
            <option value="">Выберите соответствие...</option>
            ${q._rightOptions.map(r => `<option value="${esc(r)}" ${session.matchSelections[idx] === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
          </select>
        </div>`).join('');
    } else if (q.type === 'input') {
      bodyHTML = `
        <input type="text" class="text-input" style="width:100%;" id="quiz-text-input" placeholder="Введите термин или короткий ответ..." value="${esc(session.inputValue)}" ${session.checked ? 'disabled' : ''} />
        ${session.checked ? `<div style="margin-top:8px;font-size:0.86rem;color:var(--color-text-secondary);">Допустимый ответ: <strong>${esc((q.acceptedAnswers || [])[0] || '')}</strong></div>` : ''}`;
    }

    const feedbackHTML = session.checked ? `
      <div class="${session.lastCorrect ? 'block-summary' : 'block-warning'}" style="margin-top:16px;">
        <span class="block-label">${session.lastCorrect ? '✓ Верно!' : 'Неверно'}</span>
        <p style="margin:0 0 6px;font-size:0.92rem;">${esc(q.explanation || '')}</p>
        <a href="#/lecture/${esc(q.lectureId)}" style="font-size:0.84rem;font-weight:600;">Перейти к материалу лекции →</a>
      </div>` : '';

    const pct = Math.round(((session.index) / session.items.length) * 100);

    container.innerHTML = `
      <div style="max-width:760px;margin:0 auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm" id="btn-quit-quiz">← Завершить</button>
          <span class="badge badge-neutral">${esc(session.label)} · ${session.index + 1} / ${session.items.length}</span>
        </div>
        <div class="progress-track" style="margin-bottom:18px;"><div class="progress-fill" style="width:${pct}%"></div></div>

        <div class="card">
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="lecture-num">Лекция ${q.lectureNumber}</span>
            <span class="badge badge-neutral">${typeLabel}</span>
          </div>
          <h2 style="margin:0 0 18px;font-size:1.18rem;line-height:1.4;">${esc(q.prompt)}</h2>

          ${bodyHTML}
          ${feedbackHTML}

          <div style="display:flex;justify-content:flex-end;margin-top:18px;gap:8px;">
            ${!session.checked
              ? `<button class="btn btn-primary" id="btn-check-ans">Проверить ответ</button>`
              : `<button class="btn btn-primary" id="btn-next-q">${session.index + 1 < session.items.length ? 'Следующий вопрос →' : 'Показать результат'}</button>`}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btn-quit-quiz').addEventListener('click', () => { session = null; renderSetup(); });

    container.querySelectorAll('[data-single]').forEach(btn => {
      btn.addEventListener('click', () => {
        session.selectedSingle = Number(btn.getAttribute('data-single'));
        renderQuestion();
      });
    });
    container.querySelectorAll('[data-multi]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-multi'));
        if (session.selectedMulti.has(idx)) session.selectedMulti.delete(idx);
        else session.selectedMulti.add(idx);
        renderQuestion();
      });
    });
    container.querySelectorAll('[data-match]').forEach(sel => {
      sel.addEventListener('change', () => {
        session.matchSelections[Number(sel.getAttribute('data-match'))] = sel.value;
      });
    });
    const textInp = container.querySelector('#quiz-text-input');
    if (textInp) {
      textInp.addEventListener('input', () => { session.inputValue = textInp.value; });
    }

    const checkBtn = container.querySelector('#btn-check-ans');
    if (checkBtn) {
      checkBtn.addEventListener('click', () => {
        evaluateCurrent();
        renderQuestion();
      });
    }
    const nextBtn = container.querySelector('#btn-next-q');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (session.index + 1 < session.items.length) {
          session.index++;
          session.checked = false;
          session.selectedSingle = null;
          session.selectedMulti = new Set();
          session.matchSelections = {};
          session.inputValue = '';
          renderQuestion();
        } else {
          session.finished = true;
          window.NSStore.recordQuizResult({
            mode: session.mode,
            label: session.label,
            total: session.items.length,
            correct: session.correctIds.length,
            correctIds: session.correctIds,
            wrongIds: session.wrongIds
          });
          renderFinished();
        }
      });
    }
  }

  function render() {
    if (!session) renderSetup();
    else if (session.finished) renderFinished();
    else renderQuestion();
  }

  render();
};
