import test from 'node:test';import assert from 'node:assert/strict';import * as E from '../src/site/assets/js/premium-seventh-engine.js';
const advance=(s,sec)=>{for(let k=0;k<Math.ceil(sec/.05)&&s.status==='playing';k++)E.tick(s,.05)};
const make=(type,stage=1,seed=12345)=>{let s=E.createGame(type,stage,seed,'ko');E.start(s);return s};
function solve(s){switch(s.type){
case'duet':while(s.status==='playing')E.duetTap(s,s.side);break;
case'switch':for(let k=0;k<3000&&s.status==='playing';k++){E.switchLane(s,s.lane);E.tick(s,.05)}break;
case'orbit':for(let k=0;k<3000&&s.status==='playing';k++){const d=Math.abs(((s.angle-s.target+540)%360)-180);if(d<=s.tolerance*.8)E.orbitTap(s);E.tick(s,.02)}break;
case'sprint':while(s.status==='playing')E.sprintTap(s,s.target);break;
case'gardenpattern':while(s.status==='playing')E.patternPlace(s,s.pattern[s.index%s.pattern.length]);break;
case'rings':for(let i=0;i<3;i++)while(s.rings[i].angle!==s.rings[i].offset)E.ringRotate(s,i);break;
case'flood':while(s.status==='playing'){let best=-1,bestN=-1;for(let c=0;c<s.colors;c++){if(c===s.board[0])continue;let b=[...s.board];for(const i of E.connected(b,s.n,0))b[i]=c;const n=E.connected(b,s.n,0).length;if(n>bestN){best=c;bestN=n}}E.floodChoose(s,best)}break;
case'stroke':for(let i=2;i<=s.goal;i++)E.strokeTap(s,s.board.indexOf(i));break;
case'flashdigits':advance(s,3);for(const n of s.digits)E.digitTap(s,n);break;
case'missing':while(s.status==='playing'){advance(s,3);E.missingTap(s,s.answer)}break;}}
for(const type of Object.values(E.IDS))test(type+' real three levels with score, actual loss, restart',()=>{for(let stage=1;stage<=3;stage++){let s=make(type,stage);solve(s);assert.equal(s.status,'won',type+' stage '+stage);assert(s.score>0);assert.equal(E.stats(s)[0],E.stats(s)[1]);let lost=make(type,stage);advance(lost,lost.duration+1);assert.equal(lost.status,'lost');let restart=E.createGame(type,stage,12345,'en',0);assert.equal(restart.score,0);assert.equal(restart.status,'ready')}});
test('flood layouts have solvable move budgets across 90 stage/seed combinations',()=>{for(let stage=1;stage<=3;stage++)for(let seed=0;seed<30;seed++){let s=make('flood',stage,seed);solve(s);assert.equal(s.status,'won',stage+'/'+seed)}});
