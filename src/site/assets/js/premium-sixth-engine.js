// Ten additional distinct games: language context, number patterns, fractions,
// market change, probability, magnet motion, glider, weighted path, packing, code.
import {rng,shuffle,clamp,dateSeed} from './premium-third-engine.js';
export {dateSeed};
export const IDS={'game-047':'context','game-051':'sequence','game-056':'fraction','game-058':'market','game-060':'chance','game-064':'magnet','game-067':'glider','game-072':'route','game-080':'pack','game-091':'code'};
const W=480,H=320;
const pick=(s,a)=>a[Math.floor(s.random()*a.length)],ids=(s,n)=>shuffle(Array.from({length:n},(_,i)=>i),s.random),valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const event=(s,k)=>s.events.push(k);
export function start(s){if(s.status==='ready'){s.status='playing';event(s,'start')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'};
const end=(s,w)=>{if(s.status==='playing'){s.status=w?'won':'lost';event(s,w?'win':'lose')}};
const miss=s=>{s.misses++;event(s,'miss');if(s.misses>=3)end(s,false)};
const add=(s,n)=>{s.score+=n;event(s,'hit')};
const contextItems={
 ko:[['비가 내려서 우산을 ___.','폈어요',['먹었어요','잠갔어요','구웠어요']],['책을 빌리러 ___에 갔어요.','도서관',['수영장','우체국','주유소']],['늦지 않으려면 지금 ___ 해야 해요.','출발',['휴식','낮잠','요리']],['정원에 핀 꽃에서 달콤한 ___가 나요.','향기',['소리','먼지','그림자']],['기차표를 사고 ___에서 기다렸어요.','승강장',['시장','극장','교실']],['목이 말라 시원한 물을 ___.','마셨어요',['입었어요','읽었어요','보았어요']],['어두운 방에서는 ___을 켜요.','등불',['책','가방','신발']],['따뜻한 외투를 입고 눈 오는 길을 ___.','걸었어요',['접었어요','섞었어요','재웠어요']],['작은 씨앗에 물을 주니 ___이 났어요.','싹',['얼음','모래','그늘']],['요리를 만들기 전에 손을 깨끗이 ___.','씻어요',['찢어요','굽어요','붙여요']]],
 en:[['It began raining, so I opened my ___.','umbrella',['notebook','window','wallet']],['She borrowed a book from the ___.','library',['garage','airport','bakery']],['To avoid being late, we should ___ now.','leave',['sleep','paint','stop']],['The flower has a sweet ___.','scent',['sound','shadow','price']],['We bought tickets and waited on the ___.','platform',['kitchen','garden','bed']],['I was thirsty, so I ___ water.','drank',['wore','read','folded']],['When the room is dark, turn on the ___.','lamp',['book','bag','shoe']],['We put on warm coats and ___ through the snow.','walked',['folded','mixed','boiled']],['Water the tiny seed and a ___ will grow.','sprout',['stone','shadow','cloud']],['Before cooking, ___ your hands.','wash',['fold','draw','freeze']]]
};
const products=[['bread','rice',1800,2600],['tea','milk',1300,2200],['apple','grape',900,1600],['cake','cookie',2400,1100],['juice','coffee',1800,2500],['pear','orange',1200,1500]];
const packNames=['bottle','camera','blanket','book','sandwich','lantern','umbrella','binoculars','map','fruit'];
const codeMarks=['◆','●','▲','■','✦','✚'];
const initializers={
 context(s){s.goal=3+s.stage;s.done=0;s.misses=0;s.duration=110;s.items=shuffle(contextItems[s.locale]||contextItems.en,s.random).slice(0,s.goal);newContext(s)},
 sequence(s){s.goal=3+s.stage;s.done=0;s.misses=0;s.duration=100;newSequence(s)},
 fraction(s){s.goal=2+s.stage;s.done=0;s.misses=0;s.duration=100;newFraction(s)},
 market(s){s.goal=2+s.stage;s.done=0;s.misses=0;s.duration=120;newMarket(s)},
 chance(s){s.goal=3+s.stage;s.done=0;s.misses=0;s.duration=100;newChance(s)},
 magnet(s){s.ball={x:48,y:160,vx:0,vy:0};s.magnet={x:110,y:160};s.polarity=1;s.keys={};s.gates=[[[160,90],[300,90],[430,160]],[[140,230],[260,230],[360,120],[430,160]],[[120,70],[220,70],[300,240],[420,240],[430,160]]][s.stage-1];s.hazards=[[[235,210,22]],[[190,90,22],[315,270,20]],[[170,170,24],[360,150,23],[390,65,18]]][s.stage-1];s.gate=0;s.lives=3;s.invincible=0;s.duration=55},
 glider(s){s.y=160;s.vy=0;s.targetY=160;s.lean=0;s.distance=0;s.velocity=100+s.stage*20;s.rings=[];let y=160;for(let j=0;j<4+s.stage;j++){y=clamp(y+(s.random()-.5)*170,66,254);s.rings.push({x:225+j*154,y,done:false,hit:false})}s.hits=0;s.misses=0;s.duration=30},
 route(s){s.nodes=[[52,162],[150,64],[153,250],[268,92],[270,238],[386,65],[425,162],[382,265]].slice(0,s.stage===1?7:8);s.goal=6;let pairs=[[0,1],[0,2],[1,2],[1,3],[1,4],[2,4],[3,4],[3,5],[3,6],[4,6],[5,6]];if(s.stage>1)pairs.push([4,7],[7,6],[2,7]);s.edges=pairs.map(([a,b],id)=>({id,a,b,cost:1+Math.floor(s.random()*(5+s.stage))}));s.current=0;s.path=[0];s.cost=0;s.budget=shortestRoute(s.nodes.length,s.edges,0,s.goal).cost;s.duration=100;s.misses=0},
 pack(s){let n=6+s.stage;s.items=shuffle(packNames,s.random).slice(0,n).map((name,i)=>({id:i,name,weight:1+Math.floor(s.random()*5),value:2+Math.floor(s.random()*9)}));s.capacity=8+s.stage*3;s.goal=bestPacking(s.items,s.capacity).value;s.selected=[];s.misses=0;s.duration=120},
 code(s){s.len=s.stage===1?3:4;s.symbols=codeMarks.slice(0,s.stage===1?5:6);s.secret=s.stage===3?Array.from({length:s.len},()=>pick(s,s.symbols)):shuffle(s.symbols,s.random).slice(0,s.len);s.guess=Array(s.len).fill(null);s.selected=0;s.history=[];s.limit=[8,9,10][s.stage-1];s.duration=150}
};
export function createGame(type,stage=1,seed=Date.now(),locale='ko',base=0){if(!initializers[type])throw Error('unknown game');stage=clamp(stage,1,3);const s={type,stage,seed,locale:locale==='ko'?'ko':'en',status:'ready',random:rng(seed+stage*7919),score:base,baseScore:base,time:0,events:[]};initializers[type](s);return s}
function newContext(s){const [sentence,answer,wrong]=s.items[s.done];s.sentence=sentence;s.answer=answer;s.options=shuffle([answer,...wrong],s.random)}
export function contextChoose(s,w){if(s.type!=='context'||!active(s)||!s.options.includes(w))return false;if(w!==s.answer){miss(s);return false}s.done++;add(s,130);if(s.done>=s.goal)end(s,true);else newContext(s);return true}
function newSequence(s){let len=6,a=2+Math.floor(s.random()*5),b=2+Math.floor(s.random()*4),pattern=Math.floor(s.random()*(s.stage+1)),v=[];
 if(pattern===0)v=Array.from({length:len},(_,i)=>a+b*i);
 else if(pattern===1)v=Array.from({length:len},(_,i)=>a*2**i);
 else if(pattern===2){v=[a];for(let i=1;i<len;i++)v.push(v.at(-1)+(i%2?b:2*b))}
 else if(pattern===3){v=[a,b+a];for(let i=2;i<len;i++)v.push(v.at(-1)+v.at(-2))}
 else v=Array.from({length:len},(_,i)=>a+b*i*i);
 const hole=2+Math.floor(s.random()*3);s.answer=v[hole];s.sequence=v.map((x,i)=>i===hole?null:x);let wrong=new Set;while(wrong.size<3){let q=Math.max(1,s.answer+(s.random()<.5?-1:1)*(1+Math.floor(s.random()*Math.max(4,b*2))));if(q!==s.answer)wrong.add(q)}s.options=shuffle([s.answer,...wrong],s.random)}
export function sequenceChoose(s,v){if(s.type!=='sequence'||!active(s)||!s.options.includes(v))return false;if(v!==s.answer){miss(s);return false}s.done++;add(s,150);if(s.done>=s.goal)end(s,true);else newSequence(s);return true}
function newFraction(s){const values=shuffle([2,3,4,6,2,3],s.random).slice(0,3+s.stage);let a=pick(s,[[0,1],[1,2],[0,3],[2,4],[0,1,4]].filter(q=>q.reduce((n,i)=>n+values[i],0)<=12));if(!a)a=[0];s.pieces=values.map((v,id)=>({id,v}));s.answer=a;s.target=a.reduce((n,i)=>n+values[i],0);s.selected=[]}
export const fractionSum=s=>s.selected.reduce((n,i)=>n+s.pieces[i].v,0);
export function toggleFraction(s,id){if(s.type!=='fraction'||!valid(id,s.pieces.length)||!active(s))return false;s.selected=s.selected.includes(id)?s.selected.filter(i=>i!==id):[...s.selected,id];event(s,'tap');return true}
export function checkFraction(s){if(s.type!=='fraction'||!active(s))return false;if(fractionSum(s)!==s.target){miss(s);return false}s.done++;add(s,160);if(s.done>=s.goal)end(s,true);else newFraction(s);return true}
function newMarket(s){const set=s.done%2===0?products.slice(0,3):products.slice(3);s.products=set.flatMap((p,k)=>[{id:k*2,k,name:p[0],price:p[2]+Math.floor(s.random()*3)*100},{id:k*2+1,k,name:p[1],price:p[3]+Math.floor(s.random()*3)*100}]);s.selected=[null,null,null];s.threshold=4000+s.stage*500;s.discount=500+s.stage*100;s.tender=10000;s.phase='select';s.options=[];s.change=null}
export const marketTotal=s=>s.selected.reduce((n,i)=>n+(i===null?0:s.products[i].price),0);
export const amountDue=s=>marketTotal(s)-(marketTotal(s)>=s.threshold?s.discount:0);
export function chooseMarket(s,i){if(s.type!=='market'||!valid(i,s.products.length)||!active(s)||s.phase!=='select')return false;const p=s.products[i];s.selected[p.k]=i;event(s,'tap');return true}
export function checkoutMarket(s){if(s.type!=='market'||!active(s)||s.phase!=='select'||s.selected.some(v=>v===null))return false;s.change=s.tender-amountDue(s);let a=[s.change+100,s.change-100,s.change+500,s.change-500].filter(v=>v!==s.change&&v>=0);s.options=shuffle([s.change,...shuffle(a,s.random).slice(0,3)],s.random);s.phase='pay';return true}
export function chooseChange(s,v){if(s.type!=='market'||!active(s)||s.phase!=='pay'||!s.options.includes(v))return false;if(v!==s.change){miss(s);return false}s.done++;add(s,170);if(s.done>=s.goal)end(s,true);else newMarket(s);return true}
function newChance(s){for(let tries=0;tries<100;tries++){s.bags=Array.from({length:3},(_,id)=>{let stars=1+Math.floor(s.random()*(3+s.stage)),others=1+Math.floor(s.random()*(4+s.stage));return{id,stars,others}});let sorted=[...s.bags].sort((a,b)=>b.stars/(b.stars+b.others)-a.stars/(a.stars+a.others));if(sorted[0].stars*(sorted[1].stars+sorted[1].others)!==sorted[1].stars*(sorted[0].stars+sorted[0].others)){s.answer=sorted[0].id;return}}s.bags=[{id:0,stars:3,others:1},{id:1,stars:1,others:3},{id:2,stars:2,others:3}];s.answer=0}
export function chooseChance(s,i){if(s.type!=='chance'||!valid(i,3)||!active(s))return false;if(i!==s.answer){miss(s);return false}s.done++;add(s,150);if(s.done>=s.goal)end(s,true);else newChance(s);return true}
export function moveMagnet(s,x,y){if(s.type!=='magnet'||!Number.isFinite(x)||!Number.isFinite(y)||!active(s))return false;s.magnet={x:clamp(x,15,465),y:clamp(y,15,305)};return true}
export function magnetKey(s,key,on){if(s.type!=='magnet'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key)||on&&!active(s))return false;s.keys[key]=!!on;return true}
export function polarity(s,v){if(s.type!=='magnet'||![-1,1].includes(v)||!active(s))return false;s.polarity=v;event(s,'tap');return true}
function magnetTick(s,dt){let p=s.ball,m=s.magnet;let dx=(s.keys.ArrowRight?1:0)-(s.keys.ArrowLeft?1:0),dy=(s.keys.ArrowDown?1:0)-(s.keys.ArrowUp?1:0);if(dx||dy){m.x=clamp(m.x+dx*210*dt,15,465);m.y=clamp(m.y+dy*210*dt,15,305)}dx=m.x-p.x;dy=m.y-p.y;const d=Math.hypot(dx,dy),a=Math.min(680,d*9)*s.polarity;
 if(d>1){p.vx+=(dx/d*a-p.vx*3.2)*dt;p.vy+=(dy/d*a-p.vy*3.2)*dt}else{p.vx*=.95;p.vy*=.95}const speed=Math.hypot(p.vx,p.vy);if(speed>190){p.vx*=190/speed;p.vy*=190/speed}p.x=clamp(p.x+p.vx*dt,12,468);p.y=clamp(p.y+p.vy*dt,12,308);s.invincible=Math.max(0,s.invincible-dt);
 if(!s.invincible&&s.hazards.some(([x,y,r])=>Math.hypot(x-p.x,y-p.y)<r+10)){s.lives--;event(s,'miss');if(!s.lives){end(s,false);return}let [x,y]=s.gate?s.gates[s.gate-1]:[48,160];p.x=x;p.y=y;p.vx=p.vy=0;s.invincible=.9;}
 const next=s.gates[s.gate];if(next&&Math.hypot(p.x-next[0],p.y-next[1])<23){s.gate++;add(s,150);if(s.gate===s.gates.length)end(s,true)}}
export function setGlide(s,y){if(s.type!=='glider'||!Number.isFinite(y)||!active(s))return false;s.targetY=clamp(y,24,296);return true}
export function glideLean(s,d){if(s.type!=='glider'||![-1,0,1].includes(d)||d&&!active(s))return false;s.lean=d;return true}
function glideTick(s,dt){if(s.lean)s.targetY=clamp(s.targetY+s.lean*210*dt,24,296);let wind=Math.sin(s.time*2.4+s.seed*.001)*(12+5*s.stage);s.vy+=((s.targetY-s.y)*10-s.vy*4.5+wind)*dt;s.vy=clamp(s.vy,-210,210);s.y=clamp(s.y+s.vy*dt,15,305);s.distance+=s.velocity*dt;for(const r of s.rings)if(!r.done&&s.distance>=r.x){r.done=true;r.hit=Math.abs(s.y-r.y)<[40,34,28][s.stage-1];if(r.hit){s.hits++;add(s,120)}else{miss(s);if(s.status!=='playing')return}}if(s.rings.every(r=>r.done))end(s,true)}
export function shortestRoute(n,edges,start,goal){let d=Array(n).fill(Infinity),prev=Array(n).fill(null),q=Array.from({length:n},(_,i)=>i);d[start]=0;while(q.length){q.sort((a,b)=>d[a]-d[b]);let a=q.shift();if(a===goal)break;for(const e of edges){let b=e.a===a?e.b:e.b===a?e.a:-1;if(b>=0&&d[a]+e.cost<d[b]){d[b]=d[a]+e.cost;prev[b]=a}}}let path=[];for(let a=goal;a!==null;a=prev[a])path.unshift(a);return {cost:d[goal],path}}
export function chooseRoute(s,n){if(s.type!=='route'||!valid(n,s.nodes.length)||!active(s)||s.path.includes(n))return false;const e=s.edges.find(q=>q.a===s.current&&q.b===n||q.b===s.current&&q.a===n);if(!e)return false;s.path.push(n);s.current=n;s.cost+=e.cost;event(s,'tap');if(s.cost>s.budget)end(s,false);else if(n===s.goal){if(s.cost===s.budget){add(s,450);end(s,true)}else end(s,false)}return true}
export function undoRoute(s){if(s.type!=='route'||!active(s)||s.path.length<2)return false;const a=s.path.pop(),b=s.path.at(-1),e=s.edges.find(q=>q.a===a&&q.b===b||q.a===b&&q.b===a);s.cost-=e.cost;s.current=b;event(s,'tap');return true}
export function bestPacking(items,capacity){let best={value:0,weight:0,ids:[]};for(let mask=1;mask<2**items.length;mask++){let weight=0,value=0,ids=[];for(const p of items)if(mask&(1<<p.id)){weight+=p.weight;value+=p.value;ids.push(p.id)}if(weight<=capacity&&value>best.value)best={weight,value,ids}}return best}
export const packing=s=>s.selected.reduce((a,i)=>({weight:a.weight+s.items[i].weight,value:a.value+s.items[i].value}),{weight:0,value:0});
export function togglePack(s,i){if(s.type!=='pack'||!valid(i,s.items.length)||!active(s))return false;s.selected=s.selected.includes(i)?s.selected.filter(v=>v!==i):[...s.selected,i];event(s,'tap');return true}
export function checkPack(s){if(s.type!=='pack'||!active(s))return false;const p=packing(s);if(p.weight>s.capacity||p.value<s.goal){miss(s);return false}add(s,450);end(s,true);return true}
export function codeFeedback(secret,guess){let exact=0,a=[],b=[];for(let i=0;i<secret.length;i++)if(secret[i]===guess[i])exact++;else{a.push(secret[i]);b.push(guess[i])}let near=0;for(const x of b){const j=a.indexOf(x);if(j>=0){near++;a.splice(j,1)}}return{exact,near}}
export function selectCodeSlot(s,i){if(s.type!=='code'||!valid(i,s.len)||!active(s))return false;s.selected=i;return true}
export function chooseCode(s,x){if(s.type!=='code'||!active(s)||!s.symbols.includes(x))return false;s.guess[s.selected]=x;s.selected=(s.selected+1)%s.len;event(s,'tap');return true}
export function checkCode(s){if(s.type!=='code'||!active(s)||s.guess.some(x=>x===null))return false;const f=codeFeedback(s.secret,s.guess);s.history.push({guess:[...s.guess],...f});event(s,'tap');if(f.exact===s.len){add(s,450+40*(s.limit-s.history.length));end(s,true);return true}if(s.history.length>=s.limit){end(s,false);return false}s.guess=Array(s.len).fill(null);s.selected=0;return false}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.05);s.time+=dt;if(s.type==='magnet')magnetTick(s,dt);if(s.type==='glider')glideTick(s,dt);if(s.duration&&s.time>=s.duration)end(s,false)}
export function stats(s){switch(s.type){case'context':case'sequence':case'fraction':case'market':case'chance':return[s.done,s.goal,3-s.misses];case'magnet':return[s.gate,s.gates.length,s.lives];case'glider':return[s.hits,s.rings.length,3-s.misses];case'route':return[s.cost,s.budget,s.budget-s.cost];case'pack':return[packing(s).value,s.goal,3-s.misses];case'code':return[s.history.at(-1)?.exact||0,s.len,s.limit-s.history.length]}}
export const marks=codeMarks;
