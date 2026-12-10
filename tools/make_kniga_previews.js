// Превью ссылок «живой книги» (WhatsApp / Telegram), 1200×630, зелёные под обложку книги 2. Утверждено Джо 01.12.2026.
// Запуск: node tools/make_kniga_previews.js → docs/kniga/<N>.jpg (урок), docs/kniga/index.jpg (главная),
// docs/kniga/dz/l<N>-<часть>.jpg (домашка: зелёный фон, красная лента «Домашнее задание», тетрадный лист, наклейка части).
// Потом python3 build_kniga.py (вписывает og:-теги с ?v=<хеш картинки>).
// Обложка урока — lessons/urokN/img/scene.jpg (та же, что на главной сайта); русские названия — RU из src/glavnaya.html.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const LESSONS = {}, KNIGA = {};
eval(fs.readFileSync(root + '/lessons/book.js', 'utf8') + ';globalThis.BOOK=BOOK');
const RU = eval('(' + fs.readFileSync(root + '/src/glavnaya.html', 'utf8').match(/const RU=(\{[^}]*\})/)[1] + ')');
const NUMS = [];
for (const d of fs.readdirSync(root + '/lessons')) {
  const m = d.match(/^urok(\d+)$/); if (!m || !fs.existsSync(`${root}/lessons/${d}/data.js`)) continue;
  eval(fs.readFileSync(`${root}/lessons/${d}/data.js`, 'utf8'));
  if (fs.existsSync(`${root}/lessons/${d}/kniga.js`)) { eval(fs.readFileSync(`${root}/lessons/${d}/kniga.js`, 'utf8')); NUMS.push(+m[1]); }
}
NUMS.sort((a, b) => a - b);
// повторения «هَلْ تَذْكُرُونَ؟»: lessons/povtorK -> docs/kniga/rK.jpg (коллаж из картинок слов повторения)
const REVS = [];
for (const d of fs.readdirSync(root + '/lessons')) {
  const m = d.match(/^povtor(\d+)$/); if (!m || !fs.existsSync(`${root}/lessons/${d}/data.js`)) continue;
  eval(fs.readFileSync(`${root}/lessons/${d}/data.js`, 'utf8')); REVS.push({ k: 'r' + m[1], dir: d });
}
const F = f => 'data:font/woff2;base64,' + fs.readFileSync(root + '/tools/fonts/' + f).toString('base64');
const sc = n => 'data:image/jpeg;base64,' + fs.readFileSync(`${root}/lessons/urok${n}/img/scene.jpg`).toString('base64');
const css = `@font-face{font-family:Lalezar;src:url(${F('lalezar-arabic-400-normal.woff2')});unicode-range:U+0600-06FF}
@font-face{font-family:Naskh;font-weight:700;src:url(${F('noto-naskh-arabic-arabic-700-normal.woff2')})}
@font-face{font-family:Nunito;font-weight:900;src:url(${F('nunito-cyrillic-900-normal.woff2')});unicode-range:U+0400-04FF}
@font-face{font-family:Nunito;font-weight:900;src:url(${F('nunito-latin-900-normal.woff2')});unicode-range:U+0000-03FF,U+2000-206F}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Nunito;background:linear-gradient(160deg,#9fdc6e 0%,#5fb84f 32%,#2f8a3d 72%,#22713a 100%)}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.10) 3px,transparent 3px);background-size:38px 38px}
.gold{background:linear-gradient(180deg,#ffd34d,#ffbf1f);color:#3b2a00;box-shadow:inset 0 4px 0 rgba(255,255,255,.6),0 8px 0 #e79b00,0 18px 30px rgba(0,0,0,.25)}
.ar{font-family:Naskh;font-weight:700;direction:rtl}
.btn{display:inline-block;padding:18px 34px;border-radius:24px;font:900 34px/1 Nunito}
.wh{color:#fff;text-shadow:0 5px 0 rgba(0,0,0,.15)}`;
const pg = body => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="dots"></div>${body}</body></html>`;
const lesson = n => { const b = BOOK[n - 1]; return pg(`
<div style="position:absolute;right:40px;top:70px;width:600px;height:450px;border-radius:44px;background:#fff;padding:14px;transform:rotate(3deg);box-shadow:0 30px 60px rgba(0,0,0,.3)">
<div style="width:100%;height:100%;border-radius:32px;background:url(${sc(n)}) center/cover"></div></div>
<div style="position:absolute;left:60px;top:56px;width:520px">
<div style="display:flex;align-items:center;gap:22px"><div class="gold" style="width:110px;height:110px;border-radius:32px;display:grid;place-items:center;font:92px/1 Lalezar">${b.n}</div>
<div style="font:900 30px/1.25 Nunito;color:#fff">Живая книга<br><span style="opacity:.8">Книга 2 · урок ${n}</span></div></div>
<div class="ar wh" style="font-size:90px;line-height:1.3;text-align:left;margin-top:18px">${b.t}</div>
<div style="font:900 40px/1.2 Nunito;color:#fff;margin-top:2px">${RU[n]}</div>
<div style="font:900 30px/1.2 Nunito;color:#d9f3cc;margin-top:6px">${b.p}</div>
<div class="btn gold" style="margin-top:26px">▶ Открыть урок</div></div>`); };
const dz = (n, part, sub) => { const b = BOOK[n - 1]; return pg(`
<div style="position:absolute;right:46px;top:66px;width:590px;height:460px;border-radius:40px;padding:16px 16px 16px 46px;transform:rotate(3deg);box-shadow:0 30px 60px rgba(0,0,0,.3);
 background:#fffdf4 repeating-linear-gradient(180deg,transparent 0 37px,#cfe0f5 37px 39px)">
