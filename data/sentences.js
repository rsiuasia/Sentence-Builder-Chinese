/* =====================================================================
   看圖排句子 (Picture Sentences) — editable sentence list.
   Each sentence:
     scene:  emoji that show the picture
     orders: every accepted word order (first one = the "main" one).
             Every order must use exactly the same tiles.
     extra:  (Level 3+) one tile that does NOT belong in the sentence
   Tiles must be words from the word bank. A verb may be written with 在
   in front ("在飛"): it still uses the card for "飛".
   Level settings (answer slots are always empty, no guide words):
     colors: slots are tinted with role colors
     extra:  add the extra tile           needEnd: must finish with 。
   Levels 8–10 have two or three parts joined by ， and 然後 / 因為…所以… /
   首先…接著…最後…; a 誰-word right after a verb counts as 什麼.
   ===================================================================== */
window.SENTENCES = {
  levels: {
    1: {
      name: '誰 + 做什麼', colors: true, extra: false,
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
      name: '誰 + 做什麼 + 什麼', colors: true, extra: false,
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
      name: '沒有顏色 + 多一張', colors: false, extra: true,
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
      name: '加上「在哪裡」', colors: true, extra: true,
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
      name: '加上「什麼時候」和「。」', colors: true, extra: true, needEnd: true,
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
    },
    6: {
      name: '加上「怎麼樣」', colors: true, extra: true, needEnd: true,
      sentences: [
        { scene: '🐶⚽', orders: [['小狗', '追', '大大的', '球', '。']], extra: '床' },
        { scene: '👧🍰', orders: [['妹妹', '吃', '甜甜的', '蛋糕', '。']], extra: '鞋子' },
        { scene: '🐱🥛', orders: [['貓咪', '喝', '冰冰的', '牛奶', '。']], extra: '帽子' },
        { scene: '👦🎈', orders: [['哥哥', '拿', '粉紅色的', '氣球', '。']], extra: '魚' },
        { scene: '👶🧸', orders: [['寶寶', '抱', '毛茸茸的', '泰迪熊', '。']], extra: '公車' },
        { scene: '👵🍲', orders: [['奶奶', '煮', '熱熱的', '湯', '。']], extra: '雨傘' },
        { scene: '🧒🍋', orders: [['弟弟', '吃', '酸酸的', '檸檬', '。']], extra: '椅子' },
        { scene: '🐒🍌', orders: [['猴子', '吃', '長長的', '香蕉', '。']], extra: '書' },
        { scene: '👩🌸', orders: [['媽媽', '聞', '香香的', '花', '。']], extra: '火車' },
        { scene: '👨🍉', orders: [['爸爸', '切', '圓圓的', '西瓜', '。']], extra: '襪子' },
        { scene: '🙋⭐', orders: [['我', '看', '亮晶晶的', '星星', '。']], extra: '鍋子' },
        { scene: '👧👗', orders: [['姊姊', '穿', '漂亮的', '裙子', '。']], extra: '足球' }
      ]
    },
    7: {
      name: '全部放進去', colors: false, extra: true, needEnd: true,
      sentences: [
        { scene: '🌅🙋⚽', orders: [['早上', '我', '在公園', '踢', '大大的', '足球', '。'], ['我', '早上', '在公園', '踢', '大大的', '足球', '。']], extra: '牙刷' },
        { scene: '🌙👵🍲', orders: [['晚上', '奶奶', '在廚房', '煮', '熱熱的', '湯', '。'], ['奶奶', '晚上', '在廚房', '煮', '熱熱的', '湯', '。']], extra: '腳踏車' },
        { scene: '☀️👦🐚', orders: [['今天', '哥哥', '在海邊', '撿', '漂亮的', '貝殼', '。'], ['哥哥', '今天', '在海邊', '撿', '漂亮的', '貝殼', '。']], extra: '枕頭' },
        { scene: '🕛🐒🍌', orders: [['中午', '猴子', '在樹上', '吃', '長長的', '香蕉', '。'], ['猴子', '中午', '在樹上', '吃', '長長的', '香蕉', '。']], extra: '鞋子' },
        { scene: '📅👧🖍️☀️', orders: [['昨天', '妹妹', '在房間', '畫', '圓圓的', '太陽', '。'], ['妹妹', '昨天', '在房間', '畫', '圓圓的', '太陽', '。']], extra: '火車' },
        { scene: '🎂🙋🍰', orders: [['生日那天', '我', '在家裡', '吃', '甜甜的', '蛋糕', '。'], ['我', '生日那天', '在家裡', '吃', '甜甜的', '蛋糕', '。']], extra: '雨傘' },
        { scene: '☔🦆🍞', orders: [['下雨天', '鴨子', '在水裡', '吃', '軟軟的', '麵包', '。'], ['鴨子', '下雨天', '在水裡', '吃', '軟軟的', '麵包', '。']], extra: '帽子' },
        { scene: '🌅👴🐤', orders: [['早上', '爺爺', '在農場', '餵', '可愛的', '小雞', '。'], ['爺爺', '早上', '在農場', '餵', '可愛的', '小雞', '。']], extra: '電視' },
        { scene: '🌙🐱🛏️', orders: [['晚上', '貓咪', '在床上', '抱', '軟軟的', '枕頭', '。'], ['貓咪', '晚上', '在床上', '抱', '軟軟的', '枕頭', '。']], extra: '西瓜' },
        { scene: '📅👨🚗', orders: [['明天', '爸爸', '在外面', '洗', '大大的', '汽車', '。'], ['爸爸', '明天', '在外面', '洗', '大大的', '汽車', '。']], extra: '蛋糕' },
        { scene: '📅👧📖', orders: [['每天', '姊姊', '在學校', '讀', '好玩的', '書', '。'], ['姊姊', '每天', '在學校', '讀', '好玩的', '書', '。']], extra: '冰箱' }
      ]
    },
    8: {
      name: '兩件事：然後', colors: true, extra: true, needEnd: true,
      sentences: [
        { scene: '🙋🪥🍞', orders: [['我', '刷牙', '，', '然後', '吃', '麵包', '。']], extra: '球' },
        { scene: '👦⚽💧', orders: [['哥哥', '踢', '足球', '，', '然後', '喝', '水', '。']], extra: '床' },
        { scene: '👧🛁😴', orders: [['妹妹', '洗澡', '，', '然後', '睡覺', '。']], extra: '汽車' },
        { scene: '👩🍉🍲', orders: [['媽媽', '買', '西瓜', '，', '然後', '煮', '湯', '。']], extra: '鞋子' },
        { scene: '🐶⚽🤕', orders: [['小狗', '追', '球', '，', '然後', '跌倒', '。']], extra: '書' },
        { scene: '🧒⏰👕', orders: [['弟弟', '起床', '，', '然後', '穿', '衣服', '。']], extra: '蛋糕' },
        { scene: '👨🚗😌', orders: [['爸爸', '洗', '汽車', '，', '然後', '休息', '。']], extra: '牛奶' },
        { scene: '👧🌸🎵', orders: [['姊姊', '畫', '花', '，', '然後', '唱', '歌', '。']], extra: '火車' },
        { scene: '🐱🥛😴', orders: [['貓咪', '喝', '牛奶', '，', '然後', '睡覺', '。']], extra: '雨傘' },
        { scene: '👴🌱💧', orders: [['爺爺', '種', '花', '，', '然後', '澆水', '。']], extra: '帽子' },
        { scene: '👶🍮😄', orders: [['寶寶', '吃', '布丁', '，', '然後', '笑', '。']], extra: '椅子' },
        { scene: '🧒🧱👏', orders: [['小朋友', '堆', '積木', '，', '然後', '拍手', '。']], extra: '魚' }
      ]
    },
    9: {
      name: '因為…所以…', colors: false, extra: true, needEnd: true,
      sentences: [
        { scene: '🌧️🙋📖', orders: [['因為', '下雨', '，', '所以', '我', '在家裡', '看', '書', '。']], extra: '汽車' },
        { scene: '❄️🧒🧢', orders: [['因為', '下雪', '，', '所以', '弟弟', '戴', '帽子', '。']], extra: '西瓜' },
        { scene: '👶😭👩🎵', orders: [['因為', '寶寶', '哭', '，', '所以', '媽媽', '唱', '歌', '。']], extra: '鞋子' },
        { scene: '🧒🤕👩', orders: [['因為', '弟弟', '跌倒', '，', '所以', '媽媽', '幫忙', '。']], extra: '蛋糕' },
        { scene: '👧🎤🙋👏', orders: [['因為', '姊姊', '唱', '歌', '，', '所以', '我', '拍手', '。']], extra: '枕頭' },
        { scene: '🐒🌳🐦', orders: [['因為', '猴子', '爬', '樹', '，', '所以', '小鳥', '飛', '。']], extra: '牙刷' },
        { scene: '🌧️👨☂️', orders: [['因為', '下雨', '，', '所以', '爸爸', '拿', '雨傘', '。']], extra: '球' },
        { scene: '👵🍪👏', orders: [['因為', '奶奶', '烤', '餅乾', '，', '所以', '小朋友', '拍手', '。']], extra: '電視' },
        { scene: '👩🍜👨🥣', orders: [['因為', '媽媽', '煮', '麵', '，', '所以', '爸爸', '洗', '碗', '。']], extra: '風箏' },
        { scene: '❄️🧒⛄', orders: [['因為', '下雪', '，', '所以', '小朋友', '堆', '雪', '。']], extra: '牛奶' },
        { scene: '🐶🔊👶', orders: [['因為', '小狗', '叫', '，', '所以', '寶寶', '起床', '。']], extra: '書' }
      ]
    },
    10: {
      name: '說一個小故事', colors: false, extra: true, needEnd: true,
      sentences: [
        { scene: '🪥🍞👟', orders: [['首先', '我', '刷牙', '，', '接著', '吃', '麵包', '，', '最後', '穿', '鞋子', '。']], extra: '汽車' },
        { scene: '🐶🦋🤕', orders: [['有一天', '小狗', '在公園', '追', '蝴蝶', '，', '結果', '跌倒', '。']], extra: '雨傘' },
        { scene: '👩🍅🔪🍲', orders: [['首先', '媽媽', '洗', '番茄', '，', '接著', '切', '番茄', '，', '最後', '煮', '湯', '。']], extra: '鞋子' },
        { scene: '🐦🌳🎵🌧️', orders: [['有一天', '小鳥', '在樹上', '唱', '歌', '，', '突然', '下雨', '。']], extra: '床' },
        { scene: '🌅🧒🪥🥚', orders: [['早上', '弟弟', '起床', '，', '接著', '刷牙', '，', '然後', '吃', '蛋', '。']], extra: '火車' },
        { scene: '🌙👧📖💡😴', orders: [['晚上', '姊姊', '在房間', '看', '書', '，', '然後', '關上', '燈', '，', '最後', '睡覺', '。']], extra: '西瓜' },
        { scene: '👨🎣🌧️', orders: [['週末', '爸爸', '在河邊', '釣魚', '，', '可是', '下雨', '。']], extra: '蛋糕' },
        { scene: '🌧️👦🧱🎵', orders: [['因為', '下雨', '，', '所以', '哥哥', '在家裡', '玩', '積木', '，', '還有', '唱', '歌', '。']], extra: '帽子' },
        { scene: '👴🌱💧😌', orders: [['首先', '爺爺', '種', '花', '，', '接著', '澆水', '，', '最後', '休息', '。']], extra: '球' },
        { scene: '🦕🌲❄️', orders: [['有一天', '恐龍', '在森林裡', '散步', '，', '突然', '下雪', '。']], extra: '牙刷' },
        { scene: '👵🍪🙋', orders: [['今天', '奶奶', '在廚房', '烤', '餅乾', '，', '然後', '我', '吃', '餅乾', '。']], extra: '枕頭' },
        { scene: '👶🥛⚽😴', orders: [['首先', '寶寶', '喝', '牛奶', '，', '接著', '玩', '球', '，', '最後', '睡覺', '。']], extra: '電視' }
      ]
    }
  },
  // spoken questions for empty slots (by role). {verb} is replaced by the verb in the sentence.
  slotQuestions: {
    who: '誰？', do: '做什麼？', what: '{verb}什麼？', where: '在哪裡？', when: '什麼時候？',
    how: '怎麼樣的？', next: '接下來呢？', end: '放什麼標點符號？'
  }
};
