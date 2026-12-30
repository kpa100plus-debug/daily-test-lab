// Original deterministic Group D mechanics. Rendering never mutates rules.
import {rng,shuffle,clamp,dateSeed} from './premium-third-engine.js';
export {dateSeed};
export const IDS={'game-069':'valves','game-073':'garden','game-074':'shelter','game-077':'power','game-078':'delivery','game-079':'reservoir','game-082':'keymaze','game-083':'platform','game-085':'levers','game-086':'trail'};
const range=n=>Array.from({length:n},(_,i)=>i),pick=(s,a)=>a[Math.floor(s.random()*a.length)],valid=(n,i)=>Number.isInteger(i)&&i>=0&&i<n;
export function start(s){if(s.status==='ready'){s.status='playing';s.events.push('start')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'};
const end=(s,win)=>{s.status=win?'won':'lost';s.events.push(win?'win':'lose')};
const reward=(s,amount=100)=>{s.score+=amount;s.events.push('hit')};
const miss=s=>{s.misses++;s.events.push('miss');if(s.misses>=3)end(s,false);return false};
const complete=s=>{s.done++;reward(s);if(s.done>=s.goal)end(s,true)};
const bounded=(s,n)=>{s.moves++;if(s.moves>n)end(s,false)};
const adj=(w,h,i)=>[i%w>0?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i<(h-1)*w?i+w:-1].filter(x=>x>=0);
export const gardenNeighbors=adj;
function newPower(s){const n=4+s.stage;const loads=range(n).map((_,i)=>({id:i,watts:2+Math.floor(s.random()*9),critical:i===0}));const subset=[0,...shuffle(range(n).slice(1),s.random).slice(0,1+s.stage)];s.loads=loads;s.capacity=subset.reduce((v,i)=>v+loads[i].watts,0);s.on=range(n).map(()=>false)}
function newDelivery(s){const n=3+s.stage;const coords=shuffle(range(9).filter(i=>i!==4),s.random).slice(0,n);let pos=4,t=0;s.jobs=coords.map((cell,i)=>{t+=distance(pos,cell)+1;pos=cell;return {cell,deadline:t+1+(i%2),id:i,done:false}});s.pos=4;s.clock=0;s.trip=null}
export const distance=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3));
function newLevers(s){let mask=0;const sequence=[];for(let i=0;i<s.goal;i++){let lever=pick(s,range(s.n));mask^=1<<lever;sequence.push(mask)}s.targets=sequence;s.mask=0;s.signal=0}
function trailOptions(s){const k=s.done;const safe={foodCost:1+(k%2),waterCost:1,foodGain:k%2,waterGain:1,artifact:1,label:pick(s,['spring','bridge','grove'])};const risky={foodCost:3,waterCost:2,foodGain:3,waterGain:0,artifact:0,label:'market'};const shortcut={foodCost:1,waterCost:4,foodGain:0,waterGain:1,artifact:2,label:'ridge'};s.options=shuffle([safe,risky,shortcut],s.random)}
export function createGame(type,stage=1,seed=Date.now(),locale='ko',base=0){
 stage=clamp(stage,1,3);const s={type,stage,locale,random:rng(seed+stage*1543),status:'ready',time:0,score:base,events:[],done:0,misses:0,moves:0,duration:100};
 switch(type){
 case 'valves':{s.n=2+(stage>1?1:0);s.goal=5+stage*2;s.parcels=range(s.goal).map(()=>1+Math.floor(s.random()*3));s.target=range(s.n).map(()=>0);s.parcels.forEach((v,i)=>s.target[i%s.n]+=v);s.target=shuffle(s.target,s.random);s.filled=range(s.n).map(()=>0);s.route=0;s.flow=null;s.duration=100;break}
 case 'garden':{s.w=stage===1?3:4;s.h=stage===3?4:3;s.goal=s.w*s.h;let palette=shuffle([0,1,2],s.random);s.solution=range(s.goal).map(i=>palette[(i%s.w+Math.floor(i/s.w))%3]);s.limit=range(3).map(v=>s.solution.filter(x=>x===v).length);s.board=range(s.goal).map(i=>i%(5-stage)===0?s.solution[i]:-1);s.fixed=s.board.map(x=>x>=0);s.done=s.board.filter(x=>x>=0).length;s.selected=s.board.findIndex(x=>x<0);s.duration=150;break}
 case 'shelter':{s.rooms=range(3+stage).map(i=>({kind:i%3,capacity:3+(i%2),used:0,animals:[]}));const animals=[];for(let i=0;i<s.rooms.length;i++){let a=1+Math.floor(s.random()*2);animals.push({kind:s.rooms[i].kind,size:a,id:animals.length});if(s.rooms[i].capacity-a>=1)animals.push({kind:s.rooms[i].kind,size:1,id:animals.length})}s.queue=shuffle(animals,s.random);s.goal=animals.length;s.duration=140;break}
 case 'power':s.goal=2+stage;s.duration=145;newPower(s);break;
 case 'delivery':s.goal=3+stage;s.duration=100;newDelivery(s);break;
 case 'reservoir':{const configs=[[3,5,4],[4,7,5],[5,8,6]];const[a,b,t]=configs[stage-1];s.caps=[a,b];s.volumes=[0,0];s.target=t;s.goal=t;s.limit=24+stage*3;s.duration=150;break}
 case 'keymaze':{s.w=4+stage;s.h=3;s.goal=stage+1;s.pos=0;s.keys=[];s.collected=[];s.open=[];s.board=range(s.actual=s.w*s.h).map(()=>({kind:'floor'}));let path=[];for(let y=0;y<s.h;y++){let row=range(s.w);if(y%2)row.reverse();for(const x of row)path.push(y*s.w+x)}s.path=path;s.board[path[0]]={kind:'start'};for(let i=0;i<stage;i++){s.board[path[2+i*3]]={kind:'key',color:i};s.board[path[3+i*3]]={kind:'door',color:i}}s.board[path.at(-1)]={kind:'exit'};s.links=new Set(path.slice(1).map((v,i)=>[v,path[i]].sort((a,b)=>a-b).join(':')));s.duration=140;break}
 case 'platform':s.goal=3+stage;s.pos=240;s.aim=240;s.level=0;s.flight=null;s.platforms=range(s.goal).map(i=>({x:100+Math.floor(s.random()*280),width:94-stage*10,speed:stage===1?0:(i%2?15:-15)*stage}));s.duration=110;break;
 case 'levers':s.n=3+stage;s.goal=4+stage;s.duration=110;newLevers(s);break;
 case 'trail':s.goal=5+stage;s.food=10+stage;s.water=10;s.artifacts=0;s.target=s.goal;s.duration=130;s.walk=null;trailOptions(s);break;
 default:throw Error('Unknown game '+type);
 }return s;
}
export function chooseValve(s,i){if(s.type!=='valves'||!active(s)||!valid(s.n,i)||s.flow)return false;s.route=i;return true}
export function releaseWater(s){if(s.type!=='valves'||!active(s)||s.flow)return false;s.flow={route:s.route,amount:s.parcels[s.done],elapsed:0};return true}
export function gardenSelect(s,i){if(s.type!=='garden'||!active(s)||!valid(s.goal,i)||s.fixed[i])return false;s.selected=i;return true}
export function gardenPlant(s,v){if(s.type!=='garden'||!active(s)||!valid(3,v)||s.selected<0||s.fixed[s.selected])return false;const i=s.selected;if(adj(s.w,s.h,i).some(j=>s.board[j]===v))return miss(s);if(s.board.filter((x,k)=>x===v&&k!==i).length>=s.limit[v])return miss(s);if(s.board[i]===v)return false;s.board[i]=v;s.done=s.board.filter(x=>x>=0).length;reward(s,30);if(s.done===s.goal)end(s,true);else s.selected=s.board.findIndex(x=>x<0);return true}
export function gardenClear(s){if(s.type!=='garden'||!active(s)||s.selected<0||s.fixed[s.selected])return false;s.board[s.selected]=-1;s.done=s.board.filter(x=>x>=0).length;return true}
export function shelterAssign(s,i){if(s.type!=='shelter'||!active(s)||!valid(s.rooms.length,i))return false;const a=s.queue[s.done],r=s.rooms[i];if(a.kind!==r.kind||a.size+r.used>r.capacity)return miss(s);r.used+=a.size;r.animals.push(a.id);complete(s);return true}
export function powerToggle(s,i){if(s.type!=='power'||!active(s)||!valid(s.loads.length,i))return false;s.on[i]=!s.on[i];return true}
export function powerSubmit(s){if(s.type!=='power'||!active(s))return false;const sum=s.loads.reduce((v,x,i)=>v+(s.on[i]?x.watts:0),0);if(sum!==s.capacity||!s.on[0])return miss(s);complete(s);if(s.status==='playing')newPower(s);return true}
export function deliveryChoose(s,i){if(s.type!=='delivery'||!active(s)||!valid(s.jobs.length,i)||s.trip||s.jobs[i].done)return false;const j=s.jobs[i],cost=distance(s.pos,j.cell)+1;s.trip={i,from:s.pos,to:j.cell,cost,elapsed:0};return true}
export function reservoirMove(s,kind,i){if(s.type!=='reservoir'||!active(s)||!valid(2,i))return false;const a=s.volumes,j=1-i;let old=a.join(',');if(kind==='fill')a[i]=s.caps[i];else if(kind==='empty')a[i]=0;else if(kind==='pour'){const n=Math.min(a[i],s.caps[j]-a[j]);a[i]-=n;a[j]+=n}else return false;if(old===a.join(','))return false;bounded(s,s.limit);if(s.status!=='playing')return false;reward(s,10);s.done=Math.max(0,...a.filter(v=>v<=s.target));if(a.includes(s.target)){s.done=s.target;reward(s,100);end(s,true)}return true}
export function keyMove(s,i){if(s.type!=='keymaze'||!active(s)||!valid(s.board.length,i))return false;if(!s.links.has([i,s.pos].sort((a,b)=>a-b).join(':')))return miss(s);const tile=s.board[i];if(tile.kind==='door'&&!s.open.includes(tile.color)){if(!s.keys.includes(tile.color))return miss(s);s.keys=s.keys.filter(x=>x!==tile.color);s.open.push(tile.color);reward(s,60)}s.pos=i;if(tile.kind==='key'&&!s.collected.includes(tile.color)){s.collected.push(tile.color);s.keys.push(tile.color);reward(s,50)}s.done=s.open.length;if(tile.kind==='exit'){if(s.open.length===s.stage){s.done=s.goal;reward(s,150);end(s,true)}else return miss(s)}return true}
export function aimPlatform(s,x){if(s.type!=='platform'||!active(s)||s.flight||!Number.isFinite(x))return false;s.aim=clamp(x,50,430);return true}
export function jumpPlatform(s){if(s.type!=='platform'||!active(s)||s.flight)return false;s.flight={from:s.pos,to:s.aim,elapsed:0};return true}
export function platformX(s){const p=s.platforms[Math.min(s.level,s.platforms.length-1)];return p.x+Math.sin(s.time*.8+s.level)*p.speed}
export function leverToggle(s,i){if(s.type!=='levers'||!active(s)||!valid(s.n,i)||s.signal)return false;s.mask^=1<<i;return true}
export function leverSend(s){if(s.type!=='levers'||!active(s)||s.signal)return false;s.signal=.35;return true}
export function trailChoose(s,i){if(s.type!=='trail'||!active(s)||!valid(s.options.length,i)||s.walk)return false;const p=s.options[i];if(s.food<p.foodCost||s.water<p.waterCost)return miss(s);s.food-=p.foodCost;s.water-=p.waterCost;s.walk={i,elapsed:0};return true}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.1);s.time+=dt;if(s.time>=s.duration){end(s,false);return}
 switch(s.type){
 case 'valves':if(s.flow){s.flow.elapsed+=dt;if(s.flow.elapsed>=.55){const{route,amount}=s.flow;s.flow=null;if(s.filled[route]+amount>s.target[route]){end(s,false);break}s.filled[route]+=amount;complete(s)}}break;
 case 'delivery':if(s.trip){s.trip.elapsed+=dt;if(s.trip.elapsed>=.55){let j=s.jobs[s.trip.i];s.clock+=s.trip.cost;s.pos=j.cell;s.trip=null;if(s.clock>j.deadline){end(s,false);break}j.done=true;complete(s)}}break;
 case 'platform':if(s.flight){s.flight.elapsed+=dt;if(s.flight.elapsed>=.75){const f=s.flight,p=s.platforms[s.level],x=platformX(s);s.flight=null;if(Math.abs(f.to-x)>p.width/2){miss(s);break}s.pos=f.to;s.level++;complete(s)}}break;
 case 'levers':if(s.signal){s.signal=Math.max(0,s.signal-dt);if(s.signal===0){if(s.mask!==s.targets[s.done])miss(s);else complete(s)}}break;
 case 'trail':if(s.walk){s.walk.elapsed+=dt;if(s.walk.elapsed>=.6){const p=s.options[s.walk.i];s.walk=null;s.food=Math.min(15,s.food+p.foodGain);s.water=Math.min(15,s.water+p.waterGain);s.artifacts+=p.artifact;s.done++;reward(s,50+p.artifact*20);if(s.done>=s.goal){end(s,s.artifacts>=s.target);break}trailOptions(s)}}break;
 }}
export function stats(s){return [s.done,s.goal,s.type==='reservoir'?Math.max(0,s.limit-s.moves):s.type==='trail'?s.food+s.water:3-s.misses]}
