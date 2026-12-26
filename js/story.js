/* Главная страница: сцены, которые двигает прокрутка, окна дома, снег и иней. */
(function () {
  const $ = id => document.getElementById(id), all = (q, el) => [...(el || document).querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), wide = matchMedia("(min-aspect-ratio: 1/1)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1), soft = t => t * t * (3 - 2 * t);
  const story = $("story");

  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  // Слово между *звёздочками* набирается крупнее. Экранный диктор читает обычный текст.
  function dress() {
    all("[data-fx]").forEach(el => {
      const s = el.textContent, show = node("i", "fx"); el.textContent = ""; show.setAttribute("aria-hidden", "true");
      s.split("*").forEach((x, i) => x && show.append(i % 2 ? node("em", "", x) : x));
      el.append(node("span", "sr", s.replace(/\*/g, "")), show);
    });
  }
  // data-fit: строка растягивается на всю ширину, но не выше доли экрана
  const stage = document.querySelector("#cover .scene");
  function fitAll() {
    all("[data-fit]").forEach(el => {
      const box = el.closest(".lock"), room = box.clientWidth; if (!room) return;
      el.style.fontSize = "100px"; const r = document.createRange(); r.selectNodeContents(el.querySelector(".fx") || el); const w = r.getBoundingClientRect().width / (el.getBoundingClientRect().width / el.offsetWidth || 1);
      el.style.fontSize = Math.min(100 * room / w * .985, stage.offsetHeight * (wide.matches ? .34 : .4)) + "px";
    });
  }

  // звуки молчат, пока их не включили кнопкой (js/sound.js)
  const noise = (name, o) => { if (window.Sound) Sound.play(name, o); };

  // ---------- дом: окна вырезаны из второй картинки, где везде горит свет ----------
  const HOUSE = {
    tall: { W: 1024, H: 1536, x: [80, 322, 565, 808], y: [272, 490, 708, 922, 1142], w: 138, h: 122, m: 26, goal: 6, hole: [327.3, 495.8, 129.7, 116.8], rim: [292, 460, 198, 182], mine: 14, letters: [5, 13, 1, 9, 11, 8, 6, 3], first: [2, 4, 7, 9, 11, 12, 15] },
    long: { W: 1536, H: 1024, x: [112, 319, 517, 716, 914, 1112, 1313], y: [212, 389, 567, 744], w: 112, h: 102, m: 22, goal: 18, hole: [917.1, 567.9, 108.3, 95], rim: [884, 537, 172, 162], mine: 16, letters: [15, 12, 2, 7, 22, 9, 18, 3], first: [0, 3, 6, 8, 12, 14, 19, 20] }
  };
  const house = () => wide.matches ? HOUSE.long : HOUSE.tall;
  function spot(h, i) { const n = h.x.length; return { x: h.x[i % n], y: h.y[Math.floor(i / n)] }; }
  function place(el, h, i) {
    const s = spot(h, i), v = { x: (s.x - h.m) / h.W, y: (s.y - h.m) / h.H, w: (h.w + 2 * h.m) / h.W, h: (h.h + 2 * h.m) / h.H };
    for (const k in v) el.style.setProperty("--" + k, v[k].toFixed(5));
  }

  // ---------- полёт в окно ----------
  const flight = $("flight"), flurry = $("flurry"), port = $("port"), rim = $("rim"), lows = all("#cover .low"), high = document.querySelector("#cover .high"), lang = document.querySelector("#cover .lang");
  const warm = port.querySelector(".warm"), sil = port.querySelector(".sil"), sash = rim.querySelector("i"), slide = x => { const t = port.querySelector(".tree"); if (t) t.style.transform = x ? `translateX(${x}px)` : ""; };
  let wins = [], geo = null;
  function buildFlight() {
    const h = house(); flight.textContent = "";
    wins = Array.from({ length: h.x.length * h.y.length }, (_, i) => { const b = document.createElement("i"); b.className = "win"; place(b, h, i); flight.append(b); return b; });
    // дом закрывает экран целиком, лишнее уходит за края
    const vw = innerWidth, vh = $("cover").offsetHeight, k = Math.max(vw / h.W, vh / h.H) * 1.02, w = h.W * k, [x, y, hw, hh] = h.hole;
    flight.style.width = w + "px";
    const left = (vw - w) / 2, top = Math.min(0, (vh - h.H * k) * .2);
    geo = { vw, vh, left, top, cx: left + (x + hw / 2) * k, cy: top + (y + hh / 2) * k, gw: hw * k, gh: hh * k };
    geo.F = Math.max(vw / geo.gw, vh / geo.gh) * 1.02;
    // рама нарисована отдельно и лежит поверх комнаты, поэтому комната всегда ровно в проёме
    const [rx, ry, rw, rh] = h.rim, W = rw * k * geo.F / 2;
    geo.rim = { x: left + rx * k, y: top + ry * k, part: rw * k / W }; rim.style.width = W + "px"; rim.style.height = W * rh / rw + "px";
    // сначала в окне виден только мальчик, к концу полёта вся комната
    const r = port.querySelector(".room"), f = r.querySelector("img.f7");
    geo.from = { x: r.offsetLeft + f.offsetLeft, y: r.offsetTop + f.offsetTop + f.offsetHeight * .4, h: f.offsetHeight * .92 };
  }
  function open(p) {
    const h = house(), g = geo, out = seg(p, .015, .24), e = out * out * (2 - out);
    lows.forEach(l => l.style.transform = `translate3d(0,${e * 112}%,0)`); high.style.transform = `translate3d(0,${-e * 70}%,0)`;
    lows[1].style.visibility = out >= 1 ? "hidden" : ""; lang.style.opacity = 1 - seg(p, .02, .1); lang.style.visibility = p > .1 ? "hidden" : "";
    wins.forEach((w, i) => w.classList.toggle("on", h.first.includes(i) || i === h.goal && p > .05 || p > .06 + ((i * 7) % wins.length) / wins.length * .22));
    cap($("cap1"), p, .22, .47); cap($("cap2"), p, .87, 1.2);
    const z = seg(p, .46, .85), q = soft(z), s = calm.matches ? 1 : Math.exp(Math.log(g.F) * Math.pow(q, 1.15));
    const cx = calm.matches ? g.cx : mix(g.cx, g.vw / 2, soft(seg(z, 0, .72))), cy = calm.matches ? g.cy : mix(g.cy, g.vh / 2, soft(seg(z, 0, .72)));
    flight.style.transform = `translate3d(${cx - s * (g.cx - g.left)}px,${cy - s * (g.cy - g.top)}px,0) scale(${s})`;
    // пока окно далеко, в нём тёплый свет и силуэт, ближе проступает сама комната
    port.classList.toggle("on", p > .05); port.classList.toggle("far", z < .1); rim.classList.toggle("on", p > .05 && z < 1); warm.style.opacity = 1 - seg(z, .16, .4); sil.style.opacity = 1 - seg(z, .34, .58); sash.style.opacity = 1 - seg(z, .3, .58);
    flight.style.visibility = z >= 1 ? "hidden" : ""; flurry.style.opacity = 1 - seg(z, .5, .85);
    const still = calm.matches && z > .2;
    rim.style.visibility = still ? "hidden" : ""; if (still || z >= 1) { port.style.transform = "none"; port.style.clipPath = "none"; slide(0); return; }
    const t = soft(seg(z, .25, .96)), hv = Math.exp(mix(Math.log(g.from.h), Math.log(g.gh * g.F), t)), k = g.gh * s / hv, x = mix(g.from.x, g.vw / 2, t), y = mix(g.from.y, g.vh / 2, t);
    const b = hv * .008, hh = hv / 2 + b, hw = hv * g.gw / g.gh / 2 + b;
    port.style.transform = `translate3d(${cx - k * x}px,${cy - k * y}px,0) scale(${k})`;
    port.style.clipPath = `inset(${(y - hh).toFixed(1)}px ${(g.vw - x - hw).toFixed(1)}px ${(g.vh - y - hh).toFixed(1)}px ${(x - hw).toFixed(1)}px)`;
    // ёлка прижата к краю экрана, поэтому её обрезанная сторона не видна и в полёте
    if (!wide.matches) slide(Math.max(0, Math.min(x + hw, x + (g.vw - cx) / k) - g.vw));
    rim.style.transform = `translate3d(${cx - s * (g.cx - g.rim.x)}px,${cy - s * (g.cy - g.rim.y)}px,0) scale(${s * g.rim.part})`;
  }

  // Подпись или листок показывается, пока прокрутка между a и b.
  function cap(el, p, a, b, far) {
    const d = Math.min(.045, (b - a) / 4), i = a <= 0 ? 1 : seg(p, a, a + d), o = b >= 1 ? 0 : seg(p, b - d, b), v = i * (1 - o);
    el.style.opacity = v; el.classList.toggle("on", v > .5); if (!el.dataset.at) el.style.visibility = v ? "visible" : "hidden";
    if (far || el.querySelector("button")) el.style.visibility = v > .02 ? "visible" : "hidden";
    el.style.transform = calm.matches ? "" : far ? `translate3d(0,${(1 - soft(i)) * 70 - soft(o) * 40}vh,0)` : `translate3d(0,${(1 - soft(i)) * 34 - soft(o) * 34}px,0)`;
    if (far) el.style.opacity = i > 0 && o < 1 ? 1 - seg(o, .5, 1) : 0;
  }
  const caps = {}; all(".act").forEach(a => caps[a.dataset.act] = all("[data-at]", a).map(el => { const [x, y] = el.dataset.at.split(" ").map(Number); return [el, x, y, el.classList.contains("slate")]; }));

  // ---------- морозилка ----------
  const post = $("s-post"), door = post.querySelector(".door"), mini = post.querySelector(".mini");
  let card = [0, 0], ajar = null;
  function fitFridge() {
    if (wide.matches) return ["--ice", "--ftop", "--card"].forEach(v => post.style.removeProperty(v));
    const cs = all(".cap", post), H = document.querySelector("#cover .scene").offsetHeight, pad = parseFloat(getComputedStyle(post).getPropertyValue("--pad")), rest = 22 + 8 + 2 * pad + 10; let ice = Math.min(innerWidth * .86, 460), tall = 0;
    // чем уже морозилка, тем длиннее подпись под ней, поэтому берём самую широкую, при которой всё помещается, а если такой нет, самую удачную
    let best = Infinity, pick = ice;
    for (const low = innerWidth * .5; ice >= low; ice -= 8) { post.style.setProperty("--ice", ice + "px"); tall = Math.max(...cs.map(c => c.offsetHeight)); const over = ice * 1.25 + tall + rest + 32 - H; if (over < best) { best = over; pick = ice; } if (over <= 0) break; }
    ice = pick;
    post.style.setProperty("--ice", ice + "px"); card = cs.map(c => c.offsetHeight); post.style.setProperty("--ftop", Math.max(8, (H - rest - Math.max(...card) - ice * 1.25) / 2) + "px");
  }
  function freezer(p) {
    post.style.setProperty("--card", mix(card[0], card[1], soft(seg(p, .56, .72))) + "px");
    const o = soft(seg(p, .08, .27)) - soft(seg(p, .5, .6)) + soft(seg(p, .7, .84)), i = soft(seg(p, .24, .42));
    door.style.transform = `rotateY(${o * 112}deg)`; const wideOpen = o > (ajar ? .1 : .16);
    if (ajar !== null && wideOpen !== ajar) { noise(wideOpen ? "door" : "shut"); if (wideOpen) noise("puff", { wait: .15, vol: .7 }); } ajar = wideOpen;
    mini.style.visibility = p > .65 || i <= 0 ? "hidden" : "visible"; mini.style.opacity = Math.min(1, i * 2);
    mini.style.transform = `translate3d(${(1 - i) * -30}%,${(1 - i) * 90}%,0) scale(${1.5 - i * .5}) rotate(${(1 - i) * -12}deg)`;
  }

  // ---------- календарь ----------
  const leaves = all("#cal .leaf"), N = leaves.length; leaves.forEach((l, i) => l.style.zIndex = N - i);
  // куда падают листки: сдвиг в долях свободного края, в долях высоты экрана, поворот
  const PILE = [[-.95, .05, -12], [.95, .04, 10], [-.55, -.03, 7], [.56, -.05, -8], [-.8, -.27, -6], [.78, -.29, 7]];
  let day = 0, torn = null;
  function calendar(p) {
    const q = p * (N - .35); day = clamp(Math.round(q + .1), 0, N - 1);
    const gone = leaves.filter((l, i) => i < N - 1 && q > i + .55).length; if (torn !== null && gone > torn) noise("tear" + (gone % 3 + 1)); torn = gone;
    const W = innerWidth;
    leaves.forEach((l, i) => {
      const t = i === N - 1 ? 0 : seg(q, i + .45, i + 1), e = t * t, side = i % 2 ? 1 : -1;
      if (wide.matches && i < N - 1) { // на широком экране оторванные листки остаются лежать по сторонам
        const [k, y, turn] = PILE[i], c = $("cal").offsetWidth, x = Math.sign(k) * Math.max(Math.abs(k) * (W - c) / 2, c * .9), s = soft(t);
        l.style.visibility = i > q + 2 ? "hidden" : "visible"; l.style.zIndex = t ? 20 + i : N - i;
        l.style.transform = t ? `translate3d(${(x * s).toFixed(1)}px,${(y * innerHeight * s - Math.sin(t * Math.PI) * 70).toFixed(1)}px,0) rotate(${turn * s}deg) scale(${1 - .16 * s})` : "none"; return;
      }
      l.style.visibility = t >= 1 || i > q + 2 ? "hidden" : "visible";
      l.style.transform = t ? `translate3d(${side * e * 60}%,${e * 190}%,0) rotateX(${-Math.sin(t * Math.PI) * 34}deg) rotate(${side * -e * 46}deg)` : "none";
    });
  }
  $("cal").onclick = () => { const a = $("s-cal"), room = a.offsetHeight - innerHeight, next = Math.min(N - 1, day + 1); scrollTo({ top: a.offsetTop + top0 + room * Math.min(1, (next + .12) / (N - .35)), behavior: calm.matches ? "auto" : "smooth" }); };

  // ---------- как мы взрослели ----------
  const R = $("roomA"), figs = [["f7", -1, .33], ["f17", .44, .6], ["f27", .61, .765], ["f34", .775, 2]].map(([c, a, b]) => [R.querySelector("." + c), a, b]), dim = R.querySelector(".dim"), glow = R.querySelector(".glow");
  function room(p) {
    figs.forEach(([el, a, b]) => { const i = seg(p, a, a + .035), o = seg(p, b, b + .035), v = i * (1 - o); el.style.opacity = v; el.style.visibility = v ? "visible" : "hidden"; el.style.transform = calm.matches ? "translateX(-50%)" : `translate3d(${-50 + (1 - i) * 26 - o * 26}%,0,0)`; });
    dim.style.opacity = .24 * seg(p, .32, .4) + .26 * seg(p, .58, .66) + .36 * seg(p, .74, .82); glow.style.opacity = seg(p, .79, .85);
  }

  // ---------- лампа ----------
  const L = $("s-lamp"), dark = L.querySelector(".dark"), pool = L.querySelector(".pool"), blank = L.querySelector(".blank"), word = L.querySelector(".lock span"), key = $("lampkey");
  let lit = null;
  function lamp(p) {
    const on = seg(p, .34, .42), b = soft(seg(p, .4, .62));
    if (lit !== null && on > .5 !== lit) noise("click"); lit = on > .5;
    word.style.opacity = .3 + on * .7; dark.style.opacity = .88 - on * .82; pool.style.opacity = on; key.style.opacity = 1 - on; key.style.visibility = on > .5 ? "hidden" : "visible";
    blank.style.visibility = b ? "visible" : "hidden"; blank.style.opacity = Math.min(1, b * 3); blank.style.transform = calm.matches ? "" : `translate3d(0,${(1 - b) * 60}vh,0) rotate(${(1 - b) * 7}deg)`;
  }
  key.onclick = () => { const r = L.offsetHeight - innerHeight; scrollTo({ top: L.offsetTop + top0 + r * .7, behavior: calm.matches ? "auto" : "smooth" }); };

  // ---------- общий ход ----------
  const RUN = { open, post: freezer, cal: calendar, room, lamp }, acts = all(".act").map(el => ({ el, name: el.dataset.act, cur: -1, goal: 0 }));
  const kid = all(".kid > *"), quick = $("quick"), goes = all("#tale [data-write]"), snd = $("snd"), lines = all("#tale .lock > *, .cap p, .slate, .leaf b, #s-lamp .blank p, #s-house p, #s-how h3, #s-how p, #s-letter .squared p, #s-end p, #s-end label, #cap1 b, #cap1 span, #cap2 b, #cap2 span, #cap2 p"), heads = all("#s-lamp .lock > *, #s-house .txt > *, #s-how .lock span, #s-how .lock b, #s-how h3, #s-how p");
  let raf = 0, top0 = 0, size = "", then = 0, looked = 0, late = 0;
  function measure() {
    if (story.hidden) return;
    const s = innerWidth + "x" + $("cover").offsetHeight; if (s !== size) { size = s; buildFlight(); buildStreet(); buildTree(); }
    fitAll(); fitFridge();
    top0 = $("tale").getBoundingClientRect().top + scrollY;
    acts.forEach(a => { const b = a.el.getBoundingClientRect(); a.top = b.top + scrollY; a.len = b.height - a.el.firstElementChild.offsetHeight; });
  }
  function frame() {
    raf = 0; if (story.hidden) return;
    const vh = innerHeight, now = performance.now(), ease = 1 - Math.pow(.76, Math.min(60, now - then) / 16.7); let more = false; then = now;
    for (const a of acts) {
      const raw = (scrollY - a.top) / a.len; a.goal = clamp(raw, 0, 1);
      if (raw < -vh / a.len - .05 && a.cur >= 0 || raw > 1 + vh / a.len + .05 && a.cur >= 0) { a.cur = a.goal; continue; }
      const gap = a.goal - a.cur;
      if (Math.abs(gap) < .0004) { if (gap) a.cur = a.goal; else continue; }
      else if (a.cur < 0 || Math.abs(gap) > .3 || calm.matches) a.cur = a.goal;
      else { a.cur += gap * ease; more = true; }
      RUN[a.name](a.cur); (caps[a.name] || []).forEach(c => cap(c[0], a.cur, c[1], c[2], c[3]));
    }
    kid.forEach(k => { const b = k.getBoundingClientRect(); if (b.top < vh * 1.2 && b.bottom > -80) k.style.setProperty("--k", calm.matches ? 1 : seg(vh * .94 - b.top, 0, Math.min(vh * .34, 260)).toFixed(3)); });
    if (more) raf = requestAnimationFrame(frame);
    // остальное не привязано к кадру: хватает восьми проверок в секунду
    clearTimeout(late); if (now - looked > 120) look(); else late = setTimeout(look, 130);
  }
  function look() {
    if (story.hidden) return; looked = performance.now(); const vh = innerHeight;
    // ветер слышен на улице и стихает, когда камера влетает в комнату
    if (window.Sound && Sound.on) { const b = $("s-house").getBoundingClientRect(), f = acts[0]; Sound.wind(scrollY < f.top + f.len + vh * .5 ? 1 - seg(f.cur, .55, .8) : b.top < vh * .6 && b.bottom > vh * .4 ? .7 : 0); }
    const end = $("s-end").getBoundingClientRect().top, desk = $("s-letter").getBoundingClientRect(), busy = goes.some(b => { const r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && getComputedStyle(b).visibility === "visible"; }) || heads.some(b => { const r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < 72 && r.right > innerWidth - 190; });
    quick.classList.toggle("off", busy || scrollY < vh * .7 || end < vh * .5 || desk.top < vh * .5 && desk.bottom > vh * .5);
    // значок звука уступает место строчке, которая проезжает под ним
    const nook = snd.offsetLeft + 56, foot = snd.offsetTop + 52;
    snd.classList.toggle("off", scrollY > vh * .7 && lines.some(l => { const r = l.getBoundingClientRect(); if (r.bottom < 4 || r.top > foot || r.left > nook) return false; const c = getComputedStyle(l.closest(".cap") || l); if (c.visibility !== "visible" || +c.opacity < .1) return false; const g = document.createRange(); g.selectNodeContents(l); return [...g.getClientRects()].some(q => q.width > 2 && q.bottom > 4 && q.top < foot && q.left < nook); }));
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function reset() { measure(); acts.forEach(a => a.cur = -1); ajar = torn = lit = null; wake(); }
  addEventListener("scroll", wake, { passive: true }); 
  // Когда на телефоне прячется адресная строка, браузер шлёт resize прямо во время прокрутки. Размер сцен при этом не меняется, пересчитывать нечего.
  let turn = innerWidth + "x" + $("cover").offsetHeight;
  addEventListener("resize", () => { const now = innerWidth + "x" + $("cover").offsetHeight; if (now !== turn || wide.matches) { turn = now; measure(); acts.forEach(a => a.cur = -1); } wake(); });

  // ---------- письма-примеры ----------
  const street = $("street"), box = $("postbox"), read = new Set(); let at = 0, mine = false;
  const letters = () => window.TEXTS[document.documentElement.lang].letters;
  function buildStreet() {
    const h = house(); street.textContent = "";
    letters().forEach((l, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "win on" + (read.has(i) ? " read" : ""); b.style.setProperty("--n", i); place(b, h, h.letters[i]);
      b.setAttribute("aria-label", window.TEXTS[document.documentElement.lang].say.windowOf.replace("{who}", l.who));
      const m = document.createElement("i"); m.className = "mail-mark"; b.append(m); b.onclick = () => openLetter(i); street.append(b);
    });
    // за каждое прочитанное письмо загорается ещё одно окно
    const free = Array.from({ length: h.x.length * h.y.length }, (_, i) => i).filter(i => !h.letters.includes(i) && i !== h.mine);
    [...free.slice(0, read.size), ...(mine ? [h.mine] : [])].forEach(i => { const w = document.createElement("i"); w.className = "win on"; place(w, h, i); street.append(w); });
    if (mine) { const s = spot(h, h.mine), t = document.createElement("span"); t.className = "yours"; t.textContent = window.TEXTS[document.documentElement.lang].say.yourWindow; t.style.left = (s.x + h.w / 2) / h.W * 100 + "%"; t.style.top = (s.y + h.h + 14) / h.H * 100 + "%"; street.append(t); }
    glowStreet(h);
  }
  // мягкий свет в окнах с непрочитанными письмами
  function glowStreet(h) {
    const home = street.parentNode; all(".pulse", home).forEach(e => e.remove()); if (calm.matches || !street.offsetWidth) return;
    for (const half of [0, 1]) {
      const g = node("i", "pulse"), spots = h.letters.filter((_, i) => i % 2 === half && !read.has(i)).map(i => { const s = spot(h, i); return `radial-gradient(${(h.w * .8 / h.W * 100).toFixed(2)}% ${(h.h * .9 / h.H * 100).toFixed(2)}% at ${((s.x + h.w / 2) / h.W * 100).toFixed(2)}% ${((s.y + h.h / 2) / h.H * 100).toFixed(2)}%, rgb(255 214 130 / .34), transparent)`; });
      if (!spots.length) continue; g.setAttribute("aria-hidden", "true"); g.style.cssText = `left:${street.offsetLeft}px;top:${street.offsetTop}px;width:${street.offsetWidth}px;height:${street.offsetHeight}px`; g.style.backgroundImage = spots.join(","); street.after(g);
    }
  }
  function openLetter(i) {
    const l = letters()[i]; at = i; read.add(i); noise("turn");
    $("pbRoom").style.backgroundPosition = `${l.room % 4 / 3 * 100}% ${[3, 50, 97][Math.floor(l.room / 4)]}%`;
    $("pbText").textContent = Paper.glue(l.text); $("pbWho").textContent = l.who;
    if (!box.open) box.showModal ? box.showModal() : box.setAttribute("open", ""); box.scrollTop = 0; $("pbWho").focus({ preventScroll: true });
    buildStreet();
  }
  const shut = () => box.close ? box.close() : box.removeAttribute("open");
  $("pbNext").onclick = () => { const n = letters().length; let i = (at + 1) % n; for (let k = 0; k < n && read.has(i) && read.size < n; k++) i = (i + 1) % n; openLetter(i); };
  $("pbClose").onclick = () => { shut(); const b = street.children[at]; if (b) b.focus({ preventScroll: true }); };
  $("pbWrite").onclick = () => { shut(); document.querySelector("#s-house [data-write]").click(); };
  box.addEventListener("click", e => { if (e.target === box) shut(); });

  // Страница показана снова, сменился язык или письмо отправлено.
  window.Story = { reset, speak: () => { dress(); buildStreet(); reset(); }, lit() { mine = true; buildStreet(); } };

  // ---------- гирлянда на ёлке во дворе: четыре цвета, лампочки стоят на нарисованных ----------
  const BULBS = [["255,84,58", [112, 60, 94, 106, 125, 107, 104, 136, 83, 219, 50, 297, 56, 265, 82, 297, 92, 371, 67, 374, 121, 270, 120, 363, 158, 346, 112, 318]], ["255,170,52", [111, 21, 96, 74, 105, 96, 114, 148, 109, 184, 62, 222, 106, 228, 84, 288, 134, 314, 80, 353, 35, 307, 135, 363, 45, 359]], ["126,232,120", [120, 84, 90, 148, 102, 171, 67, 219, 62, 276, 109, 285, 69, 337, 103, 364, 26, 339, 148, 277, 138, 330]], ["255,236,150", [103, 40, 115, 92, 115, 105, 84, 169, 128, 145, 91, 231, 57, 284, 41, 260, 96, 289, 123, 336, 92, 360, 138, 244]]];
  const garland = haze => {
    const g = document.createElement("i"), R = haze ? 24 : 14; g.className = haze ? "garland haze" : "garland";
    // на телефоне цвета мигают по два, размытые огни на стекле просто горят: так вчетверо меньше слоёв
    const per = haze ? 4 : wide.matches ? 1 : 2; let cv, c;
    BULBS.forEach(([rgb, at], n) => {
      if (n % per === 0) { cv = document.createElement("canvas"); c = cv.getContext("2d"); cv.width = 200; cv.height = 400; g.append(cv); }
      for (let i = 0; i < at.length; i += 2) {
        const [x, y] = [at[i], at[i + 1]], r = c.createRadialGradient(x, y, 0, x, y, R);
        if (haze) r.addColorStop(0, `rgba(${rgb},.9)`), r.addColorStop(.3, `rgba(${rgb},.42)`);
        else r.addColorStop(0, "rgba(255,250,232,1)"), r.addColorStop(.17, `rgba(${rgb},1)`), r.addColorStop(.32, `rgba(${rgb},.5)`);
        r.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = r; c.fillRect(x - R, y - R, 2 * R, 2 * R);
      }
    });
    return g;
  };
  // на замёрзшем окне огни ещё и просвечивают сквозь иней мягкими пятнами
  all(".room .sky").forEach(sky => { sky.prepend(garland()); if (sky.querySelector(".frost")) sky.append(garland(true)); });

  // ---------- огни на домашней ёлке: лампочки стоят на нарисованных ----------
  const LAMPS = {
    long: [1536, 1024, [1511, 675, 1469, 448, 1454, 258, 1337, 787, 1516, 324, 1479, 221, 1495, 198, 1453, 111, 1501, 474, 1482, 47, 1491, 108, 1393, 494, 1408, 380, 1516, 133, 1375, 738, 1321, 673, 1393, 606, 1499, 758, 1431, 307, 1405, 213, 1472, 741, 1368, 527, 1382, 446, 1349, 355, 1314, 647, 1467, 151, 1430, 709, 1384, 627, 1318, 600, 1359, 453]],
    tall: [1024, 1536, [1009, 411, 938, 664, 1005, 991, 949, 1017, 904, 1108, 1009, 1238, 901, 601, 998, 513, 976, 686, 973, 955, 880, 830]]
  };
  function buildTree() {
    const [W, H, at] = wide.matches ? LAMPS.long : LAMPS.tall, cut = wide.matches ? .78 : .76, w = Math.round(W * (1 - cut)), h = Math.round(H * .92), R = wide.matches ? 26 : 38;
    all(".room").forEach(room => {
      let g = room.querySelector(".tree"); if (!g) { g = node("i", "tree"); g.setAttribute("aria-hidden", "true"); room.querySelector(".wall").after(g); } g.textContent = "";
      const per = wide.matches ? 1 : 2; let cv, c;
      BULBS.forEach(([rgb], n) => {
        if (n % per === 0) { cv = node("canvas"); c = cv.getContext("2d"); cv.width = w; cv.height = h; g.append(cv); }
        for (let i = n * 2; i < at.length; i += 8) {
          const x = at[i] - W * cut, y = at[i + 1], r = c.createRadialGradient(x, y, 0, x, y, R);
          r.addColorStop(0, "rgba(255,250,232,1)"); r.addColorStop(.15, `rgba(${rgb},1)`); r.addColorStop(.3, `rgba(${rgb},.55)`); r.addColorStop(.6, `rgba(${rgb},.18)`); r.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = r; c.fillRect(x - R, y - R, 2 * R, 2 * R);
        }
      });
    });
  }

  // ---------- снег и иней ----------
  const near = new IntersectionObserver(l => l.forEach(x => { const f = flakes.get(x.target); f.on = x.isIntersecting; if (f.on && !f.t && !calm.matches) f.t = requestAnimationFrame(f.run); })), flakes = new Map();
  function snow(cv, n, big) {
    const c = cv.getContext("2d"), f = { on: false, t: 0 }; let list = null;
    f.run = now => {
      f.t = 0; if (!f.on || document.hidden || story.hidden) { return; }
      if (big && cv.width !== Math.round(innerWidth * .8)) { cv.width = Math.round(innerWidth * .8); cv.height = Math.round(innerHeight * .8); list = null; }
      const w = cv.width, h = cv.height;
      if (!list) list = Array.from({ length: n }, () => { const z = Math.random(); return { x: Math.random() * w, y: Math.random() * h, r: big ? .7 + z * z * 2.6 : .7 + z * 1.5, v: big ? .3 + z * .9 : .25 + z * .45, p: Math.random() * 6 }; });
      c.clearRect(0, 0, w, h); c.fillStyle = "rgba(255,250,238,.82)"; c.beginPath();
      for (const k of list) { k.y += k.v; if (k.y > h + 4) { k.y = -4; k.x = Math.random() * w; } const x = k.x + Math.sin(now / 1400 + k.p) * 6; c.moveTo(x + k.r, k.y); c.arc(x, k.y, k.r, 0, 7); }
      c.fill(); f.t = requestAnimationFrame(f.run);
    };
    flakes.set(cv, f); near.observe(cv);
  }
  snow($("flurry"), 90, true); all(".room .snow").forEach(c => snow(c, 46));
  document.addEventListener("visibilitychange", () => flakes.forEach(f => { if (f.on && !f.t && !calm.matches) f.t = requestAnimationFrame(f.run); }));

  const ice = new Image(); let iceReady;
  const loadIce = () => iceReady || (iceReady = new Promise((ok, no) => { ice.onload = ok; ice.onerror = no; ice.src = "img/frost.webp"; }));
  all(".frost").forEach(frost => {
    const f = frost.getContext("2d"), W = frost.width, H = frost.height, grown = !!frost.closest("#roomB");
    // Где стекло уже оттаяло: ладони, дыхание. Координаты в долях окна.
    const warm = grown ? [[.5, .5, 200], [.72, .4, 120], [.3, .62, 150]] : [[.5, .82, 150], [.3, .74, 70], [.7, .74, 70]];
    let drawn = false, seen = false;
    function melt(x, y, r) {
      const g = f.createRadialGradient(x, y, r * .35, x, y, r); g.addColorStop(0, "rgba(0,0,0,.9)"); g.addColorStop(1, "rgba(0,0,0,0)");
      f.globalCompositeOperation = "destination-out"; f.fillStyle = g; f.beginPath(); f.arc(x, y, r, 0, 7); f.fill();
    }
    function breathe() {
      seen = true; if (!drawn) return;
      warm.forEach(([x, y, r], i) => { if (calm.matches) return melt(x * W, y * H, r); for (let k = 1; k <= 8; k++) setTimeout(() => melt(x * W, y * H, r * (.35 + k * .08)), 350 + i * 260 + k * 55); });
    }
    new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); loadIce().then(() => { f.drawImage(ice, 0, 0, W, H); drawn = true; if (seen) breathe(); }).catch(() => {}); } }, { rootMargin: "1800px 0px" }).observe(frost);
    new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); breathe(); } }, { threshold: .45 }).observe(frost);
    // Палец или мышь протирают стекло. Вертикальное движение по-прежнему листает страницу.
    let last = null;
    const pt = e => { const b = frost.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
    function rub(e) { const [x, y] = pt(e), [px, py] = last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 20)); for (let i = 1; i <= n; i++) melt(px + (x - px) * i / n, py + (y - py) * i / n, 62); last = [x, y]; }
    frost.addEventListener("pointerdown", e => { last = null; rub(e); });
    frost.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || last) rub(e); });
    for (const t of ["pointerup", "pointercancel", "pointerleave"]) frost.addEventListener(t, () => { last = null; });
  });

  const watch = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle("idle", !x.isIntersecting)), { rootMargin: "100% 0px" });
  [$("open"), ...all("#tale > section")].forEach(x => { if (x !== $("open")) x.classList.add("idle"); watch.observe(x); });

  new IntersectionObserver((l, o) => { if (window.Sound && Sound.on && l.some(x => x.isIntersecting)) { o.disconnect(); noise("dog", { wait: .3 }); } }, { threshold: .5 }).observe($("roomB"));

  // Первый экран уже показан: остальные картинки догружаем заранее, чтобы при листании не было пустых мест.
  addEventListener("opened", () => setTimeout(() => {
    all("#tale img[loading=lazy]").forEach(i => { i.loading = "eager"; });
    const s = wide.matches ? "-l" : ""; ["room" + s, "table" + s, "freezer", "door", "yard", "calendar"].forEach(n => { new Image().src = `img/${n}.webp`; });
    measure(); wake();
  }, 100));
  quick.hidden = false; dress(); reset();
  if (document.fonts) document.fonts.ready.then(() => { measure(); acts.forEach(a => a.cur = -1); wake(); });
})();
