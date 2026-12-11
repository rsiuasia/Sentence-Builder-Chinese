/* =====================================================================
   Mode 2 — ✏️ 自由造句 (Free Build): any grammatical sentence counts.
   Picture data: data/freebuild.js   Grammar rules: js/grammar.js
   ===================================================================== */
(function () {
  var h = UI.h, ROLE = UI.ROLE;
  var ROWS = ['who', 'do', 'what', 'where', 'when', 'end'];
  var st = null;

  function enter(screen, params) {
    var pics = FREEBUILD.pictures;
    var pic = params.picture ? pics.filter(function (p) { return p.id === params.picture; })[0] : drawPicture(null);
    st = { screen: screen, pic: pic || pics[0], line: [] };
    build();
  }

  function build() {
    var screen = st.screen, pic = st.pic;
    screen.innerHTML = '';
    screen.appendChild(h('div', { class: 'screen-title' }, '✏️ 自由造句'));

    // idea picture + change picture
    var sceneEl = h('div', { class: 'fb-scene', html: Scene.svg(pic.scene) });
    sceneEl.onclick = function () { Speech.sayNow(pic.name); };
    var change = h('button', { class: 'btn lavender fb-change', 'aria-label': '換一張圖', onclick: function () { newPicture(); } }, '🖼️ 換一張圖');
    screen.appendChild(h('div', { class: 'fb-top' }, sceneEl, change));

    // sentence line + buttons
    st.lineEl = h('div', { class: 'fb-line' });
    var read = h('button', { class: 'btn sky fb-read', onclick: readCurrent }, '🔊 唸給我聽');
    var check = h('button', { class: 'btn sage fb-check', onclick: checkSentence }, '✅ 完成了');
    screen.appendChild(h('div', { class: 'fb-line-wrap' }, st.lineEl, h('div', { class: 'fb-line-btns' }, read, check)));
    renderLine();

    // tray rows by role
    var tray = h('div', { class: 'fb-tray' });
    st.rows = {};
    ROWS.forEach(function (r) {
      var words = trayWords(r);
      if (!words.length) return;
      var label = h('div', { class: 'fb-row-label tile small role-' + r }, ROLE[r].icon ? ROLE[r].icon + ' ' : '', ROLE[r].label);
      label.onclick = function () { Speech.sayNow(r === 'end' ? '句號' : ROLE[r].label); };
      var tiles = h('div', { class: 'fb-row-tiles' });
      words.forEach(function (w) { tiles.appendChild(trayTile(w, r)); });
      var row = h('div', { class: 'fb-row' }, label, tiles);
      st.rows[r] = row;
      tray.appendChild(row);
    });
    screen.appendChild(tray);
    App.later(function () { Speech.sayNow('看看圖，說一個句子吧！'); }, 300);
  }

  function trayWords(role) {
    if (role === 'end') return [WordBank.get('。')];
    var list = (st.pic.words[role] || []).slice();
    if (role === 'who') FREEBUILD.general.forEach(function (z) { if (list.indexOf(z) < 0) list.push(z); });
    return list.map(WordBank.find).filter(function (w) { return w && WordBank.unlocked(w); });
  }

  function trayTile(w, role) {
    var t = UI.tile({ id: w.id, zh: w.zh, role: role, emoji: w.emoji, art: w.art, topic: w.topic });
    t.dataset.role = role;
    Drag.attach(t, {
      onTap: function () { say(w); addToLine(t, st.line.length); },
      onStart: function () { say(w); },
      onDrop: function (x, y) {
        if (!overLine(x, y)) return false;
        addToLine(t, dropIndex(x, y, null));
        return true;
      }
    });
    return t;
  }

  function say(w) { Speech.sayNow(w.zh === '。' ? '句號' : w.zh); }

  function overLine(x, y) {
    var r = st.lineEl.getBoundingClientRect();
    return x > r.left - 30 && x < r.right + 30 && y > r.top - 50 && y < r.bottom + 50;
  }

  // where in the line a tile dropped at (x, y) should go
  function dropIndex(x, y, skip) {
    var tiles = st.line.filter(function (t) { return t !== skip; });
    for (var i = 0; i < tiles.length; i++) {
      var r = tiles[i].getBoundingClientRect();
      if (y < r.top) return i;
      if (y <= r.bottom && x < r.left + r.width / 2) return i;
    }
    return tiles.length;
  }

  function addToLine(src, index) {
    var w = src.word, role = src.dataset.role;
    var t = UI.tile({ id: w.id, zh: w.zh, role: role, emoji: w.emoji, art: w.art, topic: w.topic });
    t.dataset.role = role;
    t.src = src;
    src.classList.add('used');
    st.line.splice(index, 0, t);
    Drag.attach(t, {
      onTap: function () { say(w); backToTray(t); },
      onDrop: function (x, y) {
        if (!overLine(x, y)) { backToTray(t); return true; }
        var i = dropIndex(x, y, t);
        st.line.splice(st.line.indexOf(t), 1);
        st.line.splice(i, 0, t);
        renderLine(); Sound.place();
        return true;
      }
    });
    renderLine();
    Sound.place();
    UI.anim(t, 'pick');
  }

  function backToTray(t) {
    st.line.splice(st.line.indexOf(t), 1);
    t.src.classList.remove('used');
    UI.anim(t.src, 'pick');
    Sound.pop();
    renderLine();
  }

  function renderLine() {
    st.lineEl.innerHTML = '';
    if (!st.line.length) st.lineEl.appendChild(h('span', { class: 'fb-line-hint' }, '👆 把字放到這裡'));
    st.line.forEach(function (t) { st.lineEl.appendChild(t); });
  }

  function items() {
    return st.line.filter(function (t) { return t.word.zh !== '。'; }).map(function (t) { return { el: t, text: t.word.zh }; });
  }
  function text() { return st.line.map(function (t) { return t.word.zh; }).join(''); }

  function readCurrent() {
    if (!st.line.length) { Speech.sayNow('還沒有字喔！'); return; }
    UI.readAloud(items(), { whole: st.line.length > 1 ? text().replace('。', '') : null });
  }

  function checkSentence() {
    var tokens = st.line.map(function (t) { return { word: t.word, role: t.dataset.role }; });
    var res = Grammar.check(tokens);
    if (!res.ok) {
      // never "wrong": one gentle hint, wiggle the related tile or tray row
      UI.hint(res.hint);
      UI.peek();
      if (res.index >= 0 && st.line[res.index]) UI.anim(st.line[res.index], 'wiggle');
      else if (res.row && st.rows[res.row]) UI.anim(st.rows[res.row], 'wiggle');
      return;
    }
    accepted(res);
  }

  function accepted(res) {
    st.line.forEach(function (t) { t.style.pointerEvents = 'none'; });
    var sentence = text();
    var tokens = st.line.map(function (t) { return { word: t.word, role: t.dataset.role }; });
    var W = st.pic.words;
    var sc = Score.sentence(tokens, res, { what: (W.what || [])[0], where: (W.where || [])[0], when: (W.when || [])[0] });
    UI.readAloud(items(), { whole: sentence.replace('。', '') }).then(function (ok) {
      if (!ok) return;
      Store.addStars(res.stars);
      Store.addToBook({ type: 'sentence', text: sentence, words: st.line.map(function (t) { return t.word.id; }),
        roles: st.line.map(function (t) { return t.dataset.role; }), pic: st.pic.icon, picId: st.pic.id, stars: res.stars, score: sc.score });
      var silly = res.silly && CONFIG.sillyReaction;
      UI.celebrate(sc.score >= 85);
      UI.flyStars(st.lineEl, res.stars + 3);
      if (silly) { Sound.giggle(); App.later(function () { Speech.say('好好笑的句子！'); }, 300); }
      App.later(function () { Score.say(sc); }, silly ? 1600 : 300);
      showDone(res, silly, sc);
    });
  }

  function showDone(res, silly, sc) {
    var ov = h('div', { class: 'overlay' });
    var d = h('div', { class: 'dialog fb-done' },
      silly ? h('div', { class: 'fb-silly' }, '🤭 好好笑的句子！') : h('h2', null, '好棒！'),
      Score.panel(sc),
      h('div', { class: 'fb-saved' }, '📒 存到句子本了'),
      h('div', { class: 'row' },
        h('button', { class: 'btn big sage', onclick: function () { ov.remove(); st.line = []; build(); } }, '✏️ 再造一句'),
        h('button', { class: 'btn big lavender', onclick: function () { ov.remove(); newPicture(); } }, '🖼️ 換一張圖')));
    ov.appendChild(d);
    App.later(function () { document.body.appendChild(ov); }, 900);
  }

  // Pictures come from a shuffled stack (kept on the device): every picture is
  // shown once before any picture repeats.
  function drawPicture(current) {
    var pics = FREEBUILD.pictures, ids = pics.map(function (p) { return p.id; });
    var deck = Store.get('fbDeck', []).filter(function (id) { return ids.indexOf(id) >= 0 && (!current || id !== current.id); });
    if (!deck.length) deck = UI.shuffle(ids.filter(function (id) { return !current || id !== current.id; }));
    var id = deck.shift();
    Store.set('fbDeck', deck);
    return pics.filter(function (p) { return p.id === id; })[0] || pics[0];
  }

  function newPicture() {
    st.pic = drawPicture(st.pic);
    st.line = [];
    Sound.whoosh();
    build();
  }

  App.register('freebuild', { enter: enter, leave: function () { st = null; } });
})();
