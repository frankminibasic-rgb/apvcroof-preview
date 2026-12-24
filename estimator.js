/* เครื่องคำนวณจำนวนแผ่นและอุปกรณ์หลังคา APVC (ไม่แสดงราคา ให้ลูกค้าโทรถาม) */
(() => {
  'use strict';

  /* ---------- ตั้งค่า (แก้ตรงนี้) ---------- */
  const OVERLAP = 0.20;            // ระยะซ้อนหัวท้ายแผ่น (ม.)
  const STOCK_THICKNESS = '2.0';   // ความหนาที่มีสต็อก
  const MADE_TO_ORDER_MIN = 1000;  // หนา 2.5 และ 3.0 มม. สั่งผลิตเท่านั้น ขั้นต่ำ (ตร.ม.)
  const PROJECT_MIN = 1000;        // งานตั้งแต่กี่ ตร.ม. ให้สอบถามราคาโครงการ
  const CALLBACK_URL = '';         // ลิงก์ Google Apps Script ที่รับชื่อและเบอร์ลูกค้า (ลงท้าย /exec)
  // min = ขั้นต่ำสั่งผลิต (ตร.ม.)
  const MODELS = {
    BML: { name: 'BML ลอนต่ำ', wFull: 1.13, wEff: 1.05, span: '40 ซม.', colors: [
      { name: 'ขาว', hex: '#f4f6f7', lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'เทา', hex: '#8d979e', lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'ส้มอิฐ', hex: '#b4552c', lens: [2.15, 3.15, 4.30, 6.30], min: 1000 },
      { name: 'ใสขุ่น', hex: '#dde5e9', lens: [2.10, 3.15, 6.30] }] },
    BMH: { name: 'BMH ลอนสูง', wFull: 1.075, wEff: 1.00, span: '60 ซม.', spanWhite: '100 ซม. (เฉพาะสีขาว)', colors: [
      { name: 'ขาว', hex: '#f4f6f7', lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'อลูซิงค์', hex: '#a9b2b8', lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'เขียว', hex: '#728e73', lens: [2.15, 3.15, 4.30, 6.30] },
      { name: 'น้ำเงิน', hex: '#1e4f80', lens: [2.15, 3.15, 4.30, 6.30] },
      { name: 'ใสขุ่น', hex: '#dde5e9', lens: [2.15, 3.15, 4.30, 6.30] }] },
    BM760: { name: 'BM760 ลอนเมทัลชีท', wFull: 0.83, wEff: 0.76, span: '40 ซม.', colors: [
      { name: 'ขาว', hex: '#f4f6f7', lens: [4.30, 5.30, 6.30] },
      { name: 'เทา', hex: '#8d979e', lens: [4.30, 5.30, 6.30] }] }
  };
  // front = ผืนหน้า, up = ทิศขึ้นตามลาด, back = ผืนอื่นๆ [จุด, สี]
  const GABLE = { front: '26,72 126,72 114.75,29.5 14.75,29.5', up: [-11.25, -42.5],
    back: [['3.5,47 103.5,47 114.75,29.5 14.75,29.5', '#a9c8e0'], ['26,72 3.5,47 14.75,29.5', '#bcd5e9']] };
  const SHAPES = {
    gable: { name: 'ทรงจั่ว', faces: 2, ...GABLE },
    hip: { name: 'ทรงปั้นหยา', faces: 4, front: '26,72 126,72 89.75,29.5 39.75,29.5', up: [-11.25, -42.5],
      back: [['3.5,47 103.5,47 89.75,29.5 39.75,29.5', '#a9c8e0'], ['26,72 3.5,47 39.75,29.5', '#bcd5e9'], ['126,72 103.5,47 89.75,29.5', '#bcd5e9']] },
    manila: { name: 'ทรงมนิลา', faces: 4, front: '26,72 126,72 104.25,46.5 99.75,29.5 29.75,29.5 34.25,46.5', up: [-11.25, -42.5],
      back: [['3.5,47 103.5,47 95.25,36.5 99.75,29.5 29.75,29.5 25.25,36.5', '#a9c8e0'], ['26,72 3.5,47 25.25,36.5 34.25,46.5', '#bcd5e9'],
        ['126,72 103.5,47 95.25,36.5 104.25,46.5', '#bcd5e9'], ['34.25,46.5 29.75,29.5 25.25,36.5', '#eef4f9'], ['104.25,46.5 99.75,29.5 95.25,36.5', '#eef4f9']] },
    shed: { name: 'เพิงหมาแหงน', faces: 1, front: '26,72 126,72 103.5,27 3.5,27', up: [-22.5, -45],
      back: [['3.5,47 103.5,47 103.5,27 3.5,27', '#bcd5e9'], ['26,72 3.5,47 3.5,27', '#a9c8e0']] },
    awning: { name: 'กันสาด / โรงจอดรถ', faces: 1, front: '26,72 126,72 103.5,33 3.5,33', up: [-22.5, -39],
      back: [['3.5,47 103.5,47 103.5,25 3.5,25', '#e6ebf0'], ['26,72 3.5,47 3.5,33', '#a9c8e0']] },
    other: { name: 'อื่นๆ (กำหนดจำนวนผืน)', faces: 1, ...GABLE }
  };
  const PRESETS = {
    home: { model: 'BML', thick: '2.0', rec: '<strong>รุ่น BML ลอนต่ำ 25 มม. หนา 2.0 มม.</strong> — ลอนสวยทันสมัย ดัดโค้งได้ เย็นและเสียงฝนเบา (ระยะแป 40 ซม.)' },
    factory: { model: 'BMH', thick: '2.0', rec: '<strong>รุ่น BMH ลอนสูง 35 มม. หนา 2.0 มม.</strong> — มีสต๊อกพร้อมส่ง วางแปห่าง 60 ซม. เฉพาะสีขาวได้ถึง 100 ซม. ระบายน้ำไว ประหยัดเหล็กแป (หนา 2.5 และ 3.0 มม. สั่งผลิตตั้งแต่ 1,000 ตร.ม. ขึ้นไป)' },
    chemical: { model: 'BMH', thick: '2.0', rec: '<strong>รุ่น BMH ลอนสูง 35 มม. หนา 2.0 มม.</strong> — มีสต๊อกพร้อมส่ง ทนกรด-ด่างกว่า 200 ชนิดและไอเกลือทะเล ไม่เป็นสนิม 100% (สารเคมีเข้มข้นแนะนำ 3.0 มม. สั่งผลิตตั้งแต่ 1,000 ตร.ม. ขึ้นไป)' },
    replace: { model: 'BM760', thick: '2.0', rec: '<strong>รุ่น BM760 ลอนเมทัลชีท หนา 2.0 มม.</strong> — มีสต๊อกพร้อมส่ง เปลี่ยนแทนเมทัลชีทเดิมได้ทันที ลดร้อน เสียงเบา ไร้สนิม (ระยะแป 40 ซม.)' }
  };

  /* ---------- ตัวช่วย ---------- */
  const $ = id => document.getElementById(id);
  const baht = n => Math.round(n).toLocaleString('en-US');
  const m2 = n => n.toFixed(2);
  const sqm = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sheetArea = (m, len) => Math.round(m.wFull * len * 100) / 100;
  const rowsFor = (span, len) => Math.max(1, Math.ceil((span - OVERLAP) / (len - OVERLAP) - 1e-9));

  const els = {
    shape: $('roofShape'), w: $('roofWidth'), l: $('roofLength'), d: $('roofEnd'), faces: $('roofFaces'),
    model: $('roofModel'), thick: $('roofThickness'), len: $('sheetLength'), colors: $('roofColors')
  };
  if (!els.shape) return;

  let color = 0;
  let lenAuto = true;     // เลือกความยาวที่คุ้มที่สุดให้ จนกว่าลูกค้าจะเลือกเอง
  let current = null;

  const sizeLimits = () => {
    const bad = document.querySelector('#estimatorForm input[aria-invalid="true"]');
    const unit = bad === els.faces ? 'ผืน' : 'ม.';
    return `กรอกได้ ${bad.min}–${baht(+bad.max)} ${unit}` + (unit === 'ม.' ? ' ทศนิยมไม่เกิน 2 ตำแหน่ง' : ' เป็นจำนวนเต็ม');
  };

  const isHip = () => els.shape.value === 'hip' || els.shape.value === 'manila';

  function readInputs() {
    const id = els.shape.value;
    const active = [els.w, els.l];
    if (isHip()) active.push(els.d);
    if (id === 'other') active.push(els.faces);
    const bad = active.filter(el => !el.value || !el.validity.valid);
    active.forEach(el => el.setAttribute('aria-invalid', String(bad.includes(el))));
    if (bad.length) return null;
    const m = MODELS[els.model.value];
    return { id, shape: SHAPES[id], m, c: m.colors[color], W: +els.w.value, L: +els.l.value, D: +els.d.value,
      faces: id === 'other' ? +els.faces.value : SHAPES[id].faces, hip: isHip(), covers: $('coverYes').checked };
  }

  function countSheets(q, len) {
    const rows = rowsFor(q.L, len);
    const main = Math.ceil(q.W / q.m.wEff - 1e-9);
    if (!q.hip) return { rows, sheets: main * q.faces * rows,
      how: `${main} แผ่นต่อแถว` + (rows > 1 ? ` × ${rows} ช่วง` : '') + (q.faces > 1 ? ` × ${q.faces} ${q.id === 'gable' ? 'ฝั่ง' : 'ผืน'}` : '') };
    const end = Math.ceil(q.D / q.m.wEff - 1e-9);
    const endRows = rowsFor(q.id === 'manila' ? 0.6 * q.L : q.L, len);
    return { rows, sheets: 2 * main * rows + 2 * end * endRows,
      how: `ด้านกว้าง ${main} × ${rows} ช่วง × 2 ฝั่ง + ด้านสกัด ${end} × ${endRows} ช่วง × 2 ฝั่ง` };
  }

  // ใช้เนื้อแผ่นรวมน้อยสุดชนะ ถ้าเท่ากันเลือกแบบที่ใช้แผ่นน้อยกว่า (รอยต่อน้อยกว่า)
  function bestLength(q) {
    let best = null;
    q.c.lens.forEach((len, i) => {
      const { sheets } = countSheets(q, len);
      const used = sheets * sheetArea(q.m, len);
      if (!best || used < best.used - 1e-9 || (Math.abs(used - best.used) <= 1e-9 && sheets < best.sheets)) best = { i, used, sheets };
    });
    return best.i;
  }

  function compute(q, len) {
    const { rows, sheets, how } = countSheets(q, len);
    const area = q.hip ? 2 * q.W * q.L : q.W * q.L * q.faces;
    const items = [{ n: 'แผ่นหลังคา ' + q.m.name, d: `สี${q.c.name} ยาว ${m2(len)} ม. · ${sheets} แผ่น` }];
    const screws = Math.ceil(area * 3 - 1e-9);
    items.push({ n: 'สกรู 2 นิ้ว + ฝาครอบน๊อต', d: screws + ' ชุด' });
    const add = (n, meters, piece) => {
      const count = Math.ceil(meters / piece - 1e-9);
      if (count > 0) items.push({ n, d: `${count} ท่อน × ${piece} ม.` });
    };
    if (q.covers) {
      let seal = 0;
      if (q.hip) {
        const part = q.id === 'manila' ? 0.6 : 1;
        const ridge = Math.max(0, q.W - part * q.D);
        const hips = 4 * part * Math.hypot(q.L, q.D / 2);
        add('ครอบจั่ว', ridge, 1);
        add('ครอบสันตะเข้', hips, 3);
        if (part < 1) add('ครอบข้าง', 4 * 0.4 * q.L, 3);
        seal = ridge + hips;
      } else if (q.id === 'gable') {
        add('ครอบจั่ว', q.W, 1);
        add('ครอบข้าง', 4 * q.L, 3);
        seal = q.W;
      } else {
        if (q.id !== 'other') { seal = q.W; add('ครอบชนผนัง', seal, 1); }
        add('ครอบข้าง', 2 * q.L * q.faces, 3);
      }
      add('แผ่นกันซึม บิทูเมน', seal, 3);
    }
    return { ...q, len, rows, sheets, how, area, items,
      waste: (rows * len - (rows - 1) * OVERLAP - q.L) / q.L };
  }

  /* ---------- รูปหลังคา ---------- */
  function houseSVG(id) {
    const s = SHAPES[id];
    const poly = (p, fill) => `<polygon points="${p}" fill="${fill}"/>`;
    const base = id === 'awning'
      ? poly('26,72 31,72 31,88 26,88', '#dfe6ec') + poly('121,72 126,72 126,88 121,88', '#dfe6ec')
      : poly('26,72 126,72 126,88 26,88', '#f0f3f7') + poly('126,72 103.5,47 103.5,63 126,88', '#dfe6ec');
    return `<g stroke="#7ba6cc" stroke-width="1.2" stroke-linejoin="round">${base}${s.back.map(b => poly(...b)).join('')}${poly(s.front, '#d3e4f5')}</g>`;
  }
  function drawDiagram(q, rows) {
    const { front, up } = SHAPES[q.id];
    const cols = Math.ceil(q.W / q.m.wEff - 1e-9);
    let lines = '';
    if (cols <= 40) {
      for (let i = 1; i < cols; i++) {
        lines += `<path d="M${26 + i * 100 / cols} 72l${up[0] * 1.5} ${up[1] * 1.5}" stroke="#fff" stroke-width=".9"/>`;
      }
      for (let j = 1; j < rows; j++) {
        lines += `<path d="M${26 + up[0] * j / rows} ${72 + up[1] * j / rows}h100" stroke="#1F7ED6" stroke-dasharray="3 2"/>`;
      }
    }
    $('roofDiagram').innerHTML =
      `<svg viewBox="0 20 130 96" role="img" aria-label="${q.shape.name} กว้าง ${m2(q.W)} เมตร ยาว ${m2(q.L)} เมตร">
        <defs><clipPath id="roofClip"><polygon points="${front}"/></clipPath></defs>
        ${houseSVG(q.id)}<g clip-path="url(#roofClip)">${lines}</g>
        <path d="M70 39l4 25m-4.5-4l4.5 5 2.6-6" fill="none" stroke="#0E3A78" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="78" y="57">ยาว ${m2(q.L)}</text>
        <path d="M26 92v8m0-4h100m0-4v8" fill="none" stroke="#0E3A78" stroke-width="1.5"/>
        <text x="76" y="111" text-anchor="middle">กว้าง ${m2(q.W)} ม.</text></svg>`;
  }

  /* ---------- แสดงผล ---------- */
  function renderColors() {
    els.colors.innerHTML = MODELS[els.model.value].colors.map((c, i) =>
      `<label class="color-chip"><input type="radio" name="roofColor" value="${i}"${i === color ? ' checked' : ''}><i style="background:${c.hex}"></i>${c.name}${c.min ? " <small>(สั่งผลิต)</small>" : ""}</label>`).join('');
  }

  function render() {
    const id = els.shape.value;
    $('roofEndField').hidden = !isHip();
    $('roofFacesField').hidden = id !== 'other';
    $('roofSizeHint').textContent = isHip()
      ? 'กว้าง = ชายคาด้านยาว · ยาว = ระยะลาดจากสันถึงชายคา · ด้านสกัด = ชายคาด้านสั้น'
      : 'กว้าง = แนวชายคา · ยาว = ระยะน้ำฝนไหลลง' + (id === 'gable' ? ' วัดลาดเดียว ระบบคูณ 2 ให้' : id === 'other' ? ' ต่อหนึ่งผืน' : '');

    const q = readInputs();
    const stock = els.thick.value === STOCK_THICKNESS;
    current = null;
    $('copySpecBtn').textContent = 'คัดลอกสรุป';
    $('outArea').textContent = '—';
    $('estOrder').hidden = $('estItems').hidden = true;
    if (!q) {
      $('outSheets').textContent = '—';
      $('outHow').textContent = '';
      $('outSpecNote').textContent = 'กรุณาตรวจช่องขอบแดง ' + sizeLimits();
      return;
    }

    const best = bestLength(q);
    const index = lenAuto ? best : +els.len.value;
    els.len.replaceChildren(...q.c.lens.map((len, i) => new Option(m2(len) + ' ม.' + (i === best ? ' (คุ้มที่สุด)' : ''), i, false, i === index)));
    const r = current = { ...compute(q, q.c.lens[index]), stock, thick: els.thick.value };
    r.project = r.area >= PROJECT_MIN - 1e-6;
    drawDiagram(q, r.rows);

    $('outSheets').textContent = r.sheets.toLocaleString('en-US') + ' แผ่น';
    $('outArea').textContent = sqm(r.area) + ' ตร.ม.';
    $('outHow').textContent = `คิดจาก ${r.how} (หน้ากว้างใช้งาน ${m2(r.m.wEff)} ม.)`;
    const notes = [`ระยะแป ${r.m.spanWhite && r.c.name.startsWith('ขาว') ? r.m.spanWhite : r.m.span}`,
      r.rows === 1 ? `แผ่นยาว ${m2(r.len)} ม. คลุมได้ตลอด ไม่ต้องต่อแผ่น` : `แผ่นยาว ${m2(r.len)} ม. ต่อ ${r.rows} ช่วง ซ้อนหัวท้าย 20 ซม.`];
    if (r.hip) notes.push('นับแผ่นปีกสกัดเต็มใบ เผื่อเศษตัดเฉียงไว้แล้ว');
    else if (r.waste >= 0.2) notes.push(`เหลือเศษราว ${Math.round(r.waste * 100)}%${r.area >= MADE_TO_ORDER_MIN ? ' สอบถามสั่งผลิตตามความยาวจริงได้' : ''}`);
    if (r.c.min) notes.push(`สี${r.c.name}สั่งผลิตตั้งแต่ ${baht(r.c.min)} ตร.ม. ขึ้นไป`);
    $('outSpecNote').textContent = notes.join(' · ');

    if (!stock) {
      $('estOrder').hidden = false;
      $('estOrder').textContent = `หนา ${r.thick} มม. สั่งผลิตเท่านั้น ตั้งแต่ ${baht(MADE_TO_ORDER_MIN)} ตร.ม. ขึ้นไป` +
        (r.area < MADE_TO_ORDER_MIN ? ` งานนี้ ${sqm(r.area)} ตร.ม. ยังไม่ถึงขั้นต่ำ` : '');
    } else if (r.project) {
      $('estOrder').hidden = false;
      $('estOrder').textContent = `งานตั้งแต่ ${baht(PROJECT_MIN)} ตร.ม. ขึ้นไปมีราคาโครงการ โทรถามหรือส่งสรุปให้ทีมงานทาง LINE`;
    }

    $('estItems').hidden = false;
    $('estItemsList').innerHTML = r.items.map(i => `<li><span>${i.n}<small>${i.d}</small></span></li>`).join('');
  }

  /* ---------- คัดลอกสรุป ---------- */
  const sizeText = r => `กว้าง ${m2(r.W)} × ยาว ${m2(r.L)} ม.` + (r.hip ? ` · ด้านสกัด ${m2(r.D)} ม.` : r.faces > 1 ? ` · ${r.faces} ผืน` : '');
  function summaryText(r) {
    const pill = document.querySelector('.job-pill[aria-pressed="true"] strong');
    return [`สอบถามราคา${r.project ? 'โครงการ ' : ''}หลังคา APVC ตราเบสเซอร์`,
      `หน้างาน: ${pill ? pill.textContent : '-'} · ${r.shape.name}`,
      `ขนาด: ${sizeText(r)} (${sqm(r.area)} ตร.ม.)`,
      `รุ่น: ${r.m.name} หนา ${r.thick} มม. · สี${r.c.name} · ยาว ${m2(r.len)} ม. · ${r.sheets} แผ่น`,
      ...(r.stock ? [] : [`หมายเหตุ: หนา ${r.thick} มม. สั่งผลิตเท่านั้น ตั้งแต่ ${baht(MADE_TO_ORDER_MIN)} ตร.ม. ขึ้นไป`]),
      'อุปกรณ์ครอบ: ' + (r.covers ? 'รวม' : 'ไม่รวม'),
      ...r.items.slice(1).map(i => `- ${i.n} (${i.d})`)
    ].join('\n');
  }
  $('copySpecBtn').addEventListener('click', async () => {
    if (!current) return;
    const text = summaryText(current);
    const btn = $('copySpecBtn');
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'คัดลอกแล้ว';
    } catch {
      window.prompt('คัดลอกข้อความนี้เพื่อส่งทาง LINE @apvcroof', text);
    }
  });

  /* ---------- ให้ทีมงานโทรกลับ ---------- */
  // ยังไม่มีลิงก์รับข้อมูล = ซ่อนฟอร์มบนเว็บจริง (เห็นเฉพาะตอนเปิดดูในเครื่อง)
  const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
  $('callToggle').hidden = !CALLBACK_URL && !isLocal;
  const toggles = document.querySelectorAll('.est-toggle');
  toggles.forEach(toggle => toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggles.forEach(t => {
      const show = open && t === toggle;
      t.setAttribute('aria-expanded', String(show));
      $(t.getAttribute('aria-controls')).hidden = !show;
    });
  }));
  $('callForm').addEventListener('submit', async event => {
    event.preventDefault();
    const btn = $('callBtn');
    const status = $('callStatus');
    const input = $('callPhone');
    const phone = input.value.replace(/[^\d+]/g, '').replace(/^(\+66|66(?=\d{8,9}$))0?/, '0');
    const valid = /^0\d{8,9}$/.test(phone);
    input.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
      status.textContent = 'กรุณาตรวจเบอร์โทร ต้องมี 9–10 ตัวเลข เช่น 0812345678';
      input.focus();
      return;
    }
    if (!CALLBACK_URL) {
      status.textContent = 'ตัวอย่างในเครื่อง: เบอร์ถูกต้อง แต่ยังไม่ได้เชื่อม Google Sheet จึงยังไม่ได้ส่ง';
      return;
    }
    btn.disabled = true;
    status.textContent = 'กำลังส่ง...';
    try {
      const response = await fetch(CALLBACK_URL, { method: 'POST', signal: AbortSignal.timeout(25000),
        body: new URLSearchParams({ name: $('callName').value.trim(), phone, website: $('callSite').value,
          summary: current ? summaryText(current) : 'ลูกค้ายังไม่ได้กรอกขนาดหลังคา' }) });
      const result = await response.json();
      if (!result.ok) throw new Error('rejected');
      $('callForm').reset();
      status.textContent = `ได้รับเบอร์ ${phone} แล้ว ทีมงานจะติดต่อกลับ`;
    } catch {
      status.textContent = 'ส่งไม่สำเร็จ กรุณาลองอีกครั้ง หรือโทร 081-492-1600';
    }
    btn.disabled = false;
  });

  /* ---------- เหตุการณ์ ---------- */
  function setModel(code) {
    els.model.value = code;
    color = 0;
    lenAuto = true;
    renderColors();
    render();
  }
  els.model.addEventListener('change', () => setModel(els.model.value));
  els.colors.addEventListener('change', event => { color = +event.target.value; lenAuto = true; render(); });
  els.len.addEventListener('change', () => { lenAuto = false; render(); });
  [els.shape, els.thick, $('coverYes'), $('coverNo')].forEach(el => el.addEventListener('change', render));
  [els.w, els.l, els.d, els.faces].forEach(el => el.addEventListener('input', render));
  $('estimatorForm').addEventListener('submit', event => event.preventDefault());
  document.querySelectorAll('[data-calc]').forEach(link => link.addEventListener('click', () => setModel(link.dataset.calc)));
  const pills = document.querySelectorAll('.job-pill[data-job]');
  pills.forEach(pill => pill.addEventListener('click', () => {
    const preset = PRESETS[pill.dataset.job];
    pills.forEach(p => p.setAttribute('aria-pressed', String(p === pill)));
    els.thick.value = preset.thick;
    $('jobPickerRec').innerHTML = 'แนะนำ: ' + preset.rec;
    setModel(preset.model);
  }));

  els.shape.replaceChildren(...Object.entries(SHAPES).map(([id, s]) => new Option(s.name, id)));
  setModel('BML');
})();
