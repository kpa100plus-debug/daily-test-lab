import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLogicPath,solveLogicPath,createLogicPathState,moveLogicPath,scoreLogicPath,pathNeighbors,betterLogicPath,updateLogicPathRecords,logicPathRecordId,LOGIC_PATH_LEVELS} from '../src/site/assets/js/logic-path-engine.js';
import {logicLabel} from '../src/site/assets/js/logic-path-labels.js';
import {translatePhraseWithDictionary} from '../src/site/assets/js/locale.js';

test('all 4 modes produce connected tree mazes and exactly one shortest path on 50 independent days/seeds',()=>{
 for(const mode of Object.keys(LOGIC_PATH_LEVELS)){
  for(let day=1;day<=50;day++){
   let seed=day;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
   const date=new Date(Date.UTC(2026,0,day)).toISOString().slice(0,10);
   const b=createLogicPath(mode,date,random),route=solveLogicPath(b),open=b.tiles.filter(Boolean).length;
   assert.equal(route.length-1,b.optimal);assert.equal(route[0],b.start);assert.equal(route.at(-1),b.goal);
   const edges=b.tiles.reduce((n,v,i)=>n+(v?pathNeighbors(i,b.size).filter(j=>b.tiles[j]).length:0),0)/2;
   assert.equal(edges,open-1,'maze tree');assert.equal(new Set(route).size,route.length);
   const visited=new Set([b.start]),queue=[b.start];for(let i=0;i<queue.length;i++)for(const next of pathNeighbors(queue[i],b.size))if(b.tiles[next]&&!visited.has(next)){visited.add(next);queue.push(next);}
   assert.equal(visited.size,open,'every carved path connected');
   let state=createLogicPathState(b);const wrong=b.tiles.findIndex(x=>!x);assert.strictEqual(moveLogicPath(b,state,wrong),state);
   for(const next of route.slice(1))state=moveLogicPath(b,state,next);
   assert.equal(state.finished,true);assert.equal(scoreLogicPath(b,state,120).perfect,true);assert.strictEqual(moveLogicPath(b,state,b.start),state);
  }
 }
});
test('daily seed repeats, date changes, and invalid jumps do not count',()=>{
 const a=createLogicPath('daily','2026-12-27'),b=createLogicPath('daily','2026-12-28');assert.deepEqual(a,createLogicPath('daily','2026-12-27'));assert.notDeepEqual(a,b);
 const state=createLogicPathState(a);assert.strictEqual(moveLogicPath(a,state,a.goal),state);assert.equal(scoreLogicPath(a,state,1),null);
 const path=solveLogicPath(a);let next=moveLogicPath(a,state,path[1]);next=moveLogicPath(a,next,path[0]);for(const step of path.slice(1))next=moveLogicPath(a,next,step);
 const scored=scoreLogicPath(a,next,999);assert.equal(scored.moves,a.optimal+2);assert.equal(scored.perfect,false);
});
test('local record compares extra moves then elapsed, preserves other modes and day boundaries',()=>{
 const a={moves:22,optimal:20,elapsed:600,perfect:false},b={moves:30,optimal:30,elapsed:1500,perfect:true},c={moves:10,optimal:10,elapsed:2000,perfect:true};
 assert.equal(betterLogicPath(b,a),true);assert.equal(betterLogicPath(c,b),false);
 let r=updateLogicPathRecords({},'classic','2026-12-27',a);r=updateLogicPathRecords(r.records,'classic','2026-12-27',b);r=updateLogicPathRecords(r.records,'classic','2026-12-27',c);assert.equal(r.record.attempts,3);assert.deepEqual(r.record.best,b);
 const daily=updateLogicPathRecords(r.records,'daily','2026-12-28',a);assert.equal(daily.records.classic.attempts,3);assert.equal(daily.records[logicPathRecordId('daily','2026-12-28')].attempts,1);
});
test('catalog and puzzle controls translated for all 15 existing locales',()=>{
 const game=JSON.parse(readFileSync(new URL('../src/content/mini-games.json',import.meta.url))).items.find(x=>x.slug==='logic-path');
 assert.equal(game.localOnly,true);assert.equal(game.status,'published');assert.equal(game.scoreDirection,'lower');
 for(const locale of ['ko','en','ja','zh-CN','zh-TW','es','fr','de','pt','id','th','vi','hi','ar','ru']){
  for(const key of ['title','shortTitle','category','description','instruction','recordLabel','shareText','seoTitle','seoDescription','start','goal','wall','current','steps','optimal','excess','perfect','finish','grid','directions','up','right','down','left'])assert.ok(logicLabel(locale,key)!==key||locale==='en'&&key==='start');
  if(locale==='ko')continue;
  for(const text of [game.title,game.shortTitle,game.category,game.description,game.instruction,game.recordLabel,game.shareText,game.seo.title,game.seo.description]){
   const localized=translatePhraseWithDictionary(text,locale,{});assert.ok(localized!==text&&!/[가-힣]/.test(localized),locale+': '+text+' → '+localized);
  }
 }
});
