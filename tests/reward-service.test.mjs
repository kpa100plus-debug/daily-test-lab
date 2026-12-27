import test from 'node:test';
import assert from 'node:assert/strict';
import { createRewardService, REWARD_STORAGE_KEY, rewardLocalDate, rewardFeedback } from '../src/site/assets/js/reward-service.js';

function fixture(initialDate=new Date(2026,11,27,23,59)) {
  let now=initialDate;
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  return {data,storage,setDate:next=>{now=next;},now:()=>now,service:createRewardService({storage,now:()=>now})};
}
const completedGame=(score=12,mode='classic',scoreDirection='higher',slug='memory-match')=>({type:'game',slug,mode,score,scoreDirection});
test('initial profile contains only starting non-monetary character',()=>{
  const {service}=fixture();const p=service.getRewardProfile();
  assert.equal(p.xp,0);assert.equal(p.stars,0);assert.equal(p.level,1);
  assert.equal(p.nextLevelXP,60);assert.deepEqual(p.cards,[]);assert.deepEqual(p.characters,['sprout']);
  assert.equal(p.storageAvailable,true);assert.equal(p.daily.date,'2026-12-27');assert.equal(p.daily.done,false);
});
test('completed test once per content/day, reload dedupes and unique card awarded once',()=>{
  const f=fixture();const s=f.service;const a=s.awardReward({type:'test',slug:'introvert'});
  assert.equal(a.gainedXP,20);assert.equal(a.gainedStars,2);assert.deepEqual(a.newCards,['test:introvert']);
  assert.deepEqual(a.newBadges,['first-step']);assert.equal(s.awardReward({type:'test',slug:'introvert'}).gainedXP,0);
  const s2=createRewardService({storage:f.storage,now:f.now});
  assert.equal(s2.awardReward({type:'test',slug:'introvert'}).gainedXP,0);
  f.setDate(new Date(2026,11,28));const r=s2.awardReward({type:'test',slug:'introvert'});
  assert.equal(r.gainedXP,20);assert.deepEqual(r.newCards,[]);assert.equal(r.profile.cards.length,1);
});
test('daily quest requires all three distinct activity types and pays once',()=>{
  const {service:s}=fixture();
  s.awardReward({type:'test',slug:'test-a'});s.awardReward({type:'test',slug:'test-b'});
  assert.equal(s.getRewardProfile().daily.done,false);
  s.awardReward({type:'balance',slug:'food'});
  const r=s.awardReward(completedGame());
  assert.equal(r.questCompleted,true);assert.equal(r.gainedXP,45);assert.equal(r.gainedStars,5);
  assert.deepEqual(r.profile.daily.completed,['test','balance','game']);assert.equal(r.profile.daily.done,true);
  assert.equal(r.profile.counts.quest,1);assert.equal(s.awardReward(completedGame(15)).questCompleted,false);
  assert.equal(s.getRewardProfile().counts.quest,1);
});
test('first and improved game records, higher/lower, bonus once per mode/day',()=>{
  const {service:s}=fixture();
  let r=s.awardReward(completedGame(12));assert.equal(r.recordImproved,true);assert.equal(r.gainedXP,20);
  r=s.awardReward(completedGame(15));assert.equal(r.recordImproved,true);assert.equal(r.gainedXP,0);
  assert.equal(r.profile.records['memory-match:classic'].best,15);
  r=s.awardReward(completedGame(3));assert.equal(r.recordImproved,false);
  assert.equal(r.profile.records['memory-match:classic'].last,3);assert.equal(r.profile.records['memory-match:classic'].best,15);
  r=s.awardReward(completedGame(0,'daily','lower','reaction'));
  assert.equal(r.recordImproved,true);assert.equal(r.profile.records['reaction:daily'].best,0);
  r=s.awardReward(completedGame(0,'daily','lower','reaction'));assert.equal(r.recordImproved,false);
  r=s.awardReward(completedGame(8,'daily','lower','reaction'));assert.equal(r.profile.records['reaction:daily'].best,0);
});
test('separate modes are distinct XP events but one collection card',()=>{
  const {service:s}=fixture();
  s.awardReward(completedGame(1));const r=s.awardReward(completedGame(2,'practice'));
  assert.equal(r.gainedXP,20);assert.deepEqual(r.newCards,[]);assert.deepEqual(r.profile.cards,['game:memory-match']);
});
test('share only on successful actual share/copy; dedupe within day',()=>{
  const {service:s}=fixture();
  for(const success of [undefined,false,0,'yes'])assert.equal(s.awardReward({type:'share',slug:'test:example',success}).awarded,false);
  assert.equal(s.awardReward({type:'share',slug:'test:example',success:true}).gainedXP,5);
  assert.equal(s.awardReward({type:'share',slug:'test:example',success:true}).gainedXP,0);
  assert.equal(s.awardReward({type:'share',slug:'game:example',success:true}).gainedXP,5);
  assert.equal(s.getRewardProfile().cards.length,0);assert.equal(s.getRewardProfile().daily.completed.length,0);
});
test('missed day retains accumulated rewards, fresh local-day quest',()=>{
  const f=fixture();const s=f.service;
  s.awardReward({type:'test',slug:'test'});s.awardReward({type:'balance',slug:'food'});s.awardReward(completedGame());
  const xp=s.getRewardProfile().xp;
  f.setDate(new Date(2027,0,4));
  const p=s.getRewardProfile();assert.equal(p.xp,xp);assert.equal(p.daily.done,false);assert.deepEqual(p.daily.completed,[]);
  const r=s.awardReward({type:'test',slug:'test'});assert.equal(r.gainedXP,20);assert.equal(r.profile.counts.quest,1);
});
test('reward data is isolated and user reset preserves all existing keys',()=>{
  const f=fixture();const s=f.service;
  f.storage.setItem('daily-test-lab.game-records.v1','oldrecord');f.storage.setItem('private-local','other');
  s.awardReward({type:'test',slug:'example'});const p=s.resetRewardProfile();
  assert.equal(p.xp,0);assert.equal(f.data.has(REWARD_STORAGE_KEY),false);
  assert.equal(f.data.get('daily-test-lab.game-records.v1'),'oldrecord');assert.equal(f.data.get('private-local'),'other');
});
test('storage blocked and failed writes retain in-memory completion without double award',()=>{
  const blocked={getItem:()=>null,setItem:()=>{throw Error('denied');},removeItem:()=>{throw Error('denied');}};
  const s=createRewardService({storage:blocked});
  assert.equal(s.awardReward({type:'test',slug:'a'}).profile.storageAvailable,false);
  assert.equal(s.awardReward({type:'test',slug:'a'}).awarded,false);
  assert.equal(s.getRewardProfile().xp,20);
  assert.equal(s.resetRewardProfile().xp,0);assert.equal(s.getRewardProfile().xp,0);
});
test('corrupt or malformed stored state cannot crash, duplicate or poison record objects',()=>{
  const f=fixture();f.storage.setItem(REWARD_STORAGE_KEY,'{broken');assert.equal(f.service.getRewardProfile().xp,0);
  f.storage.setItem(REWARD_STORAGE_KEY,JSON.stringify({version:1,xp:-100,stars:'3',cards:['test:x','test:x','__proto__'],records:{'a:b':{best:9,direction:'higher'},'wrong':{best:99},'constructor':{best:7}},days:{'2026-12-27':{events:['test:y','test:y'],completed:['test','test','fake'],rewarded:false}}}));
  const p=f.service.getRewardProfile();assert.equal(p.xp,0);assert.equal(p.stars,0);assert.deepEqual(p.cards,['test:x']);assert.deepEqual(Object.keys(p.records),['a:b']);assert.deepEqual(p.daily.completed,['test']);
  assert.equal(f.service.awardReward({type:'test',slug:'y'}).awarded,false);
  assert.equal(f.service.awardReward({type:'test',slug:'z'}).awarded,true);
});
test('invalid input or aborted completion gets no points, score required',()=>{
  const {service:s}=fixture();
  const cases=[null,{type:'test',slug:'test:a'}, {type:'test',slug:'../bad'}, {type:'test',slug:'__proto__'}, {type:'test',slug:'ok',success:false},{type:'game',slug:'g',score:NaN,scoreDirection:'higher'}, {type:'game',slug:'g',score:-5,scoreDirection:'higher'}, {type:'game',slug:'g',score:4,scoreDirection:'wrong'}, {type:'game',slug:'g',score:'4',scoreDirection:'higher'}, {type:'game',slug:'g',score:Infinity,scoreDirection:'higher'}];
  for(const input of cases)assert.equal(s.awardReward(input).awarded,false);
  assert.equal(s.getRewardProfile().xp,0);
});
test('level rises with XP and unlocks persistent character, snapshots are isolated',()=>{
  const {service:s}=fixture();
  for(const slug of ['a','b','c'])s.awardReward({type:'test',slug});
  const p=s.getRewardProfile();assert.equal(p.level,2);assert.equal(p.levelXP,0);assert.equal(p.nextLevelXP,80);assert.deepEqual(p.characters,['sprout','fox']);assert.ok(p.badges.includes('curious-mind'));
  p.cards.length=0;p.counts.test=0;assert.equal(s.getRewardProfile().cards.length,3);assert.equal(s.getRewardProfile().counts.test,3);
});
test('local date is device calendar and feedback is localized for every supported locale',()=>{
  assert.equal(rewardLocalDate(new Date(2026,0,2,23,59)),'2026-01-02');
  const result={gainedXP:20,gainedStars:2,recordImproved:true,questCompleted:true};
  for(const locale of ['ko','en','ja','zh-CN','zh-TW','es','fr','de','pt','ru','ar','hi','id','th','vi']){
    const label=rewardFeedback(result,locale);assert.ok(label.startsWith('+20 XP'));assert.ok(label.length>20);
  }
  assert.equal(rewardFeedback({},'ko'),'');
});
