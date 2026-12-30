import { premiumUi } from './premium-ui.js?v=20261226-5';
import { hasPremiumLocale } from './premium-editorial.js?v=20261226-5';
import { shareOrCopy, buildChoiceShareText, shareStatusMessage, createResultShareTools } from './share-service.js?v=unified-review-20261230-2';
import { awardReward,rewardFeedback } from './reward-service.js';
import { balanceCharacterArt } from './character-art.js';
import { getFirebaseServices } from './firebase-client.js?v=qa-host-20261227-1';
import { loadPublishedBalanceGames } from './content-repository.js?v=content-20261226-6';
import { getCurrentLocale } from './locale.js?v=i18n-20261226-8';
import {
  applyVote,
  calculateVotePercentages,
  normalizeVoteStats,
  selectDailyGame
} from './balance-engine.js';

const buildStep = 'REF-DAILYFUN-STEP8-CONTENT-CRUD-01';
const appUrl = new URL(import.meta.url);
const siteBasePath = appUrl.pathname.replace(/\/assets\/js\/balance-app\.js$/, '');
const requestedSlug = document.body.dataset.balanceSlug || '';
const pageType = document.body.dataset.balancePage || 'detail';
const app = document.querySelector('#balance-app');
const koreaDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});
const todayKey = koreaDateFormatter.format(new Date());
const formatNumber = (value) => new Intl.NumberFormat(
  document.documentElement.lang || 'ko'
).format(value);

document.documentElement.dataset.buildStep = buildStep;

const state = {
  game: null,
  games: [],
  category: 'all',
  voting: false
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
      // 저장이 제한된 환경에서도 현재 투표 화면은 계속 동작합니다.
    }
  }
};

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function characterArt(markup,className){const element=createElement('div',className);element.setAttribute('aria-hidden','true');element.innerHTML=markup;return element;}
const friendChoiceLabels={ko:'친구의 선택',en:'Friend’s choice',ja:'友達の選択','zh-CN':'好友的选择','zh-TW':'好友的選擇',es:'Elección de tu amigo',fr:'Choix de votre ami',de:'Wahl deines Freundes',pt:'Escolha do seu amigo',id:'Pilihan teman',th:'ตัวเลือกของเพื่อน',vi:'Lựa chọn của bạn bè',hi:'दोस्त की पसंद',ar:'اختيار صديقك',ru:'Выбор друга'};
function friendChoiceNote(game){
  const pick=new URLSearchParams(location.search).get('pick');
  const friend=game.options.find(item=>item.id===pick);if(!friend)return null;
  const note=createElement('p','premium-scenario',`${friendChoiceLabels[getCurrentLocale()]||friendChoiceLabels.en} · ${friend.emoji} ${friend.label}`);return note;
}
function getStoredChoices() {
  return safeStorage.get('daily-test-lab.balance-choices.v1', {});
}

function getLocalStats() {
  return safeStorage.get('daily-test-lab.balance-local-stats.v1', {});
}

function saveLocalVote(slug, choice) {
  const choices = getStoredChoices();
  const allStats = getLocalStats();
  const existingChoice = choices[slug];

  if (!existingChoice) {
    allStats[slug] = applyVote(allStats[slug], choice);
    choices[slug] = choice;
    safeStorage.set('daily-test-lab.balance-choices.v1', choices);
    safeStorage.set('daily-test-lab.balance-local-stats.v1', allStats);

    const playCountKey = 'daily-test-lab.play-count.v1';
    const playCount = Number(safeStorage.get(playCountKey, 0)) || 0;
    safeStorage.set(playCountKey, playCount + 1);
  }

  return {
    choice: existingChoice || choice,
    stats: normalizeVoteStats(allStats[slug])
  };
}

function cacheRemoteVote(slug, choice, stats) {
  const choices = getStoredChoices();
  const allStats = getLocalStats();
  choices[slug] = choice;
  allStats[slug] = normalizeVoteStats(stats);
  safeStorage.set('daily-test-lab.balance-choices.v1', choices);
  safeStorage.set('daily-test-lab.balance-local-stats.v1', allStats);
}

async function ensureAnonymousUser(services) {
  if (services.auth.currentUser) return services.auth.currentUser;
  const credential = await services.authSdk.signInAnonymously(services.auth);
  return credential.user;
}

