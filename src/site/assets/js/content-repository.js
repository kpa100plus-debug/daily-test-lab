import { premiumLocalizedTitles } from './premium-localized-titles.js?v=20261226-5';
import { getFirebaseServices } from './firebase-client.js?v=qa-host-20261227-1';
import { localizeContentData, getCurrentLocale } from './locale.js?v=i18n-20261226-8';
import { enrichKoreanTest, enrichKoreanBalance, matchesStaticTestBundle, preparePremiumLocale } from './premium-editorial.js?v=20261226-5';
import { premiumEnglishTitles } from './premium-en-titles.js?v=20261226-3';

const staticUrls = {
  tests: new URL('../../data/tests.json', import.meta.url),
  balance: new URL('../../data/balance-games.json', import.meta.url)
};

const staticCache = new Map();
const pendingRemoteRequests = new Map();
const preserveSourceCategories = (items) => (items || []).map((item) => ({
  ...item,
  sourceCategory: item.sourceCategory || item.category
}));

async function loadStatic(kind) {
  if (!staticCache.has(kind)) {
    const pending = fetch(staticUrls[kind], { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) throw new Error(`${kind} ${response.status}`);
      const data = await response.json();
      return Array.isArray(data.items) ? data.items : [];
    }).catch((error) => {
      // A temporary network/JSON failure must not poison the page's cache.
      if (staticCache.get(kind) === pending) staticCache.delete(kind);
      throw error;
    });
    staticCache.set(kind, pending);
  }
  return staticCache.get(kind);
}

async function loadPublicCollection(collectionName) {
  const services = await getFirebaseServices();
  const { collection, getDocs, query, where } = services.firestoreSdk;
  const contentQuery = query(
    collection(services.db, collectionName),
    where('status', 'in', ['published', 'archived'])
  );
  const snapshot = await getDocs(contentQuery);
  return snapshot.docs.map((documentSnapshot) => documentSnapshot.data());
}

export function mergePublishedContent(staticItems, remoteItems) {
  const merged = new Map(
    (staticItems || [])
      .filter((item) => item.status === 'published')
      .map((item) => [item.slug, item])
  );
  for (const item of remoteItems || []) {
    if (!item?.slug) continue;
    if (item.status === 'archived') merged.delete(item.slug);
    if (item.status === 'published') merged.set(item.slug, item);
  }
  return [...merged.values()];
}

async function loadRemoteOrEmpty(collectionName) {
  if (!pendingRemoteRequests.has(collectionName)) {
    // Share only active reads. The next read still sees new publications/archives.
    const pending = loadPublicCollection(collectionName)
      .catch((error) => {
        console.warn(`${collectionName} Firebase 콘텐츠 연결 지연:`, error?.message || error);
        return [];
      })
      .finally(() => {
        if (pendingRemoteRequests.get(collectionName) === pending) {
          pendingRemoteRequests.delete(collectionName);
        }
      });
    pendingRemoteRequests.set(collectionName, pending);
  }
  return pendingRemoteRequests.get(collectionName);
}

