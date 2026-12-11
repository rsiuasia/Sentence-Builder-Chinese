/* =====================================================================
   Score — a 0–100 score with gentle tips, for a Free Build sentence and
   for a Story Whiteboard story. Rule-based (uses js/grammar.js).

   Score.sentence(tokens, res, examples)  → { score, good: [...], tips: [...] }
     tokens: [{word, role}], res: Grammar.check(tokens) (must be ok),
     examples: { where: '在公園', when: '今天', what: '球' } words to suggest
   Score.story(lines)                     → { score, good, tips, parts }
     lines: [[word, word, …], …] (word-bank words, one array per board line)
   Score.panel(result) → DOM block (big score, ✅ done well, 💡 to improve)
   Score.say(result)   → speaks the score and the first tip
   ===================================================================== */
(function () {
  var h = function () { return UI.h.apply(null, arguments); };

  /* ---------------- one sentence (自由造句) ---------------- */
  function sentence(tokens, res, ex) {
    ex = ex || {};
    var has = {};
    var seenDo = false, verb = null;
    tokens.forEach(function (t) {
      var r = t.role;
      if (r === 'who' && seenDo) r = 'what';
      if (r === 'do') { seenDo = true; verb = t.word; }
      has[r] = true;
    });
    var noObj = verb && verb.noObject;
    var score = 40, good = ['✅ 有「誰」和「做什麼」'], tips = [];
    if (has.what || noObj) { score += 15; if (has.what) good.push('✅ 有「什麼」'); }
    else tips.push('加上「什麼」：' + verb.zh + '什麼呢？' + (ex.what ? '像是「' + ex.what + '」' : ''));
    if (has.where) { score += 15; good.push('✅ 有「在哪裡」'); }
    else tips.push('加上「在哪裡」' + (ex.where ? '，像是「' + ex.where + '」' : '') + '。');
    if (has.when) { score += 15; good.push('✅ 有「什麼時候」'); }
    else tips.push('加上「什麼時候」' + (ex.when ? '，像是「' + ex.when + '」' : '') + '。');
    if (has.end) { score += 15; good.push('✅ 最後有「。」'); }
    else tips.push('句子最後記得放「。」喔！');
    if (!tips.length) tips.push('每個部分都有了！下次到「故事白板」寫一個故事吧！');
    return { score: score, good: good, tips: tips };
  }

  /* ---------------- a story (故事白板) ---------------- */
  // Split the board into clauses at 。！？， and joiners (然後…), and at line ends.
  function clauses(lines) {
    var out = [], joiners = 0, how = 0;
    lines.forEach(function (line, li) {
      var cur = null;
      function start(extra) { cur = { tokens: [], line: li + 1, mark: false, joined: false, afterComma: false }; if (extra) for (var k in extra) cur[k] = extra[k]; }
      function push() { if (cur && cur.tokens.length) out.push(cur); }
      start();
      line.forEach(function (w) {
        if (!w) return;
        if (w.role === 'end') {
          if (w.zh !== '，') cur.mark = true;
          push(); start({ afterComma: w.zh === '，' });
        } else if (w.role === 'next') {
          joiners++;
          if (cur.tokens.some(function (t) { return t.role === 'do'; })) { push(); start(); }
          cur.joined = true;
        } else {
          if (w.role === 'how') how++;
          cur.tokens.push({ word: w, role: w.role });
        }
      });
      push();
    });
    return { list: out, joiners: joiners, how: how };
  }

  function story(lines) {
    var C = clauses(lines), list = C.list;
    if (!list.length) return { score: 0, good: [], tips: ['先在白板上寫一個故事吧！'], parts: [] };
    var okN = 0, rich = 0, firstBad = null, prevWho = null, marked = 0, ends = 0;
    list.forEach(function (c, i) {
      var toks = c.tokens.filter(function (t) { return ['who', 'do', 'what', 'where', 'when'].indexOf(t.role) >= 0; });
      var res = Grammar.check(toks);
      // "我刷牙，然後吃麵包": a joined clause may share the 誰 of the clause before it
      if (!res.ok && res.code === 'noWho' && prevWho && (c.joined || c.afterComma) && toks.some(function (t) { return t.role === 'do'; })) {
        res = Grammar.check([{ word: prevWho, role: 'who' }].concat(toks));
      }
      var who = toks.filter(function (t) { return t.role === 'who'; })[0];
      if (who) prevWho = who.word;
      if (res.ok) {
        okN++;
        var seenDo = false, p = 0, hasWhat = false, verb = null;
        toks.forEach(function (t) {
          var r = t.role;
          if (r === 'who' && seenDo) r = 'what';
          if (r === 'do') { seenDo = true; verb = t.word; }
          if (r === 'what') hasWhat = true;
          if (r === 'where' || r === 'when') p++;
        });
        if (hasWhat || (verb && verb.noObject)) p++;
        rich += p;
      } else if (!firstBad) firstBad = { line: c.line, hint: res.hint };
      // a sentence ends at a mark, or at the end of its line
      var next = list[i + 1];
      if (c.mark || !next || next.line !== c.line) { ends++; if (c.mark) marked++; }
    });
    var n = list.length;
    var parts = [
      { key: 'right', label: '句子說對了', got: Math.round(40 * okN / n), max: 40 },
      { key: 'rich', label: '句子很完整', got: Math.round(20 * Math.min(1, (okN ? rich / okN : 0) / 1.5)), max: 20 },
      { key: 'long', label: '故事夠長', got: n >= 4 ? 15 : n === 3 ? 12 : n === 2 ? 8 : 4, max: 15 },
      { key: 'join', label: '會用連接的字', got: C.joiners >= 2 ? 10 : C.joiners === 1 ? 6 : 0, max: 10 },
      { key: 'how', label: '會用形容的字', got: C.how >= 2 ? 10 : C.how === 1 ? 6 : 0, max: 10 },
      { key: 'mark', label: '有標點符號', got: Math.round(5 * (ends ? marked / ends : 0)), max: 5 }
    ];
    var TIP = {
      right: firstBad ? '第' + firstBad.line + '行：' + firstBad.hint : '',
      rich: '有的句子可以加上「什麼」「在哪裡」或「什麼時候」，故事會更清楚。',
      long: '再多寫一兩句，故事會更長、更好聽！',
      join: C.joiners ? '用得好！再多用一個「後來」或「最後」，故事會更連貫。' : '試試用「然後」「後來」「最後」把句子連起來。',
      how: C.how ? '很好！再多加一個「怎麼樣」的字，故事會更生動。' : '加上「怎麼樣」的字，像是「大大的」「香香的」，故事會更有趣。',
      mark: '每一句最後記得放「。」喔！'
    };
    var score = 0, good = [], tips = [];
    parts.forEach(function (p) { score += p.got; if (p.got >= p.max) good.push('✅ ' + p.label); });
    parts.slice().sort(function (a, b) { return (b.max - b.got) - (a.max - a.got); }).forEach(function (p) {
      if (p.got < p.max && TIP[p.key] && tips.length < 3) tips.push(TIP[p.key]);
    });
    if (!tips.length) tips.push('太厲害了！這是一個很棒的故事！');
    return { score: score, good: good, tips: tips, parts: parts };
  }

  /* ---------------- showing it ---------------- */
  function medal(n) { return n >= 90 ? '🏆' : n >= 75 ? '🥇' : n >= 60 ? '🥈' : '🌱'; }

  function panel(r) {
    var box = h('div', { class: 'score-box' },
      h('div', { class: 'score-num' }, medal(r.score) + ' ', h('b', null, String(r.score)), ' 分'));
    if (r.parts && r.parts.length) {
      var bars = h('div', { class: 'score-parts' });
      r.parts.forEach(function (p) {
        bars.appendChild(h('div', { class: 'score-part' },
          h('span', { class: 'sp-label' }, p.label),
          h('span', { class: 'sp-bar' }, h('i', { style: { width: (p.got / p.max * 100) + '%' } })),
          h('span', { class: 'sp-num' }, p.got + '/' + p.max)));
      });
      box.appendChild(bars);
    } else if (r.good.length) {
      box.appendChild(h('div', { class: 'score-good' }, r.good.map(function (g) { return h('div', null, g); })));
    }
    if (r.tips.length) {
      box.appendChild(h('div', { class: 'score-tips' },
        h('div', { class: 'score-tips-title' }, r.score >= 100 ? '🌟 太棒了' : '💡 可以更好'),
        r.tips.map(function (t) {
          var b = h('button', { class: 'score-tip' }, t);
          b.onclick = function () { Speech.sayNow(t.replace(/[「」]/g, '')); };
          return b;
        })));
    }
    return box;
  }

  function say(r) {
    var t = '你得到' + r.score + '分！' + (r.tips[0] || '');
    return Speech.say(t.replace(/[「」]/g, ''));
  }

  window.Score = { sentence: sentence, story: story, clauses: clauses, panel: panel, say: say };
})();
