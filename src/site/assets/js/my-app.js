import { formatGameScore } from './mini-game-engine.js';
import { readObservationRecords, formatObservationScore } from './observation-engine.js';
import { readLogicPathRecords, formatLogicPathScore } from './logic-path-engine.js';
import { getCurrentLocale,localizeContentData,getMessage } from './locale.js?v=i18n-20261226-8';
import { readLocalGameRecords } from './member-service.js';
import { renderRewardPanel,funLabels } from './fun-ui.js';
import { brandCharacterArt,gameCharacterArt } from './character-art.js';
const appUrl=new URL(import.meta.url),base=appUrl.pathname.replace(/\/assets\/js\/my-app\.js$/,'');
const gamesUrl=new URL('../../data/mini-games.json',import.meta.url);
const dashboard=document.querySelector('#member-dashboard');
document.documentElement.dataset.buildStep='REF-DTL-FUN-REWARD-REVENUE-20261227-KST';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function recordCard(game,records){
 let record=records[game.slug];let formatted;
 if(game.slug==='logic-path'){record=readLogicPathRecords().classic;formatted=record?formatLogicPathScore(record.best,getCurrentLocale()):null;}
 else if(game.localOnly){record=readObservationRecords().classic;formatted=record?formatObservationScore(record.best,getCurrentLocale()):null;}
 else formatted=record?formatGameScore(game.slug,record.best):null;
 const a=el('a','member-record-card');a.href=base+'/game/'+game.slug+'/';a.dataset.accent=game.accent;
 const art=el('div','member-record-icon');art.innerHTML=gameCharacterArt(game);a.append(art,el('span','member-record-category',game.category),el('h3','',game.title),el('strong','member-record-value',formatted||getMessage(getCurrentLocale(),'start')),el('small','',record?String(record.attempts||0):''),el('b','',getMessage(getCurrentLocale(),'start')+' →'));return a;
}
let requestGeneration=0;
async function initialize(){
 const generation=++requestGeneration;
 const t=funLabels();document.querySelector('#member-title')?.replaceChildren(t.collection);
 const heroArt=document.querySelector('.member-hero-badge');if(heroArt)heroArt.innerHTML=brandCharacterArt({variant:2});
 const reward=el('section','fun-reward-panel');reward.id='my-reward-collection';renderRewardPanel(reward,{full:true,basePath:base,art:brandCharacterArt});
 dashboard?.replaceChildren(reward);
 try{const [response,testRes,balanceRes]=await Promise.all([fetch(gamesUrl),fetch(new URL('../../data/tests.json',import.meta.url)),fetch(new URL('../../data/balance-games.json',import.meta.url))]);if(!response.ok)return;const data=await localizeContentData(await response.json());const games=data.items.filter(g=>g.status==='published'),local=readLocalGameRecords();const section=el('section','member-record-section');section.append(el('h2','',getMessage(getCurrentLocale(),'records')));const grid=el('div','member-record-grid');grid.append(...games.map(g=>recordCard(g,local)));section.append(grid);
 const cardLabels={};for(const g of games)cardLabels['game:'+g.slug]=g.title;
 for(const [mode,r] of [['test',testRes],['balance',balanceRes]])if(r.ok){const localized=await localizeContentData(await r.json());for(const x of localized.items||[])cardLabels[mode+':'+x.slug]=x.title;}
 if(generation!==requestGeneration)return;
 renderRewardPanel(reward,{full:true,basePath:base,art:brandCharacterArt,cardLabels});dashboard?.replaceChildren(reward,section);}
 catch{ /* Local reward collection remains usable offline. */ }
}
document.addEventListener('daily-test-lab:locale-ready',initialize);
window.addEventListener('pageshow',initialize);
initialize();
