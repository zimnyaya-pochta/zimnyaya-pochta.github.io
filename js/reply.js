/* Подбор ответа. Работает прямо в браузере и ничего никуда не отправляет.
   Тему определяем по началам слов. Знак «=» в списке значит «слово целиком». */
(function () {
  const THEMES = {
    travel: "мор(е|я|ю|ем|ям|ях)=|океан|отпуск|путешеств|поездк|поех|съезд|слета|улет|полет|билет|самолет|пляж|чемодан|курорт|заграниц|горы=|горах=|гор=|байкал|алта(й|я|е)=|камчатк|карели|сочи=|итали|япони|грузи(я|и|ю)=|турци|таиланд|вьетнам|париж|кругосвет|круиз|поход=|похода=|палатк",
    home: "квартир|ипотек|ремонт|дом=|дома=|доме=|домик|жиль|комнат|переезд|переехать|кухн|новосель|диван|балкон|дач(а|у|е|и)=",
    rest: "отдых|отдохн|высп|поспа|спать=|сна=|сон=|тишин|тихо=|поко(й|я|ю)=|выходн|расслаб|выдохн|лениться|ничегонедела|каникул|пауз",
    work: "работ|рабоч|начальни|повышени|коллег|проект|дедлайн|карьер|увол|вакан|клиент|созвон|бизнес|заказчи|офис|удаленк",
    money: "деньг|денег|деньж|зарплат|преми(я|ю|и)=|миллион|миллиард|кредит|долг(и|ов)?=|богат|финанс|доход",
    love: "любов|любви|любим|влюб|отношен|свидан|замуж|женить|свадьб|обним|объяти|поцел|романт|парня=|девушк|мужа=|жену=|взаимност",
    gifts: "подар|телефон|айфон|iphone|ноутбук|наушник|духи=|кольц|серьг|книг|приставк|велосипед|сапог|плать|часы=|свитер|пижам|украшени|фотоаппарат|кофемашин|плед|самокат|сертификат|игрушк|конструктор|lego|лего="
  };

  // Чувствительные темы. Если сомневаемся, отвечаем бережно, а не шутим.
  const GENTLE = "здоровь|здоровы(м|й|х|ми|е)?=|здоров(а)?=|выздор|болезн|боле(ю|ет|ть|л|ла|ли|ем|ют)=|заболе|боль=|боли=|больн|рак(а|ом)?=|онколог|опухол|диагноз|операци|инвалид|лечени|вылеч|ремисси|депресс|тревог|тревож|паническ|выгорани|умер|умир|смерт|похорон|погиб|гибел|скорб|горе=|горя=|горем=|утрат|одинок|одиноч|развод(а|е|ом)?=|развел(ись|ся|ась)=|расстал|расстава|расстать|измен(а|ы|ил|ила)=|войн|фронт(а|е|у|ом)?=|мобилизац|насили|бесплоди|забеременеть|выкидыш|зависимост|алкогол|плачет=|плачем=";
  const GENTLE_PHRASE = [
    /мне\s+(очень\s+|так\s+|сейчас\s+)?(страшно|плохо|тяжело|грустно|больно)(?!\s+(хоч|нуж|интерес))/,
    /потеря\S*\s+(\S+\s+)?(мам|пап|отц|сын|доч|муж|жен|брат|сестр|друг|подруг|бабуш|дедуш|близк|ребен)/,
    /(остал\S*|остать?ся|остаюсь|живу|встреча\S*)\s+(\S+\s+){0,3}(один|одна|одной|одному)(\s|$|[.,!?])/,
    /(никому\s+не\s+нуж|никого\s+(нет|не\s+осталось)|не\s+с\s+кем)/,
    /плачу(?!\s+(за|по|ипотек|налог|кредит|аренд|деньг))(\s|$|[.,!?])/
  ];
  const URGENT = [
    /не\s+(хочу|хочется|вижу\s+смысла)\s+(больше\s+)?жить(?!\s+(со?\s|у\s|здесь|тут|там|рядом|вместе|(в|на)\s+(?!(этом\s+)?(мире|свете))))/,
    /жить\s+(больше\s+)?не\s+(хочу|хочется)(?!\s+(со?\s|здесь|тут|там))/,
    /не\s+могу\s+(больше\s+)?жить(?!\s+без)(\s*$|[.,!?]|\s+дальше)/,
    /нет\s+(смысла|сил)\s+жить|покончить|суицид|самоубий|уби(ть|л|ла|ю)\s+себя|сч[её]ты\s+с\s+жизнью|руки\s+на\s+себя/,
    /(хочу|хочется)\s+(умереть|сдохнуть)|(хочу|хочется)\s+исчезнуть(?!\s+(на|в|из|с|от)\s)/,
    /не\s+проснуться|(порезать|режу)\s+(себя|вены)/
  ];

  // «Не хватает отпуска» и «не могу без моря» это желания, а не отказы.
  const NOT_A_REFUSAL = /не\s+(хвата\S*|только|могу\s+(жить\s+)?без|можем\s+без|против|прочь|могу\s+дождаться|терпится|был|была|были|бывал\S*|помешал\S*|отказал\S*)(?=\s|$)/g;
  const EVENT_TICKETS = /билет\S*\s+(на|в)\s+(\S+\s+)?(концерт|театр|балет|опер|кино|матч|хоккей|футбол|спектакл|мюзикл)\S*/g;

  const compile = list => new RegExp("^(?:" + list.replace(/=/g, "$") + ")");
  const themes = Object.keys(THEMES).map(k => [k, compile(THEMES[k])]);
  const gentle = compile(GENTLE);
  const wordsOf = s => s.match(/[a-zа-я0-9-]+/g) || [];

  // Темы, которые часто стоят рядом и по смыслу не спорят. Остальные «ничьи» получают нейтральный ответ.
  const TOGETHER = [["rest", "travel", "travel"], ["money", "work", "money"], ["love", "travel", "travel"]];

  // Конкретные слова письма: собака, море, созвоны. Ответы на них лежат в texts.js, раздел details.
  const details = {}, found = [];
  function look(lang, w, phrase) {
    const D = window.TEXTS[lang].details, list = details[lang] || (details[lang] = Object.keys(D).map(k => {
      const [one, two] = [false, true].map(f => D[k][0].split("|").filter(x => x.includes("\\s") === f).join("|"));
      return [k, new RegExp("^(?:" + (one || "=").replace(/=/g, "$") + ")"), two && new RegExp("(?:^|\\s)(?:" + two.replace(/=/g, "$") + ")")];
    }));
    for (const [k, re, many] of list) if ((phrase ? many && many.test(w) : re.test(w)) && !found.includes(k)) found.push(k);
  }

  function theme(text) {
    found.length = 0;
    let t = text.toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
    if (URGENT.some(re => re.test(t))) return "urgent";
    t = t.replace(/звездн\S*\s+войн\S*/g, " ").replace(/смертельно/g, " ");
    if (GENTLE_PHRASE.some(re => re.test(t)) || wordsOf(t).some(w => gentle.test(w))) return "gentle";

    t = t.replace(EVENT_TICKETS, " подарок ").replace(NOT_A_REFUSAL, " ").replace(/не\s+(хочу|хочется|надо|нужно|нужна|нужен|нужны)(?=\s)/g, "не");
    const score = {};
    for (const clause of t.split(/[.,;:!?()]+|\s(?:но|а|зато|лучше|хочу|хочется|и больше)\s/)) {
      let not = 0; // сколько следующих слов ещё под отрицанием
      for (const w of wordsOf(clause)) {
        if (w === "и") continue;
        if (/^(не|нет|никак\S*|хватит|кроме|надоел\S*|устал\S*|меньше)$/.test(w)) { not = 4; continue; }
        if (/^(без|вместо)$/.test(w)) { not = 2; continue; }
        if (not <= 0) for (const [k, re] of themes) {
          if (re.test(w)) score[k] = (score[k] || 0) + (/^подар/.test(w) ? 0.5 : 1);
        }
        if (not <= 0) look("ru", w);
        not--;
      }
    }
    if (!/(^|\s)(не|без|нет)\s/.test(t)) look("ru", t, true);
    return best(score, TOGETHER);
  }
  function best(score, together) {
    const top = Object.entries(score).sort((a, b) => b[1] - a[1]);
    if (!top.length) return "any";
    const tied = top.filter(x => x[1] === top[0][1]).map(x => x[0]);
    if (tied.length === 1) return tied[0];
    const pair = tied.length === 2 && together.find(p => tied.includes(p[0]) && tied.includes(p[1]));
    return pair ? pair[2] : "any";
  }

  // Английские пожелания разбираем по своим спискам (reply-en.js), правила те же.
  const E = window.REPLY_EN;
  const enThemes = E ? Object.keys(E.themes).map(k => [k, compile(E.themes[k])]) : [], enGentle = E && compile(E.gentle);
  function themeEn(text) {
    found.length = 0;
    let t = text.toLowerCase().replace(/[’‘`]/g, "'").replace(/\bcan't\b|\bcan not\b/g, "cannot").replace(/\bwon't\b/g, "will not").replace(/n't\b/g, " not")
      .replace(/\bi'm\b/g, "i am").replace(/\bit's\b/g, "it is").replace(/\bi'd\b/g, "i would").replace(/\bdo not\b/g, "not").replace(/\b(wanna)\b/g, "want to").replace(/\s+/g, " ").trim();
    if (E.urgent.some(re => re.test(t))) return "urgent";
    for (const [re, to] of E.phrases) t = t.replace(re, to);
    if (E.gentlePhrase.some(re => re.test(t)) || wordsOf(t).some(w => enGentle.test(w))) return "gentle";
    const score = {};
    for (const clause of t.replace(/\bnot (really )?(want|need|like|wish)\b/g, "not").split(E.split)) {
      let not = 0;
      for (const w of wordsOf(clause)) {
        if (E.skip.test(w)) continue;
        if (E.no4.test(w)) { not = 4; continue; }
        if (E.no2.test(w)) { not = 2; continue; }
        if (not <= 0) for (const [k, re] of enThemes) if (re.test(w)) score[k] = (score[k] || 0) + (/^(gift|present)/.test(w) ? .5 : 1);
        if (not <= 0) look("en", w);
        not--;
      }
    }
    if (!/\b(not|no|without|never)\b/.test(t)) look("en", text.toLowerCase(), true);
    return best(score, E.together);
  }

  // Один и тот же текст всегда получает один и тот же ответ.
  const detect = wish => E && !/[а-яё]/i.test(wish) ? themeEn(wish) : theme(wish);
  function reply(name, wish, texts) {
    const key = detect(wish), d = key !== "urgent" && key !== "gentle" && found.map(k => texts.details[k]).filter(Boolean)[0], list = d ? [d[1]] : texts.replies[key];
    let h = 7;
    for (const c of wish.trim()) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return { theme: key, detail: d ? found[0] : "", text: name + ", " + list[h % list.length] };
  }
  window.Reply = { theme: detect, reply };
})();
