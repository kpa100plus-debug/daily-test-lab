import test from 'node:test';import assert from 'node:assert/strict';import * as E from '../src/site/assets/js/premium-ninth-engine.js';
const step=(s,secs,dt=.02)=>{for(let i=0;i<Math.ceil(secs/dt)&&s.status==='playing';i++)E.tick(s,dt)};
const make=(type,stage,seed=12345,lang='ko')=>{let s=E.createGame(type,stage,seed,lang);E.start(s);return s};
function launchParams(peg){ // analytic projectile crossing y=218 on descending leg
 let best=null;for(let a=20;a<=70;a++)for(let p=20;p<=95;p++){let v=75+4*p,ang=a*Math.PI/180,vy=v*Math.sin(ang),D=vy*vy-2*370*26;if(D<0)continue;let t=(vy+Math.sqrt(D))/370,x=34+v*Math.cos(ang)*t,err=Math.abs(x-peg);if(!best||err<best.err)best={a,p,err}}return best}
export function solve(s){for(let n=0;n<50&&s.status==='playing';n++){
 switch(s.type){
 case'lettermaze':for(const i of [...s.solution])E.mazeTap(s,i);break;
 case'antonyms':E.antonymChoose(s,s.answer);break;
 case'synonyms':for(const x of [...s.answers])E.synonymChoose(s,x);break;
 case'compounds':E.compoundChoose(s,s.answer);break;
 case'syllables':for(const x of s.answers)E.syllableToggle(s,x);E.syllableCheck(s);break;
 case'truth':E.truthChoose(s,s.answer);break;
 case'coordinates':E.coordinatePlot(s,...s.target);break;
 case'coins':for(const[i,n]of s.solution.entries())for(let k=0;k<n;k++)E.coinAdd(s,i);E.coinCheck(s);break;
 case'ringtoss':{const q=launchParams(s.peg);E.tossAim(s,q.a,q.p);E.tossLaunch(s);while(s.flight&&s.status==='playing')E.tick(s,.01);break}
 case'pulley':E.pulleyWeight(s,s.load/s.ratio);E.pulleyCheck(s);step(s,3);break;
 }
}}
function fail(s){switch(s.type){
 case'lettermaze':{const wrong=s.board.findIndex(c=>c!==s.word[0]);for(let i=0;i<3;i++)E.mazeTap(s,wrong);break}
 case'antonyms':for(let i=0;i<3;i++)E.antonymChoose(s,s.options.find(v=>v!==s.answer));break;
 case'synonyms':for(let i=0;i<3;i++)E.synonymChoose(s,s.options.find(v=>!s.answers.includes(v)));break;
 case'compounds':for(let i=0;i<3;i++)E.compoundChoose(s,s.options.find(v=>v!==s.answer));break;
 case'syllables':for(let i=0;i<3;i++)E.syllableCheck(s);break;
 case'truth':for(let i=0;i<3;i++)E.truthChoose(s,(s.answer+1)%s.options.length);break;
 case'coordinates':for(let i=0;i<3;i++)E.coordinatePlot(s,s.target[0]===0?1:0,s.target[1]);break;
 case'coins':for(let i=0;i<3;i++)E.coinCheck(s);break;
 case'ringtoss':for(let i=0;i<3;i++){E.tossAim(s,20,20);E.tossLaunch(s);while(s.flight&&s.status==='playing')E.tick(s,.02)}break;
 case'pulley':for(let i=0;i<3;i++){E.pulleyCheck(s);step(s,3.2)}break;
}}
for(const type of Object.values(E.IDS))test(type+' 3 real levels, score, invalid action loss and restart',()=>{for(let stage=1;stage<=3;stage++){
 const s=make(type,stage);solve(s);assert.equal(s.status,'won',type+' level '+stage);assert.equal(E.stats(s)[0],E.stats(s)[1]);assert(s.score>0);
 const dead=make(type,stage);fail(dead);assert.equal(dead.status,'lost',type+' mistakes stage '+stage);assert.equal(dead.misses,3);
 const replay=E.createGame(type,stage,12345,'en',0);assert.equal(replay.status,'ready');assert.equal(replay.score,0);E.start(replay);solve(replay);assert.equal(replay.status,'won');
}});
test('100 seeds × 3 stages have valid simple maze paths, no duplicated coordinates, unambiguous truth and solvable coin targets',()=>{for(let stage=1;stage<=3;stage++)for(let seed=0;seed<100;seed++){
 const m=make('lettermaze',stage,seed,'en');assert.equal(new Set(m.solution).size,m.solution.length);assert.equal(m.solution.map(i=>m.board[i]).join(''),m.word);for(let k=1;k<m.solution.length;k++)assert(E.neighbors(m.n,m.solution[k-1]).includes(m.solution[k]));
 const t=make('truth',stage,seed);assert.equal(t.options.filter(o=>t.clues.every(q=>o.indexOf(q.left)<o.indexOf(q.right))).length,1);
 const coin=make('coins',stage,seed);assert.equal(coin.solution.reduce((sum,n,i)=>sum+n*coin.denoms[i],0),coin.target);assert(coin.solution.every((n,i)=>n<=coin.available[i]));
 const c=make('coordinates',stage,seed);solve(c);assert.equal(new Set(c.points.map(p=>p.join())).size,c.goal);
}});
test('actual projectile moves and descends, pulley moves and settles rather than instant scoring',()=>{let r=make('ringtoss',3);let q=launchParams(r.peg);E.tossAim(r,q.a,q.p);E.tossLaunch(r);assert.equal(r.done,0);let x=r.flight.x,y=r.flight.y;E.tick(r,.1);assert(r.flight.x>x);assert(r.flight.y<y);while(r.flight)E.tick(r,.01);assert.equal(r.done,1);const p=make('pulley',3);E.tick(p,.1);assert(p.displacement>0);E.pulleyWeight(p,p.load/p.ratio);E.pulleyCheck(p);assert.equal(p.done,0);step(p,3);assert.equal(p.done,1)});
test('timeout loses all ten games, date seed is deterministic',()=>{for(let type of Object.values(E.IDS)){const s=make(type,1);step(s,s.duration+1,.1);assert.equal(s.status,'lost');assert.equal(E.dateSeed('2026-12-31'),E.dateSeed('2026-12-31'))}});
