// Ten distinct arcade mechanisms; all gameplay is deterministic state, not animation-only.
import {rng,shuffle,clamp,dateSeed} from './premium-third-engine.js';
export {dateSeed};
export const IDS={'game-004':'duet','game-007':'switch','game-009':'orbit','game-010':'sprint','game-016':'gardenpattern','game-017':'rings','game-018':'flood','game-020':'stroke','game-022':'flashdigits','game-023':'missing'};
const dirs=[[-1,0],[1,0],[0,-1],[0,1]],pick=(s,a)=>a[Math.floor(s.random()*a.length)],seq=(n)=>Array.from({length:n},(_,i)=>i);
const valid=(n,a)=>Number.isInteger(a)&&a>=0&&a<n;
export function start(s){if(s.status==='ready'){s.status='playing';s.events.push('start')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'},end=(s,win)=>{s.status=win?'won':'lost';s.events.push(win?'win':'lose')},hit=(s,n=100)=>{s.score+=n;s.events.push('hit')},miss=s=>{s.misses++;s.events.push('miss');if(s.misses>=3)end(s,false)},complete=s=>{s.done++;hit(s);if(s.done>=s.goal)end(s,true)};
const newSwitch=s=>{s.lane=Math.floor(s.random()*3);s.x=-30;s.switched=false};
const spawnSprint=s=>{s.target=pick(s,seq(12).filter(i=>i!==s.target));s.deadline=s.time+[1.55,1.25,1][s.stage-1]};
const flower=['🌷','🌻','🌿','🌸','🍄','🪻'];
const props=['lamp','book','camera','globe','clock','bird','teapot','guitar','hat','plant','radio','vase'];
const newMissing=s=>{s.objects=shuffle(props,s.random).slice(0,4+s.stage);s.answer=pick(s,s.objects);s.options=shuffle([s.answer,...shuffle(props.filter(x=>!s.objects.includes(x)),s.random).slice(0,3)],s.random);s.revealUntil=s.time+3.1-.35*s.stage;s.phase='show'};
const neighbors=(n,i)=>dirs.map(([dx,dy])=>[i%n+dx,Math.floor(i/n)+dy]).filter(([x,y])=>x>=0&&x<n&&y>=0&&y<n).map(([x,y])=>y*n+x);
export function connected(board,n,i){const color=board[i],seen=new Set([i]),q=[i];while(q.length){for(const j of neighbors(n,q.pop()))if(board[j]===color&&!seen.has(j)){seen.add(j);q.push(j)}}return [...seen]}
export function createGame(type,stage=1,seed=Date.now(),locale='ko',base=0){stage=clamp(stage,1,3);const s={type,stage,locale,random:rng(seed+stage*733),status:'ready',time:0,score:base,events:[],done:0,misses:0};
switch(type){
case 'duet':Object.assign(s,{goal:8+stage*4,side:0,deadline:1.6,streak:0,duration:40});break;
case 'switch':Object.assign(s,{goal:5+stage,speed:80+stage*24,selected:1,duration:60});newSwitch(s);break;
case 'orbit':Object.assign(s,{goal:4+stage,angle:0,target:pick(s,seq(12))*30,omega:95+stage*35,tolerance:26-stage*4,duration:70});break;
case 'sprint':Object.assign(s,{goal:6+stage*3,target:-1,duration:60});spawnSprint(s);break;
case 'gardenpattern':{s.n=4;s.goal=8+stage;s.pattern=seq(3+stage).map(()=>pick(s,flower));s.board=Array(s.goal).fill(null);s.index=0;s.duration=100;break;}
case 'rings':{s.goal=3;s.rings=seq(3).map(i=>({offset:1+Math.floor(s.random()*7),angle:0,step:45,radius:70+i*28}));s.duration=120;break;}
case 'flood':{s.n=4+stage;s.colors=4+Math.floor(stage/2);s.board=seq(s.n*s.n).map(()=>Math.floor(s.random()*s.colors));s.goal=s.board.length;s.moves=0;s.limit=[15,20,25][stage-1];s.duration=130;break;}
case 'stroke':{s.n=4+stage;s.goal=s.n*s.n;s.path=[0];s.board=seq(s.goal).map(i=>Math.floor(i/s.n)%2===0?i+1:Math.floor(i/s.n)*s.n+s.n-(i%s.n));s.duration=135;s.visited=new Set([0]);break;}
case 'flashdigits':{s.goal=3+stage;s.digits=seq(s.goal).map(()=>Math.floor(s.random()*10));s.input=[];s.revealUntil=2.5;s.phase='show';s.duration=70;break;}
case 'missing':s.goal=3+stage;s.duration=100;newMissing(s);break;
default:throw Error('Unknown game '+type)}return s}
export function duetTap(s,side){if(s.type!=='duet'||!active(s))return false;if(side!==s.side){miss(s);return false}s.side^=1;s.streak++;s.deadline=s.time+[1.6,1.3,1.0][s.stage-1];complete(s);return true}
export function switchLane(s,lane){if(s.type!=='switch'||!valid(3,lane)||!active(s))return false;s.selected=lane;return true}
export function orbitTap(s){if(s.type!=='orbit'||!active(s))return false;const d=Math.abs(((s.angle-s.target+540)%360)-180);if(d>s.tolerance){miss(s);return false}complete(s);s.target=(s.target+90+Math.floor(s.random()*6)*30)%360;return true}
export function sprintTap(s,i){if(s.type!=='sprint'||!active(s))return false;if(i!==s.target){miss(s);return false}complete(s);spawnSprint(s);return true}
export function patternPlace(s,f){if(s.type!=='gardenpattern'||!flower.includes(f)||!active(s))return false;if(f!==s.pattern[s.index%s.pattern.length]){miss(s);return false}s.board[s.index++]=f;complete(s);return true}
export function ringRotate(s,i){if(s.type!=='rings'||!valid(3,i)||!active(s))return false;s.rings[i].angle=(s.rings[i].angle+1)%8;s.done=s.rings.filter(x=>x.angle===x.offset).length;hit(s,10);if(s.done===3)end(s,true);return true}
export function floodChoose(s,color){if(s.type!=='flood'||!valid(s.colors,color)||!active(s)||s.board[0]===color)return false;const group=connected(s.board,s.n,0);for(const i of group)s.board[i]=color;s.moves++;s.done=connected(s.board,s.n,0).length;hit(s,Math.max(1,s.done-group.length)*9);if(s.done===s.goal)end(s,true);else if(s.moves>=s.limit)end(s,false);return true}
export function strokeTap(s,i){if(s.type!=='stroke'||!active(s)||!valid(s.goal,i))return false;const cur=s.path.at(-1);if(s.visited.has(i)||!neighbors(s.n,cur).includes(i)||s.board[i]!==s.board[cur]+1){miss(s);return false}s.path.push(i);s.visited.add(i);s.done=s.path.length;hit(s,15);if(s.done===s.goal)end(s,true);return true}
export function digitTap(s,n){if(s.type!=='flashdigits'||!active(s)||s.phase!=='recall'||!valid(10,n))return false;const i=s.input.length;if(n!==s.digits[i]){miss(s);return false}s.input.push(n);complete(s);return true}
export function missingTap(s,p){if(s.type!=='missing'||!active(s)||s.phase==='show'||!s.options.includes(p))return false;if(p!==s.answer){miss(s);return false}complete(s);if(s.status==='playing')newMissing(s);return true}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.1);s.time+=dt;if(s.time>=s.duration){end(s,false);return}
switch(s.type){case 'duet':if(s.time>=s.deadline){miss(s);s.deadline=s.time+1.5}break;
case 'switch':s.x+=dt*s.speed;if(s.x>=430){if(s.selected===s.lane)complete(s);else miss(s);if(s.status==='playing')newSwitch(s)}break;
case 'orbit':s.angle=(s.angle+dt*s.omega)%360;break;
case 'sprint':if(s.time>=s.deadline){miss(s);spawnSprint(s)}break;
case 'flashdigits':if(s.time>=s.revealUntil)s.phase='recall';break;
case 'missing':if(s.time>=s.revealUntil)s.phase='recall';break}}
export function stats(s){return [s.done,s.goal,s.type==='flood'?s.limit-s.moves:3-s.misses]}
export {flower,props,neighbors};
