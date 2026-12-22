/* เครื่องคำนวณหลังคา APVC — สูตรและราคาเดียวกับไฟล์ "1-เครื่องคำนวณ-ฝังหน้าเว็บ.html" */
(() => {
  'use strict';

  /* ---------- ตั้งค่า / ราคา (แก้ตรงนี้) ---------- */
  const VAT = 1.07;
  const OVERLAP = 0.20;            // ระยะซ้อนหัวท้ายแผ่น (ม.)
  const PRICED_THICKNESS = '2.0';  // ไฟล์ราคาปี 2025 มีเฉพาะแผ่นหนา 2 มม.
  const MADE_TO_ORDER_MIN = 1000;  // หนา 2.5 และ 3.0 มม. สั่งผลิตเท่านั้น ขั้นต่ำ (ตร.ม.)
  const PROJECT_MIN = 1000;        // งานตั้งแต่กี่ ตร.ม. ให้สอบถามราคาโครงการแทนการแสดงราคา
  const PARTS = { screw: 11.75, ridge: 340, flash: 340, side: 650, hip: 700, seal: 285 };
  const COMPANY = {
    logo: 'assets/besser-logo.webp',
    name: 'บริษัท ดีพี โปรดักส์ 2555 จำกัด',
    addr: 'เลขที่ 266, 268 ถนนวัชรพล แขวงท่าแร้ง เขตบางเขน กรุงเทพมหานคร 10220',
    contact: 'โทร 081-492-1600 · 062-868-8898 · LINE @apvcroof'
  };
  // ppsm = ราคาปลีกต่อ ตร.ม. ก่อน VAT, min = ขั้นต่ำสั่งผลิต (ตร.ม.)
  const MODELS = {
    BML: { name: 'BML ลอนต่ำ', wFull: 1.13, wEff: 1.05, span: '40 ซม.', colors: [
      { name: 'ขาว', hex: '#f4f6f7', ppsm: 345, lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'เทา', hex: '#8d979e', ppsm: 365, lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'ส้มอิฐ', hex: '#b4552c', ppsm: 385, lens: [2.15, 3.15, 4.30, 6.30], min: 1000 },
      { name: 'ใสขุ่น', hex: '#dde5e9', ppsm: 435, lens: [2.10, 3.15, 6.30] }] },
    BMH: { name: 'BMH ลอนสูง', wFull: 1.075, wEff: 1.00, span: '60 ซม.', spanWhite: '100 ซม. (เฉพาะสีขาว)', colors: [
      { name: 'ขาว', hex: '#f4f6f7', ppsm: 365, lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'อลูซิงค์', hex: '#a9b2b8', ppsm: 385, lens: [2.15, 2.65, 3.15, 4.30, 5.30, 6.30] },
      { name: 'เขียว', hex: '#2f6b4a', ppsm: 385, lens: [2.15, 3.15, 4.30, 6.30] },
      { name: 'น้ำเงิน', hex: '#1e4f80', ppsm: 385, lens: [2.15, 3.15, 4.30, 6.30] },
      { name: 'ใสขุ่น', hex: '#dde5e9', ppsm: 455, lens: [2.15, 3.15, 4.30, 6.30] }] },
    BM760: { name: 'BM760 ลอนเมทัลชีท', wFull: 0.83, wEff: 0.76, span: '40 ซม.', colors: [
      { name: 'ขาว', hex: '#f4f6f7', ppsm: 315, lens: [4.30, 5.30, 6.30] },
      { name: 'เทา', hex: '#8d979e', ppsm: 325, lens: [4.30, 5.30, 6.30] }] }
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
    factory: { model: 'BMH', thick: '2.5', rec: '<strong>รุ่น BMH ลอนสูง 35 มม. หนา 2.5 มม.</strong> — วางแปห่าง 60 ซม. เฉพาะสีขาวได้ถึง 100 ซม. ระบายน้ำไว ประหยัดเหล็กแป' },
    chemical: { model: 'BMH', thick: '3.0', rec: '<strong>รุ่น BMH ลอนสูง 35 มม. หนา 3.0 มม.</strong> — มีหนา 2.0 มม. ให้เลือก · ขนาด 3.0 มม. เป็นขนาดที่แนะนำสำหรับสารเคมีเข้มข้น ทนกรด-ด่างกว่า 200 ชนิดและไอเกลือทะเล ไม่เป็นสนิม 100%' },
    replace: { model: 'BM760', thick: '2.5', rec: '<strong>รุ่น BM760 ลอนเมทัลชีท หนา 2.5 มม.</strong> — เปลี่ยนแทนเมทัลชีทเดิมได้ทันที ลดร้อน เสียงเบา ไร้สนิม (ระยะแป 40 ซม.)' }
  };

  /* ---------- ตัวช่วย ---------- */
  const $ = id => document.getElementById(id);
  const baht = n => Math.round(n).toLocaleString('en-US');
  const m2 = n => n.toFixed(2);
  const sqm = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // ปัดพื้นที่ต่อแผ่นเป็น 2 ตำแหน่งก่อนคูณ ให้ตรงกับไฟล์ราคาต้นทาง
  const perSheet = (m, len, c) => Math.round(m.wFull * len * 100) / 100 * c.ppsm * VAT;
  const rowsFor = (span, len) => Math.max(1, Math.ceil((span - OVERLAP) / (len - OVERLAP) - 1e-9));

  const els = {
    shape: $('roofShape'), w: $('roofWidth'), l: $('roofLength'), d: $('roofEnd'), faces: $('roofFaces'),
    model: $('roofModel'), thick: $('roofThickness'), len: $('sheetLength'), colors: $('roofColors')
  };
  if (!els.shape) return;

  let color = 0;
  let lenAuto = true;     // เลือกความยาวที่คุ้มที่สุดให้ จนกว่าลูกค้าจะเลือกเอง
  let unlocked = false;   // กรอกข้อมูลผู้ขอราคาครบแล้ว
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

  // ถูกสุดชนะ ถ้าราคาเท่ากันเลือกแบบที่ใช้แผ่นน้อยกว่า (รอยต่อน้อยกว่า)
  function bestLength(q) {
    let best = null;
    q.c.lens.forEach((len, i) => {
      const { sheets } = countSheets(q, len);
      const cost = sheets * perSheet(q.m, len, q.c);
      if (!best || cost < best.cost - 1e-9 || (Math.abs(cost - best.cost) <= 1e-9 && sheets < best.sheets)) best = { i, cost, sheets };
    });
    return best.i;
  }

  function compute(q, len) {
    const { rows, sheets, how } = countSheets(q, len);
    const area = q.hip ? 2 * q.W * q.L : q.W * q.L * q.faces;
    const items = [{ n: 'แผ่นหลังคา ' + q.m.name, d: `สี${q.c.name} ยาว ${m2(len)} ม. · ${sheets} แผ่น`, b: sheets * perSheet(q.m, len, q.c) }];
    const screws = Math.ceil(area * 3 - 1e-9);
    items.push({ n: 'สกรู 2 นิ้ว + ฝาครอบน๊อต', d: screws + ' ชุด', b: screws * PARTS.screw * VAT });
    const add = (n, meters, piece, price) => {
      const count = Math.ceil(meters / piece - 1e-9);
      if (count > 0) items.push({ n, d: `${count} ท่อน × ${piece} ม.`, b: count * price * VAT });
    };
    if (q.covers) {
      let seal = 0;
      if (q.hip) {
        const part = q.id === 'manila' ? 0.6 : 1;
        const ridge = Math.max(0, q.W - part * q.D);
        const hips = 4 * part * Math.hypot(q.L, q.D / 2);
        add('ครอบจั่ว', ridge, 1, PARTS.ridge);
        add('ครอบสันตะเข้', hips, 3, PARTS.hip);
        if (part < 1) add('ครอบข้าง', 4 * 0.4 * q.L, 3, PARTS.side);
        seal = ridge + hips;
      } else if (q.id === 'gable') {
        add('ครอบจั่ว', q.W, 1, PARTS.ridge);
        add('ครอบข้าง', 4 * q.L, 3, PARTS.side);
        seal = q.W;
      } else {
        if (q.id !== 'other') { seal = q.W; add('ครอบชนผนัง', seal, 1, PARTS.flash); }
        add('ครอบข้าง', 2 * q.L * q.faces, 3, PARTS.side);
      }
      add('แผ่นกันซึม บิทูเมน', seal, 3, PARTS.seal);
    }
    return { ...q, len, rows, sheets, how, area, items, total: items.reduce((s, i) => s + i.b, 0),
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
    const stock = els.thick.value === PRICED_THICKNESS;
    current = null;
    $('estPrice').textContent = '—';
    $('estOrder').hidden = $('estItems').hidden = $('estLead').hidden = $('estActions').hidden = true;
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
    const priced = r.priced = stock && !r.project;
    drawDiagram(q, r.rows);

    $('outSheets').textContent = r.sheets.toLocaleString('en-US') + ' แผ่น';
    $('outHow').textContent = `คิดจาก ${r.how} (หน้ากว้างใช้งาน ${m2(r.m.wEff)} ม.)`;
    const notes = [`พื้นที่ ${sqm(r.area)} ตร.ม. · ระยะแป ${r.m.spanWhite && r.c.name.startsWith('ขาว') ? r.m.spanWhite : r.m.span}`,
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
      $('estOrder').textContent = `งานตั้งแต่ ${baht(PROJECT_MIN)} ตร.ม. ขึ้นไปมีราคาโครงการ กดคัดลอกสรุป แล้วส่งให้ทีมงานทาง LINE`;
    }

    const showPrice = priced && unlocked;
    $('estPrice').textContent = showPrice ? baht(r.total) + ' บาท' : priced ? 'กรอกเพื่อดูราคา' : r.project ? 'สอบถามราคาโครงการ' : 'สอบถามราคา';
    $('estPrice').classList.toggle('is-text', !showPrice);
    $('estLead').hidden = !priced || unlocked;
    $('estActions').hidden = priced && !unlocked;
    $('quoteBtn').hidden = $('estItems').hidden = !showPrice;
    $('estItemsList').innerHTML = showPrice ? r.items.map(i => `<li><span>${i.n}<small>${i.d}</small></span><b>${baht(i.b)}</b></li>`).join('') : '';
    $('estTerms').textContent = priced
      ? 'ราคารวม VAT 7% ยังไม่รวมค่าแรงติดตั้ง และค่าขนส่ง'
      : r.project ? 'จำนวนแผ่นเป็นค่าประเมินเบื้องต้น ทีมงานจะเสนอราคาโครงการให้ทาง LINE'
      : `ราคาแผ่นหนา ${els.thick.value} มม. ให้ทีมงานเสนอราคาทาง LINE`;
  }

  /* ---------- ข้อมูลผู้ขอราคา: อยู่ในหน้านี้เท่านั้น ไม่เก็บและไม่ส่งออก ---------- */
  const lead = [
    { el: $('leadName'), ok: v => v.length >= 2 },
    { el: $('leadPhone'), ok: v => (v.match(/\d/g) || []).length >= 9 },
    { el: $('leadAddr'), ok: v => v.length >= 5 }
  ];
  const val = el => el.value.trim().replace(/\s+/g, ' ');
  const customerLines = () => unlocked ? [`ลูกค้า: ${val(lead[0].el)} · ${val(lead[1].el)}`, 'ที่อยู่: ' + val(lead[2].el)] : [];
  $('estLead').addEventListener('submit', event => {
    event.preventDefault();
    const bad = lead.filter(f => !f.ok(val(f.el)));
    lead.forEach(f => f.el.setAttribute('aria-invalid', String(bad.includes(f))));
    $('leadError').hidden = !bad.length;
    if (bad.length) { bad[0].el.focus(); return; }
    unlocked = true;
    render();
    $('quoteBtn').focus({ preventScroll: true });
  });
  lead.forEach(f => f.el.addEventListener('input', () => f.el.removeAttribute('aria-invalid')));
  $('editLead').addEventListener('click', () => { unlocked = false; render(); lead[0].el.focus(); });

  /* ---------- คัดลอกสรุป ---------- */
  const sizeText = r => `กว้าง ${m2(r.W)} × ยาว ${m2(r.L)} ม.` + (r.hip ? ` · ด้านสกัด ${m2(r.D)} ม.` : r.faces > 1 ? ` · ${r.faces} ผืน` : '');
  let copyTimer;
  $('copySpecBtn').addEventListener('click', async () => {
    const r = current;
    if (!r) return;
    const pill = document.querySelector('.job-pill[aria-pressed="true"] strong');
    const withPrice = r.priced && unlocked;
    const text = [`สอบถามราคา${r.project ? 'โครงการ ' : ''}หลังคา APVC ตราเบสเซอร์`, ...customerLines(),
      `หน้างาน: ${pill ? pill.textContent : '-'} · ${r.shape.name}`,
      `ขนาด: ${sizeText(r)} (${sqm(r.area)} ตร.ม.)`,
      `รุ่น: ${r.m.name} หนา ${r.thick} มม. · สี${r.c.name} · ยาว ${m2(r.len)} ม. · ${r.sheets} แผ่น`,
      ...(r.stock ? [] : [`หมายเหตุ: หนา ${r.thick} มม. สั่งผลิตเท่านั้น ตั้งแต่ ${baht(MADE_TO_ORDER_MIN)} ตร.ม. ขึ้นไป`]),
      'อุปกรณ์ครอบ: ' + (r.covers ? 'รวม' : 'ไม่รวม'),
      ...(withPrice ? [...r.items.map(i => `- ${i.n} (${i.d}) ${baht(i.b)} บาท`), `รวมโดยประมาณ ${baht(r.total)} บาท (รวม VAT 7%)`] : [])
    ].join('\n');
    const btn = $('copySpecBtn');
    try {
      await navigator.clipboard.writeText(text);
      clearTimeout(copyTimer);
      btn.textContent = 'คัดลอกแล้ว';
      copyTimer = setTimeout(() => { btn.textContent = 'คัดลอกสรุป'; }, 2200);
    } catch {
      window.prompt('คัดลอกข้อความนี้เพื่อส่งทาง LINE @apvcroof', text);
    }
  });

  /* ---------- ใบเสนอราคาเป็นรูป ---------- */
  const loadImage = src => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  async function quoteImage(r, customer, useLogo) {
    const W = 640, P = 30, S = 2, NAVY = '#0E3A78';
    const font = (size, weight) => `${weight} ${size}px Prompt, sans-serif`;
    await Promise.all([400, 600, 700].map(w => document.fonts.load(font(16, w), 'กAa1'))).catch(() => {});
    const g = document.createElement('canvas').getContext('2d');
    // ภาษาไทยมักไม่มีเว้นวรรค จึงตัดตามขอบเขตคำเมื่อเบราว์เซอร์รองรับ
    const words = t => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(t)].map(s => s.segment) : [...t];
    const wrap = t => {
      g.font = font(13, 600);
      const out = [''];
      words(t).flatMap(w => g.measureText(w).width > W - P * 2 ? [...w] : [w]).forEach(w => {
        if (g.measureText(out[out.length - 1] + w).width > W - P * 2) out.push(w.trimStart());
        else out[out.length - 1] += w;
      });
      return out;
    };
    const who = customer.flatMap(wrap);
    const addr = wrap(COMPANY.addr);
    const H = 100 + who.length * 20 + 18 + 108 + r.items.length * 48 + 66 + 72 + 40 + addr.length * 19 + 24;
    g.canvas.width = W * S;
    g.canvas.height = H * S;
    g.scale(S, S);
    const text = (t, x, y, size, weight = 400, fill = '#3B434C', align = 'left') => {
      g.font = font(size, weight);
      g.fillStyle = fill;
      g.textAlign = align;
      g.fillText(t, x, y);
    };
    const box = (x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
    const rule = y => box(P, y, W - P * 2, 1, '#D9E8F7');
    box(0, 0, W, H, '#FFFFFF');
    box(0, 0, W, 6, '#1F7ED6');
    const logo = useLogo ? await loadImage(COMPANY.logo) : null;
    if (logo) g.drawImage(logo, P, 26, 54, 54 * logo.naturalHeight / logo.naturalWidth);
    const hx = logo ? P + 68 : P;
    text('ใบเสนอราคาเบื้องต้น', hx, 50, 24, 700, NAVY);
    text('หลังคา APVC ตราเบสเซอร์', hx, 74, 14);
    text(new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }), W - P, 50, 13, 400, '#3B434C', 'right');
    let y = 100;
    rule(y);
    who.forEach((t, i) => text(t, P, y + 24 + i * 20, 13, i ? 400 : 600));
    y += who.length * 20 + 18;
    rule(y);
    const house = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 22 130 70" width="300" height="162">${houseSVG(r.id)}</svg>`));
    if (house) g.drawImage(house, W - P - 150, y + 13, 150, 81);
    text(r.shape.name, P, y + 32, 16, 600, NAVY);
    text(sizeText(r), P, y + 55, 13);
    text(`พื้นที่ ${sqm(r.area)} ตร.ม. · ${r.sheets} แผ่น`, P, y + 75, 13);
    text(`${r.m.name} หนา ${r.thick} มม. สี${r.c.name}`, P, y + 95, 13);
    y += 108;
    rule(y);
    r.items.forEach(i => {
      text(i.n, P, y + 21, 14, 600);
      text(i.d, P, y + 39, 12);
      text(baht(i.b), W - P, y + 28, 14, 600, '#3B434C', 'right');
      y += 48;
      rule(y);
    });
    text('รวมทั้งสิ้น (รวม VAT 7%)', P, y + 41, 15, 700, NAVY);
    text(baht(r.total) + ' บาท', W - P, y + 44, 26, 700, '#1F7ED6', 'right');
    y += 66;
    box(P, y, W - P * 2, 60, '#EDEFF3');
    text('ราคารวม VAT 7% ยังไม่รวมค่าแรงติดตั้ง และค่าขนส่ง', P + 12, y + 25, 12.5, 600);
    text(r.c.min ? `สี${r.c.name}สั่งผลิตตั้งแต่ ${baht(r.c.min)} ตร.ม. ขึ้นไป` : 'กรุณาให้เจ้าหน้าที่วัดหน้างานและยืนยันราคาก่อนสั่งซื้อ', P + 12, y + 45, 12.5);
    y += 72;
    text(COMPANY.name, P, y + 18, 14, 700, NAVY);
    addr.forEach((t, i) => text(t, P, y + 38 + i * 19, 13));
    text(COMPANY.contact, P, y + 40 + addr.length * 19, 13, 600, '#1F7ED6');
    return g.canvas.toDataURL('image/png');
  }
  const dialog = $('quoteDialog');
  $('quoteBtn').addEventListener('click', async () => {
    const btn = $('quoteBtn');
    const r = current;
    if (!r) return;
    btn.disabled = true;
    try {
      const customer = customerLines();
      // เปิดจากไฟล์ตรงๆ (file://) เบราว์เซอร์ไม่ยอมให้ส่งออกรูปที่มีโลโก้ จึงลองใหม่แบบไม่มีโลโก้
      const url = await quoteImage(r, customer, true).catch(() => quoteImage(r, customer, false));
      $('quoteImg').src = $('quoteDownload').href = url;
      dialog.showModal();
    } catch {
      window.alert('สร้างรูปไม่สำเร็จ กรุณาใช้ปุ่มคัดลอกสรุปแทน');
    } finally {
      btn.disabled = false;
    }
  });
  $('quoteClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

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
