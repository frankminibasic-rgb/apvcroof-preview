/* ==========================================================================
   BESSER APVC Roof — Interactive Controls (Zero Dependencies)
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Mobile Navigation Drawer */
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
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => toggleDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) toggleDrawer(false);
    });
  }

  /* Client logo rows: scroll by themselves, pause under the mouse, rest when off screen.
     Devices asking for reduced motion get a slower drift. */
  document.querySelectorAll('.clients-marquee').forEach((marquee) => {
    const firstSet = marquee.querySelector('.clients-set');
    if (!firstSet) return;
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SPEED = calm ? 20 : 38; // px per second
    let rafId = 0;
    let lastTime = 0;
    let pos = 0;
    let hovered = false;
    let visible = true;
    const step = (now) => {
      const dt = lastTime ? Math.min(now - lastTime, 48) : 0;
      lastTime = now;
      const wrap = firstSet.getBoundingClientRect().width;
      if (wrap > 0) {
        pos = (pos + (SPEED * dt) / 1000) % wrap;
        marquee.scrollLeft = pos;
      }
      rafId = requestAnimationFrame(step);
    };
    const update = () => {
      const run = visible && !hovered && !document.hidden;
      if (run && !rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(step);
      } else if (!run && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    marquee.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      hovered = true;
      update();
    });
    marquee.addEventListener('pointerleave', () => { hovered = false; update(); });
    document.addEventListener('visibilitychange', update);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        update();
      }).observe(marquee);
    }
    update();
  });

  /* Header Scroll Elevation & Active Section Highlight */
  const siteHeader = document.querySelector('.site-header');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const observedSections = navAnchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const onScrollHeader = () => {
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    observedSections.forEach((sec) => navObs.observe(sec));
  }

  /* 3. Product Category Filter */
  const prodFilters = document.querySelectorAll('[data-prod-filter]');
  const groups = document.querySelectorAll('#productGrid .product-group');
  prodFilters.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.prodFilter;
      prodFilters.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));
      groups.forEach((group) => {
        group.hidden = cat !== 'all' && group.dataset.cat !== cat;
      });
      const count = document.querySelectorAll('#productGrid .product-group:not([hidden]) article').length;
      document.getElementById('productStatus').textContent = 'แสดงสินค้า ' + count + ' รายการ';
    });
  });

  document.querySelectorAll('.product-open').forEach((button) => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return; // cards that link to their own product page
    button.addEventListener('click', () => panel.showModal());
    panel.addEventListener('click', (event) => {
      if (event.target === panel || event.target.closest('a[href="#estimator"]')) panel.close();
    });
  });

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    const dialog = document.getElementById(btn.dataset.openDialog);
    if (!dialog) return;
    btn.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  });

  /* 4. Interactive Material Comparison Matrix */
  const COMPARE_DATA = {
    metalsheet: {
      header: 'เมทัลชีท (Metal Sheet)',
      summary: 'สรุป: หากพื้นที่ใกล้ทะเล มีไอสารเคมี หรือต้องการลดเสียงฝนและความร้อนโดยไม่กังวลฉนวนหลุดร่อน APVC ตราเบสเซอร์คุ้มค่าระยะยาวกว่า',
      rows: [
        ['การกันความร้อน', 'มีฉนวนในตัว ไม่หลุดร่อน', 'มีฉนวนคาร์บอนกลางแผ่นในตัว (5 ชั้น) นำความร้อนต่ำกว่าโลหะ ไม่ต้องติดฉนวนเพิ่มและไม่หลุดร่อน', 'ร้อนกว่า ต้องบุโฟมเพิ่ม', 'แผ่นเหล็กนำความร้อนสูง ต้องบุโฟม PU/PE เพิ่ม และฟอยล์อาจเสื่อมหรือหลุดร่อนเมื่อใช้งานนาน'],
        ['เสียงเวลาฝนตก', 'เสียงเบา ~70 dB', 'เสียงฝนเบา วัดจริงประมาณ 70 dB นั่งทำงานหรือพักอาศัยใต้หลังคาได้สบาย', 'เสียงดัง ~84 dB', 'เสียงดังชัดเจนเวลาฝนตกหนัก แม้เมทัลชีทบุ PU 1 นิ้ว วัดได้ราว 84 dB'],
        ['สนิมและสารเคมี', 'ไม่เป็นสนิม 100%', 'ไม่เป็นสนิม 100% ทนไอสารเคมี กรด-ด่าง และไอเกลือทะเล เหมาะกับโรงงานและฟาร์ม', 'เสี่ยงสนิมตามรูน็อต', 'มีโอกาสผุกร่อนเป็นสนิมตามรอยตัด รูน็อต และพื้นที่ใกล้ทะเลหรือโรงงานที่มีสารเคมี'],
        ['น้ำหนักและติดตั้ง', 'น้ำหนักเบา ติดตั้งไว', 'น้ำหนักเบา ช่วยประหยัดโครงสร้างเหล็ก ติดตั้งรวดเร็ว', 'น้ำหนักเบา ติดตั้งไว', 'น้ำหนักเบา ติดตั้งไวใกล้เคียงกัน', 'same'],
        ['งานที่เหมาะสม', 'บ้าน โรงงาน ใกล้ทะเล', 'โรงงานเคมี โกดังใกล้ทะเล ฟาร์มปศุสัตว์ บ้านพักอาศัย และกันสาดที่ต้องการความเย็นและเงียบ', 'งานงบจำกัด ไม่มีไอเคมี', 'งานชั่วคราวหรืองบจำกัดในพื้นที่ที่ไม่มีสารเคมีและไม่กังวลเรื่องเสียงฝน', 'info']
      ]
    },
    vinyl: {
      header: 'ไวนิลท้องเรียบ (UPVC 6 มม.)',
      summary: 'สรุป: ไวนิลท้องเรียบเน้นความสวยงามเหมือนฝ้าสำหรับกันสาดขนาดเล็ก ส่วน APVC 5 ชั้นทนแดด UV กันร้อน และรับช่วงแปยาวได้ดีกว่าสำหรับหลังคาหลักและโรงงาน',
      rows: [
        ['โครงสร้างและกัน UV', '5 ชั้น เคลือบ ASA กัน UV', 'โครงสร้าง 5 ชั้น เคลือบสาร ASA ป้องกันรังสี UV และมีฉนวนคาร์บอนกลางแผ่น', 'Foamed UPVC ไม่มี ASA', 'เป็น Foamed UPVC ท้องเรียบหนา 6 มม. ไม่มีฉนวนคาร์บอนกลางแผ่นและไม่มีชั้นเคลือบ ASA'],
        ['ระยะแปและโครงสร้าง', 'รุ่น BMH วางแปห่าง 60 ซม. สีขาวได้ถึง 100 ซม.', 'รุ่น BMH วางแปได้ 60 ซม. เฉพาะสีขาวได้ถึง 100 ซม. ประหยัดเหล็กแปในงานหลังคาพื้นที่ใหญ่', 'ต้องวางแปถี่ 25–30 ซม.', 'ต้องวางระยะแปถี่ (ไม่เกิน 25–30 ซม.) เพื่อป้องกันแผ่นแอ่น'],
        ['การทนสารเคมี', 'ทนกรด-ด่าง งานโรงงานได้', 'ทนสารเคมี กรด-ด่าง เหมาะทั้งโรงงาน โกดัง และบ้าน', 'เหมาะกับกันสาดทั่วไป', 'เหมาะกับกันสาดและโรงจอดรถทั่วไปมากกว่างานโรงงานเคมี'],
        ['ความสวยงามท้องแผ่น', 'ท้องแผ่นสีขาวเรียบร้อย', 'ท้องแผ่นสีขาวเรียบร้อย ดูสะอาดตา สะท้อนแสงสว่างภายใน', 'ท้องเรียบเสมือนฝ้า', 'ท้องแผ่นเรียบเสมือนฝ้า เหมาะกับกันสาดหน้าบ้าน', 'same']
      ]
    },
    tile: {
      header: 'กระเบื้องลอนคู่',
      summary: 'สรุป: APVC เบากว่ากระเบื้องลอนคู่อย่างชัดเจน ลดค่าโครงสร้างเหล็ก ลดรอยต่อเสี่ยงรั่ว และไม่แตกหักง่ายขณะขนย้ายหรือติดตั้ง',
      rows: [
        ['น้ำหนักและโครงสร้าง', 'เบามาก ประหยัดโครงเหล็ก', 'น้ำหนักเบามาก ประหยัดงบโครงหลังคาเหล็กและฐานรากได้เยอะ', 'หนักมาก ต้องใช้เหล็กหนา', 'น้ำหนักมาก ต้องใช้โครงสร้างเหล็กที่แข็งแรงและถี่กว่า'],
        ['การแตกหักและรอยรั่ว', 'เหนียวไม่แตก รอยต่อน้อย', 'เหนียว ยืดหยุ่น ไม่แตกหักง่าย งานตั้งแต่ 1,000 ตร.ม. สั่งผลิตยาวต่อเนื่องได้ถึง 11.80 ม. ลดรอยต่อ', 'แตกง่าย รอยต่อแผ่นเยอะ', 'แตกหักง่ายเมื่อรับแรงกระแทกหรือเหยียบซ่อมบำรุง และมีรอยต่อแผ่นเยอะ'],
        ['ตะไคร่น้ำและความสะอาด', 'ผิว ASA ไม่ขึ้นตะไคร่', 'ผิวเรียบเคลือบ ASA ไม่จับคราบและไม่ขึ้นตะไคร่น้ำง่าย', 'เกิดคราบดำและตะไคร่ง่าย', 'ผิวพรุนกว่า มีโอกาสเกิดคราบดำและตะไคร่น้ำเมื่อใช้งานหลายปี'],
        ['ความเร็วในการติดตั้ง', 'แผ่นยาว ปูไว ประหยัดแรง', 'แผ่นยาวปูได้ไว ประหยัดเวลาและค่าแรงช่าง', 'เรียงทีละแผ่น ใช้เวลานาน', 'ต้องเรียงทีละแผ่น ใช้เวลาติดตั้งและแรงงานมากกว่า']
      ]
    },
    poly: {
      header: 'โพลีคาร์บอเนต',
      summary: 'สรุป: หลังคาใสขุ่น APVC แก้ปัญหาคราบน้ำขังในร่องและการแตกลายงาของโพลีคาร์บอเนตได้ดี พร้อมช่วยกรองความร้อนได้นุ่มนวลกว่า',
      rows: [
        ['การแตกลายงา', 'ไม่แตกลาย ไม่เหลืองกรอบ', 'สูตร APVC ป้องกัน UV ไม่แตกลายงา ไม่เหลืองกรอบง่าย', 'น้ำขังในร่อง แตกลายงา', 'รุ่นลูกฟูกมักเกิดความชื้น/ตะไคร่ในช่องกลาง และแตกลายเมื่อตากแดดจัดนาน'],
        ['การกันร้อนและแสง', 'กรองแสงนุ่มนวล ไม่แสบตา', 'รุ่นทึบกันร้อนดีเยี่ยม รุ่นใสขุ่นให้แสงผ่านนุ่มนวล 60% ไม่แสบตา', 'แสงและความร้อนผ่านสูง', 'แสงและความร้อนผ่านเข้ามาค่อนข้างสูงหากไม่ได้เลือกเกรดหนาพิเศษ'],
        ['เสียงเวลาฝนตก', 'ซับเสียงฝน นุ่มและเบากว่า', 'ซับเสียงฝนได้ดี นุ่มและเบากว่า', 'เสียงฝนกระทบดัง', 'เสียงฝนกระทบค่อนข้างดัง โดยเฉพาะแผ่นลูกฟูก'],
        ['การเข้าลอนกันรั่ว', 'เข้าลอนแนบสนิทกับแผ่นทึบ', 'แผ่นใสขุ่นแสงผ่านได้ 60% เข้าลอนกับ APVC แผ่นทึบได้แนบสนิท', 'เสี่ยงซึมตามแนวซิลิโคน', 'ต้องใช้อุปกรณ์รอยต่อแยกต่างหาก เสี่ยงน้ำซึมตามแนวซิลิโคนเสื่อม']
      ]
    },
    frp: {
      header: 'ไฟเบอร์กลาส (FRP)',
      summary: 'สรุป: แผ่น APVC ไม่มีส่วนผสมของใยแก้ว จึงไม่เกิดเส้นใยหลุดร่วงฟุ้งกระจาย ไม่คันผิว และไม่ขึ้นตะไคร่น้ำเมื่อใช้งานไปหลายปี',
      rows: [
        ['ใยแก้วและสุขภาพ', 'ไม่มีใยแก้ว ปลอดภัย 100%', 'ไม่มีส่วนผสมของใยแก้ว ปลอดภัย ไม่ระคายเคืองผิวและระบบหายใจ', 'มีเส้นใยแก้ว ฟูเมื่อเก่า', 'มีเส้นใยแก้ว เมื่อตากแดดนานผิวเรซินเสื่อมอาจเห็นขนใยแก้วฟูขึ้น'],
        ['ตะไคร่น้ำและความใส', 'ผิวเรียบ ไม่ขึ้นตะไคร่', 'ผิวเรียบแน่น ไม่เป็นตะไคร่น้ำ ไม่ขุ่นหมองเร็ว', 'ฝุ่นและตะไคร่เกาะง่าย', 'เมื่อผิวด้านบนสึกหรอ ฝุ่นและตะไคร่น้ำเกาะติดง่าย ทำให้แสงผ่านลดลง'],
        ['การทนแดดและอายุใช้', 'กัน UV ไม่กรอบแตกลาย', 'เคลือบป้องกัน UV ไม่แตกลายงา คงความเหนียวได้ดี', 'กรอบและแตกลายตามอายุ', 'อาจเกิดการกรอบและแตกลายเส้นใยตามอายุการใช้งาน'],
        ['ความเข้ากันของระบบ', 'ครบชุดทั้งแผ่นและครอบ', 'ใช้ร่วมกับแผ่นทึบ APVC และชุดครอบได้ครบชุด', 'ต้องดูแลแนวซีลสม่ำเสมอ', 'มักต่างวัสดุกับหลังคาหลักและต้องดูแลแนวซีลกันรั่วสม่ำเสมอ']
      ]
    }
  };

  const compareTabs = document.querySelectorAll('.compare-tab');
  const compareHeader = document.getElementById('compareOtherHeader');
  const compareBody = document.getElementById('compareBody');
  const compareSummary = document.getElementById('compareSummary');

  const vsIcon = (kind, path) => `<span class="vs-icon is-${kind}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></span>`;
  const ICON_YES = vsIcon('yes', 'M19 7 10 17l-5-5');
  const ICON_NO = vsIcon('no', 'M7 7l10 10M17 7 7 17');
  const ICON_CARET = '<svg class="vs-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  /* Row = [topic, our short, our detail, other short, other detail, flag]
     flag: 'same' both are good, 'info' neither wins; default: the other material is weaker */
  const renderCompare = (key) => {
    const data = COMPARE_DATA[key];
    if (!data) return;
    const name = data.header.replace(/\s*\(.*\)/, '');
    compareHeader.textContent = name;
    compareBody.innerHTML = data.rows
      .map(([metric, bShort, bDetail, oShort, oDetail, flag], i) => {
        const ours = flag === 'info' ? '' : ICON_YES;
        const other = flag === 'info' ? '' : (flag === 'same' ? ICON_YES : ICON_NO);
        return `<tr class="vs-row"><th scope="row"><button type="button" class="vs-more" aria-expanded="false" aria-controls="vsDetail${i}"><span>${metric}</span>${ICON_CARET}</button></th>`
          + `<td class="col-besser"><div class="vs-cell">${ours}<span>${bShort}</span></div></td>`
          + `<td class="col-other"><div class="vs-cell">${other}<span>${oShort}</span></div></td></tr>`
          + `<tr class="vs-detail" id="vsDetail${i}" hidden><td colspan="3"><div><p><strong>APVC ตราเบสเซอร์</strong>${bDetail}</p><p><strong>${name}</strong>${oDetail}</p></div></td></tr>`;
      })
      .join('');
    compareSummary.innerHTML = `<strong>${data.summary.slice(0, 5)}</strong>${data.summary.slice(5)}`;
  };

  if (compareBody) {
    compareBody.addEventListener('click', (e) => {
      const row = e.target.closest('.vs-row');
      if (!row) return;
      const btn = row.querySelector('.vs-more');
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      row.nextElementSibling.hidden = !open;
    });
  }

  /* 4b. Mobile Collapsible Louver & Accessory Cards */
  document.querySelectorAll('.louver-card').forEach((card) => {
    const triggers = card.querySelectorAll('.louver-media, .louver-head');
    const head = card.querySelector('.louver-head');
    const closeBtn = card.querySelector('.louver-close-btn');
    if (head) {
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-expanded', 'false');
    }
    const setLouver = (open) => {
      if (window.innerWidth > 768) return;
      card.classList.toggle('is-open', open);
      if (head) head.setAttribute('aria-expanded', String(open));
    };
    const toggleLouver = () => setLouver(!card.classList.contains('is-open'));
    triggers.forEach((el) => el.addEventListener('click', toggleLouver));
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        setLouver(false);
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
    if (head) {
      head.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && window.innerWidth <= 768) {
          e.preventDefault();
          toggleLouver();
        }
      });
    }
  });

  document.querySelectorAll('.acc-card').forEach((card) => {
    const heading = card.querySelector(':scope > h4');
    if (!heading) return;
    heading.setAttribute('role', 'button');
    heading.setAttribute('tabindex', '0');
    heading.setAttribute('aria-expanded', 'false');
    const toggleAcc = () => {
      if (window.innerWidth > 768) return;
      const next = !card.classList.contains('is-open');
      card.classList.toggle('is-open', next);
      heading.setAttribute('aria-expanded', String(next));
    };
    heading.addEventListener('click', toggleAcc);
    heading.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && window.innerWidth <= 768) {
        e.preventDefault();
        toggleAcc();
      }
    });
  });

  /* Roof model cards: swipe row on phones, with jump buttons kept in step */
  const modelGrid = document.querySelector('[data-model-row]');
  const modelJumps = document.querySelectorAll('.model-jump [data-jump]');
  if (modelGrid && modelJumps.length) {
    const modelCards = Array.from(modelGrid.querySelectorAll('.rm-card'));
    const offsetOf = (card) => card.offsetLeft - modelCards[0].offsetLeft;
    modelJumps.forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = modelCards.find((c) => c.dataset.model === btn.dataset.jump);
        if (card) modelGrid.scrollTo({ left: offsetOf(card), behavior: 'smooth' });
      });
    });
    modelGrid.addEventListener('scroll', () => {
      const atEnd = modelGrid.scrollLeft >= modelGrid.scrollWidth - modelGrid.clientWidth - 4;
      const current = atEnd ? modelCards[modelCards.length - 1] : modelCards.reduce((a, b) => (
        Math.abs(offsetOf(b) - modelGrid.scrollLeft) < Math.abs(offsetOf(a) - modelGrid.scrollLeft) ? b : a));
      modelJumps.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.jump === current.dataset.model)));
    }, { passive: true });
  }

  /* 4c. Compact Home FAQ "Show more" toggle */
  const homeFaqList = document.getElementById('homeFaqList');
  const faqMoreBtn = document.getElementById('faqMoreBtn');
  if (homeFaqList && faqMoreBtn) {
    const label = faqMoreBtn.querySelector('span');
    faqMoreBtn.addEventListener('click', () => {
      const expanded = homeFaqList.classList.toggle('is-expanded');
      faqMoreBtn.setAttribute('aria-expanded', String(expanded));
      if (label) label.textContent = expanded ? 'ย่อรายการคำถาม' : 'ดูคำถามเพิ่มเติม (+4 ข้อ)';
    });
  }

  compareTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      compareTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      renderCompare(tab.dataset.compare);
    });
  });
  if (compareBody) renderCompare('metalsheet');

  /* 5. Lightweight Click-to-Play YouTube Facades (one clip plays at a time) */
  let playing = null;
  document.querySelectorAll('.video-facade[data-yt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (playing) playing.iframe.replaceWith(playing.btn);
      const iframe = document.createElement('iframe');
      iframe.className = 'video-frame';
      iframe.src = `https://www.youtube.com/embed/${btn.dataset.yt}?autoplay=1&rel=0`;
      iframe.title = btn.getAttribute('aria-label') || 'วิดีโอหลังคา APVC ตราเบสเซอร์';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      btn.replaceWith(iframe);
      playing = { btn, iframe };
    });
  });

  /* Video cards: arrows and mouse drag (touch and trackpad scroll natively) */
  const videoTrack = document.getElementById('videoTrack');
  if (videoTrack) {
    const arrows = document.querySelectorAll('[data-video-dir]');
    const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const syncArrows = () => {
      const max = videoTrack.scrollWidth - videoTrack.clientWidth;
      arrows.forEach((a) => {
        a.disabled = a.dataset.videoDir === '1' ? videoTrack.scrollLeft >= max - 4 : videoTrack.scrollLeft <= 4;
      });
    };
    arrows.forEach((a) => a.addEventListener('click', () => {
      const cards = videoTrack.children;
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      videoTrack.scrollBy({ left: step * Number(a.dataset.videoDir), behavior: smooth });
    }));
    videoTrack.addEventListener('scroll', syncArrows, { passive: true });
    window.addEventListener('resize', syncArrows);
    syncArrows();

    let drag = null;
    let dragged = false;
    videoTrack.addEventListener('pointerdown', (e) => {
      dragged = false;
      if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: videoTrack.scrollLeft };
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!dragged && Math.abs(dx) < 6) return;
      dragged = true;
      videoTrack.classList.add('is-dragging');
      videoTrack.scrollLeft = drag.left - dx;
    });
    const endDrag = () => {
      drag = null;
      videoTrack.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    // A drag that ends on a thumbnail must not start the clip
    videoTrack.addEventListener('click', (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }

  /* 7. Project Gallery Filter & Accessible Lightbox */
  let projectArrows = null;
  const projFilters = document.querySelectorAll('[data-proj-filter]');
  const galleryItems = document.querySelectorAll('#galleryGrid .gallery-item');
  projFilters.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.projFilter;
      projFilters.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));
      galleryItems.forEach((item) => {
        const match = cat === 'all' || item.dataset.pcat === cat;
        item.classList.toggle('is-hidden', !match);
      });
      if (projectArrows) projectArrows.reset();
    });
  });

  /* Horizontal carousels (usecase + installation projects) — free scroll, mouse drag w/ inertia, progress bar */
  const initCarousel = (usecaseGrid, carousel) => {
    if (!usecaseGrid) return;
    const progress = carousel ? carousel.querySelector('.usecase-progress') : null;
    const progressThumb = progress ? progress.querySelector('span') : null;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const maxScroll = () => Math.max(0, usecaseGrid.scrollWidth - usecaseGrid.clientWidth);
    const updateProgress = () => {
      if (!progress || !progressThumb) return;
      const max = maxScroll();
      const hasOverflow = max > 2 && usecaseGrid.scrollWidth > 0;
      progress.style.visibility = hasOverflow ? 'visible' : 'hidden';
      if (!hasOverflow) return;
      const trackW = progress.clientWidth;
      const thumbW = Math.max(28, trackW * (usecaseGrid.clientWidth / usecaseGrid.scrollWidth));
      const ratio = usecaseGrid.scrollLeft / max;
      progressThumb.style.width = thumbW + 'px';
      progressThumb.style.transform = `translateX(${ratio * (trackW - thumbW)}px)`;
    };

    // Mouse drag-to-scroll with soft inertia (touch devices use native swipe)
    let dragging = false;
    let dragStartX = 0;
    let dragStartLeft = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let dragMoved = false;
    let inertiaId = 0;
    let suppressClick = false;

    const stopInertia = () => {
      if (inertiaId) {
        cancelAnimationFrame(inertiaId);
        inertiaId = 0;
      }
    };

    // Swallow the click that follows a mouse drag so cards are not opened accidentally
    usecaseGrid.addEventListener('click', (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    usecaseGrid.addEventListener('dragstart', (e) => e.preventDefault());
    usecaseGrid.addEventListener('wheel', stopInertia, { passive: true });
    usecaseGrid.addEventListener('touchstart', stopInertia, { passive: true });

    usecaseGrid.addEventListener('pointerdown', (e) => {
      stopInertia();
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartLeft = usecaseGrid.scrollLeft;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      usecaseGrid.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) dragMoved = true;
      usecaseGrid.scrollLeft = dragStartLeft - dx;
      const dt = now - lastT;
      if (dt > 0) {
        const v = (e.clientX - lastX) / dt;
        velocity = velocity * 0.7 + v * 0.3;
      }
      lastX = e.clientX;
      lastT = now;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      usecaseGrid.classList.remove('is-dragging');
      if (dragMoved) {
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 80);
      }
      if (!dragMoved || reduceMotion) return;
      if (performance.now() - lastT > 90) return;
      let v = -velocity * 16;
      if (Math.abs(v) < 0.6) return;
      let last = performance.now();
      const glide = (now) => {
        const dt = Math.min(now - last, 34);
        last = now;
        const max = maxScroll();
        const x = usecaseGrid.scrollLeft;
        if (x <= 0 || x >= max) { inertiaId = 0; return; }
        usecaseGrid.scrollLeft = x + v * (dt / 16.67);
        v *= Math.pow(0.95, dt / 16.67);
        if (Math.abs(v) < 0.3) { inertiaId = 0; return; }
        inertiaId = requestAnimationFrame(glide);
      };
      inertiaId = requestAnimationFrame(glide);
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    let scrollRaf = 0;
    usecaseGrid.addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        updateProgress();
      });
    }, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  };

  const usecaseCarouselGrid = document.getElementById('usecaseGrid');
  if (usecaseCarouselGrid) initCarousel(usecaseCarouselGrid, usecaseCarouselGrid.closest('.usecase-carousel'));
  const projectGrid = document.getElementById('galleryGrid');
  if (projectGrid) initCarousel(projectGrid, projectGrid.closest('.gov-carousel'));

  /* Project carousel: arrows, eased glide, and settling on a whole card after a mouse drag */
  const initArrows = (grid, arrows, dirOf) => {
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 260 : 620;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let glideId = 0;
    let target = null;
    let idle = 0;

    const max = () => Math.max(0, grid.scrollWidth - grid.clientWidth);
    const step = () => {
      const card = [...grid.children].find((el) => el.offsetWidth > 0);
      return card.offsetWidth + (parseFloat(getComputedStyle(grid).columnGap) || 0);
    };
    const sync = () => {
      const x = target === null ? grid.scrollLeft : target;
      grid.classList.toggle('has-prev', grid.scrollLeft > 4);
      grid.classList.toggle('has-next', grid.scrollLeft < max() - 4);
      arrows.forEach((a) => { a.disabled = dirOf(a) === 1 ? x >= max() - 4 : x <= 4; });
    };
    const stop = () => {
      cancelAnimationFrame(glideId);
      glideId = 0;
      target = null;
    };
    const glideTo = (x) => {
      stop();
      const from = grid.scrollLeft;
      target = Math.min(max(), Math.max(0, x));
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / duration));
        grid.scrollLeft = from + (target - from) * (1 - Math.pow(1 - p, 3));
        if (p < 1) glideId = requestAnimationFrame(tick);
        else { stop(); sync(); }
      };
      glideId = requestAnimationFrame(tick);
      sync();
    };

    arrows.forEach((a) => a.addEventListener('click', () => {
      const at = Math.round((target === null ? grid.scrollLeft : target) / step());
      glideTo((at + 2 * dirOf(a)) * step());
    }));
    ['pointerdown', 'wheel', 'touchstart'].forEach((type) => grid.addEventListener(type, stop, { passive: true }));
    grid.addEventListener('scroll', () => {
      sync();
      clearTimeout(idle);
      if (glideId || !finePointer.matches) return;
      idle = setTimeout(() => {
        const x = grid.scrollLeft;
        if (glideId || grid.classList.contains('is-dragging') || x >= max() - 2) return;
        const near = Math.round(x / step()) * step();
        if (Math.abs(near - x) > 2) glideTo(near);
      }, 130);
    }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
    return {
      reset: () => {
        stop();
        grid.scrollLeft = 0;
        window.dispatchEvent(new Event('resize'));
      },
    };
  };
  if (projectGrid) projectArrows = initArrows(projectGrid, document.querySelectorAll('[data-proj-dir]'), (a) => Number(a.dataset.projDir));

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastTrigger = null;

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  document.querySelectorAll('#galleryGrid .gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      lastTrigger = item;
      lightboxImg.src = (window.innerWidth <= 768 && item.dataset.fullM) || item.dataset.full;
      lightboxImg.alt = item.dataset.caption || '';
      lightboxCaption.textContent = item.dataset.caption || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lightboxClose.focus();
    });
  });

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });
  }
})();
