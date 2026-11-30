// Превью ссылок на «живую книгу» (WhatsApp / Telegram), 1200×630, зелёные под обложку книги 2.
// Запуск: node tools/make_kniga_previews.js → docs/kniga/<N>.jpg (урок) и docs/kniga/index.jpg (главная);
// потом python3 build_kniga.py (он вписывает og:-теги со ссылкой на картинку и ?v=<хеш>).
// Урок берётся, если есть lessons/urokN/kniga.js. Картинки — первые слова урока (lessons/urokN/img/w_*.jpg).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const LESSONS = {}, KNIGA = {};
eval(fs.readFileSync(root + '/lessons/book.js', 'utf8') + ';globalThis.BOOK=BOOK');
const NUMS = [];
for (const d of fs.readdirSync(root + '/lessons')) {
  const m = d.match(/^urok(\d+)$/); if (!m || !fs.existsSync(`${root}/lessons/${d}/data.js`)) continue;
  eval(fs.readFileSync(`${root}/lessons/${d}/data.js`, 'utf8'));
  if (fs.existsSync(`${root}/lessons/${d}/kniga.js`)) { eval(fs.readFileSync(`${root}/lessons/${d}/kniga.js`, 'utf8')); NUMS.push(+m[1]); }
}
NUMS.sort((a, b) => a - b);
const F = f => 'data:font/woff2;base64,' + fs.readFileSync(root + '/tools/fonts/' + f).toString('base64');
const img = (n, k) => { const f = `${root}/lessons/urok${n}/img/w_${k}.jpg`; return fs.existsSync(f) ? 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64') : null; };
const css = `
@font-face{font-family:Lalezar;src:url(${F('lalezar-arabic-400-normal.woff2')});unicode-range:U+0600-06FF}
@font-face{font-family:Naskh;font-weight:700;src:url(${F('noto-naskh-arabic-arabic-700-normal.woff2')})}
@font-face{font-family:Nunito;font-weight:900;src:url(${F('nunito-cyrillic-900-normal.woff2')});unicode-range:U+0400-04FF}
@font-face{font-family:Nunito;font-weight:900;src:url(${F('nunito-latin-900-normal.woff2')});unicode-range:U+0000-03FF,U+2000-206F}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Nunito;
 background:linear-gradient(160deg,#9fdc6e 0%,#5fb84f 32%,#2f8a3d 72%,#22713a 100%)}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.12) 3px,transparent 3px);background-size:38px 38px}
.top{position:absolute;top:44px;right:60px;left:60px;display:flex;flex-direction:row-reverse;align-items:center;gap:30px}
.badge{width:150px;height:150px;border-radius:40px;display:grid;place-items:center;font:120px/1 Lalezar;color:#3b2a00;flex:none;
 background:linear-gradient(180deg,#ffd34d,#ffbf1f);box-shadow:inset 0 4px 0 rgba(255,255,255,.6),0 10px 0 #e79b00,0 20px 30px rgba(0,0,0,.2)}
.tt{flex:1;text-align:right;color:#fff}
h1{font:700 80px/1.3 Naskh;direction:rtl;text-shadow:0 4px 0 rgba(0,0,0,.15)}
.pt{font:900 46px/1.2 Nunito;margin-top:4px}
.panel{position:absolute;left:44px;right:44px;bottom:40px;height:270px;background:#fff;border-radius:44px;box-shadow:0 12px 0 rgba(0,0,0,.12);
 display:flex;flex-direction:row-reverse;align-items:center;gap:22px;padding:0 34px}
.panel img{width:190px;height:190px;object-fit:cover;border-radius:30px;box-shadow:0 6px 16px rgba(0,0,0,.15);flex:none}
.sub{flex:1;text-align:left;font:900 34px/1.25 Nunito;color:#22713a}
.sub small{display:block;color:#6f7b68;font-size:28px;margin-top:10px}
.les{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:16px 18px;direction:rtl}
.les div{display:flex;align-items:center;gap:12px;background:#f2f6ec;border-radius:22px;padding:10px 12px}
.les b{width:58px;height:58px;border-radius:18px;display:grid;place-items:center;font:44px/1 Lalezar;color:#3b2a00;flex:none;
 background:linear-gradient(180deg,#ffd34d,#ffbf1f);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 4px 0 #e79b00}
.les span{font:700 25px/1.3 Naskh;color:#1d4a28;white-space:nowrap;overflow:hidden}
`;
const page = body => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="dots"></div>${body}</body></html>`;
const lesson = ({ num, title, n, sub, pics }) => page(`
<div class="top"><div class="badge">${num}</div><div class="tt"><h1>${title}</h1><div class="pt">Живая книга · урок ${n}</div></div></div>
<div class="panel">${pics.map(p => `<img src="${p}">`).join('')}<div class="sub">${sub}<small>Слушай · смотри · читай</small></div></div>`);
const main = () => page(`
<div class="top"><div class="badge">٢</div><div class="tt"><h1>الْعَرَبِيَّةُ بَيْنَ يَدَيْ أَوْلَادِنَا</h1><div class="pt">Живая книга · книга 2</div></div></div>
<div class="panel"><div class="les">${BOOK.slice(0, 8).map(b => `<div><b>${b.n}</b><span>${b.t}</span></div>`).join('')}</div></div>`);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const shot = async (html, out) => {
    await p.setContent(html); await p.waitForTimeout(150);
    await p.screenshot({ path: out, type: 'jpeg', quality: 82 }); console.log(path.relative(root, out));
  };
  for (const n of NUMS) {
    const L = LESSONS[n], pg = BOOK[n - 1] ? BOOK[n - 1].p : '';
    const ks = L.words.map(w => w.k).filter(k => img(n, k)).slice(0, 3);
    await shot(lesson({ num: L.meta.n, title: L.meta.t, n, sub: `Книга 2 · ${pg}`, pics: ks.map(k => img(n, k)) }), `${root}/docs/kniga/${n}.jpg`);
  }
  await shot(main(), `${root}/docs/kniga/index.jpg`);
  await b.close();
})();
