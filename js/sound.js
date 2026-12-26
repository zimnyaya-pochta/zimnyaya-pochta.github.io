/* Музыка и звуки. Пока человек не нажал кнопку, ничего не скачивается и не звучит.
   Sound.play("tear1") играет короткий звук, Sound.wind(0…1) управляет ветром за окном. */
(function () {
  const btn = document.getElementById("snd"), last = {}, MUSIC = .5, FX = .8;
  let on = false, ctx = null, out = null, tune = null, gust = null, level = 0, bank = null, buffers = {};

  function bankReady() {
    if (bank) return bank;
    bank = new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = "js/sounds.js"; s.onload = ok; s.onerror = () => { s.remove(); bank = null; no(); }; document.head.append(s);
    }).then(() => Promise.all(Object.entries(window.SOUNDS).map(async ([k, b64]) => {
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      buffers[k] = await new Promise((ok, no) => ctx.decodeAudioData(raw.buffer, ok, no));
    }))).then(startWind);
    bank.catch(() => {}); return bank;
  }
  // Конец записи ветра плавно переходит в начало, поэтому повтор не слышен.
  function startWind() {
    const b = buffers.wind, n = ctx.sampleRate, len = b.length - n, a = b.getChannelData(0), loop = ctx.createBuffer(1, len, ctx.sampleRate), d = loop.getChannelData(0);
    for (let i = 0; i < len; i++) { const t = Math.min(1, i / n); d[i] = a[i] * Math.sqrt(t) + (t < 1 ? a[len + i] * Math.sqrt(1 - t) : 0); }
    const s = ctx.createBufferSource(); s.buffer = loop; s.loop = true; gust = ctx.createGain(); gust.gain.value = 0; s.connect(gust).connect(out); s.start(); wind(level);
  }
  function wind(v) { level = v; if (gust) gust.gain.setTargetAtTime(v * .22, ctx.currentTime, .4); }

  function play(name, o) {
    const b = buffers[name]; if (!on || !b || document.hidden) return;
    const now = performance.now(); if (now - (last[name] || -1e4) < 140) return; last[name] = now;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = (o && o.rate || 1) * (.97 + Math.random() * .06); g.gain.value = (o && o.vol || 1) * FX;
    s.connect(g).connect(out); s.start(ctx.currentTime + (o && o.wait || 0));
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    tune = new Audio("audio/svyatki.mp3"); tune.loop = true; tune.preload = "auto"; tune.volume = MUSIC;
    // через ctx музыка плавно затихает и на iPhone; из файла на диске браузер так играть не даёт
    if (location.protocol !== "file:") { const g = ctx.createGain(); g.gain.value = MUSIC; tune.volume = 1; ctx.createMediaElementSource(tune).connect(g).connect(out); }
  }
  let rest = 0;
  function awake(yes) {
    clearTimeout(rest); if (!ctx) return;
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(yes ? 1 : 0, ctx.currentTime, yes ? .5 : .12);
    if (yes) { ctx.resume(); const p = tune.play(); if (p) p.catch(e => { if (on && e && e.name === "NotAllowedError") set(false); }); }
    else rest = setTimeout(() => { tune.pause(); ctx.suspend(); }, 450);
  }
  function set(v) {
    on = v; btn.setAttribute("aria-pressed", v); btn.classList.toggle("on", v);
    if (v) { try { if (!ctx) build(); } catch (e) { on = false; btn.hidden = true; return; } bankReady().catch(() => {}); }
    awake(v);
  }
  if (!(window.AudioContext || window.webkitAudioContext)) { btn.hidden = true; } else { btn.hidden = false; btn.onclick = () => set(!on); }
  document.addEventListener("visibilitychange", () => { if (on) awake(!document.hidden); });
  // подпись «Музыка» видна только на первом экране, дальше остаётся значок
  const story = document.getElementById("story");
  const small = () => { btn.classList.toggle("small", scrollY > innerHeight * .25 || story.hidden); btn.classList.toggle("inner", story.hidden); if (story.hidden) btn.classList.remove("off"); };
  addEventListener("scroll", small, { passive: true }); new MutationObserver(small).observe(story, { attributes: true, attributeFilter: ["hidden"] }); small();

  window.Sound = { play, wind, get on() { return on; } };
})();
