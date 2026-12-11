/* =====================================================================
   Start screen (▶️ 開始 turns on iOS speech) and the main menu:
   a sunny hillside with one pastel card per mode and 小栗 waving.
   To add a mode to the menu, add it to MENU below.
   ===================================================================== */
(function () {
  var h = UI.h;

  var MENU = [
    { id: 'picture',    icon: '🖼️', label: '看圖排句子', color: 'var(--sky)' },
    { id: 'freebuild',  icon: '✏️', label: '自由造句',   color: 'var(--sage)' },
    { id: 'whiteboard', icon: '🎨', label: '故事白板',   color: 'var(--peach)' },
    { id: 'cards',      icon: '📚', label: '單字卡',     color: 'var(--butter)' },
    { id: 'book',       icon: '📒', label: '我的句子本', color: 'var(--lavender)' },
    { id: 'baby',       icon: '🧸', label: '寶寶區',     color: 'var(--rose)' }
  ];

  function hillside(screen) {
    screen.appendChild(h('div', { class: 'menu-bg', html: Scene.svg({ bg: 'hillside' }) }));
  }

  App.register('start', {
    noHome: true, noTop: true,
    enter: function (screen) {
      hillside(screen);
      var t = UI.title();
      var mascot = h('div', { class: 'start-mascot', html: UI.mascot('wave') });
      var go = h('button', { class: 'btn huge butter start-btn', onclick: function () {
        Speech.unlock(); Sound.unlock(); Sound.xylo();
        App.go('menu');
      } }, '▶️ 開始');
      screen.appendChild(h('div', { class: 'start-wrap' }, t, go));
      screen.appendChild(mascot);
    }
  });

  App.register('menu', {
    noHome: true,
    enter: function (screen) {
      hillside(screen);
      var stars = h('div', { class: 'stars-pill menu-stars' }, '⭐ ', h('span', null, Store.stars()));
      screen.appendChild(stars);
      screen.appendChild(h('div', { class: 'menu-title' }, UI.title()));
      var grid = h('div', { class: 'mode-grid' });
      MENU.forEach(function (m, i) {
        var card = h('button', { class: 'mode-card', style: { '--mc': m.color, '--d': (i * 0.4) + 's' } },
          h('span', { class: 'mc-icon' }, m.icon), h('span', { class: 'mc-label' }, m.label));
        card.addEventListener('click', function () {
          Sound.tap();
          UI.anim(card, 'hop');
          Speech.sayNow(m.label);
          App.later(function () { App.go(m.id); }, 850);
        });
        grid.appendChild(card);
      });
      screen.appendChild(grid);
      screen.appendChild(h('div', { class: 'menu-mascot', html: UI.mascot('wave') }));
      App.later(function () { Sound.bird(); }, 1200);
    }
  });
})();
