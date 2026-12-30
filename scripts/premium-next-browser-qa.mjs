import assert from 'node:assert/strict';import {mkdir,writeFile}from 'node:fs/promises';import {createRequire}from 'node:module';
import {IDS,createGame,dateSeed,start,turnPipe,mazeMove,wordLetter,wordSubmit,rotateMask} from '../src/site/assets/js/premium-next-engine.js';
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYWRIGHT||'playwright-core');
const base='http://127.0.0.1:4173',out='qa-next';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const ids=Object.keys(IDS).map(x=>x.slice(-3)),passed=[],failures=[];
const createContext=async width=>{const mobile=width<500,c=await browser.newContext({viewport:{width,height:mobile?844:900},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ko-KR',permissions:['clipboard-read','clipboard-write']});await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());return c;};
const route=id=>base+'/arcade/game-'+id+'/?lang=ko';
async function ready(page,id){await page.goto(route(id),{waitUntil:'networkidle'});const f=page.frameLocator('iframe.arcade-play');await f.locator('#start').waitFor({state:'visible'});return f;}
async function layout(page,f){const outer=await page.evaluate(()=>({w:innerWidth,s:document.documentElement.scrollWidth}));assert.ok(outer.s<=outer.w+1,JSON.stringify(outer));const inner=await f.locator('#game').evaluate(el=>{const d=el.ownerDocument,w=d.defaultView.innerWidth;return {w,s:d.documentElement.scrollWidth,overflow:[...d.querySelectorAll('main *')].filter(n=>n.getBoundingClientRect().right>w+1).slice(0,15).map(n=>({id:n.id,tag:n.tagName,class:String(n.className),right:n.getBoundingClientRect().right}))}});assert.ok(inner.s<=inner.w+1,JSON.stringify(inner));}
const status=f=>f.locator('#game').getAttribute('data-status');
const pause=async(page,f)=>{await f.locator('#pause').click();assert.equal(await f.locator('#game').getAttribute('data-motion'),'idle');await f.locator('#pause').click()};
const clickFor=(mobile)=>(node)=>mobile?node.tap():node.click();
const firstDir=async(f)=>{const s=await f.locator('#maze').locator('svg').evaluate(el=>el.outerHTML);return s;};
async function playOne(page,f,id,click){
 if(id==='012'){const b=f.locator('.pipe-tile').first(),old=await b.getAttribute('data-mask');await click(b);assert.notEqual(await b.getAttribute('data-mask'),old);}
 else if(id==='031'){const target=await f.locator('[data-target]').first().getAttribute('data-target');await click(f.locator('[data-object="'+target+'"]'));assert.ok((await f.locator('[data-target="'+target+'"]').getAttribute('class')).includes('found'))}
 else if(id==='041'){await click(f.locator('.letter-tile').first());assert.ok((await f.locator('.answer-tile').first().textContent())!=='·')}
 else if(id==='071'){await click(f.locator('.bridge').first());assert.equal(await f.locator('.bridge').first().getAttribute('aria-pressed'),'true')}
 else if(id==='081'){for(const dir of [2,3]){await click(f.locator('[data-direction="'+dir+'"]'));if(await f.locator('#maze').getAttribute('data-player')!=='0')break;}assert.notEqual(await f.locator('#maze').getAttribute('data-player'),'0')}
 else {const a=await f.locator('#rhythm').innerHTML();await page.waitForTimeout(250);assert.notEqual(await f.locator('#rhythm').innerHTML(),a);assert.equal(await f.locator('#game').getAttribute('data-motion'),'active');await click(f.locator('[data-lane="0"]'))}
}
async function copyAndReceiver(page,context,id,open,score=null){
 await open.click();const dialog=page.locator('dialog[data-dtl-share-menu]');await dialog.waitFor({state:'visible'});const payload=await dialog.locator('textarea').inputValue(),link=payload.match(/http:\/\/[^\s]+$/)[0],u=new URL(link);assert.equal(u.pathname,'/arcade/game-'+id+'/');if(score!==null){assert.equal(u.searchParams.get('edition'),'premium');assert.equal(u.searchParams.get('challenge'),String(score));}
 await dialog.locator('[data-dtl-share-copy]').click();await page.waitForFunction(x=>navigator.clipboard.readText().then(v=>v===x),payload);await dialog.locator('header button').click();
 const receiver=await context.newPage();await receiver.goto(link,{waitUntil:'networkidle'});assert.equal(await receiver.locator('iframe').getAttribute('data-game-id'),'game-'+id);assert.equal(await receiver.locator('iframe').getAttribute('data-edition'),'premium');if(score!==null)assert.ok((await receiver.locator('[data-dtl-challenge-text]').textContent()).includes(score.toLocaleString('ko')));await receiver.close();
}
// Actual hub and homepage count, and historical challenge URL preservation.
for(const width of [390,1366]){
 const c=await createContext(width),p=await c.newPage();try{
  await p.goto(base+'/arcade/?lang=ko',{waitUntil:'networkidle'});assert.equal(await p.locator('.quality-card').count(),100);assert.equal(await p.locator('.quality-card[data-quality-id="game-027"]').count(),1);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:out+'/hub-'+width+'.jpg',quality:72,type:'jpeg',fullPage:true});
  await p.goto(base+'/?lang=ko',{waitUntil:'networkidle'});assert.equal(await p.locator('#arcade-home-title strong').textContent(),'100');await p.screenshot({path:out+'/home-'+width+'.jpg',quality:72,type:'jpeg',fullPage:true});passed.push(width+' hub 100 + homepage');
 }catch(e){failures.push('hub '+width+': '+e.stack)}finally{await c.close()}
}
{
 const c=await createContext(1100),p=await c.newPage();for(const id of ['006','014','021','061','062','063','003','015','034','052','055','070','075','093',...ids])try{
  await p.goto(base+'/arcade/game-'+id+'/?challenge=17&lang=ko',{waitUntil:'networkidle'});const f=p.locator('iframe.arcade-play');assert.equal(await f.getAttribute('data-edition'),'legacy');assert.ok((await f.getAttribute('src')).includes('/arcade/play/game-'+id+'.html'));assert.ok((await p.locator('[data-dtl-challenge-text]').textContent()).includes('17'));passed.push(id+' historical score link opens original edition');
 }catch(e){failures.push(id+' legacy: '+e.stack)}await c.close();
}
for(const width of [320,390,430,1366]){
 const context=await createContext(width),click=clickFor(width<500);
 for(const id of ids){const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 try{let f=await ready(page,id);await layout(page,f);assert.equal(await page.locator('iframe').getAttribute('data-edition'),'premium');if(await f.locator('#sound').getAttribute('aria-pressed')==='true')await click(f.locator('#sound'));assert.equal(await f.locator('#sound').getAttribute('aria-pressed'),'false');
 await click(f.locator('#start'));assert.equal(await status(f),'playing');await playOne(page,f,id,click);await layout(page,f);await page.screenshot({path:out+'/'+width+'-'+id+'.jpg',type:'jpeg',quality:68,fullPage:true});await click(f.locator('#pause'));assert.equal(await f.locator('#game').getAttribute('data-motion'),'idle');await click(f.locator('#pause'));await click(f.locator('#restart'));assert.equal(await status(f),'ready');assert.equal(await f.locator('#score').textContent(),'0');await click(f.locator('#daily'));assert.equal(await f.locator('#daily').getAttribute('aria-pressed'),'true');
 if(width===1366){await copyAndReceiver(page,context,id,page.locator('#arcade-share'));passed.push(id+' actual link clipboard/receiver');}
 assert.deepEqual(errors,[]);passed.push(width+'/'+id+' layout, controls, restart, daily');
 }catch(e){failures.push(width+'/'+id+': '+e.stack);await page.screenshot({path:out+'/'+width+'-'+id+'-fail.jpg',type:'jpeg',quality:68,fullPage:true}).catch(()=>{})}finally{await page.close()}}
 await context.close();
}
// All terminal games use normal daily UI and actual clicks/keys. A separate
// deterministic model computes intended moves; it never changes browser state.
function pathMaze(s,target){const previous=new Map([[s.player,null]]),q=[s.player];while(q.length){const i=q.shift();if(i===target)break;for(let d=0;d<4;d++){if(s.walls[i]&[8,1,2,4][d])continue;const j=i+[-1,-s.n,1,s.n][d];if(!previous.has(j)){previous.set(j,[i,d]);q.push(j)}}}assert(previous.has(target));const path=[];let i=target;while(previous.get(i)){const [j,d]=previous.get(i);path.unshift(d);i=j}return path}
async function playTerminal(page,f,id,win,seed){
 const s=createGame(IDS['game-'+id],1,seed,'ko');start(s);
 if(id==='012'){
  let masks=await f.locator('.pipe-tile').evaluateAll(ns=>ns.map(n=>+n.dataset.mask));assert.deepEqual(masks,s.pipes);
  if(win){for(let i=0;i<25&&await status(f)==='playing';i++){if(!s.solution[i])continue;const b=f.locator('.pipe-tile').nth(i);for(let t=0;t<4&&+(await b.getAttribute('data-mask'))!==s.solution[i]&&await status(f)==='playing';t++)await b.click();}}
  else{let index=-1;for(let i=0;i<25;i++){if(s.solution[i])continue;const t=createGame('pipes',1,seed,'ko');start(t);while(t.status==='playing')turnPipe(t,i);if(t.status==='lost'){index=i;break}}assert(index>=0);while(await status(f)==='playing')await f.locator('.pipe-tile').nth(index).click();}
 }else if(id==='031'){
  if(win){for(const target of s.targets)await f.locator('[data-object="'+target+'"]').click()}else{const wrong=s.objects.find(o=>!s.targets.includes(o.id));for(let i=0;i<3;i++)await f.locator('[data-object="'+wrong.id+'"]').click()}
 }else if(id==='041'){
  if(win){while(s.status==='playing'){assert.equal(await f.locator('#clue').textContent(),s.clue);for(const c of s.answer){const l=s.letters.find(a=>a.c===c&&!s.chosen.includes(a.i));await f.locator('[data-letter="'+l.i+'"]').click();wordLetter(s,l.i);}await f.locator('#controls button').last().click();wordSubmit(s);}}
  else{for(let i=0;i<3;i++){const wrong=s.letters.find(l=>!s.answer.includes(l.c));await f.locator('[data-letter="'+wrong.i+'"]').click();wordLetter(s,wrong.i);while(s.chosen.length<s.answer.length){const l=s.letters.find(x=>!s.chosen.includes(x.i));await f.locator('[data-letter="'+l.i+'"]').click();wordLetter(s,l.i)}await f.locator('#controls button').last().click();wordSubmit(s);}}
 }else if(id==='071'){
  if(win){const p=Array.from({length:s.nodes.length},(_,i)=>i),find=x=>p[x]===x?x:p[x]=find(p[x]);for(const e of [...s.edges].sort((a,b)=>a.cost-b.cost)){const x=find(e.a),y=find(e.b);if(x!==y){p[x]=y;await f.locator('[data-edge="'+e.id+'"]').click()}}await f.locator('#controls button').click()}else for(let i=0;i<3;i++)await f.locator('#controls button').click();
 }else if(id==='081'){
  const press=async d=>{await page.keyboard.press(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'][d]);mazeMove(s,d);assert.equal(+(await f.locator('#maze').getAttribute('data-player')),s.player)};
  await f.locator('#scene').focus();if(win){for(const goal of [s.key,s.goal])for(const d of pathMaze(s,goal))await press(d)}else{const d=[0,1,2,3].find(d=>!(s.walls[0]&[8,1,2,4][d]));for(let i=0;i<s.limit;i++)await press(i%2?(d+2)%4:d);}
 }else{
  if(win){const end=Date.now()+20000;while(await status(f)==='playing'&&Date.now()<end){const lane=await f.locator('#rhythm svg').evaluate(el=>{const rect=[...el.querySelectorAll('rect')].find(r=>+r.getAttribute('width')===72&&+r.getAttribute('height')===20&&+r.getAttribute('y')>=238&&+r.getAttribute('y')<=250);if(!rect)return null;return Math.round((+rect.getAttribute('x')-88)/115);});if(lane!==null&&lane>=0&&lane<3)await page.keyboard.press(['ArrowLeft','ArrowUp','ArrowRight'][lane]);await page.waitForTimeout(13)}}else await page.waitForTimeout(14500);
 }
}
for(const id of ids){
 const context=await createContext(1100),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 try{const f=await ready(page,id);const date=await page.evaluate(()=>{const d=new Date;return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});const seed=dateSeed(date);
 await f.locator('#daily').click();assert.equal(await f.locator('#daily').getAttribute('aria-pressed'),'true');if(await f.locator('#sound').getAttribute('aria-pressed')==='true')await f.locator('#sound').click();
 for(const win of [true,false]){await f.locator('#restart').click();assert.equal(await status(f),'ready');await f.locator('#start').click();await playTerminal(page,f,id,win,seed);await page.waitForFunction(status=>document.querySelector('iframe').contentDocument.querySelector('#game').dataset.status===status,win?'won':'lost',{timeout:10000});const score=Number(await f.locator('#score').textContent());assert.equal(await f.locator('#message').getAttribute('data-result'),win?'won':'lost');
 await page.screenshot({path:out+'/terminal-'+id+'-'+(win?'won':'lost')+'.jpg',type:'jpeg',quality:72,fullPage:true});
 if(win){assert(score>0);await copyAndReceiver(page,context,id,f.locator('#share'),score);assert.ok(Number(await f.locator('#best').textContent())>=score);const previousWorld=await f.locator('#scene').getAttribute('data-world-index');await f.locator('#next').click();assert.equal(await f.locator('#stage').textContent(),'2/3');if(process.env.QA_ROTATION_STAGE==='1'){assert.notEqual(previousWorld,null);assert.notEqual(await f.locator('#scene').getAttribute('data-world-index'),previousWorld);}}
 await f.locator('#restart').click();assert.equal(await status(f),'ready');assert.equal(await f.locator('#score').textContent(),'0');assert.deepEqual(errors,[]);passed.push(id+' actual '+(win?'win + share score receiver + next stage':'loss')+' + restart');}
 }catch(e){failures.push(id+' terminal: '+e.stack);await page.screenshot({path:out+'/terminal-'+id+'-fail.jpg',type:'jpeg',quality:72,fullPage:true}).catch(()=>{})}finally{await context.close()}
}
await browser.close();await writeFile(out+'/results.json',JSON.stringify({passed,failures},null,2));console.log(JSON.stringify({passed,failures},null,2));if(failures.length)process.exitCode=1;
