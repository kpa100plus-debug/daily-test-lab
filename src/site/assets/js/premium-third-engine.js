// Eight distinct games, deterministic stages; existing editions are untouched.
export const IDS={'game-003':'comets','game-015':'fusion','game-034':'shadow','game-052':'scale','game-055':'seats','game-070':'surf','game-075':'trains','game-093':'mirror'};
export const W=480,H=320;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const dateSeed=d=>[...d].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261)>>>0;
const glyphs=['rocket','fish','bicycle','umbrella','guitar','kettle','cactus','bird','anchor','camera','pine','trophy'];
const people=['A','B','C','D','E','F'];
function initComets(s){s.ship={x:W/2,y:270,r:13};s.target={x:W/2,y:270};s.comets=[];s.keys={};s.lives=3;s.invincible=0;s.nextSpawn=.25;s.duration=[15,20,25][s.stage-1];s.passed=0;}
function spawnTile(s){const empty=s.board.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(empty.length)s.board[empty[Math.floor(s.random()*empty.length)]]=s.random()<.88?2:4;}
function initFusion(s){s.board=Array(16).fill(0);s.goal=[32,64,128][s.stage-1];s.moves=0;s.limit=[42,66,96][s.stage-1];for(let i=0;i<4;i++)spawnTile(s);}
function initShadow(s){s.total=2+s.stage;s.done=0;s.misses=0;s.duration=45+s.stage*5;s.rounds=shuffle(glyphs,s.random).slice(0,s.total);shadowRound(s)}
function shadowRound(s){s.answer=s.rounds[s.done];s.choices=shuffle([s.answer,...shuffle(glyphs.filter(x=>x!==s.answer),s.random).slice(0,2+s.stage)],s.random);}
function initScale(s){s.total=s.stage+2;s.done=0;s.misses=0;s.duration=55+s.stage*12;scaleRound(s)}
function scaleRound(s){s.weights=shuffle([1,2,3,4,5,6,7],s.random).slice(0,4+s.stage);let n=s.stage===1?2:s.stage===2?3:4;s.answer=shuffle(s.weights,s.random).slice(0,n);s.target=s.answer.reduce((a,b)=>a+b,0);s.maxPieces=n;s.selected=[];}
function initSeats(s){const n=s.stage+3;s.people=people.slice(0,n);s.target=shuffle(s.people,s.random);s.seats=Array(n).fill(null);s.selected=s.people[0];s.misses=0;s.duration=75+s.stage*10;s.clues=[{kind:'at',a:s.target[0],seat:0}];for(let i=0;i<n-1;i++)s.clues.push({kind:(s.stage===1||i%2===0)?'next':'before',a:s.target[i],b:s.target[i+1]});if(s.stage>1)s.clues.push({kind:'notat',a:s.target[1],seat:n-1});s.clues=shuffle(s.clues,s.random);}
function initSurf(s){s.angle=.02;s.velocity=0;s.lean=0;s.duration=[13,18,23][s.stage-1];s.wavePhase=s.random()*6.28;s.lives=2;s.over=0;s.maxTilt=0;}
function initTrains(s){s.switch=0;s.trains=[];s.nextSpawn=.3;s.delivered=0;s.misses=0;s.goal=4+s.stage*2;s.spawned=0;s.total=s.goal+3;s.lastColor=null;s.speed=78+s.stage*12;s.duration=55;}
const palette=[0,1,2,3,4];
function initMirror(s){s.n=s.stage===1?7:9;s.half=(s.n-1)/2;s.colors=s.stage+2;s.pattern=Array(s.n*s.half).fill(0);for(let i=0;i<s.pattern.length;i++)s.pattern[i]=s.random()<.5?0:1+Math.floor(s.random()*(s.colors-1));if(!s.pattern.some(Boolean))s.pattern[0]=1;s.board=Array(s.n*s.half).fill(0);s.selected=1;s.misses=0;s.duration=55+s.stage*20;}
const initializers={comets:initComets,fusion:initFusion,shadow:initShadow,scale:initScale,seats:initSeats,surf:initSurf,trains:initTrains,mirror:initMirror};
export function createGame(type,stage=1,seed=Date.now(),locale='ko',score=0){stage=clamp(stage,1,3);const s={type,stage,seed,locale:locale==='ko'?'ko':'en',score,baseScore:score,status:'ready',time:0,random:rng(seed+stage*7919),events:[]};initializers[type](s);return s}
const event=(s,k)=>s.events.push(k);export function start(s){if(s.status==='ready'){s.status='playing';event(s,'start')}}
function finish(s,win){if(s.status==='playing'){s.status=win?'won':'lost';event(s,win?'win':'lose')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'};
export function shipTarget(s,x,y){if(s.type!=='comets'||!active(s))return false;s.target={x:clamp(x,s.ship.r,W-s.ship.r),y:clamp(y,s.ship.r,H-s.ship.r)};return true}
export function shipKey(s,k,down){if(s.type!=='comets'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return false;if(down&&!active(s))return false;s.keys[k]=!!down;return true}
function cometStep(s,dt){
 const p=s.ship;let x=(s.keys.ArrowRight?1:0)-(s.keys.ArrowLeft?1:0),y=(s.keys.ArrowDown?1:0)-(s.keys.ArrowUp?1:0);
 if(x||y){const d=Math.hypot(x,y);s.target={x:p.x,y:p.y};p.x+=x/d*210*dt;p.y+=y/d*210*dt;}else{let dx=s.target.x-p.x,dy=s.target.y-p.y,d=Math.hypot(dx,dy),v=Math.min(d,220*dt);if(d>.6){p.x+=dx/d*v;p.y+=dy/d*v;}}
 p.x=clamp(p.x,p.r,W-p.r);p.y=clamp(p.y,p.r,H-p.r);s.invincible=Math.max(0,s.invincible-dt);
 while(s.time>=s.nextSpawn){const r=12+Math.floor(s.random()*11),cx=18+s.random()*(W-36),v=112+s.stage*25+s.random()*45;s.comets.push({id:s.passed+s.comets.length,x:cx,y:-r,r,v});s.nextSpawn+=.35+.11*(3-s.stage)+s.random()*.27;}
 for(const c of s.comets){c.y+=c.v*dt;if(!s.invincible&&Math.hypot(c.x-p.x,c.y-p.y)<c.r+p.r){s.lives--;s.invincible=1.05;event(s,'miss');if(s.lives<=0){finish(s,false);return;}}}
 const removed=s.comets.filter(c=>c.y-c.r>H).length;s.passed+=removed;s.comets=s.comets.filter(c=>c.y-c.r<=H);s.score=s.baseScore+Math.floor(s.time*10)+s.passed*8;
 if(s.time>=s.duration){s.score+=s.lives*75;finish(s,true);}
}
export function projectSlide(board,dir){const output=[...board];let score=0;for(let i=0;i<4;i++){let idx=Array.from({length:4},(_,j)=>dir===0?i*4+j:dir===1?j*4+i:dir===2?i*4+3-j:(3-j)*4+i);let values=idx.map(k=>board[k]).filter(Boolean),out=[];for(let j=0;j<values.length;j++){if(values[j]===values[j+1]){const v=values[j]*2;out.push(v);score+=v;j++;}else out.push(values[j]);}while(out.length<4)out.push(0);idx.forEach((k,j)=>output[k]=out[j]);}return {board:output,score,changed:output.some((x,i)=>x!==board[i])}}
export function slide(s,dir){if(s.type!=='fusion'||!active(s)||!Number.isInteger(dir)||dir<0||dir>3)return false;const p=projectSlide(s.board,dir);if(!p.changed){event(s,'miss');return false}s.board=p.board;s.moves++;s.score+=p.score;event(s,p.score?'hit':'tap');if(Math.max(...s.board)>=s.goal){s.score+=s.goal*2;finish(s,true);return true;}spawnTile(s);if(s.moves>=s.limit||![0,1,2,3].some(d=>projectSlide(s.board,d).changed))finish(s,false);return true;}
export function chooseShadow(s,id){if(s.type!=='shadow'||!active(s)||!s.choices.includes(id))return false;if(id!==s.answer){s.misses++;event(s,'miss');if(s.misses>=3)finish(s,false);return false;}s.done++;s.score+=100;event(s,'hit');if(s.done===s.total)finish(s,true);else shadowRound(s);return true}
export const totalWeight=s=>s.selected.reduce((a,b)=>a+b,0);
export function toggleWeight(s,v){if(s.type!=='scale'||!active(s)||!s.weights.includes(v))return false;let i=s.selected.indexOf(v);if(i>=0)s.selected.splice(i,1);else if(s.selected.length<s.maxPieces)s.selected.push(v);else{event(s,'miss');return false}event(s,'tap');return true}
export function checkScale(s){if(s.type!=='scale'||!active(s))return false;if(totalWeight(s)!==s.target){s.misses++;event(s,'miss');if(s.misses>=3)finish(s,false);return false}s.done++;s.score+=120;event(s,'hit');if(s.done===s.total)finish(s,true);else scaleRound(s);return true;}
export function selectPerson(s,id){if(s.type!=='seats'||!active(s)||!s.people.includes(id))return false;s.selected=id;event(s,'tap');return true;}
export function placePerson(s,pos){if(s.type!=='seats'||!active(s)||!Number.isInteger(pos)||pos<0||pos>=s.seats.length||!s.selected)return false;const old=s.seats.indexOf(s.selected),other=s.seats[pos];if(old>=0)s.seats[old]=other;s.seats[pos]=s.selected;event(s,'tap');return true;}
export function clueSatisfied(s,c){const a=s.seats.indexOf(c.a),b=s.seats.indexOf(c.b);if(a<0)return false;return c.kind==='at'?a===c.seat:c.kind==='notat'?a!==c.seat:c.kind==='next'?b===a+1:b>a;}
export function checkSeats(s){if(s.type!=='seats'||!active(s))return false;const valid=s.seats.every(Boolean)&&new Set(s.seats).size===s.people.length&&s.clues.every(c=>clueSatisfied(s,c));if(valid){s.score+=s.people.length*100;finish(s,true);return true}s.misses++;event(s,'miss');if(s.misses>=3)finish(s,false);return false}
export function setLean(s,n){if(s.type!=='surf'||!Number.isFinite(n))return false;if(n!==0&&!active(s))return false;s.lean=clamp(n,-1,1);return true}
function surfStep(s,dt){const phase=s.wavePhase+s.time*(1.65+s.stage*.14),force=Math.sin(phase)*(.85+s.stage*.19)+Math.sin(phase*.43+.4)*.42;s.velocity+=(force+s.angle*.72+s.lean*2.5-s.velocity*1.15)*dt;s.angle+=s.velocity*dt;s.maxTilt=Math.max(s.maxTilt,Math.abs(s.angle));if(Math.abs(s.angle)>.95){s.over+=dt;if(s.over>.52){s.lives--;event(s,'miss');s.angle=0;s.velocity=0;s.over=0;if(s.lives<=0){finish(s,false);return;}}}else s.over=Math.max(0,s.over-dt*2);s.score=s.baseScore+Math.floor(s.time*12);if(s.time>=s.duration){s.score+=s.lives*100;finish(s,true);}}
export function switchTrain(s,route){if(s.type!=='trains'||!active(s)||![0,1].includes(route))return false;s.switch=route;event(s,'tap');return true}
export function trainPosition(t){const junction=224;if(t.x<=junction)return {x:t.x,y:160};const p=clamp((t.x-junction)/190,0,1),route=t.route??0;return {x:t.x,y:160+(route===0?-1:1)*p*77};}
function trainStep(s,dt){while(s.spawned<s.total&&s.time>=s.nextSpawn){const color=s.lastColor===null||s.random()<.63?1-(s.lastColor??1):s.lastColor;s.lastColor=color;s.trains.push({id:s.spawned++,x:-28,color,route:null});s.nextSpawn+=1.45-s.stage*.13+s.random()*.32;}
 for(const t of s.trains){const old=t.x;t.x+=s.speed*dt;if(old<=224&&t.x>224)t.route=s.switch;}
 const arrived=s.trains.filter(t=>t.x>=430);for(const t of arrived){if(t.route===t.color){s.delivered++;s.score+=120;event(s,'hit')}else{s.misses++;event(s,'miss')}}
 s.trains=s.trains.filter(t=>t.x<430);if(s.delivered>=s.goal)finish(s,true);else if(s.misses>=3||s.spawned===s.total&&!s.trains.length)finish(s,false);}
export function selectPixel(s,color){if(s.type!=='mirror'||!active(s)||!Number.isInteger(color)||color<0||color>=s.colors)return false;s.selected=color;event(s,'tap');return true}
export const mirrorTarget=(s,i)=>s.pattern[Math.floor(i/s.half)*s.half+(s.half-1-i%s.half)];
export function paintPixel(s,i){if(s.type!=='mirror'||!active(s)||!Number.isInteger(i)||i<0||i>=s.board.length)return false;s.board[i]=s.selected;event(s,'tap');return true}
export function checkMirror(s){if(s.type!=='mirror'||!active(s))return false;if(s.board.every((c,i)=>c===mirrorTarget(s,i))){s.score+=s.pattern.length*25;finish(s,true);return true}s.misses++;event(s,'miss');if(s.misses>=3)finish(s,false);return false}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.05);s.time+=dt;if(s.type==='comets')cometStep(s,dt);else if(s.type==='surf')surfStep(s,dt);else if(s.type==='trains')trainStep(s,dt);else if('duration'in s&&s.time>=s.duration)finish(s,false);}
export function stats(s){switch(s.type){case'comets':return[Math.min(s.duration,Math.floor(s.time)),s.duration,s.lives];case'fusion':return[Math.max(...s.board),s.goal,s.limit-s.moves];case'shadow':case'scale':return[s.done,s.total,Math.max(0,Math.ceil(s.duration-s.time))];case'seats':return[s.clues.filter(c=>clueSatisfied(s,c)).length,s.clues.length,Math.max(0,Math.ceil(s.duration-s.time))];case'surf':return[Math.min(s.duration,Math.floor(s.time)),s.duration,s.lives];case'trains':return[s.delivered,s.goal,3-s.misses];case'mirror':return[s.board.filter((v,i)=>v===mirrorTarget(s,i)).length,s.board.length,Math.max(0,Math.ceil(s.duration-s.time))]}}
