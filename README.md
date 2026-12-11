# 句子小達人 (Sentence Builder Chinese)

An iPad web game that teaches a young child who reads Traditional Chinese to build sentences:
**誰 + 做什麼 + 什麼**, then **在哪裡** and **什麼時候**. It starts guided and ends fully free.

Plain HTML, CSS and JavaScript. There are no frameworks and no build step, so it runs straight from GitHub Pages.

**Play:** https://rsiuasia.github.io/Sentence-Builder-Chinese/

On the iPad, open the link in Safari, tap Share, then **Add to Home Screen**. The icon is named "句子小達人".
Tap **▶️ 開始** once each time the game starts: iPadOS only lets a page speak after a tap.

## Modes

| Mode | What it does |
|---|---|
| 🖼️ 看圖排句子 Picture Sentences | Put word tiles in order to describe a picture. 10 levels, from 3-word sentences up to short stories with 「，」「。」, 因為…所以… and 然後. Answer slots start empty. Rounds of 5, hints, more than one accepted order. |
| ✏️ 自由造句 Free Build | Build any sentence about one of 60 pictures. 🖼️ 換一張圖 draws from a shuffled stack, so no picture repeats until all 60 have been shown. A rule-based checker gives gentle hints; a finished sentence gets a 0–100 score with tips on what to add next, and is saved to the Sentence Book. |
| 🎨 故事白板 Story Whiteboard | A lined board for longer stories: drawer with 8 role tabs, 🎲 ideas, undo, erase, save, 📸 photo to share, and 🏆 打分數: a 0–100 story score (correct sentences, complete sentences, length, joining words, describing words, punctuation) with up to 3 tips. |
| 📚 單字卡 Word Cards | About 1,216 words in 41 topics, all open. Filter by 全部 or by level ⭐–⭐⭐⭐⭐. Each card has Chinese, English and Japanese voices, an example sentence and favorites. |
| 📒 我的句子本 Sentence Book | Saved sentences and stories, newest first. Tap one to hear it. |
| 🧸 寶寶區 Little Kids area | For a 2–3-year-old sibling: ⚖️ 比一比 (opposites, with a ⏱️ challenge), 🏠 放對地方 (where does it go?), 📚 寶寶單字卡 (picture cards) and 👆 點點看 (tap and learn). |

Every page except the menu has a ↩️ back button (top left) that goes to the page before.
🏠 Home asks "要回家嗎？" with big ✅ / ❌ buttons. 🚪 Exit closes the page or shows a goodbye screen; inside 寶寶區 it needs a 2-second press, so a toddler can't leave by accident.

## Parent controls

- **寶寶區 main page → 🇹🇼 / 🇺🇸 / 🇯🇵 (top centre):** choose the 寶寶區 language. Inside a 寶寶區 game, 🌐 does the same with a 2-second press.
- **Sentence Book → 🧹 清除 (2-second press):** clear the current tab.
- **`js/config.js`:** round sizes, speech speed, preferred voices, challenge lengths, and the "silly sentence" giggle on/off.

## Parent pages (not linked from the game)

- `vocab-review.html`: the whole word bank in a table. Filter by role, topic, level or 寶寶 words, search, sort by column, and ⚠️ list words with missing fields.
- `tests.html`: runs the Free Build grammar checker on good and bad sentences and shows pass/fail.
- `node tools/check-words.js`: command-line check of the word bank and all game data. It checks for duplicates, missing fields, bad roles and topics, verb flags, Simplified characters, examples that don't contain their word, and game data that uses unknown or locked words.

## Project layout

```
index.html            loads everything (order matters: core → data → modes)
css/theme.css         ALL colors, fonts, radii, shadows (retune the look here)
css/core.css          buttons, tiles, cards, dialogs, celebrations, animations
css/homeexit.css      reusable Home/Exit component (with js/core/homeexit.js)
css/modes/*.css       one file per mode
js/config.js          settings a parent may change
js/core/              store, speech, sound, ui, drag, scene (SVG pictures), homeexit, app (router)
js/grammar.js         rule-based sentence checker (Free Build)
js/score.js           0–100 scores and tips for sentences and stories
js/modes/*.js         one file per mode; each calls App.register(id, {...})
data/words*.js        the shared word bank, split into words-level1..4.js and words-more.js (10 extra topics)
data/sentences.js     Picture Sentences          data/freebuild.js   Free Build pictures
data/opposites.js     比一比 pairs                data/scenes.js      放對地方 scenes
data/explore.js       點點看 pictures
art/things/*.svg      a few drawn objects (used where no emoji fits)
audio/                optional recordings (see audio/audio-map.js)
fonts/                self-hosted Huninn fallback font (SIL Open Font License)
icons/                Home Screen icons (the mascot 小栗, an original hedgehog)
```