async function submitRemoteVote(game, preferredChoice) {
  const services = await getFirebaseServices();
  const user = await ensureAnonymousUser(services);
  const { doc, runTransaction, serverTimestamp } = services.firestoreSdk;
  const statsReference = doc(services.db, 'balance_games', game.slug);
  const voteReference = doc(services.db, 'votes', `${game.slug}_${user.uid}`);

  return runTransaction(services.db, async (transaction) => {
    const voteSnapshot = await transaction.get(voteReference);
    const statsSnapshot = await transaction.get(statsReference);
    const currentStats = normalizeVoteStats(statsSnapshot.exists() ? statsSnapshot.data() : {});

    if (voteSnapshot.exists()) {
      return {
        choice: voteSnapshot.data().choice,
        stats: currentStats,
        source: 'remote'
      };
    }

    const nextStats = applyVote(currentStats, preferredChoice);
    transaction.set(statsReference, {
      gameId: game.slug,
      a: nextStats.a,
      b: nextStats.b,
      total: nextStats.total,
      updatedAt: serverTimestamp()
    });
    transaction.set(voteReference, {
      gameId: game.slug,
      userId: user.uid,
      choice: preferredChoice,
      createdAt: serverTimestamp()
    });

    return { choice: preferredChoice, stats: nextStats, source: 'remote' };
  });
}

function getNextGame() {
  const currentIndex = state.games.findIndex((game) => game.slug === state.game?.slug);
  return state.games[(currentIndex + 1 + state.games.length) % state.games.length];
}

const balanceStatusText = {
  ko: ['나의 선택을 기록했어요.', '아직 참여 결과가 충분하지 않아요.', '선택하면 내 기록과 이용 가능한 전체 집계를 확인할 수 있어요.'],
  en: ['Your choice is saved.', 'There are not enough votes to compare yet.', 'Choose to see your result and any available public vote totals.'],
  ja: ['あなたの選択を記録しました。','比較できるだけの投票がまだありません。','選択すると、自分の結果と利用できる全体集計を確認できます。'],
  'zh-CN': ['你的选择已记录。','暂时没有足够的投票供比较。','选择后即可查看你的结果和可用的公众投票统计。'],
  'zh-TW': ['你的選擇已記錄。','目前還沒有足夠的投票可供比較。','選擇後即可查看你的結果和可用的公開投票統計。'],
  es: ['Tu elección se ha guardado.','Aún no hay suficientes votos para comparar.','Elige para ver tu resultado y los totales públicos disponibles.'],
  fr: ['Votre choix est enregistré.','Il n’y a pas encore assez de votes pour comparer.','Choisissez pour voir votre résultat et les totaux publics disponibles.'],
  de: ['Deine Wahl wurde gespeichert.','Es gibt noch nicht genug Stimmen für einen Vergleich.','Wähle, um dein Ergebnis und verfügbare öffentliche Stimmen zu sehen.'],
  pt: ['A sua escolha foi registrada.','Ainda não há votos suficientes para comparar.','Escolha para ver seu resultado e os totais públicos disponíveis.'],
  id: ['Pilihanmu tersimpan.','Belum cukup suara untuk dibandingkan.','Pilih untuk melihat hasilmu dan jumlah suara publik yang tersedia.'],
  th: ['บันทึกตัวเลือกของคุณแล้ว','ยังมีคะแนนโหวตไม่เพียงพอที่จะเปรียบเทียบ','เลือกเพื่อดูผลของคุณและยอดโหวตสาธารณะที่มีอยู่'],
  vi: ['Lựa chọn của bạn đã được lưu.','Chưa đủ lượt bình chọn để so sánh.','Chọn để xem kết quả của bạn và tổng số phiếu công khai hiện có.'],
  hi: ['आपकी पसंद दर्ज हो गई है।','तुलना के लिए अभी पर्याप्त वोट नहीं हैं।','अपना परिणाम और उपलब्ध सार्वजनिक वोटों का कुल देखें।'],
  ar: ['تم حفظ اختيارك.','لا توجد أصوات كافية للمقارنة بعد.','اختر لتشاهد نتيجتك وإجمالي الأصوات العامة المتاحة.'],
  ru: ['Ваш выбор сохранён.','Пока недостаточно голосов для сравнения.','Выберите, чтобы увидеть свой результат и доступные общие итоги.']
};
function balanceStatus(index) {
  return (balanceStatusText[getCurrentLocale()] || balanceStatusText.ko)[index];
}

