// One shared public shell; applied at static build only, not inside embedded
// gameplay or administrative pages. Existing content, routes and logic stay.
const items=[
 {key:'home',label:'홈',href:'/',icon:'<path d="M3 10 12 3l9 7v10H6V10"/><path d="M9 20v-6h6v6"/>'},
 {key:'games',label:'게임',href:'/arcade/',icon:'<path d="M7 8h10a5 5 0 0 1 4.8 4l1 4a3 3 0 0 1-5.1 2.4L15 16H9l-2.7 2.4A3 3 0 0 1 1.2 16l1-4A5 5 0 0 1 7 8Z"/><path d="M7 11v4m-2-2h4m8-1h.01m2 2h.01"/>'},
 {key:'tests',label:'테스트',href:'/test/',icon:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'},
 {key:'balance',label:'밸런스',href:'/vote/',icon:'<path d="M12 3v18M5 21h14M3 7h18M6 7 3 13h6L6 7m12 0-3 6h6l-3-6"/>'},
 {key:'records',label:'내 기록',href:'/my/',icon:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'}
];
const activeKey=path=>path==='index.html'?'home':path.startsWith('arcade/')||path.startsWith('game/')?'games':path.startsWith('test/')?'tests':path.startsWith('vote/')?'balance':path.startsWith('my/')?'records':'';
const icon=str=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+str+'</svg>';
const navLinks=(active,mobile=false)=>items.map(i=>'<a href="'+i.href+'"'+(active===i.key?' aria-current="page"':'')+(!mobile&&i.key==='records'?' data-member-link':'')+'>'+(mobile?icon(i.icon):'')+'<span data-i18n="'+i.key+'">'+i.label+'</span></a>').join('');
const brand='<a class="brand dtl-brand" href="/" aria-label="DAILY TEST LAB 홈"><span class="dtl-brand-mark" aria-hidden="true">D</span><span class="dtl-brand-name">DAILY TEST LAB<small>PLAY · EXPLORE · DISCOVER</small></span></a>';
export const sharedHeader=active=>'<header class="site-header dtl-shared-header">'+brand+'<nav class="dtl-top-nav" aria-label="주 메뉴">'+navLinks(active)+'</nav></header>';
export const sharedFooter=active=>'<footer class="site-footer dtl-shared-footer"><div class="dtl-footer-brand"><strong>DAILY TEST LAB</strong><small>© 2026 DAILY TEST LAB.</small></div><nav aria-label="운영 정책"><a href="/legal/privacy/" data-i18n="privacy">개인정보처리방침</a><a href="/contact/" data-i18n="contact">문의</a><a href="https://dailytestlabkr.blogspot.com/" target="_blank" rel="noopener" data-i18n="reading">읽을거리</a></nav></footer><nav class="bottom-nav dtl-bottom-nav" aria-label="모바일 빠른 메뉴">'+navLinks(active,true)+'</nav>';
export function applyUnifiedShell(html,relative){
 if(!/(?:^index\.html$|^(?:arcade|test|vote|game|my|about|contact|legal)\/.*index\.html$)/.test(relative))return html;
 if(/arcade\/(?:play|premium)\//.test(relative)||relative.startsWith('admin/'))return html;
 if(!/<header\b[^>]*class="[^"]*site-header/.test(html))return html;
 const active=activeKey(relative);
 html=html.replace(/<body\b([^>]*)>/i,(m,attrs)=>/<body\b[^>]*class="/i.test(m)?m.replace(/class="([^"]*)"/i,'class="$1 dtl-unified"'):'<body class="dtl-unified"'+attrs+'>');
 html=html.replace(/<header\b[^>]*class="[^"]*site-header[^"]*"[^>]*>[\s\S]*?<\/header>/i,sharedHeader(active));
 html=html.replace(/<nav\b[^>]*class="[^"]*bottom-nav[^"]*"[^>]*>[\s\S]*?<\/nav>/gi,'');
 html=html.replace(/<footer\b[^>]*class="[^"]*(?:site-footer|arcade-footer)[^"]*"[^>]*>[\s\S]*?<\/footer>/i,sharedFooter(active));
 html=html.replace(/<meta\s+name="theme-color"\s+content="[^"]*"\s*>/i,'<meta name="theme-color" content="#0b1421">');
 return html.replace('</head>','<link rel="stylesheet" href="/assets/css/unified-shell.css?v=review-20261230-1"></head>');
}
