// The page with the numbers. The rows come as [day, event, detail, n]; everything is summed in the browser.
export default (rows, nonce) => `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Статистика · Domenica</title>
<style nonce="${nonce}">
@font-face { font-family: D; font-weight: 500 600; src: url(/fonts/montserrat-cyrillic.woff2); unicode-range: U+0400-045F, U+0490-0491, U+2116; }
@font-face { font-family: D; font-weight: 500 600; src: url(/fonts/montserrat-latin.woff2); unicode-range: U+0000-00FF; }
:root { --paper: #fbfcfa; --card: #fff; --ink: #27302b; --ink-2: #5d6861; --line: #dde5df; --brand: #234e3b; --mint: #e6efe9; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 400 16px/1.45 "Segoe UI", "Noto Sans Armenian", system-ui, sans-serif; }
main { max-width: 1120px; margin: 0 auto; padding: 26px 20px 60px; }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 24px; margin-bottom: 22px; }
h1 { margin: 0; color: var(--brand); font: 600 28px/1.2 D, "Noto Sans Armenian", sans-serif; }
h2 { margin: 0 0 14px; font-size: 17px; font-weight: 600; }
.tools { display: flex; flex-wrap: wrap; gap: 10px; }
.group { display: flex; border: 1px solid var(--line); border-radius: 60px; background: var(--card); padding: 3px; }
button { min-height: 38px; padding: 6px 15px; border: 0; border-radius: 60px; background: none; color: var(--ink-2); font: 600 14px/1 inherit; font-family: inherit; cursor: pointer; }
button[aria-pressed=true] { background: var(--brand); color: #fff; }
button:focus-visible, a:focus-visible, summary:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; margin-bottom: 14px; }
section, .tile { border: 1px solid var(--line); border-radius: 14px; background: var(--card); padding: 18px 20px; }
.tile span { display: block; color: var(--ink-2); font-size: 14px; }
.tile b { display: block; margin: 4px 0 2px; color: var(--brand); font-size: 38px; line-height: 1.1; font-weight: 600; }
.two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 14px; margin-top: 14px; align-items: start; }
.chart { position: relative; }
.chart svg { display: block; width: 100%; height: 210px; overflow: visible; }
.chart line { stroke: var(--line); }
.chart text { fill: var(--ink-2); font-size: 12px; }
.chart .bar { fill: var(--brand); }
.chart g:hover .bar { fill: #3c7a5e; }
.tip { position: absolute; top: 0; transform: translateX(-50%); padding: 6px 11px; border-radius: 8px; background: var(--ink); color: #fff; font-size: 13px; white-space: nowrap; pointer-events: none; }
.tip[hidden] { display: none; }
ol { list-style: none; margin: 0; padding: 0; }
li { display: grid; grid-template-columns: minmax(0, 1fr) 90px 34px; align-items: center; gap: 12px; padding: 7px 0; }
li.shade { grid-template-columns: 38px minmax(0, 1fr) 90px 34px; }
li img { width: 38px; height: 38px; border-radius: 6px; object-fit: cover; display: block; }
li a { color: inherit; text-underline-offset: 3px; text-decoration-color: var(--line); }
li meter { display: none; }
.track { height: 8px; border-radius: 4px; background: var(--mint); overflow: hidden; }
.track svg { display: block; width: 100%; height: 8px; }
.track rect { fill: var(--brand); }
li b { text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
.empty { margin: 0; color: var(--ink-2); }
details { margin-top: 14px; color: var(--ink-2); }
summary { cursor: pointer; }
.scroll { max-height: 320px; overflow: auto; margin-top: 10px; }
table { width: 100%; border-collapse: collapse; color: var(--ink); font-size: 14px; font-variant-numeric: tabular-nums; }
th, td { padding: 6px 8px; border-bottom: 1px solid var(--line); text-align: right; }
th:first-child, td:first-child { text-align: left; }
footer { margin-top: 22px; color: var(--ink-2); font-size: 14px; }
footer label { display: inline-flex; gap: 8px; align-items: center; color: var(--ink); margin-bottom: 8px; }
</style></head><body><main id="app"></main>
<script type="application/json" id="rows">${JSON.stringify(rows).replace(/</g, "\\u003c")}</script>
<script nonce="${nonce}">
"use strict";
const ROWS = JSON.parse(document.querySelector("#rows").textContent);
const TEXT = {
  ru: { title: "Статистика сайта", days: "дней", all: "Всё время", visits: "Заходы", wrote: "Написали или позвонили", routes: "Открыли маршрут", shared: "Поделились", samples: "Добавили в образцы",
    ofVisits: "от заходов", byDay: "Заходы по дням", byMonth: "Заходы по месяцам", tried: "Какие ткани примеряли на диван", picked: "Какие ткани взяли в образцы", from: "Откуда пришли", pressed: "Что нажимали",
    none: "За этот период пока ничего нет.", table: "Таблица по дням", day: "День", mine: "Не считать мои заходы с этого устройства",
    note: "Нажатие на WhatsApp, Viber или телефон значит, что человек открыл чат или набор номера. Отправил ли он сообщение, сайт не знает. Имена, телефоны и адреса посетителей не собираются.", since: "Считаем с",
    threads: "Threads", google: "Google", yandex: "Яндекс", telegram: "Telegram", share: "По ссылке «Поделиться»", other: "Другие сайты", direct: "Напрямую или из мессенджера",
    call: "Телефон", route_google: "Маршрут: Google Maps", route_yandex: "Маршрут: Яндекс Карты", route_waze: "Маршрут: Waze",
    share_: "Поделились: ", copy: "скопировали ссылку", more: "другое приложение", social_: "Перешли в " },
  hy: { title: "Կայքի վիճակագրություն", days: "օր", all: "Ամբողջը", visits: "Այցեր", wrote: "Գրել կամ զանգել են", routes: "Բացել են երթուղին", shared: "Կիսվել են", samples: "Ավելացրել են նմուշներին",
    ofVisits: "այցերից", byDay: "Այցերն ըստ օրերի", byMonth: "Այցերն ըստ ամիսների", tried: "Որ կտորներն են փորձել բազմոցի վրա", picked: "Որ կտորներն են ընտրել որպես նմուշ", from: "Որտեղից են եկել", pressed: "Ինչ են սեղմել",
    none: "Այս ժամանակահատվածում դեռ տվյալներ չկան։", table: "Աղյուսակ ըստ օրերի", day: "Օր", mine: "Չհաշվել իմ այցերն այս սարքից",
    note: "WhatsApp, Viber կամ հեռախոս սեղմելը նշանակում է, որ մարդը բացել է զրույցը կամ համարը։ Ուղարկե՞լ է արդյոք հաղորդագրություն, կայքը չգիտի։ Այցելուների անունները, հեռախոսահամարներն ու հասցեները չեն հավաքվում։", since: "Հաշվում ենք սկսած",
    threads: "Threads", google: "Google", yandex: "Yandex", telegram: "Telegram", share: "«Կիսվել» հղումով", other: "Այլ կայքեր", direct: "Ուղիղ կամ մեսենջերից",
    call: "Հեռախոս", route_google: "Երթուղի՝ Google Maps", route_yandex: "Երթուղի՝ Yandex", route_waze: "Երթուղի՝ Waze",
    share_: "Կիսվել են՝ ", copy: "պատճենել են հղումը", more: "այլ հավելված", social_: "Անցել են " },
};
const BRAND = { whatsapp: "WhatsApp", viber: "Viber", telegram: "Telegram", facebook: "Facebook", instagram: "Instagram" };
const keep = { get: key => { try { return localStorage.getItem(key); } catch { return null; } }, set: (key, value) => { try { localStorage.setItem(key, value); } catch {} } };
if (keep.get("domenica-nostat") === null) keep.set("domenica-nostat", "1");      // whoever reads the numbers is not a visitor
const asked = new URLSearchParams(location.search).get("lang");            // the address given to the reader decides
let lang = asked === "ru" || asked === "hy" ? asked : keep.get("domenica-stats-lang") === "ru" ? "ru" : "hy", span = 30;

const el = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
const draw = (tag, props, ...children) => { const node = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const key in props) node.setAttribute(key, props[key]); node.append(...children); return node; };
const iso = date => date.toISOString().slice(0, 10);
const today = iso(new Date(Date.now() + 4 * 36e5));
const back = (day, n) => iso(new Date(Date.parse(day) - n * 864e5));
const nice = day => day.length === 7 ? day.slice(5) + "." + day.slice(0, 4) : day.slice(8) + "." + day.slice(5, 7);
const first = ROWS.length ? ROWS[0][0] : today;

function shadeName(id) {
  const [fabric, code] = id.split(":");
  return fabric === "meteryard" ? "MeterYard WD24107A-" + code : fabric.startsWith("leather-") ? "MeterYard " + code : (fabric === "yanki" ? "YANKI " : "Monaco ") + code;
}

function columns(points, T) {
  const W = 1000, H = 210, base = H - 24, top = 12, left = 34;
  const most = Math.max(...points.map(point => point[1]), 1);
  const unit = 10 ** Math.floor(Math.log10(most));
  const step = Math.max(1, [1, 2, 5, 10].map(k => k * unit / 2).find(size => size >= 1 && most / size <= 4) || unit * 5);
  const ceiling = Math.ceil(most / step) * step;
  const box = el("div", { className: "chart" }), tip = el("div", { className: "tip", hidden: true });
  const render = () => {
    const width = box.clientWidth || W, slot = (width - left) / points.length, bar = Math.min(28, Math.max(2, slot - 2));
    const svg = draw("svg", { viewBox: "0 0 " + width + " " + H, role: "img", "aria-label": T.visits + ": " + points.reduce((sum, point) => sum + point[1], 0) });
    const y = value => base - (base - top) * value / ceiling;
    for (let value = 0; value <= ceiling; value += step) svg.append(draw("line", { x1: left, x2: width, y1: y(value), y2: y(value) }), draw("text", { x: left - 8, y: y(value) + 4, "text-anchor": "end" }, String(value)));
    const every = Math.ceil(points.length / Math.max(2, Math.floor((width - left) / 62)));
    points.forEach(([day, n], i) => {
      const x = left + slot * i + (slot - bar) / 2, high = y(n), round = Math.min(4, bar / 2, base - high);
      const group = draw("g", {}, draw("rect", { x: left + slot * i, y: top, width: slot, height: base - top, fill: "transparent" }));
      if (n) group.append(draw("path", { class: "bar", d: "M" + x + " " + base + "V" + (high + round) + "q0 " + -round + " " + round + " " + -round + "h" + (bar - 2 * round) + "q" + round + " 0 " + round + " " + round + "V" + base + "Z" }));
      group.addEventListener("pointerenter", () => { tip.textContent = nice(day) + ": " + n; tip.style.left = Math.min(width - 40, Math.max(40, x + bar / 2)) + "px"; tip.hidden = false; });
      group.addEventListener("pointerleave", () => { tip.hidden = true; });
      svg.append(group);
      if ((points.length - 1 - i) % every === 0) svg.append(draw("text", { x: x + bar / 2, y: H - 4, "text-anchor": points.length > 1 && i === points.length - 1 ? "end" : "middle" }, nice(day)));
    });
    box.replaceChildren(svg, tip);
  };
  new ResizeObserver(render).observe(box);
  return box;
}

function ranking(title, entries, T, shades) {
  const list = entries.filter(entry => entry[1]).sort((a, b) => b[1] - a[1]).slice(0, shades ? 10 : 20);
  const most = list.length ? list[0][1] : 1;
  return el("section", {}, el("h2", { textContent: title }), list.length ? el("ol", {}, ...list.map(([name, n, id]) => {
    const row = el("li", { className: shades ? "shade" : "" });
    if (shades) {
      const [fabric, code] = id.split(":");
      row.append(el("img", { src: "/media/" + fabric + "/" + code + "-thumb.webp", alt: "", loading: "lazy" }), el("span", {}, el("a", { href: "/" + lang + "/fabric/" + fabric + "/?color=" + code, target: "_blank", textContent: name })));
    } else row.append(el("span", { textContent: name }));
    row.append(el("div", { className: "track" }, draw("svg", { viewBox: "0 0 100 8", preserveAspectRatio: "none", "aria-hidden": "true" }, draw("rect", { width: 100 * n / most, height: 8 }))), el("b", { textContent: n }));
    return row;
  })) : el("p", { className: "empty", textContent: T.none }));
}

function show() {
  const T = TEXT[lang], start = span ? back(today, span - 1) : first;
  const rows = ROWS.filter(row => row[0] >= start);
  const sum = test => rows.reduce((total, row) => total + (test(row[1], row[2]) ? row[3] : 0), 0);
  const group = event => { const all = new Map(); for (const [, kind, detail, n] of rows) if (kind === event) all.set(detail, (all.get(detail) || 0) + n); return [...all]; };
  const visits = sum(event => event === "visit");
  const wroteIt = event => event === "whatsapp" || event === "viber" || event === "call";

  const choice = (items, current, pick) => el("div", { className: "group" }, ...items.map(([value, name]) => {
    const button = el("button", { type: "button", textContent: name });
    button.setAttribute("aria-pressed", value === current);
    button.addEventListener("click", () => { pick(value); show(); });
    return button;
  }));
  const tile = (name, n, part) => el("div", { className: "tile" }, el("span", { textContent: name }), el("b", { textContent: n.toLocaleString("ru") }),
    el("span", { textContent: part && visits ? (100 * n / visits).toFixed(n / visits < .1 ? 1 : 0).replace(".", ",") + " % " + T.ofVisits : "\\u00a0" }));

  const perDay = new Map();
  for (let day = start; day <= today; day = back(day, -1)) perDay.set(day, { visit: 0, wrote: 0, route: 0, share: 0, sample: 0 });
  for (const [day, event, , n] of rows) { const line = perDay.get(day); if (line) { const key = wroteIt(event) ? "wrote" : event; if (key in line) line[key] += n; } }
  const monthly = perDay.size > 92;
  const points = new Map();
  for (const [day, line] of perDay) { const key = monthly ? day.slice(0, 7) : day; points.set(key, (points.get(key) || 0) + line.visit); }

  const mine = el("input", { type: "checkbox", checked: keep.get("domenica-nostat") === "1" });
  mine.addEventListener("change", () => keep.set("domenica-nostat", mine.checked ? "1" : "0"));
  const pressed = [...["whatsapp", "viber", "call"].map(event => [BRAND[event] || T.call, sum(kind => kind === event)]),
    ...group("route").map(([detail, n]) => [T["route_" + detail], n]),
    ...group("share").map(([detail, n]) => [T.share_ + (BRAND[detail] || T[detail]), n]),
    ...group("social").map(([detail, n]) => [T.social_ + BRAND[detail], n])];

  document.documentElement.lang = lang;
  document.title = T.title + " · Domenica";
  document.querySelector("#app").replaceChildren(
    el("header", {}, el("h1", { textContent: T.title }), el("div", { className: "tools" },
      choice([[7, "7 " + T.days], [30, "30 " + T.days], [90, "90 " + T.days], [0, T.all]], span, value => { span = value; }),
      choice([["ru", "РУ"], ["hy", "ՀԱՅ"]], lang, value => { lang = value; keep.set("domenica-stats-lang", value); }))),
    el("div", { className: "tiles" }, tile(T.visits, visits), tile(T.wrote, sum(wroteIt), true), tile(T.routes, sum(event => event === "route"), true),
      tile(T.shared, sum(event => event === "share"), true), tile(T.samples, sum(event => event === "sample"))),
    el("section", {}, el("h2", { textContent: monthly ? T.byMonth : T.byDay }), columns([...points], T),
      el("details", {}, el("summary", { textContent: T.table }), el("div", { className: "scroll" }, el("table", {},
        el("thead", {}, el("tr", {}, ...[T.day, T.visits, T.wrote, T.routes, T.shared, T.samples].map(name => el("th", { textContent: name })))),
        el("tbody", {}, ...[...perDay].reverse().map(([day, line]) => el("tr", {}, ...[nice(day), line.visit, line.wrote, line.route, line.share, line.sample].map(value => el("td", { textContent: value }))))))))),
    el("div", { className: "two" },
      ranking(T.tried, group("try").map(([id, n]) => [shadeName(id), n, id]), T, true),
      ranking(T.picked, group("sample").map(([id, n]) => [shadeName(id), n, id]), T, true),
      ranking(T.from, group("visit").map(([detail, n]) => [BRAND[detail] || T[detail], n]), T),
      ranking(T.pressed, pressed, T)),
    el("footer", {}, el("label", {}, mine, T.mine), el("p", { className: "empty", textContent: T.note + " " + T.since + " " + nice(first) + "." + first.slice(0, 4) + "." })));
}
show();
</script></body></html>`;