<div style="position:absolute;left:26px;top:0;bottom:0;width:3px;background:#f08a8a"></div>
<div style="width:100%;height:100%;border-radius:28px;background:url(${sc(n)}) center/cover;border:5px solid #fff"></div>
<div style="position:absolute;right:-28px;top:-34px;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8a7a,#e5483a);border:7px solid #fff;
 box-shadow:0 12px 24px rgba(0,0,0,.3);display:grid;place-items:center;text-align:center;color:#fff;transform:rotate(-12deg)">
 <div><div style="font:900 24px/1 Nunito">часть</div><div style="font:900 72px/0.95 Nunito">${part}</div></div></div></div>
<div style="position:absolute;left:0;top:44px;padding:16px 34px 16px 60px;border-radius:0 26px 26px 0;background:linear-gradient(180deg,#ff8a7a,#e5483a);
 box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 8px 0 #b8322a,0 16px 26px rgba(0,0,0,.25);font:900 40px/1 Nunito;color:#fff;letter-spacing:2px">✏️ ДОМАШНЕЕ ЗАДАНИЕ</div>
<div style="position:absolute;left:60px;top:150px;width:500px">
<div style="display:flex;align-items:center;gap:20px"><div class="gold" style="width:96px;height:96px;border-radius:28px;display:grid;place-items:center;font:80px/1 Lalezar;flex:none">${b.n}</div>
<div class="ar wh" style="font-size:80px;line-height:1.3">${b.t}</div></div>
<div style="font:900 36px/1.2 Nunito;color:#fff;margin-top:14px">Урок ${n} · ${RU[n]}</div>
<div style="font:900 30px/1.25 Nunito;color:#d9f3cc;margin-top:8px">${sub}</div>
<div class="btn gold" style="margin-top:28px">▶ Начать домашку</div></div>`); };
const rimg = (dir, f) => 'data:image/jpeg;base64,' + fs.readFileSync(`${root}/lessons/${dir}/img/${f}.jpg`).toString('base64');
const rev = ({ k, dir }) => { const L = LESSONS[k], ws = L.words.slice(0, 6); return pg(`
<div style="position:absolute;right:40px;top:60px;width:600px;height:470px;border-radius:44px;background:#fff;padding:18px;transform:rotate(3deg);box-shadow:0 30px 60px rgba(0,0,0,.3);
 display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
${ws.map(w => `<div style="border-radius:22px;background:#fffaf0 url(${rimg(dir, 'w_' + w.k)}) center/contain no-repeat;box-shadow:inset 0 0 0 3px #ece2cc"></div>`).join('')}</div>
<div style="position:absolute;left:60px;top:56px;width:520px">
<div style="display:flex;align-items:center;gap:22px"><div class="gold" style="width:110px;height:110px;border-radius:32px;display:grid;place-items:center;font:92px/1 Lalezar">؟</div>
<div style="font:900 30px/1.25 Nunito;color:#fff">Живая книга<br><span style="opacity:.8">Книга 2 · повторение</span></div></div>
<div class="ar wh" style="font-size:84px;line-height:1.35;text-align:left;margin-top:14px">${L.meta.t}</div>
<div style="font:900 40px/1.2 Nunito;color:#fff;margin-top:2px">${L.meta.ru}</div>
<div style="font:900 30px/1.2 Nunito;color:#d9f3cc;margin-top:6px">${L.meta.p} · к экзамену</div>
<div class="btn gold" style="margin-top:26px">▶ Повторить</div></div>`); };
const main = () => pg(`
<div style="position:absolute;left:0;right:0;top:34px;text-align:center;color:#fff">
<div style="display:flex;justify-content:center;align-items:center;gap:30px">
<div class="ar wh" style="font-size:80px;line-height:1.3">الْعَرَبِيَّةُ بَيْنَ يَدَيْ أَوْلَادِنَا</div>
<div class="gold" style="width:120px;height:120px;border-radius:34px;display:grid;place-items:center;font:100px/1 Lalezar">٢</div></div>
<div style="font:900 36px/1.2 Nunito;margin-top:10px">Живая книга · 8 уроков</div></div>
<div style="position:absolute;left:40px;right:40px;bottom:34px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;direction:rtl">
${BOOK.slice(0, 8).map((b, i) => `<div style="height:150px;border-radius:26px;background:#fff url(${sc(i + 1)}) center/cover;border:5px solid #fff;box-shadow:0 10px 22px rgba(0,0,0,.22);position:relative">
<div style="position:absolute;left:10px;bottom:-14px;width:62px;height:62px;border-radius:20px;background:${b.c};border:5px solid #fff;display:grid;place-items:center;font:46px/1 Lalezar;color:#fff">${b.n}</div></div>`).join('')}</div>`);
// экзамен и пересдача: docs/kniga/ekzamen.jpg, peresdacha.jpg — коллаж обложек 8 уроков, кубок; у пересдачи оранжевая лента «ПЕРЕСДАЧА»
const EK = fs.existsSync(root + '/lessons/ekzamen/data.js') ? eval(fs.readFileSync(root + '/lessons/ekzamen/data.js', 'utf8') + ';({min:EKZ_MINUTES,n:EKZ.length})') : null;
const PR = fs.existsSync(root + '/lessons/proba/data.js') ? eval(fs.readFileSync(root + '/lessons/proba/data.js', 'utf8') + ';({n:PROBA.length})') : null;
// pr — пробный экзамен (docs/kniga/proba.jpg): голубая лента «ПРОБНЫЙ», число видов вопросов, без таймера
const ekz = (re, pr) => pg(`
<div style="position:absolute;right:44px;top:70px;width:590px;height:450px;border-radius:44px;background:#fff;padding:16px;transform:rotate(3deg);box-shadow:0 30px 60px rgba(0,0,0,.3);
 display:grid;grid-template-columns:repeat(4,1fr);gap:12px;direction:rtl">
