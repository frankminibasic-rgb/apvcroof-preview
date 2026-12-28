/* Project gallery: category filter and photo pop-up (factory-roof.html, carport-roof.html) */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.pj')), bar = document.querySelector('.pj-filter'), dlg = document.querySelector('.pj-view');
  if (!cards.length) return;

  /* a few cards first (two full rows of small cards on wide screens), the rest after pressing the button */
  var FIRST = document.querySelector('.pj-list.is-small') && window.matchMedia('(min-width: 761px)').matches ? 8 : 6, current = cards, more = document.createElement('button');
  more.type = 'button'; more.className = 'pj-more';
  var list = document.querySelector('.pj-list');
  list.parentNode.insertBefore(more, list.nextSibling);
  /* before/after cards take two places: fill 12 places (three full rows on wide screens) */
  if (list.classList.contains('is-pairs')) FIRST = 0;
  if (list.classList.contains('is-big')) FIRST = Number(window.matchMedia('(min-width: 761px)').matches ? list.dataset.first : list.dataset.firstSmall) || cards.length; /* data-first / data-first-small limit the first view */
  var fit = function (shown) {
    for (var n = 0, used = 0; n < shown.length; n++) {
      used += shown[n].classList.contains('is-pair') ? 2 : 1;
      if (used > 12) break;
    }
    return n;
  }, pairs = !FIRST;
  var lay = function (shown, all) {
    current = shown;
    if (pairs) FIRST = fit(shown);
    cards.forEach(function (c) { var i = shown.indexOf(c); c.hidden = i < 0 || (!all && i >= FIRST); });
    more.hidden = all || shown.length <= FIRST;
    more.textContent = 'ดูผลงานเพิ่มอีก ' + (shown.length - FIRST) + ' งาน';
  };
  more.addEventListener('click', function () {
    lay(current, true);
    current[FIRST].querySelector('a').focus({ preventScroll: true });
  });
  lay(cards);

  /* category buttons are built from each card's data-cat */
  var cats = cards.map(function (c) { return c.dataset.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
  ['ทั้งหมด'].concat(cats).forEach(function (cat, i) {
    var match = function (c) { return i === 0 || c.dataset.cat === cat; };
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = cat;
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', function () {
      lay(cards.filter(match));
      bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
    bar.appendChild(b);
  });
  bar.hidden = false;

  /* large photo viewer, one project at a time */
  if (!dlg || !dlg.showModal) return;
  var set = [], at = 0, img = dlg.querySelector('img'), cap = dlg.querySelector('p');
  var back = dlg.querySelector('.pj-back'), thumbs = dlg.querySelector('.pj-thumbs');
  var gridTop = 0; /* where the visitor was in the photo list */
  var show = function (n) {
    if (dlg.classList.contains('is-grid')) gridTop = thumbs.parentNode.scrollTop;
    dlg.classList.remove('is-grid');
    back.hidden = set.length < 2;
    at = (n + set.length) % set.length;
    img.src = set[at].getAttribute('href');
    img.alt = set[at].dataset.cap;
    cap.textContent = (set[at].dataset.zone ? set[at].dataset.zone + ' · ' : '') + (set[at].dataset.stage ? set[at].dataset.stage + ' · ' : '') + set[at].dataset.cap + (set.length > 1 ? ' (' + (at + 1) + '/' + set.length + ')' : '');
    dlg.querySelectorAll('[data-go]').forEach(function (b) { b.style.visibility = set.length > 1 ? '' : 'hidden'; });
  };
  /* all photos of one project as small pictures */
  var grid = function (links, title) {
    /* photos marked data-stage are grouped, before-photos first */
    var stages = ['ก่อนติดตั้ง', 'ระหว่างก่อสร้าง', 'ระหว่างติดตั้ง', 'หลังติดตั้ง'].filter(function (s) { return links.some(function (a) { return a.dataset.stage === s; }); });
    /* data-zone splits one project into parts (e.g. two buildings), finished photos first in each part */
    var zones = links.map(function (a) { return a.dataset.zone; }).filter(function (z, i, all) { return z && all.indexOf(z) === i; });
    if (zones.length) stages.reverse();
    var boxes = {}, key = function (a) { return (a.dataset.zone || '') + '|' + a.dataset.stage; };
    set = stages.length ? links.slice().sort(function (a, b) {
      return zones.indexOf(a.dataset.zone) - zones.indexOf(b.dataset.zone) || stages.indexOf(a.dataset.stage) - stages.indexOf(b.dataset.stage);
    }) : links;
    thumbs.textContent = '';
    thumbs.classList.toggle('has-stages', stages.length > 0 && !zones.length);
    thumbs.classList.toggle('has-zones', zones.length > 0);
    thumbs.classList.toggle('is-tall', links[0].closest('.pj').hasAttribute('data-tall')); /* upright photos shown whole */
    (zones.length ? zones : ['']).forEach(function (z) {
      var part = thumbs;
      if (z) {
        part = document.createElement('div'); part.className = 'pj-zone';
        part.appendChild(document.createElement('h4')).textContent = z;
        thumbs.appendChild(part);
      }
      stages.forEach(function (s) {
        if (z && !links.some(function (a) { return a.dataset.zone === z && a.dataset.stage === s; })) return;
        var box = document.createElement('section'), head = document.createElement(z ? 'h5' : 'h4');
        head.textContent = s;
        boxes[z + '|' + s] = document.createElement('div');
        box.appendChild(head); box.appendChild(boxes[z + '|' + s]); part.appendChild(box);
      });
    });
    set.forEach(function (a, i) {
      var b = document.createElement('button'), t = document.createElement('img');
      b.type = 'button'; t.src = a.getAttribute('href'); t.alt = a.dataset.cap;
      b.appendChild(t);
      b.addEventListener('click', function () { show(i); });
      (boxes[key(a)] || thumbs).appendChild(b);
    });
    dlg.querySelector('h3').textContent = title + ' (' + links.length + ' รูป)';
    dlg.classList.add('is-grid');
    if (!dlg.open) { dlg.showModal(); dlg.scrollTop = 0; thumbs.parentNode.scrollTop = 0; }
    else thumbs.parentNode.scrollTop = gridTop;
  };
  back.addEventListener('click', function () { grid(set, dlg.dataset.title); });
  cards.forEach(function (card) {
    var title = card.querySelector('h3').textContent;
    var links = [].slice.call(card.querySelectorAll('.pj-photos a'));
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); dlg.dataset.title = title;
        if (links.length > 1) { grid(links, title); return; }
        set = links; show(i); dlg.showModal();
      });
    });
    if (links.length > (card.classList.contains('is-pair') ? 2 : 1)) {
      var all = document.createElement('button');
      all.type = 'button'; all.className = 'pj-all';
      all.textContent = 'ดู ' + links.length + ' รูป';
      all.addEventListener('click', function () { dlg.dataset.title = title; grid(links, title); });
      card.appendChild(all);
    }
  });
  dlg.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) show(at + Number(go.dataset.go));
    else if (e.target === dlg || e.target.closest('.pj-close')) dlg.close();
  });
  dlg.addEventListener('keydown', function (e) {
    if (dlg.classList.contains('is-grid')) return;
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
})();
