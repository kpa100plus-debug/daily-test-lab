import {playEffect} from './fun-sound.js';
import {GAME_MODES,getChallengeDate,premiumLabel} from './game-premium.js';
import {LOGIC_PATH_LEVELS,createLogicPath,createLogicPathState,moveLogicPath,pathNeighbors,scoreLogicPath,readLogicPathRecords,logicPathRecordId,saveLogicPathResult,formatLogicPathScore} from './logic-path-engine.js';
import {logicLabel} from './logic-path-labels.js';
import {observationLabel} from './observation-labels.js';
import {getCurrentLocale} from './locale.js?v=i18n-20261226-8';
import {shareOrCopy,shareStatusMessage,createResultShareTools} from './share-service.js?v=unified-review-20261230-2';
import {awardReward,rewardFeedback} from './reward-service.js';
import {gameArtNode,ensureGameStyle} from './game-visual.js';

export function mountLogicPathGame({app,game,nextGame,toSiteUrl}){
 ensureGameStyle();
 const locale=getCurrentLocale(),l=key=>logicLabel(locale,key),p=key=>premiumLabel(locale,key),o=key=>observationLabel(locale,key);
 let mode=GAME_MODES.includes(new URLSearchParams(location.search).get('mode'))?new URLSearchParams(location.search).get('mode'):'classic',date=getChallengeDate();
 const el=(tag,cls,text)=>{const node=document.createElement(tag);node.className=cls||'';if(text!==undefined)node.textContent=text;return node;};
 const btn=(cls,text,action)=>{let n=el('button',cls,text);n.type='button';n.addEventListener('click',action);return n;};
 const display=screen=>{app.replaceChildren(screen);app.focus({preventScroll:true});};
 const stat=(title,value)=>{const n=el('div','mini-game-result-stat');n.append(el('span','',title),el('strong','',value));return n;};
 function intro(){
  date=getChallengeDate();const record=readLogicPathRecords()[logicPathRecordId(mode,date)];
  const screen=el('div','mini-game-intro logic-path-intro');screen.dataset.screen='intro';screen.dataset.accent='violet';
  const meta=el('div','mini-game-meta-row');meta.append(el('span','',game.category),el('span','',game.duration));
  const group=el('div','mini-game-difficulty'),heading=el('h2','',p('choose')),grid=el('div','mini-game-mode-grid');heading.id='logic-mode-title';grid.setAttribute('role','group');grid.setAttribute('aria-labelledby',heading.id);
  for(const choice of GAME_MODES){
   const option=btn('mini-game-mode-option','',()=>{mode=choice;intro();app.querySelector('[data-mode="'+choice+'"]')?.focus({preventScroll:true});});
   option.dataset.mode=choice;option.setAttribute('aria-pressed',String(mode===choice));const size=LOGIC_PATH_LEVELS[choice].size;
   option.append(el('strong','',p(choice)),el('small','',size+'×'+size+(choice==='advanced'?' · '+l('optimal'):'')));grid.append(option);
  }
  group.append(heading,grid,el('p','mini-game-mode-note',mode==='daily'?date+' · '+p('zone')+' · '+p('local'):o('localHint')));
  const best=el('div','mini-game-intro-record');best.append(el('span','',mode==='daily'?p('todayBest'):o('best')),el('strong','',record?formatLogicPathScore(record.best,locale):o('noRecord')),el('small','',record?o('attempts')+': '+record.attempts:o('first')));
  screen.append(gameArtNode(game),meta,el('p','section-kicker','LOGIC PATH LAB'),el('h1','',game.title),el('p','mini-game-lead',game.description),group,best,btn('mini-game-start-button',o('start'),start),el('p','mini-game-instruction',game.instruction));display(screen);
 }
 function start(){
  date=getChallengeDate();const board=createLogicPath(mode,date);let state=createLogicPathState(board),finished=false;
  const screen=el('div','logic-path-screen');screen.dataset.screen='play';screen.tabIndex=0;
  const top=el('div','mini-game-play-top');const moves=el('span','',l('steps')+': 0'),time=el('span','','0.00s');top.append(moves,time,btn('mini-game-exit',p('exit'),()=>{finished=true;intro();}));
  const legend=el('div','logic-path-legend');for(const [name,mark] of [['start','S'],['goal','★'],['wall','■'],['current','●']])legend.append(el('span','',mark+' '+l(name)));
  const grid=el('div','logic-path-grid');grid.dataset.size=String(board.size);grid.setAttribute('role','group');grid.setAttribute('aria-label',l('grid'));
  const live=el('p','logic-path-status',game.instruction);live.setAttribute('role','status');
  const controls=el('div','logic-direction-grid');controls.setAttribute('role','group');controls.setAttribute('aria-label',l('directions'));
  const dirs=[['up','↑',-board.size],['left','←',-1],['down','↓',board.size],['right','→',1]];
  const directionButtons=dirs.map(([key,arrow,delta])=>{const b=btn('logic-direction',arrow,()=>move(state.position+delta));b.dataset.direction=key;b.setAttribute('aria-label',l(key));controls.append(b);return [b,delta];});
  let startedAt=performance.now();const cells=board.tiles.map((open,index)=>{const cell=btn('logic-path-cell','',()=>move(index));cell.dataset.open=String(open);cell.setAttribute('aria-label',l(open?'move':'wall')+' '+(index+1));grid.append(cell);return cell;});
  screen.append(top,legend,grid,live,controls);display(screen);screen.focus({preventScroll:true});
  grid.style.setProperty('--logic-size',board.size);
  function refresh(){
   const neighbors=pathNeighbors(state.position,board.size);
   const visited=new Set(state.steps);
   cells.forEach((cell,index)=>{
    const current=index===state.position,goal=index===board.goal,startAt=index===board.start;
    cell.classList.toggle('is-current',current);cell.classList.toggle('is-visited',visited.has(index));cell.classList.toggle('is-goal',goal);cell.classList.toggle('is-start',startAt);
    cell.textContent=current?'●':goal?'★':startAt?'S':'';
    cell.disabled=finished||!board.tiles[index]||!neighbors.includes(index);
    cell.setAttribute('aria-label',(current?l('current'):goal?l('goal'):startAt?l('start'):l(board.tiles[index]?'move':'wall'))+' '+(index+1));
   });
   directionButtons.forEach(([b,delta])=>{const destination=state.position+delta;b.disabled=finished||!neighbors.includes(destination)||!board.tiles[destination];});
   moves.textContent=l('steps')+': '+state.moves;
  }
  let shown=-1;function tick(){if(finished||!screen.isConnected)return;const tenth=Math.floor((performance.now()-startedAt)/100);if(tenth!==shown){shown=tenth;time.textContent=(tenth/10).toFixed(1)+'s';}requestAnimationFrame(tick);}
  function move(target){
   if(finished||!screen.isConnected)return;const next=moveLogicPath(board,state,target);if(next===state)return;state=next;
   if(state.finished){finished=true;refresh();result(scoreLogicPath(board,state,Math.max(0,performance.now()-startedAt)));return;}
   refresh();if(document.activeElement?.disabled||!screen.contains(document.activeElement))screen.focus({preventScroll:true});
  }
  screen.addEventListener('keydown',event=>{const offsets={ArrowUp:-board.size,ArrowDown:board.size,ArrowLeft:-1,ArrowRight:1};if(Object.hasOwn(offsets,event.key)){event.preventDefault();move(state.position+offsets[event.key]);}});
  refresh();requestAnimationFrame(()=>{startedAt=performance.now();tick();});
 }
 function result(score){
  if(!score)return intro();
  playEffect('success');
  const saved=saveLogicPathResult(mode,date,score);
  const reward=awardReward({type:'game',slug:game.slug,mode,score:score.moves-score.optimal,scoreDirection:'lower'});
  const screen=el('div','mini-game-result');screen.dataset.screen='result';screen.dataset.accent='violet';
  const hero=el('div','mini-game-result-hero');hero.append(el('p','mini-game-result-kicker',p(mode)+(mode==='daily'?' · '+date:'')),gameArtNode(game,'result'),el('span','mini-game-result-label',o(saved.newBest?'newBest':'result')),el('h1','observation-score',formatLogicPathScore(score,locale)),el('strong','',l(score.perfect?'perfect':'finish')));
  const detail=el('div','mini-game-result-detail'),stats=el('div','mini-game-result-stats'),feedback=el('p','mini-game-extra-message',rewardFeedback(reward,locale));feedback.setAttribute('aria-live','polite');
  stats.append(stat(l('steps'),String(score.moves)),stat(l('optimal'),String(score.optimal)),stat(l('excess'),String(score.moves-score.optimal)),stat(o('best'),formatLogicPathScore(saved.record.best,locale)));
  const actions=el('div','mini-game-result-actions'),shareStatus=el('p','share-status');shareStatus.setAttribute('aria-live','polite');
  const url=new URL(toSiteUrl('/game/'+game.slug+'/'),location.origin);if(mode!=='classic')url.searchParams.set('mode',mode);
  const shareData={title:game.title+' | DAILY TEST LAB',text:game.title+' · '+p(mode)+' · '+formatLogicPathScore(score,locale),url:url.href};
  const share=btn('mini-game-share-button',o('share'),async()=>{
   const out=await shareOrCopy(shareData);
   shareStatus.textContent=shareStatusMessage(out.method,locale);if(out.ok)awardReward({type:'share',slug:'game:'+game.slug,success:true});
  });
  const next=el('a','mini-game-next-button',nextGame.shortTitle+' →');next.href=toSiteUrl('/game/'+nextGame.slug+'/');
  actions.append(btn('mini-game-replay-button',o('retry'),start),share,next,btn('mini-game-change-mode',p('change'),intro));
  const shareTools=createResultShareTools({data:shareData,image:{title:game.title,result:formatLogicPathScore(score,locale),summary:l(score.perfect?'perfect':'finish'),artMarkup:gameArtNode(game).innerHTML,url:url.href,locale},status:shareStatus,onAction:out=>{if(out.ok&&['copied','shared'].includes(out.method))awardReward({type:'share',slug:'game:'+game.slug,success:true});}});
  detail.append(stats,feedback,el('p','mini-game-sync-status',saved.stored?p('local'):p('unavailable')),actions,shareTools,shareStatus);screen.append(hero,detail);display(screen);
 }
 intro();
}
