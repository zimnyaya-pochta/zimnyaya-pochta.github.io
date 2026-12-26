/* Рисует письмо и открытку на canvas. То, что видно в предпросмотре, и есть будущий PNG. */
(function () {
  const HEAD = '"Yeseva One",Georgia,serif';
  const HAND = 'Neucha,"Comic Sans MS","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",cursive';
  const SLAB = 'Podkova,Rockwell,Georgia,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif';
  const RED = "#8E1A1E", GREEN = "#17372A";
  const INK = { fir: "#17372A", cherry: "#7A1518", night: "#1D3766" };
  let pics = null, loading = null;

  // Картинки подгружаем один раз, после первого экрана. При ошибке можно попробовать снова.
  function load() {
    if (pics) return Promise.resolve(pics);
    if (loading) return loading;
    loading = (async () => {
      if (!window.GRAPHICS) await new Promise((ok, no) => {
        const s = document.createElement("script");
        s.src = "js/graphics.js"; s.onload = ok;
        s.onerror = () => { s.remove(); no(new Error("graphics")); };
        document.head.append(s);
      });
      const out = {};
      await Promise.all(Object.entries(window.GRAPHICS).map(async ([k, src]) => {
        const im = new Image(); im.src = src; await im.decode(); out[k] = im;
      }));
      await Promise.all(['400 60px "Yeseva One"', "400 60px Neucha", "500 40px Podkova", "700 40px Podkova"].map(f => document.fonts.load(f, "Дед Мороз Ёё abc 123")));
      return pics = out;
    })();
    loading.catch(() => {}).then(() => { loading = null; });
    return loading;
  }

  const letters = s => window.Intl && Intl.Segmenter
    ? Array.from(new Intl.Segmenter("ru", { granularity: "grapheme" }).segment(s), x => x.segment)
    : Array.from(s);

  // Короткие слова не остаются в конце строки: предлог, союз или «не» переносится вместе со следующим словом.
  const SHORT = /(^|[\s\u00a0(«“"*-])((?!(?:же|бы|ли|ж|б)[ ])[а-яё]{1,2}|для|без|под|над|при|про|или|что|как|где|a|an|the|of|to|in|on|at|by|for|and|or|i|my|is|no)[ ](?=\S)/gi;
  function glue(s) {
    s = s.replace(/ (же|бы|ли|ж|б)(?![а-яё])/gi, "\u00a0$1").replace(/(\d) (?=[а-яёa-z])/gi, "$1\u00a0").replace(/ (?=[—–])/g, "\u00a0").replace(/-(?=(?:то|нибудь|либо|таки)(?![а-яё]))/gi, "-\u2060");
    for (let i = 0; i < 2; i++) s = s.replace(SHORT, "$1$2\u00a0");
    return s;
  }

  // Перенос строк: сохраняет переносы автора, длинное слово без пробелов делит по буквам.
  function wrap(c, text, width) {
    const out = [];
    for (const para of text.replace(/[\r\u2060]/g, "").replace(/\u00a0/g, " ").split("\n")) {
      let line = "";
      const words = glue(para).replace(/\u2060/g, "").split(/[^\S\u00a0]+/).flatMap(w => c.measureText(w).width > width ? w.split("\u00a0") : [w]);
      for (const word of words) {
        if (!word) continue;
        const next = line ? line + " " + word : word;
        if (c.measureText(next).width <= width) { line = next; continue; }
        if (line) { out.push(line); line = ""; }
        if (c.measureText(word).width > width) {
          for (const ch of letters(word)) {
            if (line && c.measureText(line + ch).width > width) { out.push(line); line = ""; }
            line += ch;
          }
        } else line = word;
      }
      out.push(line);
    }
    return out;
  }

  // Самый крупный кегль, при котором текст занимает не больше заданного числа строк.
  function fit(c, text, width, maxLines, max, min) {
    for (let size = max; ; size -= 2) {
      c.font = `700 ${size}px ${SLAB}`;
      const lines = wrap(c, text, width);
      if (lines.length <= maxLines || size <= min) return { size, lines };
    }
  }

  // Точка в конце, если автор не поставил свой знак.
  const endDot = s => /[.!?…)]$/.test(s) || /[^\p{L}\p{N}"»%₽]$/u.test(s) ? s : s + ".";

  function shadow(c, blur, y, alpha) { c.shadowColor = `rgba(20,10,4,${alpha})`; c.shadowBlur = blur; c.shadowOffsetY = y; }
  function put(c, im, x, y, w, turn, sh) {
    const h = w * im.height / im.width;
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((turn || 0) * Math.PI / 180);
    if (sh) shadow(c, ...sh);
    c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
  }
  // Красно-зелёная кромка авиаконверта.
  function edge(c, x, y, w, h) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = .88; c.globalCompositeOperation = "multiply";
    const step = h * 3.5, skew = h * .47;
    for (let i = -1, n = 0; x + i * step < x + w + step; i++, n++) {
      c.fillStyle = n % 2 ? "#24523d" : RED;
      const a = x + i * step; c.beginPath(); c.moveTo(a + skew, y); c.lineTo(a + skew + step * .6, y); c.lineTo(a + step * .6, y + h); c.lineTo(a, y + h); c.fill();
    }
    c.restore();
  }
  function postmark(c, x, y, s, turn) {
    c.save(); c.translate(x, y); c.rotate(turn * Math.PI / 180); c.scale(s, s);
    c.globalCompositeOperation = "multiply"; c.globalAlpha = .6; c.strokeStyle = "#2A2A33"; c.lineWidth = 2.2;
    c.stroke(new Path2D("M8 45a40 40 0 1 0 80 0a40 40 0 1 0-80 0M21 45a27 27 0 1 0 54 0a27 27 0 1 0-54 0M48 28v34M33 36.5l30 17M33 53.5l30-17M43 31l5 5 5-5M43 59l5-5 5 5M92 18q12-8 24 0t24 0 24 0 24 0M95 32q12-8 24 0t24 0 24 0 24 0M95 46q12-8 24 0t24 0 24 0 24 0M95 60q12-8 24 0t24 0 24 0 24 0M92 74q12-8 24 0t24 0 24 0 24 0"));
    c.restore();
  }
  function canvas(w, h) { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; }

  // ---------- письмо ----------
  function letter(d) {
    const W = 1240, L = 120, R = W - 120, SIZE = 60, STEP = 88, ink = INK[d.ink], t = window.TEXTS[d.lang].letter;
    let k = canvas(W, 10), c = k.getContext("2d");
    c.font = `400 ${SIZE}px ${HAND}`;
    const rows = [
      ...wrap(c, t.name + endDot(d.name), R - L),
      ...(d.year ? wrap(c, t.year + endDot(d.year), R - L) : []),
      ...wrap(c, t.wish, R - L),
      ...wrap(c, d.wish, R - L)
    ];
    const first = 560, H = Math.max(1640, first + rows.length * STEP + 210);
    k = canvas(W, H); c = k.getContext("2d");
    c.drawImage(pics[d.paper], 0, 0, W, H);
    edge(c, 0, 0, W, 30);
    put(c, pics.fir, W - 500, H - 250, 620, 196, [14, 8, .3]);
    c.strokeStyle = ink; c.globalAlpha = .2; c.lineWidth = 2;
    for (let y = first + 20; y < H - 70; y += STEP) {
      const end = y > H - 330 ? W - 520 : R; // строки не заходят на еловую ветку
      c.beginPath(); c.moveTo(L, y); c.lineTo(rows.length * STEP + first > y ? R : end, y); c.stroke();
    }
    c.globalAlpha = 1;
    put(c, pics[d.lang === "en" ? "stampEn" : "stamp"], W - 120 - 196, 100, 196, 3, [8, 4, .35]);
    postmark(c, W - 520, 118, 1.5, -7);
    c.fillStyle = ink; c.textBaseline = "alphabetic";
    c.font = `400 96px ${HAND}`; c.fillText(t.dear[0], L - 3, 262); c.fillText(t.dear[1], L - 3, 366);
    c.font = `400 ${SIZE}px ${HAND}`;
    rows.forEach((row, i) => c.fillText(row, L, first + i * STEP));
    return k;
  }

  // ---------- открытка 1080 × 1920 ----------
  function card(d) {
    const t = window.TEXTS[d.lang].card, W = 1080, H = 1920, k = canvas(W, H), c = k.getContext("2d");
    for (let y = 0; y < H; y += 620) for (let x = -80; x < W; x += 620) c.drawImage(pics.tartan, x, y, 620, 620);
    let g = c.createRadialGradient(W / 2, 640, 200, W / 2, 760, 1250);
    g.addColorStop(0, "rgba(6,16,11,0)"); g.addColorStop(1, "rgba(6,16,11,.72)"); c.fillStyle = g; c.fillRect(0, 0, W, H);

    put(c, pics.moroz, 160, 176, 800, 0, [34, 18, .5]);
    put(c, pics.fir, -270, -70, 860, 6, [16, 10, .45]);
    c.strokeStyle = "#E9D7AC"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(152, 150); c.lineTo(152, 400); c.moveTo(934, 0); c.lineTo(934, 330); c.stroke();
    put(c, pics.clock, 56, 372, 192, -3, [14, 10, .45]);
    put(c, pics.plane, 816, 316, 226, 4, [14, 10, .45]);

    // Имена в одну строку, очень длинные в две. Подарок берёт самый крупный кегль, при котором всё помещается.
    const L = 128, IW = 824, name = v => { const one = fit(c, v || " ", IW, 1, 60, 38); return one.lines.length === 1 ? one : fit(c, v, IW, 2, 38, 26); };
    const tall = v => 46 + v.size * (.92 + 1.02 * (v.lines.length - 1) + .42);
    const to = name(d.to), from = name(d.from);
    let gift; const room = 560 - tall(to) - tall(from);
    for (let size = 66; size >= 26; size -= 2) {
      c.font = `700 ${size}px ${SLAB}`; gift = { size, lines: wrap(c, d.gift || " ", IW) };
      if (tall(gift) <= room && (gift.lines.length <= 3 || size < 46)) break;
    }
    const extra = Math.max(0, Math.round(tall(to) + tall(from) + tall(gift) - 446)); // лист чуть удлиняется

    // лист-поручение
    c.save(); c.translate(W / 2, 1290); c.rotate(-.8 * Math.PI / 180); c.translate(-W / 2, -1290);
    const X = 62, Y = 800, PW = W - 124, PH = 960 + extra;
    c.save(); shadow(c, 44, 14, .6); c.fillStyle = "#EEE0C2"; c.fillRect(X, Y, PW, PH); c.restore();
    c.drawImage(pics.cream, X, Y, PW, PH); edge(c, X, Y, PW, 26);
    put(c, pics[d.lang === "en" ? "stampEn" : "stamp"], X + PW - 40 - 158, Y - 66, 158, 5, [9, 5, .42]);
    c.textBaseline = "alphabetic";
    c.fillStyle = GREEN; c.font = `400 76px ${HEAD}`; c.fillText(t.top, L - 3, Y + 128);
    c.fillStyle = RED; c.font = `400 90px ${HEAD}`; c.fillText(t.from, L - 3, Y + 226);
    c.fillStyle = GREEN; c.font = `500 36px ${SLAB}`; c.fillText(t.ask, L, Y + 314);

    const rows = [[t.to, to], [t.author, from], [t.gift, gift]];
    let y = Y + 356;
    rows.forEach(([label, v], i) => {
      c.strokeStyle = "rgba(23,55,42,.28)"; c.lineWidth = 2; c.setLineDash([3, 7]); c.beginPath(); c.moveTo(L, y); c.lineTo(L + IW, y); c.stroke(); c.setLineDash([]);
      c.fillStyle = GREEN; c.font = `500 30px ${SLAB}`; c.fillText(label, L, y + 42);
      c.fillStyle = i === 2 ? RED : GREEN; c.font = `700 ${v.size}px ${SLAB}`;
      const step = v.size * 1.02; let b = y + 46 + v.size * .92;
      for (const line of v.lines) { c.fillText(line, L, b); b += step; }
      y = b - step + v.size * .42;
    });
    const by = Y + PH - 56;
    c.fillStyle = GREEN; c.font = `500 36px ${SLAB}`; c.fillText(t.bye, L, by - 62);
    c.fillStyle = RED; c.font = `400 60px ${HEAD}`; c.fillText(t.sign, L - 2, by + 8);
    c.restore();
    put(c, pics.seal, W - 330, 1600 + extra, 250, 8, [22, 12, .5]);
    return k;
  }

  const toBlob = k => new Promise((ok, no) => {
    try { k.toBlob(b => b ? ok(b) : no(new Error("png")), "image/png"); } catch (e) { no(e); }
  });
  window.Paper = { glue, load, letter, card, toBlob, letters, INK };
})();