function getResultMessage(choice, percentages) {
  const chosenPercent = percentages[choice];
  if (Math.abs(percentages.a - percentages.b) <= 4) {
    return '취향이 거의 정확히 반으로 갈렸어요!';
  }
  if (chosenPercent >= 50) {
    return `당신은 ${chosenPercent}%가 고른 다수의 선택과 같아요.`;
  }
  return `당신은 ${chosenPercent}%의 소수 취향을 골랐어요.`;
}

function getGameShareData(game,choice){
  const option=game.options.find(item=>item.id===choice);
  const url=new URL(toSiteUrl(`/vote/${game.slug}/`),location.origin);
  if(option)url.searchParams.set('pick',option.id);
  return {title:`${game.title} | DAILY TEST LAB`,text:buildChoiceShareText(game.shareText,option?.shortLabel,getCurrentLocale()),url:url.href};
}
function onBalanceShare(game,outcome,status){
  if(!outcome.ok||!['shared','copied'].includes(outcome.method))return;
  if(outcome.method==='shared'){const key='daily-test-lab.share-count.v1';safeStorage.set(key,(Number(safeStorage.get(key,0))||0)+1);}
  const reward=awardReward({type:'share',slug:`balance:${game.slug}`,success:true});
  const text=rewardFeedback(reward,getCurrentLocale());if(text)status.textContent=[status.textContent,text].filter(Boolean).join(' · ');
}
async function shareGame(game,choice,status,button){
  button.disabled=true;
  try{const outcome=await shareOrCopy(getGameShareData(game,choice));status.textContent=shareStatusMessage(outcome.method);onBalanceShare(game,outcome,status);}
  finally{button.disabled=false;}
}

function renderQuestion(game) {
  const screen = createElement('div', 'balance-question-screen');
  screen.dataset.screen = 'question';

  const top = createElement('div', 'balance-question-top');
  top.append(
    createElement('span', 'balance-category', game.category),
    createElement('span', 'balance-once', '질문별 1회 선택')
  );
  const icon = createElement('span', 'balance-main-icon', game.icon || '⚖️');
  icon.setAttribute('aria-hidden', 'true');
  const kicker = createElement('p', 'section-kicker', pageType === 'list' ? 'TODAY BALANCE' : 'BALANCE GAME');
  const title = createElement('h1', '', game.question);
  const description = createElement('p', 'balance-description', game.description);
  const versus = createElement('div', 'balance-choices');

  game.options.forEach((option, index) => {
    const button = createElement('button', `balance-choice balance-choice-${option.id}`);
    button.type = 'button';
    button.dataset.choice = option.id;
    button.setAttribute('aria-label', `${option.label} 선택`);
    button.setAttribute('aria-pressed','false');
    button.append(
      characterArt(balanceCharacterArt(game,option,index),'dtl-balance-choice-art'),
      createElement('strong', '', option.label),
      createElement('small', '', '이것을 선택')
    );
    button.addEventListener('click', () => handleVote(option.id));
    versus.append(button);
    if (index === 0) versus.append(createElement('span', 'balance-vs', 'VS'));
  });

  const status = createElement('p', 'balance-vote-status', balanceStatus(2));
  status.setAttribute('aria-live', 'polite');
  screen.append(top, icon, kicker, title, description);
  const lang = getCurrentLocale();
  if (hasPremiumLocale(lang) && game.editorialEdition?.endsWith('-' + lang) && game.editorial?.scenario) {
    const scenario = createElement('aside', 'premium-scenario premium-localized');
    scenario.lang = lang;
    scenario.append(createElement('strong', '', premiumUi(lang).scenario), createElement('p', '', game.editorial.scenario));
    screen.append(scenario);
  }
  const friendNote=friendChoiceNote(game);if(friendNote)screen.append(friendNote);
  screen.append(versus, status);
  app?.replaceChildren(screen);
}

