/* =====================================================================
   看圖排句子 (Picture Sentences) — editable sentence list.
   Each sentence:
     scene:  emoji that show the picture
     orders: every accepted word order (first one = the "main" one).
             Every order must use exactly the same tiles.
     extra:  (Level 3+) one tile that does NOT belong in the sentence
   Tiles must be words from the word bank. A verb may be written with 在
   in front ("在飛"): it still uses the card for "飛".
   Level settings:
     colors: slots show role colors      guides: faint guide words in slots
     extra:  add the extra tile           needEnd: must finish with 。
   ===================================================================== */
window.SENTENCES = {
  levels: {
    1: {
      name: '誰 + 做什麼', colors: true, guides: true, extra: false,
      sentences: [
        { scene: '👶😴', orders: [['寶寶', '睡覺']] },
        { scene: '🐦☁️', orders: [['小鳥', '在飛']] },
        { scene: '🐟💧', orders: [['魚', '在游泳']] },
        { scene: '🐶💨', orders: [['小狗', '在跑步']] },
        { scene: '🐱💤', orders: [['貓咪', '在睡覺']] },
        { scene: '🐸🤸', orders: [['青蛙', '在跳']] },
        { scene: '👧😄', orders: [['妹妹', '在笑']] },
        { scene: '🧒😭', orders: [['弟弟', '在哭']] },
        { scene: '🐢🚶', orders: [['烏龜', '在走路']] },
        { scene: '👸💃', orders: [['公主', '在跳舞']] },
        { scene: '🦋🌸', orders: [['蝴蝶', '在飛']] },
        { scene: '🦆💦', orders: [['鴨子', '在游泳']] }
      ]
    },
    2: {
      name: '誰 + 做什麼 + 什麼', colors: true, guides: false, extra: false,
      sentences: [
        { scene: '🐶🦴', orders: [['小狗', '吃', '骨頭']] },
        { scene: '🐱🥛', orders: [['貓咪', '喝', '牛奶']] },
        { scene: '🐒🍌', orders: [['猴子', '吃', '香蕉']] },
        { scene: '🐰🥕', orders: [['兔子', '吃', '紅蘿蔔']] },
        { scene: '🙋⚽', orders: [['我', '踢', '足球']] },
        { scene: '👦🚲', orders: [['哥哥', '騎', '腳踏車']] },
        { scene: '👩🤗👶', orders: [['媽媽', '抱', '寶寶']] },
        { scene: '👧🧃', orders: [['妹妹', '喝', '果汁']] },
        { scene: '🐶🦋', orders: [['小狗', '追', '蝴蝶']] },
        { scene: '👨📖', orders: [['爸爸', '看', '書']] },
        { scene: '🐮🌿', orders: [['牛', '吃', '草']] },
        { scene: '🐘💧', orders: [['大象', '喝', '水']] }
      ]
    },
    3: {
      name: '沒有顏色 + 多一張', colors: false, guides: false, extra: true,
      sentences: [
        { scene: '🐭🧀', orders: [['老鼠', '吃', '起司']], extra: '汽車' },
        { scene: '🦆🍞', orders: [['鴨子', '吃', '麵包']], extra: '雨傘' },
        { scene: '🧒🧦', orders: [['弟弟', '穿', '襪子']], extra: '西瓜' },
        { scene: '👵🍜', orders: [['奶奶', '煮', '麵']], extra: '飛機' },
        { scene: '👴🍵', orders: [['爺爺', '喝', '茶']], extra: '球' },
        { scene: '👧🖍️🏠', orders: [['姊姊', '畫', '房子']], extra: '牛奶' },
        { scene: '🐼🎋', orders: [['熊貓', '吃', '竹子']], extra: '帽子' },
        { scene: '🙋🧱', orders: [['我', '玩', '積木']], extra: '魚' },
        { scene: '👨🫧🚗', orders: [['爸爸', '洗', '汽車']], extra: '蛋糕' },
        { scene: '👧🧸', orders: [['妹妹', '抱', '泰迪熊']], extra: '火車' },
        { scene: '👦🏀', orders: [['哥哥', '丟', '球']], extra: '蘋果' },
        { scene: '🐔🌽', orders: [['雞', '吃', '玉米']], extra: '床' }
      ]
    },
    4: {
      name: '加上「在哪裡」', colors: true, guides: false, extra: true,
      sentences: [
        { scene: '🦆💧', orders: [['鴨子', '在水裡', '游泳']], extra: '香蕉' },
        { scene: '🐱🛏️', orders: [['貓咪', '在床上', '睡覺']], extra: '公車' },
        { scene: '🙋🌳⚽', orders: [['我', '在公園', '踢', '足球']], extra: '牙刷' },
        { scene: '🐒🌳🍌', orders: [['猴子', '在樹上', '吃', '香蕉']], extra: '鞋子' },
        { scene: '👩🍳🍲', orders: [['媽媽', '在廚房', '煮', '湯']], extra: '風箏' },
        { scene: '🐦☁️', orders: [['小鳥', '在天上', '飛']], extra: '冰淇淋' },
        { scene: '🧒🛁', orders: [['弟弟', '在浴室', '洗澡']], extra: '汽車' },
        { scene: '🐑🌿', orders: [['羊', '在草地上', '吃', '草']], extra: '書' },
        { scene: '🐘🦁💧', orders: [['大象', '在動物園', '喝', '水']], extra: '襪子' },
        { scene: '👦🏖️🐚', orders: [['哥哥', '在海邊', '撿', '貝殼']], extra: '枕頭' },
        { scene: '👶🚗😴', orders: [['寶寶', '在車上', '睡覺']], extra: '蘋果' },
        { scene: '👴🚜🐔', orders: [['爺爺', '在農場', '餵', '雞']], extra: '雨傘' }
      ]
    },
    5: {
      name: '加上「什麼時候」和「。」', colors: true, guides: false, extra: true, needEnd: true,
      sentences: [
        { scene: '📅🍎', orders: [['今天', '我', '吃', '蘋果', '。'], ['我', '今天', '吃', '蘋果', '。']], extra: '鞋子' },
        { scene: '🌅🥛', orders: [['早上', '我', '喝', '牛奶', '。'], ['我', '早上', '喝', '牛奶', '。']], extra: '火車' },
        { scene: '🌙🐱🛏️', orders: [['晚上', '貓咪', '在床上', '睡覺', '。'], ['貓咪', '晚上', '在床上', '睡覺', '。']], extra: '香蕉' },
        { scene: '👨🫧🚗', orders: [['昨天', '爸爸', '洗', '汽車', '。'], ['爸爸', '昨天', '洗', '汽車', '。']], extra: '魚' },
        { scene: '🙋🚲', orders: [['明天', '我', '騎', '腳踏車', '。'], ['我', '明天', '騎', '腳踏車', '。']], extra: '牛奶' },
        { scene: '🕛🧒🥟', orders: [['中午', '弟弟', '吃', '水餃', '。'], ['弟弟', '中午', '吃', '水餃', '。']], extra: '球' },
        { scene: '🎂🙋🍰', orders: [['生日那天', '我', '吃', '蛋糕', '。'], ['我', '生日那天', '吃', '蛋糕', '。']], extra: '帽子' },
        { scene: '☔🐸', orders: [['下雨天', '青蛙', '在外面', '跳', '。'], ['青蛙', '下雨天', '在外面', '跳', '。']], extra: '冰箱' },
        { scene: '📅👦⚽', orders: [['今天', '哥哥', '在公園', '踢', '足球', '。'], ['哥哥', '今天', '在公園', '踢', '足球', '。']], extra: '床' },
        { scene: '🌙🙋⭐', orders: [['晚上', '我', '看', '星星', '。'], ['我', '晚上', '看', '星星', '。']], extra: '鍋子' },
        { scene: '🌅👵🐤', orders: [['早上', '奶奶', '餵', '小雞', '。'], ['奶奶', '早上', '餵', '小雞', '。']], extra: '飛機' }
      ]
    }
  },
  // spoken questions for empty slots (by role). {verb} is replaced by the verb in the sentence.
  slotQuestions: {
    who: '誰？', do: '做什麼？', what: '{verb}什麼？', where: '在哪裡？', when: '什麼時候？', end: '最後放什麼？'
  }
};
