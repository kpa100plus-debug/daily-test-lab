// Distinct navigation, movement, timing and visual logic. No music recordings.
import {rng,shuffle,clamp,dateSeed} from './premium-third-engine.js';
export {dateSeed};
export const IDS={'game-087':'lanternpath','game-088':'movingwalls','game-089':'portaljump','game-090':'compass','game-094':'ribbon','game-095':'colorloop','game-096':'beatshape','game-097':'bilateral','game-099':'bitparity','game-100':'colorblend'};
const seq=n=>Array.from({length:n},(_,i)=>i),pick=(s,a)=>a[Math.floor(s.random()*a.length)],dirs=[[0,-1],[1,0],[0,1],[-1,0]],valid=(n,i)=>Number.isInteger(i)&&i>=0&&i<n;
export function start(s){if(s.status==='ready'){s.status='playing';s.events.push('start')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'},end=(s,w)=>{if(s.status==='playing'){s.status=w?'won':'lost';s.events.push(w?'win':'lose')}},miss=s=>{s.misses++;s.events.push('miss');if(s.misses>=3)end(s,false);return false},hit=(s,n=100)=>{s.score+=n;s.events.push('hit')},complete=s=>{s.done++;hit(s);if(s.done>=s.goal)end(s,true);return true};
export function neighbor(n,i,d){const [dx,dy]=dirs[d]||[0,0],x=i%n+dx,y=Math.floor(i/n)+dy;return x>=0&&y>=0&&x<n&&y<n?y*n+x:-1}
const distance=(n,a,b)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n));
function maze(s){const n=s.n;let edges=Array.from({length:n*n},()=>[]),seen=new Set([0]),stack=[0];while(stack.length){const i=stack.at(-1),options=seq(4).map(d=>neighbor(n,i,d)).filter(j=>j>=0&&!seen.has(j));if(!options.length){stack.pop();continue}const j=pick(s,options);edges[i].push(j);edges[j].push(i);seen.add(j);stack.push(j)}return edges}
export function mazePath(s,a,b){const q=[a],prev=new Map([[a,-1]]);while(q.length){let i=q.shift();if(i===b)break;for(let j of s.edges[i])if(!prev.has(j)){prev.set(j,i);q.push(j)}}if(!prev.has(b))return[];let path=[b];while(path[0]!==a)path.unshift(prev.get(path[0]));return path}
export function gateOpen(s,i){return !s.gates.includes(i)||Math.floor((s.time+s.gates.indexOf(i)*.7)/(1.6-s.stage*.15))%2===0}
const portalLayouts=[{n:5,wall:[2,7,12,17,22],pairs:[[11,13]],start:0,exit:24},{n:6,wall:[2,8,14,20,26,32,3,9,15,21,27,33],pairs:[[7,16],[19,28]],start:0,exit:35},{n:7,wall:[2,9,16,23,30,37,44,4,11,18,25,32,39,46],pairs:[[8,10],[24,26]],start:0,exit:48}];
export function portalNext(s,i,d){let j=neighbor(s.n,i,d);if(j<0||s.walls.includes(j))return -1;let p=s.pairs.find(a=>a.includes(j));return p?p.find(x=>x!==j):j}
export function portalPath(s){const q=[s.player],prev=new Map([[s.player,null]]);while(q.length){let i=q.shift();if(i===s.exit)break;for(let d=0;d<4;d++){let j=portalNext(s,i,d);if(j>=0&&!prev.has(j)){prev.set(j,[i,d]);q.push(j)}}}if(!prev.has(s.exit))return[];let out=[],i=s.exit;while(i!==s.player){let [j,d]=prev.get(i);out.unshift(d);i=j}return out}
function newBearing(s){let heading=Math.floor(s.random()*4),turn=pick(s,[-1,1,2,0]);s.heading=heading;s.turn=turn;s.answer=(heading+turn+4)%4;s.options=seq(4)}
export function ribbonY(s,x){return 160+Math.sin(x*.014+s.phase)*[62,78,90][s.stage-1]+Math.sin(x*.025-s.phase*.65)*19}
const loopRotate=(a,k)=>{const i=k*4,x=a[i+3];for(let j=i+3;j>i;j--)a[j]=a[j-1];a[i]=x};
const makeBeat=s=>{s.sequence=seq(4+s.stage).map(()=>Math.floor(s.random()*4));s.input=[];s.revealUntil=s.time+s.sequence.length*.64+.4;s.phase='show'};
const newBilateral=s=>{s.phaseA=s.random()*360;s.phaseB=s.random()*360;s.lockA=false;s.lockB=false;s.centerA=pick(s,seq(8))*45;s.centerB=pick(s,seq(8))*45;s.lockDeadline=0};
const angular=(a,b)=>Math.abs(((a-b+540)%360)-180);
const bitApply=(a,n,k)=>{if(k<n)for(let x=0;x<n;x++)a[k*n+x]^=1;else for(let y=0;y<n;y++)a[y*n+k-n]^=1};
function newBlend(s){s.target=seq(3).map(()=>pick(s,[0,1,2,3]));if(s.target.every(x=>x===0))s.target[0]=2;s.mix=[0,0,0]}
export function createGame(type,stage=1,seed=Date.now(),locale='ko',base=0){stage=clamp(stage,1,3);const s={type,stage,locale,random:rng(seed+stage*12497),status:'ready',time:0,score:base,events:[],done:0,misses:0,duration:120};switch(type){
case'lanternpath':s.n=5+stage;s.edges=maze(s);s.player=0;s.exit=s.n*s.n-1;s.goal=1;s.visited=[0];s.moves=0;s.limit=s.n*s.n*3;break;
case'movingwalls':{s.n=6+stage;s.player=0;s.exit=s.n*s.n-1;s.gates=[s.n+2,(s.n-2)*s.n+s.n-3];s.goal=1;s.walls=[];for(let y=0;y<s.n;y++)for(const x of [2,s.n-3]){const i=y*s.n+x;if(!s.gates.includes(i))s.walls.push(i)}s.duration=100;break}
case'portaljump':{const p=portalLayouts[stage-1];Object.assign(s,{n:p.n,player:p.start,exit:p.exit,walls:[...p.wall],pairs:p.pairs.map(a=>[...a]),goal:1,duration:105,travel:0});break}
case'compass':s.goal=4+stage;s.duration=100;newBearing(s);break;
case'ribbon':Object.assign(s,{goal:6+stage,x:0,y:160,targetY:160,phase:s.random()*6.28,speed:74+stage*14,good:0,health:100,duration:65});break;
case'colorloop':{s.goal=3;s.target=seq(12).map(i=>(i+Math.floor(i/4))%4);s.board=[...s.target];for(let k=0;k<3;k++)for(let j=0;j<1+Math.floor(s.random()*3);j++)loopRotate(s.board,k);s.duration=110-stage*10;break}
case'beatshape':s.goal=4+stage;s.duration=100;makeBeat(s);break;
case'bilateral':s.goal=3+stage;s.duration=95;s.speedA=90+stage*18;s.speedB=118+stage*19;newBilateral(s);break;
case'bitparity':{s.n=3+stage;s.goal=s.n*s.n;s.target=seq(s.goal).map(()=>Math.floor(s.random()*2));s.board=[...s.target];s.operations=shuffle(seq(2*s.n),s.random).slice(0,3+stage);for(const k of s.operations)bitApply(s.board,s.n,k);if(s.board.every((v,i)=>v===s.target[i])){bitApply(s.board,s.n,0);s.operations.push(0)}s.duration=135;s.done=s.board.filter((v,i)=>v===s.target[i]).length;break}
case'colorblend':s.goal=3+stage;s.duration=120;newBlend(s);break;
default:throw Error('Unknown '+type)}return s}
export function lanternMove(s,d){if(s.type!=='lanternpath'||!active(s)||!valid(4,d))return false;const j=neighbor(s.n,s.player,d);if(j<0||!s.edges[s.player].includes(j))return miss(s);s.player=j;s.visited.push(j);s.moves++;hit(s,5);if(j===s.exit)complete(s);else if(s.moves>=s.limit)end(s,false);return true}
export function wallMove(s,d){if(s.type!=='movingwalls'||!valid(4,d)||!active(s))return false;const j=neighbor(s.n,s.player,d);if(j<0||s.walls.includes(j)||!gateOpen(s,j))return miss(s);s.player=j;hit(s,8);if(j===s.exit)complete(s);return true}
export function portalMove(s,d){if(s.type!=='portaljump'||!valid(4,d)||!active(s))return false;const j=portalNext(s,s.player,d);if(j<0)return miss(s);if(distance(s.n,j,s.player)>1)s.travel++;s.player=j;hit(s,8);if(j===s.exit)complete(s);return true}
export function compassChoose(s,d){if(s.type!=='compass'||!valid(4,d)||!active(s))return false;if(d!==s.answer)return miss(s);complete(s);if(s.status==='playing')newBearing(s);return true}
export function ribbonSet(s,y){if(s.type!=='ribbon'||!active(s)||!Number.isFinite(y))return false;s.targetY=clamp(y,12,308);return true}
export function loopTurn(s,k){if(s.type!=='colorloop'||!valid(3,k)||!active(s))return false;loopRotate(s.board,k);s.done=seq(3).filter(j=>s.board.slice(j*4,j*4+4).every((v,i)=>v===s.target[j*4+i])).length;hit(s,20);if(s.done===s.goal)end(s,true);return true}
export function beatChoose(s,k){if(s.type!=='beatshape'||!valid(4,k)||!active(s)||s.phase!=='answer')return false;if(Math.abs(s.time-s.answerAt)>.35||k!==s.sequence[s.done]){s.answerAt=s.time+1.1;return miss(s)}s.input.push(k);s.answerAt=s.time+1.1;return complete(s)}
export function bilateralTap(s,k){if(s.type!=='bilateral'||!valid(2,k)||!active(s))return false;const [a,c,l]=k===0?['phaseA','centerA','lockA']:['phaseB','centerB','lockB'];if(s[l])return false;if(angular(s[a],s[c])>27-s.stage*4){s.lockA=s.lockB=false;return miss(s)}s[l]=true;if(s.lockA&&s.lockB){complete(s);if(s.status==='playing')newBilateral(s)}else s.lockDeadline=s.time+4;return true}
export function parityToggle(s,k){if(s.type!=='bitparity'||!valid(2*s.n,k)||!active(s))return false;bitApply(s.board,s.n,k);s.done=s.board.filter((v,i)=>v===s.target[i]).length;hit(s,7);if(s.done===s.goal)end(s,true);return true}
export function blendSet(s,i,v){if(s.type!=='colorblend'||!valid(3,i)||!valid(4,v)||!active(s))return false;s.mix[i]=v;return true}
export function blendCheck(s){if(s.type!=='colorblend'||!active(s))return false;if(!s.mix.every((v,i)=>v===s.target[i]))return miss(s);complete(s);if(s.status==='playing')newBlend(s);return true}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.1);s.time+=dt;if(s.time>=s.duration){end(s,false);return}
if(s.type==='ribbon'){s.x+=s.speed*dt;s.phase+=dt*.14;s.y+=(s.targetY-s.y)*Math.min(1,dt*11);const target=ribbonY(s,s.x),error=Math.abs(target-s.y),tolerance=[41,34,29][s.stage-1];if(error<=tolerance){s.good+=dt;s.health=Math.min(100,s.health+dt*9);if(s.good>=1.25){s.good-=1.25;complete(s)}}else s.health-=dt*23;if(s.health<=0)end(s,false)}
else if(s.type==='beatshape'){if(s.phase==='show'&&s.time>=s.revealUntil){s.phase='answer';s.answerAt=s.time+1.1}else if(s.phase==='answer'&&s.time>s.answerAt+.35){miss(s);s.answerAt=s.time+1.1}}
else if(s.type==='bilateral'){if(!s.lockA)s.phaseA=(s.phaseA+s.speedA*dt)%360;if(!s.lockB)s.phaseB=(s.phaseB-s.speedB*dt+360)%360;if((s.lockA||s.lockB)&&s.time>s.lockDeadline){s.lockA=s.lockB=false;miss(s)}}
}
export function stats(s){return[s.done,s.goal,s.type==='ribbon'?Math.max(0,Math.ceil(s.health)):3-s.misses]}
