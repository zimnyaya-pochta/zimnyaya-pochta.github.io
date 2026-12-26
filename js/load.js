/* Экран загрузки: на каждую готовую картинку в доме загорается окно.
   Показывается не меньше секунды и не дольше шести, даже если сеть подвела. */
(function () {
  const root = document.documentElement, box = document.getElementById("dusk"); if (!box) return;
  const panes = [...box.querySelectorAll(".pw")], side = matchMedia("(min-aspect-ratio: 1/1)").matches ? "-l" : "";
  const FIRST = ["house" + side, "house-lit" + side, "moroz", "fir", "child", "room" + side, "rim" + side, "sash" + side, "clock", "plane", "stamp"].map(n => `img/${n}.webp`)
    .concat(side ? "img/envelope.jpg" : ["img/envelope-m.jpg", "img/tree.webp"], "img/tartan.jpg");
  const ORDER = [5, 2, 9, 0, 7, 10, 3, 8, 1, 6, 11, 4], PACE = 85, t0 = performance.now();
  let ready = 0, lit = 0, over = false;
  const one = src => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => { (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(ok); }; i.src = src; }).then(() => { ready++; });
  const all = FIRST.map(one); if (document.fonts) all.push(document.fonts.ready.then(() => { ready++; box.classList.add("type"); }));
  const step = setInterval(() => {
    const late = performance.now() - t0 > 6000;
    if (lit < ORDER.length && (late || lit < Math.floor(ready / all.length * ORDER.length))) { panes[ORDER[lit]].classList.add("on"); lit++; }
    if ((lit === ORDER.length || late) && !over) { over = true; clearInterval(step); setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(open)), 420); }
  }, PACE);
  function open() {
    root.classList.remove("wait"); box.classList.add("out"); setTimeout(() => box.remove(), 550);
    dispatchEvent(new Event("opened"));
  }
})();