function premiumDiscussion(game, choice) {
  const lang = getCurrentLocale(), ui = premiumUi(lang);
  if (!hasPremiumLocale(lang) || !game.editorial || !game.editorialEdition?.endsWith('-'+lang)) return null;
  const e = game.editorial;
  const section = createElement('section', 'premium-balance premium-localized');
  section.lang = lang;
  section.append(createElement('h2', '', ui.why));
  const cases = createElement('div', 'premium-balance-cases');
  for (const option of game.options) {
    const card = createElement('article', 'premium-result-card');
    if (option.id === choice) card.classList.add('is-my-choice');
    card.append(createElement('h3', '', option.emoji + ' ' + option.label),
      createElement('p', '', option.id === 'a' ? e.reasonA : e.reasonB));
    cases.append(card);
  }
  section.append(cases);
  const dialogue = createElement('article', 'premium-result-card');
  dialogue.append(createElement('h3', '', ui.followup),
    createElement('p', '', e.followup));
  const response = createElement('div', 'premium-followup-actions');
  const status = createElement('p', 'premium-reflection-status');
  status.setAttribute('aria-live', 'polite');
  for (const [id, text] of [['stay',ui.stay],['change',ui.change]]) {
    const button = createElement('button', 'premium-followup', text);
    button.type = 'button';
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click', () => {
      response.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
      const own = safeStorage.get('dtl.balance-reflection.v1', {});
      own[game.slug] = id;
      safeStorage.set('dtl.balance-reflection.v1', own);
      status.textContent = id === 'stay' ? ui.stayReason : ui.changeReason;
    });
    response.append(button);
  }
  const own = safeStorage.get('dtl.balance-reflection.v1', {})[game.slug];
  if (own) {
    const index = own === 'stay' ? 0 : 1;
    response.children[index]?.setAttribute('aria-pressed','true');
    status.textContent = ui.saved;
  }
  dialogue.append(response, status, createElement('small', '', ui.localOnly));
  const friends = createElement('article', 'premium-result-card');
  friends.append(createElement('h3', '', ui.friends), createElement('p', '', e.discussion));
  section.append(dialogue, friends);
  return section;
}

function renderResult(game, choice, stats, source = 'local') {
  const normalizedStats = normalizeVoteStats(stats);
  const percentages = calculateVotePercentages(normalizedStats);
  const chosenOption = game.options.find((item) => item.id === choice) || game.options[0];
  const screen = createElement('div', 'balance-result-screen');
  screen.dataset.screen = 'result';

  const hero = createElement('div', `balance-result-hero chosen-${choice}`);
  const artMarkup=balanceCharacterArt(game,chosenOption,game.options.indexOf(chosenOption));
  hero.append(
    createElement('p', 'balance-result-kicker', 'MY BALANCE PICK'),
    characterArt(artMarkup,'dtl-result-art'),
    createElement('span', 'balance-result-label', '나의 선택'),
    createElement('h1', '', chosenOption.label),
    createElement('p', 'balance-result-message', source === 'remote' && normalizedStats.total > 1 ? getResultMessage(choice, percentages) : source === 'remote' && normalizedStats.total === 1 ? balanceStatus(1) : balanceStatus(0))
  );

  const detail = createElement('div', 'balance-result-detail');
  const resultTop = createElement('div', 'balance-result-topline');
  resultTop.append(
    createElement('h2', '', '선택 결과'),
    createElement('strong', '', `${formatNumber(normalizedStats.total)}명 참여`)
  );
  const bars = createElement('div', 'balance-result-bars');

  game.options.forEach((option) => {
    const percentage = percentages[option.id];
    const count = normalizedStats[option.id];
    const row = createElement('div', `balance-result-row result-${option.id}`);
    if (option.id === choice) row.classList.add('my-choice');
    const labels = createElement('div', 'balance-result-row-labels');
    const name = createElement('span', '', `${option.emoji} ${option.shortLabel}`);
    const figure = createElement('strong', '', `${percentage}%`);
    labels.append(name, figure);
    const track = createElement('div', 'balance-result-track');
    const fill = createElement('span', 'balance-result-fill');
    fill.style.width = `${percentage}%`;
    track.append(fill);
    const countLabel = createElement('small', '', `${formatNumber(count)}표${option.id === choice ? ' · 나의 선택' : ''}`);
    row.append(labels, track, countLabel);
    bars.append(row);
  });

  const sourceNote = createElement(
    'p',
    `balance-source-note ${source === 'remote' ? 'is-live' : ''}`,
    source === 'remote'
      ? '● 전체 참여 결과를 실시간으로 집계했어요.'
      : '이 기기 기준 임시 집계입니다. 전체 실시간 집계 연결 전에도 선택 기록은 안전하게 유지됩니다.'
  );

  const actions = createElement('div', 'balance-result-actions');
  const share = createElement('button', 'balance-share-button', '친구에게 공유');
  share.type = 'button';
  const next = createElement('a', 'balance-next-button', '다음 질문 →');
  next.href = toSiteUrl(`/vote/${getNextGame().slug}/`);
  const shareStatus = createElement('p', 'share-status');
  shareStatus.setAttribute('aria-live', 'polite');
  share.addEventListener('click', () => shareGame(game, choice, shareStatus,share));
  actions.append(share, next);

  if (source === 'remote' && normalizedStats.total > 0) detail.append(resultTop, bars);
  detail.append(sourceNote);
  const friendNote=friendChoiceNote(game);if(friendNote)detail.append(friendNote);
  const discussion = premiumDiscussion(game, choice);
  if (discussion) detail.append(discussion);
  const shareData=getGameShareData(game,choice);
  detail.append(actions,createResultShareTools({data:shareData,image:{title:game.title,result:chosenOption.label,summary:game.question,emoji:chosenOption.emoji,artMarkup,url:shareData.url},status:shareStatus,onAction:outcome=>onBalanceShare(game,outcome,shareStatus)}), shareStatus);
  if(state.rewardNote){const note=createElement('p','dtl-reward-feedback',state.rewardNote);note.setAttribute('aria-live','polite');detail.append(note);}
  screen.append(hero, detail);
  app?.replaceChildren(screen);
}

