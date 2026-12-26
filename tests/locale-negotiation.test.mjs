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
