import {getCurrentLocale,getMessage} from './locale.js?v=i18n-20261226-8';
import {shareOrCopy,shareStatusMessage} from './share-service.js?v=unified-review-20261230-2';
import {readSharedChallenge,arcadeChallengeUrl,challengeLabels,buildArcadeShareText,arcadeFrameLocale,createArcadeResultShareHandler,explicitArcadeLocale} from './arcade-challenge.js?v=quality-20261230-2';
const recordKey='dtl100:completed:v1',premiumRecordKey='dtl100:premium-completed:v1';
function records(key=recordKey){try{const data=JSON.parse(localStorage.getItem(key)||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{}}catch{return {}}}
function saveRecord(id,score,edition){try{const target=edition==='premium'?premiumRecordKey:recordKey;const data=records(target);data[id]={score:Math.max(Number(data[id]?.score)||0,score),date:new Date().toISOString().slice(0,10)};localStorage.setItem(target,JSON.stringify(data));return true}catch{return false}}
function updateRecords(){const count=Object.keys(records()).filter(k=>/^game-(00[1-9]|0[1-9][0-9]|100)$/.test(k)).length;const elem=document.querySelector('#arcade-local-completions');if(elem)elem.textContent=String(count);const badge=document.querySelector('#arcade-local-badge');if(badge)badge.textContent=count>=50?'🌟 50종 탐험':count>=10?'★ 10종 탐험':count?'✦ 첫 게임 완료':'첫 도전 준비'}
updateRecords();
function updatePremiumRecords(){const n=Object.keys(records(premiumRecordKey)).filter(k=>['game-006','game-014','game-021','game-061','game-062','game-063','game-012','game-031','game-041','game-071','game-081','game-092','game-003','game-015','game-034','game-052','game-055','game-070','game-075','game-093','game-008','game-013','game-024','game-039','game-048','game-053','game-065','game-076','game-084','game-098','game-001','game-002','game-005','game-011','game-019','game-025','game-026','game-032','game-038','game-044','game-047','game-051','game-056','game-058','game-060','game-064','game-067','game-072','game-080','game-091','game-004','game-007','game-009','game-010','game-016','game-017','game-018','game-020','game-022','game-023'].includes(k)).length;const el=document.getElementById('premium-local-completions');if(el)el.textContent=n+' / 60';}
updatePremiumRecords();
const search=document.querySelector('#arcade-search');
const collection=document.querySelector('#arcade-collection');
let refreshCollection=()=>{};
if(search&&collection){
  const grid=document.querySelector('#arcade-collection-grid');
  const tabs=[...document.querySelectorAll('[data-arcade-tab]')];
  const sections=[...document.querySelectorAll('[data-category]')];
  const cards=sections.flatMap(section=>[...section.querySelectorAll('.arcade-card')]);
  for(const section of sections)section.hidden=true;
  for(const card of cards)grid.append(card);
  const featured=document.querySelector('#featured');
  const clear=document.querySelector('#arcade-search-clear');
  const status=document.querySelector('#arcade-filter-status');
  const title=document.querySelector('#arcade-collection-title');
  const empty=document.querySelector('#arcade-empty');
  const pagination=document.querySelector('#arcade-pagination');
  const prev=document.querySelector('#arcade-page-prev'),next=document.querySelector('#arcade-page-next');
  const pageLabel=document.querySelector('#arcade-page-label');
  const pageSize=12;
  let active='featured',page=1;
  function render(){
    const q=search.value.trim().normalize('NFC').toLocaleLowerCase(),locale=getCurrentLocale();
    clear.hidden=!q;
    for(const tab of tabs){if(tab.dataset.arcadeTab===active)tab.setAttribute('aria-current','true');else tab.removeAttribute('aria-current');}
    if(active==='featured'&&!q){featured.hidden=false;collection.hidden=true;return;}
    featured.hidden=true;collection.hidden=false;
    const matching=cards.filter(card=>{
      if(active!=='all'&&active!=='featured'&&card.dataset.genre!==active)return false;
      const text=[card.dataset.title,card.dataset.titleEn,card.dataset.genreEn,card.textContent].join(' ').normalize('NFC').toLocaleLowerCase();
      return !q||text.includes(q);
    });
    const maxPage=Math.max(1,Math.ceil(matching.length/pageSize));
    page=Math.min(Math.max(page,1),maxPage);
    const visible=new Set(matching.slice((page-1)*pageSize,page*pageSize));
    for(const card of cards)card.hidden=!visible.has(card);
    title.textContent=q?getMessage(locale,'arcadeSearch'):active==='all'?getMessage(locale,'arcadeAll'):getMessage(locale,'arcadeGenre'+active);
    status.textContent=new Intl.NumberFormat(locale).format(matching.length)+' '+getMessage(locale,'arcadeResultCount');
    empty.hidden=matching.length!==0;
    pagination.hidden=maxPage===1;prev.disabled=page===1;next.disabled=page===maxPage;
    pageLabel.textContent=page+' / '+maxPage;
  }
  function choose(tab,{scroll=false}={}){active=tab;page=1;search.value='';render();if(scroll)collection.scrollIntoView({behavior:'smooth',block:'start'});}
  for(const tab of tabs)tab.addEventListener('click',event=>{event.preventDefault();choose(tab.dataset.arcadeTab);try{history.replaceState(history.state,'',tab.getAttribute('href'));}catch{}});
  window.addEventListener('hashchange',()=>{
    const hash=location.hash.match(/^#genre-(\d+)$/);
    if(hash&&tabs.some(t=>t.dataset.arcadeTab===hash[1]))choose(hash[1]);
    else if(location.hash==='#featured')choose('featured');
    else if(location.hash==='#genres')choose('all');
  });
  search.addEventListener('input',()=>{if(search.value.trim())active='all';page=1;render();});
  clear.addEventListener('click',()=>{search.value='';active='featured';page=1;render();search.focus();});
  prev.addEventListener('click',()=>{page--;render();collection.scrollIntoView({behavior:'smooth',block:'start'});});
  next.addEventListener('click',()=>{page++;render();collection.scrollIntoView({behavior:'smooth',block:'start'});});
  const hash=location.hash.match(/^#genre-(\d+)$/);
  if(hash&&tabs.some(t=>t.dataset.arcadeTab===hash[1]))active=hash[1];
  refreshCollection=render;render();
}
const versionFrame=document.querySelector('.arcade-play');const query=new URLSearchParams(location.search);
const legacyChallenge=versionFrame?.dataset.edition==='premium'&&readSharedChallenge(location.search)!==null&&!(query.getAll('edition').length===1&&query.get('edition')==='premium');
if(legacyChallenge){versionFrame.dataset.edition='legacy';versionFrame.src='/arcade/play/'+versionFrame.dataset.gameId+'.html';}
const localeRefresh=()=>{const lang=getCurrentLocale();for(const el of document.querySelectorAll('[data-premium-ko]'))el.textContent=lang==='ko'?el.dataset.premiumKo:el.dataset.premiumEn;if(legacyChallenge){const heading=document.querySelector('.quality-game-heading h1');const desc=document.querySelector('.quality-game-heading h1+p');if(heading)heading.textContent=lang==='ko'?versionFrame.dataset.legacyTitle:versionFrame.dataset.legacyTitleEn;if(desc)desc.textContent=lang==='ko'?versionFrame.dataset.legacyDescription:versionFrame.dataset.legacyDescriptionEn;}for(const el of document.querySelectorAll('.arcade-locale-note'))el.hidden=lang==='ko';if(search){search.placeholder=lang==='ko'?'게임 이름 또는 장르':getMessage(lang,'arcadeSearch');refreshCollection();}const f=document.querySelector('.arcade-play');if(f){const url=new URL(f.src);const gameLang=arcadeFrameLocale(f.dataset.gameId,lang);if(url.searchParams.get('lang')!==gameLang){url.searchParams.set('lang',gameLang);f.src=url.href}}};
localeRefresh();new MutationObserver(localeRefresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale','lang']});
const frame=document.querySelector('.arcade-play');
if(frame){let observer;frame.addEventListener('load',()=>{try{observer?.disconnect();const doc=frame.contentDocument;const apply=()=>{const nodes=[...doc.body.children].filter(el=>!['SCRIPT','STYLE'].includes(el.tagName));const bodyBottom=doc.body.getBoundingClientRect().bottom;const height=Math.ceil(Math.max(bodyBottom,...nodes.map(el=>el.getBoundingClientRect().bottom),400))+2;if(height<3000&&Math.abs(frame.clientHeight-height)>3)frame.style.height=height+'px'};observer=new ResizeObserver(apply);observer.observe(doc.body);apply()}catch{}});window.addEventListener('message',event=>{const d=event.data;if(event.origin!==location.origin||event.source!==frame.contentWindow||!d||d.type!=='dtl100-score'||d.id!==frame.dataset.gameId||d.completed!==true||typeof d.score!=='number'||!Number.isFinite(d.score)||d.score<0||d.score>1e9)return;if(frame.dataset.edition==='premium'&&d.edition!=='premium')return;const saved=saveRecord(d.id,d.score,frame.dataset.edition);const status=document.querySelector('#arcade-result-status');if(status)status.textContent=saved?'게임 완료 · 이 기기에 기록 저장':'게임 완료 · 기기 저장 불가';updateRecords();updatePremiumRecords()});}
// Same-origin embedded score sharing opens the menu in this top-level page,
// preserving sandbox restrictions and allowing user-clicked SNS links.
if(frame)window.dtlOpenArcadeShare=createArcadeResultShareHandler({
 frameId:frame.dataset.gameId,currentUrl:()=>location.href,currentLocale:getCurrentLocale,shareOrCopy,currentEdition:()=>frame.dataset.edition
});
// A challenge query is a friend's shared, self-reported score, not a verified
// leaderboard or a local completion. Never write it to any score storage.
function renderSharedChallenge(){
 if(!frame)return;
 const amount=readSharedChallenge(location.search);if(amount===null)return;
 const labels=challengeLabels[getCurrentLocale()]||challengeLabels.en;
 let badge=document.querySelector('[data-dtl-shared-challenge]');
 if(!badge){
  badge=document.createElement('aside');badge.dataset.dtlSharedChallenge='true';
  badge.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;margin:0 0 12px;border:1px solid #9bf589;border-radius:12px;background:#103029;color:#f1fff0;';
  const text=document.createElement('strong');text.dataset.dtlChallengeText='true';text.style.cssText='font-size:clamp(14px,4vw,19px);line-height:1.45;overflow-wrap:anywhere;';
  const act=document.createElement('button');act.type='button';act.dataset.dtlChallengeAction='true';act.className='arcade-button';
  act.onclick=()=>{frame.scrollIntoView({block:'start'});frame.focus({preventScroll:true});};
  badge.append(text,act);document.querySelector('.arcade-game-heading')?.after(badge);
 }
 badge.querySelector('[data-dtl-challenge-text]').textContent=labels[0]+' · '+amount.toLocaleString(getCurrentLocale())+labels[1];
 badge.querySelector('[data-dtl-challenge-action]').textContent=labels[2];
}
renderSharedChallenge();
new MutationObserver(renderSharedChallenge).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale','lang']});
async function share(copy){
 const status=document.querySelector('#arcade-share-status');
 const title=document.querySelector('h1')?.textContent||'DAILY TEST LAB';
 const locale=(frame?.dataset.gameId==='game-061'?explicitArcadeLocale(location.search):null)||getCurrentLocale();
 const result=await shareOrCopy({title,text:buildArcadeShareText(title,frame?location.search:'',locale),url:frame?arcadeChallengeUrl(frame.dataset.gameId,location.href):new URL(location.pathname,location.origin).href},{forceCopy:copy,locale});
 status.textContent=shareStatusMessage(result.method,locale)||'공유할 수 없습니다.';
}
document.querySelector('#arcade-share')?.addEventListener('click',()=>share(false));document.querySelector('#arcade-copy')?.addEventListener('click',()=>share(true));
const editable=el=>el instanceof Element&&!!el.closest('input,textarea,select,[contenteditable="true"]');
document.addEventListener('contextmenu',e=>{if(!editable(e.target))e.preventDefault()});document.addEventListener('dragstart',e=>{if(!editable(e.target))e.preventDefault()});
