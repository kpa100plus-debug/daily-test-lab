// No calls to Firebase, analytics, account APIs, or other network services.
// Rewards are non-monetary, device-local and do not affect official game records.
export const REWARD_STORAGE_KEY = 'daily-test-lab.fun-rewards.v1';
export const DAILY_REWARD_GOAL = 3;
export const REWARD_VALUES = Object.freeze({
  test: Object.freeze({ xp: 20, stars: 2 }),
  balance: Object.freeze({ xp: 10, stars: 1 }),
  game: Object.freeze({ xp: 15, stars: 1 }),
  share: Object.freeze({ xp: 5, stars: 0 }),
  record: Object.freeze({ xp: 5, stars: 1 }),
  quest: Object.freeze({ xp: 25, stars: 3 })
});
const TYPES = ['test','balance','game','share'];
const CORE_TYPES = ['test','balance','game'];
const MAX_NUMBER = 100000000;
const MAX_HISTORY_DAYS = 90;
const MAX_DAILY_EVENTS = 1000;
const MAX_CONTENT = 3000;
const MAX_RECORDS = 3000;
const ID = /^[a-z0-9][a-z0-9_-]{0,119}$/i;
const SHARE_ID = /^(?:(?:test|balance|game):)?[a-z0-9][a-z0-9_-]{0,119}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const integer = (v) => Number.isSafeInteger(v) && v >= 0 && v <= MAX_NUMBER ? v : 0;
const validScore = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= MAX_NUMBER;
const validObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
const own = (v,k) => Object.prototype.hasOwnProperty.call(v,k);
const isId = (v) => typeof v === 'string' && ID.test(v);
const isShareId = (v) => typeof v === 'string' && SHARE_ID.test(v);
const isCardId = (v) => typeof v === 'string' && /^(test|balance|game):[a-z0-9][a-z0-9_-]{0,119}$/i.test(v);
const isRecordId = (v) => typeof v === 'string' && /^[a-z0-9][a-z0-9_-]{0,119}:[a-z0-9][a-z0-9_-]{0,119}$/i.test(v);
const isEventId = (v) => typeof v === 'string' && (
  /^(test|balance):[a-z0-9][a-z0-9_-]{0,119}$/i.test(v) ||
  /^(game|record):[a-z0-9][a-z0-9_-]{0,119}:[a-z0-9][a-z0-9_-]{0,119}$/i.test(v) ||
  /^share:(?:(?:test|balance|game):)?[a-z0-9][a-z0-9_-]{0,119}$/i.test(v)
);
const count = (v) => Math.min(integer(v), MAX_NUMBER);
function cleanIds(list,predicate,limit) {
  return [...new Set(Array.isArray(list) ? list.filter(predicate).slice(0,limit) : [])];
}
function blank() {
  return { version: 1, xp:0, stars:0, counts:{test:0,balance:0,game:0,share:0,record:0,quest:0}, cards:[], records:{}, days:{} };
}
function cleanState(raw) {
  if (!validObject(raw) || raw.version !== 1) return blank();
  const next=blank();
  next.xp=count(raw.xp); next.stars=count(raw.stars);
  if (validObject(raw.counts)) for (const k of Object.keys(next.counts)) next.counts[k]=count(raw.counts[k]);
  next.cards=cleanIds(raw.cards,isCardId,MAX_CONTENT);
  if (validObject(raw.records)) {
    for (const [id,r] of Object.entries(raw.records).slice(0,MAX_RECORDS)) {
      if(!isRecordId(id)||!validObject(r)||!validScore(r.best)||!['higher','lower'].includes(r.direction)) continue;
      next.records[id]={best:r.best,last:validScore(r.last)?r.last:r.best,direction:r.direction,date:typeof r.date==='string'&&DATE.test(r.date)?r.date:''};
    }
  }
  if (validObject(raw.days)) {
    for (const date of Object.keys(raw.days).filter(k=>DATE.test(k)).sort().slice(-MAX_HISTORY_DAYS)) {
      const day=raw.days[date];
      if(!validObject(day))continue;
      next.days[date]={ events:cleanIds(day.events,isEventId,MAX_DAILY_EVENTS), completed:cleanIds(day.completed,k=>CORE_TYPES.includes(k),3), rewarded:day.rewarded===true };
    }
  }
  return next;
}
export function rewardLocalDate(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(d.getTime())) return rewardLocalDate(new Date());
  return [d.getFullYear().toString().padStart(4,'0'), (d.getMonth()+1).toString().padStart(2,'0'), d.getDate().toString().padStart(2,'0')].join('-');
}
function levelInfo(xp) {
  let level=1, remainder=xp, need=60;
  while(remainder>=need){remainder-=need;level++;need+=20;}
  return {level,levelXP:remainder,nextLevelXP:need};
}
export const REWARD_BADGES = Object.freeze([
  {id:'first-step',condition:s=>s.counts.test+s.counts.balance+s.counts.game>=1},
  {id:'curious-mind',condition:s=>s.cards.filter(k=>k.startsWith('test:')).length>=3},
  {id:'choice-explorer',condition:s=>s.cards.filter(k=>k.startsWith('balance:')).length>=5},
  {id:'game-explorer',condition:s=>s.cards.filter(k=>k.startsWith('game:')).length>=3},
  {id:'personal-best',condition:s=>s.counts.record>=1},
  {id:'daily-trio',condition:s=>s.counts.quest>=1},
  {id:'week-explorer',condition:s=>s.counts.quest>=7},
  {id:'collector',condition:s=>s.cards.length>=10},
  {id:'super-collector',condition:s=>s.cards.length>=25},
  {id:'level-five',condition:s=>levelInfo(s.xp).level>=5}
].map(Object.freeze));
export const REWARD_CHARACTERS = Object.freeze([
  {id:'sprout',level:1}, {id:'fox',level:2}, {id:'cat',level:4},
  {id:'owl',level:6}, {id:'panda',level:9}, {id:'star',level:12}
].map(Object.freeze));
function getBadges(s) { return REWARD_BADGES.filter(b=>b.condition(s)).map(b=>b.id); }
function getCharacters(level){return REWARD_CHARACTERS.filter(c=>level>=c.level).map(c=>c.id);}
function copyProfile(s,date,storageAvailable) {
  const level=levelInfo(s.xp);
  const day=s.days[date]||{completed:[],rewarded:false};
  return {xp:s.xp,stars:s.stars,...level,counts:{...s.counts},badges:getBadges(s),cards:[...s.cards],
    characters:getCharacters(level.level),records:Object.fromEntries(Object.entries(s.records).map(([k,r])=>[k,{...r}])),
    daily:{date,completed:[...day.completed],goal:DAILY_REWARD_GOAL,done:day.rewarded===true},storageAvailable};
}
const cloneState = (s) => cleanState(s);
const emptyDelta = () => ({awarded:false,gainedXP:0,gainedStars:0,newBadges:[],newCards:[],newCharacters:[],questCompleted:false,recordImproved:false});
function addReward(s,type,d) {
  const r=REWARD_VALUES[type];
  const xp=Math.min(r.xp,MAX_NUMBER-s.xp);
  const stars=Math.min(r.stars,MAX_NUMBER-s.stars);
  s.xp+=xp; s.stars+=stars; s.counts[type]=Math.min(MAX_NUMBER,s.counts[type]+1);
  d.gainedXP+=xp; d.gainedStars+=stars; d.awarded=true;
}
function defaultStorage() {
  try {return globalThis.localStorage||null;} catch{return null;}
}
export function createRewardService({storage=undefined,now=()=>new Date()}={}) {
  let memory=blank(), volatile=false, available=false;
  const getStorage = () => storage===undefined?defaultStorage():storage;
  function read() {
    // A denied/failed write remains available in memory for this page.
    if(volatile)return cloneState(memory);
    try {
      const store=getStorage();
      if(!store) {available=false;return cloneState(memory);}
      const record=store.getItem(REWARD_STORAGE_KEY); available=true;
      memory=record?cleanState(JSON.parse(record)):blank();
      return cloneState(memory);
    } catch {available=false;return cloneState(memory);}
  }
  function write(s) {
    memory=cloneState(s);
    try {
      const store=getStorage(); if(!store)throw Error('unavailable');
      store.setItem(REWARD_STORAGE_KEY,JSON.stringify(memory));available=true;volatile=false;
    } catch {available=false;volatile=true;}
  }
  function profile(){const date=rewardLocalDate(now());return copyProfile(read(),date,available);}
  function award(input) {
    const date=rewardLocalDate(now());const s=read();const delta=emptyDelta();
    if(!validObject(input)||!TYPES.includes(input.type))return {...delta,profile:copyProfile(s,date,available)};
    const {type,slug}=input;
    if((type==='share'?!isShareId(slug)||input.success!==true:!isId(slug))||input.success===false)
      return {...delta,profile:copyProfile(s,date,available)};
    const mode=input.mode===undefined?'classic':input.mode;
    if(type==='game'&&(!isId(mode)||!validScore(input.score)||!['higher','lower'].includes(input.scoreDirection)))
      return {...delta,profile:copyProfile(s,date,available)};
    const before=copyProfile(s,date,available);
    if(!own(s.days,date))s.days[date]={events:[],completed:[],rewarded:false};
    const day=s.days[date];let changed=false;
    const event=type==='game'?`game:${slug}:${mode}`:`${type}:${slug}`;
    if(!day.events.includes(event)&&day.events.length<MAX_DAILY_EVENTS) {
      day.events.push(event);addReward(s,type,delta);changed=true;
      if(CORE_TYPES.includes(type)) {
        if(!day.completed.includes(type))day.completed.push(type);
        const card=`${type}:${slug}`;
        if(!s.cards.includes(card)&&s.cards.length<MAX_CONTENT){s.cards.push(card);delta.newCards.push(card);}
      }
    }
    if(type==='game') {
      const key=`${slug}:${mode}`;
      const previous=own(s.records,key)?s.records[key]:null;
      if((previous&&previous.direction===input.scoreDirection)||(!previous&&Object.keys(s.records).length<MAX_RECORDS)) {
        const improved=!previous||(input.scoreDirection==='higher'?input.score>previous.best:input.score<previous.best);
        const best=improved?input.score:previous.best;
        if(!previous||best!==previous.best||input.score!==previous.last||date!==previous.date) {
          s.records[key]={best,last:input.score,direction:input.scoreDirection,date};changed=true;
        }
        if(improved) {
          delta.recordImproved=true;
          const recordEvent=`record:${slug}:${mode}`;
          if(!day.events.includes(recordEvent)&&day.events.length<MAX_DAILY_EVENTS) {
            day.events.push(recordEvent);addReward(s,'record',delta);changed=true;
          }
        }
      }
    }
    if(!day.rewarded&&CORE_TYPES.every(t=>day.completed.includes(t))) {
      day.rewarded=true;delta.questCompleted=true;addReward(s,'quest',delta);changed=true;
    }
    // Retain the current local date even if a device's clock or time zone changes.
    const days=Object.keys(s.days).sort();
    while(days.length>MAX_HISTORY_DAYS) {
      const index=days.findIndex(d=>d!==date);
      if(index<0)break;delete s.days[days[index]];days.splice(index,1);
    }
    if(changed){write(s);}
    const after=copyProfile(s,date,available);
    delta.newBadges=after.badges.filter(x=>!before.badges.includes(x));
    delta.newCharacters=after.characters.filter(x=>!before.characters.includes(x));
    return {...delta,profile:after};
  }
  function reset() {
    memory=blank();
    try { const store=getStorage();if(!store)throw Error('unavailable');store.removeItem(REWARD_STORAGE_KEY);available=true;volatile=false; }
    catch {available=false;volatile=true;}
    return copyProfile(memory,rewardLocalDate(now()),available);
  }
  return Object.freeze({awardReward:award,getRewardProfile:profile,resetRewardProfile:reset});
}
const singleton=createRewardService();
export const awardReward=singleton.awardReward;
export const getRewardProfile=singleton.getRewardProfile;
export const resetRewardProfile=singleton.resetRewardProfile;
const MESSAGES = {
 ko:['별','오늘의 미션 완료!','최고 기록 갱신!'],
 en:['stars','Daily quest complete!','Personal record improved!'],
 ja:['スター','今日のミッション達成！','自己ベスト更新！'],
 'zh-CN':['星星','今日任务完成！','刷新个人纪录！'],
 'zh-TW':['星星','今日任務完成！','刷新個人紀錄！'],
 es:['estrellas','¡Reto diario completado!','¡Nuevo récord personal!'],
 fr:['étoiles','Défi du jour terminé !','Record personnel amélioré !'],
 de:['Sterne','Tagesaufgabe geschafft!','Neue persönliche Bestleistung!'],
 pt:['estrelas','Desafio diário concluído!','Novo recorde pessoal!'],
 ru:['звёзд','Задание дня выполнено!','Новый личный рекорд!'],
 ar:['نجوم','اكتمل تحدي اليوم!','رقم شخصي جديد!'],
 hi:['सितारे','आज का लक्ष्य पूरा!','नया व्यक्तिगत रिकॉर्ड!'],
 id:['bintang','Misi harian selesai!','Rekor pribadi baru!'],
 th:['ดาว','ภารกิจวันนี้สำเร็จ!','ทำสถิติส่วนตัวใหม่!'],
 vi:['sao','Hoàn thành nhiệm vụ hôm nay!','Kỷ lục cá nhân mới!']
};
export function rewardFeedback(result, locale='ko') {
  const words=MESSAGES[locale]||MESSAGES[locale.split('-')[0]]||MESSAGES.en;
  if(!result)return '';
  const parts=[];
  if(result.gainedXP>0)parts.push(`+${result.gainedXP} XP`);
  if(result.gainedStars>0)parts.push(`+${result.gainedStars} ${words[0]}`);
  if(result.recordImproved)parts.push(words[2]);
  if(result.questCompleted)parts.push(words[1]);
  return parts.join(' · ');
}
