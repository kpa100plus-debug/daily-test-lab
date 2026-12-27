import {gameCharacterArt} from './character-art.js';
export function ensureGameStyle(){
 if(document.getElementById('dtl-game-style'))return;
 if(!document.querySelector('link[href*="character-art.css"]')){const art=document.createElement('link');art.rel='stylesheet';art.href=new URL('../css/character-art.css',import.meta.url).href;document.head.append(art);}
 const link=document.createElement('link');link.id='dtl-game-style';link.rel='stylesheet';link.href=new URL('../css/game-enhanced.css',import.meta.url).href;
 document.head.append(link);
}
export function gameArtNode(game,placement='hero'){
 const el=document.createElement('div');el.className='dtl-game-art dtl-game-art--'+placement;el.innerHTML=gameCharacterArt(game);return el;
}
export function gameProgress(total,value=0,ariaLabel='Progress'){
 const progress=document.createElement('progress');progress.className='dtl-game-progress';progress.max=Math.max(1,total);progress.value=value;
 progress.setAttribute('aria-label',ariaLabel);return progress;
}
