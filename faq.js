/* ==========================================================================
   BESSER APVC Roof — Dedicated FAQ Knowledge Hub Controller
   Scales cleanly to 100+ questions via faq-data.js
   ========================================================================== */

(function () {
  'use strict';

  /* Mobile Drawer */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    const toggleDrawer = (force) => {
      const open = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuToggle.addEventListener('click', () => toggleDrawer());
    mobileDrawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleDrawer(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) toggleDrawer(false);
    });
  }

  const siteHeader = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 18);
  }, { passive: true });

  /* Hub State */
  const PAGE_SIZE = 12;
  let categories = [];
  let allItems = [];
  let activeCategory = 'all';
  let searchQuery = '';
  let visibleLimit = PAGE_SIZE;
  let allExpanded = false;

  const searchInput = document.getElementById('faqSearchInput');
  const searchClear = document.getElementById('faqSearchClear');
  const catBar = document.getElementById('faqCategoryBar');
  const listEl = document.getElementById('faqHubList');
  const countEl = document.getElementById('faqCountText');
  const toggleAllBtn = document.getElementById('toggleAllFaqBtn');
  const loadMoreWrap = document.getElementById('faqLoadMoreWrap');
  const loadMoreBtn = document.getElementById('faqLoadMoreBtn');
  const emptyState = document.getElementById('faqEmptyState');
  const resetBtn = document.getElementById('resetFaqSearchBtn');

  const escapeHtml = (str) => str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const highlightText = (text, q) => {
    const safe = escapeHtml(text);
    if (!q) return safe;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="faq-mark">$1</mark>');
  };

  const getCategoryLabel = (id) => {
    const found = categories.find((c) => c.id === id);
    return found ? found.label : '';
  };

  const renderCategories = () => {
    const counts = { all: allItems.length };
    allItems.forEach((it) => {
      counts[it.category] = (counts[it.category] || 0) + 1;
    });

    const pills = [
      `<button type="button" class="filter-pill" data-cat="all" aria-pressed="${activeCategory === 'all'}">ทั้งหมด (${counts.all})</button>`,
      ...categories.map((c) => (
        `<button type="button" class="filter-pill" data-cat="${c.id}" aria-pressed="${activeCategory === c.id}">${escapeHtml(c.label)} (${counts[c.id] || 0})</button>`
      ))
    ];
    catBar.innerHTML = pills.join('');
    catBar.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        visibleLimit = PAGE_SIZE;
        allExpanded = false;
        toggleAllBtn.textContent = 'เปิดดูทุกข้อ';
        renderCategories();
        renderList();
      });
    });
  };

  const getFilteredItems = () => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((it) => {
      const catOk = activeCategory === 'all' || it.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return it.q.toLowerCase().includes(q) || it.a.toLowerCase().includes(q) || getCategoryLabel(it.category).toLowerCase().includes(q);
    });
  };

  const renderList = () => {
    const filtered = getFilteredItems();
    const q = searchQuery.trim();
    searchClear.hidden = !q;

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyState.hidden = false;
      loadMoreWrap.hidden = true;
      countEl.textContent = 'พบ 0 คำถาม';
      return;
    }

    emptyState.hidden = true;
    const shown = filtered.slice(0, visibleLimit);
    countEl.textContent = q
      ? `พบ ${filtered.length} คำถามที่ตรงกับ "${q}"`
      : `แสดง ${shown.length} จาก ${filtered.length} คำถาม`;

    listEl.innerHTML = shown.map((it, idx) => {
      const isOpen = allExpanded || (Boolean(q) && idx < 3) || (!q && idx === 0);
      return `
        <details class="faq-item" ${isOpen ? 'open' : ''}>
          <summary>
            <span class="faq-q-wrap">
              <span class="faq-cat-badge">${escapeHtml(getCategoryLabel(it.category))}</span>
              <span>${highlightText(it.q, q)}</span>
            </span>
            <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </summary>
          <div class="faq-answer">${highlightText(it.a, q)}</div>
        </details>
      `;
    }).join('');

    const remaining = filtered.length - shown.length;
    if (remaining > 0) {
      loadMoreWrap.hidden = false;
      loadMoreBtn.textContent = `แสดงคำถามเพิ่มเติม (เหลืออีก ${remaining} ข้อ)`;
    } else {
      loadMoreWrap.hidden = true;
    }
  };

  const injectFaqSchema = (items) => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((it) => ({
        '@type': 'Question',
        name: it.q,
        acceptedAnswer: { '@type': 'Answer', text: it.a }
      }))
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  };

  /* Event Bindings */
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      visibleLimit = PAGE_SIZE;
      renderList();
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      visibleLimit = PAGE_SIZE;
      renderList();
      searchInput.focus();
    });
  }

  document.querySelectorAll('.quick-tag[data-query]').forEach((tag) => {
    tag.addEventListener('click', () => {
      const q = tag.dataset.query;
      searchInput.value = q;
      searchQuery = q;
      activeCategory = 'all';
      visibleLimit = PAGE_SIZE;
      renderCategories();
      renderList();
      searchInput.focus();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      allExpanded = !allExpanded;
      toggleAllBtn.textContent = allExpanded ? 'พับเก็บทุกข้อ' : 'เปิดดูทุกข้อ';
      listEl.querySelectorAll('details.faq-item').forEach((d) => {
        d.open = allExpanded;
      });
    });
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleLimit += PAGE_SIZE;
      renderList();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      activeCategory = 'all';
      visibleLimit = PAGE_SIZE;
      renderCategories();
      renderList();
    });
  }

  /* Data comes from faq-data.js (a plain script, so it also works when opened via file://) */
  const data = window.FAQ_DATA;
  if (data) {
    categories = data.categories || [];
    allItems = data.items || [];
    renderCategories();
    renderList();
    injectFaqSchema(allItems);
  } else {
    countEl.textContent = 'ไม่สามารถโหลดไฟล์ faq-data.js ได้ (กรุณาตรวจสอบว่าไฟล์อยู่ในโฟลเดอร์เดียวกัน)';
  }
})();
