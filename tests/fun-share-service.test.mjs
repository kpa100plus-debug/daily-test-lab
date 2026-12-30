import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {supportedLocales} from '../src/site/assets/js/locale.js';
import {shareOrCopy,normalizeShareData,buildSocialShareLinks,resultShareLabels,shareStatusMessage,createResultCardImage,downloadResultCard,shareResultCardImage} from '../src/site/assets/js/share-service.js';
import {shareTransport} from '../src/site/assets/js/share-transport.js';
import {shareMenuLabels,socialShareLinks} from '../src/site/assets/js/share-menu.js';
const direct=(data,opts={})=>shareTransport(normalizeShareData(data),{locale:'ko',...opts});
const url='https://dtl-fixture.invalid/vote/coffee-vs-dessert/?pick=b&lang=ja';
const shareData={title:'Example',text:'Dessert B',url};
const keys=['document','location','navigator','window','Image'];
const harness=async(options,fn)=>{
 const old=Object.fromEntries(keys.map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 let clipboard=[],prompts=[],commands=0,removed=0,focused=0,clicks=0,downloadName='';
 const set=(k,v)=>Object.defineProperty(globalThis,k,{value:v,writable:true,configurable:true});
 const node={style:{},setAttribute(){},focus(){},select(){},setSelectionRange(){},remove(){removed++}};
 const gradient={addColorStop(){}};const c={createLinearGradient:()=>gradient,fillRect(){},fillText(){},measureText:t=>({width:t.length*30}),drawImage(){}};
 const canvas={getContext:()=>c,toBlob(cb){cb(options.imageUnsupported?null:new Blob(['png fixture'],{type:'image/png'}))}};
 try{
  set('location',new URL(url));set('navigator',options.navigator||{});set('window',{isSecureContext:options.secure!==false,prompt:(...v)=>prompts.push(v)});
  set('document',{createElement(tag){if(tag==='canvas')return canvas;if(tag==='a')return {remove(){},click(){clicks++;downloadName=this.download}};return node;},activeElement:{focus(){focused++}},body:{append(){}},execCommand(){commands++;if(options.execThrow)throw Error('denied');return options.execResult??false;}});
  if(options.clipboard)set('navigator',{...options.navigator,clipboard:{writeText:async t=>{if(options.clipboard==='deny')throw Error('denied');clipboard.push(t)}}});
  await fn({stats:()=>({clipboard,prompts,commands,removed,focused,clicks,downloadName})});
 }finally{for(const [k,d] of Object.entries(old))d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
};
test('web share resolved is handoff only with correct result language and choice URL',async()=>{
 let passed;await harness({navigator:{canShare:()=>true,share:async data=>{passed=data}}},async h=>{
  assert.deepEqual(await direct(shareData),{ok:true,method:'shared'});assert.equal(new URL(passed.url).searchParams.get('pick'),'b');assert.match(shareStatusMessage('shared','ko'),/실제 발송 여부/);assert.equal(h.stats().commands,0);
 });
});
test('native cancellation never falls through to clipboard or prompt',async()=>{
 await harness({navigator:{share:async()=>{throw Object.assign(Error('cancel'),{name:'AbortError'})}},clipboard:'yes',execResult:true},async h=>{
  assert.deepEqual(await direct(shareData),{ok:false,method:'cancelled'});assert.equal(h.stats().clipboard.length,0);assert.equal(h.stats().commands,0);assert.equal(h.stats().prompts.length,0);
 });
});
test('unsupported or denied native share reports actual clipboard, never sent',async()=>{
 await harness({navigator:{share:async()=>{throw Object.assign(Error('denied'),{name:'NotAllowedError'})}},clipboard:'yes'},async h=>{
  assert.deepEqual(await direct(shareData),{ok:true,method:'copied'});assert.equal(h.stats().clipboard.length,1);assert.match(h.stats().clipboard[0],/pick=b/);
 });
});
test('explicit copy bypasses native share and confirms selection fallback, restores focus',async()=>{
 let attempted=0;await harness({navigator:{share:async()=>{attempted++}},clipboard:'deny',execResult:true},async h=>{
  assert.deepEqual(await shareOrCopy(shareData,{forceCopy:true}),{ok:true,method:'copied'});assert.equal(attempted,0);assert.equal(h.stats().commands,1);assert.equal(h.stats().focused,1);assert.equal(h.stats().removed,1);
 });
});
test('manual fallback or both clipboard failures cannot be treated as success',async()=>{
 await harness({clipboard:'deny',execThrow:true},async h=>{
  assert.deepEqual(await shareOrCopy(shareData,{forceCopy:true}),{ok:false,method:'manual'});assert.equal(h.stats().prompts.length,1);
  assert.deepEqual(await shareOrCopy(shareData,{promptFallback:false,forceCopy:true}),{ok:false,method:'failed'});assert.equal(h.stats().prompts.length,1);
 });
});
test('only same-origin http(S) links are normalized, including exact test result, choice and mode state',()=>{
 const base='https://dtl-fixture.invalid/';const result=normalizeShareData({url:'/test/hidden-energy/result/?type=wave&lang=en'},'ar',base);
 assert.equal(new URL(result.url).searchParams.get('type'),'wave');assert.equal(new URL(result.url).searchParams.get('lang'),'ar');
 for(const bad of ['javascript:alert(1)','https://example.com/','data:text/html,hello'])assert.throws(()=>normalizeShareData({url:bad},'ko',base));
 const links=buildSocialShareLinks(shareData);assert.deepEqual(links.map(l=>new URL(l.url).hostname),['twitter.com','www.facebook.com','wa.me','t.me']);
 for(const link of links)assert.ok(decodeURIComponent(link.url).includes(shareData.url));
});
test('all 15 locales have honest unique labels and no Korean leakage',()=>{
 for(const locale of supportedLocales){const texts=Object.values(resultShareLabels(locale));assert.equal(texts.length,7);assert.ok(texts.every(Boolean));if(locale!=='ko')for(const value of texts)assert.doesNotMatch(value,/[가-힣]/u);}
});
test('local PNG creation returns actual blob and unsupported encoding fails',async()=>{
 await harness({},async()=>{const blob=await createResultCardImage({title:'Question',result:'Result B',summary:'Example outcome',url});assert.equal(blob.type,'image/png');assert.ok(blob.size>0);});
 await harness({imageUnsupported:true},async()=>{await assert.rejects(createResultCardImage({url}));assert.deepEqual(await downloadResultCard({url}),{ok:false,method:'failed'});});
});
test('image share actually passes a PNG file only on supported native share, cancellation stays cancelled',async()=>{
 let sent;const image=new Blob(['png fixture'],{type:'image/png'});
 await harness({navigator:{canShare:()=>true,share:async data=>{sent=data}}},async()=>{assert.deepEqual(await shareResultCardImage(shareData,image),{ok:true,method:'shared'});assert.equal(sent.files[0].type,'image/png');assert.equal(sent.files[0].name,'daily-test-lab-result.png');});
 await harness({navigator:{canShare:()=>false,share:async()=>assert.fail('unsupported native')}},async()=>assert.deepEqual(await shareResultCardImage(shareData,image),{ok:false,method:'failed'}));
 await harness({navigator:{share:async()=>{throw Object.assign(Error(),{name:'AbortError'})}}},async()=>assert.deepEqual(await shareResultCardImage(shareData,image),{ok:false,method:'cancelled'}));
});
test('test and balance only reward genuine completion interactions, shared links include outcome state, restore has reads only',()=>{
 const testApp=readFileSync('src/site/assets/js/test-app.js','utf8');const balance=readFileSync('src/site/assets/js/balance-app.js','utf8');
 assert.match(testApp,/function completeTest\(\)[\s\S]*?awardReward\(\{type:'test'/);assert.doesNotMatch(testApp.slice(testApp.indexOf('function renderResult'),testApp.indexOf('function renderMissingResult')),/awardReward/);
 assert.match(balance,/if\(firstChoice\)\{const reward=awardReward\(\{type:'balance'/);assert.match(balance,/url\.searchParams\.set\('pick',option\.id\)/);assert.match(testApp,/result\/\?type=\$\{encodeURIComponent\(result.id\)\}/);
 const restore=balance.slice(balance.indexOf('async function restoreVote'),balance.indexOf('function createCatalogCard'));assert.match(restore,/getDoc/);assert.doesNotMatch(restore,/submitRemoteVote|runTransaction|signInAnonymously|awardReward/);
 for(const source of [testApp,balance]){assert.match(source,/createResultShareTools/);assert.match(source,/!outcome\.ok\|\|!\['shared','copied'\]\.includes\(outcome.method\)/);}
});
test('hung clipboard promise reaches manual fallback without a false success',async()=>{
 await harness({navigator:{clipboard:{writeText:()=>new Promise(()=>{})}},execResult:false},async h=>{
  const started=Date.now();
  const out=await shareOrCopy(shareData,{forceCopy:true});
  assert.deepEqual(out,{ok:false,method:'manual'});
  assert.ok(Date.now()-started>=1000&&Date.now()-started<2500);
  assert.equal(h.stats().commands,1);
  assert.match(h.stats().prompts[0][1],/pick=b/);
 });
});
test('embedded 100 game handlers use one offline share transport and preserve outer route',()=>{
 for(let n=1;n<=100;n++){
  const source=readFileSync('src/site/arcade/play/game-'+String(n).padStart(3,'0')+'.html','utf8');
  assert.match(source,/window\.dtlArcadeShare\(/);
  assert.match(source,/type="module" src="\.\.\/\.\.\/assets\/js\/arcade-share-bridge\.js\?v=share-/);
  assert.doesNotMatch(source,/navigator\.share|navigator\.clipboard/);
 }
 const bridge=readFileSync('src/site/assets/js/arcade-share-bridge.js','utf8');
 assert.match(bridge,/new URL\('\/arcade\/'\+gameId\+'\/',location.origin\)/);
 assert.doesNotMatch(bridge,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/);
 const transport=readFileSync('src/site/assets/js/share-transport.js','utf8');
 assert.match(transport,/field\.readOnly=true/);
 assert.match(transport,/field\.setSelectionRange\(0,field\.value\.length\)/);
 assert.match(transport,/method:'manual'/);
 assert.doesNotMatch(transport,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/);
});

test('primary share always opens the visible menu, explicit copy uses transport, all menu labels localized',()=>{
 const service=readFileSync('src/site/assets/js/share-service.js','utf8');
 assert.match(service,/return forceCopy \? shareTransport\(normalizedData[\s\S]*?: showShareMenu\(normalizedData/);
 const menu=readFileSync('src/site/assets/js/share-menu.js','utf8');
 assert.match(menu,/dialog\.dataset\.dtlShareMenu='true'/);
 assert.match(menu,/field\.readOnly=true/);
 assert.match(menu,/copyBtn\.onclick=async/);
 assert.match(menu,/nativeBtn\.onclick=async/);
 assert.match(menu,/a\.rel='noopener noreferrer'/);
 assert.doesNotMatch(menu,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/);
 for(const language of supportedLocales){const labels=shareMenuLabels(language);assert.equal(labels.length,10);if(language!=='ko')for(const l of labels)assert.doesNotMatch(l,/[가-힣]/u);}
 for(const item of socialShareLinks(shareData))assert.ok(decodeURIComponent(item.url).includes(shareData.url));
});
test('embedded completed challenge includes bounded score and opener treats it as self-reported only',()=>{
 const bridge=readFileSync('src/site/assets/js/arcade-share-bridge.js','utf8');
 const outer=readFileSync('src/site/assets/js/arcade.js','utf8');
 assert.match(bridge,/Number\.isFinite\(score\)&&score>=0&&score<=1e9/);
 assert.match(bridge,/url\.searchParams\.set\('challenge',String\(challenge\)\)/);
 assert.match(outer,/window\.dtlOpenArcadeShare=createArcadeResultShareHandler/);
 assert.match(readFileSync('src/site/assets/js/arcade-challenge.js','utf8'),/Number\.isSafeInteger\(data\?\.challenge\)/);
 const start=outer.indexOf('function renderSharedChallenge()');
 const end=outer.indexOf('async function share(copy)',start);
 const view=outer.slice(start,end);
 const reader=readFileSync('src/site/assets/js/arcade-challenge.js','utf8');
 assert.match(view,/readSharedChallenge\(location.search\)/);
 assert.match(reader,/getAll\('challenge'\)/);
 assert.match(reader,/amount <= 1e9/);
 assert.doesNotMatch(reader,/localStorage|saveRecord|postMessage|awardReward/);
 assert.doesNotMatch(view,/localStorage|saveRecord|postMessage|awardReward/);
 assert.match(reader,/친구가 공유한 도전 기록/);
});

test('outer arcade invite and re-share carry a localized title, CTA and only an explicitly validated friend score',async()=>{
 const {challengeLabels,buildArcadeShareText,arcadeChallengeUrl,readSharedChallenge}=await import('../src/site/assets/js/arcade-challenge.js');
 const {getMessage}=await import('../src/site/assets/js/locale.js');
 const prefix='https://dtl-fixture.invalid/arcade/game-061/';
 assert.deepEqual(Object.keys(challengeLabels).sort(),[...supportedLocales].sort());
 for(const locale of supportedLocales){
  const [friend,unit,cta]=challengeLabels[locale],title=getMessage(locale,'game061title');
  assert.ok(title);
  for(const input of ['','?challenge=-1','?challenge=1.5','?challenge=1000000001','?challenge=112&challenge=112','?challenge=NaN','?challenge=','?challenge=1e3','?challenge=%3Cscript%3E','?challenge=112&challenge=999']){
   const text=buildArcadeShareText(title,input,locale);
   assert.equal(text,title+' · '+cta,locale+input);
   assert.equal(arcadeChallengeUrl('game-061',prefix+input),prefix);
  }
  for(const n of [0,112,1000000000]){
   const input='?challenge='+n+'&tracking=private#ignore';
   const text=buildArcadeShareText(title,'?challenge='+n,locale);
   assert.equal(text,[title,friend,n.toLocaleString(locale)+unit,cta].join(' · '));
   const dest=normalizeShareData({title,text,url:arcadeChallengeUrl('game-061',prefix+input)},locale,prefix);
   assert.equal(dest.url,prefix+'?challenge='+n+'&lang='+locale);
   assert.equal(readSharedChallenge(new URL(dest.url).search),n);
   assert.equal(buildArcadeShareText(title,new URL(dest.url).search,locale),text);
   if(locale!=='ko')assert.doesNotMatch(text,/[가-힣]/u);
  }
 }
 assert.equal(buildArcadeShareText('Game','?challenge=0','not-supported'),'Game · Friend’s shared challenge · 0 points · Try the game');
 const source=readFileSync('src/site/assets/js/arcade.js','utf8');
 const outerShare=source.slice(source.indexOf('async function share(copy)'),source.indexOf("document.querySelector('#arcade-share')"));
 assert.match(outerShare,/text:buildArcadeShareText\(title,frame\?location\.search:'',locale\)/);
 assert.doesNotMatch(outerShare,/localStorage|saveRecord|awardReward|postMessage/);
});
test('outer arcade re-share sends text and exact challenge link to native, clipboard and manual copy',async()=>{
 const {buildArcadeShareText,arcadeChallengeUrl}=await import('../src/site/assets/js/arcade-challenge.js');
 const fixture='https://dtl-fixture.invalid/arcade/game-061/?challenge=112&lang=ja&tracking=private';
 const title='Localized arcade game';
 const payload=normalizeShareData({title,text:buildArcadeShareText(title,new URL(fixture).search,'ja'),url:arcadeChallengeUrl('game-061',fixture)},'ja',fixture);
 assert.equal(payload.url,'https://dtl-fixture.invalid/arcade/game-061/?challenge=112&lang=ja');
 const contents=payload.text+'\n\n'+payload.url;
 let received;
 await harness({navigator:{canShare:()=>true,share:async data=>{received=data}}},async()=>{
  assert.deepEqual(await shareTransport(payload,{locale:'ja'}),{ok:true,method:'shared'});
  assert.deepEqual(received,payload);
 });
 await harness({clipboard:'yes'},async h=>{
  assert.deepEqual(await shareOrCopy(payload,{forceCopy:true,locale:'ja'}),{ok:true,method:'copied'});
  assert.deepEqual(h.stats().clipboard,[contents]);
 });
 await harness({clipboard:'deny',execThrow:true},async h=>{
  assert.deepEqual(await shareOrCopy(payload,{forceCopy:true,locale:'ja'}),{ok:false,method:'manual'});
  assert.equal(h.stats().prompts[0][1],contents);
 });
});

test('completed score bridge keeps 061 translations, exact route and bounded score while other frames stay Korean or English',async()=>{
 const {normalizeArcadeLocale,arcadeFrameLocale,buildArcadeResultShareText,challengeLabels}=await import('../src/site/assets/js/arcade-challenge.js');
 const saved=Object.fromEntries(['window','parent','location','document','navigator'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 const set=(key,value)=>Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
 const gameId='game-061',origin='https://dtl-fixture.invalid',title='Puzzle';
 let payload,feedback;
 try{
  set('window',{});set('navigator',{});set('document',{documentElement:{lang:'en'},querySelector:()=>({textContent:title})});
  const parentFixture={location:new URL(origin+'/arcade/game-061/'),document:{documentElement:{dataset:{locale:'en'}}},dtlOpenArcadeShare:async value=>{payload=value;return {ok:true,method:'copied'}}};
  set('parent',parentFixture);set('location',new URL(origin+'/arcade/play/game-061.html'));
  await import('../src/site/assets/js/arcade-share-bridge.js');
  for(const lang of supportedLocales){
   assert.equal(normalizeArcadeLocale(lang),lang);
   assert.equal(arcadeFrameLocale('game-061',lang),lang);
   assert.equal(arcadeFrameLocale('game-001',lang),lang==='ko'?'ko':'en');
   parentFixture.location=new URL(origin+'/arcade/game-061/?lang='+lang+'&challenge=88');
   set('location',new URL(origin+'/arcade/play/game-061.html?lang='+lang+'&challenge=88'));
   for(const n of [0,112,1e9]){
    const original=title+' · '+challengeLabels[lang][2]+' '+n+challengeLabels[lang][1];
    await window.dtlArcadeShare({text:original+' '+origin+'/arcade/game-061/'},gameId,(...args)=>{feedback=args},n);
    assert.equal(payload.text,original,lang);
    assert.equal(payload.challenge,n);
    assert.equal(payload.url,origin+'/arcade/game-061/?lang='+lang+'&challenge='+n);
    assert.deepEqual(feedback,[shareMenuLabels(lang)[4],'success']);
   }
   for(const n of [-1,1e9+1,NaN,Infinity,'123',undefined]){
    await window.dtlArcadeShare({text:title+' · False score 88'},gameId,()=>{},n);
    assert.equal(payload.challenge,null);
    assert.equal(payload.text,title+' · '+challengeLabels[lang][2]);
    assert.equal(payload.url,origin+'/arcade/game-061/?lang='+lang);
   }
   await window.dtlArcadeShare({text:title+' · False score 88'},gameId,()=>{},112);
   assert.equal(payload.text,buildArcadeResultShareText(title,112,lang));
   assert.doesNotMatch(payload.text,/88/);
   if(lang!=='ko')assert.doesNotMatch(payload.text,/[가-힣]/u);
   await window.dtlArcadeShare({text:title+' · Raw 112.6'},gameId,()=>{},112.6);
   assert.equal(payload.challenge,113);
   assert.equal(payload.text,buildArcadeResultShareText(title,113,lang));
   await window.dtlArcadeShare({text:title+' · Raw 112'},'game-001',()=>{},112);
   assert.equal(payload.text,buildArcadeResultShareText(title,112,lang==='ko'?'ko':'en'));
   assert.equal(payload.url,origin+'/arcade/game-001/?lang='+lang+'&challenge=112');
  }
  for(const [input,lang] of [['zh-hant-TW','zh-TW'],['zh-cn','zh-CN'],['es-MX','es'],['ko-KR','ko'],['invalid','en']])assert.equal(normalizeArcadeLocale(input),lang);
 }finally{for(const [key,descriptor] of Object.entries(saved)){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}}
});

test('actual outer handler forwards exact 061 locale to transport and preserves legacy behavior',async()=>{
 const {createArcadeResultShareHandler,arcadeChallengeUrl,explicitArcadeLocale}=await import('../src/site/assets/js/arcade-challenge.js');
 const origin='https://dtl-fixture.invalid',prefix=origin+'/arcade/game-061/';
 const actualSource=readFileSync('src/site/assets/js/arcade.js','utf8');
 assert.match(actualSource,/window\.dtlOpenArcadeShare=createArcadeResultShareHandler\(\{[\s\S]*?currentLocale:getCurrentLocale,shareOrCopy/);
 let current,selected,captured;
 const opts={frameId:'game-061',currentUrl:()=>current,currentLocale:()=>selected,shareOrCopy:async(...args)=>{captured=args;return {ok:true,method:'copied'}}};
 const open=createArcadeResultShareHandler(opts);
 for(const lang of supportedLocales){
  selected='en';current=prefix+'?lang='+lang+'&challenge=88&tracking=private#old';
  assert.equal(arcadeChallengeUrl('game-061',current),prefix+'?challenge=88&lang='+lang);
  assert.equal(arcadeChallengeUrl('game-001',current),origin+'/arcade/game-001/?challenge=88');
  for(const score of [0,112,1e9]){
   const text='Localized result '+score;
   assert.deepEqual(await open({title:'Puzzle',text,challenge:score,url:'https://foreign.invalid/?lang=ar&tracking=secret'},'game-061'),{ok:true,method:'copied'});
   assert.deepEqual(captured,[{title:'Puzzle',text,url:prefix+'?challenge='+score+'&lang='+lang},{locale:lang}]);
   const dest=normalizeShareData(captured[0],captured[1].locale,current);
   assert.equal(dest.url,prefix+'?challenge='+score+'&lang='+lang);
  }
  for(const score of [-1,1e9+1,NaN,Infinity,1.5,'88',null,undefined]){
   await open({title:'Puzzle',text:'Invite',challenge:score},'game-061');
   assert.deepEqual(captured,[{title:'Puzzle',text:'Invite',url:prefix+'?lang='+lang},{locale:lang}]);
  }
 }
 for(const suffix of ['', '?lang=invalid','?lang=ja&lang=ja','?lang=ja&lang=ko','?lang=ZH-cn','?lang=constructor']){
  selected='ar';current=prefix+suffix;
  assert.equal(arcadeChallengeUrl('game-061',current),prefix);
  assert.equal(explicitArcadeLocale(new URL(current).search),null);
  await open({title:'Puzzle',text:'Invite',challenge:0},'game-061');
  assert.deepEqual(captured,[{title:'Puzzle',text:'Invite',url:prefix+'?challenge=0&lang=ar'},{locale:'ar'}]);
 }
 const before=captured;
 assert.deepEqual(await open({challenge:88},'game-001'),{ok:false,method:'failed'});assert.equal(captured,before);
 const legacy=createArcadeResultShareHandler({...opts,frameId:'game-001'});
 await legacy({title:'Puzzle',text:'Challenge',challenge:112},'game-001');
 assert.deepEqual(captured,[{title:'Puzzle',text:'Challenge',url:origin+'/arcade/game-001/?challenge=112'}]);
});
