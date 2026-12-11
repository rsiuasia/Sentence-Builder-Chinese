/* =====================================================================
   WORD BANK — the app's shared vocabulary inventory.
   Load order: data/words.js first, then data/words-level1.js … level4.js.

   Each level file calls WordBank.add(level, rows). One row = one word:

   [ zh, emoji, role, category, topic, en, ja, jaKanji, meaning, example, flags ]

   zh        Traditional Chinese (Taiwan). Must be unique.
   emoji     picture; '' when no emoji clearly shows the word (a plain card is shown)
   role      who | do | what | where | when | how | next | end
   category  animal person job fantasy food drink thing toy clothes body vehicle
             place position time color number nature feeling action describe joiner mark
   topic     one of TOPICS below (chip on the Word Cards screen, card color)
   en, ja    simplest everyday English / Japanese (kana; verbs in dictionary form)
   jaKanji   kanji a young child would commonly see (e.g. 犬), or ''
   meaning   one simple sentence; "小狗：" is added automatically in front
   example   one short example sentence that uses the word
   flags     space-separated, optional:
               T          toddler word (寶寶區: 寶寶單字卡, 點點看)
               O | N | P  verbs: needsObject | noObject | optionalObject
               H          verb usually done by people (silly if an animal does it)
               o=food,drink   object categories that make sense for this verb
               b=公園     base word for place phrases (在公園 → card shows 公園)
               x=🍎🚒🍓   colors: familiar things in that color (寶寶單字卡)
               art=art/animals/dog.png   custom picture replacing the emoji everywhere
   ===================================================================== */
