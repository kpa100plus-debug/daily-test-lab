import {test} from 'node:test';
import assert from 'node:assert/strict';
import {OBSERVATION_LEVELS, observationBoard, createObservationChallenge, scoreObservation, betterObservation} from '../src/site/assets/js/observation-engine.js';
test('each round has exactly one odd symbol with valid positions in every difficulty',()=>{
  for(const mode of Object.keys(OBSERVATION_LEVELS)){
    const p=OBSERVATION_LEVELS[mode];
    for(let i=0;i<64;i++){
      const b=observationBoard(i,mode);
      assert.equal(b.tiles.length,p.columns*p.rows);
      const target=b.tiles[b.target];
      assert.equal(b.tiles.filter(x=>x===target).length,1);
      assert.equal(new Set(b.tiles).size,2);
    }
  }
});
test('daily boards deterministic for date and change on next day',()=>{
  const a=createObservationChallenge('daily','2026-12-26');
  assert.deepEqual(a,createObservationChallenge('daily','2026-12-26'));
  assert.notDeepEqual(a,createObservationChallenge('daily','2026-12-27'));
  assert.equal(a.length,5);
});
test('accuracy dominates speed; only a finished sequence receives a score',()=>{
  const b=createObservationChallenge('classic','2026-12-26');
  const picks=b.map(x=>x.target);
  assert.equal(scoreObservation(b,picks.slice(1),80),null);
  const full=scoreObservation(b,picks,1000);
  const wrong=scoreObservation(b,picks.map((x,i)=>i===0?(x+1)%16:x),200);
  assert.equal(full.correct,5);
  assert.equal(wrong.correct,4);
  assert.ok(betterObservation(full,wrong));
  assert.ok(!betterObservation(wrong,full));
  assert.ok(betterObservation({...full,elapsed:900},full));
});

import {updateObservationRecords, observationRecordId, formatObservationScore} from '../src/site/assets/js/observation-engine.js';
import {observationLabel} from '../src/site/assets/js/observation-labels.js';
import {translatePhraseWithDictionary} from '../src/site/assets/js/locale.js';
import {readFileSync} from 'node:fs';
test('local best is accuracy first, elapsed as tie-breaker; modes, days and prior scores remain separate',()=>{
 const day='2026-12-26', best={correct:5,total:5,elapsed:5270,perfect:true};
 let r=updateObservationRecords({},'classic',day,best);
 let worse=updateObservationRecords(r.records,'classic',day,{correct:4,total:5,elapsed:500,perfect:false});
 assert.deepEqual(worse.record.best,best);
 assert.equal(worse.record.attempts,2);
 let faster=updateObservationRecords(worse.records,'classic',day,{...best,elapsed:5040});
 assert.equal(faster.record.best.elapsed,5040);
 assert.equal(faster.newBest,true);
 const daily=updateObservationRecords(faster.records,'daily',day,best);
 assert.equal(daily.records.classic.attempts,3);
 assert.equal(daily.records[observationRecordId('daily',day)].attempts,1);
 assert.equal(daily.records[observationRecordId('daily','2026-12-27')],undefined);
 assert.equal(formatObservationScore(best,'en'),'5/5 · 5.27s');
 let retained={};
 for(let i=0;i<35;i++){
   const date=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
   retained=updateObservationRecords(retained,'daily',date,best).records;
 }
 assert.equal(Object.keys(retained).length,31);
});
test('new observation catalog, dedicated guide, daily entry and every locale have complete localized fields',()=>{
 const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
 const observation=json('../src/content/mini-games.json').items.find(x=>x.slug==='observation');
 assert.ok(observation.localOnly && observation.status==='published');
 const daily=json('../src/content/daily-content.json').items.find(x=>x.route==='/game/observation/');
 assert.ok(daily);
 assert.ok(json('../src/content/editorial-guides.json').game.observation.length>150);
 const locales=['ko','en','ja','zh-CN','zh-TW','es','fr','de','pt','id','th','vi','hi','ar','ru'];
 for(const locale of locales){
   for(const key of ['find','next','finish','correct','incorrect','grid','tile','start','retry','share','noRecord','first','best','result','attempts','copy','shared','cancel','manual','aim','newBest','localHint','seconds']){
     const phrase=observationLabel(locale,key); assert.ok(phrase && (phrase!==key || (locale==='en' && key==='seconds')),locale+' '+key);
     if(locale!=='ko') assert.ok(!/[가-힣]/.test(phrase));
   }
   if(locale==='ko') continue;
   const dict=json('../src/content/locales/'+locale+'.json').translations;
   for(const text of [observation.title,observation.shortTitle,observation.category,observation.duration,observation.description,observation.instruction,observation.recordLabel,observation.shareText,observation.seo.title,observation.seo.description,daily.note,'오늘의 4가지 도전']){
     const translated=translatePhraseWithDictionary(text,locale,dict);
     assert.ok(translated && translated!==text,locale+' '+text);
     assert.ok(!/[가-힣]/.test(translated),locale+' '+text);
   }
 }
});
