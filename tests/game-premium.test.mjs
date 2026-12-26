import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_MODES, getModeProfile, getChallengeDate, createDailyRandom,
  medianScore, modeRecordId, updateModeRecords, premiumLabel, modeDescription, modeInstructions
} from '../src/site/assets/js/game-premium.js';
import { createNumberBoard, extendMemorySequence } from '../src/site/assets/js/mini-game-engine.js';

test('classic profiles preserve prior mechanics; each advanced mode is distinct', () => {
  assert.deepEqual(getModeProfile('reaction-speed','classic'), { rounds:1, min:1500, max:3500 });
  assert.deepEqual(getModeProfile('memory','classic'), { tiles:6, initial:3, goal:8, flash:430, gap:170 });
  assert.deepEqual(getModeProfile('number-order','classic'), { count:12, columns:4 });
  assert.equal(getModeProfile('memory','advanced').tiles, 9);
  assert.equal(getModeProfile('reaction-speed','advanced').rounds, 5);
  assert.equal(getModeProfile('number-order','advanced').count, 20);
  assert.equal(medianScore([300,180,800,200,220]), 220);
  assert.equal(medianScore([180,330,240]), 240);
});
test('Korea-date daily boards repeat and change the next day, independently by game', () => {
  assert.equal(getChallengeDate(new Date('2026-12-26T14:59:59Z')), '2026-12-26');
  assert.equal(getChallengeDate(new Date('2026-12-26T15:00:00Z')), '2026-12-27');
  const random = (date, slug='number-order') => createDailyRandom(slug,date);
  const board = createNumberBoard(16,random('2026-12-26'));
  assert.equal(new Set(board).size, 16);
  assert.deepEqual(createNumberBoard(16,random('2026-12-26')), board);
  assert.notDeepEqual(createNumberBoard(16,random('2026-12-27')), board);
  assert.notDeepEqual(createNumberBoard(16,random('2026-12-26','memory')), board);
  let seq=[]; let rng=random('2026-12-26','memory');
  for(let i=0;i<8;i++) seq=extendMemorySequence(seq,6,rng);
  let same=[]; let rng2=random('2026-12-26','memory');
  for(let i=0;i<8;i++) same=extendMemorySequence(same,6,rng2);
  assert.deepEqual(seq,same);
});
test('mode-separated records, best score comparison and daily boundaries preserve classic', () => {
  const date = '2026-12-26';
  const classic = { best: 200, last: 200, attempts:1 };
  const old = {'reaction-speed:classic': classic};
  let r=updateModeRecords(old,'reaction-speed','advanced',date,300,'lower');
  assert.deepEqual(r.records['reaction-speed:classic'],classic);
  let r2=updateModeRecords(r.records,'reaction-speed','advanced',date,350,'lower');
  assert.deepEqual([r2.record.best,r2.record.last,r2.record.attempts],[300,350,2]);
  assert.equal(r2.bestWasBroken,false);
  let r3=updateModeRecords(r2.records,'reaction-speed','daily',date,250,'lower');
  let r4=updateModeRecords(r3.records,'reaction-speed','daily','2026-12-27',320,'lower');
  assert.equal(r4.records[modeRecordId('reaction-speed','daily',date)].best,250);
  assert.equal(r4.records[modeRecordId('reaction-speed','daily','2026-12-27')].attempts,1);
  let m1=updateModeRecords({},'memory','practice',date,0,'higher');
  let m2=updateModeRecords(m1.records,'memory','practice',date,1,'higher');
  assert.equal(m2.record.best,1);
  assert.equal(m2.record.attempts,2);
  assert.equal(m2.bestWasBroken,true);
});
test('all 15 existing locale codes have complete mode UI and instruction strings', () => {
  const locales=['ko','en','ja','zh-CN','zh-TW','es','fr','de','pt','id','th','vi','hi','ar','ru'];
  for(const locale of locales) {
    for(const mode of GAME_MODES) {
      assert.ok(premiumLabel(locale,mode).length>1);
      assert.notEqual(premiumLabel(locale,mode),mode);
      // Lowercase English is not a fallback for any locale.
      for(const slug of ['reaction-speed','memory','number-order']){
        assert.ok(modeDescription(slug,mode,locale).length>3);
        assert.ok(modeInstructions(slug,locale).length>20);
      }
    }
  }
});