(function () {
  var TOPICS = {
    '動物': { emoji: '🐾', card: 'animal' },
    '家人': { emoji: '👨‍👩‍👦', card: 'family' },
    '人物': { emoji: '🧑', card: 'family' },
    '食物': { emoji: '🍎', card: 'food' },
    '身體': { emoji: '👀', card: 'family' },
    '玩具': { emoji: '🧸', card: 'home' },
    '家裡': { emoji: '🏠', card: 'home' },
    '衣服': { emoji: '👕', card: 'home' },
    '交通': { emoji: '🚗', card: 'transport' },
    '顏色': { emoji: '🎨', card: 'color' },
    '數字': { emoji: '🔢', card: 'color' },
    '形狀': { emoji: '🔺', card: 'color' },
    '大自然': { emoji: '🌳', card: 'nature' },
    '天氣': { emoji: '🌦️', card: 'transport' },
    '學校': { emoji: '🏫', card: 'other' },
    '職業': { emoji: '👩‍🚒', card: 'family' },
    '運動': { emoji: '⚽', card: 'transport' },
    '興趣': { emoji: '🎵', card: 'home' },
    '情緒': { emoji: '😊', card: 'color' },
    '動作': { emoji: '🏃', card: 'nature' },
    '時間': { emoji: '⏰', card: 'food' },
    '地方': { emoji: '📍', card: 'home' },
    '位置': { emoji: '⬆️', card: 'home' },
    '形容': { emoji: '✨', card: 'color' },
    '比一比': { emoji: '⚖️', card: 'color' },
    '連接': { emoji: '🔗', card: 'transport' },
    '標點': { emoji: '❗', card: 'other' },
    '社區': { emoji: '🏘️', card: 'other' },
    '想法': { emoji: '💭', card: 'other' },
    '科學': { emoji: '🔬', card: 'nature' },
    '品格': { emoji: '💖', card: 'color' },
    // added topics (data/words-more.js)
    '海洋': { emoji: '🌊', card: 'transport' },
    '昆蟲': { emoji: '🐞', card: 'nature' },
    '太空': { emoji: '🪐', card: 'home' },
    '樂器': { emoji: '🎻', card: 'family' },
    '蔬菜': { emoji: '🥕', card: 'nature' },
    '水果': { emoji: '🍓', card: 'food' },
    '節日': { emoji: '🎉', card: 'color' },
    '工具': { emoji: '🔨', card: 'other' },
    '遊樂場': { emoji: '🎠', card: 'transport' },
    '甜點': { emoji: '🧁', card: 'food' }
  };

  var all = [], byId = {};

  function parseFlags(w, s) {
    (s || '').split(/\s+/).forEach(function (f) {
      if (!f) return;
      if (f === 'T') w.toddler = true;
      else if (f === 'O') w.needsObject = true;
      else if (f === 'N') w.noObject = true;
      else if (f === 'P') w.optionalObject = true;
      else if (f === 'H') w.human = true;
      else if (f.indexOf('o=') === 0) w.objects = f.slice(2).split(',');
      else if (f.indexOf('b=') === 0) w.base = f.slice(2);
      else if (f.indexOf('x=') === 0) w.things = f.slice(2);
      else if (f.indexOf('art=') === 0) w.art = f.slice(4);
    });
  }

  function add(level, rows) {
    rows.forEach(function (r) {
      var w = {
        id: r[0], zh: r[0], emoji: r[1], role: r[2], category: r[3], topic: r[4],
        en: r[5], ja: r[6], jaKanji: r[7] || '', meaning: r[8], example: r[9],
        level: level, toddler: false
      };
      parseFlags(w, r[10]);
      if (w.meaning && w.meaning.indexOf(cardName(w) + '：') !== 0) w.meaning = cardName(w) + '：' + w.meaning;
      if (byId[w.id]) { console.warn('Duplicate word:', w.id); return; }
      byId[w.id] = w;
      all.push(w);
    });
  }

  // The name shown on a vocabulary card (在公園 → 公園)
  function cardName(w) { return w.base || w.zh; }

  // Find a word for a tile text. "在飛" (progressive) falls back to the verb "飛".
  function find(text) {
    if (byId[text]) return byId[text];
    if (text.charAt(0) === '在' && byId[text.slice(1)]) return byId[text.slice(1)];
    for (var i = 0; i < all.length; i++) if (all[i].base === text) return all[i];
    return null;
  }

  // Split a sentence into known words (longest match first) — used to highlight example sentences.
  function tokenize(s) {
    var out = [], i = 0, maxLen = 6;
    while (i < s.length) {
      var hit = null;
      for (var L = Math.min(maxLen, s.length - i); L >= 1; L--) {
        var piece = s.substr(i, L);
        var w = byId[piece] || (L > 1 ? baseIndex()[piece] : null);
        if (w && (L > 1 || /[一-鿿。！？，]/.test(piece))) { hit = { text: piece, word: w }; break; }
      }
      if (!hit) hit = { text: s.charAt(i), word: null };
      // merge plain characters into the previous plain chunk
      var last = out[out.length - 1];
      if (!hit.word && last && !last.word && !/[。！？，]/.test(hit.text) && !/[。！？，]/.test(last.text)) last.text += hit.text;
      else out.push(hit);
      i += hit.text.length;
    }
    return out;
  }
  var _baseIdx = null;
  function baseIndex() {
    if (!_baseIdx) { _baseIdx = {}; all.forEach(function (w) { if (w.base) _baseIdx[w.base] = w; }); }
    return _baseIdx;
  }

  window.WordBank = {
    TOPICS: TOPICS,
    add: add,
    all: function () { return all; },
    get: function (id) { return byId[id]; },
    find: find,
    cardName: cardName,
    tokenize: tokenize,
    topic: function (t) { return TOPICS[t]; },
    // words he may see in games: only levels unlocked on 單字卡
    available: function (role) {
      var lv = Store.vocabLevel();
      return all.filter(function (w) { return w.level <= lv && (!role || w.role === role); });
    },
    unlocked: function (w) { return w && w.level <= Store.vocabLevel(); },
    toddler: function () { return all.filter(function (w) { return w.toddler; }); }
  };
})();
