/* =====================================================================
   寶寶區 → 👆 點點看 (Tap and Learn).
   A busy picture. Tap anything: it does a tiny action, sparkles, and
   says its name; its word drops into the panel (right side in landscape,
   bottom in portrait), where it can be tapped again. When everything is
   found: "全部找到了！" and ➡️ to the next picture.
   🔍 找找看 (find it) unlocks after CONFIG.exploreFindUnlock finished
   pictures: "小狗在哪裡？" — after two misses the right one glows.
   Pictures are in data/explore.js.
   ===================================================================== */
(function () {
  var h = UI.h, EX = window.EXPLORE;
  var SOUND = { honk: 'honk', toot: 'toot', bounce: 'boing', hop: 'boing', fly: 'whoosh', swim: 'soft', spin: 'xylo', twinkle: 'chime', flash: 'chime', wag: 'giggle' };
  var screen, sid = 0;

  function lang() { return Baby.speakLang(); }
  function W(zh) { return WordBank.get(zh) || WordBank.find(zh) || { zh: zh, en: zh, ja: zh, emoji: '❓' }; }
  function line(key, zh) {
    var l = lang();
    return Baby.fill((EX.lines[l] || EX.lines.zh)[key], { obj: zh ? Baby.wordText(W(zh), l) : '' });
  }
  function done() { return Store.get('exploreDone', {}); }
  function findUnlocked() { return Object.keys(done()).length >= CONFIG.exploreFindUnlock; }

  /* ---------------- picture picker ---------------- */
  function picker() {
    screen.innerHTML = '';
    var grid = h('div', { class: 'ex-picker' });
    var d = done();
    EX.pictures.forEach(function (p, i) {
      var b = h('button', { class: 'ex-thumb', html: Scene.svg(withObjects(p), '', 'slice') });
      if (d[p.id]) b.appendChild(h('span', { class: 'ex-check' }, '⭐'));
      b.onclick = function () { Sound.tap(); play(i, false); };
      grid.appendChild(b);
    });
    screen.appendChild(grid);
    var find = h('button', { class: 'btn big ex-findbtn' + (findUnlocked() ? '' : ' locked'), 'aria-label': '找找看' }, findUnlocked() ? '🔍' : '🔒');
    find.onclick = function () {
      if (!findUnlocked()) { UI.anim(find, 'wiggle'); Sound.soft(); return; }
      Sound.tap(); play(Math.floor(Math.random() * EX.pictures.length), true);
    };
    screen.appendChild(find);
    backButton(function () { App.go('baby'); });
    Baby.langButton(screen);
  }

  /* ---------------- one picture ---------------- */
  function play(index, findMode) {
    var my = ++sid;
    var P = EX.pictures[index];
    screen.innerHTML = '';
    var pic = h('div', { class: 'ex-pic', html: Scene.svg(P, '', 'meet') });
    var panel = h('div', { class: 'ex-panel' });
    var chips = h('div', { class: 'ex-chips' });
    var foundCount = h('div', { class: 'ex-progress' });
    panel.appendChild(foundCount);
    panel.appendChild(chips);
    var found = {}, objs = [];
    var target = null, misses = 0, queue = UI.shuffle(P.objects.map(function (o) { return o.word; }));

    P.objects.forEach(function (o) {
      var w = W(o.word);
      var el = h('button', { class: 'ex-obj', 'aria-label': o.word, style: { left: (o.x / 160 * 100) + '%', top: (o.y / 100 * 100) + '%', '--sz': (o.size / 160 * 100) + 'cqw' } },
        h('span', { class: 'ex-in' }, w.art ? h('img', { src: w.art, alt: '' }) : (w.emoji || '❓')));
      el.obj = o;
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(el); });
      pic.appendChild(el);
      objs.push(el);
    });
    updateCount();

    var stageBox = h('div', { class: 'ex-stage' }, pic);
    var say = h('button', { class: 'btn round sky ex-say', 'aria-label': '再聽一次' }, '🔊');
    say.onclick = function () { if (target) Speech.sayNow(line('find', target), lang()); };
    if (!findMode) say.style.display = 'none';
    panel.insertBefore(say, chips);
    screen.appendChild(h('div', { class: 'ex-wrap' + (findMode ? ' find' : '') }, stageBox, panel));
    backButton(picker);
    if (findMode) Baby.wait(400).then(nextTarget);

    function act(el) {
      var o = el.obj;
      var a = o.anim || 'hop';
      el.classList.remove('a-' + a); void el.offsetWidth; el.classList.add('a-' + a);
      App.later(function () { el.classList.remove('a-' + a); }, 1300);
      var s = SOUND[a]; if (s && Sound[s]) Sound[s]();
      sparkle(el);
    }

    function tap(el) {
      if (my !== sid) return;
      var zh = el.obj.word;
      act(el);
      if (!findMode) {
        Speech.sayNow(Baby.wordText(W(zh)), lang());
        markFound(el);
        return;
      }
      if (!target) return;
      if (zh === target) {
        Sound.happy();
        markFound(el);
        objs.forEach(function (x) { x.classList.remove('glow'); });
        Speech.sayNow(Baby.wordText(W(zh)), lang());
        target = null;
        Baby.wait(1200).then(nextTarget);
      } else {
        misses++;
        Speech.sayNow(line('notThis', zh), lang()).then(function () {
          if (my === sid && target) Speech.say(line('find', target), lang());
        });
        if (misses >= 2) objs.forEach(function (x) { if (x.obj.word === target) x.classList.add('glow'); });
      }
    }

    function nextTarget() {
      if (my !== sid) return;
      while (queue.length && found[queue[0]]) queue.shift();
      if (!queue.length) return;
      target = queue.shift(); misses = 0;
      Speech.sayNow(line('find', target), lang());
    }

    function markFound(el) {
      var zh = el.obj.word;
      if (found[zh]) {
        // already found: bring its chip to the front again
        var c0 = chips.querySelector('[data-w="' + zh + '"]');
        if (c0) { chips.insertBefore(c0, chips.firstChild); UI.anim(c0, 'hop'); }
        return;
      }
      found[zh] = true;
      el.classList.add('found');
      var w = W(zh);
      var chip = h('button', { class: 'ex-chip', 'data-w': zh }, h('span', null, w.art ? h('img', { src: w.art, alt: '' }) : (w.emoji || '✨')), h('b', null, WordBank.cardName(w)));
      chip.onclick = function () { UI.anim(chip, 'hop'); act(el); Baby.sayWord(w); };
      chips.insertBefore(chip, chips.firstChild);
      updateCount();
      if (Object.keys(found).length === P.objects.length) allFound();
    }

    function updateCount() {
      foundCount.innerHTML = '';
      P.objects.forEach(function (o) { foundCount.appendChild(h('span', { class: found[o.word] ? 'on' : '' })); });
    }

    function allFound() {
      var d = done(); d[P.id] = true; Store.set('exploreDone', d);
      App.later(function () {
        if (my !== sid) return;
        Sound.fanfare();
        UI.celebrate(true);
        Speech.say(line('allFound'), lang());
        var nx = h('button', { class: 'btn huge butter ex-next', 'aria-label': '下一張' }, '➡️');
        nx.onclick = function () { Sound.tap(); play((index + 1) % EX.pictures.length, findMode); };
        screen.appendChild(nx);
      }, 1300);
    }
  }

  // thumbnail: the background plus every object, drawn small
  function withObjects(p) {
    return { bg: p.bg, pieces: (p.pieces || []).concat(p.objects.map(function (o) {
      var w = W(o.word);
      return w.art ? ['img', w.art, o.x - o.size / 2, o.y - o.size / 2, o.size, o.size] : ['emoji', w.emoji || '', o.x, o.y, o.size];
    })) };
  }

  function sparkle(el) {
    for (var i = 0; i < 5; i++) {
      var s = h('span', { class: 'ex-spark', style: { '--a': (i * 72) + 'deg', animationDelay: (i * 0.04) + 's' } }, '✦');
      el.appendChild(s);
      (function (s) { setTimeout(function () { s.remove(); }, 900); })(s);
    }
  }

  function backButton(fn) {
    var b = h('button', { class: 'btn round baby-back', 'aria-label': '回去' }, '↩️');
    b.onclick = function () { Sound.tap(); fn(); };
    screen.appendChild(b);
  }

  App.register('explore', {
    baby: true,
    enter: function (s) { screen = s; picker(); },
    leave: function () { sid++; }
  });
})();
