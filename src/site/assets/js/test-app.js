import { premiumUi } from './premium-ui.js?v=20261226-5';
import { shareOrCopy, shareStatusMessage, createResultShareTools } from './share-service.js?v=unified-review-20261230-2';
import { awardReward,rewardFeedback } from './reward-service.js';
import { testCharacterArt, choiceCharacterArt, resultCharacterArt } from './character-art.js';
import { calculateTestOutcome } from './test-engine.js?v=20261226-2';
import { orderedOptions, hasPremiumLocale } from './premium-editorial.js?v=20261226-5';
import { getCurrentLocale, withLocaleUrl } from './locale.js?v=i18n-20261226-8';
import { loadPublishedTests, loadTestBundle } from './content-repository.js?v=content-20261226-6';

const buildStep = 'REF-DAILYFUN-STEP8-CONTENT-CRUD-01';
const appUrl = new URL(import.meta.url);
const siteBasePath = appUrl.pathname.replace(/\/assets\/js\/test-app\.js$/, '');
const testSlug = document.body.dataset.testSlug;
const initialView = document.body.dataset.testView || 'intro';
const app = document.querySelector('#test-app');

document.documentElement.dataset.buildStep = buildStep;

const state = {
  test: null,
  allTests: [],
  questionIndex: 0,
  answers: [],
  optionSeed: 0,
  transitioning: false
};

const toSiteUrl = (route) => `${siteBasePath}${route.startsWith('/') ? route : `/${route}`}`;

