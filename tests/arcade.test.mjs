import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { arcadeMessages } from '../src/site/assets/js/arcade-locale.js';
import {premiumIds} from '../scripts/arcade-build.mjs';
const categories=JSON.parse(await readFile('src/content/arcade.json','utf8'));
const games=categories.flatMap(c=>c.games);
test('exact approved game inventory, complete unique titles and bilingual catalog',async()=>{
 assert.equal(categories.length,10); assert.ok(categories.every(c=>c.games.length===10));
 assert.equal(games.length,100);assert.equal(new Set(games.map(g=>g.id)).size,100);assert.equal(new Set(games.map(g=>g.title)).size,100);
 assert.equal(new Set(games.map(g=>g.description)).size,100);
 assert.deepEqual((await readdir('src/site/arcade/play')).sort(),games.map(g=>g.id+'.html').sort());
 assert.deepEqual((await readdir('src/site/assets/img/arcade')).sort(),games.map(g=>g.id+'.webp').sort());
 for(const g of games){
  const key=g.id.replace('-','');
  assert.equal(arcadeMessages.ko[key+'title'],g.title);
  assert.equal(arcadeMessages.en[key+'title'],g.titleEn);
  assert.equal(arcadeMessages.en[key+'description'],g.descriptionEn);
 }
 assert.equal(Object.keys(arcadeMessages).length,15);
});
test('SEO pages exactly match approved game routes and embedded games cannot connect to network',async()=>{
 const base='dist/';
 const buildMeta=JSON.parse(await readFile(base+'build-meta.json','utf8'));
 const verifyWrapperAds=html=>{
  assert.equal(html.includes('meta name="google-adsense-account"'),buildMeta.integrations.adsense);
  assert.equal(html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),buildMeta.integrations.adsense);
  assert.doesNotMatch(html,/<ins\b[^>]*class="adsbygoogle"|ADSENSE_SLOT:/);
 };
 const hub=await readFile(base+'arcade/index.html','utf8');
 verifyWrapperAds(hub);
 assert.equal((hub.match(/class="quality-card"/g)||[]).length,50);
 assert(!hub.includes('/arcade/game-004/'));
 const sitemap=await readFile(base+'sitemap.xml','utf8');
 const routes=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 const arcadeRoutes=routes.filter(r=>r.includes('/arcade/'));
 assert.equal(arcadeRoutes.length,premiumIds.size+1); assert.equal(new Set(arcadeRoutes).size,premiumIds.size+1);
 assert.ok(arcadeRoutes.every(r=>!r.includes('/play/')));
 for(const g of games){
  const outer=await readFile(base+'arcade/'+g.id+'/index.html','utf8');
  const inner=await readFile(base+'arcade/play/'+g.id+'.html','utf8');
  if(premiumIds.has(g.id))assert.ok(outer.includes('/arcade/'+g.id+'/'));else assert.ok(outer.includes('data-arcade-route="'+g.id+'"'));assert.ok(outer.includes('/arcade/play/'+g.id+'.html'));
  if(premiumIds.has(g.id)) assert.match(outer,/<meta name="robots" content="index,follow,/);
  else assert.match(outer,/<meta name="robots" content="noindex,nofollow"/);
  assert.match(inner,/<meta name="robots" content="noindex,nofollow">/);
  assert.match(inner,/connect-src 'none'/);
  assert.doesNotMatch(inner,/<script[^>]+src="https?:\/\//i);
  assert.doesNotMatch(inner,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/);
  assert.ok(inner.includes('dtl100:')&&inner.includes('postMessage'));
  if(premiumIds.has(g.id))verifyWrapperAds(outer);else assert.doesNotMatch(outer,/google-adsense-account|adsbygoogle|googletagmanager|gtag\(/);
  assert.doesNotMatch(inner,/google-adsense-account|adsbygoogle|googletagmanager|gtag\(/);
 }
});

test('recipient forwards the exact validated challenge, without arbitrary parameters or ambiguous scores',async()=>{
 const {readSharedChallenge,arcadeChallengeUrl}=await import('../src/site/assets/js/arcade-challenge.js');
 const {normalizeShareData}=await import('../src/site/assets/js/share-service.js');
 const fixture='https://dtl.test/arcade/game-061/?challenge=112&lang=ko&tracking=private#irrelevant';
 for(const lang of ['ko','en']){
  const forwarded=normalizeShareData({url:arcadeChallengeUrl('game-061',fixture)},lang,fixture).url;
  assert.equal(forwarded,'https://dtl.test/arcade/game-061/?challenge=112&lang='+lang);
  assert.equal(readSharedChallenge(new URL(forwarded).search),112);
 }
 for(const bad of ['','?challenge=-1','?challenge=1.5','?challenge=1000000001','?challenge=112&challenge=112','?challenge=NaN','?challenge=','?challenge=1e3']){
  assert.equal(readSharedChallenge(bad),null);
  assert.equal(arcadeChallengeUrl('game-061','https://dtl.test/arcade/game-061/'+bad),'https://dtl.test/arcade/game-061/');
 }
 assert.equal(readSharedChallenge('?challenge=0'),0);
 assert.equal(readSharedChallenge('?challenge=1000000000'),1000000000);
 assert.throws(()=>arcadeChallengeUrl('../other',fixture));
 const script=await readFile('src/site/assets/js/arcade.js','utf8');
 assert.match(script,/url:frame\?arcadeChallengeUrl\(frame.dataset.gameId,location.href\)/);
});
