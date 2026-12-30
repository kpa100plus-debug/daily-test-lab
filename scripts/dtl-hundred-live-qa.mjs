import {groupAIds,playGroupAOne} from './premium-stage100a-qa-helpers.mjs';
import {groupBIds,playGroupBOne} from './premium-stage100b-qa-helpers.mjs';
import {groupCIds,playGroupCOne} from './premium-stage100c-qa-helpers.mjs';
import {groupDIds,playGroupDOne} from './premium-stage100d-qa-helpers.mjs';
import {groupEIds,playGroupEOne} from './premium-stage100e-qa-helpers.mjs';
import {stage50Ids,playStage50One} from './premium-stage50-qa-helpers.mjs';
import {extraIds,playFourthOne} from './premium-fourth-qa-helpers.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYWRIGHT||'playwright-core');
const base='https://dtlabkr.dpdns.org',out='qa-live-worlds';await mkdir(out,{recursive:true});
const assetChecks=[],legacyChecks=[],range=process.env.QA_LIVE_RANGE||'old',root='src/site/assets/img/premium-worlds/',manifest=JSON.parse(await readFile(root+'manifest.json','utf8'));
// Exact official production asset integrity; read-only, no ads or external posts.
if(range==='old')for(const item of manifest.assets){const p='assets/img/premium-worlds/'+item.name,r=await fetch(base+'/'+p);assert.equal(r.status,200);assert.equal(createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),item.sha256,p);assetChecks.push(p);}
if(range==='old')for(const item of JSON.parse(await readFile('tests/fixtures/world-thumbnail-evidence.json','utf8')).items){const p='assets/img/arcade-premium/'+item.game+'.webp',r=await fetch(base+'/'+p+'?v=worlds-20261231-100');assert.equal(r.status,200);assert.equal(createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),item.imageSha256,p);assetChecks.push(p);}
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const first=['062','006','063','014','021','061'],next=['012','031','041','071','081','092'],third=['003','015','034','052','055','070','075','093'],allIds=[...first,...next,...third,...extraIds,...stage50Ids,...groupAIds,...groupBIds,...groupCIds,...groupDIds,...groupEIds],ids=range==='old'?allIds.slice(0,50):allIds.slice(50),passed=[],failed=[];
if(range==='old'){for(const id of allIds){const u=base+'/arcade/play/game-'+id+'.html',r=await fetch(u);assert.equal(r.status,200);const text=await r.text();assert(text.includes('dtl100:')&&text.includes('postMessage'),u);legacyChecks.push(u)}const sm=await fetch(base+'/sitemap.xml');assert.equal(sm.status,200);const xml=await sm.text();assert.equal([...xml.matchAll(/<loc>[^<]*\/arcade\/[^<]*<\/loc>/g)].length,101)}
for(const width of [390]){
 const mobile=width<500,c=await browser.newContext({viewport:{width,height:mobile?844:900},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ko-KR',permissions:['clipboard-read','clipboard-write']});
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 if(range==='old'){const h=await c.newPage();await h.goto(base+'/arcade/?lang=ko',{waitUntil:'networkidle'});assert.equal(await h.locator('.quality-card[data-quality-id]').count(),100);await h.locator('[data-quality-filter="10"]').tap();assert.equal(await h.locator('.quality-card:visible').count(),10);await h.locator('#quality-search').fill('Light Spectrum');assert.equal(await h.locator('.quality-card:visible').count(),1);assert.equal(await h.locator('.quality-card:visible').getAttribute('data-quality-id'),'game-100');await h.locator('#quality-search').fill('');await h.locator('[data-quality-filter="featured"]').tap();await h.screenshot({path:out+'/hub-390.jpg',fullPage:true,type:'jpeg',quality:72});await h.close()}

 for(const id of ids){const p=await c.newPage(),errors=[],assetErrors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.url().includes('/premium-worlds/')&&![200,304].includes(r.status()))assetErrors.push(r.url()+':'+r.status())});
 try{
  await p.goto(base+'/arcade/game-'+id+'/?lang=ko',{waitUntil:'networkidle'});
  const f=p.frameLocator('iframe.arcade-play'),scene=f.locator(first.includes(id)?'#play':'#scene'),rounds=[],action=(n,opts)=>mobile?n.tap(opts):n.click(opts);
  await f.locator('#start').waitFor({state:'visible'});const h=p.locator('.quality-premium-heading');assert.equal(await h.locator('h1').count(),1);const box=await h.boundingBox();assert(box&&box.width<=1&&box.height<=1);assert.ok(await f.locator('h1').isVisible());const initial=await scene.getAttribute('data-world-index');await action(f.locator('#daily'));assert.equal(await scene.getAttribute('data-world-index'),initial);await action(f.locator('#daily'));await action(f.locator('#restart'));assert.equal(await scene.getAttribute('data-world-index'),initial);for(let i=0;i<6;i++){
   const start=+(await scene.getAttribute('data-world-index'));assert(start>=0&&start<5);if(i)assert.notEqual(start,rounds[i-1]);rounds.push(start);
   const expected='/assets/img/premium-worlds/game-'+id+'-bg'+(start?'-'+start:'')+'.webp';
   await scene.evaluate((el,path)=>new Promise((ok,fail)=>{const img=new el.ownerDocument.defaultView.Image();img.onload=()=>ok(true);img.onerror=()=>fail(Error('missing scene '+path));img.src=path}),expected);
   if(['062','006','063','061'].includes(id))await f.locator('#canvas').evaluate(el=>new Promise((ok,fail)=>{let n=0;const step=()=>{if(el.dataset.worldArt==='ready'&&el.dataset.worldIndex===el.closest('#play').dataset.worldIndex)ok(true);else if(++n>140)fail(Error('canvas art missing'));else setTimeout(step,100)};step()}));
   else assert.ok((await scene.evaluate(el=>el.ownerDocument.defaultView.getComputedStyle(el).backgroundImage)).includes(expected));
   if(i<5){await action(f.locator('#start'));assert.equal(await f.locator('#game').getAttribute('data-status'),'playing');
    if(['062','063'].includes(id)){const canvas=f.locator('#canvas'),before=await canvas.evaluate(el=>el.toDataURL());await action(canvas,{position:{x:30,y:60}});await p.waitForTimeout(100);assert.notEqual(await canvas.evaluate(el=>el.toDataURL()),before);}
    else if(id==='006'){const canvas=f.locator('#canvas'),before=await canvas.evaluate(el=>el.toDataURL());await action(f.locator('#controls button'));await p.waitForTimeout(130);assert.notEqual(await canvas.evaluate(el=>el.toDataURL()),before);}
    else if(id==='014'){await action(f.locator('.piece').first());await action(f.locator('.cell').first());assert.notEqual(await f.locator('.cell').first().getAttribute('data-color'),'-1');}
    else if(id==='021'){await action(f.locator('.memory-card').first());assert.ok((await f.locator('.memory-card').first().getAttribute('class')).includes('open'));}
    else if(id==='061'){const canvas=f.locator('#canvas'),before=await canvas.evaluate(el=>el.toDataURL());await action(f.locator('#fire'));await p.waitForTimeout(120);assert.notEqual(await canvas.evaluate(el=>el.toDataURL()),before);}
    else if(id==='012'){let tile=f.locator('.pipe-tile').nth(2);for(let j=0;j<25;j++){const q=f.locator('.pipe-tile').nth(j),mask=+(await q.getAttribute('data-mask'));if(mask>0&&mask<15){tile=q;break;}}const before=await tile.getAttribute('data-mask');await action(tile);assert.notEqual(await tile.getAttribute('data-mask'),before);}
    else if(id==='031'){const target=await f.locator('[data-target]').first().getAttribute('data-target');await action(f.locator('[data-object="'+target+'"]'));assert.ok((await f.locator('[data-target="'+target+'"]').getAttribute('class')).includes('found'));}
    else if(id==='041'){await action(f.locator('.letter-tile').first());assert.notEqual(await f.locator('.answer-tile').first().textContent(),'·');}
    else if(id==='071'){await action(f.locator('.bridge').first());assert.equal(await f.locator('.bridge').first().getAttribute('aria-pressed'),'true');}
    else if(id==='081'){for(const dir of [2,3]){await action(f.locator('[data-direction="'+dir+'"]'));if(await f.locator('#maze').getAttribute('data-player')!=='0')break;}assert.notEqual(await f.locator('#maze').getAttribute('data-player'),'0');}
    else if(id==='092'){const before=await f.locator('#rhythm').innerHTML();await p.waitForTimeout(250);assert.notEqual(await f.locator('#rhythm').innerHTML(),before);}
    else if(id==='003'){const m=f.locator('#map');const before=await m.locator('svg').evaluate(el=>[...el.querySelectorAll('g[transform]')].at(-1).getAttribute('transform'));await action(m,{position:{x:30,y:60}});await p.waitForTimeout(230);assert.notEqual(await m.locator('svg').evaluate(el=>[...el.querySelectorAll('g[transform]')].at(-1).getAttribute('transform')),before);}
    else if(id==='015'){const read=()=>f.locator('.number-tile').evaluateAll(ns=>ns.map(n=>n.dataset.value).join(',')),before=await read();for(const dir of [0,1,2,3]){await action(f.locator('[data-direction="'+dir+'"]'));if(await read()!==before)break;}assert.notEqual(await read(),before);}
    else if(id==='034'){const before=await f.locator('#scene-info').textContent(),goal=await f.locator('#progress-text').textContent();await action(f.locator('.shadow-choice').first());assert(before!==await f.locator('#scene-info').textContent()||goal!==await f.locator('#progress-text').textContent());}
    else if(id==='052'){const b=f.locator('.weight').first();await action(b);assert.equal(await b.getAttribute('aria-pressed'),'true');}
    else if(id==='055'){const b=f.locator('.person').nth(1),person=await b.getAttribute('data-person');await action(b);await action(f.locator('.seat').first());assert.equal(await f.locator('.seat').first().getAttribute('data-occupant'),person);}
    else if(id==='070'){const angle=()=>f.locator('#map svg').evaluate(el=>+el.querySelector('g[transform]').getAttribute('transform').split('rotate(')[1].split(')')[0]),before=await angle();await f.locator('#scene').focus();await p.keyboard.down('ArrowLeft');await p.waitForTimeout(300);await p.keyboard.up('ArrowLeft');assert.notEqual(await angle(),before);}
    else if(id==='075'){const m=f.locator('#map svg'),before=await m.innerHTML();await action(f.locator('[data-track="1"]'));assert.equal(await f.locator('[data-track="1"]').getAttribute('aria-pressed'),'true');await p.waitForTimeout(350);assert.notEqual(await m.innerHTML(),before);}
    else if(id==='093'){await action(f.locator('.color[data-color="1"]'));await action(f.locator('[data-pixel="0"]'));assert.equal(await f.locator('[data-pixel="0"]').getAttribute('data-value'),'1');assert.equal(await f.locator('[data-pixel="0"]').textContent(),'●');}

    else if(extraIds.includes(id))await playFourthOne(p,f,id,action,mobile);
    else if(stage50Ids.includes(id))await playStage50One(p,f,id,action,mobile);
    else if(groupAIds.includes(id))await playGroupAOne(p,f,id,action,mobile);
    else if(groupBIds.includes(id))await playGroupBOne(p,f,id,action,mobile);
    else if(groupCIds.includes(id))await playGroupCOne(p,f,id,action,mobile);
    else if(groupDIds.includes(id))await playGroupDOne(p,f,id,action,mobile);
    else if(groupEIds.includes(id))await playGroupEOne(p,f,id,action,mobile);
    if(width===390)await p.screenshot({path:out+'/'+id+'-scene-'+start+'.jpg',type:'jpeg',quality:72,fullPage:true});
    await action(f.locator('#pause'));assert.equal(await scene.getAttribute('data-world-index'),String(start));await action(f.locator('#restart'));}
  }
  assert.equal(new Set(rounds.slice(0,5)).size,5);assert.equal(await f.locator('#score').textContent(),'0');
  await action(p.locator('#arcade-share'));const dialog=p.locator('dialog[data-dtl-share-menu]');await dialog.waitFor();const payload=await dialog.locator('textarea').inputValue(),url=payload.match(/https:\/\/[^\s]+$/)[0];assert.equal(new URL(url).origin,base);assert.equal(new URL(url).pathname,'/arcade/game-'+id+'/');await action(dialog.locator('[data-dtl-share-copy]'));await p.waitForFunction(x=>navigator.clipboard.readText().then(v=>v===x),payload);await action(dialog.locator('header button'));const receiver=await c.newPage();await receiver.goto(url,{waitUntil:'networkidle'});assert.equal(await receiver.locator('iframe.arcade-play').getAttribute('data-game-id'),'game-'+id);assert.equal(await receiver.locator('iframe.arcade-play').getAttribute('data-edition'),'premium');await receiver.close();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));const inner=await scene.evaluate(el=>({s:el.ownerDocument.documentElement.scrollWidth,w:el.ownerDocument.defaultView.innerWidth}));assert.ok(inner.s<=inner.w+1);
  assert.deepEqual(errors,[]);assert.deepEqual(assetErrors,[]);passed.push(width+'/'+id+' 5 scenes, actual gameplay/rotation, score reset + secure copy/real recipient');
 }catch(e){failed.push(width+'/'+id+': '+e.stack);await p.screenshot({path:out+'/'+width+'-'+id+'-fail.jpg',fullPage:true}).catch(()=>{})}finally{await p.close()}}
 await c.close();
}
await browser.close();await writeFile(out+'/results.json',JSON.stringify({assetChecks,legacyChecks,passed,failed,nativeOSShare:'not exercised; no sent post'},null,2));console.log(JSON.stringify({assetChecks,legacyChecks,passed,failed,nativeOSShare:'not exercised; no sent post'},null,2));if(failed.length)process.exitCode=1;
