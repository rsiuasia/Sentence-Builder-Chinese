/* =====================================================================
   寶寶區 → ⚖️ 比一比 (Opposites).
   🎈 Play: rounds of CONFIG.babyRoundSize. A new pair is first taught
   (each picture wiggles while its word is said), then asked. Both
   directions are asked ("哪一個比較大？" and "哪一個比較小？") and the
   sides are random. Stages unlock after CONFIG.babyStageRounds rounds.
   ⏱️ Challenge: pick a length (CONFIG.challengeDurations), 3-2-1, answer as
   many as you can; a soft chime at CONFIG.challengeChimeAt seconds left.
   Best score is kept per length.
   Pictures are drawn by DRAW[kind] (see data/opposites.js for the kinds).
   ===================================================================== */
(function () {
  var h = UI.h, OP = window.OPPOSITES;

  function lang() { return Baby.speakLang(); }
  function L(side) { return side.lines[lang()] || side.lines.zh; }
  function U() { return OP.ui[lang()] || OP.ui.zh; }
  function say(t) { return Speech.sayNow(t, lang()); }
  function sayQ(t) { return Speech.say(t, lang()); }

  /* ------------------------------------------------------------------
     Drawings. Every picture is an SVG 200 × 200 with the ground at y≈188.
     ------------------------------------------------------------------ */
  var WC = '<defs><filter id="opwc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.2"/></filter></defs>';
  function E(ch, x, y, s, cls, style) {
    return '<text class="' + (cls || '') + '" style="' + (style || '') + '" x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="middle" dominant-baseline="central">' + ch + '</text>';
  }
  var GROUND = '<ellipse cx="100" cy="188" rx="84" ry="8" fill="#5B4636" opacity=".07"/>';
  var CARS = ['#F7B89B', '#9CCBE6', '#A8C69F', '#C9B8E8', '#F6DD8B', '#F2B5C4'];

  var DRAW = {
    size: function (it, s) {
      var fs = 150 * s.scale;
      return GROUND + E(it.emoji, 100, 184 - fs * 0.52, fs);
    },

    stretch: function (it, s) {
      var L = Math.round(184 * s.len), x0 = 100 - L / 2, o = '';
      switch (it.draw) {
        case 'pencil':
          o = '<rect x="' + (x0 + 14) + '" y="86" width="' + (L - 30) + '" height="28" fill="#F6C85F"/>' +
            '<rect x="' + (x0 + 14) + '" y="86" width="' + (L - 30) + '" height="8" fill="#FBE29A"/>' +
            '<rect x="' + x0 + '" y="86" width="18" height="28" rx="6" fill="#F2A9C0"/><rect x="' + (x0 + 12) + '" y="86" width="7" height="28" fill="#C9C2B8"/>' +
            '<path d="M' + (x0 + L - 16) + ' 86 L' + (x0 + L) + ' 100 L' + (x0 + L - 16) + ' 114Z" fill="#F3D9B1"/>' +
            '<path d="M' + (x0 + L - 6) + ' 95 L' + (x0 + L) + ' 100 L' + (x0 + L - 6) + ' 105Z" fill="#5B4636"/>';
          break;
        case 'ruler':
          o = '<rect x="' + x0 + '" y="82" width="' + L + '" height="36" rx="4" fill="#F6DD8B"/>';
          for (var t = x0 + 8; t < x0 + L - 4; t += 9) o += '<rect x="' + t + '" y="82" width="2" height="' + ((Math.round((t - x0) / 9) % 2) ? 8 : 15) + '" fill="#A9862A"/>';
          break;
        case 'scarf':
          for (var i = 0; i < L; i += 16) o += '<rect x="' + (x0 + i) + '" y="86" width="' + Math.min(16, L - i) + '" height="28" fill="' + ((i / 16) % 2 ? '#FBF6EC' : '#E57C6E') + '"/>';
          [x0, x0 + L].forEach(function (x, k) {
            for (var f = 0; f < 5; f++) o += '<rect x="' + (x + (k ? 0 : -9)) + '" y="' + (88 + f * 5.5) + '" width="9" height="2.6" rx="1" fill="#E57C6E"/>';
          });
          break;
        case 'snake':
          var seg = 26, n = Math.max(2, Math.round((L - 16) / seg)), d = 'M' + x0 + ' 100';
          for (var j = 0; j < n; j++) d += ' q' + seg / 2 + ' ' + (j % 2 ? 18 : -18) + ' ' + seg + ' 0';
          var hx = x0 + n * seg;
          o = '<path d="' + d + '" stroke="#8CC37E" stroke-width="18" fill="none" stroke-linecap="round"/>' +
            '<path d="' + d + '" stroke="#B9DDA9" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="4 10"/>' +
            '<ellipse cx="' + (hx + 6) + '" cy="100" rx="16" ry="13" fill="#8CC37E"/>' +
            '<circle cx="' + (hx + 10) + '" cy="95" r="3" fill="#5B4636"/><path d="M' + (hx + 20) + ' 103 l9 2 l-9 2" stroke="#E57C6E" stroke-width="2" fill="none"/>';
          break;
        case 'train':
          var cars = Math.max(1, Math.round(s.len * 4)), w = 40, tot = (cars + 1) * w, sx = 100 - tot / 2;
          for (var c = 0; c < cars; c++) {
            var cx = sx + w + c * w;
            o += '<rect x="' + (cx + 2) + '" y="80" width="' + (w - 4) + '" height="30" rx="6" fill="' + CARS[c % CARS.length] + '"/>' +
              '<rect x="' + (cx + 8) + '" y="86" width="' + (w - 16) + '" height="10" rx="2" fill="#FFFDF8" opacity=".8"/>' +
              '<circle cx="' + (cx + 10) + '" cy="113" r="5" fill="#5B4636"/><circle cx="' + (cx + w - 10) + '" cy="113" r="5" fill="#5B4636"/>';
          }
          o += '<rect x="' + (sx + 2) + '" y="72" width="' + (w - 2) + '" height="38" rx="8" fill="#E57C6E"/>' +
            '<rect x="' + (sx + 6) + '" y="60" width="10" height="16" fill="#5B4636"/>' +
            '<rect x="' + (sx + 20) + '" y="78" width="14" height="12" rx="2" fill="#FFFDF8"/>' +
            '<circle cx="' + (sx + 12) + '" cy="113" r="6" fill="#5B4636"/><circle cx="' + (sx + 30) + '" cy="113" r="6" fill="#5B4636"/>' +
            '<rect x="' + (sx - 6) + '" y="118" width="' + (tot + 12) + '" height="3" fill="#B08560" opacity=".5"/>';
          break;
      }
      return '<g filter="url(#opwc)">' + o + '</g>';
    },

    tall: function (it, s) {
      var H = 172 * s.h, g = 188, o = '';
      switch (it.draw) {
        case 'tower':
          var n = Math.max(1, Math.round(H / 24));
          for (var i = 0; i < n; i++) o += '<rect x="' + (74 + (i % 2) * 3) + '" y="' + (g - 24 * (i + 1)) + '" width="48" height="23" rx="4" fill="' + CARS[i % CARS.length] + '"/>';
          break;
        case 'tree':
          var r = 22 + 12 * s.h, top = g - H;
          o = '<rect x="92" y="' + (top + r) + '" width="16" height="' + (H - r) + '" rx="4" fill="#B08560"/>' +
            '<circle cx="100" cy="' + (top + r) + '" r="' + r + '" fill="#8FB886"/>' +
            '<circle cx="' + (100 - r * .6) + '" cy="' + (top + r * 1.3) + '" r="' + r * .65 + '" fill="#A8C69F"/>' +
            '<circle cx="' + (100 + r * .6) + '" cy="' + (top + r * 1.25) + '" r="' + r * .65 + '" fill="#9CC093"/>';
          break;
        case 'giraffe':
          var neck = Math.max(6, H - 84), by = g - 42;
          o = [74, 86, 112, 124].map(function (x) { return '<rect x="' + x + '" y="' + (by + 8) + '" width="7" height="34" rx="3" fill="#E8B45E"/>'; }).join('') +
            '<ellipse cx="100" cy="' + by + '" rx="34" ry="18" fill="#F2C46D"/>' +
            '<rect x="112" y="' + (by - neck - 6) + '" width="14" height="' + (neck + 10) + '" rx="6" fill="#F2C46D"/>' +
            '<ellipse cx="124" cy="' + (by - neck - 14) + '" rx="16" ry="10" fill="#F2C46D"/>' +
            '<circle cx="128" cy="' + (by - neck - 17) + '" r="2.4" fill="#5B4636"/>' +
            '<rect x="116" y="' + (by - neck - 30) + '" width="3" height="9" fill="#B5643F"/><rect x="124" y="' + (by - neck - 30) + '" width="3" height="9" fill="#B5643F"/>' +
            '<circle cx="90" cy="' + (by - 4) + '" r="5" fill="#C98B3E" opacity=".6"/><circle cx="106" cy="' + (by + 4) + '" r="4" fill="#C98B3E" opacity=".6"/>' +
            '<circle cx="119" cy="' + (by - neck / 2) + '" r="3" fill="#C98B3E" opacity=".6"/>';
          break;
        case 'building':
          var top2 = g - H;
          o = '<rect x="68" y="' + top2 + '" width="64" height="' + H + '" rx="4" fill="#BBA3E0"/>';
          for (var y = top2 + 10; y < g - 26; y += 22) o += '<rect x="78" y="' + y + '" width="16" height="12" rx="2" fill="#FBF1C6"/><rect x="106" y="' + y + '" width="16" height="12" rx="2" fill="#FBF1C6"/>';
          o += '<rect x="92" y="' + (g - 22) + '" width="16" height="22" rx="2" fill="#7461A6"/>';
          break;
      }
      return GROUND + '<g filter="url(#opwc)">' + o + '</g>';
    },

    count: function (it, s) {
      var spots, o = '';
      switch (it.holder) {
        case 'plate':
          o = '<ellipse cx="100" cy="140" rx="86" ry="30" fill="#FFFDF8" stroke="#E4DCCD" stroke-width="4"/><ellipse cx="100" cy="140" rx="60" ry="18" fill="none" stroke="#F3EAD6" stroke-width="3"/>';
          spots = [[100, 128], [66, 134], [134, 134], [82, 150], [118, 150], [100, 116]];
          break;
        case 'tree':
          o = '<rect x="92" y="120" width="16" height="66" rx="4" fill="#B08560"/><circle cx="100" cy="88" r="70" fill="#A8C69F"/><circle cx="64" cy="108" r="36" fill="#9CC093"/><circle cx="138" cy="104" r="36" fill="#8FB886"/>';
          spots = [[100, 60], [64, 98], [136, 92], [84, 124], [118, 126], [100, 92]];
          break;
        case 'bowl':
          o = '<circle cx="100" cy="112" r="76" fill="#CBEAF4" stroke="#9CCBE6" stroke-width="4"/><rect x="40" y="36" width="120" height="16" fill="#FBF6EC"/>';
          spots = [[100, 110], [66, 96], [134, 100], [80, 140], [122, 142]];
          break;
        default:
          spots = [[100, 70], [56, 92], [144, 90], [76, 136], [124, 134], [100, 160]];
      }
      var fs = it.holder === 'none' ? 46 : 36;
      for (var i = 0; i < s.n; i++) o += E(it.emoji, spots[i][0], spots[i][1], fs);
      return (it.holder === 'tree' || it.holder === 'bowl' ? '' : GROUND) + o;
    },

    fill: function (it, s) {
      var o = '', full = s.fill > 0;
      if (it.draw === 'cup') {
        o = '<path d="M52 44 L148 44 L136 180 Q100 190 64 180 Z" fill="#EEF6FA" stroke="#9CCBE6" stroke-width="5"/>';
        if (full) o += '<path d="M56 58 L144 58 L136 176 Q100 186 64 176 Z" fill="#FFFDF8"/><ellipse cx="100" cy="58" rx="44" ry="6" fill="#F3EAD6"/>';
        o += '<path d="M64 54 L60 110" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>';
      } else if (it.draw === 'basket') {
        if (full) o += E('🍎', 70, 96, 40) + E('🍊', 100, 86, 40) + E('🍐', 130, 96, 40) + E('🍌', 84, 112, 38) + E('🍇', 118, 112, 38);
        o += '<path d="M30 110 L170 110 L150 182 L50 182 Z" fill="#D9A86C"/>' +
          '<path d="M38 130 H162 M44 152 H156 M48 172 H152" stroke="#B08560" stroke-width="4"/>' +
          '<path d="M50 110 Q100 30 150 110" stroke="#B08560" stroke-width="7" fill="none"/>';
      } else {
        o = '<rect x="50" y="34" width="100" height="18" rx="6" fill="#F2A9C0"/>' +
          '<rect x="44" y="50" width="112" height="134" rx="22" fill="#EEF6FA" stroke="#9CCBE6" stroke-width="5"/>';
        if (full) [[72, 160], [104, 162], [134, 158], [86, 130], [120, 128], [100, 98], [70, 100], [132, 96]].forEach(function (p) { o += E('🍪', p[0], p[1], 32); });
        o += '<path d="M58 66 L58 140" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>';
      }
      return GROUND + o;
    },

    move: function (it, s) {
      var fast = s.dur < 3;
      return '<rect x="0" y="150" width="200" height="40" fill="#CFE3C6"/><rect x="0" y="166" width="200" height="4" fill="#FFFDF8" opacity=".7"/>' +
        '<g class="op-run" style="animation-duration:' + s.dur + 's">' +
        (fast ? E('💨', -4, 132, 30, '', 'opacity:.7') : '') +
        '<g transform="translate(40 128) scale(-1 1)">' + E(s.emoji, 0, 0, 62) + '</g></g>';
    },

    combo: function (it, s) {
      var o = '';
      if (s.glow) o += '<circle cx="100" cy="110" r="70" fill="#F6DD8B" opacity=".55" class="op-pulse"/>';
      if (s.frost) o += '<circle cx="100" cy="116" r="66" fill="#CBEAF4" opacity=".7"/>';
      o += GROUND + E(s.emoji, 100, 122, 110);
      if (s.steam) [70, 100, 130].forEach(function (x, i) {
        o += '<path class="op-steam" style="animation-delay:' + (i * .5) + 's" d="M' + x + ' 70 q-10 -14 0 -26 q10 -12 0 -26" stroke="#C9C2B8" stroke-width="6" fill="none" stroke-linecap="round"/>';
      });
      if (s.frost) [[40, 50], [160, 60], [50, 170], [156, 160]].forEach(function (p, i) { o += E('❄️', p[0], p[1], 24, 'op-twinkle', 'animation-delay:' + i * .4 + 's'); });
      if (s.snow) [[30, 0], [80, -60], [130, -30], [170, -90], [56, -120]].forEach(function (p, i) { o += '<g class="op-snow" style="animation-delay:' + (i * .7) + 's">' + E('❄', p[0], p[1] + 20, 20, '', 'fill:#9CCBE6') + '</g>'; });
      return o;
    },

    door: function (it, s) {
      var o = '<rect x="46" y="20" width="108" height="168" rx="6" fill="#B08560"/>';
      if (s.open) {
        o += '<rect x="54" y="28" width="92" height="160" fill="#FBF1C6"/><path d="M54 188 L146 188 L170 200 L30 200Z" fill="#F6DD8B" opacity=".7"/>' +
          E('☀️', 100, 80, 40) + '<path d="M54 28 L78 40 L78 196 L54 188Z" fill="#D9A86C"/><circle cx="72" cy="112" r="4" fill="#A9862A"/>';
      } else {
        o += '<rect x="54" y="28" width="92" height="160" fill="#D9A86C"/><rect x="66" y="42" width="68" height="56" rx="4" fill="none" stroke="#B08560" stroke-width="4"/>' +
          '<rect x="66" y="112" width="68" height="62" rx="4" fill="none" stroke="#B08560" stroke-width="4"/><circle cx="132" cy="108" r="6" fill="#A9862A"/>';
      }
      return '<g filter="url(#opwc)">' + o + '</g>';
    },

    light: function (it, s) {
      var o = '';
      if (s.on) {
        o += '<circle cx="100" cy="86" r="76" fill="#F6DD8B" opacity=".45" class="op-pulse"/>';
        for (var a = 0; a < 8; a++) {
          var r = a * Math.PI / 4;
          o += '<line x1="' + (100 + Math.cos(r) * 56) + '" y1="' + (86 + Math.sin(r) * 56) + '" x2="' + (100 + Math.cos(r) * 72) + '" y2="' + (86 + Math.sin(r) * 72) + '" stroke="#F2C46D" stroke-width="6" stroke-linecap="round"/>';
        }
      }
      o += '<circle cx="100" cy="86" r="44" fill="' + (s.on ? '#FFE88A' : '#E4DCCD') + '" stroke="' + (s.on ? '#F2C46D' : '#C9C2B8') + '" stroke-width="4"/>' +
        '<path d="M86 96 Q100 70 114 96" stroke="' + (s.on ? '#E8A93E' : '#B9B0A4') + '" stroke-width="4" fill="none"/>' +
        '<rect x="80" y="126" width="40" height="34" rx="6" fill="#B9B0A4"/><path d="M82 136 H118 M82 146 H118" stroke="#8A7D6C" stroke-width="3"/>';
      return o;
    },

    dirty: function (it, s) {
      var o = GROUND + E(it.emoji, 100, 112, 130);
      if (s.dirty) {
        [[70, 90, 14, 10], [124, 120, 16, 11], [92, 140, 12, 8], [130, 78, 10, 8], [66, 130, 9, 7]].forEach(function (b) {
          o += '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="' + b[2] + '" ry="' + b[3] + '" fill="#8B6B4A" opacity=".85" filter="url(#opwc)"/>';
        });
      } else {
        [[44, 50], [158, 66], [150, 170], [40, 156]].forEach(function (p, i) { o += E('✨', p[0], p[1], 26, 'op-twinkle', 'animation-delay:' + i * .35 + 's'); });
        o += '<circle cx="160" cy="120" r="9" fill="#fff" stroke="#9CCBE6" stroke-width="2" opacity=".9"/><circle cx="46" cy="104" r="6" fill="#fff" stroke="#9CCBE6" stroke-width="2" opacity=".9"/>';
      }
      return o;
    },

    // a hanging spring scale: the heavy thing pulls the spring down
    scale: function (it, s, key) {
      var Y = key === 'a' ? 140 : 70, coils = '', n = 7, step = (Y - 40) / n;
      for (var i = 0; i < n; i++) coils += ' l' + (i % 2 ? -18 : 18) + ' ' + step;
      return '<rect x="40" y="14" width="120" height="10" rx="5" fill="#B08560"/>' +
        '<path d="M100 24 v16 ' + coils + '" stroke="#8A7D6C" stroke-width="4" fill="none" stroke-linejoin="round"/>' +
        '<path d="M' + (100 + (n % 2 ? 18 : 0)) + ' ' + Y + ' L100 ' + (Y + 4) + ' L60 ' + (Y + 20) + ' M100 ' + (Y + 4) + ' L140 ' + (Y + 20) + '" stroke="#8A7D6C" stroke-width="3" fill="none"/>' +
        '<path d="M50 ' + (Y + 20) + ' Q100 ' + (Y + 44) + ' 150 ' + (Y + 20) + ' Z" fill="#9CCBE6"/>' +
        E(s.emoji, 100, Y + 2, 50);
    }
  };

  function picture(item, key) {
    var spec = item[key] || {};
    var inner = (DRAW[item.kind] || DRAW.size)(item, spec, key);
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' + WC + inner + '</svg>';
  }

  /* ------------------------------------------------------------------ */
  var screen, sid;

  function unlockedPairs(stage) { return OP.pairs.filter(function (p) { return p.stage <= stage; }); }

  // one question: { pair, item, sides: ['a','b'] left→right, target: 'a'|'b' }
  function makeQuestion(pool, prev) {
    var pair, tries = 0;
    do { pair = UI.pickOne(pool); tries++; } while (prev && pool.length > 1 && pair.id === prev.pair.id && tries < 6);
    return {
      pair: pair,
      item: UI.pickOne(pair.items),
      sides: Math.random() < 0.5 ? ['a', 'b'] : ['b', 'a'],
      target: Math.random() < 0.5 ? 'a' : 'b'
    };
  }

  function board(q, onTap) {
    var wrap = h('div', { class: 'op-panels' });
    var panels = {};
    q.sides.forEach(function (k) {
      var p = h('button', { class: 'op-panel', 'data-side': k, html: picture(q.item, k) });
      p.addEventListener('pointerdown', function (e) { e.preventDefault(); onTap(k, p); });
      panels[k] = p;
      wrap.appendChild(p);
    });
    return { el: wrap, panels: panels };
  }

  /* ---------------- picker: 🎈 play / ⏱️ challenge ---------------- */
  function picker() {
    sid++;   // stops any round still running
    screen.innerHTML = '';
    var prog = Baby.progress('opposites');
    var stages = h('div', { class: 'op-stages' });
    OP.stages.forEach(function (s) {
      stages.appendChild(h('span', { class: 'op-stage' + (s.stage <= prog.stage ? ' on' : '') }, s.icon));
    });
    var play = h('button', { class: 'baby-card big', style: { '--bc': 'var(--peach)' } }, h('span', null, '🎈'));
    play.onclick = function () { Sound.tap(); startPlay(); };
    var ch = h('button', { class: 'baby-card big', style: { '--bc': 'var(--sky)' } }, h('span', null, '⏱️'));
    ch.onclick = function () { Sound.tap(); challengePicker(); };
    screen.appendChild(h('div', { class: 'op-picker' }, h('div', { class: 'baby-grid two' }, play, ch), stages));
    backButton(null);
  }

  // ↩️ (the app's back button) goes to fn; null = back to the 寶寶區 picker
  function backButton(fn) { App.setBack(fn || null); }

  /* ---------------- 🎈 play ---------------- */
  function startPlay() {
    var prog = Baby.progress('opposites');
    var pool = unlockedPairs(prog.stage);
    // newest stage pairs come up a bit more often
    pool = pool.concat(pool.filter(function (p) { return p.stage === prog.stage; }));
    var N = CONFIG.babyRoundSize, n = 0, taught = {}, prev = null;
    var my = ++sid;

    function next() {
      if (my !== sid) return;
      if (n >= N) return finish();
      var q = prev = makeQuestion(pool, prev);
      var locked = true, wrongOnce = false;
      screen.innerHTML = '';
      var b = board(q, tap);
      var dots = h('div', { class: 'op-dots' });
      for (var i = 0; i < N; i++) dots.appendChild(h('span', { class: i < n ? 'done' : '' }));
      var replay = h('button', { class: 'btn round huge sky op-say', 'aria-label': '再聽一次' }, '🔊');
      replay.onclick = function () { if (!locked) say(L(q.pair[q.target]).ask); };
      screen.appendChild(h('div', { class: 'op-wrap' }, b.el, h('div', { class: 'op-bottom' }, dots, replay)));
      backButton(picker);

      function ask() { if (my !== sid) return; locked = false; say(L(q.pair[q.target]).ask); }

      if (!taught[q.pair.id]) {
        taught[q.pair.id] = true;
        // teach: each picture wiggles while its word is said
        var order = q.sides.slice();
        var p = Baby.wait(350);
        order.forEach(function (k) {
          p = p.then(function () {
            if (my !== sid) return;
            b.panels[k].classList.add('op-teach');
            return sayQ(L(q.pair[k]).teach).then(function () { b.panels[k].classList.remove('op-teach'); return Baby.wait(250); });
          });
        });
        p.then(ask);
      } else {
        Baby.wait(300).then(ask);
      }

      function tap(k, panel) {
        if (locked) { UI.anim(panel, 'hop'); return; }
        if (k === q.target) {
          locked = true;
          Sound.happy();
          panel.classList.remove('op-hint');
          panel.classList.add('op-right');
          dots.children[n].className = 'done';
          UI.flyStars(panel, 4, '⭐');
          n++;
          say(L(q.pair[k]).right).then(function () { return Baby.wait(500); }).then(next);
        } else {
          Sound.soft();
          UI.anim(panel, 'wiggle');
          locked = true;
          say(L(q.pair[k]).other).then(function () {
            if (my !== sid) return;
            b.panels[q.target].classList.add('op-hint');
            wrongOnce = true;
            ask();
          });
        }
      }
    }

    function finish() {
      var up = Baby.finishRound('opposites', OP.stages.length);
      Sound.fanfare();
      var extra = null;
      if (up) {
        var st = OP.stages[Baby.progress('opposites').stage - 1];
        extra = h('div', { class: 'op-newstage' }, '🔓 ', st ? st.icon : '');
      }
      Baby.celebration(screen, startPlay, extra);
      backButton(picker);
    }
    next();
  }

  /* ---------------- ⏱️ challenge ---------------- */
  function best() { return Store.get('oppBest', {}); }

  function challengePicker() {
    sid++;
    screen.innerHTML = '';
    var row = h('div', { class: 'baby-grid two' });
    CONFIG.challengeDurations.forEach(function (d, i) {
      var b = best()[d.seconds] || 0;
      var c = h('button', { class: 'baby-card big op-dur', style: { '--bc': i ? 'var(--lavender)' : 'var(--mint)' } },
        h('span', null, d.icon),
        h('small', null, '🏆 ' + CONFIG.challengeCounterIcon + ' ' + b));
      c.onclick = function () { Sound.tap(); countdown(d.seconds); };
      row.appendChild(c);
    });
    screen.appendChild(h('div', { class: 'op-picker' }, row));
    backButton(picker);
  }

  function countdown(secs) {
    var my = ++sid;
    screen.innerHTML = '';
    backButton(challengePicker);
    var big = h('div', { class: 'op-count' });
    screen.appendChild(big);
    var steps = U().countdown, p = Promise.resolve();
    steps.forEach(function (t, i) {
      p = p.then(function () {
        if (my !== sid) return;
        big.textContent = i < 3 ? String(3 - i) : '🏁';
        big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
        i < 3 ? Sound.tap() : Sound.xylo();
        say(t);
        return Baby.wait(900);
      });
    });
    p.then(function () { if (my === sid) runChallenge(secs, my); });
  }

  function runChallenge(secs, my) {
    var prog = Baby.progress('opposites');
    var pool = unlockedPairs(prog.stage);
    var count = 0, prev = null, endAt = Date.now() + secs * 1000, chimed = false, over = false;
    var bar = h('div', { class: 'op-timer' }, h('div', { class: 'op-timer-fill' }));
    var apples = h('div', { class: 'op-apples' });
    var holder = h('div', { class: 'op-holder' });
    var replay = h('button', { class: 'btn round huge sky op-say', 'aria-label': '再聽一次' }, '🔊');
    var q = null;
    replay.onclick = function () { if (q && !over) say(L(q.pair[q.target]).ask); };
    screen.innerHTML = '';
    screen.appendChild(h('div', { class: 'op-wrap challenge' }, bar, holder, h('div', { class: 'op-bottom' }, apples, replay)));
    backButton(challengePicker);

    var t = App.every(function () {
      if (my !== sid) { App.clear(t); return; }
      var left = Math.max(0, endAt - Date.now());
      bar.firstChild.style.width = (left / (secs * 1000) * 100) + '%';
      if (!chimed && left <= CONFIG.challengeChimeAt * 1000) { chimed = true; Sound.chime(); bar.classList.add('low'); }
      if (left <= 0) { App.clear(t); timeUp(); }
    }, 150);

    function next() {
      if (over || my !== sid) return;
      q = prev = makeQuestion(pool, prev);
      var firstTry = true, busy = false;
      holder.innerHTML = '';
      var b = board(q, function (k, panel) {
        if (over || busy) return;
        if (k === q.target) {
          busy = true;
          Sound.happy();
          panel.classList.add('op-right');
          if (firstTry) {
            count++;
            var a = h('span', { class: 'op-apple' }, CONFIG.challengeCounterIcon);
            apples.appendChild(a);
            apples.scrollLeft = apples.scrollWidth;
          }
          Baby.wait(550).then(next);
        } else {
          firstTry = false;
          Sound.soft();
          UI.anim(panel, 'wiggle');
          b.panels[q.target].classList.add('op-hint');
          say(L(q.pair[q.target]).hint);
        }
      });
      holder.appendChild(b.el);
      say(L(q.pair[q.target]).ask);
    }

    function timeUp() {
      if (over) return;
      over = true;
      Speech.stop();
      Sound.chime();
      var all = best(), old = all[secs] || 0, record = count > old && count > 0;
      if (record) { all[secs] = count; Store.set('oppBest', all); }
      holder.innerHTML = '';
      say(U().timeUp).then(function () {
        if (my !== sid) return;
        results(secs, count, record, Math.max(old, count));
      });
    }
    next();
  }

  function results(secs, count, record, top) {
    screen.innerHTML = '';
    if (record) { UI.celebrate(true); Sound.fanfare(); } else { UI.celebrate(false); Sound.happy(); }
    var again = h('button', { class: 'btn big butter' }, '🔁 再挑戰一次');
    again.onclick = function () { Sound.tap(); countdown(secs); };
    var back = h('button', { class: 'btn big' }, '↩️ 回去');
    back.onclick = function () { Sound.tap(); challengePicker(); };
    backButton(challengePicker);
    var apples = h('div', { class: 'op-result-apples' });
    for (var i = 0; i < count; i++) apples.appendChild(h('span', { style: { animationDelay: (i * 0.08) + 's' } }, CONFIG.challengeCounterIcon));
    screen.appendChild(h('div', { class: 'op-result' },
      h('div', { class: 'op-result-n' }, CONFIG.challengeCounterIcon + ' × ' + count),
      apples,
      record ? h('div', { class: 'op-record' }, '新紀錄！🏆') : h('div', { class: 'op-best' }, '🏆 ' + top),
      h('div', { class: 'row' }, again, back)));
    var line = Baby.fill(U().result, { n: count });
    say(line).then(function () { if (record) sayQ(U().record); });
  }

  App.register('opposites', {
    baby: true,
    enter: function (s) { screen = s; sid = (sid || 0) + 1; picker(); },
    leave: function () { sid++; }
  });

  window.OppositesDraw = { DRAW: DRAW, picture: picture };   // used by tests / review
})();
