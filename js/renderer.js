/* Typed Educational Content Block Renderer */
window.NSRenderer = (function () {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderRich(str) {
    // Allows safe **bold** formatting inside structured data strings
    return esc(str).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function renderTableHTML(block, showExpand) {
    const headers = block.headers || [];
    const rows = block.rows || [];
    const id = 'tbl-' + Math.random().toString(36).slice(2, 9);
    const expandBtn = showExpand
      ? `<button class="btn btn-secondary btn-sm" data-expand-table="${id}" title="Открыть таблицу на весь экран">Увеличить</button>`
      : '';
    let html = `<div class="table-block" id="${id}">`;
    if (block.caption || showExpand) {
      html += `<div class="table-toolbar">
        <span class="table-caption">${esc(block.caption || 'Таблица')}</span>
        ${expandBtn}
      </div>`;
    }
    html += `<div class="table-scroll"><table class="med-table">`;
    if (headers.length) {
      html += `<thead><tr>${headers.map(h => `<th>${renderRich(h)}</th>`).join('')}</tr></thead>`;
    }
    html += `<tbody>`;
    rows.forEach(row => {
      if (Array.isArray(row)) {
        html += `<tr>${row.map(cell => `<td>${renderRich(cell)}</td>`).join('')}</tr>`;
      } else if (row && row.cells) {
        html += `<tr>${row.cells.map(c => {
          const cs = c.colspan ? ` colspan="${c.colspan}"` : '';
          const rs = c.rowspan ? ` rowspan="${c.rowspan}"` : '';
          const cls = c.header ? ' style="font-weight:700;background:#EDF4F2;"' : '';
          return `<td${cs}${rs}${cls}>${renderRich(c.text || '')}</td>`;
        }).join('')}</tr>`;
      }
    });
    html += `</tbody></table></div></div>`;
    return html;
  }

  function renderBlock(block) {
    if (!block || !block.type) return '';
    switch (block.type) {
      case 'heading':
        return `<h3 class="block-heading">${renderRich(block.text)}</h3>`;

      case 'paragraph':
        return `<p class="block-paragraph">${renderRich(block.text)}</p>`;

      case 'definition':
        return `<div class="block-definition">
          <div class="block-definition-term">${esc(block.term || 'Определение')}</div>
          <p class="block-definition-text">${renderRich(block.text)}</p>
        </div>`;

      case 'keyPoint':
        return `<div class="block-keypoint">
          <span class="block-label">${esc(block.title || 'Главное')}</span>
          <div class="block-paragraph" style="margin:0;">${renderRich(block.text)}</div>
        </div>`;

      case 'warning':
        return `<div class="block-warning">
          <span class="block-label">${esc(block.title || 'Важно / Предупреждение')}</span>
          <div class="block-paragraph" style="margin:0;">${renderRich(block.text)}</div>
        </div>`;

      case 'example':
        return `<div class="block-example">
          <span class="block-label">${esc(block.title || 'Пример')}</span>
          <div>${renderRich(block.text)}</div>
        </div>`;

      case 'summary':
        return `<div class="block-summary">
          <span class="block-label">${esc(block.title || 'Основные положения')}</span>
          ${Array.isArray(block.items)
            ? `<ul class="block-list" style="margin-bottom:0;">${block.items.map(i => `<li>${renderRich(i)}</li>`).join('')}</ul>`
            : `<p style="margin:0;">${renderRich(block.text || '')}</p>`}
        </div>`;

      case 'bulletList':
        return `${block.title ? `<div class="block-heading" style="margin-top:14px;font-size:0.98rem;">${esc(block.title)}</div>` : ''}
          <ul class="block-list">${(block.items || []).map(i => `<li>${renderRich(i)}</li>`).join('')}</ul>`;

      case 'numberedList':
        return `${block.title ? `<div class="block-heading" style="margin-top:14px;font-size:0.98rem;">${esc(block.title)}</div>` : ''}
          <ol class="block-list">${(block.items || []).map(i => `<li>${renderRich(i)}</li>`).join('')}</ol>`;

      case 'algorithm':
        return `<div class="block-algorithm">
          <div class="block-algorithm-title">${esc(block.title || 'Алгоритм действий')}</div>
          <ol class="algo-steps">
            ${(block.steps || []).map((s, i) => `
              <li class="algo-step">
                <span class="algo-step-num">${i + 1}</span>
                <span>${renderRich(s)}</span>
              </li>`).join('')}
          </ol>
        </div>`;

      case 'classification':
        return `${block.title ? `<div class="block-heading">${esc(block.title)}</div>` : ''}
          <div class="classification-grid">
            ${(block.items || []).map(item => `
              <div class="classification-card">
                <h5>${esc(item.name)}</h5>
                <p>${renderRich(item.description)}</p>
              </div>`).join('')}
          </div>`;

      case 'table':
        return renderTableHTML(block, true);

      case 'triageMap':
        return `<div class="study-block">
          ${block.title ? `<div class="block-heading">${esc(block.title)}</div>` : ''}
          ${Array.isArray(block.zones) ? `<div class="triage-zones">
            ${block.zones.map(z => `
              <div class="triage-zone-card ${esc(z.color)}">
                <span class="triage-zone-badge">${esc(z.badge)}</span>
                <h5>${esc(z.title)}</h5>
                <p>${renderRich(z.description)}</p>
              </div>`).join('')}
          </div>` : ''}
          ${block.showFlowchart && window.NSTriage ? `
            <div class="triage-svg-wrap">
              <div class="table-toolbar">
                <span class="table-caption">Блок-схема медицинской сортировки (триаж-система)</span>
                <button class="btn btn-secondary btn-sm" data-expand-triage="1">Увеличить схему</button>
              </div>
              <div class="triage-svg-scroll">${window.NSTriage.renderFlowchartSVG()}</div>
            </div>` : ''}
        </div>`;

      case 'image':
        return `<figure class="block-figure">
          <img src="./assets/images/${esc(block.src)}" alt="${esc(block.alt || block.caption || 'Учебная иллюстрация')}" loading="lazy" data-zoom-img="./assets/images/${esc(block.src)}" data-zoom-caption="${esc(block.caption || '')}" />
          <figcaption>
            <span>${esc(block.caption || '')}</span>
            <button class="btn btn-ghost btn-sm" data-zoom-img="./assets/images/${esc(block.src)}" data-zoom-caption="${esc(block.caption || '')}">Увеличить</button>
          </figcaption>
        </figure>`;

      case 'source':
        return `<div class="block-sources">
          <h5>${esc(block.title || 'Литература и источники')}</h5>
          <ol style="margin:0;padding-left:18px;">
            ${(block.items || []).map(s => `<li>${esc(s)}</li>`).join('')}
          </ol>
        </div>`;

      default:
        return `<p class="block-paragraph">${renderRich(block.text || '')}</p>`;
    }
  }

  function renderBlocks(blocks) {
    return (blocks || []).map(renderBlock).join('\n');
  }

  function openModal(title, innerHTML) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!overlay) return;
    titleEl.textContent = title || 'Просмотр';
    bodyEl.innerHTML = innerHTML;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (!overlay) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  function toast(msg) {
    const wrap = document.getElementById('toast-container');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.remove(); }, 2800);
  }

  function bindGlobalModalTriggers(root) {
    root.querySelectorAll('[data-expand-table]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tblWrap = document.getElementById(btn.getAttribute('data-expand-table'));
        if (!tblWrap) return;
        const cap = tblWrap.querySelector('.table-caption');
        const tbl = tblWrap.querySelector('table');
        openModal(cap ? cap.textContent : 'Таблица', `<div class="table-scroll">${tbl.outerHTML}</div>`);
      });
    });
    root.querySelectorAll('[data-expand-triage]').forEach(btn => {
      btn.addEventListener('click', () => {
        openModal('Блок-схема медицинской сортировки (триаж)', `<div style="overflow:auto;">${window.NSTriage.renderFlowchartSVG()}</div>`);
      });
    });
    root.querySelectorAll('[data-zoom-img]').forEach(el => {
      el.addEventListener('click', () => {
        const src = el.getAttribute('data-zoom-img');
        const cap = el.getAttribute('data-zoom-caption') || '';
        openModal(cap || 'Иллюстрация', `<div style="text-align:center;"><img src="${esc(src)}" alt="${esc(cap)}" style="max-height:74vh;margin:0 auto;display:block;" /><p style="margin-top:10px;color:#536663;font-size:0.9rem;">${esc(cap)}</p></div>`);
      });
    });
  }

  return {
    esc,
    renderRich,
    renderBlock,
    renderBlocks,
    openModal,
    closeModal,
    toast,
    bindGlobalModalTriggers
  };
})();
