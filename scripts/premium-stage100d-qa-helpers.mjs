import assert from 'node:assert/strict';
import * as E from '../src/site/assets/js/premium-tenth-engine.js';
export const groupDIds=['069','073','074','077','078','079','082','083','085','086'];
const status=f=>f.locator('#game').getAttribute('data-status'),attr=(f,s,k)=>f.locator(s).getAttribute(k),value=(f,s)=>f.locator(s).textContent().then(Number);
const num=async(f,s,k)=>Number(await attr(f,s,k));
async function settled(p,f,selector,key){for(let i=0;i<100;i++){if(await status(f)!=='playing'||await attr(f,selector,key)==='false')return;await p.waitForTimeout(35)}throw Error('Motion did not settle '+selector)}
function valves(queue,caps,i=0){if(i===queue.length)return caps.every(x=>x===0)?[]:null;for(let k=0;k<caps.length;k++)if(caps[k]>=queue[i]){const c=caps.slice();c[k]-=queue[i];let r=valves(queue,c,i+1);if(r)return [k,...r]}return null}
function shelter(queue,rooms,i=0){if(i===queue.length)return [];for(let k=0;k<rooms.length;k++)if(rooms[k].kind===queue[i][0]&&rooms[k].remaining>=queue[i][1]){let rr=rooms.map(r=>({...r}));rr[k].remaining-=queue[i][1];let route=shelter(queue,rr,i+1);if(route)return [k,...route]}return null}
function garden(board,w,h,remaining){const target=board.slice();function rec(i){if(i===target.length)return remaining.every(x=>x===0);if(target[i]>=0)return rec(i+1);for(let v=0;v<3;v++){if(!remaining[v]||E.gardenNeighbors(w,h,i).some(j=>target[j]===v))continue;target[i]=v;remaining[v]--;if(rec(i+1))return true;target[i]=-1;remaining[v]++}return false}assert(rec(0),'visible garden puzzle must be solvable');return target}
function jug(volumes,caps,target){let q=[{v:volumes,actions:[]}],seen=new Set([volumes.join(',')]);while(q.length){const{x,v,actions}=q.shift();if(v.includes(target))return actions;for(const kind of ['fill','empty','pour'])for(let i=0;i<2;i++){let x=v.slice(),j=1-i;if(kind==='fill')x[i]=caps[i];else if(kind==='empty')x[i]=0;else{let n=Math.min(x[i],caps[j]-x[j]);x[i]-=n;x[j]+=n}if(!seen.has(x.join(','))){seen.add(x.join(','));q.push({v:x,actions:[...actions,[kind,i]]})}}}throw Error('Visible jug puzzle unsolvable')}
async function step(p,f,id,click,win,cache){
 if(id==='069'){
  let q=JSON.parse(await attr(f,'#valve-source','data-queue')),caps=await f.locator('[id^=valve-]:is(button)').evaluateAll(a=>a.map(x=>+x.dataset.remaining));let i=0;if(win){const plan=valves(q,caps);assert(plan);i=plan[0]}else{i=caps.findIndex(n=>n<q[0]);if(i<0)i=0}await click(f.locator('#valve-'+i));const old=await f.locator('#vdrop').getAttribute('transform');await click(f.locator('#release-water'));await p.waitForTimeout(100);assert.notEqual(await f.locator('#vdrop').getAttribute('transform'),old);await settled(p,f,'#valve-source','data-flow');
 }else if(id==='073'){
  const board=await f.locator('#garden-board button').evaluateAll(a=>a.map(x=>+x.dataset.value)),w=board.length===9?3:4,h=board.length/w,remaining=JSON.parse(await attr(f,'#garden-count','data-remaining'));let i=board.findIndex(x=>x<0),plant;if(win){let target=garden(board,w,h,remaining);plant=target[i]}else{ i=board.findIndex((v,i)=>v<0&&E.gardenNeighbors(w,h,i).some(j=>board[j]>=0));plant=E.gardenNeighbors(w,h,i).map(j=>board[j]).find(v=>v>=0)}await click(f.locator('#plot-'+i));await click(f.locator('#plant-'+plant));if(win)assert.equal(await attr(f,'#plot-'+i,'data-value'),String(plant));
 }else if(id==='074'){
  const q=JSON.parse(await attr(f,'#shelter-queue','data-queue')),rooms=await f.locator('#shelter-rooms button').evaluateAll(a=>a.map(x=>({kind:+x.dataset.kind,remaining:+x.dataset.remaining})));let i=0;if(win){const plan=shelter(q,rooms);assert(plan);i=plan[0]}else i=rooms.findIndex(r=>r.kind!==q[0][0]);await click(f.locator('#room-'+i));
 }else if(id==='077'){
  const capacity=await num(f,'#power-gauge','data-capacity'),loads=await f.locator('#power-board button').evaluateAll(a=>a.map(x=>({watts:+x.dataset.watts,on:x.getAttribute('aria-pressed')==='true'})));let target=0;if(win){for(let mask=1;mask<1<<loads.length;mask+=2)if(loads.reduce((tot,v,i)=>tot+((mask>>i)&1?v.watts:0),0)===capacity){target=mask;break}assert(target)}for(let i=0;i<loads.length;i++)if(!!(target&(1<<i))!==loads[i].on)await click(f.locator('#load-'+i));await click(f.locator('#power-submit'));
 }else if(id==='078'){
  const jobs=await f.locator('#delivery-jobs button').evaluateAll(a=>a.map((x,i)=>({i,due:+x.dataset.deadline,done:x.dataset.done==='true'})).filter(x=>!x.done).sort((a,b)=>a.due-b.due));const j=win?jobs[0]:jobs.at(-1),before=await f.locator('#delivery-van').getAttribute('transform');await click(f.locator('#job-'+j.i));await p.waitForTimeout(100);assert.notEqual(await f.locator('#delivery-van').getAttribute('transform'),before);await settled(p,f,'#delivery-clock','data-trip');
 }else if(id==='079'){
  const caps=await Promise.all([0,1].map(i=>num(f,'#jug-'+i,'data-cap'))),v=await Promise.all([0,1].map(i=>num(f,'#jug-'+i,'data-volume'))),target=await num(f,'#reservoir-target','data-target');let a=win?jug(v,caps,target)[0]:[v[0]?'empty':'fill',0];await click(f.locator('#jug-'+a[0]+'-'+a[1]));
 }else if(id==='082'){
  const pos=await num(f,'#key-inventory','data-pos'),cells=await f.locator('#key-maze button').evaluateAll(a=>a.map((x,i)=>({i,neighbor:x.dataset.neighbor==='true',kind:x.dataset.kind})));cache.visited??=new Set();cache.visited.add(pos);let i=win?cells.find(x=>x.neighbor&&!cache.visited.has(x.i))?.i:cells.find(x=>!x.neighbor&&x.i!==pos)?.i;assert(i!==undefined);await click(f.locator('#key-cell-'+i));
 }else if(id==='083'){
  // Move using real arrow buttons until aim is near the visible target. No engine state is injected.
  for(let k=0;k<30;k++){let target=await num(f,'#platform-map','data-target'),aim=await num(f,'#platform-map','data-aim');if(!win)target=target<240?430:50;if(Math.abs(target-aim)<=12)break;await click(f.locator(target>aim?'#aim-right':'#aim-left'))}
  const before=await f.locator('#plat-player').getAttribute('transform');await click(f.locator('#jump'));await p.waitForTimeout(120);assert.notEqual(await f.locator('#plat-player').getAttribute('transform'),before);await settled(p,f,'#platform-map','data-flight');
 }else if(id==='085'){
  let target=await num(f,'#lever-target','data-target'),mask=await num(f,'#lever-target','data-mask'),count=await f.locator('#lever-board button').count();if(!win)target^=1;for(let i=0;i<count;i++)if((mask^target)&(1<<i))await click(f.locator('#lever-'+i));await click(f.locator('#signal-send'));await settled(p,f,'#lever-target','data-signal');
 }else if(id==='086'){
  const options=await f.locator('#trail-options button').evaluateAll(a=>a.map((x,i)=>({i,artifact:+x.dataset.artifact})));const target=options.find(x=>x.artifact===(win?1:2));assert(target);await click(f.locator('#trail-'+target.i));await settled(p,f,'#trail-pouch','data-walk');
 }
}
export async function playGroupDOne(p,f,id,click,mobile){const before=await value(f,'#score'),cache={};for(let k=0;k<12&&await status(f)==='playing'&&await value(f,'#score')===before;k++)await step(p,f,id,click,true,cache);assert(await value(f,'#score')>before,id+' actual input must change score')}
export async function terminalPlayGroupD(p,f,id,win,seed){const click=n=>n.click(),cache={};for(let k=0;k<70&&await status(f)==='playing';k++)await step(p,f,id,click,win,cache);assert.equal(await status(f),win?'won':'lost',id+' actual terminal outcome')}
