import {createGame,start as modelStart,canPlace,place as modelPlace,seedDate} from '../src/site/assets/js/premium-six-engine.js';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.QA_PLAYWRIGHT||'playwright-core');
const base='http://127.0.0.1:4173',out='qa-browser';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const passes=[],failures=[];
const ids=['061','062','006','063','014','021'];
// Read-only visual observation. Capture coordinates already rendered by the
// actual Canvas2D context. Never expose/mutate engine state, scores or clocks.
function observeCanvas(){
 const p=CanvasRenderingContext2D.prototype,e=p.ellipse,r=p.roundRect,f=p.fillRect,m=p.moveTo,im=p.drawImage;
 const get=()=>window.__renderedGeometry??={bricks:[],logs:[]};
 p.fillRect=function(x,y,w,h,...a){if(x===0&&y===0&&w===480&&h===320)window.__renderedGeometry={bricks:[],logs:[]};return f.call(this,x,y,w,h,...a)};
 p.ellipse=function(x,y,rx,ry,...a){const c=this.fillStyle,o=get();if((c==='#b4ffe3'||c==='#f4efff'||c==='#ffffff')&&rx===8)o.ball={x,y};if(c==='#e8ab6f'&&rx===16)o.fox={x:x-16,y:y-13};return e.call(this,x,y,rx,ry,...a)};
 p.roundRect=function(x,y,w,h,...a){const c=this.fillStyle,o=get();if(c==='#694a4b'||c==='#5f3925')o.logs.push({x,y,w,h});if(['#f3a0c7','#c0a0ff','#75cce8','#a9ebbe','#ffcd7a','#f7a87a'].includes(c)&&w===50&&h===17)o.bricks.push({x,y,w,h});return r.call(this,x,y,w,h,...a)};
 p.moveTo=function(x,y,...a){if(this.fillStyle==='#ffd57f')get().target={x,y:y+16};return m.call(this,x,y,...a)};
 // Observe the real rendered sprite destination bounds, never the engine's
 // private state. Priors are geometric offsets of existing render paths.
 p.drawImage=function(image,...a){const src=String(image?.currentSrc||image?.src||'');if(a.length===4){const[x,y,w,h]=a;if(src.includes('game-062-sprite.webp'))get().ball={x:x+w/2,y:y+h/2};if(src.includes('game-006-sprite.webp'))get().fox={x:x+w/2-15,y:y+h/2-19};}return im.call(this,image,...a)};
}
const wait=(p,ms)=>p.waitForTimeout(ms);
async function run(id){
 const context=await browser.newContext({viewport:{width:1100,height:850},locale:'ko-KR',permissions:['clipboard-read','clipboard-write']});
 await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
 await context.addInitScript(observeCanvas);
 const page=await context.newPage();
 try{
  await page.goto(base+'/arcade/game-'+id+'/?lang=ko',{waitUntil:'networkidle'});
  const frame=page.frameLocator('iframe'),game=frame.locator('#game'),canvas=frame.locator('#canvas');
  const state=()=>game.getAttribute('data-status'), read=()=>game.evaluate(el=>el.ownerDocument.defaultView.__renderedGeometry);
  const click=loc=>loc.click({timeout:5000});
  const reset=async()=>{await click(frame.locator('#restart'));assert.equal(await state(),'ready');assert.equal(await frame.locator('#score').textContent(),'0')};
  const start=async()=>{if(await frame.locator('#sound').getAttribute('aria-pressed')==='true')await click(frame.locator('#sound'));await click(frame.locator('#start'));assert.equal(await state(),'playing')};
  async function moveCanvas(x){
   const b=await canvas.boundingBox();await page.mouse.move(b.x+Math.max(2,Math.min(478,x))*b.width/480,b.y+b.height*.60);
  }
  async function paddle(win){
   await canvas.scrollIntoViewIfNeeded();
   let last=null,vy=0;const end=Date.now()+210000;
   while(await state()==='playing'&&Date.now()<end){
    const g=await read(),b=g?.ball;if(!b){await wait(page,30);continue}
    if(last&&b.y!==last.y)vy=b.y-last.y;
    let x=b.x;
    if(!win)x=b.x<240?478:2;
    else if(id==='063'&&vy>0&&b.y>200&&g.bricks.length){
     const r=g.bricks.reduce((a,c)=>Math.abs(c.x+c.w/2-b.x)<Math.abs(a.x+a.w/2-b.x)?c:a);
     const relative=Math.max(-.85,Math.min(.85,(r.x+r.w/2-b.x)/(287-r.y)/1.5));x=b.x-relative*49;
    }
    await moveCanvas(x);last=b;await wait(page,19);
   }
  }
  async function runner(win){
   const end=Date.now()+22000;
   while(await state()==='playing'&&Date.now()<end){
    const g=await read(),fox=g?.fox,log=g?.logs?.find(o=>fox&&o.x+o.w>=fox.x);
    if(win&&fox&&log&&fox.y>=218&&log.x-fox.x<78&&log.x-fox.x>23)await page.keyboard.press('Space');
    await wait(page,25);
   }
  }
  async function memory(win){
   if(!win){await wait(page,73500);return}
   const cards=frame.locator('.memory-card'),keys=await cards.evaluateAll(nodes=>nodes.map(n=>n.innerHTML)),done=new Set();
   for(let i=0;i<keys.length;i++){if(done.has(i))continue;const j=keys.findIndex((k,n)=>n!==i&&!done.has(n)&&k===keys[i]);assert.ok(j>=0);await click(cards.nth(i));await click(cards.nth(j));done.add(i);done.add(j)}
  }
  async function blocks(win){
   if(!win){const date=await page.evaluate(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});const seed=seedDate(date);let solution=null;
    for(let trial=1;trial<=100&&!solution;trial++){const model=createGame('blocks',1,seed);modelStart(model);let rnd=trial*9973,seq=[];for(let n=0;n<500&&model.status==='playing';n++){let choices=[];for(let k=0;k<3;k++)for(let i=0;i<64;i++)if(canPlace(model,model.pieces[k],i%8,Math.floor(i/8)))choices.push([k,i]);if(!choices.length)break;rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;const[k,i]=choices[rnd%choices.length];seq.push([k,i]);modelPlace(model,i%8,Math.floor(i/8),k);}if(model.status==='lost')solution=seq;}
    assert(solution,'deterministic daily puzzle has a real losing move sequence');for(const[k,i]of solution){if(await state()!=='playing')break;await click(frame.locator('.piece').nth(k));await click(frame.locator('.cell').nth(i));}return;
   }
   for(let attempts=0;attempts<180&&await state()==='playing';attempts++){
    const board=await frame.locator('.cell').evaluateAll(ns=>ns.map(n=>Number(n.dataset.color)));
    const pieces=await frame.locator('.piece').evaluateAll(ns=>ns.map(n=>({used:n.disabled,cells:[...n.querySelectorAll('i')].flatMap((x,i)=>x.classList.contains('filled')?[[i%3,Math.floor(i/3)]]:[])})));
    let best=null;
    for(let i=0;i<3;i++)for(let y=0;y<8;y++)for(let x=0;x<8;x++){
     const p=pieces[i];if(p.used||!p.cells.every(([a,b])=>a+x<8&&b+y<8&&board[(y+b)*8+x+a]===-1))continue;
     const next=[...board];for(const[a,b]of p.cells)next[(y+b)*8+x+a]=1;
     const counts=[];for(let z=0;z<8;z++)counts.push(Array.from({length:8},(_,j)=>next[z*8+j]).filter(n=>n>=0).length,Array.from({length:8},(_,j)=>next[j*8+z]).filter(n=>n>=0).length);
     const quality=counts.filter(n=>n===8).length*10000+counts.reduce((a,b)=>a+b*b*b,0)+p.cells.length*.01;
     const rank=win?quality:-quality;if(!best||rank>best.rank)best={i,x,y,rank};
    }
    if(!best)break;await click(frame.locator('.piece').nth(best.i));await click(frame.locator('.cell').nth(best.y*8+best.x));
   }
  }
  async function setRange(id,value){
   const input=frame.locator('#'+id);await page.waitForFunction(id=>!document.querySelector('iframe').contentDocument.getElementById(id).disabled,id);await input.focus();for(let i=0;i<100;i++){const current=Number(await input.inputValue());if(current===value)break;await input.press(current<value?'ArrowRight':'ArrowLeft');}assert.equal(Number(await input.inputValue()),value);
  }
  async function aim(win){
   for(let i=0;i<7&&await state()==='playing';i++){
    const t=(await read())?.target;assert.ok(t,'observed target');
    let best={a:12,p:25,min:1e9};
    if(win)for(let a=12;a<=80;a++)for(let p=25;p<=100;p++){const r=a*Math.PI/180,v=p*4.4;let x=48,y=264,vx=Math.cos(r)*v,vy=-Math.sin(r)*v,m=999;for(let n=0;n<160;n++){vy+=245/60;x+=vx/60;y+=vy/60;m=Math.min(m,Math.hypot(x-t.x,y-t.y));if(y>340||x>500)break}if(m<best.min)best={a,p,min:m};}
    console.log('aim',win?'goal':'miss',i+1,JSON.stringify({target:t,angle:best.a,power:best.p}));await setRange('angle',best.a);await setRange('power',best.p);await click(frame.locator('#fire'));
    await wait(page,150); // give actual animation frame time to disable controls
    const end=Date.now()+6000;while(await state()==='playing'&&await frame.locator('#fire').isDisabled()&&Date.now()<end)await wait(page,50);
   }
  }
  const play=id==='062'||id==='063'?paddle:id==='006'?runner:id==='021'?memory:id==='014'?blocks:aim;
  if(id==='014')await click(frame.locator('#daily'));
  for(const win of [true,false]){
   await reset();await start();await play(win);
   await page.waitForFunction(({expected})=>document.querySelector('iframe').contentDocument.querySelector('#game').dataset.status===expected,{expected:win?'won':'lost'},{timeout:10000});
   const score=Number(await frame.locator('#score').textContent()),result=await frame.locator('#message').getAttribute('data-result');
   assert.equal(result,win?'won':'lost');assert.ok(score>=0);if(win)assert.ok(score>0);
   await page.screenshot({path:out+'/terminal-'+id+'-'+result+'.jpg',type:'jpeg',quality:65});
   if(win){await click(frame.locator('#share'));const dialog=page.locator('dialog[data-dtl-share-menu]');await dialog.waitFor({state:'visible'});
    const payload=await dialog.locator('textarea').inputValue(),u=new URL(payload.match(/http:\/\/[^\s]+$/)[0]);assert.equal(u.pathname,'/arcade/game-'+id+'/');assert.equal(u.searchParams.get('edition'),'premium');assert.equal(u.searchParams.get('challenge'),String(score));
    await dialog.locator('[data-dtl-share-copy]').click();await page.waitForFunction(text=>navigator.clipboard.readText().then(v=>v===text),payload);await dialog.locator('header button').click();
    assert.ok(Number(await frame.locator('#best').textContent())>=score);
    const previousWorld=await frame.locator('#play').getAttribute('data-world-index');await click(frame.locator('#next'));assert.equal(await frame.locator('#level').textContent(),'2/3');if(process.env.QA_ROTATION_STAGE==='1'){assert.notEqual(previousWorld,null);assert.notEqual(await frame.locator('#play').getAttribute('data-world-index'),previousWorld);}
   }
   await reset();passes.push(id+' browser '+result+' + restart'+(win?' + score clipboard + next stage':''));
  }
 }catch(e){failures.push(id+': '+e.stack);await page.screenshot({path:out+'/terminal-'+id+'-failure.jpg',type:'jpeg',quality:65}).catch(()=>{});}finally{await context.close();}
}
// Run sequentially to keep the single OS clipboard and canvas/input focus
// independent, except memory loss can wait while no other tab is foregrounded.
for(const id of ids)await run(id);
await browser.close();const r={passes,failures};await writeFile(out+'/terminal-results.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r,null,2));if(failures.length)process.exitCode=1;
