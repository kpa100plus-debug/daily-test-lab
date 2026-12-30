import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYWRIGHT||'playwright-core');
const base='http://127.0.0.1:4173',out='qa-worlds';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const first=['062','006','063','014','021','061'],next=['012','031','041','071','081','092'],ids=[...first,...next],passed=[],failed=[];
for(const width of [320,390,430,768,1366]){
 const mobile=width<500,c=await browser.newContext({viewport:{width,height:mobile?844:900},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ko-KR',permissions:['clipboard-read','clipboard-write']});
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 for(const id of ids){const p=await c.newPage(),errors=[],assetErrors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.url().includes('/premium-worlds/')&&r.status()!==200)assetErrors.push(r.url()+':'+r.status())});
 try{
  await p.goto(base+'/arcade/game-'+id+'/?lang=ko',{waitUntil:'networkidle'});
  const f=p.frameLocator('iframe.arcade-play'),scene=f.locator(first.includes(id)?'#play':'#scene'),rounds=[];
  await f.locator('#start').waitFor({state:'visible'});const initial=await scene.getAttribute('data-world-index');await f.locator('#daily').click();assert.equal(await scene.getAttribute('data-world-index'),initial);await f.locator('#daily').click();await f.locator('#restart').click();assert.equal(await scene.getAttribute('data-world-index'),initial);for(let i=0;i<6;i++){
   const start=+(await scene.getAttribute('data-world-index'));assert(start>=0&&start<5);if(i)assert.notEqual(start,rounds[i-1]);rounds.push(start);
   const expected='/assets/img/premium-worlds/game-'+id+'-bg'+(start?'-'+start:'')+'.webp';
   await scene.evaluate((el,path)=>new Promise((ok,fail)=>{const img=new el.ownerDocument.defaultView.Image();img.onload=()=>ok(true);img.onerror=()=>fail(Error('missing scene '+path));img.src=path}),expected);
   if(['062','006','063','061'].includes(id))await f.locator('#canvas').evaluate(el=>new Promise((ok,fail)=>{let n=0;const step=()=>{if(el.dataset.worldArt==='ready'&&el.dataset.worldIndex===el.closest('#play').dataset.worldIndex)ok(true);else if(++n>80)fail(Error('canvas art missing'));else setTimeout(step,100)};step()}));
   else assert.ok((await scene.evaluate(el=>el.ownerDocument.defaultView.getComputedStyle(el).backgroundImage)).includes(expected));
   if(width===390&&i<5)await p.screenshot({path:out+'/'+id+'-scene-'+start+'.jpg',type:'jpeg',quality:72,fullPage:true});
   if(i<5){await f.locator('#start').click();assert.equal(await f.locator('#game').getAttribute('data-status'),'playing');await f.locator('#pause').click();assert.equal(await scene.getAttribute('data-world-index'),String(start));await f.locator('#restart').click();}
  }
  assert.equal(new Set(rounds.slice(0,5)).size,5);assert.equal(await f.locator('#score').textContent(),'0');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));const inner=await scene.evaluate(el=>({s:el.ownerDocument.documentElement.scrollWidth,w:el.ownerDocument.defaultView.innerWidth}));assert.ok(inner.s<=inner.w+1);
  assert.deepEqual(errors,[]);assert.deepEqual(assetErrors,[]);passed.push(width+'/'+id+' 5 scenes, six rounds no repeats, actual image decode + score untouched');
 }catch(e){failed.push(width+'/'+id+': '+e.stack);await p.screenshot({path:out+'/'+width+'-'+id+'-fail.jpg',fullPage:true}).catch(()=>{})}finally{await p.close()}}
 await c.close();
}
await browser.close();await writeFile(out+'/results.json',JSON.stringify({passed,failed},null,2));console.log(JSON.stringify({passed,failed},null,2));if(failed.length)process.exitCode=1;
