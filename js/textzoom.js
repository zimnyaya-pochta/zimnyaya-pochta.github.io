/* Встроенные браузеры Android (Instagram, Telegram и другие) увеличивают весь текст по системной настройке шрифта,
   и подписи перестают помещаться в нарисованные рамки. Здесь измеряется это увеличение, и размеры шрифта
   в таблицах стилей делятся на него. В обычном браузере увеличения нет, и файл ничего не меняет. */
(function () {
  const root = document.documentElement, probe = document.createElement("i");
  probe.className = "zprobe"; probe.textContent = "A"; root.append(probe);
  const zoom = probe.offsetHeight / 100; probe.remove();
  if (!(zoom > .4 && zoom < 4) || Math.abs(zoom - 1) < .02) return;
  const k = (1 / zoom).toFixed(4);
  // Размеры в em и процентах считаются от родителя, а он уже исправлен. Числа без единиц у line-height трогать не нужно.
  const fix = v => !v || !/[a-z]/i.test(v) || /\d(em|%)/.test(v) || /^(inherit|initial|normal|unset)$/.test(v) ? v : `calc((${v}) * ${k})`;
  // "400 clamp(22px, 5vw, 30px)/1.2 var(--head)": размер стоит после толщины, до пробела вне скобок
  function parts(font) {
    const out = []; let depth = 0, word = "";
    for (const c of font.trim()) { if (c === "(") depth++; if (c === ")") depth--; if (!depth && (c === " " || c === "/")) { if (word) out.push(word); if (c === "/") out.push("/"); word = ""; } else word += c; }
    if (word) out.push(word); return out;
  }
  function rule(r) {
    if (r.cssRules && r.cssRules.length) for (const x of r.cssRules) rule(x);
    const s = r.style; if (!s || r.type !== 1) return;
    const set = (n, v) => { const old = s.getPropertyValue(n); if (v !== old) s.setProperty(n, v, s.getPropertyPriority(n)); };
    const font = s.getPropertyValue("font");
    if (font && font.includes("var(")) {
      const p = parts(font), i = p.indexOf("/"); if (i < 1) return;
      p[i - 1] = fix(p[i - 1]); p[i + 1] = fix(p[i + 1]);
      set("font", p.slice(0, i - 1).concat(p[i - 1] + "/" + p[i + 1], p.slice(i + 2)).join(" "));
    } else for (const n of ["font-size", "line-height"]) set(n, fix(s.getPropertyValue(n)));
  }
  for (const sheet of document.styleSheets) { try { for (const r of sheet.cssRules) rule(r); } catch (e) { /* чужая таблица стилей */ } }
  root.dataset.textzoom = zoom;
})();
