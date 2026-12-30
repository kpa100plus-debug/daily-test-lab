import {manualShareLabels} from './share-transport.js?v=share-menu-20261228-2';
import {showShareMenu,shareMenuLabels} from './share-menu.js?v=unified-review-20261230-1';
import {normalizeArcadeLocale,arcadeFrameLocale,buildArcadeResultShareText} from './arcade-challenge.js?v=quality-20261230-2';
const failures={ko:'공유하지 못했어요. 다시 시도해 주세요.',en:'Sharing failed. Please try again.',ja:'共有できませんでした。もう一度お試しください。','zh-CN':'分享失败，请重试。','zh-TW':'分享失敗，請重試。',es:'No se pudo compartir. Inténtalo de nuevo.',fr:'Le partage a échoué. Réessayez.',de:'Teilen fehlgeschlagen. Bitte erneut versuchen.',pt:'Falha ao compartilhar. Tente novamente.',id:'Gagal berbagi. Coba lagi.',th:'แชร์ไม่สำเร็จ โปรดลองอีกครั้ง',vi:'Chia sẻ thất bại. Vui lòng thử lại.',hi:'शेयर नहीं हो पाया। फिर कोशिश करें।',ar:'تعذرت المشاركة. حاول مرة أخرى.',ru:'Не удалось поделиться. Попробуйте снова.'};
// No global locale initialization, analytics, fetch or external network.
// Only wrapper links are shared, not embedded noindex URLs.
window.dtlArcadeShare=async(data,gameId,feedback,score)=>{
 const params=new URLSearchParams(location.search);
 const locale=arcadeFrameLocale(gameId,params.get('lang')||document.documentElement.lang||navigator.language||'ko');
 if(!/^game-(00[1-9]|0[1-9][0-9]|100)$/.test(gameId)||!['https:','http:'].includes(location.protocol)){feedback(failures[locale],'failure');return {ok:false,method:'failed'};}
 const url=new URL('/arcade/'+gameId+'/',location.origin);
 if(location.pathname.includes('/arcade/premium/'))url.searchParams.set('edition','premium');
 let routeLocale=normalizeArcadeLocale(params.get('lang')||locale);
 try {if(parent!==window&&parent.location.origin===location.origin)routeLocale=new URL(parent.location.href).searchParams.get('lang')||parent.document.documentElement.dataset.locale||locale;}catch{}
 routeLocale=normalizeArcadeLocale(routeLocale);
 url.searchParams.set('lang',routeLocale);
 const title=document.querySelector('h1')?.textContent?.trim()||String(data.title||'');
 const challenge=Number.isFinite(score)&&score>=0&&score<=1e9?Math.round(score):null;
 // 061 supplies a translated sentence; keep it if it represents the same
 // validated completed score, minus its redundant wrapper URL. Older games
 // have only KO/EN gameplay and retain that language for their result text.
 const originalText=String(data.text||'').trim().replace(/\s*·?\s*https?:\/\/[^\s]+\s*$/,'').trim();
 const numericTokens=originalText.slice(title.length).match(/\d+/g)||[];
 const translated=gameId==='game-061'&&challenge!==null&&score===challenge
   &&originalText.startsWith(title)&&numericTokens.length===1&&numericTokens[0]===String(challenge)
   &&! /https?:\/\//i.test(originalText);
 const text=translated?originalText:buildArcadeResultShareText(title,challenge,locale);
 if(challenge!==null)url.searchParams.set('challenge',String(challenge));
 const payload={title,text,url:url.href,challenge};
 let outcome;
 try{if(parent!==window&&parent.location.origin===location.origin&&typeof parent.dtlOpenArcadeShare==='function')outcome=await parent.dtlOpenArcadeShare(payload,gameId);}catch{}
 if(!outcome)outcome=await showShareMenu(payload,{locale:routeLocale});
 feedback(outcome.method==='manual'?manualShareLabels(locale)[0]:outcome.method==='social-open-requested'?shareMenuLabels(locale)[7]:outcome.method==='native-unavailable'?shareMenuLabels(locale)[8]:({copied:shareMenuLabels(locale)[4],cancelled:shareMenuLabels(locale)[5],shared:shareMenuLabels(locale)[6]})[outcome.method]||failures[locale],outcome.ok?'success':'failure');
 return outcome;
};
