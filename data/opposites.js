/* =====================================================================
   比一比 (Opposites) — contrast pairs for the 寶寶區.
   Each pair has two sides, a and b. Each side has:
     word   the contrast word (in the word bank, Level 1 怎麼樣)
     lines  spoken lines per language (zh / en / ja):
              teach  said while its picture wiggles   ("這個大！")
              ask    the question                       ("哪一個比較大？")
              right  after the right tap                ("對！這個比較大！")
              other  said when this side is tapped by mistake ("這個是小的喔～")
              hint   ⏱️ Challenge: said about the right picture ("這個比較大喔！")
   items: pictures for the pair. `kind` picks how it is drawn
          (see js/modes/opposites.js → DRAW): size, stretch, tall, count,
          fill, move, combo, door, light, dirty, scale.
   Lines are built by small helpers below; write a full `lines` object
   instead to change any sentence.
   ===================================================================== */
(function () {
  // standard lines: "這個大！" / "哪一個比較大？" …
  function zhCompare(w) {
    return { teach: '這個' + w + '！', ask: '哪一個比較' + w + '？', right: '對！這個比較' + w + '！', other: '這個是' + w + '的喔～', hint: '這個比較' + w + '喔！' };
  }
  // state lines: "這個是開的！" / "哪一個是開的？"
  function zhState(w) {
    return { teach: '這個是' + w + '的！', ask: '哪一個是' + w + '的？', right: '對！這個是' + w + '的！', other: '這個是' + w + '的喔～', hint: '這個才是' + w + '的喔！' };
  }
  function en(adj, comp) {
    comp = comp || adj;
    return { teach: 'This one is ' + adj + '!', ask: 'Which one is ' + comp + '?', right: 'Yes! This one is ' + comp + '!', other: 'This one is ' + adj + '!', hint: 'This one is ' + comp + '!' };
  }
  function ja(adj) {
    return { teach: 'これは ' + adj + '！', ask: 'どっちが ' + adj + '？', right: 'そう！こっちが ' + adj + '！', other: 'これは ' + adj + ' よ〜', hint: 'こっちが ' + adj + ' よ！' };
  }
  function side(word, zh, enL, jaL) { return { word: word, lines: { zh: zh, en: enL, ja: jaL } }; }

  window.OPPOSITES = {
    stages: [
      { stage: 1, icon: '🐘' },
      { stage: 2, icon: '🦒' },
      { stage: 3, icon: '🍓' },
      { stage: 4, icon: '🐇' }
    ],
    pairs: [
      {
        id: 'big-small', stage: 1,
        a: side('大', zhCompare('大'), en('big', 'bigger'), ja('おおきい')),
        b: side('小', zhCompare('小'), en('small', 'smaller'), ja('ちいさい')),
        items: ['🐘', '🐶', '🍎', '⚽', '🚗', '🐻', '🎈', '🦆'].map(function (e) {
          return { kind: 'size', emoji: e, a: { scale: 1 }, b: { scale: 0.42 } };
        })
      },
      {
        id: 'long-short', stage: 2,
        a: side('長', zhCompare('長'), en('long', 'longer'), ja('ながい')),
        b: side('短', zhCompare('短'), en('short', 'shorter'), ja('みじかい')),
        items: ['pencil', 'snake', 'train', 'scarf', 'ruler'].map(function (d) {
          return { kind: 'stretch', draw: d, a: { len: 1 }, b: { len: 0.38 } };
        })
      },
      {
        id: 'tall-short', stage: 2,
        a: side('高', zhCompare('高'), en('tall', 'taller'), ja('たかい')),
        b: side('矮', zhCompare('矮'), en('short', 'shorter'), ja('ひくい')),
        items: ['tower', 'tree', 'giraffe', 'building'].map(function (d) {
          return { kind: 'tall', draw: d, a: { h: 1 }, b: { h: 0.4 } };
        })
      },
      {
        id: 'many-few', stage: 3,
        a: side('多', zhCompare('多'),
          { teach: 'This one has a lot!', ask: 'Which one has more?', right: 'Yes! This one has more!', other: 'This one has a lot!', hint: 'This one has more!' },
          ja('おおい')),
        b: side('少', zhCompare('少'),
          { teach: 'This one has a few!', ask: 'Which one has fewer?', right: 'Yes! This one has fewer!', other: 'This one has a few!', hint: 'This one has fewer!' },
          ja('すくない')),
        items: [
          { kind: 'count', emoji: '🍓', holder: 'plate', a: { n: 6 }, b: { n: 1 } },
          { kind: 'count', emoji: '🍎', holder: 'tree', a: { n: 6 }, b: { n: 1 } },
          { kind: 'count', emoji: '🎈', holder: 'none', a: { n: 5 }, b: { n: 1 } },
          { kind: 'count', emoji: '🐟', holder: 'bowl', a: { n: 5 }, b: { n: 1 } }
        ]
      },
      {
        id: 'full-empty', stage: 3,
        a: side('滿', zhState('滿'), en('full'), ja('いっぱい')),
        b: side('空', zhState('空'), en('empty'), ja('からっぽ')),
        items: [
          { kind: 'fill', draw: 'cup', a: { fill: 1 }, b: { fill: 0 } },
          { kind: 'fill', draw: 'basket', a: { fill: 1 }, b: { fill: 0 } },
          { kind: 'fill', draw: 'jar', a: { fill: 1 }, b: { fill: 0 } }
        ]
      },
      {
        id: 'fast-slow', stage: 4,
        a: side('快', zhCompare('快'), en('fast', 'faster'), ja('はやい')),
        b: side('慢', zhCompare('慢'), en('slow', 'slower'), ja('おそい')),
        items: [
          { kind: 'move', a: { emoji: '🐇', dur: 1.3 }, b: { emoji: '🐢', dur: 7 } },
          { kind: 'move', a: { emoji: '🚗', dur: 1.1 }, b: { emoji: '🚗', dur: 6 } },
          { kind: 'move', a: { emoji: '🐆', dur: 1.2 }, b: { emoji: '🐌', dur: 8 } }
        ]
      },
      {
        id: 'hot-cold', stage: 4,
        a: side('熱', zhCompare('熱'), en('hot', 'hotter'), ja('あつい')),
        b: side('冷', zhCompare('冷'), en('cold', 'colder'), ja('つめたい')),
        items: [
          { kind: 'combo', a: { emoji: '🍲', steam: true }, b: { emoji: '🧊', frost: true } },
          { kind: 'combo', a: { emoji: '☀️', glow: true }, b: { emoji: '⛄', snow: true } },
          { kind: 'combo', a: { emoji: '🍵', steam: true }, b: { emoji: '🍦', frost: true } }
        ]
      },
      {
        id: 'open-closed', stage: 4,
        a: side('開', zhState('開'), en('open'), ja('あいている')),
        b: side('關', zhState('關'), en('closed'), ja('しまっている')),
        items: [
          { kind: 'door', a: { open: true }, b: { open: false } },
          { kind: 'light', a: { on: true }, b: { on: false } }
        ]
      },
      {
        id: 'clean-dirty', stage: 4,
        a: side('乾淨', zhCompare('乾淨'), en('clean', 'cleaner'), ja('きれい')),
        b: side('髒', zhCompare('髒'), en('dirty', 'dirtier'), ja('きたない')),
        items: [
          { kind: 'dirty', emoji: '🐶', a: { dirty: false }, b: { dirty: true } },
          { kind: 'dirty', emoji: '👕', a: { dirty: false }, b: { dirty: true } },
          { kind: 'dirty', emoji: '🐷', a: { dirty: false }, b: { dirty: true } }
        ]
      },
      {
        id: 'heavy-light', stage: 4,
        a: side('重', zhCompare('重'), en('heavy', 'heavier'), ja('おもい')),
        b: side('輕', zhCompare('輕'), en('light', 'lighter'), ja('かるい')),
        items: [
          { kind: 'scale', a: { emoji: '🪨' }, b: { emoji: '🪶' } },
          { kind: 'scale', a: { emoji: '🍉' }, b: { emoji: '🎈' } },
          { kind: 'scale', a: { emoji: '🐘' }, b: { emoji: '🐭' } }
        ]
      }
    ],
    // general lines for the whole game
    ui: {
      zh: { great: '好棒！', again: '再玩一次！', countdown: ['3', '2', '1', '開始！'], timeUp: '時間到！', result: '你答對了 {n} 題！好棒！', record: '新紀錄！' },
      en: { great: 'Great job!', again: 'Play again!', countdown: ['3', '2', '1', 'Go!'], timeUp: "Time's up!", result: 'You got {n} right! Great job!', record: 'New record!' },
      ja: { great: 'すごいね！', again: 'もういっかい！', countdown: ['さん', 'に', 'いち', 'スタート！'], timeUp: 'じかん ぎれ！', result: '{n}もん せいかい！すごいね！', record: 'しんきろく！' }
    }
  };
})();
