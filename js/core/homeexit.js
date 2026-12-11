/* =====================================================================
   HomeExit — reusable 🏠 回家 / 🚪 離開 buttons (self-contained).
   Copy js/core/homeexit.js + css/homeexit.css into any game.

   HomeExit.mount({
     showHome:  true,               // false on the main menu
     longPress: false,              // true = 🚪 must be held 2 s (little kids)
     longPressHome: (= longPress)   // same for 🏠
     speak:     (text) => {},       // optional speech function
     stopAll:   () => {},           // stop sounds/speech/timers
     onHome:    () => {},           // go to the main menu
     onReplay:  () => {}            // "再玩一次" on the bye page
   });
   HomeExit.unmount();
   ===================================================================== */
(function () {
  var bar = null, opts = {};
  var HOLD_MS = 2000;

  function make(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // A button that fires on tap, or after a 2-second hold with a filling ring.
  function button(icon, label, action, hold) {
    var b = make('button', 'he-btn', '<span class="he-ic">' + icon + '</span><span>' + label + '</span>');
    b.setAttribute('aria-label', label);
    if (!hold) {
      b.addEventListener('click', action);
      return b;
    }
    var ring = make('span', 'he-ring');
    b.appendChild(ring);
    var start = 0, raf = 0;
    function tick() {
      var p = Math.min(1, (performance.now() - start) / HOLD_MS);
      ring.style.setProperty('--p', p);
      if (p >= 1) { stop(); action(); return; }
      raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; ring.style.setProperty('--p', 0); }
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); start = performance.now(); tick(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, stop); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    return b;
  }

  function say(t) { if (opts.speak) { try { opts.speak(t); } catch (e) {} } }

  function askHome() {
    var ov = make('div', 'he-overlay');
    var d = make('div', 'he-dialog', '<div>要回家嗎？</div>');
    var ch = make('div', 'he-choices');
    var yes = make('button', 'he-yes', '✅'), no = make('button', 'he-no', '❌');
    yes.setAttribute('aria-label', '要'); no.setAttribute('aria-label', '不要');
    ch.appendChild(yes); ch.appendChild(no); d.appendChild(ch); ov.appendChild(d);
    document.body.appendChild(ov);
    say('要回家嗎？');
    yes.onclick = function () { ov.remove(); if (opts.stopAll) opts.stopAll(); if (opts.onHome) opts.onHome(); };
    no.onclick = function () { ov.remove(); };
  }

  function exit() {
    if (opts.stopAll) opts.stopAll();
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    try { window.close(); } catch (e) {}
    // Browsers usually refuse to close a tab they didn't open: show the bye page.
    setTimeout(function () {
      if (window.closed) return;
      var bye = make('div', 'he-bye', '<div class="he-wave">👋</div><div>掰掰！下次見！</div>');
      var again = make('button', '', '再玩一次');
      bye.appendChild(again);
      document.body.appendChild(bye);
      again.onclick = function () { bye.remove(); if (opts.onReplay) opts.onReplay(); else location.reload(); };
    }, 250);
  }

  window.HomeExit = {
    mount: function (o) {
      this.unmount();
      opts = o || {};
      bar = make('div', 'he-bar');
      var holdHome = opts.longPressHome != null ? opts.longPressHome : !!opts.longPress;
      if (opts.showHome !== false) bar.appendChild(button('🏠', '回家', askHome, holdHome));
      bar.appendChild(button('🚪', '離開', exit, !!opts.longPress));
      document.body.appendChild(bar);
    },
    unmount: function () { if (bar) bar.remove(); bar = null; },
    exit: exit
  };
})();
