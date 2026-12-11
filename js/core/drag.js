/* =====================================================================
   Drag — Pointer Events drag-and-drop with tap detection.
   Drag.attach(el, {
     onTap(el),                       // pointer didn't move much
     onStart(el),                     // drag began
     onMove(x, y, el),                // while dragging
     onDrop(x, y, el, ghost) → true   // accept; return false to bounce back
   })
   Inside a horizontally scrolling drawer give the tile `touch-action: pan-x`:
   sideways swipes scroll, upward drags pick the tile up.
   ===================================================================== */
(function () {
  var MOVE = 9;

  function attach(el, o) {
    var start = null, ghost = null, offX = 0, offY = 0, pid = null;

    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || pid !== null) return;
      pid = e.pointerId;
      start = { x: e.clientX, y: e.clientY };
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });

    el.addEventListener('pointermove', function (e) {
      if (e.pointerId !== pid || !start) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!ghost) {
        if (Math.hypot(dx, dy) < MOVE) return;
        begin(e);
      }
      ghost.style.left = (e.clientX - offX) + 'px';
      ghost.style.top = (e.clientY - offY) + 'px';
      if (o.onMove) o.onMove(e.clientX, e.clientY, el);
    });

    function begin(e) {
      var r = el.getBoundingClientRect();
      offX = start.x - r.left; offY = start.y - r.top;
      ghost = el.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.classList.remove('speaking', 'selected');
      ghost.style.width = r.width + 'px';
      ghost.style.margin = '0';
      document.body.appendChild(ghost);
      el.style.opacity = '.25';
      Sound.pop();
      if (o.onStart) o.onStart(el);
    }

    function end(e, cancelled) {
      if (e.pointerId !== pid) return;
      pid = null;
      if (!ghost) {
        if (!cancelled && start && o.onTap) o.onTap(el, e);
        start = null;
        return;
      }
      var g = ghost; ghost = null; start = null;
      var ok = !cancelled && o.onDrop ? o.onDrop(e.clientX, e.clientY, el, g) : false;
      el.style.opacity = '';
      if (ok) { g.remove(); return; }
      bounceBack(el, g);
    }
    el.addEventListener('pointerup', function (e) { end(e, false); });
    el.addEventListener('pointercancel', function (e) { end(e, true); });
  }

  // Ghost glides back to where the tile came from.
  function bounceBack(el, g) {
    var r = el.isConnected ? el.getBoundingClientRect() : null;
    if (!r || !r.width) { g.remove(); return; }
    Sound.soft();
    g.style.transition = 'left .35s cubic-bezier(.34,1.56,.64,1), top .35s cubic-bezier(.34,1.56,.64,1), transform .35s';
    requestAnimationFrame(function () {
      g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.transform = 'none';
    });
    setTimeout(function () { g.remove(); UI.anim(el, 'pick'); }, 380);
  }

  // element under a point matching a selector (ghosts ignore pointer events)
  function hit(x, y, selector) {
    var e = document.elementFromPoint(x, y);
    return e ? e.closest(selector) : null;
  }
  // nearest element (by center distance) within `pad` px of the point
  function near(x, y, els, pad) {
    var best = null, bd = Infinity;
    els.forEach(function (e) {
      var r = e.getBoundingClientRect();
      var inX = x >= r.left - pad && x <= r.right + pad, inY = y >= r.top - pad && y <= r.bottom + pad;
      if (!inX || !inY) return;
      var d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  }

  window.Drag = { attach: attach, hit: hit, near: near, bounceBack: bounceBack };
})();
