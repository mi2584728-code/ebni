import puppeteer from 'puppeteer-core';
const url = process.argv[2] || 'http://localhost:8899/';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await browser.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
await page.setViewport({ width: 1600, height: 950 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
await page.waitForFunction('window.Ebni && window.Ebni.ready === true', { timeout: 15000 }).catch(e => errors.push('NOT READY: ' + e.message));
const info = await page.evaluate(() => ({
  nodes: window.Ebni ? window.Ebni.countNodes() : -1,
  palette: document.querySelectorAll('.pal-item').length,
  layers: document.querySelectorAll('.layer-row').length,
  templates: document.querySelectorAll('.tpl-card').length,
  title: document.title
}));
console.log(JSON.stringify(info, null, 2));
console.log('ERRORS:', errors.length);
errors.slice(0, 20).forEach(e => console.log(' -', e));
await page.screenshot({ path: '/home/sandbox/ebni/tools/shot-boot.png' });
await browser.close();
