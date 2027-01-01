/* Яндекс Метрика. Пока номер счётчика пустой, файл ничего не делает.
   Счётчик загружается при заходе, посетителю показываем уведомление про куки. Кто отключил статистику, у того счётчик не загружается.
   Тексты писем, имена и подарки сюда не передаются: в целях только название кнопки. Запись визитов и карта кликов выключены. */
(function () {
  const ID = "115935227"; // номер счётчика, пустая строка выключает статистику
  const KEY = "stat", YEAR = 365 * 864e5;
  window.Stats = { goal() {} };
  if (!/^\d+$/.test(ID)) return;
  const $ = id => document.getElementById(id), bar = $("statbar"), page = $("statmore"); let on = false;
  // "yes": уведомление прочитано, "no": статистика отключена
  const saved = () => { try { const [v, t] = (localStorage.getItem(KEY) || "").split(" "); return Date.now() - t < YEAR ? v : ""; } catch (e) { return ""; } };
  const keep = v => { try { localStorage.setItem(KEY, v + " " + Date.now()); } catch (e) {} };
  function start() {
    if (on) return; on = true;
    window.ym = window.ym || function () { (ym.a = ym.a || []).push(arguments); }; ym.l = Date.now();
    const s = document.createElement("script"); s.async = true; s.src = "https://mc.yandex.ru/metrika/tag.js?id=" + ID; document.head.append(s);
    ym(+ID, "init", { webvisor: false, clickmap: false, trackLinks: true, accurateTrackBounce: true });
  }
  function goal(name, about) { if (on) ym(+ID, "reachGoal", name, about); }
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

  const look = () => { $("statOff").hidden = !on; $("statOn").hidden = on; };
  const open = () => { look(); page.showModal ? page.showModal() : page.setAttribute("open", ""); };
  const close = () => page.close ? page.close() : page.removeAttribute("open");
  $("statOk").onclick = () => { keep("yes"); bar.hidden = true; };
  $("statInfo").onclick = $("statAgain").onclick = open; $("statClose").onclick = close; $("statAgain").hidden = false;
  $("statOn").onclick = () => { keep("yes"); start(); look(); };
  // загруженный счётчик остановить нельзя, поэтому стираем его куки и записи и открываем страницу заново
  $("statOff").onclick = () => {
    keep("no");
    document.cookie.split("; ").map(c => c.split("=")[0]).filter(n => /^_ym/.test(n)).forEach(n => { document.cookie = n + "=; path=/; max-age=0"; document.cookie = n + "=; path=/; max-age=0; domain=" + location.hostname; });
    try { Object.keys(localStorage).filter(n => /^_ym/.test(n)).forEach(n => localStorage.removeItem(n)); } catch (e) {}
    location.reload();
  };
  const v = saved(); if (v !== "no") start(); if (!v) bar.hidden = false;
})();
