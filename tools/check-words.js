#!/usr/bin/env node
/* =====================================================================
   Word bank checker.   Run:  node tools/check-words.js
   - duplicate words / duplicate card names
   - missing fields (meaning, example, en, ja, role, topic ...)
   - Simplified Chinese characters (all text must be Traditional)
   - every word used by the games exists in the bank
     (sentences.js, freebuild.js, opposites.js, scenes.js, explore.js)
   - 點點看 objects must be toddler words
   - word counts per level / role / toddler
   Exits with code 1 if there are errors.
   ===================================================================== */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { window: {}, console, Store: { vocabLevel: () => 4 } };
ctx.window = ctx;
vm.createContext(ctx);
function load(f) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) return false;
  vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f });
  return true;
}
const warn = [];
ctx.console = { log: console.log, error: console.error, warn: (...a) => warn.push(a.join(' ')) };
['data/words.js', 'data/words-level1.js', 'data/words-level2.js', 'data/words-level3.js', 'data/words-level4.js', 'data/words-more.js'].forEach(load);
const WB = ctx.WordBank;
const all = WB.all();
const errors = [...warn];

// Simplified-only characters that should never appear in Taiwan Traditional text.
const SIMPLIFIED = '们这说话时间学车东边见电长门开关问题风鱼鸟马龙爱样为个国对过还没吗么书买卖头发谁师饿热亲爷鸡鸭猪狮虾蚁蜡笔纸灯视脑机飞气云级课读写认识语听讲请谢让给红绿蓝黄颜圆园广场厅厨卫杂乱戏剧乐欢动运进远树节药医双观现实际将带帮应该当从众体养华汉区县岁岛层楼桥鹅鹰虫网罗伞盖钟钱银铅铁锅镜钥针线绳结经绕统练习冲决净凉减准几凤处备复奋妈姐妇孙宝宠尝尘帅归并庄庆库废异弯张弹强录忆怀态怜总恶惊惯战扑扫扬扰抢护报拥择挂挡挤挥捡换据摇摄敌数断无旧显晒晓晕术杀权条来极构枪标栏检毕汤沟泪泼泽洁洒浅济浓涂涨渐湿满滚滩灭灵灾炉点烂烛烟烧牵独猎献环画疗疯痒瘦盐监盘着矿码确礼离种积称稳穷竞筑签简类紧纪约纤纯纷纹组细织终绍绘络绝继续维绵综缓编缘缝缩罚羡联聪肠肤肿胀胆胜胶脏脸艺芦苏苹荣莱获营萝虑虽蚂蜗补袜装规览觉计订训议讯记许论设访证评诉词译试诗诚诞询详误调谈贝负贡财责败货质购贵费贴资赏赢赶跃践车轨转轮软轻载较辆辈达迁违连迟适选递遗邮邻酱释钉钓钢铃铺链销锁错锤镇闪闭闯闲闷闹闻阅队阳阴阶陆险隐难雾顶项顺须顾顿预领频飘饥饭饮饱饼饺馆馒驾验骑骗鲜鲨鲸鸽麦齐齿龟叶历';
const simpSet = new Set(Array.from(SIMPLIFIED));
function simpCheck(where, text) {
  const bad = Array.from(String(text || '')).filter(c => simpSet.has(c));
  if (bad.length) errors.push(`Simplified character(s) ${[...new Set(bad)].join('')} in ${where}: ${text}`);
}

// ---- words ----
const FIELDS = ['zh', 'role', 'category', 'topic', 'en', 'ja', 'meaning', 'example'];
const ROLES = ['who', 'do', 'what', 'where', 'when', 'how', 'next', 'end'];
const cardNames = {};
all.forEach(w => {
  FIELDS.forEach(f => { if (!w[f] || !String(w[f]).trim()) errors.push(`Missing ${f}: ${w.zh}`); });
  if (!ROLES.includes(w.role)) errors.push(`Unknown role "${w.role}": ${w.zh}`);
  if (!WB.TOPICS[w.topic]) errors.push(`Unknown topic "${w.topic}": ${w.zh}`);
  if (w.role === 'do' && !(w.needsObject || w.noObject || w.optionalObject)) errors.push(`Verb without O/N/P flag: ${w.zh}`);
  if (/[ぁ-んァ-ン]/.test(w.ja) === false) errors.push(`Japanese should be kana: ${w.zh} → ${w.ja}`);
  if (w.art && !fs.existsSync(path.join(root, w.art))) errors.push(`Missing art file ${w.art}: ${w.zh}`);
  ['zh', 'meaning', 'example', 'base'].forEach(f => simpCheck(`${w.zh}.${f}`, w[f]));
  const cn = WB.cardName(w);
  if (cardNames[cn]) errors.push(`Two cards show the same name "${cn}": ${cardNames[cn]} / ${w.zh}`);
  cardNames[cn] = w.zh;
  if (w.example && w.role !== 'end' && w.example.indexOf(WB.cardName(w)) < 0 && w.example.indexOf(w.zh) < 0 &&
      !(w.zh.charAt(0) === '在' && w.example.indexOf(w.zh.slice(1)) >= 0)) {
    errors.push(`Example does not contain the word: ${w.zh} → ${w.example}`);
  }
});

