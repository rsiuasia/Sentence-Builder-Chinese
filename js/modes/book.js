/* =====================================================================
   Mode 5 — 📒 我的句子本 (My Sentence Book): saved Free Build sentences
   and saved Story Whiteboard stories (localStorage, newest first).
   The parent-only 清除 button needs a 2-second long-press.
   ===================================================================== */
(function () {
  var h = UI.h;
  var tab = 'sentence';

  function tiles(ids, roles) {
    return ids.map(function (id, k) {
      var w = WordBank.get(id);
      if (!w) return null;
      var role = roles && roles[k] ? roles[k] : w.role;
      return UI.tile({ id: w.id, zh: w.zh, role: role, emoji: w.emoji, art: w.art, topic: w.topic }, { small: true });
    }).filter(Boolean);
  }

  function readTiles(els) {
    var items = els.filter(function (t) { return t.word.role !== 'end'; }).map(function (t) { return { el: t, text: t.word.zh }; });
    UI.readAloud(items, { whole: els.map(function (t) { return t.word.zh; }).join('').replace(/[。！？]/g, '') });
  }

  function list(screen) {
    App.setBack(null);
    screen.innerHTML = '';
    screen.appendChild(h('div', { class: 'screen-title' }, '📒 我的句子本'));
    var tabs = h('div', { class: 'bk-tabs' });
    [['sentence', '✏️ 句子'], ['story', '🎨 故事']].forEach(function (t) {
      var b = h('button', { class: 'btn big ' + (tab === t[0] ? 'butter' : '') }, t[1]);
      b.onclick = function () { tab = t[0]; Speech.sayNow(t[1].slice(3)); list(screen); };
      tabs.appendChild(b);
    });
    screen.appendChild(tabs);

    var entries = Store.book().filter(function (e) { return e.type === tab; }).reverse();
    var box = h('div', { class: 'bk-list' });
    if (!entries.length) {
      box.appendChild(h('div', { class: 'bk-empty' },
        h('div', { html: UI.mascot('wave'), class: 'bk-empty-m' }),
        tab === 'sentence' ? '在「自由造句」完成的句子會放在這裡喔！' : '在「故事白板」按 💾 存起來，故事就會放在這裡喔！'));
    }
    entries.forEach(function (e) {
      if (e.type === 'sentence') {
        var ts = tiles(e.words, e.roles);
        var row = h('button', { class: 'bk-item' },
          h('span', { class: 'bk-pic' }, e.pic || '✏️'),
          h('span', { class: 'bk-tiles' }, ts),
          h('span', { class: 'bk-date' }, UI.fmtDate(e.date), h('br'), e.score != null ? '🏆 ' + e.score + ' 分' : '⭐'.repeat(e.stars || 1)));
        row.onclick = function () { readTiles(ts); };
        box.appendChild(row);
      } else {
        var first = (e.lines || []).filter(function (l) { return l.length; });
        var preview = first.slice(0, 2).map(function (l) { return h('div', { class: 'bk-story-line' }, tiles(l)); });
        var item = h('button', { class: 'bk-item story' },
          h('span', { class: 'bk-pic' }, '🎨'),
          h('span', { class: 'bk-tiles col' }, preview, first.length > 2 ? h('span', { class: 'bk-more' }, '⋯') : null),
          h('span', { class: 'bk-date' }, UI.fmtDate(e.date), e.score != null ? h('br') : null, e.score != null ? '🏆 ' + e.score + ' 分' : null));
        item.onclick = function () { story(screen, e); };
        box.appendChild(item);
      }
    });
    screen.appendChild(box);

    // parent-only clear: 2-second long-press
    var clear = h('button', { class: 'btn parent-btn bk-clear' }, '🧹 清除');
    UI.longPress(clear, 2000, function () {
      var keep = Store.book().filter(function (e) { return e.type !== tab; });
      Store.set('book', keep);
      list(screen);
    });
    clear.addEventListener('click', function () { UI.hint('家長請長按兩秒', false); });
    screen.appendChild(clear);
  }

  function story(screen, e) {
    screen.innerHTML = '';
    screen.appendChild(h('div', { class: 'screen-title' }, '🎨 ' + UI.fmtDate(e.date) + '的故事'));
    var board = h('div', { class: 'wb-board bk-board' });
    var lineEls = (e.lines || []).filter(function (l) { return l.length; }).map(function (l) {
      var row = h('div', { class: 'wb-line' }, tiles(l));
      board.appendChild(row);
      return row;
    });
    var wrap = h('div', { class: 'wb-board-wrap' }, board);
    var read = h('button', { class: 'btn big sky' }, '🔊 唸故事');
    read.onclick = function () {
      var items = [];
      lineEls.forEach(function (row) {
        var kids = Array.from(row.children);
        kids.forEach(function (t, k) {
          var mark = t.word.role === 'end';
          items.push({ el: t, text: mark ? '' : t.word.zh, pause: mark ? 450 : (k === kids.length - 1 ? 650 : 60) });
        });
      });
      UI.readAloud(items, { pauseAfter: function (it) { return it.pause; } });
    };
    var edit = h('button', { class: 'btn big sage', onclick: function () { App.go('whiteboard', { storyId: e.id }); } }, '✏️ 繼續編輯');
    var back = h('button', { class: 'btn big', onclick: function () { list(screen); } }, '📒 回到句子本');
    screen.appendChild(wrap);
    screen.appendChild(h('div', { class: 'row bk-story-btns' }, back, read, edit));
    App.setBack(function () { list(screen); });   // ↩️ back to the list
    App.later(function () { read.click(); }, 400);
  }

  App.register('book', { enter: function (screen) { list(screen); } });
})();
