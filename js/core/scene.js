/* =====================================================================
   Scene — soft layered SVG backgrounds in pastel watercolor tones.
   All scenes use viewBox 0 0 160 100. Data files describe a scene as
     { bg: 'park', pieces: [ ['emoji','🌳',30,60,22], ['rect',x,y,w,h,fill,rx], ... ] }
   Piece types:
     ['rect', x, y, w, h, fill, rx]     ['circle', cx, cy, r, fill]
     ['ellipse', cx, cy, rx, ry, fill]  ['path', d, fill]
     ['emoji', char, cx, cy, size]      ['tree', x, y, scale]
     ['cloud', x, y, scale]             ['text', str, x, y, size, fill]
     ['img', 'art/things/table.svg', x, y, w, h]
   ===================================================================== */
(function () {
  var INK = '#5B4636';
  var DEFS = '<defs>' +
    '<filter id="wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.6"/><feGaussianBlur stdDeviation=".25"/></filter>' +
    '<filter id="feather"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feColorMatrix in="n" values="0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .2  0 0 0 .08 0"/></filter>' +
    '<linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0F2"/><stop offset="1" stop-color="#FBF1DA"/></linearGradient>' +
    '<linearGradient id="g-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E5C8E"/><stop offset="1" stop-color="#9A8FC4"/></linearGradient>' +
    '<linearGradient id="g-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FCBE3"/><stop offset="1" stop-color="#5FA9C9"/></linearGradient>' +
    '<linearGradient id="g-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD6E6"/><stop offset="1" stop-color="#5D9CC0"/></linearGradient>' +
    '<linearGradient id="g-rain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9C6D3"/><stop offset="1" stop-color="#E6E9E4"/></linearGradient>' +
    '<radialGradient id="g-sun"><stop offset="0" stop-color="#FFF4C2"/><stop offset=".6" stop-color="#F6DD8B"/><stop offset="1" stop-color="#F6DD8B" stop-opacity="0"/></radialGradient>' +
    '</defs>';

  function cloud(x, y, s) {
    s = s || 1;
    return '<g class="cloud" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g filter="url(#feather)" opacity=".95" fill="#fff">' +
      '<ellipse cx="0" cy="0" rx="12" ry="6"/><ellipse cx="8" cy="-4" rx="8" ry="6"/><ellipse cx="-7" cy="-2" rx="7" ry="5"/></g></g>';
  }
  function driftingClouds(y) {
    y = y || 14;
    return '<g class="drift" style="animation-duration:110s">' + cloud(10, y, 1.1) + cloud(90, y + 8, .8) + '</g>' +
           '<g class="drift" style="animation-duration:160s;animation-delay:-70s">' + cloud(40, y + 4, .9) + cloud(140, y - 2, 1) + '</g>';
  }
  function tree(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="sway" style="transform-box:fill-box" filter="url(#wc)">' +
      '<rect x="-2" y="-4" width="4" height="14" rx="1.5" fill="#B08560"/>' +
      '<circle cx="0" cy="-12" r="10" fill="#8FB886"/><circle cx="-6" cy="-7" r="7" fill="#A8C69F"/><circle cx="6" cy="-8" r="7" fill="#9CC093"/>' +
      '<circle cx="-3" cy="-15" r="3" fill="#C4DDBB" opacity=".7"/></g></g>';
  }
  function tufts(y, color) {
    var s = '';
    for (var i = 0; i < 9; i++) {
      var x = 8 + i * 18 + (i % 3) * 3;
      s += '<path class="sway" style="transform-box:fill-box;animation-delay:-' + i * 0.4 + 's" d="M' + x + ' ' + (y + (i % 2) * 4) + ' q1 -5 3 -6 q-1 3 0 6 q2 -4 4 -4 q-2 2 -1 4 z" fill="' + (color || '#7FA877') + '"/>';
    }
    return s;
  }
  function sun(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="16" fill="url(#g-sun)"/><circle cx="' + x + '" cy="' + y + '" r="7" fill="#F8E39A"/>'; }
  function hills(c1, c2, c3) {
    return '<g filter="url(#wc)">' +
      '<path d="M0 62 Q30 44 62 56 T120 50 T160 54 V100 H0Z" fill="' + (c1 || '#C4DDBB') + '"/>' +
      '<path d="M0 72 Q40 58 84 70 T160 64 V100 H0Z" fill="' + (c2 || '#A8C69F') + '"/>' +
      '<path d="M0 86 Q50 76 100 84 T160 80 V100 H0Z" fill="' + (c3 || '#96B98C') + '"/></g>';
  }
  function wall(color, floor) {
    return '<rect width="160" height="72" fill="' + color + '"/>' +
      '<rect y="72" width="160" height="28" fill="' + (floor || '#E2C9A6') + '"/>' +
      '<rect y="70" width="160" height="3" fill="#fff" opacity=".6"/>' +
      '<g opacity=".18" stroke="#A9865F" stroke-width=".6">' +
      '<line x1="0" y1="80" x2="160" y2="80"/><line x1="0" y1="89" x2="160" y2="89"/></g>';
  }
  function windowFrame(x, y, w, hgt, night) {
    return '<g filter="url(#wc)"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hgt + '" rx="3" fill="#FFFDF8"/>' +
      '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (w - 4) + '" height="' + (hgt - 4) + '" rx="2" fill="' + (night ? '#6C76A8' : '#CBE6F3') + '"/>' +
      '<line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + (y + hgt) + '" stroke="#FFFDF8" stroke-width="1.6"/>' +
      '<line x1="' + x + '" y1="' + (y + hgt / 2) + '" x2="' + (x + w) + '" y2="' + (y + hgt / 2) + '" stroke="#FFFDF8" stroke-width="1.6"/></g>';
  }
  function stars() {
    var s = '';
    [[12, 10], [30, 22], [52, 8], [74, 18], [98, 6], [120, 20], [146, 10], [136, 34], [20, 40], [88, 32]].forEach(function (p, i) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? .9 : 1.4) + '" fill="#FFF6C8" style="animation:pulse ' + (2 + i % 3) + 's ease-in-out infinite;animation-delay:-' + i * .3 + 's"/>';
    });
    return s;
  }

  var BG = {
    sky: function () { return '<rect width="160" height="100" fill="url(#g-sky)"/>' + sun(132, 18) + driftingClouds(20) + cloud(60, 70, 1.3) + cloud(20, 88, 1); },
    meadow: function () { return '<rect width="160" height="100" fill="url(#g-sky)"/>' + sun(136, 16) + driftingClouds() + hills() + tufts(88); },
    park: function () {
      return BG.meadow() + '<path d="M60 100 Q74 84 96 80 Q118 76 126 70" stroke="#EAD9B8" stroke-width="7" fill="none" filter="url(#wc)" stroke-linecap="round"/>';
    },
    farm: function () {
      return BG.meadow() + '<g filter="url(#wc)"><rect x="112" y="40" width="34" height="24" fill="#E8A08A"/><path d="M108 42 L129 28 L150 42Z" fill="#C97B67"/>' +
        '<rect x="124" y="50" width="10" height="14" fill="#FBF1DA"/></g>' +
        '<g stroke="#C9A77F" stroke-width="1.4"><line x1="0" y1="74" x2="100" y2="74"/><line x1="0" y1="80" x2="100" y2="80"/>' +
        [6, 22, 38, 54, 70, 86].map(function (x) { return '<line x1="' + x + '" y1="70" x2="' + x + '" y2="84"/>'; }).join('') + '</g>';
    },
    zoo: function () {
      return BG.meadow() + '<g filter="url(#wc)"><ellipse cx="30" cy="80" rx="18" ry="7" fill="#D8CBB5"/><ellipse cx="128" cy="86" rx="22" ry="7" fill="#CFE5EC"/></g>' +
        '<g stroke="#B08560" stroke-width="1.2" opacity=".7">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<line x1="' + (i * 17 + 4) + '" y1="92" x2="' + (i * 17 + 4) + '" y2="100"/>'; }).join('') + '<line x1="0" y1="94" x2="160" y2="94"/></g>';
    },
    road: function () {
      return '<rect width="160" height="100" fill="url(#g-sky)"/>' + driftingClouds(12) +
        '<g filter="url(#wc)"><rect x="4" y="22" width="22" height="40" fill="#E7C9B5"/><rect x="28" y="30" width="18" height="32" fill="#C9D8E8"/><rect x="120" y="26" width="16" height="36" fill="#D9CBE8"/><rect x="138" y="34" width="20" height="28" fill="#F1D9A8"/></g>' +
        '<rect y="60" width="160" height="10" fill="#E6DCCB"/><rect y="70" width="160" height="30" fill="#B8B3AE"/>' +
        '<g fill="#FBF6EC">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="' + (i * 22 + 4) + '" y="84" width="12" height="2" rx="1"/>'; }).join('') + '</g>';
    },
    sea: function () {
      return '<rect width="160" height="100" fill="url(#g-sky)"/>' + sun(30, 16) + driftingClouds(14) +
        '<path d="M0 46 H160 V100 H0Z" fill="url(#g-sea)" filter="url(#wc)"/>' +
        '<g stroke="#fff" stroke-width="1" fill="none" opacity=".6"><path d="M10 56 q5 -3 10 0 t10 0"/><path d="M70 62 q5 -3 10 0 t10 0"/><path d="M120 54 q5 -3 10 0 t10 0"/></g>';
    },
    beach: function () {
      return BG.sea() + '<path d="M0 76 Q40 68 80 74 T160 70 V100 H0Z" fill="#F3DEB0" filter="url(#wc)"/>';
    },
    harbor: function () {
      return BG.sea() + '<g filter="url(#wc)"><rect x="0" y="78" width="70" height="8" fill="#C9A77F"/>' +
        [6, 24, 42, 60].map(function (x) { return '<rect x="' + x + '" y="84" width="3" height="16" fill="#A9865F"/>'; }).join('') + '</g>';
    },
    underwater: function () {
      return '<rect width="160" height="100" fill="url(#g-deep)"/>' +
        '<path d="M0 88 Q40 80 80 86 T160 84 V100 H0Z" fill="#F0DDB0" filter="url(#wc)"/>' +
        '<g fill="#8FC7A5" class="sway"><path d="M20 90 q-4 -12 2 -22 q4 10 -2 22z"/><path d="M140 88 q-4 -14 2 -24 q4 12 -2 24z"/></g>' +
        '<g fill="#fff" opacity=".5"><circle cx="40" cy="30" r="2"/><circle cx="44" cy="22" r="1.4"/><circle cx="110" cy="40" r="1.8"/></g>';
    },
    night: function () {
      return '<rect width="160" height="100" fill="url(#g-night)"/>' + stars() +
        '<circle cx="128" cy="20" r="14" fill="#FFF6C8" opacity=".25" filter="url(#feather)"/>' +
        hills('#6D7BA6', '#5E6C98', '#55618A');
    },
    rain: function () {
      var s = '<rect width="160" height="100" fill="url(#g-rain)"/>' + cloud(40, 14, 1.6) + cloud(110, 10, 1.8) + hills('#B9D1B4', '#A3C29B', '#93B48B');
      for (var i = 0; i < 24; i++) s += '<line x1="' + (i * 7 + 3) + '" y1="' + (20 + (i % 4) * 8) + '" x2="' + (i * 7 + 1) + '" y2="' + (26 + (i % 4) * 8) + '" stroke="#7FA9C6" stroke-width=".8" opacity=".6"/>';
      return s;
    },
    room: function () { return wall('#EFE4F4', '#E2C9A6') + windowFrame(64, 14, 32, 26); },
    bedroom: function () { return wall('#E9E1F5', '#E6CFAE') + windowFrame(70, 12, 28, 24, true); },
    kitchen: function () {
      var t = ''; for (var i = 0; i < 16; i++) t += '<rect x="' + (i * 10) + '" y="34" width="9.4" height="9.4" fill="#fff" opacity=".35"/>';
      return wall('#FBEBC0', '#E2C9A6') + t + windowFrame(66, 8, 28, 22);
    },
    bathroom: function () {
      var t = ''; for (var r = 0; r < 7; r++) for (var c = 0; c < 16; c++) t += '<rect x="' + (c * 10 + .3) + '" y="' + (r * 10 + .3) + '" width="9.4" height="9.4" fill="#fff" opacity=".28"/>';
      return wall('#CBEAE0', '#D8E6E8') + t;
    },
    school: function () {
      return wall('#FCEBD9', '#D9BF97') + '<g filter="url(#wc)"><rect x="40" y="10" width="80" height="36" rx="2" fill="#7FA28A"/><rect x="40" y="10" width="80" height="36" rx="2" fill="none" stroke="#B08560" stroke-width="2"/></g>' +
        '<text x="50" y="30" font-size="8" fill="#F4F1E6" font-family="Huninn, sans-serif">ㄅㄆㄇ 一二三</text>';
    },
    party: function () {
      var flags = ''; var cs = ['#F7B89B', '#F6DD8B', '#9CCBE6', '#A8C69F', '#C9B8E8', '#F2B5C4'];
      for (var i = 0; i < 12; i++) flags += '<path d="M' + (i * 13 + 4) + ' 8 l6 0 l-3 7z" fill="' + cs[i % 6] + '"/>';
      return wall('#FBE3E8', '#E6CFAE') + '<path d="M0 8 Q80 14 160 8" stroke="#B08560" stroke-width=".6" fill="none"/>' + flags;
    },
    table: function () {
      return '<rect width="160" height="100" fill="#F4E7D3"/><g filter="url(#wc)"><rect x="6" y="30" width="148" height="66" rx="8" fill="#F6DD8B"/>' +
        '<g opacity=".35" fill="#fff">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<rect x="' + (10 + i * 21) + '" y="30" width="10" height="66"/>'; }).join('') + '</g></g>';
    },
    bag: function () {
      return '<rect width="160" height="100" fill="#EFE4D2"/><g filter="url(#wc)"><rect x="20" y="16" width="120" height="80" rx="18" fill="#9CCBE6"/>' +
        '<rect x="34" y="34" width="92" height="56" rx="10" fill="#7DB4D6"/><path d="M60 16 Q80 0 100 16" stroke="#5F96B8" stroke-width="5" fill="none"/></g>';
    },
    hillside: function () {   // main menu
      return '<rect width="160" height="100" fill="url(#g-sky)"/>' + sun(140, 14) + driftingClouds(14) +
        '<g filter="url(#wc)"><path d="M0 50 Q40 34 80 44 T160 40 V100 H0Z" fill="#CFE3C6"/>' +
        '<path d="M0 62 Q50 46 100 58 T160 54 V100 H0Z" fill="#B5D2AC"/>' +
        '<path d="M0 78 Q60 66 110 74 T160 70 V100 H0Z" fill="#A2C597"/></g>' +
        tree(18, 52, .9) + tree(146, 50, .8) + tufts(76) + tufts(92, '#8CB383');
    }
  };

  function piece(p) {
    switch (p[0]) {
      case 'rect': return '<rect x="' + p[1] + '" y="' + p[2] + '" width="' + p[3] + '" height="' + p[4] + '" fill="' + p[5] + '" rx="' + (p[6] || 0) + '" filter="url(#wc)"/>';
      case 'circle': return '<circle cx="' + p[1] + '" cy="' + p[2] + '" r="' + p[3] + '" fill="' + p[4] + '" filter="url(#wc)"/>';
      case 'ellipse': return '<ellipse cx="' + p[1] + '" cy="' + p[2] + '" rx="' + p[3] + '" ry="' + p[4] + '" fill="' + p[5] + '" filter="url(#wc)"/>';
      case 'path': return '<path d="' + p[1] + '" fill="' + p[2] + '" filter="url(#wc)"/>';
      case 'emoji': return emoji(p[1], p[2], p[3], p[4]);
      case 'img': return '<image href="' + p[1] + '" x="' + p[2] + '" y="' + p[3] + '" width="' + p[4] + '" height="' + p[5] + '"/>';
      case 'tree': return tree(p[1], p[2], p[3]);
      case 'cloud': return cloud(p[1], p[2], p[3]);
      case 'text': return '<text x="' + p[2] + '" y="' + p[3] + '" font-size="' + p[4] + '" fill="' + (p[5] || INK) + '" text-anchor="middle" font-family="Huninn, sans-serif">' + p[1] + '</text>';
    }
    return '';
  }
  function emoji(ch, x, y, size) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle" dominant-baseline="central">' + ch + '</text>';
  }

  // Full SVG markup for a scene definition
  function svg(def, extraClass, fit) {
    var bg = BG[def.bg] ? BG[def.bg]() : BG.meadow();
    var pcs = (def.pieces || []).map(piece).join('');
    return '<svg class="scene-svg ' + (extraClass || '') + '" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid ' + (fit || 'slice') + '" xmlns="http://www.w3.org/2000/svg">' +
      DEFS + bg + pcs + '<rect width="160" height="100" filter="url(#grain)" opacity=".7" pointer-events="none"/></svg>';
  }

  window.Scene = { svg: svg, emoji: emoji, BG: BG, piece: piece, tree: tree, cloud: cloud };
})();
