// Group C: ten independently modelled word, logic, spatial and physics games.
import {rng,shuffle,clamp,dateSeed} from './premium-third-engine.js';
export {dateSeed};
export const IDS={'game-043':'lettermaze','game-045':'antonyms','game-046':'synonyms','game-049':'compounds','game-050':'syllables','game-054':'truth','game-057':'coordinates','game-059':'coins','game-066':'ringtoss','game-068':'pulley'};
const seq=n=>Array.from({length:n},(_,i)=>i), pick=(s,a)=>a[Math.floor(s.random()*a.length)], integer=(s,n)=>Math.floor(s.random()*n);
export function start(s){if(s.status==='ready'){s.status='playing';s.events.push('start')}}
const active=s=>{if(s.status==='ready')start(s);return s.status==='playing'};
const finish=(s,win)=>{if(s.status==='playing'){s.status=win?'won':'lost';s.events.push(win?'win':'lose')}};
const hit=(s,n=100)=>{s.score+=n;s.events.push('hit')};
const miss=s=>{s.misses++;s.events.push('miss');if(s.misses>=3)finish(s,false)};
const round=(s,next)=>{s.done++;hit(s);if(s.done===s.goal)finish(s,true);else next(s)};
const WORDS={ko:['해바라기','무지갯빛','바다거북','반딧불이','종이비행기','우주비행선','수박화채','민들레','물방울','소나무'],en:['GARDEN','FLOWER','FOREST','PLANET','CANDLE','BREEZE','SUNSET','RIVER','MEADOW','CASTLE']};
const OPP={ko:[['뜨겁다','차갑다'],['크다','작다'],['빠르다','느리다'],['밝다','어둡다'],['높다','낮다'],['가볍다','무겁다'],['쉽다','어렵다'],['넓다','좁다'],['웃다','울다'],['앞','뒤'],['열다','닫다'],['길다','짧다']],en:[['hot','cold'],['large','small'],['fast','slow'],['bright','dark'],['high','low'],['light','heavy'],['easy','hard'],['wide','narrow'],['laugh','cry'],['front','back'],['open','closed'],['long','short']]};
const SYN={ko:[['기쁘다','즐겁다','행복하다'],['슬프다','서럽다','비통하다'],['조용하다','고요하다','잠잠하다'],['빠르다','재빠르다','신속하다'],['용감하다','씩씩하다','담대하다'],['예쁘다','아름답다','곱다'],['작다','조그맣다','자그마하다'],['깨끗하다','깔끔하다','청결하다'],['힘들다','고되다','괴롭다']],en:[['happy','joyful','cheerful'],['sad','unhappy','sorrowful'],['quiet','silent','still'],['fast','quick','rapid'],['brave','bold','courageous'],['pretty','beautiful','lovely'],['small','tiny','little'],['clean','neat','spotless'],['hard','tough','difficult']]};
const COM={ko:[['해','바라기'],['눈','사람'],['달','빛'],['물','고기'],['꽃','잎'],['바람','개비'],['종이','비행기'],['도토리','묵'],['별','자리'],['밤','하늘'],['손','수건'],['구름','다리']],en:[['sun','flower'],['snow','man'],['moon','light'],['rain','bow'],['book','shelf'],['tooth','brush'],['fire','fly'],['cup','cake'],['star','fish'],['sea','shell'],['butter','fly'],['foot','ball']]};
const COM_HINT={ko:['노란 꽃','겨울에 눈으로 만든 사람','달에서 비치는 빛','물속에 사는 동물','꽃의 한 조각','바람에 도는 장난감','접어서 날리는 장난감','도토리 가루로 굳힌 말랑한 음식','밤하늘의 별 무리','밤에 펼쳐진 하늘','손과 얼굴을 닦는 천','하늘 높이 놓인 연결 통로'],en:['tall yellow blossom','a person made of snow','light from the Moon','colorful arc after rain','place for storing books','tool to clean teeth','glowing insect','small baked dessert','star-shaped sea animal','shell found at the shore','a winged insect','sport using a ball']};
// English words split by syllabic pronunciation, Korean by Hangul syllable blocks.
const SYL={ko:[['바','나','나'],['나','비'],['도','서','관'],['무','지','개'],['햇','빛'],['자','전','거'],['하','늘'],['해','바','라','기'],['버','스'],['민','들','레'],['비','눗','방','울'],['종','이','비','행','기'],['아','이','스','크','림'],['우','주','비','행','선'],['무','지','갯','빛'],['바','다','거','북']],en:[['ba','na','na'],['but','ter','fly'],['rain','bow'],['gar','den'],['sun','shine'],['pen','cil'],['el','e','phant'],['an','i','mal'],['wa','ter'],['oc','to','pus'],['wa','ter','mel','on'],['a','vo','ca','do'],['cal','cu','la','tor'],['el','e','va','tor'],['cat','er','pil','lar'],['vi','o','lin'],['an','te','lope']]};
function drawDistinct(s,rows){if(!s.deck.length)s.deck=shuffle(rows,s.random);return s.deck.pop()}
function maze(s){const word=drawDistinct(s,WORDS[s.lang]);s.word=word;s.n=4+s.stage-1;s.board=seq(s.n*s.n).map(()=>pick(s,[...word,...(s.lang==='ko'?'가나다라마바사하':'ABCDEFGHIJKLMNOPQRSTUVWXYZ')]));
 const path=[],used=new Set();let row=integer(s,s.n),col=integer(s,s.n);path.push(row*s.n+col);used.add(path[0]);
 for(let k=1;k<word.length;k++){let candidates=neighbors(s.n,path.at(-1)).filter(i=>!used.has(i));if(!candidates.length){return mazeFixed(s,word)}const i=pick(s,candidates);path.push(i);used.add(i)}
 // Every programmed target path is valid. Duplicate letters can have alternate valid routes.
 path.forEach((j,i)=>s.board[j]=word[i]);s.path=[];s.solution=path}
