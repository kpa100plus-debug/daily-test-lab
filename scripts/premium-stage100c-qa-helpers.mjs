import assert from 'node:assert/strict';
import * as E from '../src/site/assets/js/premium-ninth-engine.js';
export const groupCIds=['043','045','046','049','050','054','057','059','066','068'];
const status=f=>f.locator('#game').getAttribute('data-status');
const text=(f,s)=>f.locator(s).textContent();
const attrs=(f,s,k)=>f.locator(s).getAttribute(k);
const score=f=>text(f,'#score').then(Number);
function trace(board,n,word){function rec(i,k,path){if(board[i]!==word[k]||path.includes(i))return null;const a=path.concat(i);if(k===word.length-1)return a;for(let j of E.neighbors(n,i)){const q=rec(j,k+1,a);if(q)return q}return null}for(let i=0;i<board.length;i++){const a=rec(i,0,[]);if(a)return a}throw Error('Visible board has no path')}
function findCoins(count,coins,target,i=0,a=[]){if(i===coins.length)return target===0?a:null;for(let j=0;j<=count[i]&&j*coins[i]<=target;j++){const r=findCoins(count,coins,target-j*coins[i],i+1,a.concat(j));if(r)return r}return null}
function ringParams(peg){let best;for(let a=20;a<=70;a++)for(let p=20;p<=95;p++){let v=75+4*p,r=a*Math.PI/180,vy=v*Math.sin(r),D=vy*vy-2*370*26;if(D<0)continue;let x=34+v*Math.cos(r)*(vy+Math.sqrt(D))/370,err=Math.abs(x-peg);if(!best||err<best.err)best={a,p,err}}return best}
async function inputRange(f,id,value){const n=f.locator(id);const box=await n.boundingBox(),lo=Number(await n.getAttribute('min')),hi=Number(await n.getAttribute('max'));await n.click({position:{x:Math.max(2,Math.min(box.width-2,8+(box.width-16)*(value-lo)/(hi-lo))),y:box.height/2}});await n.focus();for(let k=0;k<90;k++){const from=Number(await n.inputValue());if(from===value)break;await n.press(from<value?'ArrowRight':'ArrowLeft')}assert.equal(Number(await n.inputValue()),value)}
async function waitFlight(p,f){for(let k=0;k<150&&await attrs(f,'#toss-map','data-flight')==='yes';k++)await p.waitForTimeout(40)}
async function waitPulley(p,f,oldDone){for(let k=0;k<125;k++){if(await f.locator('#pulley-check').isEnabled()||await status(f)!=='playing')return;await p.waitForTimeout(40)}throw Error('Pulley never settles')}
async function puzzle(p,f,id,click,win){
 if(id==='043'){
  const board=await f.locator('#maze-board button').allTextContents(),n=Math.sqrt(board.length),word=await attrs(f,'#maze-prompt','data-prompt');
  if(win){for(let i of trace(board,n,word))await click(f.locator('#maze-'+i))}
  else{const wrong=board.findIndex(v=>v!==word[0]);await click(f.locator('#maze-'+wrong))}
 }
 if(id==='045'||id==='046'||id==='049'){
  const group={'045':'antonym','046':'synonym','049':'compound'}[id],lang='ko',prompt=(await attrs(f,'#'+group+'-prompt','data-prompt')).replace(/ \+ \?$/,'');
  const list=await f.locator('#'+group+'-options button').evaluateAll(a=>a.map(x=>x.dataset.value));
  let answers=id==='045'?E.OPP[lang].find(pair=>pair.includes(prompt)).filter(x=>x!==prompt):id==='046'?E.SYN[lang].find(g=>g[0]===prompt).slice(1):[E.COM[lang].find(q=>q[0]===prompt)[1]];
  if(!win)answers=[list.find(x=>!answers.includes(x))];
  for(let value of answers){const n=f.locator('#'+group+'-options button').filter({hasText:new RegExp('^'+value+'$')});await click(n)}
 }
 if(id==='050'){
   const word=await attrs(f,'#syllable-prompt','data-prompt');if(win){for(let i=1;i<word.length;i++)await click(f.locator('#cut-'+i))}await click(f.locator('#syllable-check'))
 }
 if(id==='054'){
  const clues=await f.locator('#truth-clues p').allTextContents(),names=['가람','나래','다온','라온','보라'];
  const rules=clues.map(x=>{const a=x.match(/(가람|나래|다온|라온|보라)(?:은|는) (가람|나래|다온|라온|보라)보다/);return [names.indexOf(a[1]),names.indexOf(a[2])]});
  const list=await f.locator('#truth-options button').evaluateAll(a=>a.map(e=>e.dataset.order.split(',').map(Number)));
  const ok=list.findIndex(o=>rules.every(([a,b])=>o.indexOf(a)<o.indexOf(b)));
  assert(ok>=0);await click(f.locator('#truth-'+(win?ok:(ok+1)%list.length)))
 }
 if(id==='057'){const v=(await attrs(f,'#coordinate-prompt','data-prompt')).match(/-?\d+/g).map(Number);if(!win)v[0]=v[0]===0?1:0;await click(f.locator('#coord-'+v[0]+'-'+v[1]))}
 if(id==='059'){const v=(await attrs(f,'#coin-prompt','data-prompt')).match(/\d+/g).map(Number);
  if(win){const boxes=await f.locator('#coin-grid .coin-stock').allTextContents(),available=boxes.map(x=>+x.split('/')[1]);const combo=findCoins(available,[1,2,5,10],v[0]);assert(combo);for(let i=0;i<4;i++)for(let j=0;j<combo[i];j++)await click(f.locator('#coin-add-'+i))}
  await click(f.locator('#coin-check'))
 }
 if(id==='066'){const peg=+(await attrs(f,'#toss-map','data-peg')),q=win?ringParams(peg):{a:20,p:20};
  await inputRange(f,'#toss-angle',q.a);await inputRange(f,'#toss-power',q.p);await click(f.locator('#toss-launch'));await waitFlight(p,f)
 }
 if(id==='068'){const ratio=+(await attrs(f,'#pulley-map','data-ratio')),load=+(await attrs(f,'#pulley-map','data-load')),weight=+(await attrs(f,'#pulley-map','data-weight'));let v=win?load/ratio:0;
  for(let k=0;k<Math.abs(v-weight);k++)await click(f.locator(v>weight?'#pulley-plus':'#pulley-minus'));
  await click(f.locator('#pulley-check'));await waitPulley(p,f)
 }
}
export async function playGroupCOne(p,f,id,click,mobile){const before=await score(f);await puzzle(p,f,id,click,true);assert(await score(f)>before,id+' genuine input must increase score')}
export async function terminalPlayGroupC(p,f,id,win,seed){const click=n=>n.click();for(let k=0;k<20&&await status(f)==='playing';k++)await puzzle(p,f,id,click,win);assert.equal(await status(f),win?'won':'lost',id+' terminal outcome')}