// ---- game data must use words from the bank ----
function need(where, zh, opts) {
  const w = WB.find(zh);
  if (!w) { errors.push(`${where}: "${zh}" is not in the word bank`); return null; }
  if (opts && opts.toddler && !w.toddler) errors.push(`${where}: "${zh}" must be a toddler word (flag T)`);
  if (opts && opts.level && w.level > opts.level) errors.push(`${where}: "${zh}" is Level ${w.level}, expected ≤ ${opts.level}`);
  return w;
}
const report = [];
if (load('data/sentences.js')) {
  const S = ctx.SENTENCES;
  Object.keys(S.levels).forEach(lv => {
    const list = S.levels[lv].sentences;
    if (list.length < 10) errors.push(`sentences.js level ${lv} has only ${list.length} sentences`);
    list.forEach((s, i) => {
      s.orders.forEach(o => o.forEach(t => need(`sentences L${lv} #${i + 1}`, t)));
      if (s.extra) need(`sentences L${lv} #${i + 1} extra`, s.extra);
      const base = s.orders[0].slice().sort().join('|');
      s.orders.forEach(o => { if (o.slice().sort().join('|') !== base) errors.push(`sentences L${lv} #${i + 1}: accepted orders use different tiles`); });
      s.orders.forEach(o => simpCheck(`sentences L${lv}`, o.join('')));
      if (s.extra && s.orders[0].indexOf(s.extra) >= 0) errors.push(`sentences L${lv} #${i + 1}: extra tile "${s.extra}" is also in the sentence`);
    });
    report.push(`sentences.js level ${lv}: ${list.length} sentences`);
  });
}
if (load('data/freebuild.js')) {
  const F = ctx.FREEBUILD;
  if (F.pictures.length < 50) errors.push(`freebuild.js has only ${F.pictures.length} pictures`);
  F.pictures.forEach(p => Object.keys(p.words).forEach(r => p.words[r].forEach(z => {
    const w = need(`freebuild ${p.name}`, z);
    if (w && w.role !== r && !(r === 'what' && w.role === 'who')) errors.push(`freebuild ${p.name}: "${z}" is role ${w.role}, listed under ${r}`);
  })));
  F.general.forEach(z => need('freebuild general', z));
  const ids = {}; F.pictures.forEach(p => { if (ids[p.id]) errors.push(`freebuild: duplicate picture id ${p.id}`); ids[p.id] = 1; });
  F.pictures.forEach(p => ['who', 'do', 'what'].forEach(r => { if (!(p.words[r] || []).length) errors.push(`freebuild ${p.name}: no ${r} words`); }));
  report.push(`freebuild.js: ${F.pictures.length} pictures`);
}
if (load('data/opposites.js')) {
  const O = ctx.OPPOSITES;
  O.pairs.forEach(p => { need(`opposites ${p.id}`, p.a.word); need(`opposites ${p.id}`, p.b.word); });
  report.push(`opposites.js: ${O.pairs.length} pairs`);
}
if (load('data/scenes.js')) {
  const SC = ctx.SCENES;
  if (SC.scenes.length < 10) errors.push(`scenes.js has only ${SC.scenes.length} scenes`);
  SC.scenes.forEach(s => {
    s.spots.forEach(sp => {
      need(`scenes ${s.name} spot`, sp.word, { level: 1 });
      if (sp.pos) need(`scenes ${s.name} position`, sp.pos, { level: 1 });
      sp.right.forEach(z => need(`scenes ${s.name} right`, z, { level: 1 }));
    });
    (s.wrong || []).forEach(z => need(`scenes ${s.name} wrong`, z, { level: 1 }));
  });
  report.push(`scenes.js: ${SC.scenes.length} scenes`);
}
if (load('data/explore.js')) {
  const E = ctx.EXPLORE;
  if (E.pictures.length < 10) errors.push(`explore.js has only ${E.pictures.length} pictures`);
  E.pictures.forEach(p => {
    if (p.objects.length < 6 || p.objects.length > 10) errors.push(`explore ${p.name}: ${p.objects.length} objects (want 6–10)`);
    p.objects.forEach(o => need(`explore ${p.name}`, o.word, { toddler: true }));
  });
  report.push(`explore.js: ${E.pictures.length} pictures`);
}

// ---- counts ----
console.log('\nWord counts');
let total = 0;
[1, 2, 3, 4].forEach(lv => {
  const ws = all.filter(w => w.level === lv);
  total += ws.length;
  const byRole = ROLES.map(r => `${r}:${ws.filter(w => w.role === r).length}`).join('  ');
  console.log(`  Level ${lv}: ${String(ws.length).padStart(4)}   ${byRole}`);
});
console.log(`  Total:   ${total}`);
console.log(`  Toddler: ${all.filter(w => w.toddler).length}`);
console.log(`  No emoji (plain card or art): ${all.filter(w => !w.emoji).length}`);
report.forEach(r => console.log('  ' + r));

if (errors.length) {
  console.log(`\n${errors.length} problem(s):`);
  errors.forEach(e => console.log('  ✗ ' + e));
  process.exit(1);
} else {
  console.log('\n✓ No problems found.');
}
