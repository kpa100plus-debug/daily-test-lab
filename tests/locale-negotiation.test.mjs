import test from 'node:test';
import assert from 'node:assert/strict';
import { supportedLocale, resolveInitialLocale, supportedLocales, getMessage } from '../src/site/assets/js/locale.js';
test('all 15 published locale codes resolve', () => {
  assert.equal(supportedLocales.length, 15);
  for (const locale of supportedLocales) assert.equal(supportedLocale(locale), locale);
});
test('explicit locale is preferred to manual and browser; invalid explicit is ignored', () => {
  assert.equal(resolveInitialLocale({ explicit: 'ja-JP', manual: 'ar', browserLanguages: ['en-US'] }), 'ja');
  assert.equal(resolveInitialLocale({ explicit: 'xx', manual: 'ar', browserLanguages: ['en-US'] }), 'ar');
});
test('saved manual choice overrides browser locale', () => assert.equal(resolveInitialLocale({ manual: 'ko', browserLanguages: ['th-TH'] }), 'ko'));
test('first supported browser locale is used rather than unknown fallback', () => assert.equal(resolveInitialLocale({ browserLanguages: ['xx-XY','fr-CA','en-US'] }), 'fr'));
test('regional, script and legacy language aliases', () => {
  for (const [code, expected] of Object.entries({'zh-Hant-HK':'zh-TW','zh-Hans-TW':'zh-CN','zh-HK':'zh-TW','zh_SG':'zh-CN','pt-BR':'pt','es-MX':'es','ar-SA':'ar','in-ID':'id'})) assert.equal(supportedLocale(code), expected);
  assert.equal(supportedLocale('xx'), null);
});
test('trusted country/locale only used after supported browser and before fallback', () => {
  assert.equal(resolveInitialLocale({ browserLanguages: ['xx'], platformCountry: 'JP' }), 'ja');
  assert.equal(resolveInitialLocale({ browserLanguages: ['xx'], platformLocale: 'es-MX', platformCountry: 'JP' }), 'es');
  assert.equal(resolveInitialLocale({ browserLanguages: ['de-AT'], platformCountry: 'JP' }), 'de');
  assert.equal(resolveInitialLocale({ browserLanguages: ['xx'], platformCountry: 'XX' }), 'en');
});

test('global navigation and share labels have curated values in all supported languages', () => {
  const keys=['about','privacy','terms','ads','contact','reading','records','policyNav','quickNav','myNav','viewTests','playGames','share','shareShared','shareCopied','shareCancelled','shareManual'];
  for (const locale of supportedLocales) for (const key of keys) {
    const label=getMessage(locale,key);
    assert.ok(label && label!==key, locale + ' missing label ' + key);
    if(locale!=='ko') assert.doesNotMatch(label, /[가-힣]/u);
  }
  assert.equal(getMessage('ja','privacy'),'プライバシーポリシー');
  assert.equal(getMessage('ja','ads'),'広告案内');
  assert.equal(getMessage('ja','contact'),'お問い合わせ');
});

test('same-origin carrying language preserves result, mode, unrelated query and hash', async () => {
  const { withLocaleUrl } = await import('../src/site/assets/js/locale.js');
  const base='https://dtlabkr.dpdns.org/test/hidden-energy/?lang=ja';
  const result=new URL(withLocaleUrl('/test/hidden-energy/result/?type=wave&flag=a%20b#details','ja-JP',base));
  assert.equal(result.pathname,'/test/hidden-energy/result/');
  assert.equal(result.searchParams.get('type'),'wave');
  assert.equal(result.searchParams.get('flag'),'a b');
  assert.equal(result.searchParams.get('lang'),'ja');
  assert.equal(result.hash,'#details');
  const shared=new URL(withLocaleUrl('/game/observation/?mode=daily&lang=ko&lang=fr#play','ar-SA',base));
  assert.equal(shared.searchParams.get('mode'),'daily');
  assert.deepEqual(shared.searchParams.getAll('lang'),['ar']);
  assert.equal(shared.hash,'#play');
  assert.equal(withLocaleUrl('/daily-test-lab/test/hidden-energy/result/?type=wave','zh-Hant','https://kpa100plus-debug.github.io/daily-test-lab/'),'https://kpa100plus-debug.github.io/daily-test-lab/test/hidden-energy/result/?type=wave&lang=zh-TW');
  assert.equal(withLocaleUrl('/game/?mode=hard','xx',base),'/game/?mode=hard');
  for (const target of ['#daily-pick','https://dailytestlabkr.blogspot.com/','https://other.example/?flag=a','mailto:test@example.net','javascript:void(0)']) assert.equal(withLocaleUrl(target,'ja',base),target);
});

