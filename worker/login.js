// The way in: one password, remembered on the device for 90 days.
const TEXT = {
  ru: { title: "Статистика сайта", password: "Пароль", enter: "Войти", wrong: "Пароль не подошёл.", wait: "Слишком много попыток. Подождите 10 минут.", off: "Пароль ещё не задан в Cloudflare (STATS_PASSWORD).", other: "Հայերեն" },
  hy: { title: "Կայքի վիճակագրություն", password: "Գաղտնաբառ", enter: "Մուտք", wrong: "Գաղտնաբառը սխալ է։", wait: "Չափից շատ փորձեր։ Սպասեք 10 րոպե։", off: "Գաղտնաբառը դեռ սահմանված չէ Cloudflare-ում (STATS_PASSWORD)։", other: "Русский" },
};
export default (lang, message, nonce) => {
  const T = TEXT[lang];
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${T.title} · Domenica</title>
<style nonce="${nonce}">
* { box-sizing: border-box; }
body { min-height: 100dvh; margin: 0; display: grid; place-items: center; padding: 20px; background: #fbfcfa; color: #27302b; font: 400 16px/1.45 "Segoe UI", "Noto Sans Armenian", system-ui, sans-serif; }
form { width: min(100%, 380px); padding: 30px 26px; border: 1px solid #dde5df; border-radius: 16px; background: #fff; }
h1 { margin: 0 0 22px; color: #234e3b; font-size: 24px; line-height: 1.25; font-weight: 600; }
label { display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px; }
input, button { width: 100%; min-height: 50px; border-radius: 12px; font: inherit; }
input { padding: 10px 14px; border: 1px solid #a9b8ae; background: #fff; color: inherit; }
button { margin-top: 14px; border: 0; background: #234e3b; color: #fff; font-weight: 600; cursor: pointer; }
:focus-visible { outline: 2px solid #234e3b; outline-offset: 2px; }
p { margin: 0 0 14px; color: #a12b1f; }
a { display: block; width: fit-content; margin: 18px auto 0; color: #5d6861; font-size: 14px; }
</style></head><body><form method="post" action="/stats?lang=${lang}"><h1>${T.title}</h1>${message ? `<p role="alert">${T[message]}</p>` : ""}
<label for="password">${T.password}</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
<button>${T.enter}</button><a href="/stats?lang=${lang === "hy" ? "ru" : "hy"}">${T.other}</a></form></body></html>`;
};
