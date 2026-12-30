import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir}from 'node:fs/promises';
import {IDs,W,H,createGame,start,tick,movePaddle,jump,canPlace,place,flip,aim,fire,seedDate,key} from '../src/site/assets/js/premium-six-engine.js';
import {premiumGames,premiumIds} from '../scripts/arcade-build.mjs';
const advance=(s,n,act=()=>{})=>{for(let i=0;i<n&&s.status==='playing';i++){act(s,i);tick(s,1/60)}return s};
const begin=(type,stage=1,seed=1234,score=0)=>{const s=createGame(type,stage,seed,score);assert.equal(s.status,'ready');start(s);assert.equal(s.status,'playing');return s};
test('six distinct engines and all original 100 routes/inventory remain untouched',async()=>{
 assert.equal(Object.keys(IDs).length,6);assert.equal(new Set(Object.values(IDs)).size,6);
 assert.equal((await readdir('src/site/arcade/play')).length,100);assert.equal((await readdir('src/site/arcade/premium')).length,100);
 assert.equal(premiumIds.size,100);assert(Object.keys(IDs).every(id=>premiumIds.has(id)));
 assert.equal((await readdir('src/site/assets/img/arcade-premium')).length,100);
 const hub=await readFile('dist/arcade/index.html','utf8');assert.equal((hub.match(/class="quality-card"/g)||[]).length,100);
 assert.equal((hub.match(/data-quality-id=/g)||[]).length,100);assert(hub.includes('/arcade/game-100/'));
 for(const id of Object.keys(IDs)){
  const h=await readFile('dist/arcade/'+id+'/index.html','utf8'),inner=await readFile('dist/arcade/premium/'+id+'.html','utf8');assert(h.includes('/arcade/premium/'+id+'.html'));assert(h.includes('/arcade/play/'+id+'.html'));
  assert(inner.includes("connect-src 'none'")&&inner.includes('noindex,nofollow'));assert(!inner.includes('adsbygoogle'));assert(inner.includes('premium-six-ui.js'));
 }
});
test('daily challenge seeds repeat; next levels preserve earned scores; restart creates fresh state',()=>{
 for(const type of Object.values(IDs)){const a=createGame(type,1,seedDate('2026-12-30')),b=createGame(type,1,seedDate('2026-12-30'));for(const field of ['ball','deck','target','pieces','targetOrb','speed','bricks'])assert.deepEqual(a[field],b[field]);assert.equal(createGame(type,2,1,500).score,500);assert.equal(createGame(type,1,1).score,0);assert.equal(createGame(type,1,1).status,'ready');}
});
test('moonbounce real movement/collision, target rebound completion and genuine lost lives',()=>{
 const s=begin('bounce');const x=s.ball.x,y=s.ball.y;advance(s,5);assert.notEqual(s.ball.x,x);assert.notEqual(s.ball.y,y);
 advance(s,15000,m=>movePaddle(m,m.ball.x));assert.equal(s.status,'won');assert(s.bounces>=s.target);assert(s.score>=s.target*15);
 const fail=begin('bounce');advance(fail,15000,m=>movePaddle(m,m.ball.x>240?0:480));assert.equal(fail.status,'lost');assert.equal(fail.lives,0);
});
test('sunset dash real scrolling, simultaneous obstacle & jump physics, actual win/loss and cumulative score',()=>{
 for(let stage=1;stage<=3;stage++){
 const s=begin('runner',stage,4321,100);let jumped=false;advance(s,10000,m=>{const o=m.obstacles.find(o=>o.x+o.w>=m.player.x);if(o&&m.player.grounded&&o.x-m.player.x<m.speed*.25+30&&o.x-m.player.x>23){jump(m);jumped=true}});assert(jumped);assert.equal(s.status,'won',JSON.stringify({stage,time:s.time,dist:s.dist}));assert(s.score>=100);}
 const fail=begin('runner');advance(fail,10000);assert.equal(fail.status,'lost');assert(fail.dist>0);
});
test('brick breaker genuine brick destruction and loss; clears all rows with paddle input',()=>{
 const s=begin('brick',1,9191);advance(s,80000,m=>{
  const b=m.ball,p=m.paddle;
  // During returning flights aim the rebound toward a remaining brick.
  if(b.vy>0&&b.y>210){
   const left=m.bricks.filter(r=>r.alive);
   if(left.length){const target=left.reduce((best,r)=>Math.abs(r.x-b.x)<Math.abs(best.x-b.x)?r:best,left[0]);const rel=Math.max(-.9,Math.min(.9,(target.x+target.w/2-b.x)/(p.y-target.y)/1.5));movePaddle(m,b.x-rel*p.w/2);}
  }else movePaddle(m,b.x);
 });assert(s.bricks.some(b=>!b.alive));assert.equal(s.status,'won','remaining '+s.bricks.filter(b=>b.alive).length);assert(s.score>=s.bricks.length*25);
 const fail=begin('brick');advance(fail,15000,m=>movePaddle(m,m.ball.x>240?0:480));assert.equal(fail.status,'lost');
});
test('garden blocks actually checks fit, clears full row/column and reaches goal',()=>{
 const s=begin('blocks');let attempts=0;
 while(s.status==='playing'&&attempts++<450){
  let best=null;
  for(let i=0;i<s.pieces.length;i++)for(let y=0;y<8;y++)for(let x=0;x<8;x++){
   const p=s.pieces[i];if(!canPlace(s,p,x,y))continue;
   const board=[...s.board];for(const[a,b]of p.cells)board[(y+b)*8+x+a]=p.color;
   const counts=[];for(let z=0;z<8;z++){counts.push(Array.from({length:8},(_,j)=>board[z*8+j]).filter(n=>n>=0).length,Array.from({length:8},(_,j)=>board[j*8+z]).filter(n=>n>=0).length);}
   const rank=counts.filter(n=>n===8).length*10000+counts.reduce((a,b)=>a+b*b*b,0)+p.cells.length*.01;
   if(!best||rank>best.rank)best={i,x,y,rank};
  }if(!best)break;assert(place(s,best.x,best.y,best.i));
 }
 assert.equal(s.status,'won');assert(s.lines>=s.target);assert(s.score>0);
 const fail=begin('blocks');let i=0;while(fail.status==='playing'&&i++<500){let found=false;for(let k=0;k<3&&!found;k++)for(let cell=63;cell>=0&&!found;cell--)if(canPlace(fail,fail.pieces[k],cell%8,Math.floor(cell/8))){place(fail,cell%8,Math.floor(cell/8),k);found=true;}if(!found)break;}assert(['lost','won'].includes(fail.status));assert.equal(place(fail,-1,-1),false);
});
test('memory cards mismatch stays visible until lock expires, then matches all pairs; timeout loss',()=>{
 for(let stage=1;stage<=3;stage++){
 const s=begin('memory',stage);const miss=s.deck.findIndex(x=>x!==s.deck[0]);assert(flip(s,0));assert(flip(s,miss));assert(s.lock>0);assert(!flip(s,2));advance(s,50);assert.equal(s.opened.length,0);
 for(let i=0;i<s.deck.length;i++){if(s.matched.includes(i))continue;const j=s.deck.findIndex((x,k)=>x===s.deck[i]&&k!==i);assert(flip(s,i));assert(flip(s,j));}
 assert.equal(s.status,'won');assert.equal(s.matched.length,s.deck.length);assert(s.score>0);}
 const fail=begin('memory');advance(fail,5000);assert.equal(fail.status,'lost');
});
test('aiming projectile trajectory, collision against actual target, success and misses',()=>{
 // Find legal physical angle and speed by the same gravity/wind equations,
 // without changing the target or injecting a score.
 for(let stage=1;stage<=3;stage++){
 const s=begin('aim',stage,20261230);
 for(let j=0;j<s.goal;j++){
  let best=null;
  for(let a=12;a<=80;a+=1)for(let p=25;p<=100;p+=1){const r=a*Math.PI/180,v=p*4.4;let x=48,y=264,vx=Math.cos(r)*v,vy=-Math.sin(r)*v,min=999;for(let i=0;i<160;i++){vy+=245/60;vx+=s.wind/60;x+=vx/60;y+=vy/60;min=Math.min(min,Math.hypot(x-s.target.x,y-s.target.y));if(y>H+20||x>W+20)break;}if(!best||min<best.min)best={a,p,min};}
  assert(best.min<s.target.r+7);aim(s,best.a,best.p);assert(fire(s));const before={x:s.ball.x,y:s.ball.y};tick(s,1/60);assert.notEqual(s.ball.x,before.x);assert.notEqual(s.ball.y,before.y);advance(s,300);assert(s.hits===j+1,'shot '+j+' stage '+stage);
 }assert.equal(s.status,'won');}
 const fail=begin('aim');while(fail.status==='playing'){aim(fail,12,25);assert(fire(fail));advance(fail,300)}assert.equal(fail.status,'lost');assert.equal(fail.shots,0);
});

