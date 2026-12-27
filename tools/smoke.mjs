// Pornește jocul într-un Chrome fără fereastră și verifică dacă se încarcă și se intră în oraș fără erori.
// Folosește Chrome-ul instalat. SMOKE_URL=https://… verifică un site deja publicat.
import { chromium } from 'playwright-core';
import { serve } from './server.mjs';

const LIMIT = 150_000;
const local = process.env.SMOKE_URL ? null : await serve();
const base = process.env.SMOKE_URL ?? local.url;
const errors = [];
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const t0 = Date.now();
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  page.on('pageerror', e => errors.push('excepție: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|favicon\.ico/.test(m.location().url)) errors.push('consolă: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base) && !r.url().endsWith('/favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  // cel mai mic nivel grafic: aici contează logica, nu imaginea
  await page.addInitScript(() => localStorage.setItem('medias-grafica', '0'));
  await page.goto(new URL('?test', base).href);
  const state = await page.waitForFunction(
    () => window.G?.enter ? 'gata' : /nu s-a putut|WebGL 2/.test(document.getElementById('loadt').textContent) && document.getElementById('loadt').textContent,
    null, { timeout: LIMIT, polling: 500 });
  const text = await state.jsonValue();
  if (text !== 'gata') errors.push(text);
  else {
    await page.evaluate(() => document.getElementById('go').click());
    await page.waitForFunction(() => document.body.classList.contains('play'), null, { timeout: 30_000 });
    await page.waitForTimeout(3000); // câteva cadre de joc
  }
} catch (e) {
  errors.push(e.message);
} finally {
  await browser.close();
  local?.server.close();
}
for (const e of new Set(errors)) console.error('✗ ' + e);
if (errors.length) process.exit(1);
console.log(`✓ jocul s-a încărcat și a pornit în ${((Date.now() - t0) / 1000).toFixed(0)} s`);
