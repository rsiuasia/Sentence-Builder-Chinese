/* =====================================================================
   Mode 3 — 🎨 故事白板 (Story Whiteboard): totally free play.
   Free play; 🏆 打分數 gives a 0–100 score with tips (js/score.js) only
   when asked. Tiles snap onto notebook lines.
   Words come from the shared word bank (unlocked levels), by role.
   Params: { placeWord: id }  → put that word on the next empty line
           { storyId: id }    → keep editing a saved story
   ===================================================================== */
(function () {
  var h = UI.h, ROLE = UI.ROLE;
  var TABS = ['who', 'do', 'what', 'where', 'when', 'how', 'next', 'end'];
  var LINES = 7;
  var HTML2CANVAS = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
  var st = null;

  function emptyBoard() { var b = []; for (var i = 0; i < LINES; i++) b.push([]); return b; }
  function save() { Store.set('board', st.board); Store.set('boardStoryId', st.storyId || null); }
  function snapshot() { st.undo.push(JSON.stringify(st.board)); if (st.undo.length > 60) st.undo.shift(); }

  function enter(screen, params) {
    st = { screen: screen, board: Store.get('board', null) || emptyBoard(), undo: [], tab: 'who', storyId: Store.get('boardStoryId', null) };
    while (st.board.length < LINES) st.board.push([]);
    if (params.storyId) {
      var e = Store.book().filter(function (x) { return x.id === params.storyId; })[0];
      if (e) { st.board = JSON.parse(JSON.stringify(e.lines)); while (st.board.length < LINES) st.board.push([]); st.storyId = e.id; }
    }
    build();
    if (params.placeWord) {
      App.later(function () { placeOnNextEmpty([params.placeWord]); }, 300);
    }
  }

  function build() {
    var screen = st.screen;
    screen.innerHTML = '';
    screen.appendChild(h('div', { class: 'screen-title' }, '🎨 故事白板'));

    var tools = h('div', { class: 'wb-tools' },
      tool('🔊', '唸故事', readStory, 'sky'),
      tool('🎲', '給我點子', idea, 'butter'),
      tool('↩️', '還原', undo, 'lavender'),
      tool('🧽', '擦掉', clearAsk, 'rose'),
      tool('🏆', '打分數', scoreStory, 'mint'),
      tool('💾', '存起來', saveStory, 'sage'),
      tool('📸', '拍照', photo, 'peach'));

    st.boardEl = h('div', { class: 'wb-board' });
    st.trash = h('div', { class: 'wb-trash' }, '🗑️');
    var boardWrap = h('div', { class: 'wb-board-wrap' }, st.boardEl, st.trash);
    screen.appendChild(h('div', { class: 'wb-main' }, boardWrap, tools));

    // drawer: colored tabs + a scrolling strip of words
    var tabs = h('div', { class: 'wb-tabs' });
    TABS.forEach(function (r) {
      var b = h('button', { class: 'wb-tab tile small role-' + r + (r === st.tab ? ' active' : '') }, ROLE[r].icon ? ROLE[r].icon + ' ' : '', ROLE[r].label);
      b.onclick = function () { st.tab = r; Speech.sayNow(r === 'end' ? '句號、驚嘆號、問號' : ROLE[r].label); build(); };
      tabs.appendChild(b);
    });
    st.strip = h('div', { class: 'wb-strip' });
    words(st.tab).forEach(function (w) { st.strip.appendChild(drawerTile(w)); });
    screen.appendChild(h('div', { class: 'wb-drawer' }, tabs, st.strip));
    renderBoard();
  }

  function tool(icon, label, fn, color) {
    return h('button', { class: 'btn ' + color + ' wb-tool', onclick: function () { Sound.tap(); fn(); } },
      h('span', { class: 'wb-tool-ic' }, icon), h('span', { class: 'wb-tool-tx' }, label));
  }

  function words(role) {
    return WordBank.available(role).filter(function (w) { return w.category !== 'position'; });
  }

  function speakWord(w) {
    var names = { '。': '句號', '！': '驚嘆號', '？': '問號' };
    Speech.sayNow(names[w.zh] || w.zh);
  }

  // ---------- drawer tiles ----------
  function drawerTile(w) {
    var t = UI.tile(w, { small: true });
    Drag.attach(t, {
      onTap: function () { speakWord(w); placeAtCursor(w.id); },
      onStart: function () { speakWord(w); },
      onDrop: function (x, y) { return dropOnBoard(x, y, w.id, null); }
    });
    return t;
  }

  // ---------- board ----------
  function renderBoard() {
    st.boardEl.innerHTML = '';
    st.lineEls = st.board.map(function (line, li) {
      var row = h('div', { class: 'wb-line' });
      line.forEach(function (id, ti) {
        var w = WordBank.get(id);
        if (!w) return;
        row.appendChild(boardTile(w, li, ti));
      });
      st.boardEl.appendChild(row);
      return row;
    });
  }

  function boardTile(w, li, ti) {
    var t = UI.tile(w);
    t.dataset.li = li; t.dataset.ti = ti;
    Drag.attach(t, {
      onTap: function () { speakWord(w); UI.anim(t, 'pick'); },
      onMove: function (x, y) { st.trash.classList.toggle('hot', overTrash(x, y)); },
      onDrop: function (x, y) {
        st.trash.classList.remove('hot');
        if (overTrash(x, y)) {
          snapshot();
          st.board[li].splice(ti, 1);
          Sound.pop(); save(); renderBoard();
          return true;
        }
        return dropOnBoard(x, y, w.id, { li: li, ti: ti });
      }
    });
    return t;
  }

  function overTrash(x, y) {
    var r = st.trash.getBoundingClientRect();
    return x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20;
  }

  // Drop anywhere on the board: snap to the nearest line, line up left to right.
  function dropOnBoard(x, y, id, from) {
    var br = st.boardEl.getBoundingClientRect();
    if (x < br.left - 10 || x > br.right + 10 || y < br.top - 30 || y > br.bottom + 30) return false;
    var li = 0, best = Infinity;
    st.lineEls.forEach(function (el, i) {
      var r = el.getBoundingClientRect(), d = Math.abs(y - (r.top + r.height / 2));
      if (d < best) { best = d; li = i; }
    });
    var tiles = Array.from(st.lineEls[li].children);
    var idx = tiles.length;
    for (var i = 0; i < tiles.length; i++) {
      var r = tiles[i].getBoundingClientRect();
      if (x < r.left + r.width / 2) { idx = i; break; }
    }
    snapshot();
    if (from) {
      st.board[from.li].splice(from.ti, 1);
      if (from.li === li && from.ti < idx) idx--;
    }
    st.board[li].splice(idx, 0, id);
    Sound.place(); save(); renderBoard();
    var placed = st.lineEls[li].children[idx];
    if (placed) UI.anim(placed, 'pick');
    return true;
  }

  // Tap in the drawer: add after the last word, moving to the next line when full.
  function placeAtCursor(id) {
    var li = -1;
    for (var i = st.board.length - 1; i >= 0; i--) if (st.board[i].length) { li = i; break; }
    if (li < 0) li = 0;
    var el = st.lineEls[li];
    if (el && el.scrollWidth > el.clientWidth - 140 && li < st.board.length - 1) li++;
    snapshot();
    st.board[li].push(id);
    Sound.place(); save(); renderBoard();
    var row = st.lineEls[li]; if (row && row.lastChild) UI.anim(row.lastChild, 'pick');
  }

  function placeOnNextEmpty(ids) {
    var li = -1;
    // first empty line after the last used line
    var last = -1;
    st.board.forEach(function (l, i) { if (l.length) last = i; });
    for (var i = last + 1; i < st.board.length; i++) if (!st.board[i].length) { li = i; break; }
    if (li < 0) { for (i = 0; i < st.board.length; i++) if (!st.board[i].length) { li = i; break; } }
    if (li < 0) { st.board.push([]); li = st.board.length - 1; }
    snapshot();
    st.board[li] = ids.slice();
    save(); renderBoard();
    Array.from(st.lineEls[li].children).forEach(function (t, k) { setTimeout(function () { UI.anim(t, 'hop'); }, k * 150); });
    Sound.xylo();
  }

  // ---------- tools ----------
  function readStory() {
    var items = [];
    st.lineEls.forEach(function (row, li) {
      var kids = Array.from(row.children);
      kids.forEach(function (t, k) {
        var w = t.word, mark = w.role === 'end';
        items.push({ el: t, text: mark ? '' : w.zh, pause: mark ? 450 : (k === kids.length - 1 ? 650 : 60) });
      });
    });
    if (!items.length) { Speech.sayNow('白板上還沒有字喔！'); return; }
    UI.readAloud(items, { pauseAfter: function (it) { return it.pause; } });
  }

  function idea() {
    var pick = function (role, filter) { var l = words(role).filter(filter || function () { return true; }); return l.length ? UI.pickOne(l).id : null; };
    var verb = WordBank.get(pick('do', function (w) { return w.needsObject || w.optionalObject; }));
    var ids = [pick('who'), verb && verb.id, pick('what')].filter(Boolean);
    placeOnNextEmpty(ids);
    App.later(function () {
      UI.readAloud(ids.map(function (id, k) { return { el: lastFilledLine().children[k], text: WordBank.get(id).zh }; }));
    }, 400);
  }
  function lastFilledLine() { var r = null; st.board.forEach(function (l, i) { if (l.length) r = st.lineEls[i]; }); return r; }

  function undo() {
    if (!st.undo.length) { Sound.soft(); return; }
    st.board = JSON.parse(st.undo.pop());
    save(); renderBoard(); Sound.pop();
  }

  function isEmpty() { return st.board.every(function (l) { return !l.length; }); }

  function clearAsk() {
    if (isEmpty()) return;
    UI.ask('要擦掉嗎？', function () {
      snapshot();
      st.board = emptyBoard(); st.storyId = null;
      save(); renderBoard(); Sound.whoosh();
    });
  }

  function boardWords() { return st.board.map(function (l) { return l.map(function (id) { return WordBank.get(id); }).filter(Boolean); }); }

  // 🏆 score the story and suggest what to improve
  function scoreStory() {
    if (isEmpty()) { Speech.sayNow('白板上還沒有字喔！'); return; }
    var r = Score.story(boardWords());
    st.lastScore = r.score;
    var ov = h('div', { class: 'overlay' });
    var ok = h('button', { class: 'btn big sage' }, '✅ 好了');
    ok.onclick = function () { Speech.stop(); ov.remove(); };
    ov.appendChild(h('div', { class: 'dialog score-dialog' }, h('h2', null, '📝 故事分數'), Score.panel(r), h('div', { class: 'row' }, ok)));
    document.body.appendChild(ov);
    if (r.score >= 85) UI.celebrate(false); else Sound.xylo();
    Score.say(r);
  }

  function saveStory() {
    if (isEmpty()) { Speech.sayNow('白板上還沒有字喔！'); return; }
    var lines = st.board.filter(function (l, i) { return true; });
    var text = lines.map(function (l) { return l.map(function (id) { return WordBank.get(id).zh; }).join(''); }).filter(Boolean).join('\n');
    var book = Store.book();
    var existing = st.storyId && book.filter(function (e) { return e.id === st.storyId; })[0];
    var score = Score.story(boardWords()).score;
    if (existing) { existing.lines = lines; existing.text = text; existing.score = score; existing.date = new Date().toISOString(); Store.set('book', book); }
    else Store.addToBook({ type: 'story', lines: lines, text: text, score: score });
    UI.celebrate(false);
    Speech.sayNow('存起來了！');
    // start a fresh board
    st.board = emptyBoard(); st.storyId = null; st.undo = [];
    save(); renderBoard();
  }

  // ---------- 📸 photo: html2canvas → share sheet (or full-screen image) ----------
  function loadH2C() {
    if (window.html2canvas) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = HTML2CANVAS; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function photo() {
    if (isEmpty()) { Speech.sayNow('白板上還沒有字喔！'); return; }
    Sound.chime();
    st.boardEl.classList.add('snap');
    loadH2C().then(function () {
      return html2canvas(st.boardEl, { backgroundColor: '#FFFDF8', scale: 2 });
    }).then(function (canvas) {
      st.boardEl.classList.remove('snap');
      canvas.toBlob(function (blob) {
        var file = new File([blob], '句子小達人-故事.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: '句子小達人' }).catch(function () { showImage(canvas); });
        } else showImage(canvas);
      }, 'image/png');
    }).catch(function () {
      st.boardEl.classList.remove('snap');
      UI.hint('現在不能拍照，請用螢幕截圖喔！', false);
    });
  }
  function showImage(canvas) {
    var ov = h('div', { class: 'overlay wb-photo' },
      h('img', { src: canvas.toDataURL('image/png'), alt: '故事' }),
      h('button', { class: 'btn big butter', onclick: function () { ov.remove(); } }, '✅ 好了'));
    document.body.appendChild(ov);
  }

  App.register('whiteboard', { enter: enter, leave: function () { st = null; } });
})();