function mazeFixed(s,word){let all=seq(s.n*s.n).map(i=>Math.floor(i/s.n)%2===0?i:Math.floor(i/s.n)*s.n+s.n-1-i%s.n);const p=all.slice(0,word.length);p.forEach((j,i)=>s.board[j]=word[i]);s.path=[];s.solution=p}
export function neighbors(n,i){return [i-n,i+n,i% n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0&&j<n*n)}
function opposite(s){let pair=drawDistinct(s,OPP[s.lang]);let flip=integer(s,2);s.prompt=pair[flip];s.answer=pair[1-flip];let other=OPP[s.lang].flat().filter(x=>!pair.includes(x));s.options=shuffle([s.answer,...shuffle(other,s.random).slice(0,2+s.stage)],s.random)}
function synonym(s){let group=drawDistinct(s,SYN[s.lang]);s.prompt=group[0];s.answers=group.slice(1);s.selected=[];let others=SYN[s.lang].filter(x=>x!==group).flat();s.options=shuffle([...s.answers,...shuffle(others,s.random).slice(0,2+s.stage)],s.random)}
function compound(s){let pair=drawDistinct(s,COM[s.lang]);s.prompt=pair[0];s.answer=pair[1];s.hint=COM_HINT[s.lang][COM[s.lang].indexOf(pair)];let others=[...new Set(COM[s.lang].map(x=>x[1]))].filter(x=>x!==s.answer);s.options=shuffle([s.answer,...shuffle(others,s.random).slice(0,2+s.stage)],s.random)}
function syllable(s){const pool=SYL[s.lang].filter(x=>s.stage===1?x.length===2:s.stage===2?x.length===3:x.length>=4);const syll=drawDistinct(s,pool.length?pool:SYL[s.lang]);s.word=syll.join('');s.cuts=[];s.answers=syll.slice(0,-1).map((_,i)=>syll.slice(0,i+1).join('').length);s.required=s.answers.length}
function truth(s){ // The full strict order follows from a chain of clues, shuffled at harder levels.
 const n=s.stage+2,names=(s.lang==='ko'?['가람','나래','다온','라온','보라']:['Ari','Bo','Cai','Dee','Eli']).slice(0,n);
 const order=shuffle(seq(n),s.random);s.names=names;s.truthOrder=order;s.clues=order.slice(0,-1).map((x,i)=>({left:x,right:order[i+1]}));
 if(s.stage>1)s.clues=shuffle(s.clues,s.random);
 function perms(a){return a.length===0?[[]]:a.flatMap(x=>perms(a.filter(y=>x!==y)).map(q=>[x,...q]))}
 const wrong=shuffle(perms(seq(n)).filter(q=>q.join()!==order.join()),s.random).slice(0,s.stage===1?5:6+s.stage-2);
 s.options=shuffle([order,...wrong],s.random);s.answer=s.options.findIndex(o=>o.join()===order.join())
}
function coordinates(s){const n=s.stage+1;s.radius=n;s.target=[integer(s,2*n+1)-n,integer(s,2*n+1)-n];if(s.points?.some(p=>p[0]===s.target[0]&&p[1]===s.target[1])){const p=seq((2*n+1)**2).map(i=>[i%(2*n+1)-n,Math.floor(i/(2*n+1))-n]).find(p=>!s.points.some(q=>q.join()===p.join()));if(p)s.target=p}}
function coins(s){s.denoms=[1,2,5,10];s.available=s.denoms.map(()=>1+integer(s,2+s.stage));const chosen=s.available.map(n=>integer(s,n+1));if(!chosen.some(Boolean))chosen[0]=1;s.target=chosen.reduce((t,n,i)=>t+n*s.denoms[i],0);s.counts=s.denoms.map(()=>0);s.total=0;s.solution=chosen}
function tossTarget(s){s.peg=pick(s,[146,214,282,350]);s.targetX=s.peg;s.aim=40;s.power=50;s.flight=null;s.landX=null}
function pulley(s){s.ratio=1+s.stage;s.load=s.ratio*(2+integer(s,5));s.weight=0;s.displacement=0;s.velocity=0;s.stable=0;s.checking=false}
export function createGame(type,stage=1,seed=Date.now(),locale='ko',base=0){stage=clamp(stage,1,3);const lang=locale.startsWith('ko')?'ko':'en';const s={type,stage,locale,lang,random:rng(seed+stage*1733),status:'ready',time:0,score:base,events:[],done:0,misses:0,deck:[],duration:160};
 switch(type){
 case 'lettermaze':s.goal=stage+2;maze(s);break;
 case 'antonyms':s.goal=5+stage;opposite(s);break;
 case 'synonyms':s.goal=4+stage;synonym(s);break;
 case 'compounds':s.goal=5+stage;compound(s);break;
 case 'syllables':s.goal=4+stage;syllable(s);break;
 case 'truth':s.goal=3+stage;truth(s);break;
 case 'coordinates':s.goal=4+stage;s.points=[];coordinates(s);break;
 case 'coins':s.goal=3+stage;coins(s);break;
 case 'ringtoss':s.goal=2+stage;s.duration=100;tossTarget(s);break;
 case 'pulley':s.goal=3+stage;s.duration=140;pulley(s);break;
 default:throw Error('Unknown game '+type)
 }return s}
