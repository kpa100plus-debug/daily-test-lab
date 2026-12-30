import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.QA_PLAYWRIGHT || 'playwright-core');
const executablePath=process.env.CHROME_BIN||execFileSync('which',['google-chrome'],{encoding:'utf8'}).trim();
const base='http://127.0.0.1:4173', out=process.env.QA_OUTPUT||'qa-browser';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
const passed=[],failures=[];
const ids=['062','006','063','014','021','061'];
for(const width of [320,390,430,1366]){
 const mobile=width<500,context=await browser.newContext({viewport:{width,height:mobile?844:900},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ko-KR',permissions:['clipboard-read','clipboard-write']});
 await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
 for(const id of ids){
  const page=await context.newPage(), errors=[];page.on('pageerror',error=>errors.push(String(error)));
  const test=width+'/'+id;
  try{
   await page.goto(base+'/arcade/game-'+id+'/?lang=ko',{waitUntil:'networkidle'});
   const frame=page.frameLocator('iframe.arcade-play'), game=frame.locator('#game');
   const click=loc=>mobile?loc.tap():loc.click();
   const status=s=>game.evaluate(el=>el.dataset.status).then(x=>assert.equal(x,s));
   const canvas=frame.locator('#canvas'), image=()=>canvas.evaluate(c=>c.toDataURL());
   await frame.locator('#start').waitFor({state:'visible'});
   await status('ready');
   if(process.env.QA_WORLD_ART==='1'){
    if(['062','006','063','061'].includes(id))await canvas.locator('xpath=.').evaluate(el=>new Promise((resolve,reject)=>{let n=0;const check=()=>{if(el.dataset.worldArt==='ready')resolve(true);else if(++n>70)reject(Error('world art not loaded'));else setTimeout(check,100)};check()}));
    else{const test=await frame.locator('#play').evaluate(el=>({background:el.ownerDocument.defaultView.getComputedStyle(el).backgroundImage,resources:el.ownerDocument.defaultView.performance.getEntriesByType('resource').map(x=>x.name)}));assert.ok(test.background.includes('/premium-worlds/game-'+id+'-bg.webp'));assert.ok(test.resources.some(x=>x.includes('/premium-worlds/game-'+id+'-bg.webp')));}
   }

   assert.equal(await page.locator('iframe.arcade-play').getAttribute('data-edition'),'premium');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'parent overflows');
   const layout=await game.evaluate(el=>{const d=el.ownerDocument,w=d.defaultView.innerWidth;return {width:w,scroll:d.documentElement.scrollWidth,overflow:[...d.querySelectorAll('main *')].map(n=>({tag:n.tagName,id:n.id,class:String(n.className).slice(0,80),right:Math.round(n.getBoundingClientRect().right),width:Math.round(n.getBoundingClientRect().width),scroll:n.scrollWidth,client:n.clientWidth})).filter(n=>n.right>w+1||n.scroll>n.client+4).slice(0,25)}});assert.ok(layout.scroll<=layout.width+1,'game overflows '+JSON.stringify(layout));
   if(await frame.locator('#sound').getAttribute('aria-pressed')==='true')await click(frame.locator('#sound'));
   assert.equal(await frame.locator('#sound').getAttribute('aria-pressed'),'false');
   await click(frame.locator('#start'));await status('playing');
   if(['062','006','063'].includes(id)){
    const a=await image();
    if(id==='006'){if(mobile)await click(frame.locator('#controls button'));else await page.keyboard.press('Space');}
    else if(mobile) await canvas.tap({position:{x:35,y:100}});
    else {await page.keyboard.down('ArrowLeft');await page.waitForTimeout(180);await page.keyboard.up('ArrowLeft');}
    await page.waitForTimeout(180);
    assert.notEqual(await image(),a,'canvas did not move');
   }else if(id==='014'){
    const cell=frame.locator('.cell').first();await click(frame.locator('.piece').first());
    await click(cell);assert.notEqual(await cell.getAttribute('data-color'),'-1','piece not placed');
   }else if(id==='021'){
    await click(frame.locator('.memory-card').first());assert.ok((await frame.locator('.memory-card').first().getAttribute('class')).includes('open'));
   }else{
    await frame.locator('#angle').focus();await page.keyboard.press('ArrowRight');
    await frame.locator('#power').focus();await page.keyboard.press('ArrowRight');
    const a=await image();await click(frame.locator('#fire'));await page.waitForTimeout(150);
    assert.notEqual(await image(),a,'projectile did not move');assert.equal(await game.getAttribute('data-motion'),'active');
   }
   await page.screenshot({path:out+'/'+width+'-'+id+'.jpg',type:'jpeg',quality:65,fullPage:true});
   await click(frame.locator('#pause'));assert.equal(await game.getAttribute('data-motion'),'idle');
   await click(frame.locator('#pause'));
   await click(frame.locator('#restart'));await status('ready');
   if(process.env.QA_WORLD_ART==='1'){
    if(['062','006','063','061'].includes(id))await canvas.locator('xpath=.').evaluate(el=>new Promise((resolve,reject)=>{let n=0;const check=()=>{if(el.dataset.worldArt==='ready')resolve(true);else if(++n>70)reject(Error('world art not loaded'));else setTimeout(check,100)};check()}));
    else{const test=await frame.locator('#play').evaluate(el=>({background:el.ownerDocument.defaultView.getComputedStyle(el).backgroundImage,resources:el.ownerDocument.defaultView.performance.getEntriesByType('resource').map(x=>x.name)}));assert.ok(test.background.includes('/premium-worlds/game-'+id+'-bg.webp'));assert.ok(test.resources.some(x=>x.includes('/premium-worlds/game-'+id+'-bg.webp')));}
   }
assert.equal(await frame.locator('#score').textContent(),'0');
   await click(frame.locator('#daily'));assert.equal(await frame.locator('#daily').getAttribute('aria-pressed'),'true');
   if(id==='021'&&width===1366){
    // Match cards by inspecting their rendered icons, using real click events.
    await click(frame.locator('#start'));
    const keys=await frame.locator('.memory-card').evaluateAll(nodes=>nodes.map(n=>n.innerHTML));
    const done=new Set();
    for(let i=0;i<keys.length;i++){if(done.has(i))continue;const j=keys.findIndex((k,n)=>n!==i&&!done.has(n)&&k===keys[i]);assert.ok(j>=0);
     await click(frame.locator('.memory-card').nth(i));await click(frame.locator('.memory-card').nth(j));done.add(i);done.add(j);await page.waitForTimeout(260);}
    await page.waitForFunction(()=>document.querySelector('iframe').contentDocument.querySelector('#game').dataset.status==='won');
    const score=Number(await frame.locator('#score').textContent());assert.ok(score>0);
    await click(frame.locator('#share'));
    const dialog=page.locator('dialog[data-dtl-share-menu]');await dialog.waitFor({state:'visible'});
    const payload=await dialog.locator('textarea').inputValue(), url=payload.match(/http:\/\/[^\s]+$/)[0],u=new URL(url);
    assert.equal(u.pathname,'/arcade/game-021/');assert.equal(u.searchParams.get('edition'),'premium');assert.equal(u.searchParams.get('challenge'),String(score));
    await dialog.locator('[data-dtl-share-copy]').click();await page.waitForTimeout(300);
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),payload);
    await dialog.locator('header button').click();
    const receiver=await context.newPage();await receiver.goto(url,{waitUntil:'networkidle'});
    assert.ok((await receiver.locator('[data-dtl-challenge-text]').textContent()).includes(String(score.toLocaleString('ko'))));
    assert.equal(await receiver.locator('iframe').getAttribute('data-edition'),'premium');await receiver.close();
    passed.push('real memory win, clipboard, versioned share receiver');
   }
   await click(page.locator('#arcade-share'));const menu=page.locator('dialog[data-dtl-share-menu]');await menu.waitFor({state:'visible'});
   const outbound=await menu.locator('textarea').inputValue(),directUrl=outbound.match(/http:\/\/[^\s]+$/)[0];
   assert.equal(new URL(directUrl).pathname,'/arcade/game-'+id+'/');
   if(width===1366){
    await menu.locator('[data-dtl-share-copy]').click();
    await page.waitForFunction(text=>navigator.clipboard.readText().then(v=>v===text),outbound);
    const receiver=await context.newPage();await receiver.goto(directUrl,{waitUntil:'networkidle'});
    assert.equal(await receiver.locator('iframe').getAttribute('data-game-id'),'game-'+id);
    assert.equal(await receiver.locator('iframe').getAttribute('data-edition'),'premium');
    await receiver.frameLocator('iframe').locator('#start').waitFor({state:'visible'});await receiver.close();
    passed.push(id+' actual link clipboard and receiver');
   }
   await click(menu.locator('header button'));
   assert.deepEqual(errors,[]);
   passed.push(test+' gameplay, resize, restart, daily and sharing');
  }catch(error){failures.push(test+': '+error.stack);await page.screenshot({path:out+'/'+width+'-'+id+'-failure.jpg',type:'jpeg',quality:65,fullPage:true}).catch(()=>{});}finally{await page.close();}
 }
 await context.close();
}
await browser.close();
await writeFile(out+'/results.json',JSON.stringify({passed,failures},null,2));
console.log(JSON.stringify({passed,failures},null,2));if(failures.length)process.exitCode=1;
