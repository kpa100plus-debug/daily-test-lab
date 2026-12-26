import { testPremium, balancePremium, testPremiumEn, balancePremiumEn } from './premium-editorial-data.js?v=20261226-3';

import { premiumUi } from './premium-ui.js?v=20261226-5';
const localized = new Map();
const loaders = {'ja':()=>import('./premium-ja.js?v=20261226-5'),'zh-TW':()=>import('./premium-zh-TW.js?v=20261226-5'),'zh-CN':()=>import('./premium-zh-CN.js?v=20261226-5'),'es':()=>import('./premium-es.js?v=20261226-5'),'id':()=>import('./premium-id.js?v=20261226-5'),'fr':()=>import('./premium-fr.js?v=20261226-5'),'de':()=>import('./premium-de.js?v=20261226-5'),'pt':()=>import('./premium-pt.js?v=20261226-5'),'th':()=>import('./premium-th.js?v=20261226-5'),'vi':()=>import('./premium-vi.js?v=20261226-5'),'hi':()=>import('./premium-hi.js?v=20261226-5'),'ar':()=>import('./premium-ar.js?v=20261226-5'),'ru':()=>import('./premium-ru.js?v=20261226-5')};
export async function preparePremiumLocale(locale) {
  if (!loaders[locale] || localized.has(locale)) return;
  try { localized.set(locale,await loaders[locale]()); } catch (error) { console.warn('Premium locale unavailable',locale,error); }
}
export function hasPremiumLocale(locale) { return ['ko','en'].includes(locale)||localized.has(locale); }
const validKey = (item) => item && typeof item.slug === 'string';

function optionSignature(option) {
  return JSON.stringify([
    option.id,
    option.text,
    Object.entries(option.scores || {}).sort(([a], [b]) => a.localeCompare(b))
  ]);
}

// The editorial supplement never supersedes a manually changed remote bundle.
export function matchesStaticTestBundle(remote, original) {
  if (!remote || !original || remote.title !== original.title) return false;
  const rq = remote.questions || [], sq = original.questions || [];
  const rr = remote.results || [], sr = original.results || [];
  return rq.length === sq.length && rr.length === sr.length &&
    rq.every((q, i) => q.id === sq[i].id && q.text === sq[i].text &&
      q.options.length === sq[i].options.length &&
      q.options.every((o, j) => optionSignature(o) === optionSignature(sq[i].options[j]))) &&
    rr.every((r, i) => r.id === sr[i].id && r.title === sr[i].title && r.description === sr[i].description &&
      r.summary === sr[i].summary && JSON.stringify(r.traits) === JSON.stringify(sr[i].traits) &&
      JSON.stringify(r.tips) === JSON.stringify(sr[i].tips));
}

export function enrichKoreanTest(test, locale = 'ko') {
  if (!hasPremiumLocale(locale) || !validKey(test) || test.editorialEdition) return test;
  const edition = (locale === 'en' ? testPremiumEn : locale === 'ko' ? testPremium : localized.get(locale).tests)[test.slug];
  if (!edition || !Array.isArray(test.questions) || !Array.isArray(test.results) ||
      test.questions.length !== 6 || test.results.length !== 4 ||
      test.results.some(result => !edition.results[result.id])) return test;
  const extra = edition.questions.map((question, index) => ({
    id: test.slug + '-premium-' + (index + 1),
    text: question.text,
    options: question.options.map((option, j) => ({
      id: ['a', 'b', 'c', 'd'][j],
      text: option.text,
      scores: { ...option.scores }
    }))
  }));
  const questions = [...test.questions, ...extra];
  const reviseCount = text => typeof text === 'string' && locale === 'ko'
    ? text.replace(/6(?=(?:개|가지|문항|개의)\s*질문|문항)/g, String(questions.length)) : text;
  return {
    ...test,
    questionCount: questions.length,
    description: reviseCount(test.description),
    seo: test.seo ? {...test.seo, description: reviseCount(test.seo.description)} : test.seo,
    duration: premiumUi(locale).duration,
    editorialEdition: '2026-12-26-' + locale,
    questions,
    results: test.results.map((result) => ({...result, editorial: edition.results[result.id]}))
  };
}

export function enrichKoreanBalance(game, locale = 'ko') {
  if (!hasPremiumLocale(locale) || !validKey(game)) return game;
  const edition = (locale === 'en' ? balancePremiumEn : locale === 'ko' ? balancePremium : localized.get(locale).balance)[game.slug];
  if (!edition) return game;
  return { ...game, editorialEdition: '2026-12-26-' + locale, editorial: edition };
}

export function getPremiumTest(slug) { return testPremium[slug] || null; }
export function getPremiumBalance(slug) { return balancePremium[slug] || null; }

// Rotate choices by question, not primary result, keeping the source answer IDs and scores.
export function orderedOptions(question, questionIndex, seed = 0) {
  const options = question.options || [];
  if (options.length < 2) return options.slice();
  const offset = ((questionIndex + seed) % options.length + options.length) % options.length;
  return [...options.slice(offset), ...options.slice(0, offset)];
}
