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
  var modes = {}, current = null, timers = [];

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
    go: function (id, params) {
      var m = modes[id];
      if (!m) return;
      stopAll();
      if (current && current.leave) { try { current.leave(); } catch (e) { console.error(e); } }
      App.screenId++;
      current = m;
      var root = document.getElementById('app');
      root.innerHTML = '';
      document.body.className = 'mode-' + id + (m.baby ? ' baby' : '');
      var screen = UI.h('div', { class: 'screen' + (m.noTop ? ' no-top' : '') });
      root.appendChild(screen);
      HomeExit.mount({
        showHome: !m.noHome,
        longPress: !!m.baby,
        speak: function (t) { Speech.sayNow(t); },
        stopAll: stopAll,
        onHome: function () { App.home(); },
        onReplay: function () { App.go('start'); }
      });
      m.enter(screen, params || {});
    },
    home: function () { App.go('menu'); },
    back: function (id, params) { App.go(id, params); },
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
