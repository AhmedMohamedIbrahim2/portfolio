const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const FRAMES = path.join(__dirname, '..', 'frames');
const PORT = 5199;

(async () => {
  fs.rmSync(FRAMES, {recursive: true, force: true});
  fs.mkdirSync(FRAMES, {recursive: true});

  const browser = await puppeteer.launch({
    headless: 'shell',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=swiftshader'],
  });
  const page = await browser.newPage();
  await page.setViewport({width: 1000, height: 600});

  let doneResolve;
  const done = new Promise((r) => (doneResolve = r));
  let ok = false;

  await page.exposeFunction('saveFrame', async (name, dataUrl) => {
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(base64, 'base64'));
  });
  await page.exposeFunction('renderDone', (result) => {
    ok = result;
    doneResolve();
  });
  page.on('console', (m) => console.log('[page]', m.text()));
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));

  await page.goto(`http://127.0.0.1:${PORT}/`, {waitUntil: 'networkidle0', timeout: 60000});
  await Promise.race([done, new Promise((r) => setTimeout(r, 120000))]);
  await browser.close();

  const count = fs.readdirSync(FRAMES).filter((f) => f.endsWith('.png')).length;
  console.log('frames written:', count, 'ok:', ok);
  process.exit(count > 0 ? 0 : 1);
})();