const safeStorage = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 저장이 차단된 환경에서도 테스트 자체는 계속 진행합니다.
    }
  }
};

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function characterArt(markup,className) {
  const node=createElement('div',className);node.setAttribute('aria-hidden','true');node.innerHTML=markup;return node;
}
function replaceApp(screen) {
  app?.replaceChildren(screen);
  app?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderIntro() {
  const test = state.test;
  const screen = createElement('div', 'test-intro');
  screen.dataset.screen = 'intro';

  const icon = characterArt(testCharacterArt(test), 'dtl-scene-art');

  const meta = createElement('div', 'test-meta-row');
  [test.category, test.duration, `${test.questionCount}문항`].forEach((value) => {
    meta.append(createElement('span', '', value));
  });

  const kicker = createElement('p', 'section-kicker', 'DAILY PERSONALITY TEST');
  const title = createElement('h1', '', test.title);
  const lead = createElement('p', 'test-lead', test.description);
  const start = createElement('button', 'test-start-button', '테스트 시작하기');
  start.type = 'button';
  start.addEventListener('click', () => {
    state.questionIndex = 0;
    state.answers = [];
    state.transitioning=false;
    state.optionSeed = new Date().getUTCDate() % 4;
    renderQuestion();
  });
  const disclaimer = createElement('p', 'test-disclaimer', test.disclaimer);

  screen.append(icon, meta, kicker, title, lead, start, disclaimer);
  replaceApp(screen);
}

function chooseAnswer(option, button) {
  if(state.transitioning)return;
  state.transitioning=true;
  state.answers[state.questionIndex] = option;
  document.querySelectorAll('.answer-button').forEach((item) => {
    item.disabled = true;
    item.classList.toggle('selected', item === button);
    item.setAttribute('aria-pressed',String(item===button));
  });

  window.setTimeout(() => {
    state.transitioning=false;
    if (state.questionIndex < state.test.questions.length - 1) {
      state.questionIndex += 1;
      renderQuestion();
      return;
    }
    completeTest();
  }, 420);
}

function renderQuestion() {
  const test = state.test;
  const question = test.questions[state.questionIndex];
  const currentNumber = state.questionIndex + 1;
  const progress = Math.round((currentNumber / test.questions.length) * 100);
  const screen = createElement('div', 'test-question-screen');
  screen.dataset.screen = 'question';

  const progressTop = createElement('div', 'question-progress-top');
  progressTop.append(
    createElement('span', '', `QUESTION ${String(currentNumber).padStart(2, '0')}`),
    createElement('strong', '', `${currentNumber} / ${test.questions.length}`)
  );

  const progressTrack = createElement('div', 'question-progress-track');
  progressTrack.setAttribute('role', 'progressbar');
  progressTrack.setAttribute('aria-valuemin', '1');
  progressTrack.setAttribute('aria-valuemax', String(test.questions.length));
  progressTrack.setAttribute('aria-valuenow', String(currentNumber));
  progressTrack.setAttribute('aria-label', `질문 ${currentNumber}/${test.questions.length}`);
  const progressBar = createElement('span', 'question-progress-bar');
  progressBar.style.width = `${progress}%`;
  progressTrack.append(progressBar);

  const title = createElement('h1', 'question-title', question.text);
  const options = createElement('div', 'answer-list');
  const optionLetters = ['A', 'B', 'C', 'D', 'E'];

  orderedOptions(question, state.questionIndex, state.optionSeed).forEach((option, index) => {
    const button = createElement('button', 'answer-button');
    button.type = 'button';
    button.disabled=state.transitioning;
    button.setAttribute('aria-pressed',String(state.answers[state.questionIndex]?.id===option.id));
    const art=characterArt(choiceCharacterArt(test,question,option,index),'dtl-choice-art');
    const letter = createElement('span', 'answer-letter', optionLetters[index] || String(index + 1));
    const text = createElement('span', 'answer-text', option.text);
    button.append(letter, art, text);
    button.addEventListener('click', () => chooseAnswer(option, button));
    options.append(button);
  });

  const footer = createElement('div', 'question-footer');
  if (state.questionIndex > 0) {
    const back = createElement('button', 'question-back', '← 이전 질문');
    back.type = 'button';
    back.disabled=state.transitioning;
    back.addEventListener('click', () => {
      state.questionIndex -= 1;
      renderQuestion();
    });
    footer.append(back);
  } else {
    footer.append(createElement('span', 'question-hint', '가장 마음에 가까운 답을 골라주세요'));
  }

  screen.append(progressTop, progressTrack, characterArt(testCharacterArt(test,{variant:state.questionIndex}),'dtl-scene-art'), title, options, footer);
  replaceApp(screen);
}

function saveResult(result) {
  const history = safeStorage.get('daily-test-lab.test-results.v1', {});
  history[state.test.slug] = {
    testTitle: state.test.title,
    resultId: result.id,
    resultTitle: result.title,
    emoji: result.emoji,
    completedAt: new Date().toISOString()
  };
  safeStorage.set('daily-test-lab.test-results.v1', history);
}

function completeTest() {
  const outcome = calculateTestOutcome(state.test, state.answers);
  const result = outcome.result;
  saveResult(result);
  const reward=awardReward({type:'test',slug:state.test.slug});
  try { sessionStorage.setItem('dtl.current-result-detail.v1', JSON.stringify({
    slug: state.test.slug, resultId: result.id, mixed: outcome.mixed,
    tied: outcome.tied, secondaryId: outcome.secondaryId, rewardText:rewardFeedback(reward,getCurrentLocale()), at: Date.now()
  })); } catch { /* Result link and sharing still work. */ }
  const countKey = 'daily-test-lab.play-count.v1';
  safeStorage.set(countKey, (Number(safeStorage.get(countKey, 0)) || 0) + 1);
  const resultUrl = withLocaleUrl(toSiteUrl(`/test/${state.test.slug}/result/?type=${encodeURIComponent(result.id)}`), getCurrentLocale());
  location.assign(resultUrl);
}

function getTestShareData(result) {
  const url=new URL(toSiteUrl(`/test/${state.test.slug}/result/?type=${encodeURIComponent(result.id)}`),location.origin).href;
  return {title:`${state.test.shortTitle} · ${result.title}`,text:result.shareText,url};
}
function onTestShare(outcome,status) {
  if(!outcome.ok||!['shared','copied'].includes(outcome.method))return;
  if(outcome.method==='shared'){
    const key='daily-test-lab.share-count.v1';safeStorage.set(key,(Number(safeStorage.get(key,0))||0)+1);
  }
  const reward=awardReward({type:'share',slug:`test:${state.test.slug}`,success:true});
  const text=rewardFeedback(reward,getCurrentLocale());if(text)status.textContent=[status.textContent,text].filter(Boolean).join(' · ');
}
async function shareResult(result,status,button) {
  button.disabled=true;
  try{const outcome=await shareOrCopy(getTestShareData(result));status.textContent=shareStatusMessage(outcome.method);onTestShare(outcome,status);}
  finally{button.disabled=false;}
}

function premiumResultSection(result) {
  const lang = getCurrentLocale(), ui = premiumUi(lang);
  if (!hasPremiumLocale(lang) || !result.editorial || !state.test.editorialEdition?.endsWith('-' + lang)) return null;
  const section = createElement('section', 'premium-result-grid premium-localized');
  section.lang = lang;
  section.append(createElement('h2','premium-heading',ui.heading));
  const fields = ['interpretation','strength','blindspot','everyday','action','contrast'].map(key=>[ui[key],key]);
  for (const [label, key] of fields) {
    if (!result.editorial[key]) continue;
    const card = createElement('article', 'premium-result-card');
    card.append(createElement('h3', '', label), createElement('p', '', result.editorial[key]));
    section.append(card);
  }
  try {
    const local = JSON.parse(sessionStorage.getItem('dtl.current-result-detail.v1') || 'null');
    if (local?.slug === state.test.slug && local.resultId === result.id && Date.now() - local.at < 300000 && local.mixed) {
      const second = state.test.results.find(entry => entry.id === local.secondaryId);
      if (second) {
        const note = createElement('aside', 'premium-mixed');
        note.append(createElement('strong','',local.tied?.length>1?ui.tied:ui.close),createElement('p','',ui.mixed.replace('{a}',result.title).replace('{b}',second.title)));
        section.prepend(note);
      }
    }
  } catch { /* No personal response data is attached to shared links. */ }
  return section;
}

function renderResult(result) {
  const screen = createElement('div', 'test-result-screen');
  screen.dataset.screen = 'result';

  const resultTop = createElement('div', 'result-hero');
  const kicker = createElement('p', 'result-kicker', 'MY TEST RESULT');
  const artMarkup=resultCharacterArt(state.test,result);
  const emoji=characterArt(artMarkup,'dtl-result-art');
  const label = createElement('span', 'result-label', result.label);
  const title = createElement('h1', '', result.title);
  const summary = createElement('p', 'result-summary', result.summary);
  resultTop.append(kicker, emoji, label, title, summary);

  const detail = createElement('div', 'result-detail');
  if (!(getCurrentLocale()!=='ko' && result.editorial)) detail.append(createElement('p', 'result-description', result.description));

  const traitsTitle = createElement('h2', '', '나를 설명하는 3가지');
  const traits = createElement('div', 'result-traits');
  result.traits.forEach((trait) => traits.append(createElement('span', '', trait)));

  const tipsTitle = createElement('h2', '', '나를 더 잘 활용하는 팁');
  const tips = createElement('ul', 'result-tips');
  result.tips.forEach((tip) => tips.append(createElement('li', '', tip)));

  const actions = createElement('div', 'result-actions');
  const share = createElement('button', 'result-share-button', '결과 공유하기');
  share.type = 'button';
  const retry = createElement('a', 'result-retry-button', '다시 테스트');
  retry.href = toSiteUrl(`/test/${state.test.slug}/`);
  const shareStatus = createElement('p', 'share-status');
  shareStatus.setAttribute('aria-live', 'polite');
  share.addEventListener('click', () => shareResult(result, shareStatus,share));
  actions.append(share, retry);

  const disclaimer = createElement('p', 'test-disclaimer', state.test.disclaimer);
  detail.append(traitsTitle, traits, tipsTitle, tips);
  const premium = premiumResultSection(result);
  if (premium) detail.append(premium);
  const shareData=getTestShareData(result);
  const rewardNote=createElement('p','dtl-reward-feedback');rewardNote.setAttribute('aria-live','polite');
  try{const current=JSON.parse(sessionStorage.getItem('dtl.current-result-detail.v1')||'null');if(current?.slug===state.test.slug&&current.resultId===result.id&&Date.now()-current.at<300000&&current.rewardText){rewardNote.textContent=current.rewardText;}}catch{}
  detail.append(actions,createResultShareTools({data:shareData,image:{title:state.test.shortTitle,result:result.title,summary:result.summary,emoji:result.emoji,artMarkup,url:shareData.url},status:shareStatus,onAction:outcome=>onTestShare(outcome,shareStatus)}),shareStatus,rewardNote,disclaimer);
  screen.append(resultTop, detail);
  replaceApp(screen);
  document.title = `${result.title} · ${state.test.shortTitle} | DAILY TEST LAB`;
}

function renderMissingResult() {
  const screen = createElement('div', 'test-empty-state');
  screen.append(
    createElement('span', 'test-loading-icon', '🧭'),
    createElement('h1', '', '결과를 찾을 수 없어요'),
    createElement('p', '', '테스트를 다시 완료하면 정확한 결과를 확인할 수 있어요.')
  );
  const retry = createElement('a', 'test-start-button', '테스트 시작하기');
  retry.href = toSiteUrl(`/test/${testSlug}/`);
  screen.append(retry);
  replaceApp(screen);
}

function createRecommendationCard(test) {
  const link = createElement('a', 'test-catalog-card');
  link.dataset.accent = test.accent || 'violet';
  link.href = toSiteUrl(`/test/${test.slug}/`);
  const icon = createElement('span', 'test-card-icon', test.icon || '✨');
  icon.setAttribute('aria-hidden', 'true');
  const category = createElement('span', 'test-card-category', test.category);
  const top = createElement('div', 'test-card-top');
  top.append(icon, category);
  link.append(
    top,
    createElement('h3', '', test.title),
    createElement('p', '', test.description),
    createElement('strong', 'recommend-action', `${test.duration} · 시작 →`)
  );
  return link;
}

function renderRecommendations() {
  const container = document.querySelector('#recommended-tests');
  if (!container || !state.test) return;
  const preferred = state.test.recommendations || [];
  const candidates = preferred
    .map((slug) => state.allTests.find((test) => test.slug === slug))
    .filter(Boolean);
  const recommendations = (candidates.length ? candidates : state.allTests)
    .filter((test) => test.slug !== state.test.slug)
    .slice(0, 2);
  container.replaceChildren(...recommendations.map(createRecommendationCard));
}

function renderLoadError() {
  const screen = createElement('div', 'test-empty-state');
  screen.append(
    createElement('span', 'test-loading-icon', '😵'),
    createElement('h1', '', '테스트를 불러오지 못했어요'),
    createElement('p', '', '잠시 후 다시 시도해 주세요.')
  );
  const listLink = createElement('a', 'test-start-button', '테스트 목록으로');
  listLink.href = toSiteUrl('/test/');
  screen.append(listLink);
  replaceApp(screen);
}

function renderUnpublishedTest() {
  const screen = createElement('div', 'test-empty-state');
  screen.append(
    createElement('span', 'test-loading-icon', '🧪'),
    createElement('h1', '', '새 테스트를 준비 중이에요'),
    createElement('p', '', '아직 공개되지 않은 슬롯입니다. 지금 이용 가능한 테스트를 먼저 즐겨보세요.')
  );
  const listLink = createElement('a', 'test-start-button', '공개 테스트 보기');
  listLink.href = toSiteUrl('/test/');
  screen.append(listLink);
  replaceApp(screen);
}

let pendingLocale=null, loadedLocale=null, loadRevision=0;
async function loadTest() {
  const locale=getCurrentLocale();
  if (pendingLocale===locale || (loadedLocale===locale && state.test)) return;
  const revision=++loadRevision;
  pendingLocale=locale;
  try {
    const [allTests,test] = await Promise.all([loadPublishedTests(),loadTestBundle(testSlug)]);
    if (revision!==loadRevision || getCurrentLocale()!==locale) return;
    const previous=state.test;
    const inProgress=app?.querySelector('[data-screen="question"]');
    state.allTests=allTests;state.test=test;loadedLocale=locale;
    if (!test) {renderUnpublishedTest();return;}
    renderRecommendations();
    if (initialView === 'result') {
      const savedResult=safeStorage.get('daily-test-lab.test-results.v1', {})[testSlug];
      const resultId=new URLSearchParams(location.search).get('type') || savedResult?.resultId;
      const result=test.results.find(item=>item.id===resultId);
      if(result)renderResult(result);else renderMissingResult();
      return;
    }
    // Preserve progress on a language switch when the underlying question/option IDs still match.
    if(inProgress && previous && state.questionIndex<test.questions.length &&
       previous.questions.slice(0,state.questionIndex+1).every((q,i)=>q.id===test.questions[i]?.id)) {
      state.answers=state.answers.map((answer,i)=>test.questions[i]?.options.find(o=>o.id===answer.id)||answer);
      renderQuestion();return;
    }
    renderIntro();
  } catch(error) {
    if(revision!==loadRevision)return;
    console.warn('심리테스트 로드 오류:',error.message);renderLoadError();
  } finally {if(revision===loadRevision)pendingLocale=null;}
}

loadTest();
document.addEventListener('daily-test-lab:locale-ready', loadTest);
