import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculateTestResult} from '../src/site/assets/js/test-engine.js';
import {selectDailyContentItem} from '../src/site/assets/js/daily-content-engine.js';
const json = path => JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const guides = json('../src/content/editorial-guides.json');
const daily = json('../src/content/daily-content.json');
const catalog = [
 ['test','test','tests'], ['vote','balance','balance-games'], ['game','game','mini-games']
].flatMap(([route,kind,file]) => json(`../src/content/${file}.json`).items.filter(item => item.status==='published').map(item=>({route,kind,item})));
test('every published detail has a unique substantial guide and daily entry',()=>{
 assert.equal(catalog.length,71);
 assert.equal(daily.items.length,catalog.length);
 assert.equal(new Set(daily.items.map(item=>item.route)).size,catalog.length);
 const notes = new Set();
 for (const {route,kind,item} of catalog){
  const note=guides[kind][item.slug];
  assert.ok(note?.length>=65,item.slug);
  assert.ok(!notes.has(note),item.slug);
  notes.add(note);
  assert.ok(daily.items.some(x=>x.route===`/${route}/${item.slug}/`),item.slug);
  const source=readFileSync(new URL(`../dist/${route}/${item.slug}/index.html`,import.meta.url),'utf8');
  assert.ok(source.includes('class="editorial-guide"'),item.slug);
 }
});
test('all published days rotate without duplicates (no admin override)',()=>{
 const routes=new Set();
 for (let i=0;i<catalog.length;i++){
  const date=new Date(Date.UTC(2026,11,26+i)).toISOString().slice(0,10);
  routes.add(selectDailyContentItem({...daily,activeDate:'2000-01-01'},date).route);
 }
 assert.equal(routes.size,catalog.length);
});
for (const {item} of catalog.filter(x=>x.kind==='test')) test(`every outcome reachable: ${item.slug}`,()=>{
 const results=new Set();
 function visit(answers,i){
  if(i===item.questions.length){results.add(calculateTestResult(item,answers).id);return;}
  for(const option of item.questions[i].options)visit([...answers,option],i+1);
 }
 visit([],0);
 assert.deepEqual([...results].sort(),item.results.map(r=>r.id).sort());
});
