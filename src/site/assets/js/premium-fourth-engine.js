// Ten different mechanics, deterministic daily seeds, no external state or network.
import {rng,shuffle,clamp,dateSeed} from './premium-third-engine.js';
export {dateSeed};
export const W=480,H=320;
export const IDS={'game-008':'catch','game-013':'lights','game-024':'stars','game-039':'track','game-048':'spacing','game-053':'sudoku','game-065':'curl','game-076':'river','game-084':'stealth','game-098':'shapes'};
const add=(s,k)=>s.events.push(k);
export function start(s){if(s.status==='ready'){s.status='playing';add(s,'start')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'};
const end=(s,win)=>{if(s.status==='playing'){s.status=win?'won':'lost';add(s,win?'win':'lose')}};
const miss=(s)=>{s.misses++;add(s,'miss');if(s.misses>=3)end(s,false)};
const score=(s,n=100)=>{s.score+=n;add(s,'hit')};
const within=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const choices=(s,n)=>shuffle(Array.from({length:n},(_,i)=>i),s.random);
const letters={
 ko:[['오늘따뜻한차를마셨어요','오늘 따뜻한 차를 마셨어요'],['푸른숲길을함께걸어요','푸른 숲길을 함께 걸어요'],['작은별이창문에비쳐요','작은 별이 창문에 비쳐요'],['햇빛아래책을읽어요','햇빛 아래 책을 읽어요'],['우리는넓은바다를보았어요','우리는 넓은 바다를 보았어요'],['친구와공원에서만났어요','친구와 공원에서 만났어요'],['빨간우산을가져왔어요','빨간 우산을 가져왔어요'],['아침하늘이맑게빛나요','아침 하늘이 맑게 빛나요'],['새로운길을천천히걸어요','새로운 길을 천천히 걸어요'],['고양이가작은공을굴려요','고양이가 작은 공을 굴려요']],
 en:[['findthebluebird','find the blue bird'],['walkalongtheriver','walk along the river'],['readanewbook','read a new book'],['openthelittledoor','open the little door'],['lookatthesky','look at the sky'],['bringtheredumbrella','bring the red umbrella'],['wewatchthestars','we watch the stars'],['thecatrollsaball','the cat rolls a ball'],['makeawarmcupoftea','make a warm cup of tea'],['letsfindthegarden','lets find the garden']]
};
const blocks=[[0,0],[1,0],[0,1],[0,2]],L=[[0,0],[1,0],[1,1]],T=[[0,0],[1,0],[2,0],[1,1]],Z=[[0,0],[1,0],[1,1],[2,1]],I=[[0,0],[1,0],[2,0]],O=[[0,0],[1,0],[0,1],[1,1]];
const normalize=a=>{const x=Math.min(...a.map(v=>v[0])),y=Math.min(...a.map(v=>v[1]));return a.map(([u,v])=>[u-x,v-y])};
export const rotateShape=a=>normalize(a.map(([x,y])=>[-y,x]));
export const shapeKey=a=>normalize(a).map(([x,y])=>y*10+x).sort((a,b)=>a-b).join(',');
const shapeLayouts=[
 [{shape:L,x:0,y:0},{shape:T,x:2,y:0},{shape:I,x:1,y:3}],
 [{shape:blocks,x:0,y:0},{shape:O,x:2,y:0},{shape:Z,x:1,y:3},{shape:I,x:2,y:2}],
 [{shape:Z,x:0,y:0},{shape:T,x:3,y:0},{shape:L,x:0,y:2},{shape:O,x:3,y:3},{shape:I,x:1,y:5}]
];
const initializers={
 catch(s){s.goal=[6,9,12][s.stage-1];s.caught=0;s.misses=0;s.x=240;s.targetX=240;s.dir=0;s.fruit=[];s.nextSpawn=.35;s.spawned=0;s.lastFruitX=240;s.duration=40+s.stage*6},
 lights(s){s.n=s.stage===1?4:5;s.board=Array(s.n*s.n).fill(0);s.solution=choices(s,s.board.length).slice(0,[5,8,10][s.stage-1]);for(const i of s.solution)flip(s,i);if(!s.board.some(Boolean)){s.solution=[0];flip(s,0)}s.moves=0;s.limit=16+s.stage*8;s.duration=75+s.stage*15},
 stars(s){s.goal=2+s.stage;s.done=0;s.misses=0;s.duration=90;newStars(s)},
 track(s){s.goal=2+s.stage;s.done=0;s.misses=0;s.duration=100;newTrack(s)},
 spacing(s){s.goal=2+s.stage;s.done=0;s.misses=0;s.duration=90;s.sentences=shuffle(letters[s.locale]||letters.en,s.random).slice(0,s.goal);newSpacing(s)},
 sudoku(s){s.n=4;s.solution=makeSudoku(s.random);s.board=[...s.solution];s.fixed=Array(16).fill(true);const order=choices(s,16);let cut=0;for(const i of order){const v=s.board[i];s.board[i]=0;if(countSudoku(s.board,2)===1){s.fixed[i]=false;cut++}else s.board[i]=v;if(cut>=5+s.stage*2)break}s.selected=s.fixed.indexOf(false);s.misses=0;s.duration=110+s.stage*20},
 curl(s){s.target={x:130+s.random()*220,y:60+s.random()*40};s.stone={x:240,y:284,vx:0,vy:0};s.angle=0;s.power=50;s.moving=false;s.shots=4+s.stage;s.goal=1+s.stage;s.hits=0;s.radius=[48,42,36][s.stage-1]},
 river(s){s.a=s.b=s.stage+2;s.capacity=s.stage===1?2:3;s.leftA=s.a;s.leftB=s.b;s.side=0;s.selectA=0;s.selectB=0;s.moves=0;s.limit=[14,18,24][s.stage-1];s.duration=120},
 stealth(s){s.n=7;s.player=42;s.exit=6;s.key=[21,23,11][s.stage-1];s.collected=false;s.lives=3;s.invincible=0;s.duration=75;s.walls=new Set([[8,9,10,12,22,24,26,29,31,36],[8,10,12,25,29,31,36],[8,9,12,23,26,29,31,34]][s.stage-1]);s.patrols=[{route:[14,15,16,17],offset:0},{route:[38,39,40,41],offset:2}];if(s.stage>1)s.patrols.push({route:[0,1,2,3],offset:3});s.guards=[];s.guardStep=0;updateGuards(s)},
 shapes(s){s.n=s.stage===3?6:5;s.target=Array(s.n*s.n).fill(false);s.pieces=shapeLayouts[s.stage-1].map((p,i)=>{const a=p.shape;for(const[x,y]of a)s.target[(p.y+y)*s.n+p.x+x]=true;let shape=a;for(let j=0,n=1+Math.floor(s.random()*3);j<n;j++)shape=rotateShape(shape);return {id:i,shape,solution:a,x:p.x,y:p.y,placed:null}});s.selected=0;s.misses=0;s.duration=120}
};
export function createGame(type,stage=1,seed=Date.now(),locale='ko',baseScore=0){if(!initializers[type])throw Error('unknown game');stage=clamp(stage,1,3);const s={type,stage,seed,locale:locale==='ko'?'ko':'en',status:'ready',score:baseScore,baseScore,time:0,random:rng(seed+stage*7919),events:[]};initializers[type](s);return s}
export function setBasket(s,x){if(s.type!=='catch'||!Number.isFinite(x)||!active(s))return false;s.targetX=clamp(x,32,W-32);return true}
export function basketDir(s,d){if(s.type!=='catch'||![-1,0,1].includes(d)||d&&!active(s))return false;s.dir=d;return true}
function catchTick(s,dt){if(s.dir)s.targetX=clamp(s.targetX+s.dir*280*dt,32,W-32);s.x+=clamp(s.targetX-s.x,-350*dt,350*dt);while(s.time>=s.nextSpawn){const bad=s.spawned>2&&s.random()<.22;const x=clamp(s.lastFruitX+(s.random()-.5)*450,24,W-24);s.lastFruitX=x;s.fruit.push({id:s.spawned++,x,y:-20,v:110+s.stage*15,bad,kind:Math.floor(s.random()*3)});s.nextSpawn+=1.15-.08*s.stage+s.random()*.27}
 for(const f of s.fruit){f.y+=f.v*dt;if(f.y>=280&&!f.judged){f.judged=true;if(Math.abs(f.x-s.x)<43){f.y=400;if(f.bad)miss(s);else{s.caught++;score(s,120)}}else if(!f.bad)miss(s)}}s.fruit=s.fruit.filter(f=>f.y<340);if(s.caught>=s.goal)end(s,true)}
export function lightNeighbors(n,i){const x=i%n,y=Math.floor(i/n);return [[x,y],[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>a>=0&&a<n&&b>=0&&b<n).map(([a,b])=>b*n+a)}
function flip(s,i){for(const j of lightNeighbors(s.n,i))s.board[j]^=1}
export function toggleLight(s,i){if(s.type!=='lights'||!within(i,s.board.length)||!active(s))return false;flip(s,i);s.moves++;add(s,'tap');if(!s.board.some(Boolean)){score(s,300+10*(s.limit-s.moves));end(s,true)}else if(s.moves>=s.limit)end(s,false);return true}
function newStars(s){s.sequence=choices(s,9).slice(0,3+s.stage);s.starAt=0;s.phase='show';s.phaseAt=s.time;s.current=-1}
export function tapStar(s,i){if(s.type!=='stars'||!within(i,9)||!active(s)||s.phase!=='answer')return false;if(s.sequence[s.starAt]!==i){miss(s);s.starAt=0;return false}s.starAt++;score(s,40);if(s.starAt===s.sequence.length){s.done++;score(s,120);if(s.done===s.goal)end(s,true);else newStars(s)}return true}
function starsTick(s){if(s.phase==='show'){const t=(s.time-s.phaseAt)/.65,at=Math.floor(t);if(at>=s.sequence.length){s.phase='answer';s.current=-1}else s.current=t%1<.75?s.sequence[at]:-1}}
function newTrack(s){s.slots=Array.from({length:3+s.stage},(_,i)=>i);s.target=0;s.swapCount=0;s.swapTotal=3+s.stage*2;s.move=null;s.phase='show';s.phaseAt=s.time}
export function trackPositions(s){let a=s.slots.map((id,i)=>({id,x:70+i*(340/(s.slots.length-1)),y:160}));if(s.move){const {i,j,t}=s.move,p=clamp(t,0,1);const x=a[i].x,y=a[j].x;a[i].x=x+(y-x)*p;a[j].x=y+(x-y)*p;a[i].y-=Math.sin(p*Math.PI)*42;a[j].y+=Math.sin(p*Math.PI)*42}return a}
function trackTick(s,dt){if(s.phase==='show'&&s.time-s.phaseAt>=1.5){s.phase='shuffle'}if(s.phase==='shuffle'){if(!s.move){if(s.swapCount===s.swapTotal){s.phase='answer';return}const [i,j]=choices(s,s.slots.length);s.move={i,j,t:0}}else{s.move.t+=dt*(1.5+s.stage*.3);if(s.move.t>=1){const {i,j}=s.move;[s.slots[i],s.slots[j]]=[s.slots[j],s.slots[i]];s.move=null;s.swapCount++}}}}
export function pickTrack(s,i){if(s.type!=='track'||!within(i,s.slots.length)||!active(s)||s.phase!=='answer')return false;if(s.slots[i]!==s.target){miss(s);if(s.status==='playing')newTrack(s);return false}s.done++;score(s,180);if(s.done===s.goal)end(s,true);else newTrack(s);return true}
function newSpacing(s){const [raw,answer]=s.sentences[s.done];s.raw=Array.from(raw);let n=0;s.answer=[];for(const word of answer.split(' ').slice(0,-1)){n+=Array.from(word).length;s.answer.push(n-1)}s.boundaries=[]}
export function toggleSpace(s,i){if(s.type!=='spacing'||!within(i,s.raw.length-1)||!active(s))return false;s.boundaries=s.boundaries.includes(i)?s.boundaries.filter(x=>x!==i):[...s.boundaries,i].sort((a,b)=>a-b);add(s,'tap');return true}
export function checkSpacing(s){if(s.type!=='spacing'||!active(s))return false;if(s.boundaries.join(',')!==s.answer.join(',')){miss(s);return false}s.done++;score(s,150);if(s.done===s.goal)end(s,true);else newSpacing(s);return true}
function sudokuValid(b,i,v){const x=i%4,y=Math.floor(i/4);for(let j=0;j<16;j++)if(j!==i&&(j%4===x||Math.floor(j/4)===y||(Math.floor(j%4/2)===Math.floor(x/2)&&Math.floor(j/8)===Math.floor(y/2)))&&b[j]===v)return false;return true}
export function countSudoku(b,max=2){b=[...b];let count=0;function search(){if(count>=max)return;const i=b.indexOf(0);if(i<0){count++;return}for(let v=1;v<=4;v++)if(sudokuValid(b,i,v)){b[i]=v;search();b[i]=0}}search();return count}
function makeSudoku(r){let b=Array(16).fill(0);function solve(){const i=b.indexOf(0);if(i<0)return true;for(const v of shuffle([1,2,3,4],r))if(sudokuValid(b,i,v)){b[i]=v;if(solve())return true;b[i]=0}return false}solve();return b}
export function selectSudoku(s,i){if(s.type!=='sudoku'||!within(i,16)||s.fixed[i]||!active(s))return false;s.selected=i;return true}
export function enterSudoku(s,v){if(s.type!=='sudoku'||!within(v,5)||!active(s)||s.fixed[s.selected])return false;if(v&& !sudokuValid(s.board,s.selected,v)){miss(s);return false}s.board[s.selected]=v;add(s,'tap');if(s.board.every(Boolean)){score(s,500);end(s,true)}return true}
export function setCurl(s,angle,power){if(s.type!=='curl'||s.moving||!Number.isFinite(angle)||!Number.isFinite(power))return false;s.angle=clamp(angle,-35,35);s.power=clamp(power,15,100);return true}
export function launchCurl(s){if(s.type!=='curl'||s.moving||s.shots<1||!active(s))return false;let r=s.angle*Math.PI/180,v=s.power*4.8;s.stone={x:240,y:284,vx:Math.sin(r)*v,vy:-Math.cos(r)*v};s.shots--;s.moving=true;add(s,'tap');return true}
function curlTick(s,dt){if(!s.moving)return;let p=s.stone,vel=Math.hypot(p.vx,p.vy),next=Math.max(0,vel-245*dt),k=vel?next/vel:0;p.vx*=k;p.vy*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<17||p.x>463){p.x=clamp(p.x,17,463);p.vx*=-.55}if(p.y<16||p.y>304){p.y=clamp(p.y,16,304);p.vy*=-.45}if(next<5){s.moving=false;let d=Math.hypot(p.x-s.target.x,p.y-s.target.y);if(d<=s.radius){s.hits++;score(s,150+Math.round(s.radius-d));if(s.hits>=s.goal)end(s,true);else s.target={x:115+s.random()*250,y:55+s.random()*55}}else add(s,'miss');if(s.shots===0&&s.status==='playing')end(s,false)}}
const safeBank=(a,b)=>a===0||a>=b;
export function riverOptions(s){const a=s.side?s.a-s.leftA:s.leftA,b=s.side?s.b-s.leftB:s.leftB,out=[];for(let i=0;i<=Math.min(a,s.capacity);i++)for(let j=0;j<=Math.min(b,s.capacity-i);j++)if(i+j>0)out.push([i,j]);return out}
export function chooseRiver(s,a,b){if(s.type!=='river'||!active(s)||!riverOptions(s).some(([i,j])=>i===a&&j===b))return false;s.selectA=a;s.selectB=b;add(s,'tap');return true}
export function sail(s){if(s.type!=='river'||!active(s)||!riverOptions(s).some(([a,b])=>a===s.selectA&&b===s.selectB))return false;const sign=s.side?1:-1;s.leftA+=s.selectA*sign;s.leftB+=s.selectB*sign;s.side^=1;s.moves++;s.selectA=s.selectB=0;add(s,'tap');if(!safeBank(s.leftA,s.leftB)||!safeBank(s.a-s.leftA,s.b-s.leftB))end(s,false);else if(s.leftA===0&&s.leftB===0){score(s,500+20*(s.limit-s.moves));end(s,true)}else if(s.moves>=s.limit)end(s,false);return true}
function updateGuards(s){const k=Math.floor(s.time/(.78-s.stage*.08));s.guards=s.patrols.map(p=>{const r=p.route,n=r.length,period=2*(n-1),z=(k+p.offset)%period,at=z<n?z:period-z;return {at:r[at],dir:z<n-1?1:-1}})}
export function detected(s){return s.guards.some(g=>g.at===s.player||(Math.floor(g.at/s.n)===Math.floor(s.player/s.n)&&Math.abs(g.at-s.player)<=2&&(s.player-g.at)*g.dir>0&&!Array.from(s.walls).some(w=>w>Math.min(g.at,s.player)&&w<Math.max(g.at,s.player))))}
function stealthCheck(s){if(!s.invincible&&detected(s)){s.lives--;s.invincible=1.5;add(s,'miss');s.player=42;if(s.lives<=0)end(s,false)}if(s.player===s.key&&!s.collected){s.collected=true;score(s,120)}if(s.player===s.exit&&s.collected){score(s,400);end(s,true)}}
export function moveStealth(s,dir){if(s.type!=='stealth'||!within(dir,4)||!active(s))return false;const d=[-1,-s.n,1,s.n][dir],i=s.player+d;if(!within(i,s.n*s.n)||s.walls.has(i)||(dir===0||dir===2)&&Math.floor(i/s.n)!==Math.floor(s.player/s.n))return false;s.player=i;add(s,'tap');stealthCheck(s);return true}
export function chooseShape(s,i){if(s.type!=='shapes'||!within(i,s.pieces.length)||!active(s))return false;const p=s.pieces[i];if(p.placed)p.placed=null;s.selected=i;return true}
export function turnShape(s){if(s.type!=='shapes'||!active(s))return false;const p=s.pieces[s.selected];if(p.placed)return false;p.shape=rotateShape(p.shape);add(s,'tap');return true}
export function shapeOccupancy(s){const b=Array(s.target.length).fill(-1);for(const p of s.pieces)if(p.placed)for(const[x,y]of p.shape)b[(p.placed.y+y)*s.n+p.placed.x+x]=p.id;return b}
export function fitShape(s,i){if(s.type!=='shapes'||!within(i,s.target.length)||!active(s))return false;const p=s.pieces[s.selected];if(p.placed)return false;let x=i%s.n,y=Math.floor(i/s.n),b=shapeOccupancy(s);if(!p.shape.every(([a,c])=>x+a<s.n&&y+c<s.n&&s.target[(y+c)*s.n+x+a]&&b[(y+c)*s.n+x+a]<0)){miss(s);return false}p.placed={x,y};add(s,'tap');if(s.pieces.every(p=>p.placed)&&shapeOccupancy(s).every((v,i)=>(v>=0)===s.target[i])){score(s,500);end(s,true)}else s.selected=s.pieces.findIndex(p=>!p.placed);return true}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.05);s.time+=dt;switch(s.type){case'catch':catchTick(s,dt);break;case'stars':starsTick(s);break;case'track':trackTick(s,dt);break;case'curl':curlTick(s,dt);break;case'stealth':updateGuards(s);s.invincible=Math.max(0,s.invincible-dt);stealthCheck(s);break}if(s.duration&&s.time>=s.duration)end(s,false)}
export function stats(s){switch(s.type){case'catch':return[s.caught,s.goal,3-s.misses];case'lights':return[s.board.filter(v=>!v).length,s.board.length,s.limit-s.moves];case'stars':case'track':case'spacing':return[s.done,s.goal,3-s.misses];case'sudoku':return[s.board.filter(Boolean).length,16,3-s.misses];case'curl':return[s.hits,s.goal,s.shots];case'river':return[s.a+s.b-s.leftA-s.leftB,s.a+s.b,s.limit-s.moves];case'stealth':return[s.collected?1:0,2,s.lives];case'shapes':return[s.pieces.filter(p=>p.placed).length,s.pieces.length,3-s.misses]}}
