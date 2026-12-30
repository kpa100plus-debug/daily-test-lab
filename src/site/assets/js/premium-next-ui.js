import {IDS,createGame,start,tick,dateSeed,stats,pipeWet,turnPipe,chooseObject,wordLetter,wordUndo,wordSubmit,toggleBridge,checkNetwork,mazeMove,rhythmHit,bridgeCost} from './premium-next-engine.js?v=1';
import {createSceneRotation,sceneUrl,preloadScene,safeWorldStorage} from './premium-world-rotation.js?v=1';
import {pipeGlyph,objectGlyph,hiddenBackdrop,islandMap,mazeMap,rhythmMap} from './premium-next-art.js?v=worlds-20261230-1';
import './arcade-share-bridge.js?v=quality-20261230-2';
const $=id=>document.getElementById(id),gameId=document.body.dataset.gameId,type=IDS[gameId],lang=(new URLSearchParams(location.search).get('lang')||navigator.language||'ko').startsWith('ko')?'ko':'en';
const ko=lang==='ko',tr=(a,b)=>ko?a:b;
const gameText={
 pipes:[['배관 연금술','Copperflow'],['회전하는 배관을 연결해 물길을 완성하세요.','Rotate the pipes to connect the water source and outlet.'],['각 타일을 누르면 90° 회전합니다. 청록색은 물이 흐르는 배관입니다.','Tap a tile to rotate 90°. Cyan pipes carry water.']],
 hidden:[['비밀정원 탐정','Secret Garden Detective'],['온실 속에 숨은 물건을 찾아보세요.','Find the requested objects hidden in a greenhouse.'],['찾아야 할 물건을 확인하고 그림에서 정확히 선택하세요. 오답 3회로 종료됩니다.','Choose the named objects in the scene. Three wrong selections end the round.']],
 words:[['낱말 공방','Word Workshop'],['단서에 어울리는 낱말을 글자 조각으로 만드세요.','Build the word described by the clue using the letter tiles.'],['글자를 순서대로 선택한 뒤 정답 확인을 누르세요. 지우기 또는 Backspace로 마지막 글자를 지울 수 있어요.','Choose letters in order and check your word. Undo or Backspace removes the last tile.']],
 islands:[['섬의 연결망','Island Link'],['예산 안에서 모든 섬을 다리로 연결하세요.','Link every island without exceeding your bridge budget.'],['건설할 다리를 선택하거나 취소하세요. 연결 점검 3회 안에 성공해야 합니다.','Select or remove bridges, then check connectivity. You have three checks.']],
 maze:[['미로 탐험대','Lantern Maze'],['미로 속 열쇠를 찾고 출구로 빠져나오세요.','Find the key and escape through the maze exit.'],['방향키 또는 이동 버튼으로 탐험하세요. 지도 위에서 손가락으로 밀어 이동할 수도 있어요.','Use arrows, directional buttons, or swipe the map.']],
 rhythm:[['진동 없는 박자','Silent Beat'],['빛의 박자에 맞춰 타이밍을 잡아보세요.','Time your taps to the visual beat.'],['막대가 밝은 판에 닿는 순간 ← ↑ → 키 또는 아래 버튼을 누르세요. 효과음 없이도 즐길 수 있습니다.','When a note reaches the bright pad, press ← ↑ → or tap the lane buttons. Fully playable without sound.']]
};
const [names,desc,rules]=gameText[type],title=names[ko?0:1];
const words={score:tr('점수','Score'),stage:tr('단계','Stage'),best:tr('최고 기록','Best score'),start:tr('시작하기','Start game'),restart:tr('다시 시작','Restart'),next:tr('다음 단계','Next stage'),share:tr('기록 공유','Share score'),daily:tr('오늘의 도전','Daily challenge'),regular:tr('자유 플레이','Free play'),pause:tr('일시 중지','Pause'),resume:tr('계속하기','Resume'),ready:tr('게임 준비 완료. 시작하세요.','Ready to play. Press Start.'),playing:tr('목표를 달성해 보세요!','Work toward your goal!'),won:tr('단계 클리어!','Stage cleared!'),all:tr('세 단계 모두 완료!','All three stages cleared!'),lost:tr('아쉬워요. 다시 도전하세요.','So close. Try again!'),miss:tr('다시 확인해 보세요.','Try again.'),foot:tr('무료 플레이 · 개인 최고기록은 이 기기에 저장됩니다.','Free play · Personal best stays on this device.')};
document.documentElement.lang=lang;document.title=title+' | DAILY TEST LAB';document.body.dataset.theme=type;
for(const [id,text]of Object.entries({title,description:desc[ko?0:1],rule:rules[ko?0:1],foot:words.foot,'score-label':words.score,'stage-label':words.stage,'best-label':words.best,start:words.start,restart:words.restart,next:words.next,share:words.share,daily:words.daily,pause:words.pause}))$(id).textContent=text;
const today=(()=>{let d=new Date;return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const base='dtl100:'+gameId+':premium-',keyBest=base+'best-v1',keyDaily=base+'daily-v1:'+today;
const read=k=>{try{return Number(localStorage.getItem(k))||0}catch{return 0}},write=(k,v)=>{try{localStorage.setItem(k,String(v));return true}catch{return false}};
let s,paused=false,daily=false,last=0,sound=read('dtl-premium-sound-v1')!==2,audio=null,recorded=false;
const make=(tag,c='',text='')=>{const n=document.createElement(tag);if(c)n.className=c;if(text)n.textContent=text;return n};
const button=(css,label,act)=>{const b=make('button',css,label);b.type='button';b.onclick=act;return b};
const scene=$('scene'),controls=$('controls');
const worldRotation=createSceneRotation({id:gameId,count:5,storage:safeWorldStorage()});let worldIndex=null,worldPlayed=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function message(text,result=''){$('message').textContent=text;$('message').dataset.result=result}
function soundLabel(){$('sound').textContent=sound?tr('효과음 켜짐','Sound on'):tr('효과음 꺼짐','Sound off');$('sound').setAttribute('aria-pressed',String(sound))}
function unlock(){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
function effect(kind){if(!sound||!audio)return;try{const n={tap:320,hit:680,win:880,miss:140,lose:95,start:430}[kind];if(!n)return;let os=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;os.type='sine';os.frequency.value=n;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);os.connect(g);g.connect(audio.destination);os.start(t);os.stop(t+.08)}catch{}}
$('sound').onclick=()=>{sound=!sound;write('dtl-premium-sound-v1',sound?1:2);if(sound)unlock();soundLabel()};soundLabel();
function started(){unlock();if(s.status==='ready'){start(s);worldPlayed=true;worldRotation.begin();message(words.playing);$('start').hidden=true;$('pause').hidden=false;last=0;if(document.activeElement===$('start')){scene.querySelector('button:not(:disabled)')?.focus({preventScroll:true});if(type==='maze'||type==='rhythm')scene.focus({preventScroll:true})}}}
function allowed(){if(paused||!['ready','playing'].includes(s.status))return false;started();return true}
function act(fn,...args){if(!allowed())return false;const ok=fn(s,...args);message(ok?words.playing:words.miss);paint(true);return ok}
function prep(stage=1,score=0){s=createGame(type,stage,daily?dateSeed(today):Date.now(),lang,score);s.reduceMotion=reduced;if(worldIndex===null)worldIndex=worldRotation.reserve();else if(worldPlayed)worldIndex=worldRotation.next();worldPlayed=false;s.worldIndex=worldIndex;scene.dataset.worldIndex=String(s.worldIndex);scene.style.setProperty('--world-bg','url('+sceneUrl(gameId,s.worldIndex)+')');preloadScene(gameId,s.worldIndex);preloadScene(gameId,worldRotation.peek());paused=false;recorded=false;last=0;scene.replaceChildren();controls.replaceChildren();setup();message(words.ready);$('start').hidden=false;$('pause').hidden=true;$('next').hidden=true;$('share').hidden=true;$('pause').textContent=words.pause;paint(true)}
function setup(){
 scene.dataset.kind=type;scene.tabIndex=0;scene.setAttribute('aria-label',title);
 if(type==='pipes'){
 const grid=make('div','pipe-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label',tr('배관 타일','Pipe tiles'));for(let i=0;i<25;i++){const b=button('pipe-tile','',()=>act(turnPipe,i));b.dataset.index=i;b.setAttribute('aria-label',tr('배관','Pipe')+' '+(i+1));grid.append(b)}scene.append(grid);
 }else if(type==='hidden'){
 const targets=make('div','target-row');targets.id='targets';scene.append(targets);
 const map=make('div','garden-map');map.id='garden';map.innerHTML='<svg viewBox="0 0 480 320" aria-hidden="true"><rect width="480" height="320" fill="transparent"/></svg>';for(const o of s.objects){let b=button('hidden-object','',()=>act(chooseObject,o.id));b.dataset.object=o.id;b.style.left=o.x+'%';b.style.top=o.y+'%';b.innerHTML=objectGlyph(o.id);b.setAttribute('aria-label',o[lang]);map.append(b)}scene.append(map);
 }else if(type==='words'){
 const panel=make('div','word-panel');const clue=make('p','word-clue');clue.id='clue';const answer=make('div','answer-row');answer.id='answer';const tray=make('div','letter-tray');tray.id='letters';panel.append(clue,answer,tray);scene.append(panel);controls.append(button('secondary',tr('지우기','Undo'),()=>act(wordUndo)),button('primary',tr('정답 확인','Check answer'),()=>act(wordSubmit)));
 }else if(type==='islands'){
 const map=make('div','island-map');map.id='islands';scene.append(map);const list=make('div','bridge-list');list.id='bridges';for(const e of s.edges){const label=String.fromCharCode(65+e.a)+' – '+String.fromCharCode(65+e.b)+' · '+e.cost;const b=button('bridge',label,()=>act(toggleBridge,e.id));b.dataset.edge=e.id;list.append(b)}scene.append(list);controls.append(button('primary',tr('연결 점검','Check network'),()=>act(checkNetwork)));
 }else if(type==='maze'){
 const map=make('div','maze-map');map.id='maze';scene.append(map);
 const nav=make('div','maze-controls');for(const [dir,label]of [[1,'↑'],[0,'←'],[3,'↓'],[2,'→']]){const b=button('secondary',label,()=>act(mazeMove,dir));b.dataset.direction=dir;b.setAttribute('aria-label',[tr('왼쪽','Left'),tr('위','Up'),tr('오른쪽','Right'),tr('아래','Down')][dir]);nav.append(b)}controls.append(nav);
 }else if(type==='rhythm'){
 const map=make('div','rhythm-map');map.id='rhythm';scene.append(map);for(let i=0;i<3;i++){const b=button('rhythm-pad',['←','↑','→'][i],()=>act(rhythmHit,i));b.dataset.lane=i;b.setAttribute('aria-label',[tr('왼쪽 박자','Left beat'),tr('중앙 박자','Middle beat'),tr('오른쪽 박자','Right beat')][i]);controls.append(b)}
 }
}
let renderedWord='';
function paint(force=false){
 const [a,b,c]=stats(s);$('score').textContent=s.score;$('stage').textContent=s.stage+'/3';$('best').textContent=read(daily?keyDaily:keyBest);$('best-label').textContent=daily?tr('오늘 최고','Daily best'):words.best;
 const extraLabels={pipes:tr('남은 회전','Turns left'),hidden:tr('남은 시간','Time left'),words:tr('남은 시간','Time left'),islands:tr('남은 예산','Budget left'),maze:tr('남은 이동','Moves left'),rhythm:tr('연속 성공','Combo')};
 $('extra-label').textContent=extraLabels[type];$('extra').textContent=c+(['hidden','words'].includes(type)?'s':'');$('progress').max=Math.max(1,b);$('progress').value=Math.min(a,b);$('progress-text').textContent=a+' / '+b;
 const status={pipes:tr('물 흐름','Water flow'),hidden:tr('찾은 물건','Objects found'),words:tr('완성 단어','Words solved'),islands:tr('연결한 섬','Islands connected'),maze:tr('열쇠 · 출구','Key · exit'),rhythm:tr('목표 적중','Target hits')}[type];$('progress-label').textContent=status;
 const info={pipes:tr('왼쪽 급수구 → 오른쪽 출구','Inlet on left → outlet on right'),hidden:tr('남은 오답 기회 ','Wrong choices left: ')+(3-s.misses),words:tr('남은 오답 기회 ','Wrong guesses left: ')+(3-s.misses),islands:tr('남은 점검 ','Checks left: ')+(3-s.misses)+' · '+tr('시간 ','Time ')+Math.max(0,Math.ceil(s.limit-s.time))+'s',maze:tr('● 탐험자 · ○ 열쇠 · ▣ 출구','● Explorer · ○ Key · ▣ Exit')+' · '+tr('시간 ','Time ')+Math.max(0,Math.ceil(s.seconds-s.time))+'s',rhythm:tr('놓친 박자 ','Missed notes: ')+s.misses+' · '+tr('잘못 누른 박자 ','Wrong taps: ')+s.strikes};$('scene-info').textContent=info[type];
 $('game').dataset.status=s.status;$('game').dataset.motion=s.status==='playing'&&!paused&&type==='rhythm'?'active':'idle';
 const stopped=s.status==='won'||s.status==='lost';
 if(type==='pipes'&&force){const wet=pipeWet(s);for(const [i,n]of [...scene.querySelectorAll('.pipe-tile')].entries()){n.innerHTML=pipeGlyph(s.pipes[i],wet.has(i),i===s.entry,i===s.exit);n.dataset.mask=s.pipes[i];n.dataset.entry=String(i===s.entry);n.dataset.exit=String(i===s.exit);n.dataset.wet=String(wet.has(i));n.setAttribute('aria-label',tr('배관','Pipe')+' '+(i+1)+' · '+([['위','up'],['오른쪽','right'],['아래','down'],['왼쪽','left']].filter((d,j)=>s.pipes[i]&(1<<j)).map(d=>d[ko?0:1]).join(', '))+(i===s.entry?tr(' · 급수',' · inlet'):i===s.exit?tr(' · 출구',' · outlet'):''));n.disabled=stopped;}}
 if(type==='hidden'&&force){const t=$('targets');t.replaceChildren();for(const id of s.targets){const o=s.objects.find(x=>x.id===id);const item=make('span','target'+(s.found.includes(id)?' found':''),o[lang]);item.dataset.target=id;item.innerHTML=objectGlyph(id)+'<span>'+o[lang]+'</span>';t.append(item)};for(const n of scene.querySelectorAll('.hidden-object')){n.disabled=stopped||s.found.includes(n.dataset.object);n.classList.toggle('found',s.found.includes(n.dataset.object));}}
 if(type==='words'&&force){const clue=$('clue');clue.textContent=s.clue;const answer=$('answer');answer.replaceChildren();for(let i=0;i<s.answer.length;i++){answer.append(make('span','answer-tile',s.chosen[i]===undefined?'·':s.letters[s.chosen[i]].c))}
 const signature=s.answer+'|'+s.chosen.join(',');if(renderedWord!==signature||!$('letters').children.length){renderedWord=signature;const tray=$('letters'),focusId=document.activeElement?.dataset.letter;tray.replaceChildren();for(const item of s.letters){const n=button('letter-tile',item.c,()=>act(wordLetter,item.i));n.dataset.letter=item.i;n.disabled=s.chosen.includes(item.i)||stopped;tray.append(n);}if(focusId!==undefined){([...tray.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.letter===focusId)||tray.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});}}
 }
 if(type==='islands'&&force){$('islands').innerHTML=islandMap(s);for(const n of scene.querySelectorAll('.bridge')){const i=+n.dataset.edge;n.setAttribute('aria-pressed',String(s.selected.includes(i)));n.disabled=stopped;}}
 if(type==='maze'&&force){$('maze').innerHTML=mazeMap(s);$('maze').dataset.player=s.player;$('maze').dataset.key=s.hasKey?'collected':'waiting';}
 if(type==='rhythm'){const m=$('rhythm');m.innerHTML=rhythmMap(s);}
 while(s.events.length)effect(s.events.shift());if(stopped)complete();
}
function complete(){if(recorded)return;recorded=true;const best=Math.max(read(keyBest),s.score);write(keyBest,best);if(daily)write(keyDaily,Math.max(read(keyDaily),s.score));$('best').textContent=read(daily?keyDaily:keyBest);$('start').hidden=true;$('pause').hidden=true;$('share').hidden=false;$('next').hidden=s.status!=='won'||s.stage===3;
 if(s.status==='won'){message(s.stage===3?words.all:words.won,'won');try{parent.postMessage({type:'dtl100-score',id:gameId,edition:'premium',score:s.score,completed:true},location.origin)}catch{}}else message(words.lost,'lost');}
let lastPaint=0;
function loop(t){if(!last)last=t;const delta=(t-last)/1000;last=t;if(s.status==='playing'&&!paused){tick(s,delta);if(type==='rhythm'||t-lastPaint>120||s.status!=='playing'){paint(s.status!=='playing');lastPaint=t}}requestAnimationFrame(loop)}
$('start').onclick=()=>{started();paint(true)};$('restart').onclick=()=>prep();$('next').onclick=()=>{if(s.status==='won'&&s.stage<3){prep(s.stage+1,s.score);started();paint(true)}};
$('pause').onclick=()=>{if(s.status!=='playing')return;paused=!paused;last=0;$('pause').textContent=paused?words.resume:words.pause;message(paused?words.pause:words.playing);paint(true)};
$('daily').onclick=()=>{daily=!daily;$('daily').textContent=daily?words.regular:words.daily;$('daily').setAttribute('aria-pressed',String(daily));prep()};
$('share').onclick=async()=>{try{await window.dtlArcadeShare({title,text:title+' · '+words.score+': '+s.score},gameId,(m,k)=>message(m,k==='success'?'won':''),s.score)}catch{message(tr('공유 창을 열지 못했습니다.','Sharing unavailable.'))}};
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||paused)return;const keys={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:3};if(type==='maze'&&Object.hasOwn(keys,e.key)){e.preventDefault();act(mazeMove,keys[e.key]);}else if(type==='rhythm'&&Object.hasOwn(keys,e.key)&&keys[e.key]<3&&!e.repeat){e.preventDefault();act(rhythmHit,keys[e.key]);}else if(type==='words'&&e.key==='Backspace'){e.preventDefault();act(wordUndo);}else if(type==='pipes'&&Object.hasOwn(keys,e.key)){const tiles=[...scene.querySelectorAll('.pipe-tile')],i=tiles.indexOf(document.activeElement);if(i>=0){e.preventDefault();const j=i+[-1,-5,1,5][keys[e.key]];if(j>=0&&j<25)tiles[j].focus();}}});
let swipe=null;scene.addEventListener('pointerdown',e=>{if(type==='maze'){swipe=[e.clientX,e.clientY];scene.setPointerCapture?.(e.pointerId)}});scene.addEventListener('pointerup',e=>{if(type!=='maze'||!swipe)return;let dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;act(mazeMove,Math.abs(dx)>Math.abs(dy)?dx<0?0:2:dy<0?1:3)});
document.addEventListener('visibilitychange',()=>{last=0;});
const editable=e=>e instanceof Element&&!!e.closest('input,textarea,select,[contenteditable=true]');document.addEventListener('contextmenu',e=>{if(!editable(e.target))e.preventDefault()});document.addEventListener('dragstart',e=>{if(!editable(e.target))e.preventDefault()});
prep();requestAnimationFrame(loop);
