import test from 'node:test';import assert from 'node:assert/strict';import * as E from '../src/site/assets/js/premium-eleventh-engine.js';
const make=(type,stage=1,seed=5448)=>{let s=E.createGame(type,stage,seed,'ko');E.start(s);return s};const step=(s,n)=>{for(let i=0;i<Math.ceil(n/.025)&&s.status==='playing';i++)E.tick(s,.025)};const dirTo=(s,a,b)=>[0,1,2,3].find(d=>E.neighbor(s.n,a,d)===b);
function wallPath(s){const q=[s.player],prev=new Map([[s.player,null]]);while(q.length){let i=q.shift();if(i===s.exit)break;for(let d=0;d<4;d++){let j=E.neighbor(s.n,i,d);if(j>=0&&!s.walls.includes(j)&&!prev.has(j)){prev.set(j,[i,d]);q.push(j)}}}let out=[],i=s.exit;while(i!==s.player){let [j,d]=prev.get(i);out.unshift(d);i=j}return out}
function solve(s){switch(s.type){
case'lanternpath':{const p=E.mazePath(s,s.player,s.exit);for(let i=1;i<p.length;i++)E.lanternMove(s,dirTo(s,p[i-1],p[i]));break}
case'movingwalls':for(const d of wallPath(s)){let j=E.neighbor(s.n,s.player,d);while(s.status==='playing'&&!E.gateOpen(s,j))E.tick(s,.05);E.wallMove(s,d)}break;
case'portaljump':for(const d of E.portalPath(s))E.portalMove(s,d);assert(s.travel>=1);break;
case'compass':while(s.status==='playing')E.compassChoose(s,s.answer);break;
case'ribbon':for(let i=0;i<5000&&s.status==='playing';i++){E.ribbonSet(s,E.ribbonY(s,s.x+10));E.tick(s,.025)}break;
case'colorloop':for(let k=0;k<3;k++)while(!s.board.slice(k*4,k*4+4).every((v,i)=>v===s.target[k*4+i])&&s.status==='playing')E.loopTurn(s,k);break;
case'beatshape':step(s,s.revealUntil+.1);while(s.status==='playing'){while(s.status==='playing'&&s.time<s.answerAt-.1)E.tick(s,.025);E.beatChoose(s,s.sequence[s.done])}break;
case'bilateral':for(let i=0;i<12000&&s.status==='playing';i++){for(const [k,p,c,l]of [[0,s.phaseA,s.centerA,s.lockA],[1,s.phaseB,s.centerB,s.lockB]])if(!l&&Math.abs(((p-c+540)%360)-180)<7)E.bilateralTap(s,k);E.tick(s,.025)}break;
case'bitparity':for(const k of s.operations)if(s.status==='playing')E.parityToggle(s,k);break;
case'colorblend':while(s.status==='playing'){for(let i=0;i<3;i++)E.blendSet(s,i,s.target[i]);E.blendCheck(s)}break}}
for(const t of Object.values(E.IDS))test(t+' all three deterministic stages, losses and base score isolation',()=>{for(let stage=1;stage<=3;stage++){const s=make(t,stage);solve(s);assert.equal(s.status,'won',t+' stage '+stage);assert(s.score>0);assert.equal(E.stats(s)[0],E.stats(s)[1]);let fail=make(t,stage);step(fail,fail.duration+1);assert.equal(fail.status,'lost');assert.equal(E.createGame(t,stage,5448,'en',90).score,90)}});
test('all dynamic gate maps necessarily use gates and all portals are connected',()=>{for(let n=1;n<=3;n++){const w=make('movingwalls',n);let path=wallPath(w),p=w.player,used=[];for(const d of path){p=E.neighbor(w.n,p,d);if(w.gates.includes(p))used.push(p)}assert.equal(used.length,2);for(let k=0;k<9;k++){const s=make('portaljump',n,k);assert(E.portalPath(s).length);solve(s);assert.equal(s.status,'won')}}});
