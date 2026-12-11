/* =====================================================================
   點點看 (Tap and Learn) — busy pictures for the 寶寶區.
   Picture size is 160 × 100. Each object:
     word   a toddler word in the word bank (its emoji or art is drawn)
     x, y   center      size  picture size (hit area is a bit bigger)
     anim   tiny action: wag, toot, honk, bounce, fly, spin, swim, twinkle, flash, hop
   Keep objects apart so each is easy for small fingers to hit.
   ===================================================================== */
window.EXPLORE = {
  lines: {
    zh: { find: '{obj}在哪裡？', allFound: '全部找到了！', notThis: '這是{obj}。' },
    en: { find: 'Where is the {obj}?', allFound: 'You found them all!', notThis: 'This is the {obj}.' },
    ja: { find: '{obj}は どこ？', allFound: 'ぜんぶ みつけた！', notThis: 'これは {obj}。' }
  },
  pictures: [
    {
      id: 'road', name: '馬路', bg: 'road',
      objects: [
        { word: '公車', x: 34, y: 78, size: 20, anim: 'honk' },
        { word: '計程車', x: 80, y: 88, size: 16, anim: 'honk' },
        { word: '機車', x: 122, y: 78, size: 14, anim: 'honk' },
        { word: '紅綠燈', x: 148, y: 46, size: 16, anim: 'flash' },
        { word: '斑馬線', x: 140, y: 92, size: 14, anim: 'bounce' },
        { word: '腳踏車', x: 96, y: 58, size: 12, anim: 'hop' },
        { word: '警車', x: 16, y: 94, size: 12, anim: 'honk' },
        { word: '卡車', x: 66, y: 58, size: 14, anim: 'honk' }
      ]
    },
    {
      id: 'harbor', name: '港口', bg: 'harbor',
      objects: [
        { word: '渡輪', x: 110, y: 64, size: 22, anim: 'toot' },
        { word: '帆船', x: 70, y: 52, size: 16, anim: 'swim' },
        { word: '燈塔', x: 146, y: 36, size: 22, anim: 'flash' },
        { word: '海豚', x: 84, y: 82, size: 12, anim: 'hop' },
        { word: '魚', x: 132, y: 90, size: 10, anim: 'swim' },
        { word: '船', x: 24, y: 64, size: 16, anim: 'toot' },
        { word: '太陽', x: 28, y: 16, size: 14, anim: 'spin' },
        { word: '雲', x: 96, y: 18, size: 14, anim: 'swim' }
      ]
    },
    {
      id: 'park', name: '公園', bg: 'park',
      objects: [
        { word: '樹', x: 20, y: 56, size: 26, anim: 'wag' },
        { word: '溜滑梯', x: 130, y: 64, size: 30, anim: 'bounce' },
        { word: '盪鞦韆', x: 92, y: 58, size: 24, anim: 'wag' },
        { word: '小狗', x: 52, y: 86, size: 14, anim: 'wag' },
        { word: '球', x: 76, y: 92, size: 9, anim: 'hop' },
        { word: '蝴蝶', x: 60, y: 30, size: 10, anim: 'fly' },
        { word: '花', x: 108, y: 92, size: 10, anim: 'wag' },
        { word: '長椅', x: 48, y: 64, size: 18, anim: 'bounce' },
        { word: '小鳥', x: 124, y: 22, size: 10, anim: 'fly' }
      ]
    },
    {
      id: 'zoo', name: '動物園', bg: 'zoo',
      objects: [
        { word: '大象', x: 26, y: 68, size: 26, anim: 'wag' },
        { word: '長頸鹿', x: 66, y: 52, size: 28, anim: 'wag' },
        { word: '獅子', x: 104, y: 76, size: 18, anim: 'hop' },
        { word: '老虎', x: 140, y: 82, size: 16, anim: 'hop' },
        { word: '猴子', x: 120, y: 40, size: 14, anim: 'spin' },
        { word: '斑馬', x: 60, y: 86, size: 16, anim: 'hop' },
        { word: '企鵝', x: 132, y: 62, size: 12, anim: 'wag' },
        { word: '熊貓', x: 92, y: 52, size: 14, anim: 'bounce' }
      ]
    },
    {
      id: 'farm', name: '農場', bg: 'farm',
      objects: [
        { word: '牛', x: 24, y: 84, size: 20, anim: 'wag' },
        { word: '豬', x: 58, y: 90, size: 14, anim: 'hop' },
        { word: '羊', x: 86, y: 80, size: 14, anim: 'wag' },
        { word: '雞', x: 108, y: 92, size: 11, anim: 'hop' },
        { word: '馬', x: 66, y: 62, size: 18, anim: 'hop' },
        { word: '鴨子', x: 140, y: 88, size: 11, anim: 'swim' },
        { word: '小雞', x: 120, y: 80, size: 9, anim: 'hop' },
        { word: '房子', x: 130, y: 52, size: 14, anim: 'bounce' }
      ]
    },
    {
      id: 'kitchen', name: '廚房', bg: 'kitchen',
      objects: [
        { word: '冰箱', x: 136, y: 54, size: 40, anim: 'bounce' },
        { word: '鍋子', x: 26, y: 56, size: 18, anim: 'hop' },
        { word: '碗', x: 54, y: 60, size: 12, anim: 'spin' },
        { word: '湯匙', x: 72, y: 62, size: 10, anim: 'wag' },
        { word: '杯子', x: 94, y: 58, size: 14, anim: 'hop' },
        { word: '蘋果', x: 30, y: 84, size: 12, anim: 'spin' },
        { word: '麵包', x: 58, y: 86, size: 12, anim: 'hop' },
        { word: '蛋', x: 84, y: 88, size: 10, anim: 'wag' },
        { word: '牛奶', x: 108, y: 86, size: 12, anim: 'hop' }
      ]
    },
    {
      id: 'bedroom', name: '臥室', bg: 'bedroom',
      objects: [
        { word: '床', x: 32, y: 74, size: 34, anim: 'bounce' },
        { word: '枕頭', x: 22, y: 56, size: 14, anim: 'wag' },
        { word: '檯燈', x: 128, y: 52, size: 20, anim: 'flash' },
        { word: '泰迪熊', x: 70, y: 84, size: 14, anim: 'hop' },
        { word: '書', x: 104, y: 88, size: 10, anim: 'wag' },
        { word: '時鐘', x: 120, y: 20, size: 12, anim: 'wag' },
        { word: '窗戶', x: 84, y: 26, size: 16, anim: 'flash' },
        { word: '拖鞋', x: 142, y: 92, size: 9, anim: 'hop' }
      ]
    },
    {
      id: 'beach', name: '海邊', bg: 'beach',
      objects: [
        { word: '太陽', x: 30, y: 16, size: 14, anim: 'spin' },
        { word: '海', x: 120, y: 54, size: 16, anim: 'swim' },
        { word: '貝殼', x: 30, y: 88, size: 10, anim: 'wag' },
        { word: '螃蟹', x: 66, y: 92, size: 12, anim: 'hop' },
        { word: '章魚', x: 92, y: 62, size: 12, anim: 'swim' },
        { word: '帆船', x: 140, y: 40, size: 14, anim: 'swim' },
        { word: '球', x: 106, y: 86, size: 10, anim: 'hop' },
        { word: '雨傘', x: 140, y: 80, size: 16, anim: 'wag' }
      ]
    },
    {
      id: 'sky', name: '天空', bg: 'sky',
      objects: [
        { word: '飛機', x: 34, y: 30, size: 18, anim: 'fly' },
        { word: '直升機', x: 120, y: 44, size: 16, anim: 'spin' },
        { word: '熱氣球', x: 80, y: 50, size: 22, anim: 'fly' },
        { word: '雲', x: 60, y: 16, size: 14, anim: 'swim' },
        { word: '太陽', x: 132, y: 16, size: 14, anim: 'spin' },
        { word: '小鳥', x: 26, y: 70, size: 10, anim: 'fly' },
        { word: '彩虹', x: 130, y: 82, size: 18, anim: 'twinkle' },
        { word: '風箏', x: 72, y: 86, size: 12, anim: 'fly' }
      ]
    },
    {
      id: 'night', name: '夜晚', bg: 'night',
      objects: [
        { word: '月亮', x: 128, y: 20, size: 18, anim: 'twinkle' },
        { word: '星星', x: 40, y: 18, size: 10, anim: 'twinkle' },
        { word: '貓頭鷹', x: 30, y: 54, size: 14, anim: 'wag' },
        { word: '房子', x: 96, y: 74, size: 22, anim: 'flash' },
        { word: '貓咪', x: 130, y: 86, size: 12, anim: 'wag' },
        { word: '樹', x: 54, y: 70, size: 22, anim: 'wag' },
        { word: '火箭', x: 80, y: 30, size: 14, anim: 'fly' }
      ]
    }
  ]
};