## Adding content

**Words.** Add a row to `data/words-levelN.js`:

```js
["小狗","🐶","who","animal","動物","dog","いぬ","犬","會汪汪叫的動物。","小狗在公園跑。","T"]
// zh, emoji, role, category, topic, en, ja (kana), jaKanji, meaning, example, flags
```

- **Roles:** `who do what where when how next end`.
- **Flags:** `T` toddler word · `O` / `N` / `P` verb needs / never takes / may take an object · `H` people-only verb · `o=food,drink` objects that make sense · `b=公園` base word for place phrases like 在公園 · `x=🍎🚒🍓` things in a color · `art=path.svg` custom picture.
- Leave the emoji `''` if no emoji clearly shows the word; the card then shows a simple role picture.
- After editing, run `node tools/check-words.js`.

**Other content:**

- **Picture Sentences:** add `{ scene: '🐶🦴', orders: [['小狗','吃','骨頭']] }` to a level in `data/sentences.js`. List every accepted order, and make every tile a word-bank word.
- **Free Build pictures:** add an entry to `data/freebuild.js`. It needs a background from `js/core/scene.js`, emoji pieces at x/y in a 160×100 picture, and tray words per role.
- **寶寶區:**
  - `data/opposites.js`: pairs and their pictures.
  - `data/scenes.js`: places, drop zones and right/silly objects.
  - `data/explore.js`: objects with x, y, size and a tiny action. Every object must be a toddler (`T`) word.
- **Recorded audio:** put files in `audio/` and map them in `audio/audio-map.js`, e.g. `'zh:小狗': 'audio/zh/dog.mp3'`. A mapped file is played instead of the synthesized voice.

## Grammar rules (Free Build)

Correct order: `[什麼時候] 誰 [什麼時候] [在哪裡] 做什麼 [什麼] [。]`

**Problems.** The checker reports only the first problem, with one spoken hint and a wiggle:

- Missing 誰 or 做什麼.
- Two 誰 or two 做什麼, or two of any other role.
- 。 is not last.
- 誰 comes after the verb.
- 在哪裡 comes after the verb or before 誰.
- 什麼時候 comes after the verb or after 在哪裡.
- 什麼 comes before the verb.
- A verb that needs an object has none ("踢什麼呢？").
- A verb that takes no object has one.

**Special cases:**

- A person or animal placed after the verb is treated as 什麼, as in 我 抱 小狗.
- **Stars:** 1 for 誰 + 做什麼, plus one each for 什麼, 在哪裡, 什麼時候 and ending with 。
- **Silly but correct** sentences get a giggle and "好好笑的句子！", never a rejection. Examples: 小狗 開車 (a people-only verb), 小狗 喝 蘋果 (an object that doesn't fit), 我 在冰箱裡 睡覺. Turn this off with `sillyReaction` in `js/config.js`.

## Voices

Speech uses the iPad's voices:

- **Chinese:** zh-TW, preferring 美佳 (Meijia).
- **English:** en-US.
- **Japanese:** ja-JP, preferring Kyoko.

If a language has no voice on the device, its 🔊 button is hidden and 寶寶區 falls back to Chinese.
Better voices can be downloaded in iPad **Settings → Accessibility → Spoken Content → Voices**.

## Notes

- **Progress:** stars, unlocked levels, favorites, the Sentence Book and best scores are kept in `localStorage` on the device.
- **No zooming or text selection:** pinch zoom, double-tap zoom, text selection and long-press callouts are blocked so little fingers don't get stuck.
- **Reduced motion:** with Reduce Motion on, decorative motion stops. The 快/慢 pictures still move, because the motion is the lesson.
- **Original art:** all characters, scenes and art are original. Emoji are drawn by the device.
