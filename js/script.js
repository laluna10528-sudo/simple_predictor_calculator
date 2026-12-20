/* =========================================================
   Lead Predictor — calculator logic + translations
   Shared script (loaded by every page)

   Funnel (worked backwards from the revenue goal):
     customers = revenue / average order value
     leads     = customers / lead response rate
     prospects = leads / prospect response rate
   The totals are spread evenly over the campaign months,
   and the chart shows the running total for each month.
   ========================================================= */

(function () {
  "use strict";

  /* =======================================================
     1. Translations
     - Elements with data-i18n="key" get their text replaced.
     - Elements with data-i18n-aria="key" get their aria-label replaced.
     - {name} placeholders are filled in by t(key, { name: value }).
     - "monthWord" holds plural forms, chosen with Intl.PluralRules.
     ======================================================= */

  const I18N = {
    en: {
      locale: "en-US",
      themeDark: "Switch to night mode",
      themeLight: "Switch to day mode",
      reset: "Reset",
      defaultCurrency: "USD",
      currency: "Currency",
      goal: "Revenue goal: {amount}",
      pageTitle: "Lead Predictor — Brick Calculator",
      language: "Language",
      tagline: "Build your sales funnel, one brick at a time.",
      inputsTitle: "Campaign Bricks",
      inputsSub: "Tell us your goal and we'll stack the funnel.",
      startDate: "Campaign Start",
      endDate: "Campaign End",
      revenue: "Total Revenue",
      orderValue: "Avg. Order Value",
      chartTitle: "Monthly Funnel Tower",
      prospects: "Prospects",
      leads: "Leads",
      customers: "Customers",
      resultsTitle: "You Need",
      note: "over {months} · {perMonth} prospects / month",
      monthWord: { one: "month", other: "months" },
      leadRate: "Lead Response Rate",
      prospectRate: "Prospect Response Rate",
      ratesAria: "Response rates",
      month: "Month #{n}",
      errDates: "Pick a start and an end date.",
      errOrder: "The campaign must end after it starts.",
      errRevenue: "Total revenue must be 0 or more.",
      errAov: "Average order value must be above 0.",
      errMax: "Keep the campaign within {max} months.",
    },

    de: {
      locale: "de-DE",
      themeDark: "Nachtmodus einschalten",
      themeLight: "Tagmodus einschalten",
      reset: "Zurücksetzen",
      defaultCurrency: "EUR",
      currency: "Währung",
      goal: "Umsatzziel: {amount}",
      pageTitle: "Lead Predictor — Baustein-Rechner",
      language: "Sprache",
      tagline: "Bau deinen Verkaufstrichter – Stein für Stein.",
      inputsTitle: "Kampagnen-Steine",
      inputsSub: "Nenne dein Ziel – wir stapeln den Trichter.",
      startDate: "Kampagnenstart",
      endDate: "Kampagnenende",
      revenue: "Gesamtumsatz",
      orderValue: "Ø Bestellwert",
      chartTitle: "Monatlicher Trichterturm",
      prospects: "Interessenten",
      leads: "Leads",
      customers: "Kunden",
      resultsTitle: "Du brauchst",
      note: "in {months} · {perMonth} Interessenten / Monat",
      monthWord: { one: "Monat", other: "Monaten" },
      leadRate: "Lead-Antwortquote",
      prospectRate: "Interessenten-Antwortquote",
      ratesAria: "Antwortquoten",
      month: "Monat {n}",
      errDates: "Wähle ein Start- und ein Enddatum.",
      errOrder: "Die Kampagne muss nach dem Start enden.",
      errRevenue: "Der Gesamtumsatz muss 0 oder mehr betragen.",
      errAov: "Der durchschnittliche Bestellwert muss über 0 liegen.",
      errMax: "Die Kampagne darf höchstens {max} Monate dauern.",
    },

    bg: {
      locale: "bg-BG",
      themeDark: "Включи нощен режим",
      themeLight: "Включи дневен режим",
      reset: "Нулиране",
      defaultCurrency: "EUR",
      currency: "Валута",
      goal: "Цел за приходи: {amount}",
      pageTitle: "Lead Predictor — Калкулатор от тухлички",
      language: "Език",
      tagline: "Изградете фунията си за продажби – тухличка по тухличка.",
      inputsTitle: "Тухлички на кампанията",
      inputsSub: "Кажете ни целта си, а ние ще подредим фунията.",
      startDate: "Начало на кампанията",
      endDate: "Край на кампанията",
      revenue: "Общи приходи",
      orderValue: "Средна стойност на поръчка",
      chartTitle: "Месечна кула на фунията",
      prospects: "Потенциални клиенти",
      leads: "Лийдове",
      customers: "Клиенти",
      resultsTitle: "Нужни са ви",
      note: "за {months} · {perMonth} потенциални клиенти / месец",
      monthWord: { one: "месец", other: "месеца" },
      leadRate: "Процент отговор на лийдове",
      prospectRate: "Процент отговор на потенциални клиенти",
      ratesAria: "Проценти на отговор",
      month: "Месец {n}",
      errDates: "Изберете начална и крайна дата.",
      errOrder: "Кампанията трябва да приключи след началото си.",
      errRevenue: "Общите приходи трябва да са 0 или повече.",
      errAov: "Средната стойност на поръчка трябва да е над 0.",
      errMax: "Кампанията не може да е по-дълга от {max} месеца.",
    },

    el: {
      locale: "el-GR",
      themeDark: "Ενεργοποίηση νυχτερινής λειτουργίας",
      themeLight: "Ενεργοποίηση ημερήσιας λειτουργίας",
      reset: "Επαναφορά",
      defaultCurrency: "EUR",
      currency: "Νόμισμα",
      goal: "Στόχος εσόδων: {amount}",
      pageTitle: "Lead Predictor — Υπολογιστής με τουβλάκια",
      language: "Γλώσσα",
      tagline: "Χτίστε το χωνί πωλήσεών σας, τουβλάκι-τουβλάκι.",
      inputsTitle: "Τουβλάκια καμπάνιας",
      inputsSub: "Πείτε μας τον στόχο σας και θα στήσουμε το χωνί.",
      startDate: "Έναρξη καμπάνιας",
      endDate: "Λήξη καμπάνιας",
      revenue: "Συνολικά έσοδα",
      orderValue: "Μέση αξία παραγγελίας",
      chartTitle: "Μηνιαίος πύργος χωνιού",
      prospects: "Υποψήφιοι",
      leads: "Ενδιαφερόμενοι",
      customers: "Πελάτες",
      resultsTitle: "Χρειάζεστε",
      note: "σε {months} · {perMonth} υποψήφιοι / μήνα",
      monthWord: { one: "μήνα", other: "μήνες" },
      leadRate: "Ποσοστό απόκρισης ενδιαφερομένων",
      prospectRate: "Ποσοστό απόκρισης υποψηφίων",
      ratesAria: "Ποσοστά απόκρισης",
      month: "Μήνας {n}",
      errDates: "Επιλέξτε ημερομηνία έναρξης και λήξης.",
      errOrder: "Η καμπάνια πρέπει να λήγει μετά την έναρξή της.",
      errRevenue: "Τα συνολικά έσοδα πρέπει να είναι 0 ή περισσότερα.",
      errAov: "Η μέση αξία παραγγελίας πρέπει να είναι πάνω από 0.",
      errMax: "Η καμπάνια δεν μπορεί να ξεπερνά τους {max} μήνες.",
    },

    es: {
      locale: "es-ES",
      themeDark: "Activar modo noche",
      themeLight: "Activar modo día",
      reset: "Restablecer",
      defaultCurrency: "EUR",
      currency: "Moneda",
      goal: "Objetivo de ingresos: {amount}",
      pageTitle: "Lead Predictor — Calculadora de bloques",
      language: "Idioma",
      tagline: "Construye tu embudo de ventas, bloque a bloque.",
      inputsTitle: "Bloques de la campaña",
      inputsSub: "Cuéntanos tu objetivo y apilaremos el embudo.",
      startDate: "Inicio de la campaña",
      endDate: "Fin de la campaña",
      revenue: "Ingresos totales",
      orderValue: "Valor medio del pedido",
      chartTitle: "Torre mensual del embudo",
      prospects: "Prospectos",
      leads: "Leads",
      customers: "Clientes",
      resultsTitle: "Necesitas",
      note: "en {months} · {perMonth} prospectos / mes",
      monthWord: { one: "mes", other: "meses" },
      leadRate: "Tasa de respuesta de leads",
      prospectRate: "Tasa de respuesta de prospectos",
      ratesAria: "Tasas de respuesta",
      month: "Mes {n}",
      errDates: "Elige una fecha de inicio y una de fin.",
      errOrder: "La campaña debe terminar después de empezar.",
      errRevenue: "Los ingresos totales deben ser 0 o más.",
      errAov: "El valor medio del pedido debe ser mayor que 0.",
      errMax: "La campaña no puede durar más de {max} meses.",
    },

    fr: {
      locale: "fr-FR",
      themeDark: "Activer le mode nuit",
      themeLight: "Activer le mode jour",
      reset: "Réinitialiser",
      defaultCurrency: "EUR",
      currency: "Devise",
      goal: "Objectif de CA : {amount}",
      pageTitle: "Lead Predictor — Calculateur en briques",
      language: "Langue",
      tagline: "Construisez votre entonnoir de vente, brique par brique.",
      inputsTitle: "Briques de campagne",
      inputsSub: "Indiquez votre objectif, nous empilerons l’entonnoir.",
      startDate: "Début de campagne",
      endDate: "Fin de campagne",
      revenue: "Chiffre d’affaires total",
      orderValue: "Panier moyen",
      chartTitle: "Tour mensuelle de l’entonnoir",
      prospects: "Prospects",
      leads: "Leads",
      customers: "Clients",
      resultsTitle: "Il vous faut",
      note: "sur {months} · {perMonth} prospects / mois",
      monthWord: { one: "mois", other: "mois" },
      leadRate: "Taux de réponse des leads",
      prospectRate: "Taux de réponse des prospects",
      ratesAria: "Taux de réponse",
      month: "Mois {n}",
      errDates: "Choisissez une date de début et de fin.",
      errOrder: "La campagne doit se terminer après son début.",
      errRevenue: "Le chiffre d’affaires total doit être de 0 ou plus.",
      errAov: "Le panier moyen doit être supérieur à 0.",
      errMax: "La campagne ne peut pas dépasser {max} mois.",
    },

    pt: {
      locale: "pt-PT",
      themeDark: "Ativar modo noturno",
      themeLight: "Ativar modo diurno",
      reset: "Repor",
      defaultCurrency: "EUR",
      currency: "Moeda",
      goal: "Meta de receita: {amount}",
      pageTitle: "Lead Predictor — Calculadora de peças",
      language: "Idioma",
      tagline: "Construa o seu funil de vendas, peça a peça.",
      inputsTitle: "Peças da campanha",
      inputsSub: "Diga-nos o seu objetivo e nós montamos o funil.",
      startDate: "Início da campanha",
      endDate: "Fim da campanha",
      revenue: "Receita total",
      orderValue: "Valor médio do pedido",
      chartTitle: "Torre mensal do funil",
      prospects: "Potenciais clientes",
      leads: "Leads",
      customers: "Clientes",
      resultsTitle: "Precisa de",
      note: "em {months} · {perMonth} potenciais clientes / mês",
      monthWord: { one: "mês", other: "meses" },
      leadRate: "Taxa de resposta de leads",
      prospectRate: "Taxa de resposta de potenciais clientes",
      ratesAria: "Taxas de resposta",
      month: "Mês {n}",
      errDates: "Escolha uma data de início e de fim.",
      errOrder: "A campanha deve terminar depois de começar.",
      errRevenue: "A receita total deve ser 0 ou mais.",
      errAov: "O valor médio do pedido deve ser maior que 0.",
      errMax: "A campanha não pode durar mais de {max} meses.",
    },

    ru: {
      locale: "ru-RU",
      themeDark: "Включить ночной режим",
      themeLight: "Включить дневной режим",
      reset: "Сбросить",
      defaultCurrency: "RUB",
      currency: "Валюта",
      goal: "Цель по выручке: {amount}",
      pageTitle: "Lead Predictor — Калькулятор из кирпичиков",
      language: "Язык",
      tagline: "Постройте воронку продаж — кирпичик за кирпичиком.",
      inputsTitle: "Кирпичики кампании",
      inputsSub: "Укажите цель, а мы соберём воронку.",
      startDate: "Начало кампании",
      endDate: "Конец кампании",
      revenue: "Общая выручка",
      orderValue: "Средний чек",
      chartTitle: "Ежемесячная башня воронки",
      prospects: "Потенциальные клиенты",
      leads: "Лиды",
      customers: "Клиенты",
      resultsTitle: "Вам нужно",
      note: "за {months} · {perMonth} потенц. клиентов / мес.",
      monthWord: { one: "месяц", few: "месяца", many: "месяцев", other: "месяца" },
      leadRate: "Отклик лидов",
      prospectRate: "Отклик потенциальных клиентов",
      ratesAria: "Показатели отклика",
      month: "Месяц {n}",
      errDates: "Выберите дату начала и окончания.",
      errOrder: "Кампания должна закончиться после начала.",
      errRevenue: "Общая выручка должна быть 0 или больше.",
      errAov: "Средний чек должен быть больше 0.",
      errMax: "Кампания не может длиться дольше {max} мес.",
    },

    uk: {
      locale: "uk-UA",
      themeDark: "Увімкнути нічний режим",
      themeLight: "Увімкнути денний режим",
      reset: "Скинути",
      defaultCurrency: "UAH",
      currency: "Валюта",
      goal: "Ціль за доходом: {amount}",
      pageTitle: "Lead Predictor — Калькулятор із цеглинок",
      language: "Мова",
      tagline: "Побудуйте воронку продажів — цеглинка за цеглинкою.",
      inputsTitle: "Цеглинки кампанії",
      inputsSub: "Вкажіть мету, а ми складемо воронку.",
      startDate: "Початок кампанії",
      endDate: "Кінець кампанії",
      revenue: "Загальний дохід",
      orderValue: "Середній чек",
      chartTitle: "Щомісячна вежа воронки",
      prospects: "Потенційні клієнти",
      leads: "Ліди",
      customers: "Клієнти",
      resultsTitle: "Вам потрібно",
      note: "за {months} · {perMonth} потенц. клієнтів / міс.",
      monthWord: { one: "місяць", few: "місяці", many: "місяців", other: "місяця" },
      leadRate: "Відгук лідів",
      prospectRate: "Відгук потенційних клієнтів",
      ratesAria: "Показники відгуку",
      month: "Місяць {n}",
      errDates: "Оберіть дату початку та завершення.",
      errOrder: "Кампанія має завершитися після початку.",
      errRevenue: "Загальний дохід має бути 0 або більше.",
      errAov: "Середній чек має бути більшим за 0.",
      errMax: "Кампанія не може тривати довше {max} міс.",
    },

    zh: {
      locale: "zh-CN",
      themeDark: "切换到夜间模式",
      themeLight: "切换到日间模式",
      reset: "重置",
      defaultCurrency: "CNY",
      currency: "货币",
      goal: "收入目标：{amount}",
      pageTitle: "Lead Predictor — 积木计算器",
      language: "语言",
      tagline: "一块一块积木，搭建你的销售漏斗。",
      inputsTitle: "活动积木",
      inputsSub: "告诉我们你的目标，我们来搭建漏斗。",
      startDate: "活动开始",
      endDate: "活动结束",
      revenue: "总收入",
      orderValue: "平均订单金额",
      chartTitle: "每月漏斗塔",
      prospects: "潜在客户",
      leads: "销售线索",
      customers: "客户",
      resultsTitle: "你需要",
      note: "{months}内 · 每月 {perMonth} 位潜在客户",
      monthWord: { other: "个月" },
      leadRate: "线索响应率",
      prospectRate: "潜在客户响应率",
      ratesAria: "响应率",
      month: "第 {n} 个月",
      errDates: "请选择开始和结束日期。",
      errOrder: "活动结束日期必须晚于开始日期。",
      errRevenue: "总收入必须大于或等于 0。",
      errAov: "平均订单金额必须大于 0。",
      errMax: "活动时长不能超过 {max} 个月。",
    },
  };

  /* Currencies of the countries where these languages are mostly spoken.
     No exchange rates: amounts are simply read in the chosen currency. */
  const CURRENCIES = {
    USD: "$",    // English — United States
    GBP: "£",    // English — United Kingdom
    EUR: "€",    // German, Greek, Spanish, French, Portuguese, Bulgarian (euro since 2026)
    CHF: "CHF",  // German, French — Switzerland
    MXN: "MX$",  // Spanish — Mexico
    BRL: "R$",   // Portuguese — Brazil
    RUB: "₽",    // Russian — Russia
    UAH: "₴",    // Ukrainian — Ukraine
    CNY: "¥",    // Chinese — China
  };

  const STORAGE_KEY = "leadPredictor.lang";
  const CURRENCY_KEY = "leadPredictor.currency";
  let lang = "en";
  let currency = "USD";
  let fmt = new Intl.NumberFormat("en-US");
  let pctFmt;
  let moneyFmt;
  let refresh = function () {}; // re-draws the calculator; set below

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ }
  }
  function load(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function t(key, vars) {
    const text = I18N[lang][key] !== undefined ? I18N[lang][key] : I18N.en[key];
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? vars[name] : m));
  }

  function monthWord(n) {
    const forms = t("monthWord");
    const rule = new Intl.PluralRules(I18N[lang].locale).select(n);
    return forms[rule] || forms.other;
  }

  function applyLanguage(code) {
    lang = I18N[code] ? code : "en";
    const locale = I18N[lang].locale;
    fmt = new Intl.NumberFormat(locale);
    pctFmt = new Intl.NumberFormat(locale, {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    document.documentElement.lang = lang;
    document.title = t("pageTitle");
    document.querySelectorAll("[data-i18n]").forEach((n) => {
      n.textContent = t(n.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((n) => {
      n.setAttribute("aria-label", t(n.dataset.i18nAria));
    });

    const select = document.getElementById("langSelect");
    if (select) select.value = lang;
    store(STORAGE_KEY, lang);

    updateThemeButton();   // its label is translated too
    fillCurrencyOptions(); // currency names are shown in the page language
    applyCurrency(currency);
  }

  // Lists the currencies with names in the current language, e.g. "€ EUR · Euro".
  function fillCurrencyOptions() {
    const select = document.getElementById("currencySelect");
    if (!select) return;
    let names = null;
    try { names = new Intl.DisplayNames([I18N[lang].locale], { type: "currency" }); } catch (e) { /* old browser */ }
    select.innerHTML = "";
    Object.keys(CURRENCIES).forEach((code) => {
      const opt = document.createElement("option");
      opt.value = code;
      const name = names ? names.of(code) : "";
      opt.textContent = `${CURRENCIES[code]} ${code}` + (name ? ` · ${name}` : "");
      select.appendChild(opt);
    });
    select.value = currency;
  }

  function applyCurrency(code) {
    currency = CURRENCIES[code] ? code : I18N[lang].defaultCurrency;
    moneyFmt = new Intl.NumberFormat(I18N[lang].locale, {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 0,
    });

    // Put the symbol inside the money boxes and make room for it.
    document.querySelectorAll(".money").forEach((box) => {
      const sign = box.querySelector(".money-sign");
      const input = box.querySelector("input");
      sign.textContent = CURRENCIES[currency];
      input.style.paddingLeft = sign.offsetWidth + 20 + "px";
    });

    const select = document.getElementById("currencySelect");
    if (select) select.value = currency;
    store(CURRENCY_KEY, currency);
    refresh();
  }

  function initialLanguage() {
    const saved = load(STORAGE_KEY);
    if (saved && I18N[saved]) return saved;
    const browser = (navigator.language || "en").slice(0, 2).toLowerCase();
    return I18N[browser] ? browser : "en";
  }

  const langSelect = document.getElementById("langSelect");
  if (langSelect) {
    // Picking a language also switches to that region's usual currency.
    langSelect.addEventListener("change", () => {
      currency = I18N[langSelect.value].defaultCurrency;
      applyLanguage(langSelect.value);
    });
  }
  const currencySelect = document.getElementById("currencySelect");
  if (currencySelect) {
    currencySelect.addEventListener("change", () => applyCurrency(currencySelect.value));
  }

  /* ---------- Day / night theme ----------
     Follows the computer's dark/light setting until the toggle is used;
     after that the chosen theme is remembered. */

  const THEME_KEY = "leadPredictor.theme";
  const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  let theme = "light";

  function applyTheme(name) {
    theme = name === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    updateThemeButton();
  }

  function updateThemeButton() {
    const btn = document.getElementById("themeBtn");
    if (!btn) return;
    const label = theme === "dark" ? t("themeLight") : t("themeDark");
    btn.setAttribute("aria-label", label);
    btn.title = label;
    btn.setAttribute("aria-pressed", theme === "dark");
    btn.querySelector(".theme-icon").textContent = theme === "dark" ? "☀" : "☾";
  }

  const savedTheme = load(THEME_KEY);
  applyTheme(savedTheme || (darkQuery && darkQuery.matches ? "dark" : "light"));

  // If the visitor never chose, keep following the computer's setting live.
  if (darkQuery && darkQuery.addEventListener) {
    darkQuery.addEventListener("change", (e) => {
      if (!load(THEME_KEY)) applyTheme(e.matches ? "dark" : "light");
    });
  }

  const themeBtn = document.getElementById("themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      applyTheme(theme === "dark" ? "light" : "dark");
      store(THEME_KEY, theme);
    });
  }

  // First visit: language from the browser + its currency. Later: the saved choices.
  const startLang = initialLanguage();
  const savedCurrency = load(CURRENCY_KEY);
  currency = CURRENCIES[savedCurrency] ? savedCurrency : I18N[startLang].defaultCurrency;
  applyLanguage(startLang);

  /* =======================================================
     2. Calculator
     ======================================================= */

  const $ = (id) => document.getElementById(id);

  const el = {
    start: $("startDate"),
    end: $("endDate"),
    revenue: $("revenue"),
    orderValue: $("orderValue"),
    leadRate: $("leadRate"),
    prospectRate: $("prospectRate"),
    leadRateOut: $("leadRateOut"),
    prospectRateOut: $("prospectRateOut"),
    error: $("error"),
    rows: $("chartRows"),
    axis: $("chartAxis"),
    tooltip: $("tooltip"),
    outCustomers: $("outCustomers"),
    outLeads: $("outLeads"),
    outProspects: $("outProspects"),
    outNote: $("outNote"),
    outGoal: $("outGoal"),
  };

  // Stop if this page does not contain the calculator.
  if (!el.rows) return;

  const MAX_MONTHS = 24;

  /* ---------- helpers ---------- */

  function toISODate(d) {
    const tz = d.getTimezoneOffset() * 60000;
    return new Date(d - tz).toISOString().slice(0, 10);
  }

  // Number of (started) months between two dates, e.g. 8 May → 4 Nov = 6.
  function monthsBetween(start, end) {
    const days = (end - start) / 86400000;
    return Math.max(1, Math.ceil(days / 30.44));
  }

  // A "nice" axis maximum (1, 2, 2.5, 5 × 10^n) and step.
  function niceScale(max, ticks = 6) {
    if (max <= 0) return { max: 10, step: 2 };
    const rough = max / ticks;
    const pow = Math.pow(10, Math.floor(Math.log10(rough)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough);
    return { max: Math.ceil(max / step) * step, step: Math.max(1, step) };
  }

  function showError(msg) {
    el.error.textContent = msg;
    el.error.hidden = !msg;
  }

  function setStat(node, value) {
    const text = fmt.format(value);
    if (node.textContent !== text) {
      node.textContent = text;
      const brick = node.closest(".stat");
      if (brick) {
        brick.classList.remove("pop");
        void brick.offsetWidth; // restart the animation
        brick.classList.add("pop");
      }
    }
  }

  function updateSliderLook(range, out) {
    const v = parseFloat(range.value);
    const pct = ((v - range.min) / (range.max - range.min)) * 100;
    range.style.setProperty("--fill", pct + "%");
    out.textContent = pctFmt.format(v / 100);
  }

  /* ---------- calculation ---------- */

  function calculate() {
    const start = new Date(el.start.value);
    const end = new Date(el.end.value);
    const revenue = parseFloat(el.revenue.value);
    const orderValue = parseFloat(el.orderValue.value);
    const leadRate = parseFloat(el.leadRate.value) / 100;
    const prospectRate = parseFloat(el.prospectRate.value) / 100;

    if (isNaN(start) || isNaN(end)) return { error: t("errDates") };
    if (end <= start) return { error: t("errOrder") };
    if (!(revenue >= 0)) return { error: t("errRevenue") };
    if (!(orderValue >= 0)) return { error: t("errAov") };

    const months = monthsBetween(start, end);
    if (months > MAX_MONTHS) return { error: t("errMax", { max: MAX_MONTHS }) };

    // An order value of 0 means "not filled in yet": show zeros, not an error.
    const customers = orderValue > 0 ? Math.ceil(revenue / orderValue) : 0;
    const leads = Math.ceil(customers / leadRate);
    const prospects = Math.ceil(leads / prospectRate);

    const perMonth = [];
    for (let m = 1; m <= months; m++) {
      const share = m / months;
      perMonth.push({
        month: m,
        prospects: Math.round(prospects * share),
        leads: Math.round(leads * share),
        customers: Math.round(customers * share),
      });
    }

    return { months, revenue, customers, leads, prospects, perMonth };
  }

  /* ---------- rendering ---------- */

  function describeMonth(d) {
    return (
      `${t("month", { n: d.month })}: ` +
      `${t("prospects")} ${fmt.format(d.prospects)}, ` +
      `${t("leads")} ${fmt.format(d.leads)}, ` +
      `${t("customers")} ${fmt.format(d.customers)}`
    );
  }

  function renderChart(data) {
    const scale = niceScale(data.prospects);
    const pct = (v) => (v / scale.max) * 100 + "%";

    // Reuse rows where possible so widths animate smoothly.
    while (el.rows.children.length > data.perMonth.length) el.rows.lastChild.remove();
    data.perMonth.forEach((d, i) => {
      let row = el.rows.children[i];
      const isNew = !row;
      if (isNew) {
        row = document.createElement("div");
        row.className = "row";
        row.innerHTML =
          '<span class="row-label"></span>' +
          '<div class="track">' +
          '<div class="bar bar--prospects"></div>' +
          '<div class="bar bar--leads"></div>' +
          '<div class="bar bar--customers"></div>' +
          "</div>";
        el.rows.appendChild(row);
        // start from 0 so the new brick "slides in"
        requestAnimationFrame(() =>
          requestAnimationFrame(() => applyWidths(row, row._d, pct))
        );
      }
      row._d = d;
      row.querySelector(".row-label").textContent = d.month;
      row.setAttribute("aria-label", describeMonth(d));
      if (!isNew) applyWidths(row, d, pct);
    });

    el.axis.innerHTML = "";
    for (let v = 0; v <= scale.max + 1e-9; v += scale.step) {
      const tick = document.createElement("span");
      tick.className = "tick";
      tick.style.left = pct(v);
      tick.textContent = fmt.format(Math.round(v));
      el.axis.appendChild(tick);
    }
  }

  function applyWidths(row, d, pct) {
    if (!d) return;
    row.querySelector(".bar--prospects").style.width = pct(d.prospects);
    row.querySelector(".bar--leads").style.width = pct(d.leads);
    row.querySelector(".bar--customers").style.width = pct(d.customers);
  }

  function clearChart() {
    el.rows.innerHTML = "";
    el.axis.innerHTML = "";
  }

  function update() {
    updateSliderLook(el.leadRate, el.leadRateOut);
    updateSliderLook(el.prospectRate, el.prospectRateOut);
    hideTip();

    const r = calculate();
    if (r.error) {
      showError(r.error);
      clearChart();
      [el.outCustomers, el.outLeads, el.outProspects, el.outNote, el.outGoal]
        .forEach((n) => (n.textContent = "–"));
      return;
    }
    showError("");

    setStat(el.outCustomers, r.customers);
    setStat(el.outLeads, r.leads);
    setStat(el.outProspects, r.prospects);

    // Only numbers go into the HTML, the rest comes from our own dictionary.
    el.outNote.innerHTML = t("note", {
      months: `<b>${fmt.format(r.months)}</b> ${monthWord(r.months)}`,
      perMonth: `<b>${fmt.format(Math.ceil(r.prospects / r.months))}</b>`,
    });

    el.outGoal.textContent = t("goal", { amount: moneyFmt.format(r.revenue) });

    renderChart(r);
  }

  /* ---------- tooltip ---------- */

  el.rows.addEventListener("mousemove", (e) => {
    const row = e.target.closest(".row");
    if (!row || !row._d) return hideTip();
    const d = row._d;
    el.tooltip.innerHTML =
      `<strong>${t("month", { n: d.month })}</strong>` +
      `<span class="dot" style="background:var(--blue)"></span>${t("prospects")}: ${fmt.format(d.prospects)}<br>` +
      `<span class="dot" style="background:var(--yellow)"></span>${t("leads")}: ${fmt.format(d.leads)}<br>` +
      `<span class="dot" style="background:var(--red)"></span>${t("customers")}: ${fmt.format(d.customers)}`;
    el.tooltip.hidden = false;

    const plate = el.tooltip.offsetParent.getBoundingClientRect();
    let x = e.clientX - plate.left + 16;
    const y = e.clientY - plate.top + 16;
    const maxX = plate.width - el.tooltip.offsetWidth - 8;
    if (x > maxX) x = e.clientX - plate.left - el.tooltip.offsetWidth - 16;
    el.tooltip.style.left = x + "px";
    el.tooltip.style.top = y + "px";
  });
  el.rows.addEventListener("mouseleave", hideTip);

  function hideTip() {
    el.tooltip.hidden = true;
  }

  /* ---------- init ---------- */

  const inputs = [el.start, el.end, el.revenue, el.orderValue, el.leadRate, el.prospectRate];

  // Default values: today → about 6 months later, and the numbers written
  // in the HTML (value="…"), which the browser keeps as defaultValue.
  function setDefaults() {
    const today = new Date();
    const sixMonths = new Date(today);
    sixMonths.setMonth(sixMonths.getMonth() + 6);
    sixMonths.setDate(sixMonths.getDate() - 4);
    el.start.value = toISODate(today);
    el.end.value = toISODate(sixMonths);
    [el.revenue, el.orderValue, el.leadRate, el.prospectRate].forEach((input) => {
      input.value = input.defaultValue;
    });
  }

  inputs.forEach((input) => input.addEventListener("input", update));

  const resetBtn = $("resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      setDefaults();
      el.revenue.value = 0;    // money boxes start empty (0) after a reset
      el.orderValue.value = 0;
      clearChart(); // rebuild the tower so the bricks slide in again
      update();
      resetBtn.classList.remove("spin");
      void resetBtn.offsetWidth; // restart the animation
      resetBtn.classList.add("spin");
    });
  }

  setDefaults();

  refresh = update; // language changes now re-draw the calculator
  update();
})();
