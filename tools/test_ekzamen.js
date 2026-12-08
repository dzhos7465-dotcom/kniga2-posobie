// Прогон экзамена в Playwright: сервер на docs (python3 -m http.server 8765), потом
// NODE_PATH=/opt/node-tools/node_modules node tools/test_ekzamen.js iphone /tmp/out 3 [ekzamen|peresdacha]
// прогон экзамена: node run.js <устройство> <папка> [wrongEvery]
const { chromium, devices } = require('playwright');
const fs = require('fs');
const DEV = { iphone: devices['iPhone 13'], pixel: devices['Pixel 7'], ipadP: devices['iPad (gen 7)'], ipadL: devices['iPad (gen 7) landscape'],
  tabP: devices['Galaxy Tab S4'], tabL: devices['Galaxy Tab S4 landscape'], desk: { viewport: { width: 1440, height: 900 } } };
const [dev, out, wrongEvery = '3', page0 = 'ekzamen', shotAll = '1'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(); const ctx = await br.newContext({ ...DEV[dev] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const base = 'http://127.0.0.1:8765/kniga/';
  const shot = async n => p.screenshot({ path: `${out}/${n}.png` });
  const over = async tag => { const o = await p.evaluate(() => { const r = []; if (document.documentElement.scrollWidth > innerWidth + 1) r.push('hscroll ' + document.documentElement.scrollWidth);
      document.querySelectorAll('.o,.chip,.btn,.pl').forEach(e => { const b = e.getBoundingClientRect(); if (b.width && (b.right > innerWidth + 1 || b.left < -1)) r.push('out ' + e.className + ' ' + (e.textContent || '').slice(0, 20)) }); return r });
    if (o.length) errs.push(tag + ': ' + o.join('; ')); };
  await p.goto(base + page0 + '.html'); await p.waitForTimeout(600); await shot('00-start'); await over('start');
  await p.fill('#nm', 'Тест Ученик'); await p.click('#go'); await p.waitForTimeout(400);
  let wrongN = 0;
  const NQ = await p.evaluate(() => EKZ.length);
  for (let i = 0; i < NQ; i++) {
    const t = await p.evaluate(() => { const qi = S.order[S.cur]; return { qi, t: EKZ[qi].t, id: EKZ[qi].id, n: (EKZ[qi].v[S.pick[qi]].m || EKZ[qi].v[S.pick[qi]].w || []).length } });
    const wrong = +wrongEvery && i % +wrongEvery === 1;
    if (t.t === 'match') { for (let j = 0; j < t.n; j++) { const k = wrong ? (j + 1) % t.n : j; await p.click(`.mt .o.ar[data-j="${j}"]:not([style*="grid-column: 1"])`, { position: { x: 10, y: 10 } }).catch(async () => { await p.locator('.mt > .o').filter({ has: p.locator(':scope') }).nth(0).click() });
        await p.locator(`.mt > .o[data-j="${k}"]`).nth(1).click(); } }
    else if (t.t === 'build') { const order = wrong ? [1, 0, 2] : [0, 1, 2]; for (const j of order) { const w = await p.evaluate(([qi, j]) => EKZ[qi].v[S.pick[qi]].w[j], [t.qi, j]); await p.locator('.chips .chip', { hasText: w }).first().click() } }
    else await p.click(`.opts .o[data-j="${wrong ? 1 : 0}"]`);
    if (wrong) wrongN++;
    await p.waitForTimeout(120);
    if (shotAll === '1') await shot(String(i + 1).padStart(2, '0') + '-' + t.id + (wrong ? '-x' : ''));
    await over('q' + t.id);
    if (i === 12) { await p.reload(); await p.waitForTimeout(500); const c = await p.evaluate(() => S.cur); if (c !== 12) errs.push('reload cur ' + c); }
    await p.click('#nx'); await p.waitForTimeout(150);
  }
  await p.waitForTimeout(500); await shot('41-result'); await over('result');
  const sc = await p.evaluate(() => score()); console.log(dev, 'score', sc, 'wrong given', wrongN);
  await p.reload(); await p.waitForTimeout(400); if (!(await p.$('.res'))) errs.push('result not kept after reload');
  if (await p.$('#mis')) { await p.click('#mis'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/42-mistakes.png`, fullPage: true }); await over('mistakes'); await p.click('#bk2'); }
  // исправь ошибки до конца (правильно)
  await p.click('#fix'); await p.waitForTimeout(300); await shot('43-fix');
  for (let k = 0; k < 60; k++) {
    if (!(await p.$('#body'))) break;
    const it = await p.evaluate(() => { const q = document.querySelector('.qcard .lead'); return 1 });
    if (await p.$('.mt')) { const n = await p.locator('.mt > .o.ar').count(); for (let j = 0; j < 4; j++) { await p.locator(`.mt > .o[data-j="${j}"]`).nth(0).click(); await p.locator(`.mt > .o[data-j="${j}"]`).nth(1).click() } }
    else if (await p.$('.chips')) { const ws = await p.evaluate(() => { /* правильный порядок из данных: ищем вариант по переводу */ const ru = document.querySelector('.ru').textContent; for (const q of EKZ) for (const v of q.v) if (v.ru === ru) return v.w; });
      for (const w of ws) await p.locator('.chips .chip', { hasText: w }).first().click() }
    else await p.click('.opts .o[data-j="0"]');
    await p.waitForTimeout(150); if (k === 0) await shot('44-fix-fb');
    await p.click('#nx'); await p.waitForTimeout(150);
  }
  await shot('45-fix-done');
  await p.click('#bk2'); await p.waitForTimeout(200);
  if (await p.$('#cert')) { await p.click('#cert'); await p.waitForTimeout(300); await shot('46-cert'); await over('cert'); }
  console.log(dev, 'errors:', errs.length ? errs : 'none');
  await br.close();
})();
