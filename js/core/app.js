/* =====================================================================
   App — screen router. Each mode registers itself:

   App.register('picture', {
     title: '看圖排句子', baby: false,          // baby: 寶寶區 look + long-press Home/Exit
     enter(screen, params) { ... },            // build the screen
     leave() { ... }                           // optional cleanup
   });
   App.go('picture', params);  App.home();

   App.later(fn, ms) / App.every(fn, ms) are timers that are cleared
   automatically when the screen changes, so nothing keeps running.
   ===================================================================== */
(function () {
  var modes = {}, current = null, currentParams = {}, timers = [];
  // ↩️ back: a mode's own sub-page handler first (App.setBack), else the previous screen
  var history = [], backFn = null, backBtn = null;

  function clearTimers() {
    timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
    timers = [];
  }
  function stopAll() {
    Speech.stop();
    clearTimers();
    document.querySelectorAll('.overlay, .celebrate-layer, .hint-bubble, .mascot-peek, .mascot-cheer, .tile.ghost').forEach(function (e) { e.remove(); });
  }

  var App = {
    screenId: 0,
    register: function (id, m) { m.id = id; modes[id] = m; },
    mode: function (id) { return modes[id]; },
    go: function (id, params, opt) {
      var m = modes[id];
      if (!m) return;
      if (id === 'menu' || id === 'start') history = [];
      else if (!(opt && opt.fromBack) && current && current.id !== id && current.id !== 'start') history.push({ id: current.id, params: currentParams });
      backFn = null;
      stopAll();
      if (current && current.leave) { try { current.leave(); } catch (e) { console.error(e); } }
      App.screenId++;
      current = m; currentParams = params || {};
      var root = document.getElementById('app');
      root.innerHTML = '';
      document.body.className = 'mode-' + id + (m.baby ? ' baby' : '');
      var screen = UI.h('div', { class: 'screen' + (m.noTop ? ' no-top' : '') });
      root.appendChild(screen);
      HomeExit.mount({
        showHome: !m.noHome,
        longPress: !!m.baby,      // 寶寶區: 🚪 needs a 2-second hold
        longPressHome: false,     // 🏠 is a normal tap everywhere (it asks ✅/❌ first)
        speak: function (t) { Speech.sayNow(t); },
        stopAll: stopAll,
        onHome: function () { App.home(); },
        onReplay: function () { App.go('start'); }
      });
      if (backBtn) backBtn.remove();
      backBtn = null;
      if (id !== 'menu' && id !== 'start') {
        backBtn = UI.h('button', { class: 'btn round app-back', 'aria-label': '回上一頁' }, '↩️');
        backBtn.onclick = function () { Sound.tap(); App.back(); };
        document.body.appendChild(backBtn);
      }
      m.enter(screen, params || {});
    },
    // Go back one page: the mode's sub-page first, else the previous screen, else the menu.
    back: function () {
      if (backFn) {
        var f = backFn; backFn = null;
        Speech.stop(); clearTimers();
        document.querySelectorAll('.overlay, .celebrate-layer, .hint-bubble, .mascot-peek, .mascot-cheer, .tile.ghost').forEach(function (e) { e.remove(); });
        f();
        return;
      }
      var prev = history.pop();
      if (prev) App.go(prev.id, prev.params, { fromBack: true }); else App.home();
    },
    // A mode calls App.setBack(fn) when it shows a sub-page (fn shows the page before it),
    // and App.setBack(null) on its first page.
    setBack: function (fn) { backFn = fn || null; },
    home: function () { App.go('menu'); },
    later: function (fn, ms) {
      var sid = App.screenId;
      var t = setTimeout(function () { if (sid === App.screenId) fn(); }, ms);
      timers.push(t); return t;
    },
    every: function (fn, ms) { var t = setInterval(fn, ms); timers.push(t); return t; },
    clear: function (t) { clearTimeout(t); clearInterval(t); },
    alive: function (sid) { return sid === App.screenId; },
    stopAll: stopAll
  };
  window.App = App;

  // block pinch-zoom / double-tap zoom gestures on iOS
  ['gesturestart', 'gesturechange'].forEach(function (t) { document.addEventListener(t, function (e) { e.preventDefault(); }); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) Speech.stop(); });

  window.addEventListener('DOMContentLoaded', function () { App.go('start'); });
})();
