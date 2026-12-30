// Nontracking catalog browsing. All 100 semantic links remain available without JS.
const cards=[...document.querySelectorAll('.quality-card[data-quality-order]')].sort((a,b)=>Number(a.dataset.qualityOrder)-Number(b.dataset.qualityOrder));
const input=document.getElementById('quality-search'),status=document.getElementById('quality-filter-status'),tabs=[...document.querySelectorAll('[data-quality-filter]')],sections=[...document.querySelectorAll('.quality-collection')],nav=document.getElementById('quality-page-nav'),prev=document.getElementById('quality-page-prev'),next=document.getElementById('quality-page-next'),label=document.getElementById('quality-page-label');
if(cards.length&&input&&status&&nav){
 const oldNav=document.querySelector('.quality-collections-nav');if(oldNav)oldNav.hidden=true;
 const readLang=()=>!(document.documentElement.dataset.locale||document.documentElement.lang||'ko').startsWith('en')&&(document.documentElement.dataset.locale||document.documentElement.lang||'ko').startsWith('ko');
 const genreLabels=['순발력 Reflex','타일 퍼즐 Tile puzzles','기억력 Memory','관찰력 Observation','언어 Words','수리 논리 Logic','물리 조준 Physics','경로 전략 Strategy','미로 모험 Adventure','시각 패턴 Patterns'];const normalized=x=>x.normalize('NFC').toLocaleLowerCase().trim();let active='featured',page=1,anchor=null;const pageSize=18;
 function readHash(){const h=location.hash;if(h==='#featured')return'featured';if(h==='#new')return'new';if(h==='#genres'||h==='#all')return'all';const m=h.match(/^#genre-(10|[1-9])$/);if(m)return m[1];if(/^#collection-(action|puzzles|explore)$/.test(h)){anchor=h.slice(1);return'all'}return'featured'}
 function render(){const ko=readLang(),q=normalized(input.value),m=cards.filter(c=>{const g=c.dataset.qualityGenre,order=Number(c.dataset.qualityOrder),match=normalized(c.dataset.qualityLookup+' '+genreLabels[Number(g)-1]).includes(q);return match&&(q?true:anchor?c.closest('.quality-collection')?.id===anchor:active==='featured'?order<20:active==='new'?order>=50:active==='all'?true:g===active)});
 const max=Math.max(1,Math.ceil(m.length/pageSize));page=Math.max(1,Math.min(page,max));let visible=new Set(m.slice((page-1)*pageSize,page*pageSize));for(const c of cards)c.hidden=!visible.has(c);for(const s of sections)s.hidden=!s.querySelector('.quality-card:not([hidden])');
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(!q&&!anchor&&t.dataset.qualityFilter===active)));status.textContent=m.length?(ko?m.length+'개 게임 · '+(pageSize*(page-1)+1)+'–'+Math.min(pageSize*page,m.length)+' 표시':m.length+' games · showing '+(pageSize*(page-1)+1)+'–'+Math.min(pageSize*page,m.length)):(ko?'일치하는 게임이 없습니다. 다른 이름을 검색해 보세요.':'No matching games. Try another search.');
 nav.hidden=max===1;prev.disabled=page===1;next.disabled=page===max;label.textContent=page+' / '+max;input.placeholder=ko?'게임 이름 또는 장르':'Game name or genre';
 }
 function choose(v,changeHash=true){active=v;anchor=null;page=1;input.value='';render();if(changeHash){const h=/^\d+$/.test(v)?'#genre-'+v:'#'+v;try{history.replaceState(history.state,'',location.pathname+location.search+h)}catch{}}}
 tabs.forEach(t=>t.addEventListener('click',()=>choose(t.dataset.qualityFilter)));
 input.addEventListener('input',()=>{page=1;anchor=null;render()});
 prev.addEventListener('click',()=>{page--;render();status.scrollIntoView({block:'nearest'})});next.addEventListener('click',()=>{page++;render();status.scrollIntoView({block:'nearest'})});
 for(const a of document.querySelectorAll('.quality-collections-nav a'))a.addEventListener('click',()=>{anchor=a.hash.slice(1);active='all';page=1;input.value='';render()});
 window.addEventListener('hashchange',()=>{anchor=null;active=readHash();page=1;input.value='';render()});new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-locale']});
 const today=new Date(),index=Math.floor(new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime()/86400000)%cards.length,link=document.getElementById('quality-daily-link');if(link)link.href=cards[index].href;
 active=readHash();render();
}
