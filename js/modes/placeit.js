/* =====================================================================
   寶寶區 → 🏠 放對地方 (Where Does It Go?).
   Drag a picture to the right place, or tap it and then tap the place.
   Drop areas are generous; a wrong object does something silly and
   hops back (no buzzer). A round ends after CONFIG.placeRoundSize right
   placements; stages unlock after CONFIG.babyStageRounds rounds.
     Stage 1  one place, 1 right + 2 silly choices
     Stage 2  one place, 2 right + 2 silly choices
     Stage 3  sorting: two or three places at once
     Stage 4  position words: 上面 / 下面 / 裡面 / 旁邊
   Scenes are in data/scenes.js.
   ===================================================================== */
(function () {
  var h = UI.h, SC = window.SCENES, MAX_STAGE = 4;
  var REACT = { steam: '♨️', hearts: '💕', sparkle: '✨', bubbles: '🫧', notes: '🎵', zzz: '💤' };
  var screen, sid = 0;

  function lang() { return Baby.speakLang(); }
  function W(zh) { return WordBank.get(zh) || WordBank.find(zh) || { zh: zh, en: zh, ja: zh, emoji: '❓' }; }
  function posText(pos, l) { return !pos ? '' : l === 'zh' ? pos : (SC.pos[pos] || {})[l] || pos; }
  // spoken line for a spot: custom spot lines win over the templates
  function line(key, spot, objZh, pos) {
    var l = lang();
    var tpl = (spot && spot.lines && (spot.lines[l] || spot.lines.zh)[key]) || (SC.lines[l] || SC.lines.zh)[key];
    return Baby.fill(tpl, {
      obj: objZh ? Baby.wordText(W(objZh), l) : '',
      place: spot ? Baby.wordText(W(spot.word), l) : '',
      pos: posText(pos !== undefined ? pos : spot && spot.pos, l)
    });
  }
  function say(t) { return Speech.sayNow(t, lang()); }

  function objEl(zh, cls) {
    var w = W(zh);
    var e = h('div', { class: 'pi-obj ' + (cls || '') });
    if (w.art) e.appendChild(h('img', { src: w.art, alt: '' })); else e.textContent = w.emoji || '❓';
    e.word = zh;
    return e;
  }

  /* --------------------------- build a task --------------------------- */
  // returns { scene, targets:[{spot, zone, at, pos, right:[objs]}], items:[obj zh], ask(text) }
  function makeTask(stage, prevId) {
    var list = SC.scenes.filter(function (s) {
      if (stage === 3) return s.spots.length >= 2;
      if (stage === 4) return s.positions && s.positions.length;
      return true;
    });
    if (list.length > 1) list = list.filter(function (s) { return s.id !== prevId; });
    var scene = UI.pickOne(list);
    var t = { scene: scene, targets: [], items: [] };

    if (stage === 4) {
      var P = UI.pickOne(scene.positions);
      var spot = scene.spots.filter(function (s) { return s.word === P.spot; })[0] || { word: P.spot };
      var opt = UI.pickOne(P.options);
      P.options.forEach(function (o) {
        t.targets.push({ spot: spot, zone: o.zone, at: o.at, pos: o.pos, right: o === opt ? [P.obj] : [], posMode: true });
      });
      t.items = [P.obj];
      t.ask = line('posAsk', spot, P.obj, opt.pos);
      t.need = 1;
      return t;
    }
    if (stage === 3) {
      var spots = UI.shuffle(scene.spots).slice(0, 3);
      spots.forEach(function (s) {
        var r = UI.shuffle(s.right).slice(0, 2);
        t.targets.push({ spot: s, zone: s.zone, at: s.at, pos: s.pos, right: r });
        t.items = t.items.concat(r);
      });
      t.items = UI.shuffle(t.items);
      t.ask = line('sort');
      t.need = t.items.length;
      return t;
    }
    var s1 = UI.pickOne(scene.spots);
    var nRight = stage === 1 ? 1 : 2, nWrong = 2;
    var right = UI.shuffle(s1.right).slice(0, nRight);
    t.targets.push({ spot: s1, zone: s1.zone, at: s1.at, pos: s1.pos, right: right });
    t.items = UI.shuffle(right.concat(UI.shuffle(scene.wrong).slice(0, nWrong)));
    t.ask = line('ask', s1);
    t.need = right.length;
    return t;
  }

  /* --------------------------- play --------------------------- */
  function start() {
    var my = ++sid;
    var prog = Baby.progress('placeit');
    var placed = 0, N = CONFIG.placeRoundSize, prevId = null;

    function next() {
      if (my !== sid) return;
      if (placed >= N) return finish();
      var task = makeTask(prog.stage, prevId);
      prevId = task.scene.id;
      render(task);
    }

    function render(task) {
      screen.innerHTML = '';
      var done = 0, selected = null, busy = false;
      var stageBox = h('div', { class: 'pi-stage' });
      var pic = h('div', { class: 'pi-pic', html: Scene.svg(task.scene, '', 'meet') });
      stageBox.appendChild(pic);
      var zones = task.targets.map(function (tg, i) {
        var z = h('div', { class: 'pi-zone' + (task.targets.length > 1 && !tg.posMode ? ' c' + i : '') });
        setBox(z, tg.zone);
        z.target = tg; tg.el = z; tg.count = 0;
        z.addEventListener('pointerup', function () { if (selected) tryPlace(selected, tg); });
        pic.appendChild(z);
        return z;
      });
      var tray = h('div', { class: 'pi-tray' });
      task.items.forEach(function (zh) {
        var o = objEl(zh);
        Drag.attach(o, {
          onTap: function () {
            if (busy) return;
            Speech.sayNow(Baby.wordText(W(zh)), lang());
            Sound.tap();
            if (selected) selected.classList.remove('selected');
            selected = o; o.classList.add('selected');
            pic.classList.add('waiting');
          },
          onStart: function () { if (selected) selected.classList.remove('selected'); selected = null; pic.classList.add('waiting'); },
          onDrop: function (x, y) {
            pic.classList.remove('waiting');
            if (busy) return false;
            var z = Drag.near(x, y, zones, 46);
            if (!z) return false;
            return tryPlace(o, z.target, true);
          }
        });
        tray.appendChild(o);
      });
      var replay = h('button', { class: 'btn round sky pi-say', 'aria-label': '再聽一次' }, '🔊');
      replay.onclick = function () { say(task.ask); };
      screen.appendChild(h('div', { class: 'pi-wrap' }, stageBox, h('div', { class: 'pi-side' }, tray, replay)));
      backButton();
      Baby.wait(300).then(function () { say(task.ask); });

      // returns true if the ghost should disappear (object accepted or doing its silly act)
      function tryPlace(o, tg, fromDrag) {
        if (busy) return false;
        o.classList.remove('selected'); selected = null; pic.classList.remove('waiting');
        var zh = o.word;
        if (tg.right.indexOf(zh) >= 0) {
          // right!
          o.remove();
          var at = tg.at, k = tg.count++;
          var p = objEl(zh, 'placed');
          setPoint(p, [at[0] + (k % 2 ? 12 : -12) * Math.ceil(k / 2), at[1]]);
          pic.appendChild(p);
          Sound.place(); Sound.happy();
          react(pic, at, tg.spot.react);
          tg.el.classList.add('ok'); App.later(function () { tg.el.classList.remove('ok'); }, 900);
          say(line('right', tg.spot, zh, tg.pos));
          done++; placed++;
          if (done >= task.need) {
            busy = true;
            Speech.say(line('done'), lang());
            App.later(function () { UI.celebrate(false); }, 300);
            Baby.wait(2600).then(next);
          }
          return true;
        }
        busy = true;
        if (tg.posMode) {
          // stage 4: the right object in the wrong position — tell where that is
          Sound.soft();
          UI.anim(tg.el, 'wiggle');
          say(line('posWrong', tg.spot, zh, tg.pos));
          Baby.wait(900).then(function () { busy = false; });
          if (!fromDrag) UI.anim(o, 'hop');
          return false;
        }
        // silly: the object tries the place, wobbles, and hops back
        var s = objEl(zh, 'placed silly');
        setPoint(s, tg.at);
        pic.appendChild(s);
        o.style.visibility = 'hidden';
        Sound.boing(); App.later(Sound.giggle, 350);
        say(line('wrong', tg.spot, zh));
        App.later(function () {
          s.remove(); o.style.visibility = ''; UI.anim(o, 'hop'); busy = false;
        }, 1500);
        return true;
      }
    }

    function finish() {
      var up = Baby.finishRound('placeit', MAX_STAGE);
      Sound.fanfare();
      Baby.celebration(screen, start, up ? h('div', { class: 'op-newstage' }, '🔓 ' + '⭐'.repeat(Baby.progress('placeit').stage)) : null);
      backButton();
    }
    next();
  }

  function setBox(el, z) {
    el.style.left = (z[0] / 160 * 100) + '%'; el.style.top = (z[1] / 100 * 100) + '%';
    el.style.width = (z[2] / 160 * 100) + '%'; el.style.height = (z[3] / 100 * 100) + '%';
  }
  function setPoint(el, p) { el.style.left = (p[0] / 160 * 100) + '%'; el.style.top = (p[1] / 100 * 100) + '%'; }
  function react(pic, at, kind) {
    var ch = REACT[kind] || '✨';
    for (var i = 0; i < 4; i++) {
      var r = h('span', { class: 'pi-react', style: { '--dx': ((i - 1.5) * 22) + 'px', animationDelay: (i * 0.12) + 's' } }, ch);
      setPoint(r, at);
      pic.appendChild(r);
      (function (r) { setTimeout(function () { r.remove(); }, 2200); })(r);
    }
  }
  function backButton() {
    var b = h('button', { class: 'btn round baby-back', 'aria-label': '回去' }, '↩️');
    b.onclick = function () { Sound.tap(); App.go('baby'); };
    screen.appendChild(b);
  }

  App.register('placeit', {
    baby: true,
    enter: function (s) { screen = s; start(); },
    leave: function () { sid++; }
  });
})();
