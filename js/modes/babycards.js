/* =====================================================================
   寶寶區 → 📚 寶寶單字卡 (Little word cards).
   Only toddler words (flag T in the word bank). Pick a topic (big
   picture buttons, two columns), then flip through full-screen cards
   with a swipe or the big arrows. Tap the picture to hear the word in
   the 寶寶區 language, or tap a flag for that language (a flag is hidden
   when the device has no voice for it). Colors show a big paint blob
   and three familiar things in that color. The end of a topic gets a
   little celebration.
   ===================================================================== */
(function () {
  var h = UI.h;
  // topic groups for little kids: icon, card color, word-bank topics
  var GROUPS = [
    { icon: '🎨', color: 'var(--rose)', topics: ['顏色'] },
    { icon: '🐶', color: 'var(--peach)', topics: ['動物'] },
    { icon: '🚗', color: 'var(--sky)', topics: ['交通'] },
    { icon: '🍎', color: 'var(--butter)', topics: ['食物'] },
    { icon: '👀', color: 'var(--mint)', topics: ['身體'] },
    { icon: '👨‍👩‍👧', color: 'var(--lavender)', topics: ['家人', '人物'] },
    { icon: '🧸', color: 'var(--rose)', topics: ['家裡', '玩具', '衣服', '學校', '運動'] },
    { icon: '🌳', color: 'var(--sage)', topics: ['大自然', '天氣'] }
  ];
  var COLORS = {
    '紅色': '#E86A5E', '橘色': '#F29A4A', '黃色': '#F4D03F', '綠色': '#6DBB6A', '藍色': '#4E9BD6', '紫色': '#9C7BD0',
    '粉紅色': '#F4A3C0', '白色': '#FFFFFF', '黑色': '#4A4040', '咖啡色': '#9A6B45', '灰色': '#A8A49E'
  };
  var screen;

  function wordsOf(g) {
    var all = WordBank.toddler();
    var list = all.filter(function (w) { return g.topics.indexOf(w.topic) >= 0; });
    return list;
  }

  function topics() {
    screen.innerHTML = '';
    var grid = h('div', { class: 'bc-topics' });
    GROUPS.forEach(function (g) {
      var n = wordsOf(g).length;
      if (!n) return;
      var c = h('button', { class: 'baby-card bc-topic', style: { '--bc': g.color } }, h('span', null, g.icon));
      c.onclick = function () { Sound.tap(); UI.anim(c, 'hop'); App.later(function () { cards(g, 0); }, 250); };
      grid.appendChild(c);
    });
    screen.appendChild(grid);
    backButton(function () { App.go('baby'); });
    Baby.langButton(screen);
  }

  function cards(g, index) {
    var list = wordsOf(g);
    var i = index;
    screen.innerHTML = '';
    var cardBox = h('div', { class: 'bc-card' });
    var prev = h('button', { class: 'btn round bc-arrow', 'aria-label': '上一張' }, '◀');
    var next = h('button', { class: 'btn round bc-arrow', 'aria-label': '下一張' }, '▶');
    var dots = h('div', { class: 'bc-count' });
    prev.onclick = function () { go(-1); };
    next.onclick = function () { go(1); };
    screen.appendChild(h('div', { class: 'bc-wrap' }, prev, cardBox, next));
    screen.appendChild(dots);
    backButton(topics);
    UI.swipe(cardBox, function () { go(1); }, function () { go(-1); });

    function go(d) {
      Sound.whoosh();
      if (i + d >= list.length) return end();
      if (i + d < 0) return;
      i += d;
      show(d);
    }
    function show(d) {
      var w = list[i];
      cardBox.innerHTML = '';
      cardBox.className = 'bc-card topic-' + ((WordBank.topic(w.topic) || {}).card || 'other');
      var picEl;
      if (COLORS[w.zh]) {
        picEl = h('div', { class: 'bc-color' },
          h('div', { class: 'bc-blob', style: { '--blob': COLORS[w.zh] } }),
          h('div', { class: 'bc-things' }, w.things ? splitEmoji(w.things).map(function (e) { return h('span', null, e); }) : null));
      } else {
        picEl = h('div', { class: 'bc-pic' }, w.art ? h('img', { src: w.art, alt: '' }) : (w.emoji || '✨'));
      }
      picEl.addEventListener('pointerup', function () { UI.anim(picEl, 'hop'); Baby.sayWord(w); });
      var flags = h('div', { class: 'bc-flags' });
      [['zh', '🇹🇼'], ['en', '🇺🇸'], ['ja', '🇯🇵']].forEach(function (f) {
        if (!Speech.has(f[0])) return;
        var b = h('button', { class: 'btn round bc-flag', 'aria-label': f[0] }, f[1]);
        b.onclick = function () { UI.anim(b, 'hop'); Baby.sayWord(w, f[0]); };
        flags.appendChild(b);
      });
      cardBox.appendChild(picEl);
      cardBox.appendChild(h('div', { class: 'bc-name' }, WordBank.cardName(w)));
      cardBox.appendChild(flags);
      cardBox.classList.remove('in-l', 'in-r'); void cardBox.offsetWidth;
      cardBox.classList.add(d < 0 ? 'in-l' : 'in-r');
      dots.textContent = (i + 1) + ' / ' + list.length;
      prev.style.visibility = i ? '' : 'hidden';
      App.later(function () { Baby.sayWord(w); }, 250);
    }
    function end() {
      Sound.fanfare();
      Baby.celebration(screen, function () { cards(g, 0); });
      backButton(topics);
    }
    show(1);
  }

  // split a string of emoji into single pictures (handles ZWJ sequences)
  function splitEmoji(s) {
    if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter().segment(s)).map(function (x) { return x.segment; });
    return s.match(/(\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}|‍⬛)*)/gu) || [];
  }

  function backButton(fn) {
    var b = h('button', { class: 'btn round baby-back', 'aria-label': '回去' }, '↩️');
    b.onclick = function () { Sound.tap(); fn(); };
    screen.appendChild(b);
  }

  App.register('babycards', {
    baby: true,
    enter: function (s) { screen = s; topics(); }
  });
})();
