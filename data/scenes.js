/* =====================================================================
   放對地方 (Where Does It Go?) — scenes for the 寶寶區.
   Picture size is 160 × 100. Each scene:
     bg, pieces   drawing (see js/core/scene.js)
     spots        target places:
                    word   place word in the word bank (桌子)
                    pos    position word (上面 / 裡面 / 下面 / 旁邊), or '' with custom lines
                    zone   [x, y, w, h] glowing drop area
                    at     [x, y] where a right object lands
                    right  objects that belong there
                    react  what happens when it is right: steam, hearts, sparkle, bubbles, notes, zzz
                    lines  (optional) custom spoken lines per language, using {obj}
     wrong        objects that clearly do NOT belong (for the silly reactions)
     positions    Stage 4: one object, one place, different position words
   Spoken lines are built from the templates in `lines` (per language).
   {obj} {place} {pos} are filled from the word bank (zh / en / ja).
   ===================================================================== */
window.SCENES = {
  lines: {
    zh: {
      ask: '什麼東西可以放在{place}{pos}？',
      right: '對！{obj}放在{place}{pos}！',
      wrong: '{obj}不能放在{place}{pos}啦！',
      sort: '這些東西要放在哪裡呢？',
      posAsk: '把{obj}放在{place}{pos}！',
      posWrong: '這是{place}{pos}喔！再試一次～',
      done: '全部放好了！好棒！'
    },
    en: {
      ask: 'What goes {pos} the {place}?',
      right: 'Yes! The {obj} goes {pos} the {place}!',
      wrong: "The {obj} can't go {pos} the {place}! Silly!",
      sort: 'Where do these go?',
      posAsk: 'Put the {obj} {pos} the {place}!',
      posWrong: 'That is {pos} the {place}! Try again!',
      done: 'All done! Great job!'
    },
    ja: {
      ask: '{place}の {pos}に なにを おく？',
      right: 'そう！{obj}は {place}の {pos}！',
      wrong: '{obj}は {place}には おけないよ〜！',
      sort: 'どこに おくのかな？',
      posAsk: '{obj}を {place}の {pos}に おいてね！',
      posWrong: 'そこは {place}の {pos}だよ！もういっかい！',
      done: 'ぜんぶ できた！すごいね！'
    }
  },
  // position words in each language
  pos: {
    '上面': { en: 'on', ja: 'うえ' },
    '裡面': { en: 'in', ja: 'なか' },
    '下面': { en: 'under', ja: 'した' },
    '旁邊': { en: 'next to', ja: 'となり' }
  },
  scenes: [
    {
      id: 'kitchen', name: '廚房', icon: '🍳', bg: 'kitchen',
      pieces: [['img', 'art/things/table.svg', 14, 34, 64, 60], ['img', 'art/things/fridge.svg', 98, 18, 52, 76]],
      spots: [
        { word: '桌子', pos: '上面', zone: [16, 26, 60, 22], at: [46, 38], right: ['麵包', '碗', '蛋糕'], react: 'steam' },
        { word: '冰箱', pos: '裡面', zone: [104, 22, 40, 68], at: [124, 52], right: ['牛奶', '西瓜', '冰淇淋'], react: 'sparkle' }
      ],
      wrong: ['汽車', '大象', '腳踏車', '床'],
      positions: [
        { obj: '貓咪', spot: '桌子', options: [{ pos: '上面', zone: [16, 22, 60, 24], at: [46, 36] }, { pos: '下面', zone: [26, 56, 40, 34], at: [46, 78] }] }
      ]
    },
    {
      id: 'bedroom', name: '臥室', icon: '🛏️', bg: 'bedroom',
      pieces: [['rect', 8, 60, 64, 18, '#C9B8E8', 4], ['rect', 8, 52, 8, 34, '#B39DDB', 2], ['rect', 64, 56, 8, 30, '#B39DDB', 2],
        ['img', 'art/things/closet.svg', 80, 14, 40, 66], ['img', 'art/things/toybox.svg', 120, 56, 36, 36]],
      spots: [
        { word: '床', pos: '上面', zone: [8, 40, 64, 24], at: [40, 54], right: ['枕頭', '泰迪熊'], react: 'zzz' },
        { word: '衣櫃', pos: '裡面', zone: [84, 18, 32, 58], at: [100, 46], right: ['衣服', '褲子', '裙子'], react: 'sparkle' },
        { word: '玩具箱', pos: '裡面', zone: [122, 56, 32, 32], at: [138, 70], right: ['球', '積木'], react: 'notes' }
      ],
      wrong: ['魚', '公車', '西瓜', '牛'],
      positions: [
        { obj: '小狗', spot: '床', options: [{ pos: '上面', zone: [8, 38, 64, 22], at: [40, 52] }, { pos: '下面', zone: [16, 78, 48, 18], at: [40, 88] }] },
        { obj: '球', spot: '玩具箱', options: [{ pos: '裡面', zone: [122, 56, 32, 32], at: [138, 70] }, { pos: '旁邊', zone: [96, 70, 24, 24], at: [108, 84] }] }
      ]
    },
    {
      id: 'bathroom', name: '浴室', icon: '🛁', bg: 'bathroom',
      pieces: [['emoji', '🛁', 46, 70, 44], ['img', 'art/things/sink.svg', 100, 30, 44, 44]],
      spots: [
        { word: '浴缸', pos: '裡面', zone: [18, 54, 56, 30], at: [46, 64], right: ['鴨子', '寶寶'], react: 'bubbles' },
        { word: '洗手台', pos: '上面', zone: [100, 28, 44, 22], at: [122, 40], right: ['牙刷', '肥皂'], react: 'bubbles' }
      ],
      wrong: ['披薩', '書', '火車', '獅子'],
      positions: [
        { obj: '鴨子', spot: '浴缸', options: [{ pos: '裡面', zone: [18, 54, 56, 30], at: [46, 64] }, { pos: '旁邊', zone: [76, 66, 22, 26], at: [86, 80] }] }
      ]
    },
    {
      id: 'park', name: '公園', icon: '🌳', bg: 'park',
      pieces: [['img', 'art/things/slide.svg', 94, 30, 56, 60], ['tree', 30, 64, 1.4]],
      spots: [
        { word: '草地', pos: '上面', zone: [8, 72, 78, 24], at: [48, 84], right: ['小狗', '兔子', '球'], react: 'hearts' },
        { word: '溜滑梯', pos: '上面', zone: [96, 30, 52, 36], at: [118, 44], right: ['小朋友'], react: 'hearts' }
      ],
      wrong: ['冰箱', '床', '浴缸', '電視']
    },
    {
      id: 'farm', name: '農場', icon: '🚜', bg: 'farm',
      pieces: [['ellipse', 40, 84, 30, 10, '#9CCBE6']],
      spots: [
        { word: '池塘', pos: '裡面', zone: [10, 72, 60, 24], at: [40, 82], right: ['鴨子', '魚', '青蛙'], react: 'bubbles' },
        { word: '草地', pos: '上面', zone: [84, 66, 70, 30], at: [118, 82], right: ['牛', '羊', '馬'], react: 'hearts' }
      ],
      wrong: ['電視', '汽車', '蛋糕', '椅子']
    },
    {
      id: 'beach', name: '海邊', icon: '🏖️', bg: 'beach',
      pieces: [],
      spots: [
        { word: '沙灘', pos: '上面', zone: [6, 74, 76, 24], at: [44, 86], right: ['貝殼', '螃蟹'], react: 'sparkle' },
        { word: '海', pos: '裡面', zone: [88, 46, 68, 24], at: [122, 58], right: ['魚', '章魚', '海豚'], react: 'bubbles' }
      ],
      wrong: ['床', '冰箱', '電視', '獅子']
    },
    {
      id: 'sky', name: '天空', icon: '☁️', bg: 'sky',
      pieces: [['cloud', 80, 36, 2.6]],
      spots: [
        {
          word: '雲', pos: '', zone: [40, 14, 80, 40], at: [80, 34], right: ['飛機', '小鳥', '熱氣球', '直升機'], react: 'sparkle',
          lines: {
            zh: { ask: '什麼東西可以在天上飛？', right: '對！{obj}在天上飛！', wrong: '{obj}不會飛啦！' },
            en: { ask: 'What can fly in the sky?', right: 'Yes! The {obj} flies in the sky!', wrong: "The {obj} can't fly! Silly!" },
            ja: { ask: 'そらを とべるのは どれ？', right: 'そう！{obj}は そらを とぶ！', wrong: '{obj}は とべないよ〜！' }
          }
        }
      ],
      wrong: ['豬', '公車', '房子', '大象']
    },
    {
      id: 'road', name: '馬路', icon: '🛣️', bg: 'road',
      pieces: [],
      spots: [
        { word: '馬路', pos: '上面', zone: [10, 70, 140, 28], at: [80, 82], right: ['汽車', '公車', '計程車', '機車'], react: 'sparkle' }
      ],
      wrong: ['床', '魚', '浴缸', '鯨魚']
    },
    {
      id: 'bag', name: '書包', icon: '🎒', bg: 'bag',
      pieces: [],
      spots: [
        { word: '書包', pos: '裡面', zone: [34, 34, 92, 56], at: [80, 62], right: ['書', '鉛筆', '鉛筆盒'], react: 'sparkle' }
      ],
      wrong: ['西瓜', '小狗', '冰淇淋', '魚']
    },
    {
      id: 'dining', name: '餐桌', icon: '🍽️', bg: 'table',
      pieces: [['emoji', '🍽️', 50, 64, 40], ['img', 'art/things/cup.svg', 98, 36, 36, 40]],
      spots: [
        { word: '盤子', pos: '上面', zone: [28, 44, 44, 38], at: [50, 62], right: ['水餃', '蛋糕', '披薩'], react: 'steam' },
        { word: '杯子', pos: '裡面', zone: [96, 34, 40, 44], at: [116, 54], right: ['牛奶', '果汁', '水'], react: 'sparkle' }
      ],
      wrong: ['鞋子', '襪子', '積木', '青蛙']
    }
  ]
};