export function mazeTap(s,i){if(s.type!=='lettermaze'||!active(s)||!Number.isInteger(i)||i<0||i>=s.board.length)return false;if(s.path.includes(i)||s.board[i]!==s.word[s.path.length]||(s.path.length&&!neighbors(s.n,s.path.at(-1)).includes(i))){miss(s);return false}
 s.path.push(i);hit(s,10);if(s.path.length===s.word.length)round(s,maze);return true}
export function mazeReset(s){if(s.type!=='lettermaze'||!active(s))return false;s.path=[];return true}
export function antonymChoose(s,x){if(s.type!=='antonyms'||!active(s)||!s.options.includes(x))return false;if(x!==s.answer){miss(s);return false}round(s,opposite);return true}
export function synonymChoose(s,x){if(s.type!=='synonyms'||!active(s)||!s.options.includes(x)||s.selected.includes(x))return false;if(!s.answers.includes(x)){miss(s);return false}s.selected.push(x);hit(s,20);if(s.selected.length===s.answers.length)round(s,synonym);return true}
export function compoundChoose(s,x){if(s.type!=='compounds'||!active(s)||!s.options.includes(x))return false;if(x!==s.answer){miss(s);return false}round(s,compound);return true}
export function syllableToggle(s,i){if(s.type!=='syllables'||!active(s)||!Number.isInteger(i)||i<1||i>=s.word.length)return false;const at=s.cuts.indexOf(i);if(at>=0)s.cuts.splice(at,1);else s.cuts.push(i);s.cuts.sort((a,b)=>a-b);return true}
export function syllableCheck(s){if(s.type!=='syllables'||!active(s))return false;if(s.cuts.join()!==s.answers.join()){miss(s);return false}round(s,syllable);return true}
export function truthChoose(s,i){if(s.type!=='truth'||!active(s)||!Number.isInteger(i)||!s.options[i])return false;if(i!==s.answer){miss(s);return false}round(s,truth);return true}
export function coordinatePlot(s,x,y){if(s.type!=='coordinates'||!active(s)||!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>s.radius||Math.abs(y)>s.radius)return false;if(x!==s.target[0]||y!==s.target[1]){miss(s);return false}s.points.push([x,y]);round(s,coordinates);return true}
export function coinAdd(s,i,delta=1){if(s.type!=='coins'||!active(s)||!Number.isInteger(i)||i<0||i>=s.denoms.length||![1,-1].includes(delta))return false;const n=s.counts[i]+delta;if(n<0||n>s.available[i])return false;s.counts[i]=n;s.total=s.counts.reduce((t,c,j)=>t+c*s.denoms[j],0);return true}
export function coinCheck(s){if(s.type!=='coins'||!active(s))return false;if(s.total!==s.target){miss(s);return false}round(s,coins);return true}
// Ring launch: fixed initial elevation; horizontal speed derives from launch angle + power,
// ballistic position and descending height decide actual peg intersection.
export function tossAim(s,a,p=s.power){if(s.type!=='ringtoss'||!active(s)||s.flight)return false;if(!Number.isFinite(a)||!Number.isFinite(p))return false;s.aim=clamp(a,20,70);s.power=clamp(p,20,95);return true}
export function tossLaunch(s){if(s.type!=='ringtoss'||!active(s)||s.flight)return false;let a=s.aim*Math.PI/180,v=75+4*s.power;s.flight={x:34,y:244,vx:v*Math.cos(a),vy:-v*Math.sin(a),angle:0,prevY:244};return true}
export function pulleyWeight(s,delta){if(s.type!=='pulley'||!active(s)||s.checking||!Number.isInteger(delta))return false;s.weight=clamp(s.weight+delta,0,20);return true}
export function pulleyCheck(s){if(s.type!=='pulley'||!active(s)||s.checking)return false;s.checking=true;s.stable=0;s.checkTime=0;return true}
export function tick(s,dt){if(s.status!=='playing')return;dt=clamp(dt,0,.1);s.time+=dt;if(s.time>=s.duration){finish(s,false);return}
 if(s.type==='ringtoss'&&s.flight){const f=s.flight;const x0=f.x,y0=f.y,vy0=f.vy;f.prevY=y0;f.x+=f.vx*dt;f.y+=f.vy*dt+.5*370*dt*dt;f.vy+=370*dt;f.angle+=dt*160;
  if(f.vy>0&&f.prevY<218&&f.y>=218){const d=vy0*vy0-2*370*(y0-218);const crossing=clamp((-vy0+Math.sqrt(Math.max(0,d)))/370,0,dt);s.landX=x0+f.vx*crossing;const ok=Math.abs(s.landX-s.peg)<[25,19,13][s.stage-1];s.flight=null;if(ok)round(s,tossTarget);else miss(s)}
  else if(f.x>490||f.y>310){s.landX=f.x;s.flight=null;miss(s)}
 }
 if(s.type==='pulley'){const imbalance=s.load-s.ratio*s.weight;const target=clamp(imbalance*5,-90,90);s.velocity+=(target-s.displacement)*dt*9;s.velocity*=Math.exp(-dt*5);s.displacement+=s.velocity*dt;
  if(s.checking){s.checkTime+=dt;s.stable=Math.abs(imbalance)===0&&Math.abs(s.displacement)<2.5?s.stable+dt:0;
   if(s.stable>.5){s.checking=false;round(s,pulley)}else if(s.checkTime>2.8){s.checking=false;miss(s)}}
 }}
export function stats(s){return [s.done,s.goal,3-s.misses]}
// Data exports for deterministic input-only browser regression (no runtime state injection).
export {OPP,SYN,COM,SYL};
