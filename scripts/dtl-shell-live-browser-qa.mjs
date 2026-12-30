import assert from 'node:assert/strict';
import {createHash}from'node:crypto';import {readFile,mkdir,writeFile}from'node:fs/promises';import{createRequire}from'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYWRIGHT||'playwright-core');
const base='https://dtlabkr.dpdns.org',out='qa-live-shell';await mkdir(out,{recursive:true});
const checks=[],errors=[];
for(const path of ['assets/css/unified-shell.css','assets/js/share-menu.js','assets/js/share-service.js',...['x','facebook','whatsapp','telegram','kakaotalk','instagram'].map(v=>'assets/img/share-brands/'+v+'.svg')]){
 const expected=await readFile('src/site/'+path),r=await fetch(base+'/'+path+'?verify=20261230-shell');assert.equal(r.status,200);
 const actual=Buffer.from(await r.arrayBuffer());assert.equal(createHash('sha256').update(actual).digest('hex'),createHash('sha256').update(expected).digest('hex'));checks.push('exact deployed '+path);
}
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
for(const width of [390,1366]){const mobile=width<500,c=await browser.newContext({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,locale:'ko-KR',permissions:['clipboard-read','clipboard-write']});
 // No ad or analytics traffic, credentials, Firebase votes or external posts.
 await c.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
 const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(width+': '+e));
 const action=(loc)=>mobile?loc.tap():loc.click();
 await p.goto(base+'/?lang=ko',{waitUntil:'networkidle'});const nav=p.locator(mobile?'.dtl-bottom-nav':'.dtl-top-nav');
 for(const [name,path]of [['home','/'],['arcade','/arcade/'],['test','/test/'],['balance','/vote/'],['records','/my/']]){
  if(name!=='home'){await action(nav.locator('a[href*="'+path+'"]'));await p.waitForURL(u=>u.pathname===path);}
  assert.equal(await p.locator('.dtl-shared-header').count(),1);assert.equal(await p.locator('.dtl-shared-footer').count(),1);assert.equal(await nav.locator('a').count(),5);assert.equal(await nav.locator('[aria-current=page]').count(),1);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',type:'jpeg',quality:78});checks.push(width+'/'+name+' actual public navigation');
 }
 await p.goto(base+'/arcade/game-062/?lang=ko',{waitUntil:'networkidle'});await action(p.locator('#arcade-share'));const d=p.locator('dialog[data-dtl-share-menu]');await d.waitFor();assert.equal(await d.locator('img').count(),6);await p.waitForFunction(()=>[...document.querySelectorAll('dialog[data-dtl-share-menu] img')].length===6&&[...document.querySelectorAll('dialog[data-dtl-share-menu] img')].every(n=>n.complete&&n.naturalWidth>0),{}, {timeout:12000});
 const payload=await d.locator('textarea').inputValue(),url=payload.match(/https:\/\/[^\s]+$/)[0];assert.equal(new URL(url).origin,base);assert.equal(new URL(url).pathname,'/arcade/game-062/');await d.screenshot({path:out+'/'+width+'-share.jpg'});
 await action(d.locator('header button'));await d.waitFor({state:'detached'});const cancelled=await p.locator('#arcade-share-status').textContent();assert(!/복사됨|공유 완료|copied|shared/i.test(cancelled));checks.push(width+' actual dialog cancellation (not sent)');
 await action(p.locator('#arcade-share'));await d.waitFor();await action(d.locator('[data-dtl-share-copy]'));await p.waitForFunction(x=>navigator.clipboard.readText().then(v=>v===x),payload);await action(d.locator('header button'));
 const receiver=await c.newPage();await receiver.goto(url,{waitUntil:'networkidle'});assert.equal(await receiver.locator('iframe.arcade-play').getAttribute('data-game-id'),'game-062');assert.equal(await receiver.locator('iframe.arcade-play').getAttribute('data-edition'),'premium');checks.push(width+' actual secure clipboard + public game recipient');await receiver.close();await c.close();
}
await browser.close();await writeFile(out+'/results.json',JSON.stringify({checks,errors,nativeOSShare:'not exercised; no send'},null,2));console.log(JSON.stringify({checks,errors},null,2));assert.deepEqual(errors,[]);