async function localizeTestData(value) {
  const localized = await localizeContentData(value);
  const adjust = item => {
    if (!item?.editorialEdition) return item;
    const locale = item.editorialEdition.split('2026-12-26-')[1];
    if (!['ko','en'].includes(locale)) {
      const patterns = {'ja':/6(?=\s*(?:問|つの質問))/g,'zh-CN':/6(?=\s*(?:道|个|项)?\s*(?:题|问题))/g,'zh-TW':/6(?=\s*(?:道|個|項)?\s*(?:題|問題))/g,'id':/\b(?:6|enam)(?=\s+pertanyaan)/gi,'es':/\b(?:6|seis)(?=\s+preguntas)/gi,'fr':/\b(?:6|six)(?=\s+questions)/gi,'de':/\b(?:6|sechs)(?=\s+Fragen)/gi,'pt':/\b(?:6|seis)(?=\s+perguntas)/gi,'vi':/\b(?:6|sáu)(?=\s+câu hỏi)/gi,'th':/6(?=\s*(?:ข้อ|คำถาม))/g,'hi':/[6६](?=\s*प्रश्न)/g,'ar':/[6٦](?=\s*(?:أسئلة|سؤال))/g,'ru':/\b(?:6|шесть)(?=\s+вопрос)/gi};
      const fix=text=>typeof text==='string'&&patterns[locale]?text.replace(patterns[locale],String(item.questionCount)):text;
      return {...item,description:fix(item.description),seo:item.seo?{...item.seo,description:fix(item.seo.description)}:item.seo,results:item.results?.map(result=>{const title=premiumLocalizedTitles[locale]?.[item.slug]?.[result.id];const intro=result.editorial?.interpretation; const summary=intro?((intro.match(/^.*?[.!?。！？।]/u)||[])[0]||intro).trim():result.summary;return title?{...result,title,summary,shareText:title+' · DAILY TEST LAB'}:result;})};
    }
    if (locale !== 'en') return item;
    const adjustCount = text => typeof text === 'string'
      ? text.replace(/\b(?:6|six)(?=\s+(?:(?:different|short|scenario-based)\s+)?questions?\b)/gi, String(item.questionCount))
      : text;
    return {...item, description: adjustCount(item.description),
      seo: item.seo ? {...item.seo,description:adjustCount(item.seo.description)} : item.seo,
      results: item.results?.map(result => {
        const entry = premiumEnglishTitles[item.slug]?.[result.id];
        return entry ? {...result,title:entry[0],summary:entry[1],shareText:'My result: '+entry[0]+'. Which type are you?'} : result;
      })};
  };
  return Array.isArray(localized) ? localized.map(adjust) : adjust(localized);
}

export async function loadPublishedTests() {
  await preparePremiumLocale(getCurrentLocale());
  const [staticItems, remoteItems] = await Promise.all([
    loadStatic('tests'),
    loadRemoteOrEmpty('tests')
  ]);
  return localizeTestData(preserveSourceCategories(
    mergePublishedContent(staticItems.map(item => enrichKoreanTest(item, getCurrentLocale())), remoteItems)
  ));
}

export async function loadTestBundle(testSlug) {
  await preparePremiumLocale(getCurrentLocale());
  const [staticItems, remoteItems] = await Promise.all([
    loadStatic('tests'),
    loadRemoteOrEmpty('tests')
  ]);
  const staticTest = staticItems.find((item) => item.slug === testSlug && item.status === 'published');
  const remoteTest = remoteItems.find((item) => item.slug === testSlug);
  if (remoteTest?.status === 'archived') return null;
  if (!remoteTest) return localizeTestData(
    staticTest ? preserveSourceCategories([enrichKoreanTest(staticTest, getCurrentLocale())])[0] : null
  );

  try {
    const services = await getFirebaseServices();
    const { doc, getDoc } = services.firestoreSdk;
    const [questionSnapshot, resultSnapshot] = await Promise.all([
      getDoc(doc(services.db, 'test_questions', testSlug)),
      getDoc(doc(services.db, 'test_results', testSlug))
    ]);
    if (!questionSnapshot.exists() || !resultSnapshot.exists()) {
      throw new Error('질문 또는 결과 문서가 없습니다.');
    }
    const remoteBundle = {
      ...remoteTest,
      sourceCategory: remoteTest.sourceCategory || remoteTest.category,
      questions: questionSnapshot.data().items || [],
      results: resultSnapshot.data().items || []
    };
    return localizeTestData(matchesStaticTestBundle(remoteBundle, staticTest)
      ? enrichKoreanTest(remoteBundle, getCurrentLocale()) : remoteBundle);
  } catch (error) {
    console.warn(`심리테스트 ${testSlug} 세부 콘텐츠 연결 지연:`, error?.message || error);
    return localizeTestData(
      staticTest ? preserveSourceCategories([enrichKoreanTest(staticTest, getCurrentLocale())])[0] : null
    );
  }
}

export async function loadPublishedBalanceGames() {
  await preparePremiumLocale(getCurrentLocale());
  const [staticItems, remoteItems] = await Promise.all([
    loadStatic('balance'),
    loadRemoteOrEmpty('balance_content')
  ]);
  return localizeContentData(preserveSourceCategories(
    mergePublishedContent(staticItems.map(item => enrichKoreanBalance(item, getCurrentLocale())), remoteItems).map(item => {
      const original = staticItems.find(x => x.slug === item.slug);
      return original && original.question === item.question && JSON.stringify(original.options) === JSON.stringify(item.options)
        ? enrichKoreanBalance(item, getCurrentLocale()) : item;
    })
  ));
}
