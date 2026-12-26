import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preparePremiumLocale,enrichKoreanTest,enrichKoreanBalance,hasPremiumLocale} from '../src/site/assets/js/premium-editorial.js';
import {premiumUi} from '../src/site/assets/js/premium-ui.js';
import {testPremium,balancePremium} from '../src/site/assets/js/premium-editorial-data.js';
const tests=JSON.parse(readFileSync(new URL('../src/content/tests.json',import.meta.url))).items;
const balances=JSON.parse(readFileSync(new URL('../src/content/balance-games.json',import.meta.url))).items;
for (const locale of ['ja','zh-CN','zh-TW','es']) test(locale+' complete 16 tests and 50 balance games with identical scores',async()=>{
 await preparePremiumLocale(locale);
 assert.ok(hasPremiumLocale(locale));
 assert.ok(premiumUi(locale).heading);
 for(const base of tests){
  const t=enrichKoreanTest(base,locale);assert.equal(t.questions.length,10);
  assert.equal(t.editorialEdition,'2026-12-26-'+locale);
  assert.deepEqual(t.questions.slice(6).map(q=>q.options.map(o=>o.scores)),testPremium[base.slug].questions.map(q=>q.options.map(o=>o.scores)));
  assert.doesNotMatch(JSON.stringify(t.questions.slice(6)),/[가-힣]/);
  for (const r of t.results){assert.equal(Object.keys(r.editorial).length,6);assert.doesNotMatch(JSON.stringify(r.editorial),/[가-힣]/);}
 }
 for(const base of balances){const b=enrichKoreanBalance(base,locale);assert.deepEqual(Object.keys(b.editorial).sort(),Object.keys(balancePremium[base.slug]).sort());assert.doesNotMatch(JSON.stringify(b.editorial),/[가-힣]/);}
});
