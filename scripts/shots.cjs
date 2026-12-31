/**
 * The front page's pictures: real screens of the built apps, never mock-ups.
 *   node scripts/assemble.mjs <folder with the four repos> <outDir> && node scripts/shots.cjs <outDir>
 * Writes home/img/*.webp: each whole screen, and a close-up (-close) that can still be read at phone width.
 * Needs Playwright (npm i -g playwright); Chromium itself encodes the WebP.
 * Run it again after an app's look changes, look at the pictures, then commit them.
 */
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(process.argv[2] || '');
const out = path.join(__dirname, '..', 'home', 'img');
if (!process.argv[2] || !fs.existsSync(path.join(root, 'versions.json'))) { console.error('usage: node scripts/shots.cjs <built site folder>'); process.exit(2); }
const CLOSE = { width: 356, height: 312 };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.wasm': 'application/wasm' };

const server = http.createServer((req, res) => {
  let f = path.join(root, path.posix.normalize(decodeURIComponent(req.url.split('?')[0])));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

server.listen(0, '127.0.0.1', async () => {
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, hasTouch: true, serviceWorkers: 'block' });
  const encoder = await ctx.newPage();
  const shoot = async (page, name, width, height, clip) => {
    const png = (await page.screenshot({ clip })).toString('base64');
    const webp = await encoder.evaluate(async ([b64, width, height]) => {
      const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width, height });
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, width, height);
      return c.toDataURL('image/webp', 0.82).split(',')[1];
    }, [png, width, height]);
    fs.writeFileSync(path.join(out, `${name}.webp`), Buffer.from(webp, 'base64'));
    console.log(name, Math.round(Buffer.from(webp, 'base64').length / 1024), 'KB');
  };
  // `close` is the top left corner of the close-up on the 390 px screen. All close-ups are one size, so the cards line up.
  const save = async (page, name, close) => {
    await page.waitForTimeout(600);
    await shoot(page, name, 640, 1280);
    await shoot(page, `${name}-close`, CLOSE.width * 2.5, CLOSE.height * 2.5, { ...close, ...CLOSE });
  };
  fs.mkdirSync(out, { recursive: true });

  const tabs = await ctx.newPage();
  await tabs.goto(`${url}tabs/`); await tabs.waitForSelector('.tdp-nav');
  await save(tabs, 'tab-translator-pro', { x: 17, y: 82 });

  const charts = await ctx.newPage(); // its own sample chart, scrolled to the music
  await charts.goto(`${url}charts/`); await charts.waitForSelector('#preview .measure');
  await charts.evaluate(() => scrollTo(0, document.querySelector('.viewSwitch').getBoundingClientRect().top + scrollY - 8));
  await save(charts, 'chord-sheet-maker-pro', { x: 17, y: 127 });

  const write = await ctx.newPage(); // a tab typed as chords; no section name, AlphaTab prints it over the first chord
  await write.goto(`${url}write/`); await write.click('.places-nav button:has-text("Write")');
  await write.getByRole('button', { name: 'Start from chords' }).click();
  await write.fill('dialog[open] textarea', '| Am7 | D7 | Gmaj7 | Cmaj7 |\n| F#m7b5 | B7 | Em | E7 |');
  await write.selectOption('dialog[open] select', { label: await write.locator('dialog[open] select option').filter({ hasText: /rpegg/ }).first().innerText() });
  await write.click('dialog[open] button:has-text("Write 8 bars")');
  await write.waitForTimeout(6000);
  const dismiss = write.locator('.status-line button[aria-label="Dismiss"]'); if (await dismiss.count()) await dismiss.click();
  await write.locator('.write-bar input').first().fill('Minor ii–V–I').catch(() => {});
  await write.waitForTimeout(2500);
  await write.evaluate(() => scrollTo(0, document.querySelector('.at-surface').getBoundingClientRect().top + scrollY - 4));
  await save(write, 'chord-sheet-maker', { x: 17, y: 14 });

  await browser.close(); server.close();
});
