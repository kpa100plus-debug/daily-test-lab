import {manualShareLabels} from './share-transport.js?v=share-menu-20261228-2';
import {showShareMenu,shareMenuLabels} from './share-menu.js?v=share-menu-20261228-2';
const messages={
 ko:{shared:'공유 앱으로 전달했어요. 실제 발송 여부는 앱에서 확인해 주세요.',copied:'내용·주소 복사됨',cancelled:'공유를 취소했어요.',failed:'공유하지 못했어요. 다시 시도해 주세요.'},
 en:{shared:'Handed to the share app. Check there to confirm delivery.',copied:'Text and link copied',cancelled:'Sharing cancelled.',failed:'Sharing failed. Please try again.'}
};
const supported=new Set(['ko','en','ja','zh-CN','zh-TW','es','fr','de','pt','id','th','vi','hi','ar','ru']);
// No global locale initialization, analytics, fetch or external network.
// Only wrapper links are shared, not embedded noindex URLs.
window.dtlArcadeShare=async(data,gameId,feedback,score)=>{
 const params=new URLSearchParams(location.search);
 const locale=(params.get('lang')||document.documentElement.lang||navigator.language||'ko').toLowerCase().startsWith('ko')?'ko':'en';
 if(!/^game-(00[1-9]|0[1-9][0-9]|100)$/.test(gameId)||!['https:','http:'].includes(location.protocol)){feedback(messages[locale].failed,'failure');return {ok:false,method:'failed'};}
 const url=new URL('/arcade/'+gameId+'/',location.origin);
 let routeLocale=locale;
 try {if(parent!==window&&parent.location.origin===location.origin)routeLocale=new URL(parent.location.href).searchParams.get('lang')||parent.document.documentElement.dataset.locale||locale;}catch{}
 if(!supported.has(routeLocale))routeLocale=locale;
 url.searchParams.set('lang',routeLocale);
 const title=document.querySelector('h1')?.textContent?.trim()||String(data.title||'');
 const originalText=String(data.text||'').trim().replace(/\s*·?\s*https?:\/\/[^\s]+\s*$/,'').trim();
 const text=Number.isFinite(score)?(locale==='ko'?title+' · 내 기록 '+score+'점! 같이 도전해 보세요.':title+' · My score: '+score+' points! Try the challenge.'):originalText;
 const challenge=Number.isFinite(score)&&score>=0&&score<=1e9?Math.round(score):null;
 if(challenge!==null)url.searchParams.set('challenge',String(challenge));
 const payload={title,text,url:url.href,challenge};
 let outcome;
 try{if(parent!==window&&parent.location.origin===location.origin&&typeof parent.dtlOpenArcadeShare==='function')outcome=await parent.dtlOpenArcadeShare(payload,gameId);}catch{}
 if(!outcome)outcome=await showShareMenu(payload,{locale});
 feedback(outcome.method==='manual'?manualShareLabels(locale)[0]:outcome.method==='social-open-requested'?shareMenuLabels(locale)[7]:outcome.method==='native-unavailable'?shareMenuLabels(locale)[8]:messages[locale][outcome.method]||messages[locale].failed,outcome.ok?'success':'failure');
 return outcome;
};
