/* =====================================================================
   Speech — Web Speech API with an optional recorded-audio layer.
   Speech.say(text, lang)   → Promise (resolves when finished)
   Speech.has(lang)         → true if a voice for 'zh' | 'en' | 'ja' exists
   Speech.stop()
   Recorded audio: put files in /audio and list them in audio/audio-map.js
   (window.AUDIO_MAP = { 'zh:小狗': 'audio/zh/dog.mp3' }). A listed file is
   played instead of the synthesized voice.
   ===================================================================== */
(function () {
  var synth = window.speechSynthesis;
  var voices = { zh: null, en: null, ja: null };
  var langCodes = { zh: 'zh-TW', en: 'en-US', ja: 'ja-JP' };
  var currentAudio = null;
  var token = 0;   // bumps on stop() so pending promises resolve and chains end

  function pick(list, lang) {
    var prefs = (CONFIG.preferredVoices[lang] || []);
    var code = langCodes[lang];
    var cands = list.filter(function (v) { return v.lang && v.lang.replace('_', '-').toLowerCase().indexOf(code.toLowerCase()) === 0; });
    if (lang === 'zh' && !cands.length) {
      // fall back to any Chinese voice (prefer Taiwan, then Hong Kong, then others)
      cands = list.filter(function (v) { return /^zh|^cmn/i.test(v.lang); });
      cands.sort(function (a, b) { return score(b) - score(a); });
    }
    if (lang === 'en' && !cands.length) cands = list.filter(function (v) { return /^en/i.test(v.lang); });
    for (var i = 0; i < prefs.length; i++) {
      var p = cands.filter(function (v) { return v.name.indexOf(prefs[i]) >= 0; })[0];
      if (p) return p;
    }
    return cands[0] || null;
  }
  function score(v) { return /TW/i.test(v.lang) ? 3 : /HK/i.test(v.lang) ? 2 : 1; }

  function loadVoices() {
    if (!synth) return;
    var list = synth.getVoices() || [];
    if (!list.length) return;
    voices.zh = pick(list, 'zh');
    voices.en = pick(list, 'en');
    voices.ja = pick(list, 'ja');
    document.dispatchEvent(new CustomEvent('voiceschanged-app'));
  }
  if (synth) {
    loadVoices();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices);
    else synth.onvoiceschanged = loadVoices;
  }

  function playFile(src, my) {
    return new Promise(function (res) {
      var a = new Audio(src);
      currentAudio = a;
      a.onended = a.onerror = function () { res(); };
      a.play().catch(function () { res(); });
      setTimeout(res, 15000);
    });
  }

  function say(text, lang) {
    lang = lang || 'zh';
    text = String(text || '').replace(/[🤭😆✨]/gu, '').trim();
    if (!text) return Promise.resolve();
    var my = token;
    var map = window.AUDIO_MAP || {};
    if (map[lang + ':' + text]) return playFile(map[lang + ':' + text], my);
    if (!synth) return wait(text);
    var voice = voices[lang];
    if (!voice && lang !== 'zh') return Promise.resolve();   // never speak in the wrong voice
    return new Promise(function (res) {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : langCodes[lang];
      if (voice) u.voice = voice;
      u.rate = CONFIG.speechRate[lang] || 0.85;
      u.pitch = CONFIG.speechPitch;
      var done = false;
      function fin() { if (!done) { done = true; res(); } }
      u.onend = fin; u.onerror = fin;
      // safety net: some iOS versions miss onend
      setTimeout(fin, 1200 + text.length * 420);
      try { synth.speak(u); } catch (e) { fin(); }
    });
  }
  function wait(text) { return new Promise(function (r) { setTimeout(r, 300 + text.length * 250); }); }

  window.Speech = {
    say: say,
    // speak only if nothing else needs to be stopped first
    sayNow: function (text, lang) { this.stop(); return say(text, lang); },
    stop: function () {
      token++;
      try { if (synth) synth.cancel(); } catch (e) {}
      if (currentAudio) { try { currentAudio.pause(); } catch (e) {} currentAudio = null; }
    },
    has: function (lang) { return lang === 'zh' ? true : !!voices[lang]; },
    isStopped: function (t) { return t !== token; },
    token: function () { return token; },
    // iOS needs speech to be started from a tap once
    unlock: function () {
      if (!synth) return;
      try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) {}
      loadVoices();
    },
    voices: voices
  };
})();
