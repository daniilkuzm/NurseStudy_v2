/* Full-text Search across Lectures, Sections, Glossary, Questions & Reference Answers */
window.NSSearch = (function () {
  function norm(s) {
    return String(s || '').toLowerCase().replace(/ё/g, 'е');
  }

  function blockText(b) {
    if (!b) return '';
    const parts = [];
    if (b.text) parts.push(b.text);
    if (b.term) parts.push(b.term);
    if (b.title) parts.push(b.title);
    if (b.caption) parts.push(b.caption);
    if (Array.isArray(b.items)) {
      b.items.forEach(it => {
        if (typeof it === 'string') parts.push(it);
        else if (it && typeof it === 'object') parts.push(it.name || '', it.description || '');
      });
    }
    if (Array.isArray(b.steps)) parts.push(b.steps.join(' '));
    if (Array.isArray(b.headers)) parts.push(b.headers.join(' '));
    if (Array.isArray(b.rows)) {
      b.rows.forEach(r => {
        if (Array.isArray(r)) parts.push(r.join(' '));
        else if (r && r.cells) parts.push(r.cells.map(c => c.text || '').join(' '));
      });
    }
    if (Array.isArray(b.zones)) {
      b.zones.forEach(z => parts.push(z.title || '', z.description || ''));
    }
    return parts.join(' ');
  }

  function makeSnippet(text, query) {
    const clean = String(text || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    const idx = norm(clean).indexOf(norm(query));
    if (idx === -1) return clean.slice(0, 170) + (clean.length > 170 ? '…' : '');
    const start = Math.max(0, idx - 65);
    const end = Math.min(clean.length, idx + query.length + 95);
    return (start > 0 ? '…' : '') + clean.slice(start, end) + (end < clean.length ? '…' : '');
  }

  function highlight(text, query) {
    const esc = window.NSRenderer.esc;
    const safeText = esc(text);
    const q = String(query || '').trim();
    if (!q) return safeText;
    try {
      const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      return safeText.replace(re, '<mark>$1</mark>');
    } catch {
      return safeText;
    }
  }

  function search(query) {
    const q = norm(query).trim();
    if (!q || q.length < 2) return [];
    const results = [];
    const lectures = window.NS_LECTURES || [];

    lectures.forEach(lec => {
      // Title match
      if (norm(lec.title).includes(q) || norm(lec.shortDescription).includes(q)) {
        results.push({
          type: 'lecture',
          lectureId: lec.id,
          lectureNum: lec.number,
          lectureTitle: lec.title,
          sectionTitle: 'Обзор лекции',
          snippet: makeSnippet(lec.shortDescription || lec.title, query),
          route: `#/lecture/${lec.id}`
        });
      }
      // Sections
      (lec.sections || []).forEach(sec => {
        const hay = [sec.title].concat((sec.blocks || []).map(blockText)).join(' ');
        if (norm(hay).includes(q)) {
          results.push({
            type: 'section',
            lectureId: lec.id,
            sectionId: sec.id,
            lectureNum: lec.number,
            lectureTitle: lec.title,
            sectionTitle: sec.title,
            snippet: makeSnippet(hay, query),
            route: `#/lecture/${lec.id}/${sec.id}`
          });
        }
      });
      // Questions & answers
      (lec.questions || []).forEach(item => {
        const hay = [item.question, item.shortAnswer, item.detailedAnswer, (item.keyPoints || []).join(' '), item.simpleExplanation || ''].join(' ');
        if (norm(hay).includes(q)) {
          results.push({
            type: 'question',
            lectureId: lec.id,
            questionId: item.id,
            lectureNum: lec.number,
            lectureTitle: lec.title,
            sectionTitle: 'Контрольный вопрос',
            snippet: makeSnippet(item.question + ' — ' + item.shortAnswer, query),
            route: `#/questions/${lec.id}?focus=${item.id}`
          });
        }
      });
    });

    // Glossary
    (window.NS_GLOSSARY || []).forEach(g => {
      if (norm(g.term + ' ' + g.definition).includes(q)) {
        results.push({
          type: 'glossary',
          lectureNum: g.lectureNumber,
          lectureTitle: 'Словарь терминов',
          sectionTitle: g.term,
          snippet: makeSnippet(g.definition, query),
          route: `#/glossary?q=${encodeURIComponent(g.term)}`
        });
      }
    });

    return results.slice(0, 60);
  }

  return { search, highlight };
})();
