import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({width:1680,height:1000});
await p.setRequestInterception(true);
p.on('request', r => r.url().startsWith('http://localhost:8899/') ? r.continue() : r.abort());
await p.goto('http://localhost:8899/', {waitUntil:'domcontentloaded'});
await p.waitForFunction('window.Ebni && window.Ebni.ready');
await p.evaluate(() => { Ebni.reset(); Ebni.insert('paragraph'); Ebni.insert('heading'); });
const boxes = await p.evaluate(() => Ebni.page().nodes.map(n => { const el=document.querySelector('#canvas .eb-node[data-id="'+n.id+'"]'); el.scrollIntoView({block:'center'}); const r=el.getBoundingClientRect(); return {id:n.id,type:n.type,x:r.left+r.width/2,y:r.top+r.height/2}; }));
console.log(JSON.stringify(boxes));
await p.mouse.click(boxes[0].x, boxes[0].y);
console.log('after1', await p.evaluate(()=>Ebni.state.selection.length));
await p.mouse.click(boxes[1].x, boxes[1].y, {shiftKey:true});
console.log('after2', await p.evaluate(()=>JSON.stringify(Ebni.state.selection)));
// edit
await p.evaluate((id)=>{ const el=document.querySelector('#canvas .eb-node[data-id="'+id+'"]'); const r=el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,clientX:r.left+5,clientY:r.top+5})); }, boxes[1].id);
console.log('editable', await p.evaluate(()=>document.querySelectorAll('#canvas [contenteditable="true"]').length));
await b.close();