async function handleVote(choice) {
  if (state.voting || !state.game) return;
  state.voting = true;
  document.querySelectorAll('.balance-choice').forEach((button) => {
    button.disabled = true;
    button.classList.toggle('selected', button.dataset.choice === choice);
    button.setAttribute('aria-pressed',String(button.dataset.choice===choice));
  });
  const status = document.querySelector('.balance-vote-status');
  if (status) status.textContent = '선택 결과를 집계하고 있어요…';

  const firstChoice=!getStoredChoices()[state.game.slug];
  const localResult = saveLocalVote(state.game.slug, choice);
  if(firstChoice){const reward=awardReward({type:'balance',slug:state.game.slug});state.rewardNote=rewardFeedback(reward,getCurrentLocale());}
  try {
    const remoteResult = await submitRemoteVote(state.game, localResult.choice);
    cacheRemoteVote(state.game.slug, remoteResult.choice, remoteResult.stats);
    renderResult(state.game, remoteResult.choice, remoteResult.stats, 'remote');
  } catch (error) {
    console.warn('전체 투표 집계 연결 지연:', error.message);
    renderResult(state.game, localResult.choice, localResult.stats, 'local');
  } finally {
    state.voting = false;
  }
}

async function restoreVote(choice) {
  const game=state.game;
  const storedStats=normalizeVoteStats(getLocalStats()[game.slug]);
  const localStats=storedStats.total ? storedStats : applyVote({},choice);
  renderResult(game,choice,localStats,'local');
  try {
    const services=await getFirebaseServices();
    const {doc,getDoc}=services.firestoreSdk;
    // Reopening a link or saved choice must never create a vote. A public
    // aggregate is used only when the user's existing vote can be verified.
    const user=services.auth.currentUser;
    if(!user)return;
    const [voted,stats]=await Promise.all([getDoc(doc(services.db,'votes',`${game.slug}_${user.uid}`)),getDoc(doc(services.db,'balance_games',game.slug))]);
    if(state.game?.slug!==game.slug||!voted.exists()||!stats.exists())return;
    const saved=voted.data().choice;
    if(!game.options.some(option=>option.id===saved))return;
    const remoteStats=normalizeVoteStats(stats.data());
    cacheRemoteVote(game.slug,saved,remoteStats);
    renderResult(state.game,saved,remoteStats,'remote');
  } catch(error) {console.warn('저장된 투표의 전체 집계 연결 지연:',error.message);}
}

