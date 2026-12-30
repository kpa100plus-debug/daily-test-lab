import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYWRIGHT||'playwright-core');
const base='http://127.0.0.1:4173',out='qa-unified';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const routes=[['home','/'],['arcade','/arcade/'],['tests','/test/'],['balance','/vote/'],['records','/my/'],['mini','/game/'],['test-detail','/test/challenge-style/'],['balance-detail','/vote/balance-slot-001/'],['mini-detail','/game/memory/'],['arcade-detail','/arcade/game-062/']];
const passed=[],failed=[];
for(const width of [320,390,430,768,1366]){
 const mobile=width<500,c=await browser.newContext({viewport:{width,height:mobile?844:900},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ko-KR',permissions:['clipboard-read','clipboard-write']});
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 for(const [name,path] of routes){
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  try{
    await p.goto(base+path+'?lang=ko',{waitUntil:'networkidle'});assert.equal(await p.locator('.dtl-shared-header').count(),1);assert.equal(await p.locator('.dtl-shared-footer').count(),1);assert.equal(await p.locator('.dtl-bottom-nav').count(),1);assert.equal(await p.locator('.dtl-top-nav a').count(),5);assert.equal(await p.locator('.dtl-bottom-nav a').count(),5);
    const nav=p.locator(width<=760?'.dtl-bottom-nav':'.dtl-top-nav');assert(await nav.isVisible());assert.equal(await nav.locator('[aria-current=page]').count(),1);
    await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',type:'jpeg',quality:80});
    const layout=await p.evaluate(()=>({w:innerWidth,s:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(n=>n.getBoundingClientRect().right>innerWidth+2).slice(0,12).map(n=>({tag:n.tagName,c:String(n.className),right:n.getBoundingClientRect().right}))}));assert(layout.s<=layout.w+1,JSON.stringify(layout));
    if(name==='arcade-detail'){
     await p.locator('#arcade-share').click();const d=p.locator('dialog[data-dtl-share-menu]');await d.waitFor({state:'visible'});assert.equal(await d.locator('img').count(),6);assert(await d.locator('img').evaluateAll(ns=>ns.every(n=>n.complete&&n.naturalWidth>0)));assert.equal(await d.locator('[data-dtl-share-social]').count(),4);
     const payload=await d.locator('textarea').inputValue();const url=payload.match(/http:\/\/[^\s]+$/)[0];assert.equal(new URL(url).pathname,path);
     await d.screenshot({path:out+'/'+width+'-share.jpg',type:'jpeg',quality:85});
     await d.locator('[data-dtl-share-copy]').click();await p.waitForFunction(x=>navigator.clipboard.readText().then(v=>v===x),payload);await d.locator('header button').click();const receiver=await c.newPage();await receiver.goto(url,{waitUntil:'networkidle'});assert.equal(await receiver.locator('iframe').getAttribute('data-game-id'),'game-062');await receiver.close();
     const frame=p.frameLocator('iframe.arcade-play');await frame.locator('#start').click();assert.equal(await frame.locator('#game').getAttribute('data-status'),'playing');await frame.locator('#restart').click();assert.equal(await frame.locator('#game').getAttribute('data-status'),'ready');
    }
    if(name==='home'){await nav.locator('a[href="/test/"]').click();await p.waitForURL('**/test/**');assert.equal(await p.locator('.dtl-shared-header').count(),1)}
    assert.deepEqual(errors,[]);passed.push(width+'/'+name);
  }catch(e){failed.push(width+'/'+name+': '+e.stack);await p.screenshot({path:out+'/'+width+'-'+name+'-fail.jpg',type:'jpeg',quality:75}).catch(()=>{})}
  finally{await p.close()}
 }
 await c.close()
}
await browser.close();await writeFile(out+'/results.json',JSON.stringify({passed,failed},null,2));console.log(JSON.stringify({passed,failed},null,2));if(failed.length)process.exitCode=1;
