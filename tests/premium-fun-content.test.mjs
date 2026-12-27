import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { testPremium, balancePremium } from '../src/site/assets/js/premium-editorial-data.js';
import { enrichKoreanTest } from '../src/site/assets/js/premium-editorial.js';
import { calculateTestResult } from '../src/site/assets/js/test-engine.js';
const baseTests = JSON.parse(readFileSync(new URL('../src/content/tests.json', import.meta.url))).items;
const baseBalance = JSON.parse(readFileSync(new URL('../src/content/balance-games.json', import.meta.url))).items;
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('Korean fun edition has 64 individually authored scenarios, 64 fictional examples and friend activities', () => {
  const scenarios = new Set(), examples = new Set(), activities = new Set();
  for (const base of baseTests) {
    const data = testPremium[base.slug];
    for (const q of data.questions) {
      assert.ok(q.text.length >= 36, base.slug);
      assert.ok(q.text.endsWith('?'), q.text);
      assert.ok(!scenarios.has(q.text), q.text);
      scenarios.add(q.text);
    }
    const upgraded = enrichKoreanTest(base, 'ko');
    assert.equal(upgraded.questions.length, 10);
    for (const r of upgraded.results) {
      const {everyday,action} = r.editorial;
      assert.ok(everyday.startsWith('상상 장면: '));
      assert.ok(everyday.length > 65);
      assert.ok(!examples.has(everyday)); examples.add(everyday);
      const [individual,friend] = action.split(' 친구와 함께: ');
      assert.ok(individual?.length > 25 && friend?.length > 20);
      assert.ok(!activities.has(friend)); activities.add(friend);
      const answers = upgraded.questions.map(q=>q.options.reduce((best,next)=>(next.scores[r.id]||0)>(best.scores[r.id]||0)?next:best,q.options[0]));
      assert.equal(calculateTestResult(upgraded,answers).id,r.id);
    }
  }
  for (const s of [scenarios,examples,activities]) assert.equal(s.size,64);
});

test('Korean balance edition has fifty independent context twists and followup questions', () => {
  const contexts = new Set(), followups = new Set();
  for (const base of baseBalance) {
    const data = balancePremium[base.slug];
    assert.ok(data.scenario.length >= 65,base.slug);
    assert.ok(data.followup.length >= 30,base.slug);
    assert.ok(!contexts.has(data.scenario),base.slug);
    assert.ok(!followups.has(data.followup),base.slug);
    contexts.add(data.scenario); followups.add(data.followup);
    assert.ok(data.reasonA && data.reasonB && data.discussion);
  }
  assert.equal(contexts.size,50); assert.equal(followups.size,50);
});

test('English fun edition has the same coverage, matching source scores and no Korean in new text', async () => {
  const {testPremiumEn,balancePremiumEn} = await import('../src/site/assets/js/premium-editorial-data.js');
  const scenarios=new Set(),examples=new Set(),activities=new Set(),balanceScenarios=new Set(),balanceFollowups=new Set();
  for(const base of baseTests) {
    const data=testPremiumEn[base.slug];
    for(const [i,q] of data.questions.entries()){
      assert.ok(q.text.length>50 && !scenarios.has(q.text)); scenarios.add(q.text);
      assert.doesNotMatch(q.text,/[가-힣]/u);
      assert.deepEqual(q.options.map(o=>o.scores),testPremium[base.slug].questions[i].options.map(o=>o.scores));
    }
    for(const {everyday,action} of Object.values(data.results)) {
      assert.ok(everyday.startsWith('Imagine this: ')&&everyday.length>65&&!examples.has(everyday)); examples.add(everyday);
      const [individual,friend]=action.split(' Try with a friend: ');
      assert.ok(individual?.length>25 && friend?.length>20&&!activities.has(friend)); activities.add(friend);
      assert.doesNotMatch(everyday+action,/[가-힣]/u);
    }
  }
  for (const [slug,data] of Object.entries(balancePremiumEn)) {
    assert.ok(data.scenario.length>65&&!balanceScenarios.has(data.scenario),slug); balanceScenarios.add(data.scenario);
    assert.ok(data.followup.length>30&&!balanceFollowups.has(data.followup),slug); balanceFollowups.add(data.followup);
    assert.doesNotMatch(data.scenario+data.followup,/[가-힣]/u);
  }
  for (const s of [scenarios,examples,activities]) assert.equal(s.size,64);
  for (const s of [balanceScenarios,balanceFollowups]) assert.equal(s.size,50);
});

test('baseline premium option text, scoring IDs and balance rationale hashes remain unchanged in KO and EN', async () => {
  const {testPremiumEn,balancePremiumEn}=await import('../src/site/assets/js/premium-editorial-data.js');
  const scores = t=>hash(Object.entries(t).map(([s,v])=>[s,v.questions.map(q=>q.options),Object.keys(v.results)]));
  const rationales=t=>hash(Object.entries(t).map(([s,v])=>[s,v.reasonA,v.reasonB,v.discussion]));
  assert.equal(scores(testPremium),'51e46cdeccd0002fe44119773f9c045320e262e77b464d53a298648bdbce345b');
  assert.equal(scores(testPremiumEn),'e067aefb5db9f9bf639f05e65c41124bd533002dfaa9e18c79e47146abb5686d');
  assert.equal(rationales(balancePremium),'a4e5d5fca64ff0b4b6eb3c2c15d5fc27560ca28d56aea80f43379af57fa46dd0');
  assert.equal(rationales(balancePremiumEn),'b4006d1ad61fa34538fa2f994e5379ea27408a95683c864ee2dd92abebb5f056');
});