function createCatalogCard(game) {
  const link = createElement('a', 'balance-catalog-card');
  link.href = toSiteUrl(`/vote/${game.slug}/`);
  const top = createElement('div', 'balance-card-top');
  top.append(
    createElement('span', 'balance-card-icon', game.icon || '⚖️'),
    createElement('span', 'balance-card-category', game.category)
  );
  const options = createElement('div', 'balance-card-options');
  options.append(
    createElement('span', '', game.options[0].shortLabel),
    createElement('b', '', 'VS'),
    createElement('span', '', game.options[1].shortLabel)
  );
  link.append(top, createElement('h3', '', game.question), options);
  if (getStoredChoices()[game.slug]) {
    link.append(createElement('small', 'balance-card-done', '✓ 참여 완료 · 결과 다시 보기'));
  } else {
    link.append(createElement('small', 'balance-card-action', '10초 선택 →'));
  }
  return link;
}

function renderCatalog() {
  const grid = document.querySelector('#balance-catalog-grid');
  const status = document.querySelector('#balance-catalog-status');
  if (!grid) return;
  const visibleGames = state.category === 'all'
    ? state.games
    : state.games.filter((game) => game.sourceCategory === state.category);
  grid.replaceChildren(...visibleGames.map(createCatalogCard));
  if (status) status.textContent = `${visibleGames.length}개 질문`;
}

function renderRecommendations() {
  const grid = document.querySelector('#recommended-balance-games');
  if (!grid || !state.game) return;
  const startIndex = state.games.findIndex((game) => game.slug === state.game.slug);
  const recommendations = [1, 2, 3]
    .map((offset) => state.games[(startIndex + offset) % state.games.length])
    .filter(Boolean);
  grid.replaceChildren(...recommendations.map(createCatalogCard));
}

function setupFilters() {
  document.querySelectorAll('[data-balance-category]').forEach((button) => {
    button.addEventListener('click', () => {
      state.category = button.dataset.balanceCategory || 'all';
      document.querySelectorAll('[data-balance-category]').forEach((item) => {
        item.classList.toggle('active', item === button);
      });
      renderCatalog();
    });
  });
}

function renderLoadError() {
  const screen = createElement('div', 'test-empty-state');
  screen.append(
    createElement('span', 'test-loading-icon', '😵'),
    createElement('h1', '', '밸런스 게임을 불러오지 못했어요'),
    createElement('p', '', '잠시 후 다시 시도해 주세요.')
  );
  const home = createElement('a', 'test-start-button', '홈으로 돌아가기');
  home.href = toSiteUrl('/');
  screen.append(home);
  app?.replaceChildren(screen);
}

function renderUnpublishedBalanceGame() {
  const screen = createElement('div', 'test-empty-state');
  screen.append(
    createElement('span', 'test-loading-icon', '⚖️'),
    createElement('h1', '', '새 밸런스게임을 준비 중이에요'),
    createElement('p', '', '아직 공개되지 않은 슬롯입니다. 지금 참여 가능한 질문을 먼저 골라보세요.')
  );
  const listLink = createElement('a', 'test-start-button', '공개 밸런스게임 보기');
  listLink.href = toSiteUrl('/vote/');
  screen.append(listLink);
  app?.replaceChildren(screen);
}

let pendingLocale=null,loadedLocale=null,loadRevision=0;
async function loadBalanceGames() {
  const locale=getCurrentLocale();
  if(pendingLocale===locale||(loadedLocale===locale&&state.game))return;
  const revision=++loadRevision;pendingLocale=locale;
  try {
    const games=await loadPublishedBalanceGames();
    if(revision!==loadRevision||getCurrentLocale()!==locale)return;
    state.games=games;loadedLocale=locale;state.rewardNote='';
    state.game = requestedSlug
      ? state.games.find((game) => game.slug === requestedSlug)
      : selectDailyGame(state.games, todayKey);
    if (!state.game) {
      renderUnpublishedBalanceGame();
      return;
    }

    document.querySelector('#published-balance-count')?.replaceChildren(String(state.games.length));
    renderCatalog();
    renderRecommendations();

    const storedChoice = getStoredChoices()[state.game.slug];
    if (storedChoice) {
      restoreVote(storedChoice);
    } else {
      renderQuestion(state.game);
    }
  } catch (error) {
    if(revision!==loadRevision)return;
    console.warn('밸런스 게임 로드 오류:', error.message);
    renderLoadError();
  } finally {if(revision===loadRevision)pendingLocale=null;}
}

setupFilters();
loadBalanceGames();
document.addEventListener('daily-test-lab:locale-ready', loadBalanceGames);
