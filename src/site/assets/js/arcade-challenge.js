// Accept precisely one bounded, decimal score. The imported challenge is never
// a gameplay record, verified ranking, or arbitrary forwarding parameter.
export function readSharedChallenge(search) {
  const values = new URLSearchParams(search).getAll('challenge');
  if (values.length !== 1 || !/^\d{1,10}$/.test(values[0])) return null;
  const amount = Number(values[0]);
  return Number.isSafeInteger(amount) && amount >= 0 && amount <= 1e9 ? amount : null;
}

export function arcadeChallengeUrl(gameId, currentUrl) {
  if (!/^game-(00[1-9]|0[1-9][0-9]|100)$/.test(gameId)) throw new Error('Invalid game ID');
  const current = new URL(currentUrl);
  const result = new URL('/arcade/' + gameId + '/', current.origin);
  const score = readSharedChallenge(current.search);
  if(current.searchParams.getAll('edition').length===1&&current.searchParams.get('edition')==='premium')result.searchParams.set('edition','premium');
  if (score !== null) result.searchParams.set('challenge', String(score));
  if (gameId === 'game-061') {
    const language = explicitArcadeLocale(current.search);
    if (language) result.searchParams.set('lang', language);
  }
  return result.href;
}

export const challengeLabels={
 ko:['친구가 공유한 도전 기록','점','나도 도전'],
 en:['Friend’s shared challenge',' points','Try the game'],
 ja:['友達が共有したチャレンジ記録','点','自分も挑戦'],
 'zh-CN':['好友分享的挑战记录','分','我也挑战'],
 'zh-TW':['好友分享的挑戰紀錄','分','我也挑戰'],
 es:['Reto que compartió tu amigo',' puntos','Jugar'],
 fr:['Défi partagé par un ami',' points','Essayer'],
 de:['Von Freunden geteilter Rekord',' Punkte','Selbst spielen'],
 pt:['Desafio compartilhado por um amigo',' pontos','Jogar'],
 id:['Tantangan yang dibagikan teman',' poin','Coba gim'],
 th:['สถิติท้าทายที่เพื่อนแชร์',' คะแนน','ลองเล่น'],
 vi:['Thử thách bạn bè chia sẻ',' điểm','Thử chơi'],
 hi:['दोस्त ने शेयर किया स्कोर',' अंक','खेलें'],
 ar:['تحدي شاركه صديقك',' نقطة','جرّب اللعبة'],
 ru:['Результат, которым поделился друг',' очков','Попробовать']
};

// Re-sharing a received challenge never credits that score to the sender.
// Text and link both derive from the same bounded inbound query validator.
export function buildArcadeShareText(title, search, locale = 'en') {
  const language = Object.hasOwn(challengeLabels, locale) ? locale : 'en';
  const labels = challengeLabels[language];
  const score = readSharedChallenge(search);
  const parts = [String(title || '').trim()];
  if (score !== null) parts.push(labels[0], score.toLocaleString(language) + labels[1]);
  parts.push(labels[2]);
  return parts.filter(Boolean).join(' · ');
}

// Game 061 has complete translations. Until other games have them, keep their
// existing Korean/English rendering rather than implying translated gameplay.
export function normalizeArcadeLocale(locale) {
  const key = String(locale || '').replace('_','-').toLowerCase();
  const exact = Object.keys(challengeLabels).find(language => language.toLowerCase() === key);
  if (exact) return exact;
  if (/^zh-(?:hant|hk|mo)(?:-|$)/.test(key)) return 'zh-TW';
  if (/^zh(?:-|$)/.test(key)) return 'zh-CN';
  const base = key.split('-')[0];
  return Object.hasOwn(challengeLabels, base) ? base : 'en';
}

export function arcadeFrameLocale(gameId, locale) {
  const language = normalizeArcadeLocale(locale);
  return gameId === 'game-061' ? language : language === 'ko' ? 'ko' : 'en';
}

const ownRecordLabels={
 ko:'내 기록', en:'My score', ja:'自分の記録',
 'zh-CN':'我的成绩','zh-TW':'我的成績',es:'Mi puntuación',
 fr:'Mon score',de:'Mein Ergebnis',pt:'Minha pontuação',
 id:'Skor saya',th:'คะแนนของฉัน',vi:'Điểm của tôi',
 hi:'मेरा स्कोर',ar:'نتيجتي',ru:'Мой результат'
};

// A completed game may share its own score only through the bounded score
// argument. Never infer a score from arbitrary text or the inbound query.
export function buildArcadeResultShareText(title, challenge, locale = 'en') {
 const language = normalizeArcadeLocale(locale);
 const [,unit,cta]=challengeLabels[language];
 const parts=[String(title||'').trim()];
 if(Number.isSafeInteger(challenge)&&challenge>=0&&challenge<=1e9)
   parts.push(ownRecordLabels[language] + ': ' + challenge.toLocaleString(language)+unit);
 parts.push(cta);
 return parts.filter(Boolean).join(' · ');
}

// Only a single exact supported locale may be forwarded from URL queries.
export function explicitArcadeLocale(search) {
 const values=new URLSearchParams(search).getAll('lang');
 return values.length===1&&Object.hasOwn(challengeLabels,values[0])?values[0]:null;
}

// Same-origin result bridge handler: reconstruct the public wrapper path from
// its frame ID; never forward embedded path, tracking, fragments or arbitrary
// URL values. Dependencies are supplied by the actual outer page.
export function createArcadeResultShareHandler({frameId,currentUrl,currentLocale,shareOrCopy,currentEdition}) {
 return (data,gameId)=>{
  if(gameId!==frameId||!/^game-(00[1-9]|0[1-9][0-9]|100)$/.test(gameId))return Promise.resolve({ok:false,method:'failed'});
  const current=new URL(currentUrl());
  const url=new URL('/arcade/'+gameId+'/',current.origin);
  if(currentEdition?.()==='premium')url.searchParams.set('edition','premium');
  if(Number.isSafeInteger(data?.challenge)&&data.challenge>=0&&data.challenge<=1e9)url.searchParams.set('challenge',String(data.challenge));
  const payload={title:String(data?.title||'DAILY TEST LAB').slice(0,200),text:String(data?.text||'').slice(0,1000),url:url.href};
  if(gameId!=='game-061')return shareOrCopy(payload);
  const locale=explicitArcadeLocale(current.search)||normalizeArcadeLocale(currentLocale());
  url.searchParams.set('lang',locale);
  return shareOrCopy({...payload,url:url.href},{locale});
 };
}