${BOOK.slice(0, 8).map((b, i) => `<div style="border-radius:20px;background:url(${sc(i + 1)}) center/cover;position:relative">
<div style="position:absolute;right:8px;bottom:8px;width:44px;height:44px;border-radius:14px;background:${b.c};border:4px solid #fff;display:grid;place-items:center;font:32px/1 Lalezar;color:#fff">${b.n}</div></div>`).join('')}
<div style="position:absolute;left:-46px;top:-46px;width:124px;height:124px;border-radius:50%;display:grid;place-items:center;font-size:84px;
 background:radial-gradient(circle at 35% 30%,#fff1b8,#ffbf1f 60%,#e79b00);border:8px solid #fff;box-shadow:0 14px 28px rgba(0,0,0,.3);transform:rotate(-3deg)">🏆</div></div>
${re ? `<div style="position:absolute;left:0;top:40px;padding:14px 34px 14px 60px;border-radius:0 26px 26px 0;background:linear-gradient(180deg,${pr ? '#5bb6f0,#2f80d1' : '#ffa24d,#e5683a'});
 box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 8px 0 ${pr ? '#1f5f9e' : '#b8482a'},0 16px 26px rgba(0,0,0,.25);font:900 40px/1 Nunito;color:#fff;letter-spacing:2px">${pr ? '🧪 ПРОБНЫЙ' : '↺ ПЕРЕСДАЧА'}</div>` : ''}
<div style="position:absolute;left:60px;top:${re ? 140 : 70}px;width:520px">
${re ? '' : `<div style="font:900 30px/1.25 Nunito;color:#fff">Живая книга<br><span style="opacity:.8">Книга 2 · уроки 1–8</span></div>`}
<div class="ar wh" style="font-size:118px;line-height:1.35;text-align:left;margin-top:${re ? 0 : 8}px">اِخْتِبَارٌ</div>
<div style="font:900 44px/1.2 Nunito;color:#fff">${pr ? 'Пробный экзамен' : re ? 'Пересдача экзамена' : 'Экзамен по книге 2'}</div>
<div style="font:900 30px/1.2 Nunito;color:#d9f3cc;margin-top:8px">${pr ? `${PR.n} видов вопросов · без таймера` : `${EK.n} вопросов · ${EK.min} минут`}</div>
<div class="btn gold" style="margin-top:26px">▶ ${pr ? 'Пробуем вместе' : re ? 'Начать пересдачу' : 'Начать экзамен'}</div></div>`);
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1200, height: 630 } });
  const shot = async (html, out) => { await p.setContent(html); await p.waitForTimeout(200);
    await p.screenshot({ path: out, type: 'jpeg', quality: 84 }); console.log(path.relative(root, out)); };
  fs.mkdirSync(root + '/docs/kniga/dz', { recursive: true });
  for (const n of NUMS) await shot(lesson(n), `${root}/docs/kniga/${n}.jpg`);
  for (const n of Object.keys(LESSONS)) for (const [i, P] of (LESSONS[n].DZ || []).entries())
    await shot(dz(+n, i + 1, P.t), `${root}/docs/kniga/dz/l${n}-${i + 1}.jpg`);
  for (const r of REVS) await shot(rev(r), `${root}/docs/kniga/${r.k}.jpg`);
  if (EK) { await shot(ekz(false), `${root}/docs/kniga/ekzamen.jpg`); await shot(ekz(true), `${root}/docs/kniga/peresdacha.jpg`); }
  if (EK && PR) await shot(ekz(true, true), `${root}/docs/kniga/proba.jpg`);
  await shot(main(), `${root}/docs/kniga/index.jpg`);
  await br.close();
})();
