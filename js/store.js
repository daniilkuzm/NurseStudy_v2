/* NurseStudy Store — Local Persistence, Schema v2, Export/Import */
window.NSStore = (function () {
  const STORAGE_KEY = 'nursestudy_state_v2';
  const LEGACY_KEYS = ['nursestudy_state', 'nursestudy_progress', 'nurseStudyState'];

  function defaultState() {
    return {
      version: 2,
      updatedAt: new Date().toISOString(),
      lastOpened: null, // { lectureId, sectionId }
      completedSections: {}, // { [sectionId]: ISO timestamp }
      questionStatus: {}, // { [questionId]: { rating: 'know'|'partial'|'dont_know', lastReviewed, nextReview, attempts } }
      favorites: {}, // { [questionId]: true }
      quizMistakes: {}, // { [quizId]: { count, lastWrong } }
      quizHistory: [] // [{ id, date, mode, label, total, correct, wrongIds }]
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return mergeState(defaultState(), parsed);
      }
      // Attempt migration from legacy keys if present
      for (const lk of LEGACY_KEYS) {
        const leg = localStorage.getItem(lk);
        if (leg) {
          const parsed = JSON.parse(leg);
          const migrated = mergeState(defaultState(), parsed);
          save(migrated);
          return migrated;
        }
      }
    } catch (e) {
      console.warn('NSStore: failed to load state', e);
    }
    return defaultState();
  }

  function mergeState(base, incoming) {
    if (!incoming || typeof incoming !== 'object') return base;
    return {
      version: 2,
      updatedAt: incoming.updatedAt || base.updatedAt,
      lastOpened: incoming.lastOpened && incoming.lastOpened.lectureId ? incoming.lastOpened : null,
      completedSections: (incoming.completedSections && typeof incoming.completedSections === 'object') ? incoming.completedSections : {},
      questionStatus: (incoming.questionStatus && typeof incoming.questionStatus === 'object') ? incoming.questionStatus : {},
      favorites: (incoming.favorites && typeof incoming.favorites === 'object') ? incoming.favorites : {},
      quizMistakes: (incoming.quizMistakes && typeof incoming.quizMistakes === 'object') ? incoming.quizMistakes : {},
      quizHistory: Array.isArray(incoming.quizHistory) ? incoming.quizHistory : []
    };
  }

  let state = load();

  function save(next) {
    if (next) state = next;
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('NSStore: failed to save state', e);
    }
    window.dispatchEvent(new CustomEvent('ns:state-changed'));
  }

  function computeNextReview(rating) {
    const now = Date.now();
    const day = 86400000;
    if (rating === 'know') return new Date(now + 7 * day).toISOString();
    if (rating === 'partial') return new Date(now + 2 * day).toISOString();
    return new Date(now + 0.5 * day).toISOString();
  }

  return {
    getState: () => state,

    setLastOpened(lectureId, sectionId) {
      state.lastOpened = { lectureId, sectionId: sectionId || null, at: new Date().toISOString() };
      save();
    },

    toggleSectionComplete(sectionId) {
      if (state.completedSections[sectionId]) {
        delete state.completedSections[sectionId];
      } else {
        state.completedSections[sectionId] = new Date().toISOString();
      }
      save();
    },

    isSectionComplete(sectionId) {
      return Boolean(state.completedSections[sectionId]);
    },

    rateQuestion(questionId, rating) {
      const prev = state.questionStatus[questionId] || { attempts: 0 };
      state.questionStatus[questionId] = {
        rating,
        lastReviewed: new Date().toISOString(),
        nextReview: computeNextReview(rating),
        attempts: (prev.attempts || 0) + 1
      };
      save();
    },

    getQuestionStatus(questionId) {
      return state.questionStatus[questionId] || null;
    },

    toggleFavorite(questionId) {
      if (state.favorites[questionId]) {
        delete state.favorites[questionId];
      } else {
        state.favorites[questionId] = true;
      }
      save();
    },

    isFavorite(questionId) {
      return Boolean(state.favorites[questionId]);
    },

    recordQuizResult(entry) {
      state.quizHistory.unshift({
        id: 'res-' + Date.now(),
        date: new Date().toISOString(),
        mode: entry.mode,
        label: entry.label,
        total: entry.total,
        correct: entry.correct,
        percent: entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0,
        wrongIds: entry.wrongIds || []
      });
      if (state.quizHistory.length > 50) state.quizHistory = state.quizHistory.slice(0, 50);

      (entry.wrongIds || []).forEach(qid => {
        const prev = state.quizMistakes[qid] || { count: 0 };
        state.quizMistakes[qid] = { count: prev.count + 1, lastWrong: new Date().toISOString() };
      });
      (entry.correctIds || []).forEach(qid => {
        if (state.quizMistakes[qid]) {
          delete state.quizMistakes[qid];
        }
      });
      save();
    },

    exportJSON() {
      const payload = {
        app: 'NurseStudy',
        exportedAt: new Date().toISOString(),
        data: state
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nursestudy-progress-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    },

    importJSON(text) {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        return { ok: false, error: 'Файл не является корректным JSON.' };
      }
      const data = parsed && parsed.data ? parsed.data : parsed;
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { ok: false, error: 'Неверная структура файла прогресса.' };
      }
      const hasKnownField = ['completedSections', 'questionStatus', 'favorites', 'quizHistory', 'quizMistakes']
        .some(k => k in data);
      if (!hasKnownField) {
        return { ok: false, error: 'В файле отсутствуют поля прогресса NurseStudy.' };
      }
      state = mergeState(defaultState(), data);
      save();
      return { ok: true };
    },

    resetAll() {
      state = defaultState();
      save();
    },

    getLectureProgress(lecture) {
      const totalSections = (lecture.sections || []).length;
      const doneSections = (lecture.sections || []).filter(s => Boolean(state.completedSections[s.id])).length;
      const pct = totalSections > 0 ? Math.round((doneSections / totalSections) * 100) : 0;
      return { totalSections, doneSections, pct };
    },

    getGlobalStats() {
      const lectures = window.NS_LECTURES || [];
      let totalSections = 0;
      let doneSections = 0;
      let doneLectures = 0;
      let totalQuestions = 0;
      let answeredQuestions = 0;
      let reviewCount = 0;
      const favCount = Object.keys(state.favorites).length;

      const now = Date.now();
      lectures.forEach(lec => {
        const lp = this.getLectureProgress(lec);
        totalSections += lp.totalSections;
        doneSections += lp.doneSections;
        if (lp.totalSections > 0 && lp.doneSections === lp.totalSections) doneLectures++;

        (lec.questions || []).forEach(q => {
          totalQuestions++;
          const st = state.questionStatus[q.id];
          if (st) {
            answeredQuestions++;
            const due = st.nextReview && new Date(st.nextReview).getTime() <= now;
            if (st.rating === 'dont_know' || st.rating === 'partial' || due) reviewCount++;
          }
        });
      });

      const pct = totalSections > 0 ? Math.round((doneSections / totalSections) * 100) : 0;
      const mistakesCount = Object.keys(state.quizMistakes).length;
      const avgQuiz = state.quizHistory.length
        ? Math.round(state.quizHistory.reduce((acc, r) => acc + r.percent, 0) / state.quizHistory.length)
        : null;

      return {
        totalLectures: lectures.length,
        doneLectures,
        totalSections,
        doneSections,
        pct,
        totalQuestions,
        answeredQuestions,
        reviewCount,
        favCount,
        mistakesCount,
        quizCount: state.quizHistory.length,
        avgQuiz
      };
    }
  };
})();
