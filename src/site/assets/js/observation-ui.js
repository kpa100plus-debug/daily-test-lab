import {playEffect} from './fun-sound.js';
import { GAME_MODES, getChallengeDate, premiumLabel } from './game-premium.js';
import { OBSERVATION_LEVELS, createObservationChallenge, scoreObservation, readObservationRecords,
  saveObservationResult, observationRecordId, formatObservationScore } from './observation-engine.js';
import { observationLabel } from './observation-labels.js';
import { getCurrentLocale } from './locale.js?v=i18n-20261226-8';
import {gameArtNode,gameProgress,ensureGameStyle} from './game-visual.js';
import {awardReward,rewardFeedback} from './reward-service.js';
import { shareOrCopy,shareStatusMessage,createResultShareTools } from './share-service.js?v=unified-review-20261230-2';

export function mountObservationGame({ app, game, nextGame, toSiteUrl }) {
  ensureGameStyle();
  const locale = getCurrentLocale();
  const l = key => observationLabel(locale,key);
  const p = key => premiumLabel(locale,key);
  let mode = GAME_MODES.includes(new URLSearchParams(location.search).get('mode'))
    ? new URLSearchParams(location.search).get('mode') : 'classic';
  let date = getChallengeDate();
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls || '';
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const btn = (cls,text,action) => {
    const node = el('button',cls,text); node.type = 'button'; node.addEventListener('click',action); return node;
  };
  const display = (screen, scroll = false) => {
    app.replaceChildren(screen); app.focus({preventScroll:true});
    if (scroll) app.scrollIntoView({block:'start',behavior:'instant'});
  };
  const record = () => readObservationRecords()[observationRecordId(mode,date)];
  const format = score => formatObservationScore(score,locale);
  const descriptions = candidate => {
    const profile=OBSERVATION_LEVELS[candidate];
    return `${profile.columns}×${profile.rows} · ${p('round')} × ${profile.rounds}`;
  };
  function difficulty() {
    const group = el('section','mini-game-difficulty');
    const title = el('h2','',p('choose')); title.id='observation-mode-title';
    const grid=el('div','mini-game-mode-grid'); grid.setAttribute('role','group'); grid.setAttribute('aria-labelledby',title.id);
    for(const option of GAME_MODES){
      const button=btn('mini-game-mode-option','',()=>{ mode=option; intro(); app.querySelector(`[data-mode="${option}"]`)?.focus({preventScroll:true}); });
      button.dataset.mode=option; button.setAttribute('aria-pressed',String(mode===option));
      button.append(el('strong','',p(option)),el('small','',descriptions(option)));
      grid.append(button);
    }
    const note=el('p','mini-game-mode-note',mode==='daily'?`${date} · ${p('zone')} · ${p('local')}`:l('localHint'));
    group.append(title,grid,note); return group;
  }
  function intro(){
    date=getChallengeDate();
    const current=record();
    const screen=el('div','mini-game-intro'); screen.dataset.screen='intro'; screen.dataset.accent=game.accent;
    const meta=el('div','mini-game-meta-row');
    meta.append(el('span','',game.category),el('span','',game.duration),el('span','','무료 · 설치 없음'));
    const best=el('div','mini-game-intro-record');
    best.append(el('span','',mode==='daily'?p('todayBest'):l('best')),el('strong','',current?format(current.best):l('noRecord')),
      el('small','',current?`${l('attempts')}: ${current.attempts}`:l('first')));
    const icon=gameArtNode(game);
    screen.append(icon,meta,el('p','section-kicker','OBSERVATION LAB'),el('h1','',game.title),el('p','mini-game-lead',game.description),
      difficulty(),best,btn('mini-game-start-button',l('start'),start),el('p','mini-game-instruction',game.instruction));
    display(screen);
  }
  function start(){
    date=getChallengeDate();
    const boards=createObservationChallenge(mode,date);
    const selections=[]; let elapsed=0; let turn=0;
    let finalized=false;
    const screen=el('div','observation-game-screen'); screen.dataset.screen='play'; 
    const top=el('div','mini-game-play-top');
    const progress=el('span','');
    const counter=el('span','observation-correct','0/0');
    top.append(progress,counter,btn('mini-game-exit',p('exit'),intro));
    const bar=gameProgress(boards.length,0,p("round"));
    const prompt=el('h2','observation-prompt',l('find'));
    const board=el('div','observation-board'); board.setAttribute('role','group'); board.setAttribute('aria-label',l('grid'));
    const status=el('p','observation-feedback',l('aim')); status.setAttribute('role','status');
    const next=btn('observation-next',l('next'),()=>{
      if(next.disabled||finalized||!screen.isConnected) return;
      if(turn===boards.length-1){finalized=true;next.disabled=true;result(scoreObservation(boards,selections,elapsed));}
      else { turn++; renderRound(); }
    }); 
    const lower=el('div','observation-controls'); lower.append(status,next);
    screen.append(top,bar,prompt,board,lower); display(screen,true);
    function renderRound(){
      const puzzle=boards[turn]; let locked=false;
      // Time accumulates only while a puzzle is visible and awaiting a selection.
      let startedAt=performance.now();
      progress.textContent=`${p('round')} ${turn+1}/${boards.length}`;
      status.textContent=l('aim'); status.className='observation-feedback';
      next.disabled=true; next.textContent=turn===boards.length-1?l('finish'):l('next');
      board.dataset.columns=String(puzzle.columns); board.dataset.round=String(turn+1);
      const tiles=puzzle.tiles.map((symbol,index)=>{
        const tile=btn('observation-tile',symbol,()=>{
          if(locked || !screen.isConnected) return;
          locked=true; elapsed+=Math.max(0,performance.now()-startedAt); selections.push(index);bar.value=selections.length;
          const correct=index===puzzle.target;
          for(const button of tiles) button.disabled=true;
          tiles[puzzle.target].classList.add('is-correct');
          if(!correct) tile.classList.add('is-wrong');
          const count=selections.reduce((n,choice,i)=>n+Number(choice===boards[i].target),0);
          counter.textContent=`${count}/${selections.length}`;
          status.textContent=l(correct?'correct':'incorrect');
          status.classList.add(correct?'is-correct':'is-wrong');
          next.disabled=false; next.focus({preventScroll:true});
        });
        tile.setAttribute('aria-label',`${l('tile')} ${index+1}: ${symbol}`);
        return tile;
      });
      board.replaceChildren(...tiles);
      if (turn>0) app.scrollIntoView({block:'start',behavior:'instant'});
      requestAnimationFrame(()=>{ if(!locked && screen.isConnected) startedAt=performance.now(); });
      tiles[0]?.focus({preventScroll:true});
    }
    renderRound();
  }
  function result(score){
    if(!score) return intro();
    playEffect('success');
    const { record: saved, newBest, stored }=saveObservationResult(mode,date,score);
    const reward=awardReward({type:'game',slug:game.slug,mode,score:score.correct,scoreDirection:'higher'});
    const screen=el('div','mini-game-result'); screen.dataset.screen='result'; screen.dataset.accent=game.accent;
    const hero=el('div','mini-game-result-hero');
    hero.append(el('p','mini-game-result-kicker',`${p(mode)}${mode==='daily'?' · '+date:''}`),gameArtNode(game,'result'),
      el('span','mini-game-result-label',l(newBest?'newBest':'result')),el('h1','observation-score',format(score)),el('strong','',l('aim')));
    const detail=el('div','mini-game-result-detail');
    const stats=el('div','mini-game-result-stats');
    const stat=(title,value)=>{const card=el('div','mini-game-result-stat');card.append(el('span','',title),el('strong','',value));return card;};
    stats.append(stat(l('best'),format(saved.best)),stat(l('attempts'),String(saved.attempts)));
    const shareStatus=el('p','share-status'); shareStatus.setAttribute('aria-live','polite');
    const link=new URL(toSiteUrl('/game/observation/'),location.origin);
    if(mode!=='classic') link.searchParams.set('mode',mode);
    const shareData={title:`${game.title} | DAILY TEST LAB`,text:`${game.title} · ${p(mode)}${mode==='daily'?' · '+date:''} · ${format(score)}`,url:link.href};
    const share=btn('mini-game-share-button',l('share'),async()=>{
      const output=await shareOrCopy(shareData);
      shareStatus.textContent=shareStatusMessage(output.method,locale);
      if(output.ok)awardReward({type:'share',slug:'game:'+game.slug,success:true});
    });
    const actions=el('div','mini-game-result-actions');
    const next=el('a','mini-game-next-button',nextGame.shortTitle+' →'); next.href=toSiteUrl('/game/'+nextGame.slug+'/');
    actions.append(btn('mini-game-replay-button',l('retry'),start),share,next,btn('mini-game-change-mode',p('change'),intro));
    const feedback=el('p','mini-game-extra-message',rewardFeedback(reward,locale));feedback.setAttribute('aria-live','polite');
    const shareTools=createResultShareTools({data:shareData,image:{title:game.title,result:format(score),summary:l('aim'),artMarkup:gameArtNode(game).innerHTML,url:link.href,locale},status:shareStatus,onAction:out=>{if(out.ok&&['copied','shared'].includes(out.method))awardReward({type:'share',slug:'game:'+game.slug,success:true});}});
    detail.append(stats,feedback,el('p','mini-game-sync-status',stored?p('local'):p('unavailable')),actions,shareTools,shareStatus);
    screen.append(hero,detail); display(screen,true);
  }
  intro();
}
