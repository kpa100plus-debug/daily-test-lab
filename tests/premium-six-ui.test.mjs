// Executes the actual UI ES module, button handlers, frame callbacks and
// keyboard/pointer listeners in a deterministic DOM adapter. This is not a
// Chromium/WebKit layout, physical-device, clipboard or OS share test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,seedDate,canPlace,place} from '../src/site/assets/js/premium-six-engine.js';
const ids='game title description rule foot sound score-label level-label best-label progress-label score level best extra-label extra progress progress-text canvas play controls board start pause restart next share daily message'.split(' ');
function fixture(id,lang='ko'){
 const listeners={},queue=[],posts=[],storage=new Map(),windowListeners={},shared=[];let time=0,doc;
 class Node{
  constructor(tag='DIV',id=''){this.tagName=tag.toUpperCase();this.id=id;this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.style={setProperty(){}};this.textContent='';this.innerHTML='';this._classes=new Set();this.classList={add:(...x)=>x.forEach(v=>this._classes.add(v)),remove:(...x)=>x.forEach(v=>this._classes.delete(v)),toggle:(v,on)=>on?this._classes.add(v):this._classes.delete(v),contains:v=>this._classes.has(v)}}
  set className(v){this._classes=new Set(v.split(/\s+/).filter(Boolean));}get className(){return [...this._classes].join(' ')}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=[...nodes]}
  setAttribute(k,v){this.attrs[k]=String(v)}
  getAttribute(k){return this.attrs[k]||null}
  focus(){doc.activeElement=this;this.onfocus?.()}
  click(){if(!this.disabled){this.focus();return this.onclick?.()}}
  closest(){return null}
  querySelectorAll(selector){let out=[];for(const child of this.children){if(selector==='button'?child.tagName==='BUTTON':selector.startsWith('.')?child.classList.contains(selector.slice(1)):child.id===selector.replace('#',''))out.push(child);out.push(...child.querySelectorAll(selector));}return out;}
  querySelector(s){return this.querySelectorAll(s)[0]||null}
  setPointerCapture(){}
  getBoundingClientRect(){return {left:0,top:0,width:480,height:320}}
  getContext(){let ops=0;const grad={addColorStop(){}};return new Proxy({get ops(){return ops},createLinearGradient(){return grad},createRadialGradient(){return grad}},{get(t,k){if(k in t)return t[k];return()=>{ops++}},set(t,k,v){t[k]=v;return true}})}
 }
 const nodes=Object.fromEntries(ids.map(x=>[x,new Node(['start','pause','restart','next','share','daily','sound'].includes(x)?'BUTTON':x==='canvas'?'CANVAS':'DIV',x)]));
 const body=new Node('body');body.dataset.gameId=id;body.append(...Object.values(nodes));
 const el=k=>nodes[k]||body.querySelector('#'+k);
 doc={body,documentElement:{lang:'ko',dir:'ltr'},activeElement:body,hidden:false,createElement:t=>new Node(t),getElementById:el,addEventListener:(k,fn)=>(listeners[k]??=[]).push(fn),querySelector:s=>body.querySelector(s),querySelectorAll:s=>body.querySelectorAll(s)};
 const location={search:'?lang='+lang,origin:'https://dtl.test',pathname:'/arcade/premium/'+id+'.html',protocol:'https:'};
 const win={addEventListener:(k,fn)=>(windowListeners[k]??=[]).push(fn),dtlArcadeShare:async(data,gameId,feedback,score)=>{shared.push({data,gameId,score});feedback('sharing menu','success');return{ok:true,method:'copied'}}};
 const globals={document:doc,location,navigator:{language:lang},window:win,parent:{postMessage:(d,o)=>posts.push({d,o})},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:fn=>(queue.push(fn),queue.length),cancelAnimationFrame(){},matchMedia:()=>({matches:false}),Element:Node};
 for(const [k,v]of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
 return{doc,el,storage,posts,shared,win,advance(frames){for(let i=0;i<frames;i++){const callbacks=queue.splice(0);time+=1000/60;for(const fn of callbacks)fn(time)}},dispatch(k,e){for(const fn of listeners[k]||[])fn({...e,preventDefault(){},target:e?.target||doc.activeElement})}};
}
let nonce=0;
async function open(id,lang='ko'){const h=fixture(id,lang);await import('../src/site/assets/js/premium-six-ui.js?qa='+nonce++);h.win.dtlArcadeShare=async(data,gameId,feedback,score)=>{h.shared.push({data,gameId,score});feedback('sharing menu','success');return{ok:true,method:'copied'}};return h}
const status=h=>h.el('game').dataset.status;
test('actual UI all six start, keyboard focus, sound toggle, pause, daily and restart',async()=>{
 for(const id of ['game-006','game-014','game-021','game-061','game-062','game-063']){
  const h=await open(id,'en');assert.equal(status(h),'ready');assert.equal(h.el('sound').attrs['aria-pressed'],'true');h.el('sound').click();assert.equal(h.el('sound').attrs['aria-pressed'],'false');assert.equal(h.storage.get('dtl-premium-sound-v1'),'2');
  h.el('start').click();assert.equal(status(h),'playing');assert(h.el('start').hidden);assert(!h.el('pause').hidden);assert.notEqual(h.doc.activeElement,h.el('start'));
  h.el('pause').click();assert.match(h.el('pause').textContent,/Resume/);h.el('pause').click();assert.match(h.el('pause').textContent,/Pause/);
  h.el('daily').click();assert.equal(status(h),'ready');assert.equal(h.el('daily').attrs['aria-pressed'],'true');h.el('start').click();h.advance(55);h.el('restart').click();assert.equal(status(h),'ready');assert.equal(h.el('score').textContent,0);assert.equal(h.el('level').textContent,'1/3');
  assert(!/[가-힣]/.test(h.el('title').textContent));
 }
});
test('actual memory DOM card actions clear a level, save new record, share and advance',async()=>{
 const h=await open('game-021','en');h.el('start').click();const cards=h.el('board').querySelectorAll('.memory-card');
 assert.equal(cards.length,12);let used=new Set();
 for(let i=0;i<cards.length;i++){if(used.has(i))continue;const j=cards.findIndex((x,k)=>k!==i&&x.innerHTML===cards[i].innerHTML);assert(j>=0);cards[i].click();cards[j].click();used.add(i);used.add(j)}
 assert.equal(status(h),'won');assert(h.posts.some(p=>p.d.edition==='premium'&&p.d.id==='game-021'));assert(+h.storage.get('dtl100:game-021:premium-best-v1')>0);assert(!h.storage.has('dtl100:game-021:best'));
 await h.el('share').click();assert.equal(h.shared[0].gameId,'game-021');assert(h.shared[0].score>0);
 h.el('next').click();assert.equal(status(h),'playing');assert.equal(h.el('level').textContent,'2/3');assert.equal(h.el('board').querySelectorAll('.memory-card').length,14);
});
test('actual runner keyboard and paddle touch handlers drive frame loop and genuine game over',async()=>{
 const runner=await open('game-006','ko');runner.el('start').click();runner.dispatch('keydown',{key:' ',target:runner.el('canvas')});runner.advance(45);assert(+runner.el('score').textContent>0);runner.advance(1000);assert.equal(status(runner),'lost');assert(+runner.storage.get('dtl100:game-006:premium-best-v1')>0);
 for(const id of ['game-062','game-063']){const h=await open(id,'ko');h.el('start').click();h.el('canvas').onpointerdown({clientX:100,pointerId:1,preventDefault(){}});h.el('canvas').onpointermove({clientX:180,buttons:1,pointerType:'touch'});h.advance(70);assert.equal(h.el('game').dataset.motion,'active');h.el('restart').click();assert.equal(status(h),'ready');}
});
test('actual block board controls and star launcher slider/launch listeners',async()=>{
 const h=await open('game-014','en');h.el('daily').click();h.el('start').click();assert.equal(h.el('board').querySelectorAll('.cell').length,64);const pieces=h.el('tray').children;assert.equal(pieces.length,3);h.dispatch('keydown',{key:'2'});assert.equal(h.el('tray').children[1].attrs['aria-pressed'],'true');h.el('board').querySelectorAll('.cell')[0].click();assert(+h.el('score').textContent>0);
 const a=await open('game-061','ja');assert.equal(a.doc.documentElement.lang,'ja');assert.equal(a.el('canvas').attrs['aria-label'],a.el('title').textContent);a.el('start').click();a.el('angle').value=30;a.el('angle').oninput();a.el('power').value=75;a.el('power').oninput();a.el('fire').click();a.advance(1);assert.equal(a.el('game').dataset.motion,'active');assert(a.el('fire').disabled);a.advance(220);assert.equal(a.el('game').dataset.motion,'idle');assert(!a.el('fire').disabled);
});
