/* Зимняя почта: экраны, поля, запечатывание, сохранение.
   Всё введённое живёт только в переменной state этой вкладки. */
(function () {
  const $ = id => document.getElementById(id);
  let lang = "ru";
  const T = () => window.TEXTS[lang];
  const say = (key, d) => T().say[key].replace(/\{(\w+)\}/g, (_, k) => d[k]);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const blank = () => ({ name: "", year: "", wish: "", paper: "cream", ink: "fir", to: "", gift: "", from: null });
  let state = blank(), previous = null, answer = null, joke = -1;
  let screen = "cover", letterFile = null, cardFile = null, cardReady = false;
  const urls = {};
  const FIELDS = ["name", "year", "wish", "to", "gift", "from"];
  const tidy = s => s.replace(/\s+/g, " ").trim();
  const tidyWish = s => s.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();

  // ---------- касание и выделение текста ----------
  // Chrome на Android по короткому касанию подсвечивает слово и ищет его в Google. Текст становится выделяемым, только когда палец задержался.
  if (/Android/i.test(navigator.userAgent)) {
    const root = document.documentElement, picked = () => { const s = getSelection(); return s && !s.isCollapsed; }; let timer = 0;
    const stop = () => clearTimeout(timer), drop = () => { if (!picked()) root.classList.remove("hold"); };
    root.classList.add("tap");
    addEventListener("touchstart", () => { stop(); drop(); timer = setTimeout(() => root.classList.add("hold"), 280); }, { passive: true });
    addEventListener("touchmove", stop, { passive: true });
    ["touchend", "touchcancel"].forEach(n => addEventListener(n, () => { stop(); setTimeout(drop, 60); }, { passive: true }));
  }

  // ---------- язык ----------
  // Русские подписи берём прямо из index.html, английские из texts-en.js. Ключи: data-t и data-t-<атрибут>.
  const labels = [];
  document.querySelectorAll("*").forEach(el => {
    for (const a of [...el.attributes]) {
      if (a.name !== "data-t" && !a.name.startsWith("data-t-")) continue;
      const attr = a.name.slice(7), read = () => attr ? el.getAttribute(attr) : el.textContent;
      const l = { key: a.value, ru: read(), set: v => attr ? el.setAttribute(attr, v) : el.textContent = Paper.glue(v) };
      labels.push(l); if (!attr) l.set(l.ru);
    }
  });
  function speak(to) {
    if (to === lang || !window.TEXTS[to]) return;
    const old = T().jokes.indexOf(state.year);
    lang = to; document.documentElement.lang = to; document.title = say("title");
    for (const l of labels) l.set(to === "ru" ? l.ru : T().page[l.key]);
    document.querySelectorAll("[data-stamp]").forEach(i => i.src = to === "ru" ? "img/stamp.webp" : "img/stamp-en.webp");
    if (old >= 0) state.year = T().jokes[old]; // готовая шутка переводится, свой текст остаётся как есть
    document.querySelectorAll("[data-card]").forEach(i => i.src = `img/card-${to}.webp`);
    const next = to === "ru" ? "en" : "ru";
    document.querySelectorAll("[data-lang]").forEach(b => { b.textContent = next === "en" ? "English" : "Русский"; b.lang = next; });
    FIELDS.forEach(id => error(id, "")); fill(); aiNote(); if (window.Story) Story.speak();
  }
  // Если отвечает нейросеть, сайт честно говорит об этом.
  function aiNote() {
    if (!AI.url) return;
    document.querySelector("[data-t=safe]").textContent = Paper.glue(say("safeAi")); document.querySelector("[data-t=g6]").textContent = Paper.glue(say("g6Ai"));
  }
  const mark = name => { if (window.Stats) Stats.goal(name); }; // цель без текста письма (js/stats.js)
  const noise = (name, o) => { if (window.Sound) Sound.play(name, o); };
  document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => {
    speak(lang === "ru" ? "en" : "ru");
    try { history.replaceState(history.state, "", lang === "en" ? "#en" : location.pathname + location.search); } catch (e) {}
  });
  addEventListener("hashchange", () => { if (location.hash === "#en" || !location.hash) speak(location.hash ? "en" : "ru"); });

  // ---------- экраны и кнопка «назад» браузера ----------
  // Главная страница длинная: при уходе в письмо запоминаем место и возвращаемся туда же.
  const screens = {};
  let place = 0, door = null;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const leave = b => { place = scrollY; door = b; };
  document.querySelectorAll("[data-screen]").forEach(el => screens[el.dataset.screen] = el);

  const cover = $("cover");
  function show(name, how) {
    if (name === "reply" && !ready()) name = "edit";
    if (name === "hint" && !ready()) name = "edit";
    if (name === "reply" || name === "hint") { prepareAnswer(); Paper.load().then(() => { if (answer) lightCopy(); setTimeout(() => { if (answer) makeLetter().catch(() => {}); }, 900); }).catch(() => {}); }
    if (name === "hint" && state.from === null) state.from = tidy(state.name);
    const from = screen; screen = name;
    for (const k in screens) if (k !== name) { screens[k].hidden = true; drop(screens[k]); }
    screens.edit.classList.remove("arrive"); screens.edit.style.zIndex = "";
    screens[name].hidden = false; cover.classList.remove("go"); screens.cover.classList.remove("leaving");
    fill(); if (name === "cover") if (window.Story) Story.reset();
    if (name === "hint") { if (how !== "keep") setCard(false); drawCard(); }
    if (how !== "still") {
      scrollTo(0, name === "cover" ? place : 0);
      const h = name === "cover" && from !== "cover" && door || screens[name].querySelector("h1,h2");
      if (h) h.focus({ preventScroll: true });
    }
    if (name !== "cover") Paper.load().catch(() => {});
  }
  function go(name, replace) {
    try { history[replace ? "replaceState" : "pushState"]({ screen: name }, ""); } catch (e) {}
    show(name);
  }
  addEventListener("popstate", e => {
    if (!$("seal").hidden) finishSeal();
    for (const id of ["letterBox", "zoom"]) if ($(id).open) $(id).close();
    show((e.state && e.state.screen) || "cover");
  });
  try { history.replaceState({ screen: "cover" }, ""); } catch (e) {}
  document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));

  // ---------- движение ----------
  const running = new Set();
  function move(el, frames, ms, more) {
    if (calm.matches || !el.animate) return Promise.resolve();
    const a = el.animate(frames, Object.assign({ duration: ms, easing: "cubic-bezier(.3,.7,.3,1)", fill: "both" }, more));
    running.add(a);
    return a.finished.catch(() => {}).then(() => { running.delete(a); });
  }
  const drop = el => el.getAnimations && el.getAnimations({ subtree: true }).forEach(a => { if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.cancel(); });

  // Обложка уезжает вниз вместе с конвертом, из него поднимается чистый лист.
  $("start").onclick = () => {
    if (screen !== "cover") return;
    leave($("start"));
    if (calm.matches || !document.body.animate) return go("edit");
    place = 0; screens.cover.classList.add("leaving"); cover.classList.add("go");
    try { history.pushState({ screen: "edit" }, ""); } catch (e) {}
    screen = "edit"; fill(); screens.edit.hidden = false; fill();
    const ed = screens.edit, soft = { easing: "cubic-bezier(.5,0,.75,.3)" };
    ed.style.zIndex = 1; ed.classList.add("arrive");
    move(cover.querySelector(".env"), [{ translate: "0 0" }, { translate: "0 112%" }], 480, soft);
    move(cover.querySelector(".flap"), [{ translate: "0 0" }, { translate: "0 100vh" }], 520, soft);
    move(cover.querySelector(".moroz"), [{ translate: "0 0" }, { translate: "0 100vh" }], 560, Object.assign({ delay: 60 }, soft));
    cover.querySelectorAll(".toy,.fir").forEach(t => move(t, [{ translate: "0 0" }, { translate: "0 -70vh" }], 620, soft));
    const up = { easing: "cubic-bezier(.2,.8,.25,1)", delay: 170 };
    move(ed.querySelector(".sheet"), [{ transform: "translateY(105vh) rotate(3deg)" }, { transform: "none" }], 620, up);
    move(ed.querySelector(".panel"), [{ transform: "translateY(105vh) rotate(-4deg)" }, { transform: "none" }], 700, Object.assign({}, up, { delay: 240 }));
    move(ed.querySelector(".back"), [{ opacity: 0 }, { opacity: 1 }], 300, { delay: 600 }).then(() => {
      if (screen !== "edit") return;
      drop(ed); drop(cover); ed.classList.remove("arrive"); screens.cover.hidden = true; screens.cover.classList.remove("leaving"); ed.style.zIndex = ""; cover.classList.remove("go");
    });
    scrollTo(0, 0);
    ed.querySelector("h2").focus({ preventScroll: true });
    Paper.load().catch(() => {});
  };

  // Кнопки внутри истории: чистый лист поднимается снизу.
  function write(b) {
    if (screen !== "cover") return;
    leave(b); go("edit");
    const ed = screens.edit, up = { easing: "cubic-bezier(.2,.8,.25,1)" };
    ed.classList.add("arrive");
    Promise.all([
      move(ed.querySelector(".sheet"), [{ transform: "translateY(90vh) rotate(3deg)" }, { transform: "none" }], 560, up),
      move(ed.querySelector(".panel"), [{ transform: "translateY(90vh) rotate(-4deg)" }, { transform: "none" }], 640, Object.assign({ delay: 70 }, up))
    ]).then(() => { if (screen === "edit") { drop(ed); ed.classList.remove("arrive"); } });
  }
  document.querySelectorAll("[data-write]").forEach(b => b.onclick = () => write(b));
  // Последняя сцена: имя можно вписать прямо в истории.
  const hello = $("hello");
  hello.oninput = () => {
    const l = Paper.letters(hello.value), max = +$("name").dataset.max;
    if (l.length > max) hello.value = l.slice(0, max).join("");
    state.name = hello.value;
  };
  $("helloForm").onsubmit = e => { e.preventDefault(); write(hello); if (state.name.trim()) $("year").focus({ preventScroll: true }); };

  // ---------- поля ----------
  function grow(el) { el.style.height = "auto"; el.style.height = el.scrollHeight + 2 + "px"; }
  function count(el) {
    const n = Paper.letters(el.value).length, max = +el.dataset.max, c = document.querySelector(`.count[data-for=${el.id}]`);
    c.textContent = say("count", { n, max }); c.classList.toggle("full", n >= max);
  }
  // Показывает state в полях: после возврата назад, отмены или нового письма.
  function fill() {
    for (const id of FIELDS) {
      const el = $(id), v = state[id] || "";
      if (el.value !== v) el.value = v;
      if (el.offsetParent) grow(el);
      count(el);
    }
    if ($("hello").value !== state.name) $("hello").value = state.name;
    for (const k of ["paper", "ink"]) document.querySelector(`input[name=${k}][value=${state[k]}]`).checked = true;
    $("sheet").dataset.paper = state.paper; $("sheet").dataset.ink = state.ink;
    $("undo").hidden = !previous;
  }
  for (const id of FIELDS) {
    const el = $(id), max = +el.dataset.max;
    const read = () => {
      if ("one" in el.dataset && /[\r\n]/.test(el.value)) el.value = el.value.replace(/\s*[\r\n]+\s*/g, " ");
      const l = Paper.letters(el.value);
      if (l.length > max) {
        const at = el.selectionStart; el.value = l.slice(0, max).join("");
        el.setSelectionRange(Math.min(at, el.value.length), Math.min(at, el.value.length));
      }
      state[id] = el.value; grow(el); count(el);
      if (el.value.trim()) error(id, "");
      if (id === "to" || id === "gift" || id === "from") queueCard();
    };
    el.addEventListener("input", e => { if (!e.isComposing) read(); });
    el.addEventListener("compositionend", read);
    if ("one" in el.dataset) el.addEventListener("keydown", e => {
      if (e.key !== "Enter" || e.isComposing) return;
      e.preventDefault();
      const next = { name: "year", year: "wish", to: "gift", gift: "from" }[id];
      if (next) $(next).focus(); else el.blur();
    });
  }
  function error(id, text) {
    const box = $(id + "Err"), el = $(id);
    if (!box) return;
    box.textContent = text; box.hidden = !text;
    if (text) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
  }
  // Проверяет поля, показывает подсказки и ставит курсор в первое незаполненное.
  function check(list) {
    let first = null;
    for (const [id, text] of list) {
      const bad = !(state[id] || "").trim();
      error(id, bad ? text : "");
      if (bad && !first) first = $(id);
    }
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); }
    return !first;
  }
  addEventListener("resize", () => FIELDS.forEach(id => { if ($(id).offsetParent) grow($(id)); }));
  // Клавиатура телефона не должна закрывать активное поле.
  if (window.visualViewport) visualViewport.addEventListener("resize", () => {
    const el = document.activeElement;
    if (!el || !el.classList.contains("line")) return;
    const r = el.getBoundingClientRect(), v = visualViewport;
    if (r.bottom > v.offsetTop + v.height - 12 || r.top < v.offsetTop + 8) el.scrollIntoView({ block: r.height > v.height * .7 ? "end" : "center" });
  });

  $("joke").onclick = () => {
    const list = T().jokes;
    if (joke < 0) joke = Math.floor(Math.random() * list.length) - 1;
    joke = (joke + 1) % list.length;
    if (list[joke] === state.year) joke = (joke + 1) % list.length;
    state.year = list[joke]; fill();
    move($("year"), [{ opacity: .2 }, { opacity: 1 }], 220).then(() => drop($("year")));
    $("live").textContent = state.year;
  };
  document.querySelectorAll("input[name=paper],input[name=ink]").forEach(r => r.onchange = () => {
    state[r.name] = r.value; $("sheet").dataset[r.name] = r.value;
  });

  // ---------- ответ ----------
  const ready = () => !!(state.name.trim() && state.wish.trim());
  const letterData = () => ({ name: tidy(state.name), year: tidy(state.year), wish: tidyWish(state.wish), paper: state.paper, ink: state.ink, lang });
  function prepareAnswer() {
    const d = letterData(), key = JSON.stringify(d);
    if (answer && answer.key === key) return;
    answer = Object.assign({ key }, Reply.reply(d.name, d.wish, T()));
    letterFile = null; const mine = answer;
    $("answer").textContent = Paper.glue(mine.text); $("answer").classList.remove("writing");
    if (!AI.url) return;
    // Встроенный ответ уже готов. Если нейросеть успеет, пока письмо запечатывают, покажем её ответ.
    mine.wait = AI.ask(d, mine.theme).then(t => {
      mine.wait = null; if (t) mine.text = d.name + ", " + t;
      if (answer === mine) { $("answer").textContent = Paper.glue(mine.text); $("answer").classList.remove("writing"); }
    });
    if (mine.wait) { $("answer").textContent = say("writing"); $("answer").classList.add("writing"); }
    $("letterMsg").textContent = "";
  }
  function link(id, blob) { if (urls[id]) URL.revokeObjectURL(urls[id]); return urls[id] = URL.createObjectURL(blob); }
  let making = null;
  function makeLetter() {
    const key = answer.key;
    if (letterFile && letterFile.key === key) return Promise.resolve(letterFile);
    if (making && making.key === key) return making;
    const p = (async () => {
      const d = JSON.parse(key);
      await Paper.load();
      const blob = await Paper.toBlob(Paper.letter(d));
      const f = { key, blob, url: link("letter", blob) };
      if (answer && answer.key === key) {
        letterFile = f;
        $("letterImg").src = f.url;
        $("letterImg").alt = say("letterAlt", d);
      }
      return f;
    })();
    p.key = key; making = p;
    p.catch(() => {}).then(() => { if (making === p) making = null; });
    return p;
  }

  // Для движения и миниатюры хватает лёгкой копии, полный PNG собирается позже.
  function lightCopy() {
    if (answer.light) return answer.light;
    const full = Paper.letter(letterData()), k = document.createElement("canvas");
    k.width = 620; k.height = Math.round(620 * full.height / full.width);
    k.getContext("2d").drawImage(full, 0, 0, k.width, k.height);
    return answer.light = $("thumbImg").src = k.toDataURL("image/jpeg", .85);
  }

  // ---------- запечатывание ----------
  let sealing = 0;
  $("letter").onsubmit = async e => {
    e.preventDefault();
    if (!$("seal").hidden) return;
    if (!check([["name", say("noName")], ["wish", say("noWish")]])) return;
    previous = null; prepareAnswer(); mark("letter_ready");
    if (calm.matches || !document.body.animate) { if (window.Story) Story.lit(); return go("reply"); }
    const run = ++sealing; $("sealBtn").disabled = true;
    let img = null;
    try {
      await Promise.race([Paper.load(), new Promise((_, no) => setTimeout(no, 2500))]);
      img = lightCopy();
    } catch (x) {}
    $("sealBtn").disabled = false;
    if (run !== sealing || screen !== "edit") return;
    if (!img) return go("reply");           // графика не загрузилась: ответ важнее анимации
    await sealShow(img, run);
    if (run === sealing) finishSeal();
  };
  async function sealShow(img, run) {
    const box = $("seal"), fold = $("fold"), bg = `url(${img})`, plain = `url(img/paper-${state.paper}.jpg)`;
    fold.querySelectorAll("u").forEach(u => { u.style.backgroundImage = u.previousElementSibling ? plain : bg; });
    box.hidden = false; document.documentElement.style.overflow = "hidden"; $("skip").focus({ preventScroll: true });
    const [t, , b] = fold.children, w = box.querySelector(".inside").offsetWidth, still = () => run === sealing;
    const mails = [$("mailBack"), $("mailLid"), $("mailFront")], lid = box.querySelector(".lid"), wax = box.querySelector(".wax");
    $("mailLid").style.zIndex = 0; fold.style.zIndex = 1; $("mailFront").style.zIndex = 2;
    const below = `translateY(${innerHeight * .53 + w * .66}px)`;
    mails.forEach(m => m.style.transform = below);
    move(box, [{ opacity: 0 }, { opacity: 1 }], 200);
    await move(fold, [{ transform: "translateY(12%) scale(1.12)" }, { transform: "none" }], 300); if (!still()) return;
    noise("fold1"); noise("fold2", { wait: .3 });
    move(b, [{ transform: "rotateX(0)" }, { transform: "translateZ(1px) rotateX(180deg)" }], 420, { easing: "ease-in-out" });
    await move(t, [{ transform: "rotateX(0)" }, { transform: "translateZ(2px) rotateX(-180deg)" }], 420, { easing: "ease-in-out", delay: 240 }); if (!still()) return;
    const lift = `translateY(${-w * .34}px)`;
    move(fold, [{ transform: "none" }, { transform: lift + " scale(.94)" }], 380);
    await Promise.all(mails.map(m => move(m, [{ transform: below }, { transform: "none" }], 420, { easing: "cubic-bezier(.2,.9,.3,1)" }))); if (!still()) return;
    noise("slide");
    await move(fold, [{ transform: lift + " scale(.94)" }, { transform: `translateY(${w * .11}px) scale(.94)` }], 340, { easing: "ease-in-out" }); if (!still()) return;
    setTimeout(() => { if (still()) $("mailLid").style.zIndex = 3; }, 190);
    noise("turn", { vol: .7 });
    await move(lid, [{ transform: "rotateX(180deg)" }, { transform: "rotateX(0)" }], 380, { easing: "ease-in-out" }); if (!still()) return;
    $("mailLid").style.zIndex = 1; fold.style.visibility = "hidden";
    // клапан закрыт: печать ложится поверх него
    $("mailFront").after($("mailLid")); $("mailLid").style.zIndex = 3; $("mailLid").append(wax);
    noise("stamp", { wait: .22 });
    move(wax, [{ transform: "scale(2.3) rotate(-22deg)", opacity: 0 }, { opacity: 1, offset: .45 }, { transform: "scale(1) rotate(6deg)", opacity: 1 }], 280, { easing: "cubic-bezier(.6,0,.9,.6)" });
    await Promise.all(mails.map(m => move(m, [{ transform: "none" }, { transform: "translateY(7px) scale(.985)" }, { transform: "none" }], 200, { delay: 250 }))); if (!still()) return;
    // морозилка: конверт встаёт на полку, дверца закрывается, утром на его месте ответ
    const ice = $("ice"), door = ice.querySelector(".door"), W = ice.offsetWidth, [mine, back] = ["to", "ans"].map(k => ice.querySelector(".mini." + k)), ease = { easing: "ease-in-out" };
    move(ice, [{ opacity: 0, transform: "translateY(14%) scale(1.06)" }, { opacity: 1, transform: "none" }], 420, { delay: 220 });
    noise("door", { wait: .4 });
    move(door, [{ transform: "rotateY(0)" }, { transform: "rotateY(112deg)" }], 620, { delay: 420, ...ease });
    const shelf = `translate(${-W * .01}px,${W * .333}px) rotate(-4deg) scale(${W * .4 / w})`;
    await Promise.all(mails.map(m => move(m, [{ transform: "none" }, { transform: "translateY(-6%) scale(.96)", offset: .45 }, { transform: shelf }], 1250, { delay: 200, ...ease }))); if (!still()) return;
    move(mine, [{ opacity: 1 }, { opacity: 1 }], 10); mails.forEach(m => move(m, [{ transform: shelf, opacity: 0 }, { transform: shelf, opacity: 0 }], 10));
    await move(door, [{ transform: "rotateY(112deg)" }, { transform: "rotateY(0)" }], 460, { delay: 260, easing: "cubic-bezier(.5,0,.9,.6)" }); if (!still()) return;
    noise("shut");
    move(ice, [{ transform: "none" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], 200);
    mine.style.visibility = "hidden";
    await move($("nightLine"), [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none", offset: .2 }, { opacity: 1, transform: "none" }], 1250, { delay: 100 }); if (!still()) return;
    move($("nightLine"), [{ opacity: 1 }, { opacity: 0 }], 400, { delay: 500 });
    move(back, [{ opacity: 1 }, { opacity: 1 }], 10);
    move(ice.querySelector(".puff"), [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, offset: .35 }, { opacity: 0, transform: "scale(1.5) translateY(-12%)" }], 1300, { delay: 140 });
    noise("door"); noise("puff", { wait: .1 }); noise("bell", { wait: .75 });
    await move(door, [{ transform: "rotateY(0)" }, { transform: "rotateY(112deg)" }], 620, ease); if (!still()) return;
    await move(back, [{ transform: "none" }, { transform: "translateY(-30%) rotate(5deg) scale(1.35)" }], 620, { delay: 420, easing: "cubic-bezier(.3,1.4,.5,1)" });
    if (still()) await new Promise(ok => setTimeout(ok, 300));
  }
  function finishSeal() {
    sealing++; if (window.Story) Story.lit();
    const box = $("seal"), wax = box.querySelector(".wax");
    drop(box); running.clear(); $("fold").style.visibility = ""; $("mailFront").append(wax); $("fold").before($("mailLid"));
    box.querySelectorAll(".mail").forEach(m => m.style.transform = ""); box.querySelector(".mini.to").style.visibility = "";
    box.hidden = true; document.documentElement.style.overflow = "";
    if (screen !== "edit") return;
    go("reply");
    const s = screens.reply;
    s.classList.add("fresh"); setTimeout(() => s.classList.remove("fresh"), 3400);
    const all = [
      move(s.querySelector(".card"), [{ transform: "translateY(70vh)" }, { transform: "none" }], 520, { easing: "cubic-bezier(.2,.85,.3,1)" }),
      move(s.querySelector(".wax2"), [{ transform: "scale(0)" }, { transform: "none" }], 260, { delay: 640 })
    ];
    Promise.all(all).then(() => drop(s));
  }
  $("skip").onclick = finishSeal;
  $("seal").addEventListener("keydown", e => {
    if (e.key === "Escape") finishSeal();
    if (e.key === "Tab") e.preventDefault(); // в окне одна кнопка
  });

  $("editLetter").onclick = () => go("edit");
  $("toHint").onclick = () => go("hint");
  $("newLetter").onclick = () => {
    previous = { state, answer }; state = blank(); answer = null; letterFile = null; cardFile = null;
    ["name", "wish", "to", "gift", "from"].forEach(id => error(id, ""));
    go("edit");
  };
  $("undoBtn").onclick = () => {
    state = previous.state; previous = null; answer = null;
    fill(); $("live").textContent = say("restored"); screens.edit.querySelector("h2").focus({ preventScroll: true });
  };

  // ---------- сохранение и отправка ----------
  const LETTER = "pismo-dedu-morozu.png", CARD = "namek-ot-deda-moroza.png";
  async function save(blob, name) {
    if (window.saveFile) return window.saveFile(blob, name);
    const a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  const asFile = (blob, name) => { try { return new File([blob], name, { type: "image/png" }); } catch (e) { return null; } };
  function canShare(blob, name) {
    const f = asFile(blob, name);
    try { return !!(f && navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; }
  }
  // Возвращает текст для человека или пустую строку, если всё в порядке либо меню просто закрыли.
  // Вместе с картинкой уходит строчка со ссылкой на сайт. Если телефон не умеет отправлять их вместе, уходит одна картинка.
  async function share(blob, name, text) {
    const only = { files: [asFile(blob, name)] }, full = { ...only, text };
    try { await navigator.share(navigator.canShare(full) ? full : only); return ""; }
    catch (e) { return e && e.name === "AbortError" ? "" : say("shareFailed"); }
  }

  async function openLetter(download) {
    const b = $("saveLetter"); b.disabled = true; $("letterMsg").textContent = "";
    try {
      const f = await makeLetter();
      $("shareLetterWrap").hidden = !canShare(f.blob, LETTER);
      $("boxMsg").textContent = download ? say("hold") : "";
      const box = $("letterBox");
      if (box.showModal) { if (!box.open) box.showModal(); } else box.setAttribute("open", "");
      $("letterTitle").focus();
      if (download) await save(f.blob, LETTER);
    } catch (e) { $($("letterBox").open ? "boxMsg" : "letterMsg").textContent = e && e.human || say("retry"); }
    b.disabled = false;
  }
  $("saveLetter").onclick = () => openLetter(true);
  $("thumb").onclick = () => openLetter(false);
  $("saveAgain").onclick = async () => {
    try { await save(letterFile.blob, LETTER); $("boxMsg").textContent = say("hold"); } catch (e) { $("boxMsg").textContent = e && e.human || say("retry"); }
  };
  $("shareLetter").onclick = async () => { $("boxMsg").textContent = await share(letterFile.blob, LETTER, say("letterFrom")); };
  $("closeBox").onclick = () => { const b = $("letterBox"); b.close ? b.close() : b.removeAttribute("open"); };
  $("letterBox").addEventListener("click", e => { if (e.target === $("letterBox")) $("closeBox").click(); });

  // ---------- открытка ----------
  const cardData = () => ({ to: tidy(state.to), gift: tidy(state.gift), from: tidy(state.from || ""), lang });
  let queued = 0;
  function queueCard() { if (!queued) queued = requestAnimationFrame(() => { queued = 0; drawCard(); }); }
  async function drawCard() {
    try {
      await Paper.load();
      if (screen !== "hint" || cardReady) return;
      $("cardView").getContext("2d").drawImage(Paper.card(cardData()), 0, 0);
    } catch (e) { $("hintMsg").textContent = ""; }
  }
  function setCard(on) {
    cardReady = on; screens.hint.classList.toggle("ready", on);
    $("cardBig").hidden = !on; $("cardView").hidden = on; $("cardMsg").textContent = "";
    if (!on) { fill(); queueCard(); }
  }
  $("hintForm").onsubmit = async e => {
    e.preventDefault(); $("hintMsg").textContent = "";
    if (!check([["to", say("noTo")], ["gift", say("noGift")], ["from", say("noFrom")]])) return;
    const b = $("makeCard"); b.disabled = true;
    try {
      await Paper.load();
      const d = cardData(), blob = await Paper.toBlob(Paper.card(d));
      cardFile = blob; $("cardImg").src = link("card", blob);
      $("cardImg").alt = say("cardAlt", d);
      const can = canShare(blob, CARD);
      $("shareWrap").hidden = !can;
      $("doneText").textContent = say(can ? "doneShare" : "doneSave");
      mark("card_ready");
      setCard(true); scrollTo(0, 0); screens.hint.querySelector(".done h2").focus({ preventScroll: true });
    } catch (x) { $("hintMsg").textContent = say("retry"); }
    b.disabled = false;
  };
  $("cardBig").onclick = () => { const z = $("zoom"); if (!z.showModal) return; $("zoomImg").src = $("cardImg").src; $("zoomImg").alt = $("cardImg").alt; z.showModal(); };
  $("zoom").onclick = () => $("zoom").close();
  $("editCard").onclick = () => { setCard(false); scrollTo(0, 0); $("gift").focus({ preventScroll: true }); };
  $("saveCard").onclick = async () => {
    try { await save(cardFile, CARD); $("cardMsg").textContent = say("hold"); } catch (e) { $("cardMsg").textContent = e && e.human || say("retry"); }
  };
  $("share").onclick = async () => { $("cardMsg").textContent = await share(cardFile, CARD, say("cardFrom")); };

  // ---------- видимый фокус у билетов ----------
  document.addEventListener("focusin", e => { const t = e.target.closest && e.target.closest(".tk"); if (t && e.target.matches(":focus-visible")) t.classList.add("focus"); });
  document.addEventListener("focusout", e => { const t = e.target.closest && e.target.closest(".tk"); if (t) t.classList.remove("focus"); });

  fill(); aiNote();
  if (location.hash === "#en") speak("en"); // адрес с #en сразу открывает английскую версию
  // Графику для письма тихо подгружаем, когда обложка уже показана.
  addEventListener("load", () => setTimeout(() => Paper.load().catch(() => {}), 1500));
})();
