/* =====================================================================
   Mode 6 — 🧸 寶寶區 (Little Kids area, age 2–3).
   Picker with four huge picture cards, plus shared helpers for its games:
   Baby.lang() / Baby.say(lines) / Baby.fill() / Baby.wordText() …
   One parent language setting (Chinese / English / Japanese) for the
   whole area, changed with a 2-second long-press on 🌐.
   Every 寶寶區 screen registers with `baby: true`, which gives it the
   simpler look and makes 🏠 / 🚪 need a 2-second long-press.
   ===================================================================== */
(function () {
  var h = UI.h;

  var Baby = {
    lang: function () { return Store.get('babyLang', 'zh'); },
    setLang: function (l) { Store.set('babyLang', l); },
    // the language to actually speak: falls back to Chinese if the device has no voice for it
    speakLang: function () { var l = Baby.lang(); return Speech.has(l) ? l : 'zh'; },
    // lines = { zh, en, ja } → speak in the current language
    say: function (lines, vars) {
      var l = Baby.speakLang();
      var text = Baby.fill(lines[l] || lines.zh, vars, l);
      return Speech.sayNow(text, l);
    },
    sayAfter: function (lines, vars) {   // queue (don't cut the current speech)
      var l = Baby.speakLang();
      return Speech.say(Baby.fill(lines[l] || lines.zh, vars, l), l);
    },
    fill: function (tpl, vars) {
      tpl = String(tpl || '');
      if (vars) for (var k in vars) tpl = tpl.split('{' + k + '}').join(vars[k]);
      return tpl.replace(/\s+([！？。])/g, '$1');
    },
    // a word in a language: zh = card name, en, ja
    wordText: function (w, l) {
      l = l || Baby.speakLang();
      return l === 'en' ? w.en : l === 'ja' ? w.ja : WordBank.cardName(w);
    },
    sayWord: function (w, l) { l = l || Baby.speakLang(); return Speech.sayNow(Baby.wordText(w, l), l); },
    // simple progress object: { stage, rounds }
    progress: function (game) { var p = Store.progress(game); p.stage = p.stage || 1; p.rounds = p.rounds || 0; return p; },
    finishRound: function (game, maxStage) {
      var p = Baby.progress(game);
      p.rounds++;
      var up = false;
      if (p.rounds >= CONFIG.babyStageRounds && p.stage < maxStage) { p.stage++; p.rounds = 0; up = true; }
      Store.saveProgress(game, p);
      return up;
    },
    // big celebration screen with one huge "再玩一次" button
    celebration: function (screen, onAgain, extra) {
      screen.innerHTML = '';
      UI.celebrate(true);
      var again = h('button', { class: 'btn huge butter baby-again', 'aria-label': '再玩一次' }, '🔁');
      again.onclick = function () { Sound.tap(); onAgain(); };
      screen.appendChild(h('div', { class: 'baby-celebrate' },
        h('div', { class: 'baby-celebrate-m', html: UI.mascot('cheer') }), extra || null, again));
      Baby.say({ zh: '好棒！再玩一次！', en: 'Great job! Play again!', ja: 'すごいね！もういっかい！' });
    },
    // seconds → promise
    wait: function (ms) { return new Promise(function (r) { App.later(r, ms); }); }
  };
  window.Baby = Baby;

  var GAMES = [
    { id: 'opposites', icon: '⚖️', color: 'var(--peach)', name: { zh: '比一比', en: 'Big or small?', ja: 'くらべっこ' } },
    { id: 'placeit', icon: '🏠', color: 'var(--sage)', name: { zh: '放對地方', en: 'Where does it go?', ja: 'どこに おく？' } },
    { id: 'babycards', icon: '📚', color: 'var(--sky)', name: { zh: '寶寶單字卡', en: 'Word cards', ja: 'ことばカード' } },
    { id: 'explore', icon: '👆', color: 'var(--butter)', name: { zh: '點點看', en: 'Tap and learn', ja: 'タッチしてね' } }
  ];

  // parent-only language switch (2-second long-press), shared by the whole 寶寶區
  Baby.langButton = function (screen, onChange) {
    var flags = { zh: '🇹🇼', en: '🇺🇸', ja: '🇯🇵' };
    var b = h('button', { class: 'btn parent-btn baby-lang', 'aria-label': '家長：長按切換語言' }, '🌐 ' + flags[Baby.lang()]);
    UI.longPress(b, 2000, function () {
      var ov = h('div', { class: 'overlay' });
      var row = h('div', { class: 'row' });
      [['zh', '🇹🇼 中文'], ['en', '🇺🇸 English'], ['ja', '🇯🇵 日本語']].forEach(function (x) {
        var c = h('button', { class: 'btn big ' + (Baby.lang() === x[0] ? 'butter' : '') }, x[1]);
        c.onclick = function () {
          Baby.setLang(x[0]); ov.remove();
          b.firstChild.textContent = '🌐 ' + flags[x[0]];
          if (!Speech.has(x[0])) UI.hint('這台裝置沒有這個語言的聲音，會先用中文', false);
          if (onChange) onChange();
        };
        row.appendChild(c);
      });
      ov.appendChild(h('div', { class: 'dialog' }, h('h2', null, '寶寶區語言'), row));
      document.body.appendChild(ov);
    });
    screen.appendChild(b);
    return b;
  };

  // Big language switch at the top centre of the 寶寶區 main page:
  // three flag buttons, the chosen one highlighted. A plain tap changes it.
  Baby.langBar = function (screen) {
    var bar = h('div', { class: 'baby-langbar', role: 'group', 'aria-label': '寶寶區語言' });
    [['zh', '🇹🇼', '中文'], ['en', '🇺🇸', 'English'], ['ja', '🇯🇵', '日本語']].forEach(function (x) {
      var b = h('button', { class: 'baby-langbtn', 'data-lang': x[0], 'aria-label': x[2] },
        h('span', { class: 'bl-flag' }, x[1]), h('span', { class: 'bl-name' }, x[2]));
      b.onclick = function () {
        Sound.tap(); UI.anim(b, 'hop');
        Baby.setLang(x[0]); mark();
        if (!Speech.has(x[0])) UI.hint('這台裝置沒有這個語言的聲音，會先用中文', false);
        else Baby.say({ zh: '中文', en: 'English', ja: 'にほんご' });
      };
      bar.appendChild(b);
    });
    function mark() {
      [].forEach.call(bar.children, function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === Baby.lang()); });
    }
    mark();
    screen.appendChild(bar);
    return bar;
  };

  App.register('baby', {
    baby: true,
    enter: function (screen) {
      var grid = h('div', { class: 'baby-grid has-lang' });
      GAMES.forEach(function (g) {
        var c = h('button', { class: 'baby-card', style: { '--bc': g.color } }, h('span', null, g.icon));
        c.onclick = function () {
          Sound.tap(); UI.anim(c, 'hop');
          Baby.say(g.name);
          App.later(function () { App.go(g.id); }, 1000);
        };
        grid.appendChild(c);
      });
      Baby.langBar(screen);
      screen.appendChild(grid);
    }
  });
})();
