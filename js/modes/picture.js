/* =====================================================================
   Mode 1 — 🖼️ 看圖排句子 (Picture Sentences): guided, one target sentence
   (any of its accepted word orders counts). Data: data/sentences.js
   ===================================================================== */
(function () {
  var h = UI.h, ROLE = UI.ROLE;
  var MODE = 'picture';
  var state = null;

  function prog() { var p = Store.progress(MODE); p.unlocked = p.unlocked || 1; return p; }

  // role of the token at index j of an order. A 誰-word after the verb of its
  // own clause is the 什麼; a new clause starts after ， 。 ！ ？ or a joiner (然後…).
  function roleAt(order, j) {
    var seenDo = false;
    for (var k = 0; k <= j; k++) {
      var w = WordBank.find(order[k]);
      var r = w ? w.role : 'what';
      if (r === 'end' || r === 'next') seenDo = false;
      if (r === 'who' && seenDo) r = 'what';
      if (r === 'do') seenDo = true;
      if (k === j) return r;
    }
    return 'what';
  }
  function tokenRole(text, order) {
    var j = order.indexOf(text);
    if (j < 0) { var w = WordBank.find(text); return w ? w.role : 'what'; }
    return roleAt(order, j);
  }
  var NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

  // ---------------- level picker ----------------
  function picker(screen) {
    App.setBack(null);
    screen.innerHTML = '';
    screen.appendChild(h('div', { class: 'screen-title' }, '🖼️ 看圖排句子'));
    var p = prog();
    var list = h('div', { class: 'level-list' });
    Object.keys(SENTENCES.levels).forEach(function (k) {
      var lv = +k, L = SENTENCES.levels[k], locked = lv > p.unlocked;
      var b = h('button', { class: 'btn big level-btn' + (locked ? ' locked' : ''), style: { background: ['var(--sky)', 'var(--sage)', 'var(--butter)', 'var(--peach)', 'var(--lavender)', 'var(--rose)', 'var(--mint)'][(lv - 1) % 7] } },
        h('span', { class: 'lv-stars' }, locked ? '🔒' : '第' + NUM[lv] + '關'),
        h('span', { class: 'lv-name' }, L.name));
      b.onclick = function () {
        if (locked) { UI.hint('先完成前面的關卡喔！'); Sound.soft(); return; }
        Speech.sayNow('第' + NUM[lv] + '關');
        App.later(function () { startRound(screen, lv); }, 500);
      };
      list.appendChild(b);
    });
    screen.appendChild(list);
  }

  // ---------------- round ----------------
  function startRound(screen, lv) {
    App.setBack(function () { picker(screen); });   // ↩️ back to the level list
    var L = SENTENCES.levels[lv];
    var pool = UI.shuffle(L.sentences.filter(function (s) {
      return s.orders[0].every(function (t) { return WordBank.unlocked(WordBank.find(t)); });
    }));
    state = { screen: screen, lv: lv, L: L, list: pool.slice(0, CONFIG.pictureRoundSize), i: 0 };
    showSentence();
  }

  function showSentence() {
    var s = state.list[state.i], L = state.L, screen = state.screen;
    var main = s.orders[0];
    screen.innerHTML = '';
    screen.classList.toggle('pic-long', main.length > 6);   // long sentences: smaller picture and tiles
    screen.appendChild(h('div', { class: 'screen-title' }, '🖼️ 第' + NUM[state.lv] + '關'));

    // progress dots
    var dots = h('div', { class: 'round-dots' });
    state.list.forEach(function (_, k) { dots.appendChild(h('span', { class: 'dot' + (k < state.i ? ' done' : k === state.i ? ' now' : '') })); });
    screen.appendChild(dots);

    // picture + replay button
    var sceneBox = h('div', { class: 'pic-scene', html: Scene.svg({ bg: 'meadow' }) },
      h('div', { class: 'pic-emoji' }, s.scene));
    var speak = h('button', { class: 'btn round butter speak-btn', 'aria-label': '再聽一次', onclick: function () { Speech.sayNow(sentenceText(main)); } }, '🔊');
    screen.appendChild(h('div', { class: 'pic-top' }, sceneBox, speak));

    // slots
    state.placed = main.map(function () { return null; });
    var slotRow = h('div', { class: 'slot-row' });
    state.slots = main.map(function (t, j) {
      var role = slotRole(s, j);
      var sl = h('div', { class: 'slot' + (L.colors && role ? ' role-' + role : ' neutral') });
      sl.onclick = function () { if (!state.placed[j]) askSlot(s, j); };
      slotRow.appendChild(sl);
      return sl;
    });
    screen.appendChild(slotRow);

    // tray: the sentence's tiles (+ one extra that doesn't belong), shuffled
    var tray = h('div', { class: 'tray' });
    state.tray = tray;
    var texts = main.slice();
    if (L.extra && s.extra) texts.push(s.extra);
    UI.shuffle(texts).forEach(function (t) { tray.appendChild(makeTile(t, s)); });
    screen.appendChild(tray);

    App.later(function () { if (state.i === 0) Speech.sayNow(sentenceText(main)); }, 400);
  }

  function sentenceText(order) { return order.join('').replace(/[。！？]$/, ''); }

  // color of slot j: only when every accepted order agrees on the role there
  function slotRole(s, j) {
    var roles = s.orders.map(function (o) { return roleAt(o, j); });
    return roles.every(function (r) { return r === roles[0]; }) ? roles[0] : null;
  }

  function makeTile(text, s) {
    var w = WordBank.find(text);
    var inOrder = s.orders[0].indexOf(text) >= 0;
    var role = inOrder ? tokenRole(text, s.orders[0]) : w.role;
    var t = UI.tile({ id: w.id, zh: text, role: role, emoji: w.emoji, art: w.art, topic: w.topic });
    t.dataset.text = text;
    Drag.attach(t, {
      onTap: function () {
        Speech.sayNow({ '。': '句號', '，': '逗號', '！': '驚嘆號', '？': '問號' }[text] || text);
        UI.anim(t, 'pick');
        if (t.parentNode && t.parentNode.classList.contains('slot')) { unplace(t); return; }
        var j = state.placed.indexOf(null);
        if (j >= 0) App.later(function () { tryPlace(t, j); }, 450);
      },
      onDrop: function (x, y) {
        // a placed tile dragged away goes back to the tray
        if (t.parentNode && t.parentNode.classList.contains('slot')) { unplace(t); return true; }
        var slot = Drag.near(x, y, state.slots, 40);
        if (!slot) return false;
        var j = state.slots.indexOf(slot);
        if (state.placed[j]) return false;
        return tryPlace(t, j, true);
      }
    });
    return t;
  }

  // Is `text` allowed in slot j, given what is already placed?
  function consistentOrders(s, j, text) {
    return s.orders.filter(function (o) {
      for (var k = 0; k < o.length; k++) {
        if (k === j) { if (o[k] !== text) return false; }
        else if (state.placed[k] && o[k] !== state.placed[k].dataset.text) return false;
      }
      return true;
    });
  }

  function tryPlace(t, j, fromDrag) {
    var s = state.list[state.i], text = t.dataset.text;
    if (consistentOrders(s, j, text).length) {
      place(t, j);
      return true;
    }
    if (!fromDrag) bounce(t);
    hintFor(s, j, text);
    return false;
  }

  function bounce(t) {
    Sound.soft();
    UI.anim(t, 'bounceback');
  }

  function hintFor(s, j, text) {
    var inSentence = s.orders[0].indexOf(text) >= 0;
    if (!inSentence) { UI.hint('這個不在圖裡喔！'); return; }
    // what is expected in slot j (first order that fits the tiles already placed)
    var o = s.orders.filter(function (o) {
      return state.placed.every(function (p, k) { return !p || o[k] === p.dataset.text; });
    })[0] || s.orders[0];
    var role = roleAt(o, j);
    var who = o.filter(function (x) { return tokenRole(x, o) === 'who'; })[0] || '';
    var verb = (o.filter(function (x) { return tokenRole(x, o) === 'do'; })[0] || '').replace(/^在/, '');
    var msg = {
      who: j === 0 ? '先放「誰」喔！' : '這裡要放「誰」喔！',
      do: who + '在做什麼呢？',
      what: verb + '什麼呢？',
      where: who + '在哪裡呢？',
      when: '什麼時候呢？',
      how: '是怎麼樣的呢？',
      next: '接下來呢？',
      end: j === o.length - 1 ? '最後要放「。」喔！' : '這裡要停一下，放標點符號喔！'
    }[role] || '再想一想喔！';
    UI.hint(msg);
    UI.peek();
  }

  function askSlot(s, j) {
    var o = s.orders[0], role = slotRole(s, j) || roleAt(o, j);
    var verb = (o.filter(function (x) { return tokenRole(x, o) === 'do'; })[0] || '').replace(/^在/, '');
    var q = (SENTENCES.slotQuestions[role] || '？').replace('{verb}', verb);
    Speech.sayNow(q);
    UI.anim(state.slots[j], 'wiggle');
  }

  function place(t, j) {
    state.placed[j] = t;
    var sl = state.slots[j];
    sl.innerHTML = '';
    sl.classList.add('filled');
    sl.appendChild(t);
    Sound.place();
    UI.anim(t, 'pick');
    if (state.placed.every(Boolean)) done();
  }

  function unplace(t, keep) {
    var j = state.placed.indexOf(t);
    if (j < 0) return;
    state.placed[j] = null;
    var sl = state.slots[j], s = state.list[state.i], role = slotRole(s, j);
    sl.classList.remove('filled');
    if (!keep) { state.tray.appendChild(t); Sound.pop(); }
  }

  function done() {
    var tiles = state.placed;
    state.tray.querySelectorAll('.tile').forEach(function (e) { e.style.pointerEvents = 'none'; e.style.opacity = '.3'; });
    tiles.forEach(function (t) { t.style.pointerEvents = 'none'; });
    var order = tiles.map(function (t) { return t.dataset.text; });
    var items = tiles.filter(function (t) { return !/^[。！？，]$/.test(t.dataset.text); }).map(function (t) { return { el: t, text: t.dataset.text }; });
    UI.readAloud(items, { whole: sentenceText(order) }).then(function (ok) {
      if (!ok) return;
      UI.celebrate(false);
      UI.flyStars(state.slots[state.slots.length - 1], 6);
      Store.addStars(1);
      var next = h('button', { class: 'btn big sage next-btn', onclick: function () {
        state.i++;
        if (state.i >= state.list.length) reward(); else showSentence();
      } }, '➡️');
      state.screen.appendChild(next);
      Speech.say('好棒！');
    });
  }

  function reward() {
    var p = prog();
    if (state.lv >= p.unlocked && state.lv < Object.keys(SENTENCES.levels).length) {
      p.unlocked = state.lv + 1; Store.saveProgress(MODE, p);
    }
    var screen = state.screen;
    screen.innerHTML = '';
    UI.celebrate(true);
    var wrap = h('div', { class: 'reward' },
      h('div', { class: 'reward-mascot', html: UI.mascot('cheer') }),
      h('h1', null, '好棒！你完成了！'),
      h('div', { class: 'reward-stars' }, '⭐'.repeat(state.list.length)),
      h('div', { class: 'row' },
        h('button', { class: 'btn big butter', onclick: function () { startRound(screen, state.lv); } }, '🔁 再玩一次'),
        p.unlocked > state.lv ? h('button', { class: 'btn big sage', onclick: function () { startRound(screen, state.lv + 1); } }, '⭐ 下一關') : null,
        h('button', { class: 'btn big sky', onclick: function () { App.home(); } }, '🏠 回家')));
    screen.appendChild(wrap);
    Speech.sayNow('好棒！你完成了！');
  }

  App.register(MODE, {
    enter: function (screen, params) { if (params.level) startRound(screen, params.level); else picker(screen); },
    leave: function () { state = null; }
  });
})();
