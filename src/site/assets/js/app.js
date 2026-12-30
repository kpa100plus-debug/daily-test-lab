import {dailyPuzzle,puzzleLabels} from './daily-puzzle.js';
import {brandCharacterArt,testCharacterArt,balanceCharacterArt,gameCharacterArt} from './character-art.js';
import {awardReward} from './reward-service.js';
import {renderRewardPanel,funLabels} from './fun-ui.js';
import {soundEnabled,setSoundEnabled,playEffect} from './fun-sound.js';
import { shareOrCopy, shareStatusMessage } from './share-service.js?v=unified-review-20261230-2';
import { isLiveServiceHost } from './runtime-host.js';
import { getFirebaseServices } from './firebase-client.js?v=qa-host-20261227-1';
import { hasScheduledDailyContent, normalizeDailyContent, selectDailyContentItem } from './daily-content-engine.js';
import { getCurrentLocale, getMessage, localizeContentData } from './locale.js?v=i18n-20261226-8';

const buildStep = 'REF-DAILYFUN-STEP7-ADMIN-DAILY-01';
const appUrl = new URL(import.meta.url);
const siteBasePath = appUrl.pathname.replace(/\/assets\/js\/app\.js$/, '');
const dailyContentUrl = new URL('../../data/daily-content.json', import.meta.url);
const koreaDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});
const todayKey = koreaDateFormatter.format(new Date());

document.documentElement.dataset.buildStep = buildStep;

const toSiteUrl = (route) => {
  if (!route || route.startsWith('#') || /^https?:\/\//.test(route)) return route;
  return `${siteBasePath}${route.startsWith('/') ? route : `/${route}`}`;
};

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
      // 개인정보 차단 모드에서는 화면만 정상 동작하게 둡니다.
    }
  }
};

function setTodayLabel() {
  const label = document.querySelector('#today-label');
  if (!label) return;

  const locale = getCurrentLocale();
  const formatted = new Intl.DateTimeFormat(locale, {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  }).format(new Date());
  label.textContent = `${formatted} · ${getMessage(locale, 'heroEyebrow')}`;
}

