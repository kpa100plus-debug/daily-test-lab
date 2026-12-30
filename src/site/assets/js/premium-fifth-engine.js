// Ten original arcade mechanisms: signal, optics, braking, slide, falling blocks,
// service queue, spatial recall, side by side observation, estimation, word chain.
import {rng,shuffle,clamp,dateSeed} from './premium-third-engine.js';
export {dateSeed};
export const IDS={'game-001':'signal','game-002':'optics','game-005':'brake','game-011':'picture','game-019':'falling','game-025':'cafe','game-026':'room','game-032':'difference','game-038':'measure','game-044':'chain'};
const W=480,H=320;
const pick=(s,a)=>a[Math.floor(s.random()*a.length)],indices=(s,n)=>shuffle(Array.from({length:n},(_,i)=>i),s.random),valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const event=(s,k)=>s.events.push(k);
export function start(s){if(s.status==='ready'){s.status='playing';event(s,'start')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'};
const end=(s,win)=>{if(s.status==='playing'){s.status=win?'won':'lost';event(s,win?'win':'lose')}};
const miss=s=>{s.misses++;event(s,'miss');if(s.misses>=3)end(s,false)};
const add=(s,n)=>{s.score+=n;event(s,'hit')};
const mirrorLayouts=[
 {n:5,start:1,target:[4,3],mirrors:[[2,1,1],[2,3,1],[1,3,0],[3,0,1]]},
 {n:6,start:1,target:[5,2],mirrors:[[1,1,1],[1,4,1],[3,4,0],[3,2,0],[4,0,1]]},
 {n:6,start:0,target:[5,5],mirrors:[[2,0,1],[2,3,1],[4,3,1],[4,5,1],[0,4,0],[1,2,1]]}
];
// '/' maps east->north, north->east; '\\' maps east->south, south->east.
const dirs=[[1,0],[0,1],[-1,0],[0,-1]],turn=(d,m)=>m===0?[3,2,1,0][d]:[1,0,3,2][d];
export function traceRay(s){let x=-1,y=s.startRow,d=0,points=[[-.5,y+.5]],seen=new Set;for(let step=0;step<180;step++){let [dx,dy]=dirs[d];x+=dx;y+=dy;if(x<0||x>=s.n||y<0||y>=s.n){points.push([x+.5,y+.5]);return {hit:false,points}}points.push([x+.5,y+.5]);if(x===s.target[0]&&y===s.target[1])return{hit:true,points};const k=x+','+y+','+d;if(seen.has(k))break;seen.add(k);const m=s.mirrors.find(q=>q.x===x&&q.y===y);if(m)d=turn(d,m.rot)}return{hit:false,points}}
const SHAPES=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]]];
const normalize=a=>{let minX=Math.min(...a.map(p=>p[0])),minY=Math.min(...a.map(p=>p[1]));return a.map(([x,y])=>[x-minX,y-minY])};
export const rotate=a=>normalize(a.map(([x,y])=>[-y,x]));
export function canFall(s,p,x,y){return p.every(([a,b])=>x+a>=0&&x+a<s.cols&&y+b<s.rows&&(y+b<0||!s.board[(y+b)*s.cols+x+a]))}
const cups=['coffee','tea','juice','milk'],pastries=['cake','croissant','cookie','sandwich'],props=['lamp','plant','book','clock','vase','camera','radio','globe','guitar','hat','teapot','bird'];
const chains={
 ko:[['사과','과일','일기','기차','차표','표지','지갑'],['바다','다리','리본','본드','드럼','럼주','주먹'],['하늘','늘보','보리','리본','본문','문어','어항'],['학교','교실','실내','내일','일기','기린','린스'],['노래','래퍼','퍼즐','즐거움','움직임','임시','시계']],
 en:[['apple','elephant','tiger','rabbit','train','night','tree','eagle'],['boat','table','earth','house','easel','leaf','frog','garden'],['moon','nest','tower','river','rain','nut','turtle','egg'],['cloud','drum','mouse','ear','rose','eel','lion','net'],['book','kite','engine','echo','orange','emerald','door','road']]
};
const initializers={
 signal(s){s.goal=4+s.stage;s.done=0;s.misses=0;s.phase='wait';s.signalAt=0;s.nextSignal=.85+s.random()*1.65;s.duration=70},
 optics(s){const m=mirrorLayouts[s.stage-1];s.n=m.n;s.startRow=m.start;s.target=m.target;s.mirrors=m.mirrors.map(([x,y,solution],i)=>({id:i,x,y,solution,rot:s.random()<.5?0:1}));if(traceRay(s).hit)s.mirrors[0].rot^=1;s.misses=0;s.duration=90;s.beam=null},
 brake(s){s.x=0;s.speed=[145,168,195][s.stage-1];s.braking=false;s.target=360+Math.floor(s.random()*70);s.tolerance=[21,16,12][s.stage-1];s.duration=12;s.stopX=null},
 picture(s){s.n=s.stage===1?3:4;s.board=Array.from({length:s.n*s.n},(_,i)=>i+1);s.board[s.board.length-1]=0;s.blank=s.board.length-1;s.solution=[];let prev=-1;for(let k=0;k<[12,22,36][s.stage-1];k++){let opts=slideNeighbors(s).filter(i=>i!==prev);if(!opts.length)opts=slideNeighbors(s);let i=pick(s,opts),old=s.blank;[s.board[old],s.board[i]]=[s.board[i],s.board[old]];s.blank=i;s.solution.unshift(old);prev=old}if(s.board.every((v,i)=>v===(i===s.board.length-1?0:i+1))){const i=slideNeighbors(s)[0],old=s.blank;[s.board[old],s.board[i]]=[s.board[i],s.board[old]];s.blank=i;s.solution.unshift(old)}s.moves=0;s.limit=[50,90,120][s.stage-1];s.duration=180},
 falling(s){s.cols=10;s.rows=16;s.board=Array(s.cols*s.rows).fill(0);s.lines=0;s.goal=[2,4,6][s.stage-1];s.delay=[.68,.5,.38][s.stage-1];s.dropTimer=0;s.bag=[];s.duration=240;s.pieces=0;newPiece(s)},
 cafe(s){s.goal=3+s.stage;s.done=0;s.misses=0;s.duration=55+s.stage*10;s.selectedDrink=null;s.selectedFood=null;newOrder(s)},
 room(s){s.n=3;s.goal=3+s.stage;s.objects=shuffle(props,s.random).slice(0,s.goal);s.target=Array(9).fill(null);indices(s,9).slice(0,s.goal).forEach((v,i)=>s.target[v]=s.objects[i]);s.board=Array(9).fill(null);s.selected=s.objects[0];s.phase='show';s.revealUntil=5.2-s.stage*.5;s.misses=0;s.duration=100},
 difference(s){s.n=4;s.boardA=shuffle(props,s.random);s.boardB=[...s.boardA];s.diffs=indices(s,12).slice(0,2+s.stage);for(const i of s.diffs)s.boardB[i]=pick(s,props.filter(p=>p!==s.boardA[i]));s.found=[];s.misses=0;s.duration=75+s.stage*10},
 measure(s){s.goal=3+s.stage;s.done=0;s.misses=0;s.duration=100;newMeasure(s)},
 chain(s){s.goal=3+s.stage;s.done=0;s.misses=0;s.duration=120;s.chain=pick(s,chains[s.locale]||chains.en);s.words=(chains[s.locale]||chains.en).flat();s.current=s.chain[0];newChain(s)}
};
export function createGame(type,stage=1,seed=Date.now(),locale='ko',base=0){if(!initializers[type])throw Error('unknown game');stage=clamp(stage,1,3);const s={type,stage,locale:locale==='ko'?'ko':'en',seed,random:rng(seed+stage*7919),status:'ready',time:0,score:base,baseScore:base,events:[]};initializers[type](s);return s}
export function signalTap(s){if(s.type!=='signal'||!active(s))return false;if(s.phase!=='go'){miss(s);if(s.status==='playing')nextSignal(s);return false}const elapsed=s.time-s.signalAt;s.done++;add(s,Math.max(40,Math.round(180-elapsed*100)));s.lastMs=Math.round(elapsed*1000);if(s.done>=s.goal)end(s,true);else nextSignal(s);return true}
function nextSignal(s){s.phase='wait';s.nextSignal=s.time+.8+s.random()*1.8}
function signalTick(s){if(s.phase==='wait'&&s.time>=s.nextSignal){s.phase='go';s.signalAt=s.time;event(s,'tap')}else if(s.phase==='go'&&s.time-s.signalAt>[1.2,1,.85][s.stage-1]){miss(s);if(s.status==='playing')nextSignal(s)}}
export function mirrorTurn(s,id){if(s.type!=='optics'||!valid(id,s.mirrors.length)||!active(s))return false;s.mirrors[id].rot^=1;s.beam=null;event(s,'tap');return true}
export function fireRay(s){if(s.type!=='optics'||!active(s))return false;s.beam=traceRay(s);if(s.beam.hit){add(s,400);end(s,true);return true}miss(s);return false}
export function setBrake(s,on){if(s.type!=='brake'||typeof on!=='boolean'||on&&!active(s))return false;s.braking=on;return true}
function brakeTick(s,dt){const decel=s.braking?[78,94,115][s.stage-1]:2;s.speed=Math.max(0,s.speed-decel*dt);s.x+=s.speed*dt;if(s.speed<=.1){s.stopX=s.x;const e=Math.abs(s.x-s.target);if(e<=s.tolerance){add(s,Math.round(500-e*8));end(s,true)}else end(s,false)}else if(s.x>s.target+s.tolerance+20)end(s,false)}
export function slideNeighbors(s){const x=s.blank%s.n,y=Math.floor(s.blank/s.n);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<s.n&&b>=0&&b<s.n).map(([a,b])=>b*s.n+a)}
export function pictureMove(s,i){if(s.type!=='picture'||!active(s)||!slideNeighbors(s).includes(i))return false;[s.board[s.blank],s.board[i]]=[s.board[i],s.board[s.blank]];s.blank=i;s.moves++;event(s,'tap');if(s.board.every((v,i)=>v===(i===s.board.length-1?0:i+1))){add(s,300+Math.max(0,s.limit-s.moves)*3);end(s,true)}else if(s.moves>=s.limit)end(s,false);return true}
function newPiece(s){if(!s.bag.length)s.bag=indices(s,SHAPES.length);const id=s.bag.pop();s.piece={id,shape:SHAPES[id].map(p=>[...p]),x:Math.floor(s.cols/2)-2,y:-2};s.pieces++;if(!canFall(s,s.piece.shape,s.piece.x,s.piece.y))end(s,false)}
export function fallMove(s,dx){if(s.type!=='falling'||![-1,1].includes(dx)||!active(s))return false;let p=s.piece;if(!canFall(s,p.shape,p.x+dx,p.y))return false;p.x+=dx;event(s,'tap');return true}
export function fallRotate(s){if(s.type!=='falling'||!active(s))return false;let p=s.piece,q=rotate(p.shape);for(const dx of [0,-1,1,-2,2])if(canFall(s,q,p.x+dx,p.y)){p.shape=q;p.x+=dx;event(s,'tap');return true}return false}
function lockPiece(s){let p=s.piece;if(p.shape.some(([a,b])=>p.y+b<0)){end(s,false);return}for(const[a,b]of p.shape)s.board[(p.y+b)*s.cols+p.x+a]=p.id+1;let rows=[];for(let r=0;r<s.rows;r++)if(s.board.slice(r*s.cols,(r+1)*s.cols).every(Boolean))rows.push(r);if(rows.length){let a=[];for(let i=0;i<s.rows;i++)if(!rows.includes(i))a.push(...s.board.slice(i*s.cols,(i+1)*s.cols));s.board=[...Array(rows.length*s.cols).fill(0),...a];s.lines+=rows.length;add(s,rows.length*120)}else s.score+=4;if(s.lines>=s.goal)end(s,true);else newPiece(s)}
export function fallStep(s){if(s.type!=='falling'||!active(s))return false;const p=s.piece;if(canFall(s,p.shape,p.x,p.y+1)){p.y++;event(s,'tap')}else lockPiece(s);return true}
export function fallDrop(s){if(s.type!=='falling'||!active(s))return false;let p=s.piece;while(canFall(s,p.shape,p.x,p.y+1))p.y++;lockPiece(s);return true}
function fallingTick(s,dt){s.dropTimer+=dt;if(s.dropTimer>=s.delay){s.dropTimer=0;fallStep(s)}}
function newOrder(s){s.order={drink:pick(s,cups),food:pick(s,pastries)};s.selectedDrink=s.selectedFood=null;s.orderUntil=s.time+[8,7,6][s.stage-1]}
export function selectOrder(s,kind,value){if(s.type!=='cafe'||!active(s)||!['drink','food'].includes(kind)||!(kind==='drink'?cups:pastries).includes(value))return false;s[kind==='drink'?'selectedDrink':'selectedFood']=value;event(s,'tap');return true}
export function serveOrder(s){if(s.type!=='cafe'||!active(s)||!s.selectedDrink||!s.selectedFood)return false;if(s.selectedDrink!==s.order.drink||s.selectedFood!==s.order.food){miss(s);if(s.status==='playing')newOrder(s);return false}s.done++;add(s,100+Math.round((s.orderUntil-s.time)*5));if(s.done>=s.goal)end(s,true);else newOrder(s);return true}
export function roomSelect(s,id){if(s.type!=='room'||!active(s)||s.phase!=='answer'||!s.objects.includes(id))return false;s.selected=id;event(s,'tap');return true}
export function roomPlace(s,i){if(s.type!=='room'||!active(s)||s.phase!=='answer'||!valid(i,9)||!s.selected)return false;const old=s.board.indexOf(s.selected),other=s.board[i];if(old>=0)s.board[old]=other;s.board[i]=s.selected;event(s,'tap');return true}
export function checkRoom(s){if(s.type!=='room'||!active(s)||s.phase!=='answer')return false;if(s.board.every((v,i)=>v===s.target[i])){add(s,120*s.goal);end(s,true);return true}miss(s);return false}
export function chooseDifference(s,i){if(s.type!=='difference'||!active(s)||!valid(i,12)||s.found.includes(i))return false;if(!s.diffs.includes(i)){miss(s);return false}s.found.push(i);add(s,120);if(s.found.length===s.diffs.length)end(s,true);return true}
function newMeasure(s){s.length=24+Math.floor(s.random()*62);s.estimate=50}
export function setEstimate(s,v){if(s.type!=='measure'||!Number.isFinite(v))return false;s.estimate=clamp(Math.round(v),0,100);return true}
export function checkMeasure(s){if(s.type!=='measure'||!active(s))return false;const error=Math.abs(s.length-s.estimate);if(error>[8,5,3][s.stage-1]){miss(s);return false}s.done++;add(s,160-error*8);if(s.done>=s.goal)end(s,true);else newMeasure(s);return true}
function newChain(s){s.answer=s.chain[s.done+1];const first=Array.from(s.answer)[0],wrong=shuffle([...new Set(s.words.filter(w=>Array.from(w)[0]!==first&&w!==s.current))],s.random).slice(0,3);s.options=shuffle([s.answer,...wrong],s.random)}
export function chainChoose(s,w){if(s.type!=='chain'||!active(s)||!s.options.includes(w))return false;if(w!==s.answer){miss(s);return false}s.current=w;s.done++;add(s,130);if(s.done>=s.goal)end(s,true);else newChain(s);return true}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.05);s.time+=dt;switch(s.type){case'signal':signalTick(s);break;case'brake':brakeTick(s,dt);break;case'falling':fallingTick(s,dt);break;case'cafe':if(s.time>=s.orderUntil){miss(s);if(s.status==='playing')newOrder(s)}break;case'room':if(s.phase==='show'&&s.time>=s.revealUntil)s.phase='answer';break}if(s.duration&&s.time>=s.duration)end(s,false)}
export function stats(s){switch(s.type){case'signal':case'cafe':case'measure':case'chain':return[s.done,s.goal,3-s.misses];case'optics':return[s.beam?.hit?1:0,1,3-s.misses];case'brake':return[Math.round(Math.min(s.x,s.target)),s.target,Math.round(s.speed)];case'picture':return[s.board.filter((v,i)=>v===(i===s.board.length-1?0:i+1)).length,s.board.length,s.limit-s.moves];case'falling':return[s.lines,s.goal,Math.max(0,Math.ceil(s.duration-s.time))];case'room':return[s.board.filter((v,i)=>v&&v===s.target[i]).length,s.goal,3-s.misses];case'difference':return[s.found.length,s.diffs.length,3-s.misses]}}
export const cafeDrinks=cups,cafeFoods=pastries,roomProps=props;
