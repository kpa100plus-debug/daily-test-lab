// Second premium collection: six unrelated, deterministic mechanics.
// No network, external service, injected scores or shared mutable game state.
export const IDS={'game-012':'pipes','game-031':'hidden','game-041':'words','game-071':'islands','game-081':'maze','game-092':'rhythm'};
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export const dateSeed=date=>[...date].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261)>>>0;
export const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const dirs=[[-1,0,8,2],[0,-1,1,4],[1,0,2,8],[0,1,4,1]];
const paths=[
 [[0,0],[1,0],[1,1],[2,1],[2,2],[2,3],[3,3],[3,4],[4,4]],
 [[0,1],[0,0],[1,0],[2,0],[2,1],[3,1],[3,2],[2,2],[2,3],[2,4],[3,4],[4,4]],
 [[0,2],[1,2],[1,1],[0,1],[0,0],[1,0],[2,0],[3,0],[3,1],[4,1],[4,2],[3,2],[3,3],[2,3],[2,4],[3,4],[4,4]]
];
const objects=[
 ['key','열쇠','Key'],['butterfly','나비','Butterfly'],['teapot','찻주전자','Teapot'],['book','책','Book'],['mushroom','버섯','Mushroom'],['shell','조개','Shell'],['lantern','등불','Lantern'],['leaf','나뭇잎','Leaf'],['bell','종','Bell'],['apple','사과','Apple'],['compass','나침반','Compass'],['feather','깃털','Feather']
];
const spots=[[13,19],[35,12],[57,19],[84,12],[13,43],[35,39],[65,40],[85,41],[16,73],[40,76],[63,72],[85,75]];
const wordBank={
 ko:[['바람','눈에 보이지 않지만 느낄 수 있는 움직이는 공기'],['무지개','비가 그친 하늘에 나타나는 일곱 빛깔'],['도서관','책을 읽거나 빌릴 수 있는 곳'],['해바라기','해를 닮은 크고 노란 꽃'],['나침반','동서남북을 알려 주는 도구'],['우체국','편지와 소포를 보내는 곳'],['초승달','초저녁에 보이는 가느다란 달'],['손전등','어둠 속에서 길을 밝혀 주는 도구'],['눈사람','눈을 뭉쳐 만든 사람 모양'],['호박씨','가을 채소의 납작한 씨앗'],['별자리','밤하늘 별들을 이은 모양'],['등대지기','바닷가의 등대를 관리하는 사람']],
 en:[['WIND','Moving air you can feel'],['RAINBOW','A colorful arc after rain'],['LIBRARY','A place to borrow books'],['SUNFLOWER','A tall yellow flower'],['COMPASS','A tool showing direction'],['POSTBOX','Where a letter is deposited'],['CRESCENT','A thin curved moon'],['TORCH','A portable light'],['SNOWMAN','A figure made from snow'],['PUMPKIN','An orange autumn fruit'],['GALAXY','A vast collection of stars'],['LIGHTHOUSE','A tower guiding ships']]
};
const islandLayouts=[
 [[14,27],[43,15],[80,24],[31,65],[73,76]],
 [[13,27],[43,14],[81,21],[22,66],[59,54],[83,80]],
 [[10,19],[42,14],[78,17],[18,52],[53,48],[85,57],[35,84]]
];
export function rotateMask(mask,n=1){while(n-->0)mask=((mask<<1)&15)|((mask>>3)&1);return mask}
function direction(a,b){return dirs.find(d=>a[0]+d[0]===b[0]&&a[1]+d[1]===b[1])?.[2]||0}
function initPipe(s){
 const path=paths[s.stage-1],N=5;s.n=N;s.path=path;const masks=Array(N*N).fill(0),solution=Array(N*N).fill(0);
 for(let i=0;i<path.length;i++){let [x,y]=path[i],m=(i?direction(path[i],path[i-1]):8)|(i===path.length-1?2:direction(path[i],path[i+1]));solution[y*N+x]=m;}
 for(let i=0;i<masks.length;i++){const m=solution[i]||([3,5,6,9,10,12][Math.floor(s.random()*6)]);masks[i]=rotateMask(m,(Math.floor(s.random()*4)+1)%4);}
 s.solution=solution;s.pipes=masks;s.entry=path[0][1]*N;s.exit=path.at(-1)[1]*N+4;s.turns=0;s.limit=[38,43,52][s.stage-1];
 if(pipeConnected(s))s.pipes[s.entry]=rotateMask(s.pipes[s.entry],1);
}
export function pipeConnected(s){const seen=new Set(),queue=[s.entry];if(!(s.pipes[s.entry]&8))return false;while(queue.length){const i=queue.shift();if(seen.has(i))continue;seen.add(i);if(i===s.exit&&s.pipes[i]&2)return true;let x=i%s.n,y=Math.floor(i/s.n);for(const[dx,dy,bit,back]of dirs){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<s.n&&yy>=0&&yy<s.n&&(s.pipes[i]&bit)&&(s.pipes[yy*s.n+xx]&back))queue.push(yy*s.n+xx);}}return false;}
export function pipeWet(s){const seen=new Set(),q=[s.entry];if(!(s.pipes[s.entry]&8))return seen;while(q.length){const i=q.shift();if(seen.has(i))continue;seen.add(i);let x=i%s.n,y=Math.floor(i/s.n);for(const[dx,dy,bit,back]of dirs){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<s.n&&yy>=0&&yy<s.n&&(s.pipes[i]&bit)&&(s.pipes[yy*s.n+xx]&back))q.push(yy*s.n+xx);}}return seen;}
function initHidden(s){s.objects=shuffle(objects,s.random).map((v,i)=>({id:v[0],ko:v[1],en:v[2],x:spots[i][0],y:spots[i][1]}));s.targets=shuffle(s.objects,s.random).slice(0,s.stage+2).map(x=>x.id);s.found=[];s.misses=0;s.limit=45-s.stage*4;}
function newWord(s){const [word,clue]=s.words[s.completed];s.answer=word;s.clue=clue;const alphabet=s.locale==='ko'?'가나다라마바사아자차카타파하구름별빛길꽃달숲책':'ABCDEFGHIJKLMNOPQRSTUVWXYZ';const extras=shuffle([...alphabet].filter(c=>!word.includes(c)),s.random).slice(0,s.stage+1);s.letters=shuffle([...word,...extras],s.random).map((c,i)=>({c,i}));s.chosen=[]}
function initWords(s){s.words=shuffle(wordBank[s.locale],s.random).slice(0,s.stage+2);s.completed=0;s.misses=0;s.limit=65-s.stage*7;newWord(s)}
function initIslands(s){
 s.nodes=islandLayouts[s.stage-1].map(([x,y],id)=>({id,x,y}));const n=s.nodes.length;s.edges=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const a=s.nodes[i],b=s.nodes[j],dist=Math.hypot(a.x-b.x,a.y-b.y);
  if(dist<=55||j===i+1)s.edges.push({id:s.edges.length,a:i,b:j,cost:Math.max(1,Math.round(dist/13)+(Math.floor(s.random()*3)-1))});
 }
 s.selected=[];s.misses=0;const parent=Array.from({length:n},(_,i)=>i),find=x=>parent[x]===x?x:parent[x]=find(parent[x]);let cost=0;for(const e of [...s.edges].sort((a,b)=>a.cost-b.cost)){let x=find(e.a),y=find(e.b);if(x!==y){parent[x]=y;cost+=e.cost;}}s.budget=cost+(s.stage===1?2:1);s.limit=90;
}
export function connectedIslandCount(s){const seen=new Set([0]),q=[0];while(q.length){const i=q.shift();for(const e of s.edges){if(!s.selected.includes(e.id))continue;const j=e.a===i?e.b:e.b===i?e.a:-1;if(j>=0&&!seen.has(j)){seen.add(j);q.push(j)}}}return seen.size}
export function networkConnected(s){return connectedIslandCount(s)===s.nodes.length}
export const bridgeCost=s=>s.selected.reduce((sum,id)=>sum+s.edges.find(x=>x.id===id).cost,0);
function initMaze(s){
 const N=7+s.stage*2;s.n=N;const cells=Array(N*N).fill(15),seen=new Set([0]),stack=[0];
 while(stack.length){let i=stack.at(-1),x=i%N,y=Math.floor(i/N);const options=shuffle(dirs,s.random).filter(([dx,dy])=>x+dx>=0&&x+dx<N&&y+dy>=0&&y+dy<N&&!seen.has((y+dy)*N+x+dx));if(!options.length){stack.pop();continue}const[dx,dy,bit,back]=options[0],j=(y+dy)*N+x+dx;cells[i]&=~bit;cells[j]&=~back;seen.add(j);stack.push(j)}
 s.walls=cells;s.player=0;s.key=N*(N-1);s.goal=N*N-1;s.hasKey=false;s.moves=0;
 const distance=(a,b)=>{let q=[[a,0]],visited=new Set([a]);while(q.length){let[i,n]=q.shift();if(i===b)return n;for(const[dx,dy,bit]of dirs){if(cells[i]&bit)continue;let j=i+dy*N+dx;if(!visited.has(j)){visited.add(j);q.push([j,n+1]);}}}return N*N};
 s.limit=distance(0,s.key)+distance(s.key,s.goal)+[24,19,14][s.stage-1];s.seconds=75+s.stage*25;
}
function initRhythm(s){s.notes=Array.from({length:8+s.stage*4},(_,i)=>({lane:Math.floor(s.random()*3),time:1.4+i*(.94-s.stage*.08),state:'waiting'}));s.hits=0;s.misses=0;s.strikes=0;s.combo=0;s.maxCombo=0;s.window=.18-s.stage*.015;s.goal=Math.ceil(s.notes.length*.73);s.limit=s.notes.at(-1).time+s.window+.45;}
export function createGame(type,stage=1,seed=Date.now(),locale='ko',score=0){const s={type,stage:clamp(stage,1,3),seed,locale:locale==='ko'?'ko':'en',score,baseScore:score,status:'ready',time:0,random:rng(seed+stage*7919),events:[]};({pipes:initPipe,hidden:initHidden,words:initWords,islands:initIslands,maze:initMaze,rhythm:initRhythm})[type](s);return s}
const event=(s,kind)=>s.events.push(kind);
export function start(s){if(s.status==='ready'){s.status='playing';event(s,'start');}}
function finish(s,win){if(s.status==='playing'){s.status=win?'won':'lost';event(s,win?'win':'lose')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'};
export function turnPipe(s,index){if(s.type!=='pipes'||!active(s)||!Number.isInteger(index)||index<0||index>=25)return false;s.pipes[index]=rotateMask(s.pipes[index]);s.turns++;event(s,'tap');if(pipeConnected(s)){s.score+=Math.max(120,350-s.turns*4);finish(s,true)}else if(s.turns>=s.limit)finish(s,false);return true}
export function chooseObject(s,id){if(s.type!=='hidden'||!active(s)||!s.objects.some(x=>x.id===id)||s.found.includes(id))return false;if(!s.targets.includes(id)){s.misses++;event(s,'miss');if(s.misses>=3)finish(s,false);return false}s.found.push(id);s.score+=100;event(s,'hit');if(s.found.length===s.targets.length){s.score+=Math.ceil(Math.max(0,s.limit-s.time))*2;finish(s,true)}return true}
export function wordLetter(s,i){if(s.type!=='words'||!active(s)||!s.letters[i]||s.chosen.includes(i)||s.chosen.length>=s.answer.length)return false;s.chosen.push(i);event(s,'tap');return true}
export function wordUndo(s){if(s.type!=='words'||s.status!=='playing'||!s.chosen.length)return false;s.chosen.pop();return true}
export function wordSubmit(s){if(s.type!=='words'||!active(s)||s.chosen.length!==s.answer.length)return false;const guess=s.chosen.map(i=>s.letters[i].c).join('');if(guess!==s.answer){s.chosen=[];s.misses++;event(s,'miss');if(s.misses>=3)finish(s,false);return false}s.score+=100;s.completed++;event(s,'hit');if(s.completed===s.words.length){finish(s,true);return true}newWord(s);return true}
export function toggleBridge(s,id){if(s.type!=='islands'||!active(s)||!s.edges[id])return false;const i=s.selected.indexOf(id);if(i>=0)s.selected.splice(i,1);else{if(bridgeCost(s)+s.edges[id].cost>s.budget){event(s,'miss');return false}s.selected.push(id)}event(s,'tap');return true}
export function checkNetwork(s){if(s.type!=='islands'||!active(s))return false;if(networkConnected(s)){s.score+=200+(s.budget-bridgeCost(s))*30;finish(s,true);return true}s.misses++;event(s,'miss');if(s.misses>=3)finish(s,false);return false}
export function mazeMove(s,dir){if(s.type!=='maze'||!active(s))return false;const d=dirs[dir];if(!d||s.walls[s.player]&d[2]){event(s,'miss');return false}const [dx,dy]=d;s.player+=dx+dy*s.n;s.moves++;event(s,'tap');if(s.player===s.key&&!s.hasKey){s.hasKey=true;s.score+=100;event(s,'hit')}if(s.player===s.goal&&s.hasKey){s.score+=Math.max(100,(s.limit-s.moves)*5);finish(s,true)}else if(s.moves>=s.limit)finish(s,false);return true}
export function rhythmHit(s,lane){if(s.type!=='rhythm'||!active(s)||!Number.isInteger(lane)||lane<0||lane>2)return false;const n=s.notes.find(n=>n.state==='waiting'&&n.lane===lane&&Math.abs(n.time-s.time)<=s.window);if(!n){s.combo=0;s.strikes++;s.score=Math.max(s.baseScore,s.score-15);event(s,'miss');if(s.strikes>8)finish(s,false);return false}n.state='hit';s.hits++;s.combo++;s.maxCombo=Math.max(s.combo,s.maxCombo);s.score+=Math.abs(n.time-s.time)<=s.window*.4?100:60;event(s,'hit');return true}
export function tick(s,dt){if(s.status!=='playing')return;s.time+=clamp(dt,0,.06);if(['hidden','words','islands'].includes(s.type)&&s.time>=s.limit)finish(s,false);else if(s.type==='maze'&&s.time>=s.seconds)finish(s,false);else if(s.type==='rhythm'){for(const n of s.notes)if(n.state==='waiting'&&s.time>n.time+s.window){n.state='miss';s.misses++;s.combo=0;event(s,'miss')}if(s.time>=s.limit)finish(s,s.hits>=s.goal)}}
export function stats(s){switch(s.type){case'pipes':return [s.status==='won'?s.path.length:Math.min(s.path.length-1,pipeWet(s).size),s.path.length,s.limit-s.turns];case'hidden':return[s.found.length,s.targets.length,Math.max(0,Math.ceil(s.limit-s.time))];case'words':return[s.completed,s.words.length,Math.max(0,Math.ceil(s.limit-s.time))];case'islands':return[connectedIslandCount(s),s.nodes.length,s.budget-bridgeCost(s)];case'maze':return[s.status==='won'?2:s.hasKey?1:0,2,s.limit-s.moves];case'rhythm':return[s.hits,s.goal,s.combo]}}