test('premium score links carry validated edition; legacy challenge query remains backward compatible',async()=>{
 const {arcadeChallengeUrl,createArcadeResultShareHandler}=await import('../src/site/assets/js/arcade-challenge.js');const u='https://dtl.test/arcade/game-061/';
 assert.equal(arcadeChallengeUrl('game-061',u+'?challenge=40&lang=ko'),u+'?challenge=40&lang=ko');
 const a=new URL(arcadeChallengeUrl('game-061',u+'?challenge=40&edition=premium&lang=ko'));assert.equal(a.searchParams.get('edition'),'premium');assert.equal(a.searchParams.get('challenge'),'40');
 assert(!new URL(arcadeChallengeUrl('game-061',u+'?challenge=40&edition=evil')).searchParams.has('edition'));
 const results=[];const h=createArcadeResultShareHandler({frameId:'game-062',currentUrl:()=>u,currentLocale:()=> 'ko',currentEdition:()=> 'premium',shareOrCopy:async data=>{results.push(data);return {ok:true,method:'copied'}}});
 await h({title:'Moonbounce',text:'Score 35',challenge:35},'game-062');assert.equal(results[0].url,'https://dtl.test/arcade/game-062/?edition=premium&challenge=35');
 assert.equal((await h({challenge:35},'game-063')).ok,false);
 const outer=await readFile('src/site/assets/js/arcade.js','utf8');assert.match(outer,/premium-completed:v1/);assert.match(outer,/legacyChallenge/);
});
