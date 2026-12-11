/* =====================================================================
   Store — tiny localStorage wrapper (all keys prefixed "sxdr.").
   ===================================================================== */
(function () {
  var P = 'sxdr.';
  function get(k, d) {
    try { var v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} }

  window.Store = {
    get: get, set: set,
    del: function (k) { try { localStorage.removeItem(P + k); } catch (e) {} },
    // ---- stars ----
    stars: function () { return get('stars', 0); },
    addStars: function (n) { set('stars', get('stars', 0) + n); document.dispatchEvent(new Event('stars')); },
    // ---- vocabulary levels: every card and word is open (4 = all levels) ----
    vocabLevel: function () { return 4; },
    // ---- sentence book ----
    book: function () { return get('book', []); },
    addToBook: function (entry) {
      var b = get('book', []);
      entry.id = Date.now() + '-' + Math.floor(Math.random() * 1e4);
      entry.date = new Date().toISOString();
      b.push(entry); set('book', b); return entry;
    },
    // ---- per-mode progress object ----
    progress: function (mode) { return get('progress.' + mode, {}); },
    saveProgress: function (mode, p) { set('progress.' + mode, p); }
  };
})();
