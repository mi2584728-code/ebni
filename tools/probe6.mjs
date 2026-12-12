import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setViewport({ width: 1680, height: 1000 });
await p.setRequestInterception(true);
p.on('request', (r) => { try { r.url().startsWith('process.env.URL || 'https://mi2584728-code.github.io/ebni/'') ? r.continue() : r.abort(); } catch (e) { /* ignore */ } });
await p.goto('process.env.URL || 'https://mi2584728-code.github.io/ebni/'', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('window.Ebni && window.Ebni.ready');
const out = await p.evaluate(() => {
  try {
    Ebni.reset();
    const start = Ebni.state.project.pages.length;
    const added = Ebni.run('add-page');
    const afterAdd = Ebni.state.project.pages.length;
    const idNow = Ebni.state.pageId;
    const ids = Ebni.state.project.pages.map((x) => x.id);
    const deleted = Ebni.run('delete-page');
    const afterDelete = Ebni.state.project.pages.length;
    return { start, added, afterAdd, idNow, ids, deleted, afterDelete, toast: document.getElementById('toast').textContent };
  } catch (e) {
    return { error: String((e && e.stack) || e) };
  }
});
console.log(JSON.stringify(out, null, 1));
await b.close();
