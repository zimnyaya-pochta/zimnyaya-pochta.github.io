/* Яндекс Метрика. Пока номер счётчика пустой, файл ничего не делает.
   Счётчик загружается только после согласия, до него и после отказа с сайта ничего не уходит.
   Тексты писем, имена и подарки сюда не передаются: в целях только название кнопки. Запись визитов и карта кликов выключены. */
(function () {
  const ID = "115935227"; // номер счётчика, пустая строка выключает статистику
  const KEY = "stat", YEAR = 365 * 864e5;
  window.Stats = { goal() {} };
  if (!/^\d+$/.test(ID)) return;
  const bar = document.getElementById("statbar"), page = document.getElementById("statmore"); let on = false, early = [];
  const saved = () => { try { const [v, t] = (localStorage.getItem(KEY) || "").split(" "); return Date.now() - t < YEAR ? v : ""; } catch (e) { return ""; } };
  const keep = v => { try { localStorage.setItem(KEY, v + " " + Date.now()); } catch (e) {} };
  function start() {
    if (on) return; on = true;
    window.ym = window.ym || function () { (ym.a = ym.a || []).push(arguments); }; ym.l = Date.now();
    const s = document.createElement("script"); s.async = true; s.src = "https://mc.yandex.ru/metrika/tag.js?id=" + ID; document.head.append(s);
    ym(+ID, "init", { webvisor: false, clickmap: false, trackLinks: true, accurateTrackBounce: true });
    early.forEach(x => goal(...x)); early = [];
  }
  // нажатия до ответа на вопрос лежат в памяти вкладки и уходят только после согласия
  function goal(name, about) {
    if (on) return ym(+ID, "reachGoal", name, about);
    if (saved() === "no") return; early.push([name, about]); if (name === "letter_ready") setTimeout(ask, 6000);
  }
  function ask() { if (!on && !saved()) bar.hidden = false; }
  window.Stats = { goal };

  // где на странице нажали «Написать письмо»
  const PLACES = [["#start", "обложка"], ["#quick", "красная кнопка сверху"], ["#s-post", "холодильник"], ["#s-lamp", "лампа"], ["#s-house", "дом с окнами"], ["#postbox", "чужое письмо"], ["#s-how", "как это работает"], ["#s-end", "конец истории"]];
  document.addEventListener("click", e => {
    const b = e.isTrusted && e.target.closest && e.target.closest("button, a"); if (!b) return;
    if (b.id === "start" || "write" in b.dataset || b.id === "pbWrite" || b.closest("#helloForm")) { const p = PLACES.find(x => b.closest(x[0])); goal("write", { "откуда": p ? p[1] : "другое" }); }
    else if (b.id === "share" || b.id === "shareLetter") goal("share", { "что": b.id === "share" ? "открытка" : "письмо" });
    else if (b.id === "saveCard" || b.id === "saveLetter") goal("save", { "что": b.id === "saveCard" ? "открытка" : "письмо" });
    else if (b.id === "snd") goal("music");
    else if (b.closest(".by")) goal("author", { "куда": /t\.me/.test(b.href) ? "Telegram" : "Behance" });
  }, true);

  document.getElementById("statYes").onclick = () => { keep("yes"); bar.hidden = true; start(); };
  document.getElementById("statNo").onclick = () => { const was = on; keep("no"); early = []; bar.hidden = true; if (was) location.reload(); };
  document.getElementById("statInfo").onclick = () => page.showModal ? page.showModal() : page.setAttribute("open", "");
  document.getElementById("statClose").onclick = () => page.close ? page.close() : page.removeAttribute("open");
  const again = document.getElementById("statAgain"); again.hidden = false; again.onclick = () => { bar.hidden = false; };
  const v = saved(); if (v === "yes") start(); else if (v !== "no") {
    // вопрос появляется, когда обложка уже пролистана, чтобы не закрывать главную кнопку
    const peek = () => { if (scrollY > innerHeight * .9) { removeEventListener("scroll", peek); ask(); } }; addEventListener("scroll", peek, { passive: true });
  }
})();