test('actual common share function carries current locale to all five internal destinations and clipboard fallback', async () => {
  // A deterministic isolated module harness: no network, production writes, or browser claims.
  const original = Object.fromEntries(['document','location','navigator','window'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
  const set = (key,value) => Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
  const html={dataset:{locale:'ja'},lang:'ja'};
  const base='https://dtlabkr.dpdns.org/test/hidden-energy/?lang=ja';
  let delivered, clipboard;
  try {
    set('document',{documentElement:html,title:'',querySelector:()=>null,body:{classList:{contains:()=>true}}});
    set('location',new URL(base));
    set('window',{isSecureContext:true});
    set('navigator',{canShare:()=>true,share:async data=>{delivered=data}});
    const { shareOrCopy,normalizeShareData }=await import('../src/site/assets/js/share-service.js?v=locale-test-harness');
    const { shareTransport }=await import('../src/site/assets/js/share-transport.js');
    const routes=['/test/hidden-energy/result/?type=wave','/vote/coffee-vs-dessert/','/game/number-order/?mode=hard','/game/observation/?mode=daily','/test/friend-view/'];
    for (const locale of ['ja','ar']) {
      html.dataset.locale=locale; html.lang=locale;
      for (const route of routes) {
        const url=new URL(route,base);
        assert.deepEqual(await shareTransport(normalizeShareData({title:'Title',text:'Share text',url:url.href},locale)),{ok:true,method:'shared'});
        const shared=new URL(delivered.url);
        assert.equal(shared.pathname,url.pathname); assert.equal(shared.searchParams.get('mode'),url.searchParams.get('mode'));
        assert.equal(shared.searchParams.get('type'),url.searchParams.get('type')); assert.equal(shared.searchParams.get('lang'),locale);
        assert.equal(delivered.text,'Share text');
      }
    }
    // No native sharing; same language survives the clipboard route.
    set('navigator',{clipboard:{writeText:async value=>{clipboard=value}}});
    assert.deepEqual(await shareOrCopy({text:'Share text',url:new URL(routes[0],base).href},{forceCopy:true}),{ok:true,method:'copied'});
    const copiedUrl=new URL(clipboard.split('\n\n').at(-1));
    assert.equal(copiedUrl.searchParams.get('lang'),'ar');
    assert.equal(copiedUrl.searchParams.get('type'),'wave');
  } finally {
    for(const [key,value] of Object.entries(original))value?Object.defineProperty(globalThis,key,value):delete globalThis[key];
  }
});

test('all supported share payload languages use existing dynamic choice and score translations', async () => {
  const {buildChoiceShareText,buildScoreShareText,shareStatusMessage}=await import('../src/site/assets/js/share-service.js');
  for(const locale of supportedLocales) {
    const choice=buildChoiceShareText('Localized question','A',locale);
    const score=buildScoreShareText({shareText:'Localized game',title:'Localized title',mode:'classic',score:'7.60초'},locale);
    const daily=buildScoreShareText({shareText:'Localized game',title:'Localized title',mode:'daily',modeLabel:'Localized mode',date:'2026-12-27',score:'7단계'},locale);
    assert.ok(choice.includes('A'));assert.ok(score.includes('7.60'));assert.ok(daily.includes('2026-12-27'));
    if(locale!=='ko'){
      for(const value of [choice,score,daily,...['shared','copied','cancelled','manual'].map(method=>shareStatusMessage(method,locale))])assert.doesNotMatch(value,/[가-힣]/u,locale);
    }
  }
  assert.equal(buildChoiceShareText('Question','A','ko'),'Question 나는 “A” 선택!');
  assert.equal(buildScoreShareText({shareText:'Game',mode:'classic',score:'7.60초'},'ko'),'Game 내 기록은 7.60초!');
  assert.match(buildChoiceShareText('質問','A','ja'),/自分の選択/);
  assert.match(buildScoreShareText({shareText:'اختبار',mode:'classic',score:'7.60초'},'ar'),/نتيجتي/);
});
