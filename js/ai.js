/* Ответы нейросети. Пока адрес пустой, сайт отвечает сам и письмо никуда не уходит.
   Чтобы включить, впишите адрес своего обработчика (папка worker, инструкция в README). */
window.AI = {
  url: "",
  // Возвращает готовый ответ или null: тогда сайт берёт встроенный. Имя не отправляется.
  ask(d, theme) {
    if (!this.url || theme === "urgent" || theme === "gentle") return Promise.resolve(null);
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000);
    return fetch(this.url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ wish: d.wish, year: d.year, lang: d.lang }), signal: stop.signal, credentials: "omit", referrerPolicy: "origin" })
      .then(r => r.ok ? r.json() : null).then(j => j && typeof j.text === "string" && j.text.length > 40 && j.text.length < 420 ? j.text.replace(/\s+/g, " ").trim() : null)
      .catch(() => null).finally(() => clearTimeout(t));
  }
};
