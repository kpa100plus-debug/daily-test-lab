import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const fixture=await readFile('src/site/arcade/play/game-061.html','utf8');
const code=fixture.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
const locales=['ko','en','ja','zh-CN','zh-TW','es','fr','de','pt','id','th','vi','hi','ar','ru'];
const Hangul=/[가-힣]/u;
// Executes the actual embedded script's DOM writes, controls, projectile physics,
// animation completion, state transitions and share payload in a local fake DOM.
// This does not simulate geometry, CSS rendering, or operating-system sharing.
function harness(lang,browser='en-US'){
 const nodes=new Map(), records=new Map(), posts=[], calls=[], listeners={};
 const el=(key)=>{
   if(key.startsWith("#"))key=key.slice(1);
   if(!nodes.has(key))nodes.set(key,{
    textContent:'',innerHTML:'',dataset:{},attrs:{},hidden:false,className:'',disabled:false,
    setAttribute(k,v){this.attrs[k]=v},contains(){return false},querySelectorAll(){return []},
    addEventListener(k,v){listeners[key+':'+k]=v}
   });
   return nodes.get(key);
 };
 const document={
   documentElement:{lang:'ko',dir:'ltr'},title:'',activeElement:{},
   querySelector:el,getElementById:el,addEventListener(){}
 };
 const location={search:lang?'?lang='+lang:'',origin:'https://dtl.invalid',protocol:'https:'};
 const context=vm.createContext({ document,location,navigator:{language:browser},
   URLSearchParams,matchMedia:()=>({matches:false}),
   performance:{now:()=>100},requestAnimationFrame:()=>1,cancelAnimationFrame(){},
   localStorage:{getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)},
   parent:{postMessage:(data,origin)=>posts.push({data,origin})},
   window:{dtlArcadeShare:async(data,id,feedback,score)=>{calls.push({data,id,score});return {ok:false,method:'cancelled'}}}
 });
 vm.runInContext(code,context);
 const run=s=>vm.runInContext(s,context);
 return {document,el,records,posts,calls,run,listeners};
}
function assertLocalized(h,locale){
 assert.equal(h.document.documentElement.lang,locale);
 assert.equal(h.document.documentElement.dir,locale==='ar'?'rtl':'ltr');
 const strings=[h.document.title,...['.eyebrow','h1','.subtitle','.stat:nth-child(1) small','.stat:nth-child(2) small','.stat:nth-child(3) small','.play .label','.foot','feedback','reset','next','share','controls','scene','hint'].map(k=>h.el(k).textContent+' '+h.el(k).innerHTML),h.el('.play').attrs['aria-label']];
 assert.ok(strings.every(s=>String(s).trim()),'all game text/aria fields populated');
 if(locale!=='ko')assert.doesNotMatch(strings.join(' '),Hangul);
 assert.doesNotMatch(strings.join(' '),/\{(?:x|n|message|points|title|score)\}/u);
}
test('game 061 has complete 15-locale static and dynamic translations with equivalent keys and placeholders',()=>{
 const h=harness('ko');
 const rows=h.run('localeRows'),keys=h.run('localeKeys');
 assert.deepEqual(Object.keys(rows),locales);
 assert.equal(keys.length,31);
 for(const locale of locales){
   assert.equal(rows[locale].length,keys.length,locale);
   assert.ok(rows[locale].every(x=>typeof x==='string'&&x.trim()),locale);
   for(let i=0;i<keys.length;i++){
    const tokens=x=>[...x.matchAll(/\{(\w+)\}/g)].map(a=>a[1]).sort().join(',');
    assert.equal(tokens(rows[locale][i]),tokens(rows.ko[i]),locale+' '+keys[i]);
   }
 }
});
for(const locale of locales)test('game 061 '+locale+': initial, launch, failures, retry, success, next and score sharing',async()=>{
 const h=harness(locale);
 assertLocalized(h,locale);
 const initial=h.el('feedback').textContent;
 const fire=()=>{
   h.listeners['controls:click']({target:{closest:()=>({dataset:{act:'launch'},disabled:false})}});
   assert.equal(h.el('game').dataset.motion,'active');
   assertLocalized(h,locale);
   h.run('stepMotion(s,100000)');
   assert.equal(h.el('game').dataset.motion,'idle');
   assertLocalized(h,locale);
 };
 // The default input is physically incorrect. Verify three genuine misses.
 for(let i=0;i<3;i++){fire();assert.notEqual(h.el('feedback').textContent,initial);assert.equal(h.el('game').dataset.status,i===2?'failure':'active');}
 assert.equal(h.el('next').hidden,false);
 h.el('next').onclick();
 assert.equal(h.el('stage').textContent,1);
 assert.equal(h.el('game').dataset.status,'active');
 // Known valid coordinates use the original trajectory, min/max and unit logic.
 for(const [name,value] of [['angle','32'],['power','68']]){
  h.listeners['controls:input']({target:{name,value,type:'range',dataset:{unit:name==='angle'?'°':'%'}}});
 }
 fire();assert.equal(h.el('game').dataset.status,'success');
 assert.equal(h.el('score').textContent,112);
 assert.equal(h.el('best').textContent,112);
 assert.equal(h.records.get('dtl100:game-061:best'),'112');
 assert.equal(h.posts.length,1);
 assert.equal(h.posts[0].data.id,'game-061');
 assert.equal(h.posts[0].data.completed,true);
 assert.equal(h.posts[0].data.score,112);
 await h.el('share').onclick();assert.equal(h.calls.length,1);
 assert.equal(h.calls[0].id,'game-061');
 assert.equal(h.calls[0].score,112);
 assert.match(h.calls[0].data.text,/112/);
 assert.match(h.calls[0].data.text,/https:\/\/dtl\.invalid\/arcade\/game-061\//);
 if(locale!=='ko')assert.doesNotMatch(h.calls[0].data.title+' '+h.calls[0].data.text,Hangul);
 h.el('next').onclick();assert.equal(h.el('stage').textContent,2);assert.equal(h.el('game').dataset.status,'active');assertLocalized(h,locale);
 h.el('reset').onclick();assert.equal(h.el('stage').textContent,1);assert.equal(h.el('score').textContent,0);assert.equal(h.el('best').textContent,112);
});
test('direct locale aliases normalize and unsupported input falls back to the browser language',()=>{
 for(const [s,b,want] of [['ZH_hant_hk','ko','zh-TW'],['zh-Hans','ko','zh-CN'],['pt-BR','ko','pt'],['in-ID','ko','id'],['es-MX','ko','es'],['bogus','ja-JP','ja'],['','ar-SA','ar'],['','unknown','en']])assert.equal(harness(s,b).document.documentElement.lang,want);
});
