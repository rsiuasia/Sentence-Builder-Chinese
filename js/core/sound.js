/* =====================================================================
   Sound — soft, natural sounds made with Web Audio (no files needed):
   wooden xylophone, chimes, soft pop, birdsong, giggle, gentle honk.
   ===================================================================== */
(function () {
  var ctx = null, master = null, muted = false;

  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.35;   // nothing harsh or loud
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // one soft mallet note: sine body + quiet overtone, fast decay
  function note(freq, t0, dur, vol, type) {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime + (t0 || 0);
    [[1, 1], [3.9, 0.18], [2, 0.12]].forEach(function (h) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq * h[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime((vol || 0.5) * h[1], t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.6) / (h[0] > 1 ? 2.5 : 1));
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + (dur || 0.6) + 0.05);
    });
  }
  function sweep(f1, f2, t0, dur, vol) {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime + (t0 || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }

  var C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5, G4 = 392;

  window.Sound = {
    unlock: function () { ac(); },
    mute: function (m) { muted = !!m; },
    pop: function () { sweep(700, 300, 0, 0.09, 0.35); },
    tap: function () { note(G5, 0, 0.25, 0.25); },
    place: function () { note(E5, 0, 0.3, 0.35); note(G5, 0.06, 0.3, 0.2); },
    soft: function () { note(C5, 0, 0.35, 0.25); },                    // bounce-back: gentle, not a buzzer
    xylo: function () { [C5, E5, G5, C6].forEach(function (f, i) { note(f, i * 0.11, 0.5, 0.4); }); },
    chime: function () { [E6, C6].forEach(function (f, i) { note(f, i * 0.18, 1.2, 0.18); }); },
    happy: function () { [C5, E5, G5, E5, C6].forEach(function (f, i) { note(f, i * 0.1, 0.5, 0.38); }); },
    fanfare: function () { [G4, C5, E5, G5, C6, G5, C6, E6].forEach(function (f, i) { note(f, i * 0.12, 0.6, 0.4); }); },
    giggle: function () { for (var i = 0; i < 6; i++) sweep(900 + (i % 2) * 260, 700, i * 0.09, 0.08, 0.22); },
    bird: function () { sweep(2600, 3400, 0, 0.09, 0.12); sweep(2900, 3600, 0.14, 0.08, 0.12); sweep(2500, 3300, 0.3, 0.12, 0.1); },
    honk: function () { note(330, 0, 0.18, 0.3, 'triangle'); note(330, 0.24, 0.22, 0.3, 'triangle'); },
    toot: function () { note(262, 0, 0.6, 0.35, 'triangle'); },
    boing: function () { sweep(200, 600, 0, 0.25, 0.3); },
    whoosh: function () { sweep(300, 1400, 0, 0.3, 0.12); },
    note: note
  };
})();
