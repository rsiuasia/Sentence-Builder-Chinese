/* =====================================================================
   Mode 4 — 📚 單字卡 (Word Cards): the vocabulary inventory.
   Browse by role tab, topic chip and level; open a card to hear the word
   in Chinese / English / Japanese, its meaning and an example sentence.
   Levels unlock by opening most cards of a level (CONFIG.cardsUnlockShare);
   a parent can long-press the level stars for 2 seconds to unlock all.
   ===================================================================== */
(function () {
  var h = UI.h, ROLE = UI.ROLE;
  var TABS = [
    { id: 'who', label: '誰' }, { id: 'do', label: '做什麼' }, { id: 'what', label: '什麼' },
    { id: 'where', label: '地方' }, { id: 'when', label: '什麼時候' }, { id: 'how', label: '怎麼樣' },
    { id: 'next', label: '接下來' }, { id: 'fav', label: '⭐' }
  ];
  var LANG_BTN = [
    { lang: 'zh', flag: '🇹🇼', label: '中文', cls: 'zh', text: function (w) { return WordBank.cardName(w); } },
    { lang: 'en', flag: '🇺🇸', label: 'English', cls: 'en', text: function (w) { return w.en; } },
    { lang: 'ja', flag: '🇯🇵', label: '日本語', cls: 'ja', text: function (w) { return w.ja; } }
  ];
  var st = { tab: 'who', topic: null, level: 1 };

  function opened() { return Store.get('opened', {}); }
  function favs() { return Store.get('favs', {}); }
  function topicClass(w) { var t = WordBank.topic(w.topic); return 'topic-' + (t ? t.card : 'other'); }

  function list() {
    if (st.tab === 'fav') { var f = favs(); return WordBank.all().filter(function (w) { return f[w.id] && WordBank.unlocked(w); }); }
    return WordBank.all().filter(function (w) {
      return w.role === st.tab && w.level === st.level && (!st.topic || w.topic === st.topic) && w.role !== 'end';
    });
  }

  // ---------------- browse ----------------
  function browse(screen) {
    st.screen = screen;
    if (st.level > Store.vocabLevel()) st.level = 1;
    screen.innerHTML = '';
    screen.appendChild(h('div', { class: 'screen-title' }, '📚 單字卡'));

    // role tabs
    var tabs = h('div', { class: 'cd-tabs' });
    TABS.forEach(function (t) {
      var b = h('button', { class: 'cd-tab tile small ' + (t.id === 'fav' ? 'fav' : 'role-' + t.id) + (st.tab === t.id ? ' active' : '') },
        t.id !== 'fav' && ROLE[t.id].icon ? ROLE[t.id].icon + ' ' : '', t.label);
      b.onclick = function () { st.tab = t.id; st.topic = null; Speech.sayNow(t.id === 'fav' ? '我的最愛' : t.label); browse(screen); };
      tabs.appendChild(b);
    });
    screen.appendChild(tabs);

    // level picker (stars) + topic chips
    var levels = h('div', { class: 'cd-levels', title: '家長：長按兩秒解鎖全部' });
    for (var lv = 1; lv <= 4; lv++) (function (lv) {
      var locked = lv > Store.vocabLevel();
      var b = h('button', { class: 'cd-level' + (st.level === lv ? ' active' : '') + (locked ? ' locked' : '') }, locked ? '🔒' : '⭐'.repeat(lv));
      b.onclick = function () {
        if (locked) { UI.hint('多看看卡片，就會打開喔！'); return; }
        st.level = lv; st.topic = null; Speech.sayNow('第' + '一二三四'.charAt(lv - 1) + '級'); browse(screen);
      };
      levels.appendChild(b);
    })(lv);
    UI.longPress(levels, 2000, function () {
      Store.setVocabLevel(4); UI.celebrate(false); Speech.sayNow('全部打開了！'); browse(screen);
    });

    var chips = h('div', { class: 'cd-chips' });
    if (st.tab !== 'fav') {
      var topics = [];
      WordBank.all().forEach(function (w) { if (w.role === st.tab && w.level === st.level && topics.indexOf(w.topic) < 0) topics.push(w.topic); });
      if (topics.length > 1) {
        chips.appendChild(chip('🌈', '全部', null));
        topics.forEach(function (t) { chips.appendChild(chip(WordBank.topic(t).emoji, t, t)); });
      }
    }
    screen.appendChild(h('div', { class: 'cd-filter' }, st.tab !== 'fav' ? levels : null, chips));

    // grid, loaded in pages while scrolling
    var words = list();
    var grid = h('div', { class: 'cd-grid' });
    var scroller = h('div', { class: 'cd-scroll' }, grid);
    screen.appendChild(scroller);
    if (!words.length) grid.appendChild(h('div', { class: 'cd-empty' }, st.tab === 'fav' ? '還沒有最愛的卡片，按 ⭐ 加進來吧！' : '這裡還沒有卡片喔！'));
    var shown = 0, op = opened();
    var sentinel = h('div', { class: 'cd-sentinel' });
    function more() {
      words.slice(shown, shown + CONFIG.cardsPageSize).forEach(function (w) {
        var c = h('button', { class: 'vcard cd-mini ' + topicClass(w) }, UI.sticker(w, 92), h('span', { class: 'cd-mini-zh' }, WordBank.cardName(w)));
        if (!op[w.id]) c.appendChild(h('span', { class: 'cd-new' }, '✨新'));
        c.onclick = function () { Sound.tap(); openCard(words, words.indexOf(w)); };
        grid.appendChild(c);
      });
      shown += CONFIG.cardsPageSize;
      if (shown < words.length) grid.appendChild(sentinel); else sentinel.remove();
    }
    more();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sentinel.remove(); more(); } }, { root: scroller, rootMargin: '300px' });
      io.observe(sentinel);
    }
  }

  function chip(emoji, label, topic) {
    var c = h('button', { class: 'cd-chip' + (st.topic === topic ? ' active' : '') }, emoji + ' ' + label);
    c.onclick = function () { st.topic = topic; Speech.sayNow(label); browse(st.screen); };
    return c;
  }

  // ---------------- one card ----------------
  function openCard(words, i) {
    var w = words[i], screen = st.screen;
    markOpened(w);
    screen.innerHTML = '';
    var back = h('button', { class: 'btn cd-back', onclick: function () { browse(screen); } }, '📚 卡片');
    screen.appendChild(back);

    var name = WordBank.cardName(w);
    var big = h('div', { class: 'vcard cd-card ' + topicClass(w) },
      h('div', { class: 'cd-corner-zh' }, name),
      h('div', { class: 'cd-corner-ja ja' }, w.ja),
      h('div', { class: 'cd-pic' }, UI.sticker(w, 210)),
      h('div', { class: 'cd-corner-en en' }, w.en),
      w.base ? h('div', { class: 'cd-phrase' }, w.zh) : null);
    big.querySelector('.cd-pic').onclick = function () { UI.anim(big.querySelector('.sticker'), 'hop'); Speech.sayNow(name); };

    // three language buttons (a missing voice hides only its speaker icon)
    var langs = h('div', { class: 'cd-langs' });
    LANG_BTN.forEach(function (L) {
      var can = Speech.has(L.lang);
      var inner = L.lang === 'ja'
        ? h('span', { class: 'cd-ja-wrap' }, w.jaKanji ? h('small', { class: 'ja cd-kanji' }, w.jaKanji) : null, h('span', { class: 'ja cd-kana' }, w.ja))
        : h('span', { class: L.cls + ' cd-lang-word' }, L.text(w));
      var b = h('button', { class: 'btn cd-lang' }, h('span', { class: 'cd-flag' }, L.flag), inner, can ? h('span', { class: 'cd-spk' }, '🔊') : null);
      b.onclick = function () { UI.anim(b, 'pick'); if (can) Speech.sayNow(L.text(w), L.lang); };
      langs.appendChild(b);
    });

    // meaning + example
    var info = h('div', { class: 'cd-info' });
    var meaningBtn = h('button', { class: 'btn butter' }, '💡 意思');
    var exampleBtn = h('button', { class: 'btn mint' }, '📝 例句');
    meaningBtn.onclick = function () {
      info.innerHTML = ''; info.appendChild(h('p', { class: 'cd-meaning' }, w.meaning));
      Speech.sayNow(w.meaning.replace('：', '，'));
    };
    exampleBtn.onclick = function () { showExample(w, info); };

    var f = favs();
    var favBtn = h('button', { class: 'btn ' + (f[w.id] ? 'butter' : '') + ' cd-fav' }, f[w.id] ? '⭐' : '☆');
    favBtn.onclick = function () {
      var f2 = favs();
      if (f2[w.id]) delete f2[w.id]; else { f2[w.id] = 1; Sound.chime(); }
      Store.set('favs', f2);
      favBtn.textContent = f2[w.id] ? '⭐' : '☆';
      favBtn.classList.toggle('butter', !!f2[w.id]);
      UI.anim(favBtn, 'hop');
    };
    var useBtn = h('button', { class: 'btn peach' }, '🎨 用這個字');
    useBtn.onclick = function () { App.go('whiteboard', { placeWord: w.id }); };
    if (w.role === 'end') useBtn.style.display = 'none';

    var prev = h('button', { class: 'btn round cd-arrow', 'aria-label': '上一張', onclick: function () { go(-1); } }, '◀');
    var next = h('button', { class: 'btn round cd-arrow', 'aria-label': '下一張', onclick: function () { go(1); } }, '▶');
    function go(d) { var j = (i + d + words.length) % words.length; Sound.whoosh(); openCard(words, j); }

    var side = h('div', { class: 'cd-side' }, langs, h('div', { class: 'row cd-actions' }, meaningBtn, exampleBtn, favBtn, useBtn), info);
    var stage = h('div', { class: 'cd-stage' }, prev, big, side, next);
    UI.swipe(stage, function () { go(1); }, function () { go(-1); });
    screen.appendChild(stage);
    screen.appendChild(h('div', { class: 'cd-count' }, (i + 1) + ' / ' + words.length));
    App.later(function () { Speech.sayNow(name); }, 250);
  }

  function showExample(w, info) {
    info.innerHTML = '';
    var toks = WordBank.tokenize(w.example);
    var p = h('p', { class: 'cd-example' });
    var items = [];
    toks.forEach(function (t) {
      var isWord = t.word && (t.word.id === w.id);
      var s = h('span', { class: 'cd-tok' + (isWord ? ' hl tile small role-' + w.role : '') }, t.text);
      p.appendChild(s);
      if (!/^[。！？，、]+$/.test(t.text)) items.push({ el: s, text: t.text });
    });
    info.appendChild(p);
    UI.readAloud(items, { whole: w.example });
  }

  function markOpened(w) {
    var op = opened();
    if (op[w.id]) return;
    op[w.id] = 1; Store.set('opened', op);
    // unlock the next level when most cards of this level were opened
    var lv = w.level, cur = Store.vocabLevel();
    if (lv !== cur || cur >= 4) return;
    var inLevel = WordBank.all().filter(function (x) { return x.level === lv; });
    var seen = inLevel.filter(function (x) { return op[x.id]; }).length;
    if (seen / inLevel.length >= CONFIG.cardsUnlockShare) {
      Store.setVocabLevel(lv + 1);
      App.later(function () { UI.celebrate(true); Speech.sayNow('新的單字打開了！'); }, 900);
    }
  }

  App.register('cards', { enter: function (screen) { browse(screen); } });
})();
