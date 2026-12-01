// «Cargar voz» (Tu 2026): elige un archivo de audio y comprueba que la voz y la pista incrustada suenan juntas y en sincronía.
// uso: node voz_carga_test.js <html> <audio_de_prueba>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [html, audio] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('file://' + path.resolve(html)); await page.waitForFunction(() => window.GRIDD && window.GRIDD.ready === true); await page.waitForTimeout(800);
  await page.setInputFiles('#vozfile', path.resolve(audio));
  const st = () => page.evaluate(() => { const b = document.getElementById('bed'), v = document.getElementById('voz');
    return { playing: document.body.classList.contains('playing'), etiqueta: document.getElementById('vozlabel').textContent,
             pista: { pausada: b.paused, t: +b.currentTime.toFixed(2) }, voz: { pausada: v.paused, t: +v.currentTime.toFixed(2), dur: +v.duration.toFixed(2) } }; });
  await page.waitForTimeout(2500); const a = await st();
  await page.keyboard.press(' '); await page.waitForTimeout(300); const b = await st();
  await page.keyboard.press(' '); await page.waitForTimeout(1500); const c = await st();
  console.log(JSON.stringify({ trasCargar: a, pausa: b, sigue: c, errores: errs }, null, 1));
  await browser.close();
})();
