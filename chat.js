/* กล่องแชทตอบอัตโนมัติ ไม่ใช้ AI: คำตอบมาจาก chat-data.js ถ้าไม่มีคำตอบจะแนะนำ LINE / โทร */
(function () {
  'use strict';
  var KEY = 'besser-chat', LINE = 'https://lin.ee/vpOLbAx', DATA = 'chat-data.js?v=1';
  var HELLO = 'สวัสดีครับ เลือกหัวข้อด้านล่าง หรือพิมพ์คำถามเรื่องหลังคาได้เลยครับ';
  var NONE = 'ยังไม่มีคำตอบเรื่องนี้ในระบบครับ กด LINE หรือโทรถามทีมงานด้านล่างได้เลย';
  var MENU = [
    ['ราคาและสั่งซื้อ', ['price', 'q19', 'roof-heat-insulation-4', 'ship', 'factory-roof-4', 'roof-installation-5']],
    ['รุ่น สี สเปก', ['q07', 'q10', 'q08', 'q02', 'q03', 'calc']],
    ['บ้าน โรงจอดรถ', ['carport-roof-1', 'carport-roof-2', 'q04', 'roof-heat-insulation-3', 'carport-roof-4']],
    ['โรงงาน สารเคมี', ['q16', 'q17', 'factory-roof-1', 'factory-roof-3', 'factory-roof-5']],
    ['ติดตั้ง รับประกัน', ['roof-installation-1', 'roof-installation-3', 'index-2', 'q23', 'q24']],
    ['ฝ้า ผนัง บานเกล็ด กันซึม', ['factory-ceiling-1', 'eps-ceiling-1', 'wall-fence-3', 'louver-1', 'waterproofing-1', 'vent']]
  ];
  var SAME = [[/มั้ย|มัย|ไม๊|ไหม|หรือเปล่า|รึเปล่า|หรือไม่|ครับ|คับ|ค่ะ|คะ|นะ|หน่อย|สอบถาม|อยากทราบว่า|อยากรู้ว่า|อยากทราบ|อยากรู้/g, ' '],
    [/เท่าไหร่|เท่าไหร่|เท่าไร่/g, 'เท่าไร'], [/ยังไง|ยังงัย/g, 'อย่างไร'], [/โรงรถ|ที่จอดรถ|(^|[^ง])จอดรถ/g, '$1โรงจอดรถ'], [/การันตี|วอรันตี/g, 'รับประกัน'],
    [/โซล่าร์|โซล่า|โซลา(?!ร์)/g, 'โซลาร์'], [/เซล(?!ล์)/g, 'เซลล์'], [/เมทัลชีต|เมทัลชีส|เมทันชีท|metal ?sheet/g, 'เมทัลชีท'], [/ยูพีวีซี/g, 'upvc'], [/เอพีวีซี/g, 'apvc'],
    [/โปร่งใส|หลังคาใส(?!ขุ่น)|แผ่นใส(?!ขุ่น)/g, 'ใสขุ่นโปร่งแสง'], [/ซ่อมหลังคา/g, 'หลังคารั่ว'], [/สโลป|ความชัน|ลาดเอียง/g, 'ความเอียง']];
  var PRICE = /ราคา|บาท|ส่วนลด|โปรโมชั่น|(แผ่น|เมตร|ตรม|ตร\.ม\.?)ละ|(แผ่น|เมตร)เท่าไร|^\s*เท่าไร\s*$/;
  var SHIP = /ค่าส่ง|จัดส่ง|ขนส่ง|^ส่ง(?!รูป|แบบ|ขนาด)/, OTHER = /ผ่อน|มัดจำ|บัตรเครดิต|สมัครงาน|รับสมัคร/;
  /* ถามราคา: แปลงข้อความเป็นรหัสสินค้า แล้วขอราคาจากหลังบ้าน ไม่มีตัวเลขราคาในไฟล์นี้ */
  var ASKTEAM = /ส่วนลด|ลดราคา|ลดได้|โปรโมชั่น|โปรเจค|โครงการ|ราคาส่ง|ตัวแทน|ค่าติดตั้ง|ค่าแรง|ราคาติดตั้ง|พร้อมติดตั้ง|รวมติดตั้ง|2\.5 ?(มม|มิล)|3(\.0)? ?(มม|มิล)|ส้ม/;
  var GOODS = [[/ครอบจั่ว|ครอบข้าง|แฟลชชิ่ง|ตะเข้|ครอบหลังคา|ครอบชน/, 'cover'], [/เกล็ด|louver/, 'louver'], [/แผ่นกันซึม|บีทูเมน|กันนก/, 'seal'], [/สกรู|น็อต|น๊อต/, 'screw'],
    [/ฝ้า.*(โฟม|eps)/, 'epsceil'], [/โฟม|eps/, 'eps'], [/ไวนิล/, 'vinyl'], [/bm ?760|760|ลอนเมทัล/, 'bm760'], [/bml|ลอนต่ำ/, 'bml'], [/bmh|ลอนสูง/, 'bmh']];
  var UNPRICED = /ฝ้า|ผนัง|รั้ว|ลูกหมุน|น้ำยา|กันซึม|ดาดฟ้า|tpo|กาว|อุปกรณ์/;
  var COLORS = [[/ขาว/, 'white'], [/เทา|อลูซิงค์/, 'gray'], [/เขียว/, 'green'], [/น้ำเงิน|สีฟ้า/, 'blue'], [/ใส|โปร่งแสง/, 'clear']];
  var PRICES = [['ราคาลอนสูง BMH', 'บ้าน โรงงาน'], ['ราคาลอนต่ำ BML', 'กันสาด โรงจอดรถ'], ['ราคา BM760', 'แทนเมทัลชีท'], ['ราคาไวนิล'], ['ราคาบานเกล็ด'], ['ราคาฝ้าโฟม EPS'], ['ราคาโฟม EPS'], ['ราคาครอบหลังคา'], ['ราคาสกรู']];
  var lastGoods = '';
  var items = null, byId = {}, idf = {}, loading = null, saved = [];
  try { saved = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) { saved = []; }
  if (!Array.isArray(saved) || saved.some(function (m) { return !m || typeof m.c !== 'string'; })) saved = [];

  function norm(s) {
    s = s.toLowerCase();
    SAME.forEach(function (r) { s = s.replace(r[0], r[1]); });
    return s.replace(/[^a-z0-9\u0E00-\u0E7F.]+/g, ' ').trim();
  }
  function grams(s) {
    var out = {};
    norm(s).split(' ').forEach(function (w) {
      if (w.length < 3) { if (w) out[w] = 1; return; }
      for (var i = 0; i + 3 <= w.length; i++) out[w.substr(i, 3)] = 1;
    });
    return out;
  }
  function load() {
    if (loading) return loading;
    loading = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = DATA;
      s.onload = function () {
        items = window.CHAT_DATA;
        items.forEach(function (it) {
          byId[it.id] = it;
          it.main = grams(it.q + ' ' + (it.k || ''));
          it.body = grams(it.a);
          Object.keys(Object.assign({}, it.main, it.body)).forEach(function (g) { idf[g] = (idf[g] || 0) + 1; });
        });
        Object.keys(idf).forEach(function (g) { idf[g] = Math.log(1 + items.length / idf[g]); });
        ok();
      };
      s.onerror = function () { loading = null; no(); };
      document.head.appendChild(s);
    });
    return loading;
  }
  /* คืนรายการที่ใกล้เคียง เรียงคะแนน 0-1 */
  function search(text) {
    var said = norm(text), g = Object.keys(grams(text)), max = Math.log(1 + items.length), total = 0;
    g.forEach(function (x) { total += idf[x] || max; });
    return items.map(function (it) {
      var hit = 0;
      g.forEach(function (x) { if (it.main[x]) hit += idf[x]; else if (it.body[x]) hit += idf[x] * 0.35; });
      var s = total ? hit / total + (hit ? 0.04 * hit / (hit + Object.keys(it.main).length) : 0) : 0;
      if (it.p && !new RegExp(it.p).test(said)) s *= 0.55;
      return { it: it, s: s };
    }).sort(function (a, b) { return b.s - a.s; });
  }
  function pick(list, s) { for (var i = 0; i < list.length; i++) if (list[i][0].test(s)) return list[i][1]; return ''; }
  /* คืน { key } ถ้ารู้ว่าถามราคาอะไร, key 'range' พร้อม { ask } ถ้าถามกว้างๆ, { team } ถ้าต้องถามทีมงาน */
  function price(text) {
    var s = norm(text), goods = pick(GOODS, s), roof, len, color = pick(COLORS, s);
    var follow = !goods && !!lastGoods && s.length < 26 && (color || /\d\.\d/.test(s)) && !/อะไร|อย่างไร|ทำไม/.test(s);
    if (!PRICE.test(s) && !follow) return null;
    if (ASKTEAM.test(s)) return { team: true };
    if (follow) goods = lastGoods;
    if (!goods) return UNPRICED.test(s) ? { team: true } : { goods: '', key: 'range', ask: /จอดรถ|กันสาด/.test(s) ? [1, 3] : [0, 1, 2, 3, 4, 5, 6, 7, 8] };
    roof = /^bm/.test(goods);
    len = roof && /(\d)\.(\d{1,2})(?!\d)/.exec(s.replace(/2\.0+ ?(มม|มิล)/g, ''));
    return { goods: roof ? goods : '', key: goods + (roof && color ? '-' + color : '') + (len ? '-' + len[1] + '.' + (len[2] + '0').slice(0, 2) : '') };
  }
  /* เลือกคำตอบ: ตรงชัดเจนตอบเลย, ใกล้เคียงให้ลูกค้าเลือก, ไม่มีให้ถามทีมงาน */
  function answer(text) {
    if (/^(สวัสดี|หวัดดี|ดีครับ|ดีค่ะ|hello|hi)/i.test(text.trim()) && text.trim().length < 14) return { hello: true };
    if (/^ขอใบเสนอราคา|ใบเสนอราคา.*ได้/.test(norm(text)) || /ประเมินราคา/.test(text)) return { it: byId['roof-installation-2'] };
    var p = price(text);
    if (p) return p.team ? { it: byId.price, near: ['roof-installation-2', 'calc'] } : p;
    if (OTHER.test(norm(text))) return {};
    if (SHIP.test(norm(text)) && !/โฟม|eps/.test(norm(text))) return { it: byId.ship };
    var r = search(text), top = r[0], near = r.slice(0, 4).filter(function (x) { return x.s >= 0.3 && x.s > top.s * 0.6; });
    if (top.s >= 0.62 && top.s - r[1].s >= 0.06) return { it: top.it, near: near.slice(1, 3).map(function (x) { return x.it.id; }) };
    if (near.length) return { near: near.map(function (x) { return x.it.id; }) };
    return {};
  }

  function icon(d) {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  var root = document.createElement('div');
  root.className = 'bchat';
  root.innerHTML =
    '<button type="button" class="bchat-open" aria-haspopup="dialog" aria-expanded="false">' + icon('M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z') + 'แชทถาม</button>' +
    '<section class="bchat-panel" role="dialog" aria-label="แชทถามเรื่องหลังคา" hidden>' +
      '<div class="bchat-head"><div><strong>ถามเรื่องหลังคา BESSER</strong><span>คำตอบอัตโนมัติ ตลอด 24 ชม.</span></div>' +
      '<button type="button" class="bchat-close" aria-label="ปิดแชท">' + icon('M18 6L6 18M6 6l12 12') + '</button></div>' +
      '<div class="bchat-log" role="log" aria-live="polite" tabindex="0" aria-label="ข้อความแชท"></div>' +
      '<div class="bchat-human"><a class="is-line" href="' + LINE + '" target="_blank" rel="noopener noreferrer">คุยกับทีมงานทาง LINE</a><a class="is-tel" href="tel:0814921600">โทร 081-492-1600</a></div>' +
      '<form class="bchat-form"><textarea rows="1" maxlength="200" aria-label="พิมพ์คำถาม" placeholder="เช่น รับประกันกี่ปี"></textarea><button type="submit" aria-label="ส่งคำถาม">' + icon('M12 19V5M5 12l7-7 7 7') + '</button></form>' +
    '</section>';

  var openBtn = root.querySelector('.bchat-open'), panel = root.querySelector('.bchat-panel');
  var log = root.querySelector('.bchat-log'), form = root.querySelector('form');
  var input = form.querySelector('textarea');

  function add(role, text, link) {
    var p = document.createElement('p');
    p.className = 'bchat-msg ' + (role === 'user' ? 'is-me' : 'is-ai');
    p.textContent = text;
    if (link) {
      var a = document.createElement('a');
      a.href = link;
      a.textContent = 'ดูรายละเอียดในหน้านี้';
      p.appendChild(a);
    }
    log.appendChild(p);
    return p;
  }
  function say(role, text, link) {
    saved = saved.concat({ r: role, c: text, u: link || '' }).slice(-30);
    try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* เก็บไม่ได้ก็ใช้ต่อได้ */ }
    return add(role, text, link);
  }
  function chips(list) {
    var old = log.querySelector('.bchat-asks');
    if (old) old.remove();
    var box = document.createElement('div');
    box.className = 'bchat-asks';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = c[0];
      if (c[2]) b.className = 'is-all';
      b.addEventListener('click', c[1]);
      box.appendChild(b);
    });
    log.appendChild(box);
  }
  function show(el) { log.scrollTop = el.offsetTop - log.offsetTop - 12; }
  function priceChips(list) { return list.map(function (i) { var c = PRICES[i]; return [c[0] + (c[1] ? ' (' + c[1] + ')' : ''), function () { ask(c[0]); }]; }); }
  function askPrice(text, p) {
    var mine = say('user', text), wait = add('bot', 'กำลังเช็กราคา…'), stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 10000);
    chips([]);
    show(mine);
    fetch('chat-price.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal, body: JSON.stringify({ k: p.key }) })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (d) { lastGoods = p.goods; return [d.a, d.hide ? [] : p.ask ? priceChips(p.ask) : (d.near || []).map(function (q) { return [q, function () { ask(q); }]; }), d.hide]; })
      .catch(function (e) { return [e === 404 ? 'ยังไม่มีราคาของสีหรือความยาวนี้ในระบบครับ สอบถามทีมงานทาง LINE @apvcroof หรือโทร 081-492-1600' : byId.price.a, []]; })
      .then(function (r) {
        clearTimeout(timer);
        wait.remove();
        say('bot', r[0]);
        chips(r[1].concat(p.ask || r[2] ? [allChip] : [['ราคาสินค้าอื่น', function () { ask('ราคา'); }], allChip]));
        show(mine);
      });
  }
  function qChip(id) {
    if (id === 'price') return ['ราคาเท่าไร', function () { ask('ราคา'); }];
    return [byId[id].q, function () { reply(byId[id].q, { it: byId[id], near: [] }); }];
  }
  var allChip = ['ดูหัวข้อทั้งหมด', function () { menu(); log.scrollTop = log.scrollHeight; }, true];
  function menu() {
    chips(MENU.map(function (m) {
      return [m[0], function () {
        var mine = say('user', m[0]);
        say('bot', 'เลือกคำถามได้เลยครับ');
        chips(m[1].map(qChip).concat([allChip]));
        show(mine);
      }];
    }));
  }
  function reply(text, res) {
    if (res.key) { askPrice(text, res); return; }
    lastGoods = '';
    var mine = say('user', text), near = (res.near || []).map(qChip);
    if (res.hello) { say('bot', HELLO); menu(); show(mine); return; }
    if (res.it) {
      var here = location.pathname.split('/').pop() || 'index.html';
      say('bot', res.it.a, res.it.u && res.it.u !== here ? res.it.u : '');
    } else say('bot', near.length ? 'หมายถึงเรื่องไหนครับ ถ้าไม่ตรง กดถามทีมงานทาง LINE ได้เลย' : NONE);
    chips(near.concat([allChip]));
    show(mine);
  }
  function ask(text) {
    text = text.trim();
    if (!text) return;
    load().then(function () { reply(text, answer(text)); }, function () { show(say('user', text)); say('bot', NONE); });
  }
  function toggle(open) {
    if (open && !log.childNodes.length) {
      add('bot', HELLO);
      saved.forEach(function (m) { add(m.r, m.c, m.u); });
      load().then(function () { if (!log.querySelector('.bchat-asks')) { menu(); log.scrollTop = saved.length ? log.scrollHeight : 0; } }, function () {});
    }
    panel.hidden = !open;
    openBtn.hidden = open;
    openBtn.setAttribute('aria-expanded', String(open));
    if (open) { log.scrollTop = saved.length ? log.scrollHeight : 0; if (window.matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true }); else panel.querySelector('.bchat-close').focus({ preventScroll: true }); }
    else openBtn.focus({ preventScroll: true });
  }

  openBtn.addEventListener('click', function () { toggle(true); });
  root.querySelector('.bchat-close').addEventListener('click', function () { toggle(false); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = input.value;
    input.value = '';
    input.style.height = '';
    ask(t);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  input.addEventListener('input', function () {
    input.style.height = '';
    input.style.height = Math.min(input.scrollHeight + 2, 110) + 'px';
  });

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'chat.css?v=1';
  css.onload = function () { document.body.appendChild(root); };
  document.head.appendChild(css);
})();
