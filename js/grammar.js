/* =====================================================================
   Grammar — rule-based sentence checker for 自由造句 (offline, no AI).

   Grammar.check(tokens) — tokens: [{ word, role }] in sentence order.
     role is the tile's role in the sentence: who | do | what | where | when | end
     (an animal or person placed after the verb is used as 什麼).
   Returns {
     ok:     true when the sentence is built correctly,
     code:   short id of the FIRST problem (see HINTS),
     hint:   one gentle spoken hint,
     index:  which token to wiggle (-1 = none: wiggle the tray row `row`),
     row:    role whose tray row should wiggle when a tile is missing,
     stars:  1 for 誰+做什麼, +1 什麼, +1 在哪裡, +1 什麼時候, +1 ending with 。
     silly:  true for silly-but-correct sentences (小狗喝蘋果)
   }
   Correct order:  [什麼時候] 誰 [什麼時候] [在哪裡] 做什麼 [什麼] [。]
   Grammar.fromText(['我','踢','足球','。']) builds tokens from word-bank words.
   ===================================================================== */
(function () {
  var LABEL = { who: '誰', do: '做什麼', what: '什麼', where: '在哪裡', when: '什麼時候', end: '。' };
  var HINTS = {
    empty: '先放一個「誰」吧！',
    noWho: '是誰呢？',
    noDo: '在做什麼呢？',
    twoWho: '只要一個「誰」就好喔！',
    twoDo: '只要一個「做什麼」就好喔！',
    twoMore: '「{role}」只要一個就好喔！',
    endLast: '「。」要放在最後面喔！',
    whoFirst: '「誰」要放在前面喔！',
    whereBeforeDo: '「在哪裡」要放在做什麼前面喔！',
    whereAfterWho: '「在哪裡」要放在「誰」後面喔！',
    whenFront: '「什麼時候」要放在前面喔！',
    whenBeforeWhere: '「什麼時候」要放在「在哪裡」前面喔！',
    whatAfterDo: '「什麼」要放在做什麼後面喔！',
    needObj: '{verb}什麼呢？',
    noObj: '「{verb}」後面不用放東西喔！'
  };
  // places that are funny for anyone to be in
  var SILLY_PLACES = ['在月亮上', '在冰箱裡', '在雲上'];

  function fail(code, index, row, vars) {
    var h = HINTS[code];
    if (vars) for (var k in vars) h = h.replace('{' + k + '}', vars[k]);
    return { ok: false, code: code, hint: h, index: index, row: row || null, stars: 0, silly: false };
  }

  function check(tokens) {
    if (!tokens || !tokens.length) return fail('empty', -1, 'who');
    var pos = { who: [], do: [], what: [], where: [], when: [], end: [] };
    // "我 追 小狗": an animal/person after 誰 + 做什麼 is the 什麼 of the sentence
    var seenWho = false, seenDo = false;
    tokens = tokens.map(function (t) {
      var r = t.role;
      if (r === 'who' && seenWho && seenDo) r = 'what';
      if (r === 'who') seenWho = true;
      if (r === 'do') seenDo = true;
      return { word: t.word, role: r };
    });
    tokens.forEach(function (t, i) { if (pos[t.role]) pos[t.role].push(i); });

    if (!pos.who.length) return fail('noWho', -1, 'who');
    if (!pos.do.length) return fail('noDo', -1, 'do');
    if (pos.who.length > 1) return fail('twoWho', pos.who[1]);
    if (pos.do.length > 1) return fail('twoDo', pos.do[1]);
    var opt = ['what', 'where', 'when', 'end'];
    for (var o = 0; o < opt.length; o++) {
      if (pos[opt[o]].length > 1) return fail('twoMore', pos[opt[o]][1], null, { role: LABEL[opt[o]] });
    }
    if (pos.end.length && pos.end[0] !== tokens.length - 1) return fail('endLast', pos.end[0]);

    var iWho = pos.who[0], iDo = pos.do[0];
    var iWhat = pos.what.length ? pos.what[0] : -1;
    var iWhere = pos.where.length ? pos.where[0] : -1;
    var iWhen = pos.when.length ? pos.when[0] : -1;
    var verb = tokens[iDo].word;

    if (iWho > iDo) return fail('whoFirst', iWho);
    if (iWhen >= 0 && iWhen > iDo) return fail('whenFront', iWhen);
    if (iWhere >= 0 && iWhere > iDo) return fail('whereBeforeDo', iWhere);
    if (iWhere >= 0 && iWhere < iWho) return fail('whereAfterWho', iWhere);
    if (iWhen >= 0 && iWhere >= 0 && iWhen > iWhere) return fail('whenBeforeWhere', iWhen);
    if (iWhat >= 0 && iWhat < iDo) return fail('whatAfterDo', iWhat);

    if (verb.needsObject && iWhat < 0) return fail('needObj', iDo, 'what', { verb: verb.zh });
    if (verb.noObject && iWhat >= 0) return fail('noObj', iWhat, null, { verb: verb.zh });

    var stars = 1 + (iWhat >= 0 ? 1 : 0) + (iWhere >= 0 ? 1 : 0) + (iWhen >= 0 ? 1 : 0) + (pos.end.length ? 1 : 0);
    return {
      ok: true, code: 'ok', hint: '', index: -1, row: null, stars: stars,
      silly: isSilly(tokens[iWho].word, verb, iWhat >= 0 ? tokens[iWhat].word : null, iWhere >= 0 ? tokens[iWhere].word : null)
    };
  }

  // Silly-but-grammatical: only used for a giggle, never to reject.
  function isSilly(who, verb, what, where) {
    if (where && SILLY_PLACES.indexOf(where.zh) >= 0) return true;
    if (verb.human && who.category === 'animal') return true;
    if (what && verb.objects) {
      if (verb.objects.indexOf(what.category) >= 0) return false;
      // animals eating grass / bamboo / leaves is normal
      if (verb.objects.indexOf('food') >= 0 && what.category === 'nature' && who.category === 'animal') return false;
      return true;
    }
    return false;
  }

  // Build tokens from words. An animal/person after the verb is used as 什麼.
  function fromText(list) {
    var seenDo = false;
    return list.map(function (zh) {
      var w = WordBank.find(zh);
      if (!w) throw new Error('Unknown word: ' + zh);
      var role = w.role;
      if (role === 'do') seenDo = true;
      else if (role === 'who' && seenDo) role = 'what';
      return { word: w, role: role };
    });
  }

  window.Grammar = { check: check, fromText: fromText, HINTS: HINTS, LABEL: LABEL, isSilly: isSilly };
})();
