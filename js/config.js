/* =====================================================================
   App settings a parent may want to change.
   ===================================================================== */
window.CONFIG = {
  // Free Build: giggle + "好好笑的句子！" for silly-but-grammatical sentences.
  sillyReaction: true,

  // Speech
  speechRate: { zh: 0.82, en: 0.85, ja: 0.85 },   // slightly slow for a young child
  speechPitch: 1.12,                               // friendly
  preferredVoices: {
    zh: ['Meijia', '美佳'],
    en: ['Samantha', 'Karen', 'Daniel'],
    ja: ['Kyoko', 'O-ren', 'Otoya']
  },

  // Picture Sentences: sentences per round
  pictureRoundSize: 5,

  // Word Cards: share of a level's cards to open before the next level unlocks
  cardsUnlockShare: 0.8,
  cardsPageSize: 36,

  // 寶寶區
  babyRoundSize: 6,          // 比一比 questions per round
  placeRoundSize: 6,         // 放對地方 scenes per round
  babyStageRounds: 2,        // rounds to finish before the next stage unlocks
  exploreFindUnlock: 3,      // 點點看: pictures to finish before 🔍 找找看 unlocks

  // ⏱️ Challenge durations (add more objects to offer more buttons)
  challengeDurations: [
    { seconds: 60, icon: '⏳' },
    { seconds: 120, icon: '⏳⏳' }
  ],
  challengeChimeAt: 10,      // soft chime when this many seconds are left
  challengeCounterIcon: '🍎'
};
