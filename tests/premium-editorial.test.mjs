import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { enrichKoreanTest, enrichKoreanBalance, orderedOptions, matchesStaticTestBundle } from '../src/site/assets/js/premium-editorial.js';
import { testPremium, testPremiumEn, balancePremium, balancePremiumEn } from '../src/site/assets/js/premium-editorial-data.js';
import { premiumEnglishTitles } from '../src/site/assets/js/premium-en-titles.js';
import { calculateTestOutcome, calculateTestResult } from '../src/site/assets/js/test-engine.js';
const baseTests = JSON.parse(readFileSync(new URL('../src/content/tests.json', import.meta.url))).items;
const baseBalance = JSON.parse(readFileSync(new URL('../src/content/balance-games.json', import.meta.url))).items;
const resultFields = ['interpretation','strength','blindspot','everyday','action','contrast'];
const discussionFields = ['scenario','followup','reasonA','reasonB','discussion'];
test('all Korean premium tests contain four new scenarios and six unique explanations for every existing type', () => {
  assert.equal(Object.keys(testPremium).length, 16);
  const questionTexts = new Set(), fieldTexts = new Set();
  let results = 0;
  for (const base of baseTests) {
    const edition = testPremium[base.slug];
    assert.equal(edition.questions.length,4,base.slug);
    const upgraded = enrichKoreanTest(base,'ko');
    assert.equal(upgraded.questions.length,10,base.slug);
    assert.equal(upgraded.questionCount,10,base.slug);
    assert.equal(upgraded.results.length,4,base.slug);
    for (const q of edition.questions) {
      assert.ok(q.text.length>18 && !questionTexts.has(q.text),q.text); questionTexts.add(q.text);
      assert.equal(q.options.length,4);
      const primary = q.options.map(o=>Object.entries(o.scores).sort((a,b)=>b[1]-a[1])[0][0]);
      assert.deepEqual([...new Set(primary)].sort(),base.results.map(r=>r.id).sort());
    }
    for (const r of base.results) {
      assert.deepEqual(Object.keys(edition.results[r.id]).sort(),resultFields.slice().sort());
      for (const field of resultFields) {
        const v=edition.results[r.id][field];
        assert.ok(v.length>=24 && !fieldTexts.has(v),base.slug+'/'+r.id+'/'+field);
        fieldTexts.add(v);
      }
      results++;
      const answers=upgraded.questions.map(q=>q.options.reduce((best,opt)=>(opt.scores[r.id]||0)>(best.scores[r.id]||0)?opt:best,q.options[0]));
      assert.equal(calculateTestResult(upgraded,answers).id,r.id);
    }
    assert.strictEqual(enrichKoreanTest(base,'ja'),base,'untranslated existing locale remains intact');
    assert.ok(matchesStaticTestBundle(base,base));
    assert.equal(matchesStaticTestBundle({...base,title:'Admin change'},base),false);
  }
  assert.equal(questionTexts.size,64);assert.equal(results,64);assert.equal(fieldTexts.size,384);
});
test('English premium supplement is complete whenever activated; content and score IDs match Korean', () => {
 assert.equal(Object.keys(testPremiumEn).length,16);
 for (const [slug,english] of Object.entries(testPremiumEn)) {
  const korean=testPremium[slug];assert.ok(korean,slug);
  assert.equal(english.questions.length,korean.questions.length);
  english.questions.forEach((q,i)=>{
   assert.doesNotMatch(q.text,/[가-힣]/);
   for (const option of q.options) assert.doesNotMatch(option.text,/[가-힣]/);
   assert.deepEqual(q.options.map(o=>o.scores),korean.questions[i].options.map(o=>o.scores));
  });
  assert.deepEqual(Object.keys(english.results).sort(),Object.keys(korean.results).sort());
  assert.deepEqual(Object.keys(premiumEnglishTitles[slug]).sort(),Object.keys(korean.results).sort());
  for(const v of Object.values(english.results)) for(const k of resultFields)assert.ok(v[k]&&!/[가-힣]/.test(v[k]));
 }
});
test('balance discussion covers all 50 existing choices in Korean and English without modifying votes',()=>{
 for(const editions of [balancePremium,balancePremiumEn]){
  assert.equal(Object.keys(editions).length,50);const unique=new Set();
  for(const base of baseBalance){
   const item=editions[base.slug];assert.ok(item,base.slug);
   assert.deepEqual(Object.keys(item).sort(),discussionFields.slice().sort());
   for (const k of discussionFields){assert.ok(item[k].length>20&&!unique.has(item[k]),base.slug+'/'+k);unique.add(item[k]);}
  }
 }
 for(const base of baseBalance){
  const ko=enrichKoreanBalance(base,'ko'),en=enrichKoreanBalance(base,'en');
  assert.deepEqual(ko.options,base.options);assert.deepEqual(en.options,base.options);
  assert.strictEqual(enrichKoreanBalance(base,'ja'),base);
 }
});
test('option display orders vary while answer IDs and scores remain unchanged; ties are represented',()=>{
 const q=baseTests[1].questions[0], ids=q.options.map(x=>x.id);
 const positions=new Set();
 for(let i=0;i<4;i++){const rotated=orderedOptions(q,i,1);assert.deepEqual(rotated.map(x=>x.id).sort(),ids.slice().sort());positions.add(rotated[0].id);}
 assert.equal(positions.size,4);
 const sample={results:[{id:'a'},{id:'b'},{id:'c'},{id:'d'}]};
 const out=calculateTestOutcome(sample,[{scores:{a:2}},{scores:{b:2}}]);
 assert.equal(out.result.id,'b');assert.equal(out.mixed,true);assert.deepEqual(out.tied,['a','b']);assert.equal(out.secondaryId,'a');
});

test('same selected content yields the same result notwithstanding choice position',()=>{
 for (const b of baseTests) {
  const t=enrichKoreanTest(b,'ko');
  const selected=t.questions.map((q,i)=>q.options[i%q.options.length]);
  const expected=calculateTestOutcome(t,selected);
  for(let seed=0;seed<4;seed++){
   const actual=t.questions.map((q,i)=>orderedOptions(q,i,seed).find(o=>o.id===selected[i].id));
   const outcome=calculateTestOutcome(t,actual);
   assert.equal(outcome.result.id,expected.result.id);
   assert.deepEqual(outcome.tied,expected.tied);
  }
  assert.deepEqual(t.results.map(r=>r.id),b.results.map(r=>r.id));
 }
});

test('indistinguishable ties do not depend on result definition order',()=>{
 const sample={results:[{id:'d'},{id:'b'},{id:'a'},{id:'c'}]};
 const answers=[{scores:{b:2,a:2}}];const reverse={results:[...sample.results].reverse()};
 assert.equal(calculateTestOutcome(sample,answers).result.id,calculateTestOutcome(reverse,answers).result.id);
 assert.equal(calculateTestOutcome(sample,answers).mixed,true);
});
