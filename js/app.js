/* NurseStudy Main Application Bootstrap & Hash Router */
(function () {
  function parseHash() {
    const raw = (window.location.hash || '#/').replace(/^#/, '');
    const [pathPart, queryPart] = raw.split('?');
    const segments = pathPart.split('/').filter(Boolean);
    const params = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((v, k) => { params[k] = v; });
    }
    return { segments, params };
  }

  function updateBadges() {
    const stats = window.NSStore.getGlobalStats();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('badge-lectures', stats.totalLectures);
    set('badge-questions', stats.totalQuestions);
    set('badge-review', stats.reviewCount);
    set('badge-favorites', stats.favCount);
    set('sidebar-pct-text', stats.pct + '%');
    const bar = document.getElementById('sidebar-pct-bar');
    if (bar) bar.style.width = stats.pct + '%';

    const mbnDot = document.getElementById('mbn-review-badge');
    if (mbnDot) {
      if (stats.reviewCount > 0) {
        mbnDot.textContent = stats.reviewCount > 99 ? '99+' : String(stats.reviewCount);
        mbnDot.hidden = false;
      } else {
        mbnDot.hidden = true;
      }
    }
  }

  function setActiveNav(routeKey) {
    document.querySelectorAll('.nav-link[data-route]').forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-route') === routeKey);
    });
    document.querySelectorAll('.mbn-item[data-mbn-route]').forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-mbn-route') === routeKey);
    });
  }

  function toggleMobileDrawer() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar && backdrop) {
      sidebar.classList.toggle('open');
      backdrop.classList.toggle('open');
    }
  }

  function closeMobileDrawer() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('open');
  }

  function route() {
    const container = document.getElementById('app-view');
    if (!container) return;
    const { segments, params } = parseHash();
    const page = segments[0] || 'home';

    closeMobileDrawer();
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (page === 'home' || !segments.length) {
      setActiveNav('home');
      window.NSViews.home(container);
    } else if (page === 'lecture') {
      setActiveNav('home');
      window.NSViews.lecture(container, { lectureId: segments[1], sectionId: segments[2] });
    } else if (page === 'questions') {
      setActiveNav('questions');
      window.NSViews.questions(container, { lectureId: segments[1] || 'all', focus: params.focus || null });
    } else if (page === 'quiz') {
      setActiveNav('quiz');
      window.NSViews.quiz(container, params);
    } else if (page === 'review') {
      setActiveNav('review');
      window.NSViews.review(container);
    } else if (page === 'favorites') {
      setActiveNav('favorites');
      window.NSViews.favorites(container);
    } else if (page === 'progress') {
      setActiveNav('progress');
      window.NSViews.progress(container);
    } else if (page === 'glossary') {
      setActiveNav('glossary');
      window.NSViews.glossary(container, params);
    } else if (page === 'search') {
      setActiveNav('search');
      window.NSViews.search(container, params);
    } else {
      setActiveNav('home');
      window.NSViews.home(container);
    }

    updateBadges();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menu-toggle');
    const mbnMoreBtn = document.getElementById('mbn-more-btn');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (menuBtn) menuBtn.addEventListener('click', toggleMobileDrawer);
    if (mbnMoreBtn) mbnMoreBtn.addEventListener('click', toggleMobileDrawer);
    if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

    const searchInp = document.getElementById('global-search-input');
    if (searchInp) {
      searchInp.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          const val = searchInp.value.trim();
          searchInp.blur();
          window.location.hash = `#/search?q=${encodeURIComponent(val)}`;
        }
      });
    }

    const modalClose = document.getElementById('modal-close');
    const modalOverlay = document.getElementById('modal-overlay');
    if (modalClose) modalClose.addEventListener('click', window.NSRenderer.closeModal);
    if (modalOverlay) {
      modalOverlay.addEventListener('click', e => {
        if (e.target === modalOverlay) window.NSRenderer.closeModal();
      });
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') window.NSRenderer.closeModal();
    });

    window.addEventListener('hashchange', route);
    window.addEventListener('ns:state-changed', updateBadges);
    route();
  });
})();
