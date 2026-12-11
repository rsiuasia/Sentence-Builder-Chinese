/* =====================================================================
   UI — shared building blocks: DOM helper, stickers, tiles, dialogs,
   celebrations, mascot 小栗, title, long-press, read-aloud highlighting.
   ===================================================================== */
(function () {
  var ROLE = {
    who:   { label: '誰',       icon: '🙂', q: '誰？' },
    do:    { label: '做什麼',   icon: '🏃', q: '做什麼？' },
    what:  { label: '什麼',     icon: '📦', q: '什麼？' },
    where: { label: '在哪裡',   icon: '📍', q: '在哪裡？' },
    when:  { label: '什麼時候', icon: '⏰', q: '什麼時候？' },
    how:   { label: '怎麼樣',   icon: '✨', q: '怎麼樣？' },
    next:  { label: '接下來',   icon: '🔗', q: '接下來呢？' },
    end:   { label: '。！？',   icon: '', q: '最後呢？' }
  };

  // h('div', {class:'x', onclick:fn}, child, 'text', [more])
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') { for (var sk in v) { if (sk.indexOf('--') === 0) e.style.setProperty(sk, v[sk]); else e.style[sk] = v[sk]; } }
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(e, x); });
    else e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }

  var STICKER_BG = ['#F7B89B', '#F6DD8B', '#9CCBE6', '#A8C69F', '#C9B8E8', '#F2B5C4', '#A7DCCF'];
  function bgFor(s) { var n = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return STICKER_BG[n % STICKER_BG.length]; }

  // Picture of a word (or any {emoji, art}) as a round "sticker".
  function sticker(w, size) {
    var s = h('span', { class: 'sticker' });
    s.style.setProperty('--s', (size || 90) + 'px');
    s.style.setProperty('--st-bg', bgFor(w.zh || w.emoji));
    if (w.art) {
      s.appendChild(h('img', { src: w.art, alt: '' }));
    } else if (w.emoji) {
      s.textContent = w.emoji;
    } else {
      // no clear emoji: a simple card with the role icon + topic emoji (never a misleading picture)
      s.classList.add('plain-card');
      var t = window.WordBank && WordBank.topic(w.topic);
      add(s, h('span', null, (ROLE[w.role] || {}).icon || '✨'));
      add(s, h('small', null, t ? t.emoji : ''));
    }
    return s;
  }
  // plain picture text (emoji or img) for inline use
  function pic(w) { return w.art ? '<img src="' + w.art + '" alt="" style="height:1em">' : (w.emoji || (ROLE[w.role] || {}).icon || '✨'); }

  // A word tile. opts: {small, noIcon, text}
  function tile(w, opts) {
    opts = opts || {};
    var t = h('div', { class: 'tile role-' + w.role + (opts.small ? ' small' : ''), 'data-id': w.id });
    if (!opts.noIcon && ROLE[w.role] && ROLE[w.role].icon && !w.emoji) t.appendChild(h('span', { class: 'ic' }, ROLE[w.role].icon));
    if (w.emoji && ['who', 'what', 'where'].indexOf(w.role) >= 0) t.appendChild(h('span', { class: 'em' }, w.art ? h('img', { src: w.art, style: 'height:1em' }) : w.emoji));
    t.appendChild(h('span', { class: 'tx' }, opts.text || w.zh));
    t.word = w;
    return t;
  }

  function anim(el, cls) {
    if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 900);
  }

  // Big ✅ / ❌ question (never alert/confirm)
  function ask(question, onYes, onNo) {
    var ov = h('div', { class: 'overlay' });
    var d = h('div', { class: 'dialog' }, h('h2', null, question));
    var row = h('div', { class: 'row' });
    row.appendChild(h('button', { class: 'btn sage', onclick: function () { ov.remove(); onYes && onYes(); } }, '✅'));
    row.appendChild(h('button', { class: 'btn rose', onclick: function () { ov.remove(); onNo && onNo(); } }, '❌'));
    d.appendChild(row); ov.appendChild(d); document.body.appendChild(ov);
    Speech.sayNow(question);
    return ov;
  }

  var hintTimer = 0;
  function hint(text, speak) {
    document.querySelectorAll('.hint-bubble').forEach(function (e) { e.remove(); });
    var b = h('div', { class: 'hint-bubble' }, text);
    document.body.appendChild(b);
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { b.remove(); }, 2800);
    if (speak !== false) Speech.sayNow(text);
  }

  // ---------- celebrations ----------
  var PETALS = ['🌸', '🍃', '✨', '⭐', '🌼', '🍂', '💮', '🌷'];
  var BUBBLE_C = ['rgba(156,203,230,.4)', 'rgba(242,181,196,.4)', 'rgba(201,184,232,.4)', 'rgba(167,220,207,.4)', 'rgba(246,221,139,.4)'];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function celebrate(big) {
    var layer = h('div', { class: 'celebrate-layer' });
    var n = reduce ? 8 : (big ? 34 : 16);
    for (var i = 0; i < n; i++) {
      var p = h('span', { class: 'petal' }, PETALS[i % PETALS.length]);
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.animationDuration = (3 + Math.random() * 3) + 's';
      p.style.animationDelay = (Math.random() * 1.2) + 's';
      p.style.fontSize = (22 + Math.random() * 26) + 'px';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      layer.appendChild(p);
    }
    for (var j = 0; j < (big ? 14 : 6); j++) {
      var b = h('span', { class: 'bubble' });
      var sz = 30 + Math.random() * 60;
      b.style.width = b.style.height = sz + 'px';
      b.style.left = (Math.random() * 95) + 'vw';
      b.style.animationDuration = (4 + Math.random() * 3) + 's';
      b.style.animationDelay = (Math.random() * 1.5) + 's';
      b.style.setProperty('--bc', BUBBLE_C[j % BUBBLE_C.length]);
      b.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      layer.appendChild(b);
    }
    document.body.appendChild(layer);
    if (big) {
      var m = h('div', { class: 'mascot-cheer', html: mascot('cheer') });
      document.body.appendChild(m);
      setTimeout(function () { m.remove(); }, 2600);
      Sound.fanfare();
    } else Sound.happy();
    setTimeout(function () { layer.remove(); }, 8000);
  }
  function flyStars(fromEl, n, ch) {
    var r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    var layer = h('div', { class: 'celebrate-layer' });
    for (var i = 0; i < (n || 5); i++) {
      var s = h('span', { class: 'flystar' }, ch || '⭐');
      s.style.left = (r.left + r.width / 2 - 20) + 'px';
      s.style.top = (r.top + r.height / 2 - 20) + 'px';
      var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 120;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d - 60 + 'px');
      s.style.animationDelay = (i * 0.05) + 's';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 1600);
  }
  function peek(text) {
    var m = h('div', { class: 'mascot-peek', html: mascot('peek') });
    document.body.appendChild(m);
    setTimeout(function () { m.remove(); }, 3100);
    if (text) hint(text);
  }

  // ---------- mascot 小栗: a small round hedgehog with a red scarf ----------
  function spikes() {
    var pts = [], cx = 100, cy = 108;
    for (var i = 0; i <= 26; i++) {
      var a = Math.PI * (0.92 + 1.16 * i / 26);
      var r = i % 2 ? 66 : 86;
      pts.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
    }
    return pts.join(' ');
  }
  var SPIKES = spikes();
  function mascot(pose) {
    var ink = '#5B4636';
    var armL = pose === 'cheer' ? 'rotate(-140 60 150)' : 'rotate(20 60 150)';
    var armR = pose === 'cheer' ? 'rotate(140 140 150)' : (pose === 'wave' ? 'rotate(-130 140 150)' : 'rotate(-20 140 150)');
    var waveCls = pose === 'wave' ? ' class="m-wave"' : '';
    return '<svg viewBox="0 0 200 210" xmlns="http://www.w3.org/2000/svg" aria-label="小栗">' +
      '<style>.m-wave{transform-origin:140px 150px;animation:mwave 1.4s ease-in-out infinite}@keyframes mwave{0%,100%{transform:rotate(-160deg)}50%{transform:rotate(-120deg)}}@media (prefers-reduced-motion:reduce){.m-wave{animation:none}}</style>' +
      '<ellipse cx="100" cy="200" rx="62" ry="8" fill="#5B4636" opacity=".12"/>' +
      '<polygon points="' + SPIKES + '" fill="#9A6B45" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="118" r="66" fill="#B07D52" stroke="' + ink + '" stroke-width="3"/>' +
      '<path d="M70 92 q-8 -6 -6 -16" stroke="#8A5E3A" stroke-width="3" fill="none" opacity=".6"/>' +
      '<path d="M128 84 q6 -6 4 -15" stroke="#8A5E3A" stroke-width="3" fill="none" opacity=".6"/>' +
      '<ellipse cx="68" cy="196" rx="20" ry="11" fill="#8A5E3A" stroke="' + ink + '" stroke-width="3"/>' +
      '<ellipse cx="132" cy="196" rx="20" ry="11" fill="#8A5E3A" stroke="' + ink + '" stroke-width="3"/>' +
      '<g transform="' + armL + '"><ellipse cx="60" cy="170" rx="11" ry="20" fill="#F3DDBD" stroke="' + ink + '" stroke-width="3"/></g>' +
      '<g' + waveCls + ' transform="' + armR + '"><ellipse cx="140" cy="170" rx="11" ry="20" fill="#F3DDBD" stroke="' + ink + '" stroke-width="3"/></g>' +
      '<ellipse cx="100" cy="132" rx="50" ry="46" fill="#F6E3C6" stroke="' + ink + '" stroke-width="3"/>' +
      '<circle cx="68" cy="94" r="11" fill="#F6E3C6" stroke="' + ink + '" stroke-width="3"/>' +
      '<circle cx="132" cy="94" r="11" fill="#F6E3C6" stroke="' + ink + '" stroke-width="3"/>' +
      '<circle cx="68" cy="95" r="5" fill="#F2A9C0"/><circle cx="132" cy="95" r="5" fill="#F2A9C0"/>' +
      '<ellipse cx="82" cy="122" rx="6.5" ry="8.5" fill="' + ink + '"/><ellipse cx="118" cy="122" rx="6.5" ry="8.5" fill="' + ink + '"/>' +
      '<circle cx="84.5" cy="119" r="2.6" fill="#fff"/><circle cx="120.5" cy="119" r="2.6" fill="#fff"/>' +
      '<circle cx="68" cy="140" r="9" fill="#F2A9C0" opacity=".75"/><circle cx="132" cy="140" r="9" fill="#F2A9C0" opacity=".75"/>' +
      '<ellipse cx="100" cy="134" rx="7" ry="5" fill="' + ink + '"/>' +
      '<path d="M84 145 Q100 166 116 145 Q100 152 84 145 Z" fill="#E9877F" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
      // red scarf
      '<path d="M54 166 Q100 186 146 166 L148 180 Q100 200 52 180 Z" fill="#E0665A" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M122 182 L132 206 L116 204 L110 184 Z" fill="#D45A4F" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M64 172 L70 178 M80 176 L86 182 M96 178 L102 184 M112 177 L118 182 M128 174 L134 179" stroke="#F6DD8B" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }

  // ---------- title ----------
  var TITLE_COLORS = [['#F7B89B', '#B5643F'], ['#9CCBE6', '#3F7FA6'], ['#A8C69F', '#5E8455'], ['#F6DD8B', '#A9862A'], ['#C9B8E8', '#7461A6']];
  function title(text) {
    text = text || '句子小達人';
    var letters = h('div', { class: 'letters' });
    Array.from(text).forEach(function (ch, i) {
      var c = TITLE_COLORS[i % TITLE_COLORS.length];
      var s = h('span', null, ch);
      s.style.setProperty('--c', c[0]); s.style.setProperty('--d', c[1]); s.style.setProperty('--i', i);
      letters.appendChild(s);
    });
    var swash = h('div', { html: '<svg viewBox="0 0 300 22" preserveAspectRatio="none"><path d="M6 14 C 60 2, 110 22, 160 11 S 250 4, 294 12" fill="none" stroke="#F2A9C0" stroke-width="6" stroke-linecap="round"/><path d="M40 18 C 90 10, 150 20, 210 14" fill="none" stroke="#A8C69F" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>' });
    var t = h('div', { class: 'app-title', onclick: function () { Speech.sayNow(text); } }, letters, swash.firstChild);
    return t;
  }

  // ---------- long press (parent buttons) ----------
  function longPress(el, ms, done) {
    // the ring needs a positioned parent; keep any position the stylesheet already gives
    if (el.isConnected ? getComputedStyle(el).position === 'static' : !el.style.position) el.classList.add('lp-host');
    var ring = h('span', { class: 'lp-ring' });
    el.appendChild(ring);
    var t0 = 0, raf = 0;
    function tick() {
      var p = Math.min(1, (performance.now() - t0) / ms);
      ring.style.setProperty('--p', p);
      if (p >= 1) { stop(); Sound.chime(); done(); return; }
      raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); ring.style.setProperty('--p', 0); }
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); t0 = performance.now(); tick(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { el.addEventListener(t, stop); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    return el;
  }

  // ---------- read aloud: highlight each tile while it is spoken, then the whole sentence ----------
  // items: [{el, text}] ; opts: {whole: 'full sentence text', pauseAfter: fn(item)->ms}
  function readAloud(items, opts) {
    opts = opts || {};
    Speech.stop();
    var tok = Speech.token(), screen = App.screenId;
    function alive() { return tok === Speech.token() && screen === App.screenId; }
    var p = Promise.resolve();
    items.forEach(function (it) {
      p = p.then(function () {
        if (!alive()) return;
        if (it.el) it.el.classList.add('speaking');
        return Speech.say(it.text).then(function () {
          if (it.el) it.el.classList.remove('speaking');
          var pause = opts.pauseAfter ? opts.pauseAfter(it) : 60;
          if (pause) return new Promise(function (r) { setTimeout(r, pause); });
        });
      });
    });
    if (opts.whole) p = p.then(function () { if (alive()) return new Promise(function (r) { setTimeout(r, 250); }).then(function () { if (alive()) return Speech.say(opts.whole); }); });
    return p.then(function () { items.forEach(function (it) { it.el && it.el.classList.remove('speaking'); }); return alive(); });
  }

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmtDate(iso) { var d = new Date(iso); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }

  // Swipe left/right on an element
  function swipe(el, onLeft, onRight) {
    var x0 = null, y0 = 0;
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener('pointerup', function (e) {
      if (x0 == null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? onLeft : onRight)();
    });
  }

  window.UI = {
    ROLE: ROLE, h: h, sticker: sticker, pic: pic, tile: tile, anim: anim, ask: ask, hint: hint,
    celebrate: celebrate, flyStars: flyStars, peek: peek, mascot: mascot, title: title,
    longPress: longPress, readAloud: readAloud, shuffle: shuffle, pickOne: pickOne, fmtDate: fmtDate, swipe: swipe
  };
})();