function calculateStreak(days) {
  const daySet = new Set(days);
  let streak = 0;
  const cursor = new Date(`${todayKey}T00:00:00+09:00`);

  while (daySet.has(koreaDateFormatter.format(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return Math.max(streak, 1);
}

function updateVisitStats() {
  const visitKey = 'daily-test-lab.visit-days.v1';
  const storedDays = safeStorage.get(visitKey, []);
  const days = [...new Set([...storedDays, todayKey])].sort().slice(-90);
  safeStorage.set(visitKey, days);

  const playCount = Number(safeStorage.get('daily-test-lab.play-count.v1', 0)) || 0;
  document.querySelector('#visit-streak')?.replaceChildren(String(calculateStreak(days)));
  document.querySelector('#visit-days')?.replaceChildren(String(days.length));
  document.querySelector('#play-count')?.replaceChildren(String(playCount));
}

function incrementPlayCount() {
  const key = 'daily-test-lab.play-count.v1';
  const nextCount = (Number(safeStorage.get(key, 0)) || 0) + 1;
  safeStorage.set(key, nextCount);
  document.querySelector('#play-count')?.replaceChildren(String(nextCount));
}

function createMeta(text) {
  const span = document.createElement('span');
  span.textContent = text;
  return span;
}

function createContentLink(item, className) {
  const link = document.createElement('a');
  link.className = className;
  link.href = toSiteUrl(item.route);
  return link;
}

async function shareDailyItem(item, statusTarget) {
  const shareData = {
    title: `DAILY TEST LAB · ${item.title}`,
    text: item.description,
    url: new URL(toSiteUrl(item.route), location.origin).href
  };
  const outcome = await shareOrCopy(shareData);
  const message=shareStatusMessage(outcome.method,getCurrentLocale());
  if(message){statusTarget.removeAttribute('data-i18n');statusTarget.textContent=message;statusTarget.setAttribute('aria-label',message);}
}

function artForItem(item,variant=0){
 const route=String(item?.route||'');const slug=route.split('/').filter(Boolean).at(-1)||item?.id||'';
 const data={...item,slug};
 if(route.includes('/game/'))return gameCharacterArt(data,{});
 if(route.includes('/vote/'))return balanceCharacterArt(data,{text:item?.title||''},variant,{});
 return testCharacterArt(data,{variant});
}
function renderDailyFeature(item) {
  const feature = document.querySelector('#daily-feature');
  if (!feature || !item) return;

  feature.replaceChildren();
  feature.dataset.accent = item.accent || 'violet';

  const icon = document.createElement('div');
  icon.className = 'feature-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML=artForItem(item);

  const body = document.createElement('div');
  body.className = 'feature-body';

  const meta = document.createElement('div');
  meta.className = 'feature-meta';
  meta.append(createMeta(item.category || '오늘 추천'), createMeta(item.duration || '약 2분'));

  const title = document.createElement('h3');
  title.textContent = item.title;
  const description = document.createElement('p');
  description.textContent = item.description;

  const actions = document.createElement('div');
  actions.className = 'feature-actions';
  const start = createContentLink(item, 'feature-button');
  start.textContent = item.actionLabel || '지금 시작';
  const share = document.createElement('button');
  share.className = 'share-button';
  share.type = 'button';
  const shareLabel=getMessage(getCurrentLocale(),'share');
  share.dataset.i18n='share';
  share.dataset.localizedAria='true';
  share.textContent=shareLabel;
  share.setAttribute('aria-label', `${item.title} · ${shareLabel}`);
  share.addEventListener('click', () => shareDailyItem(item, share));

  actions.append(start, share);
  body.append(meta, title, description, actions);
  feature.append(icon, body);
}

function renderPopularItems(items, selectedItem) {
  const grid = document.querySelector('#popular-content-grid');
  if (!grid || !Array.isArray(items) || !items.length) return;

  const selectedIndex = items.findIndex((item) => item.route === selectedItem?.route);
  const dateOffset = Math.floor(Date.parse(`${todayKey}T00:00:00+09:00`) / 86400000);
  const firstIndex = Number.isFinite(dateOffset) ? Math.abs(dateOffset + 1) % items.length : (selectedIndex + 1) % items.length;
  const rotatedItems = [...items.slice(firstIndex), ...items.slice(0, firstIndex)];
  const popularItems = rotatedItems
    .filter((item) => item.id !== selectedItem?.id && item.route !== selectedItem?.route)
    .slice(0, 3);
  if (!popularItems.length) return;
  grid.replaceChildren();

  for (const item of popularItems) {
    const card = createContentLink(item, 'content-card');
    const icon = document.createElement('span');
    icon.className = 'content-card-icon';
    icon.innerHTML=artForItem(item,popularItems.indexOf(item));
    const tag = document.createElement('span');
    tag.className = 'content-tag';
    tag.textContent = `${item.category || '추천'} · ${item.duration || '짧게'}`;
    const title = document.createElement('strong');
    title.textContent = item.title;
    const note = document.createElement('small');
    note.textContent = item.note || item.description;
    card.append(icon, tag, title, note);
    grid.append(card);
  }
}

async function loadDailyContent() {
  let data;
  try {
    const response = await fetch(dailyContentUrl, { cache: 'no-store' });
    if (!response.ok) throw new Error(`daily content ${response.status}`);
    data = await localizeContentData(await response.json());
    const selectedItem = selectDailyContentItem(data, todayKey);
    renderDailyFeature(selectedItem);
    renderPopularItems(data.items, selectedItem);
    if (hasScheduledDailyContent(data, todayKey)) return;
  } catch (error) {
    console.warn('오늘의 콘텐츠를 기본 화면으로 표시합니다.', error.message);
    return;
  }

  try {
    const services = await getFirebaseServices();
    const { doc, getDoc } = services.firestoreSdk;
    const snapshot = await getDoc(doc(services.db, 'daily_contents', 'current'));
    if (!snapshot.exists() || snapshot.data().status !== 'published') return;
    const remoteItem = await localizeContentData(normalizeDailyContent(snapshot.data()));
    renderDailyFeature(remoteItem);
    renderPopularItems(data.items, remoteItem);
    document.querySelector('#daily-feature')?.setAttribute('data-content-source', 'firebase');
  } catch (error) {
    console.warn('관리자 지정 콘텐츠 연결 지연:', error.message);
  }
}

const puzzle = dailyPuzzle(new Date(`${todayKey}T00:00:00+09:00`));
const answerKey = `daily-test-lab.pattern-quiz.v1.${todayKey}`;
function showQuizResult(answer) {
  const buttons=[...document.querySelectorAll('[data-quiz-answer]')], result=document.querySelector('#quiz-result'),[_,correctText,wrongText]=puzzleLabels(getCurrentLocale());
  for(const button of buttons){const selected=button.dataset.quizAnswer===answer,correct=button.dataset.quizAnswer===puzzle.correct;button.setAttribute('aria-pressed',String(selected));button.classList.toggle('correct',correct);button.classList.toggle('wrong',selected&&!correct);}
  if(result)result.textContent=answer===puzzle.correct?`${correctText} ${puzzle.rule}`:`${wrongText} ${puzzle.correct} · ${puzzle.rule}`;
}
function setupQuiz(){
 const section=document.querySelector('#daily-quiz'),canvas=document.querySelector('#fun-quiz-art'),heading=document.querySelector('#quiz-title'),opts=section?.querySelector('.quiz-options');if(!section||!opts)return;
 const [prompt,,,choice]=puzzleLabels(getCurrentLocale());heading.textContent=prompt;
 if(canvas){canvas.replaceChildren();const pattern=document.createElement('div');pattern.className='fun-puzzle-pattern';for(const tile of puzzle.tiles){const t=document.createElement('span');t.className='fun-puzzle-tile';t.textContent=tile;pattern.append(t);}canvas.append(pattern);}
 opts.replaceChildren();puzzle.options.forEach((answer,index)=>{const b=document.createElement('button');b.type='button';b.dataset.quizAnswer=answer;b.textContent=answer;b.setAttribute('aria-label',`${choice} ${index+1}: ${answer}`);b.addEventListener('click',()=>{const prior=safeStorage.get(answerKey,null);safeStorage.set(answerKey,answer);showQuizResult(answer);if(!prior){incrementPlayCount();awardReward({type:'test',slug:'daily-puzzle'});renderFunHome();}playEffect(answer===puzzle.correct?'success':'retry');});opts.append(b);});
 const prior=safeStorage.get(answerKey,null);if(prior)showQuizResult(prior);
}

const serviceStatSources = {
  tests: new URL('../../data/tests.json', import.meta.url),
  balance: new URL('../../data/balance-games.json', import.meta.url),
  games: new URL('../../data/mini-games.json', import.meta.url)
};

const formatStatNumber = (value) => new Intl.NumberFormat(
  document.documentElement.lang || 'ko'
).format(value);

async function loadPublishedCount(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`service stat ${response.status}`);
  const data = await response.json();
  return (data.items || []).filter((item) => item.status === 'published').length;
}

async function updateServiceStats() {
  try {
    const [tests, balance, games] = await Promise.all([
      loadPublishedCount(serviceStatSources.tests),
      loadPublishedCount(serviceStatSources.balance),
      loadPublishedCount(serviceStatSources.games)
    ]);
    document.querySelector('#published-test-count')?.replaceChildren(formatStatNumber(tests));
    document.querySelector('#balance-question-count')?.replaceChildren(formatStatNumber(balance));
    document.querySelector('#mini-game-count')?.replaceChildren(formatStatNumber(games));
  } catch (error) {
    console.warn('공개 콘텐츠 수 집계 지연:', error.message);
  }
}

const visitorCounterBaseUrl = 'https://counterapi.com/api/dtlabkr.dpdns.org/view/home';

async function fetchVisitorCount(timeline, readOnly = false) {
  const parameters = new URLSearchParams({ timeline, unique: 'true' });
  if (readOnly) parameters.set('readOnly', 'true');
  const response = await fetch(
    `${visitorCounterBaseUrl}?${parameters.toString()}`,
    { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }
  );
  if (!response.ok) throw new Error(`visitor counter ${response.status}`);
  const data = await response.json();
  return Math.max(0, Number(data.value) || 0);
}

function renderVisitorCount(targetId, result) {
  const target = document.querySelector(`#${targetId}`);
  if (!target) return;
  const card = target.closest('.global-stat-card');
  if (result.status === 'fulfilled') {
    target.dataset.rawValue = String(result.value);
    target.replaceChildren(formatStatNumber(result.value));
    card?.setAttribute('data-counter-status', 'ready');
    return;
  }
  target.replaceChildren('—');
  card?.setAttribute('data-counter-status', 'delayed');
}

async function updateVisitorCounts() {
  if (!isLiveServiceHost() || !document.querySelector('#global-visitor-count')) return;

  const todayResult = await Promise.allSettled([fetchVisitorCount('1d')]);
  renderVisitorCount('global-visitor-count', todayResult[0]);

  const [weekResult, monthResult] = await Promise.allSettled([
    fetchVisitorCount('7d', true),
    fetchVisitorCount('30d', true)
  ]);
  renderVisitorCount('weekly-visitor-count', weekResult);
  renderVisitorCount('monthly-visitor-count', monthResult);

  for (const result of [todayResult[0], weekResult, monthResult]) {
    if (result.status === 'rejected') {
      console.warn('익명 방문 수 집계 지연:', result.reason?.message || result.reason);
    }
  }
}

document.addEventListener('daily-test-lab:locale', () => {
  setTodayLabel();
  document.querySelectorAll('[data-raw-value]').forEach((element) => {
    element.replaceChildren(formatStatNumber(Number(element.dataset.rawValue) || 0));
  });
});

document.addEventListener('daily-test-lab:locale-ready', () => {
  loadDailyContent();
  setupQuiz();
});

function renderFunHome(){
 const visual=document.querySelector('.hero-visual');if(visual&&!visual.querySelector('img'))visual.innerHTML=brandCharacterArt({variant:0});
 const target=document.querySelector('#home-reward-panel');if(target)renderRewardPanel(target,{basePath:siteBasePath});
 const snd=document.querySelector('#fun-sound-toggle');if(snd){const t=funLabels();snd.textContent=`${t.sound}: ${soundEnabled()?t.on:t.off}`;snd.setAttribute('aria-pressed',String(soundEnabled()));}
}
document.querySelector('#fun-sound-toggle')?.addEventListener('click',()=>{setSoundEnabled(!soundEnabled());playEffect();renderFunHome();});
document.addEventListener('daily-test-lab:locale-ready',renderFunHome);
window.addEventListener('pageshow',renderFunHome);
setTodayLabel();
renderFunHome();
updateVisitStats();
setupQuiz();
loadDailyContent();
updateServiceStats();
updateVisitorCounts();
