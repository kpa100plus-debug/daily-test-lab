import { getRewardProfile, resetRewardProfile } from './reward-service.js';
import { getCurrentLocale, getMessage, withLocaleUrl } from './locale.js?v=i18n-20261226-8';
const labels = {
 ko:['오늘의 탐험','오늘의 도전','테스트','밸런스','게임','레벨','경험치','별','수집 카드','배지','캐릭터','세 가지 완료!','이 기기에 저장','내 보상 모아보기','잠김','보상 기록 초기화','보상 기록만 초기화할까요?','효과음','켜기','끄기','기록이 저장되지 않는 환경입니다.'],
 en:['Your adventure','Daily challenge','Test','Balance','Game','Level','XP','Stars','Cards','Badges','Characters','All three complete!','Saved on this device','My collection','Locked','Reset rewards','Reset only reward progress?','Sound effects','On','Off','Storage is unavailable.'],
 ja:['今日の冒険','今日のチャレンジ','診断','二択','ゲーム','レベル','経験値','星','カード','バッジ','キャラクター','3つ達成！','この端末に保存','コレクション','ロック中','報酬をリセット','報酬の進捗だけリセットしますか？','効果音','オン','オフ','保存できない環境です。'],
 'zh-CN':['今日探险','每日挑战','测试','二选一','游戏','等级','经验值','星星','收藏卡','徽章','角色','三项完成！','保存在本机','我的收藏','未解锁','重置奖励','仅重置奖励进度？','音效','开启','关闭','本机无法保存。'],
 'zh-TW':['今日探險','每日挑戰','測驗','二選一','遊戲','等級','經驗值','星星','收藏卡','徽章','角色','三項完成！','儲存在本機','我的收藏','未解鎖','重設獎勵','只重設獎勵進度？','音效','開啟','關閉','本機無法儲存。'],
 es:['Tu aventura','Reto diario','Test','Elección','Juego','Nivel','XP','Estrellas','Cartas','Insignias','Personajes','¡Tres completados!','Guardado en este dispositivo','Mi colección','Bloqueado','Restablecer recompensas','¿Restablecer solo recompensas?','Efectos de sonido','Activar','Desactivar','Almacenamiento no disponible.'],
 fr:['Ton aventure','Défi du jour','Test','Choix','Jeu','Niveau','XP','Étoiles','Cartes','Badges','Personnages','Les trois terminés !','Enregistré sur cet appareil','Ma collection','Verrouillé','Réinitialiser les récompenses','Réinitialiser uniquement les récompenses ?','Effets sonores','Activé','Désactivé','Stockage indisponible.'],
 de:['Dein Abenteuer','Tagesaufgabe','Test','Wahl','Spiel','Level','EP','Sterne','Karten','Abzeichen','Figuren','Alle drei geschafft!','Auf diesem Gerät gespeichert','Meine Sammlung','Gesperrt','Belohnungen zurücksetzen','Nur Belohnungen zurücksetzen?','Soundeffekte','An','Aus','Speicher nicht verfügbar.'],
 pt:['Sua aventura','Desafio diário','Teste','Escolha','Jogo','Nível','XP','Estrelas','Cartas','Emblemas','Personagens','Três concluídos!','Salvo neste dispositivo','Minha coleção','Bloqueado','Redefinir recompensas','Redefinir apenas recompensas?','Efeitos sonoros','Ligado','Desligado','Armazenamento indisponível.'],
 id:['Petualanganmu','Tantangan harian','Tes','Pilihan','Gim','Level','XP','Bintang','Kartu','Lencana','Karakter','Tiga selesai!','Tersimpan di perangkat ini','Koleksi saya','Terkunci','Reset hadiah','Reset hanya progres hadiah?','Efek suara','Aktif','Nonaktif','Penyimpanan tidak tersedia.'],
 th:['การผจญภัยของคุณ','ภารกิจประจำวัน','แบบทดสอบ','ตัวเลือก','เกม','เลเวล','XP','ดาว','การ์ด','ตรา','ตัวละคร','ครบทั้งสาม!','บันทึกบนอุปกรณ์นี้','คอลเลกชันของฉัน','ล็อก','รีเซ็ตรางวัล','รีเซ็ตเฉพาะรางวัลไหม?','เสียงประกอบ','เปิด','ปิด','ไม่สามารถบันทึกได้'],
 vi:['Cuộc phiêu lưu','Thử thách hôm nay','Bài test','Lựa chọn','Trò chơi','Cấp','XP','Sao','Thẻ','Huy hiệu','Nhân vật','Hoàn thành cả ba!','Lưu trên thiết bị này','Bộ sưu tập của tôi','Đã khóa','Đặt lại phần thưởng','Chỉ đặt lại phần thưởng?','Hiệu ứng âm thanh','Bật','Tắt','Không thể lưu dữ liệu.'],
 hi:['आपका रोमांच','दैनिक चुनौती','परीक्षण','चुनाव','खेल','स्तर','XP','सितारे','कार्ड','बैज','पात्र','तीनों पूरे!','इस डिवाइस पर सहेजा','मेरा संग्रह','बंद','पुरस्कार रीसेट','केवल पुरस्कार प्रगति रीसेट करें?','ध्वनि प्रभाव','चालू','बंद','संग्रहण उपलब्ध नहीं है।'],
 ar:['مغامرتك','تحدي اليوم','اختبار','اختيار','لعبة','المستوى','خبرة','نجوم','بطاقات','شارات','شخصيات','اكتملت الثلاثة!','محفوظ على هذا الجهاز','مجموعتي','مقفل','إعادة تعيين المكافآت','إعادة تعيين المكافآت فقط؟','مؤثرات صوتية','تشغيل','إيقاف','التخزين غير متاح.'],
 ru:['Твоё приключение','Задание дня','Тест','Выбор','Игра','Уровень','Опыт','Звёзды','Карты','Значки','Герои','Все три выполнены!','На этом устройстве','Моя коллекция','Закрыто','Сбросить награды','Сбросить только награды?','Звуковые эффекты','Вкл','Выкл','Хранилище недоступно.']
};
export function funLabels(locale=getCurrentLocale()){const a=labels[locale]||labels.en;return Object.fromEntries(['title','daily','test','balance','game','level','xp','stars','cards','badges','characters','done','device','collection','locked','reset','confirm','sound','on','off','unavailable'].map((k,i)=>[k,a[i]]));}
const el=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const typeIcons={test:'✧',balance:'◇',game:'▰'};
const types=['test','balance','game'];
const paths={test:'/test/',balance:'/vote/',game:'/game/'};
const chars={sprout:['🌱','Sprout'],fox:['🦊','Fox'],cat:['🐈','Cat'],owl:['🦉','Owl'],panda:['🐼','Panda'],star:['⭐','Star']};
export function renderRewardPanel(target,{full=false,basePath='',art=null,cardLabels={}}={}){
 if(!target)return;
 const t=funLabels(),p=getRewardProfile(),locale=getCurrentLocale();
 target.replaceChildren(); const title=el('div','fun-reward-heading');
 title.append(el('span','fun-mini-kicker','DAILY QUEST'),el('h2','',full?t.collection:t.title),el('p','fun-reward-note',p.storageAvailable?t.device:t.unavailable));
 const status=el('div','fun-reward-status');
 const level=el('div','fun-level-card');level.append(el('span','',t.level),el('strong','',String(p.level)));
 const progress=el('progress','fun-progress');progress.max=p.nextLevelXP;progress.value=p.levelXP;progress.setAttribute('aria-label',t.xp);
 level.append(progress,el('small','',`${p.levelXP} / ${p.nextLevelXP} ${t.xp}`));
 const totals=el('div','fun-reward-totals');for(const [v,k] of [[p.stars,'stars'],[p.cards.length,'cards'],[p.badges.length,'badges']]){const card=el('div','');card.append(el('strong','',String(v)),el('span','',t[k]));totals.append(card);}
 status.append(level,totals);
 const quest=el('div','fun-quest');quest.append(el('h3','',`${t.daily} · ${p.daily.completed.length}/${p.daily.goal}`));const items=el('div','fun-quest-items');
 for(const key of types){const link=el('a','fun-quest-item');link.href=basePath+paths[key];const done=p.daily.completed.includes(key);if(done)link.classList.add('is-complete');link.append(el('span','fun-quest-symbol',done?'✓':typeIcons[key]),el('strong','',t[key]),el('span','fun-quest-arrow','›'));items.append(link);}quest.append(items);if(p.daily.done)quest.append(el('p','fun-reward-celebrate',t.done+' +25 XP · +3 ★'));
 target.append(title,status,quest);
 if(full){
  const section=el('div','fun-character-section');section.append(el('h3','',t.characters));const grid=el('div','fun-character-grid');
  const ids=['sprout','fox','cat','owl','panda','star'];const levels=[1,2,4,6,9,12];ids.forEach((id,index)=>{const card=el('div','fun-character-collect');const unlocked=p.characters.includes(id);if(!unlocked)card.classList.add('is-locked');const pic=el('div','fun-collect-art');if(art&&['sprout','fox','owl','star'].includes(id))pic.innerHTML=art({variant:{sprout:2,fox:1,owl:5,star:6}[id]});else pic.textContent=chars[id][0];const koNames={sprout:'새싹',fox:'여우',cat:'고양이',owl:'부엉이',panda:'판다',star:'별'};card.append(pic,el('strong','',locale==='ko'?koNames[id]:chars[id][1]),el('small','',unlocked?`Lv. ${levels[index]}`:`${t.locked} · Lv. ${levels[index]}`));grid.append(card);});section.append(grid);target.append(section);
  const badges=el('div','fun-collection-section');badges.append(el('h3','',`${t.badges} · ${p.badges.length}`));const row=el('div','fun-badge-row');const koBadge={'first-step':'첫걸음','curious-mind':'호기심 탐험가','choice-explorer':'선택 탐험가','game-explorer':'게임 탐험가','personal-best':'기록 갱신','daily-trio':'오늘의 세 가지 도전','week-explorer':'7일 탐험','collector':'수집가','super-collector':'최고 수집가','level-five':'레벨 5'};p.badges.forEach(id=>row.append(el('span','fun-earned-badge',`✦ ${locale==='ko'?(koBadge[id]||id):id.replaceAll('-',' ')}`)));badges.append(row);target.append(badges);
  const cards=el('div','fun-collection-section');cards.append(el('h3','',`${t.cards} · ${p.cards.length}`));const row2=el('div','fun-earned-cards');p.cards.forEach(id=>{const [kind,...rest]=id.split(':');const a=el('a','fun-earned-card');const isDaily=kind==='test'&&rest.join(':')==='daily-puzzle';a.href=withLocaleUrl(isDaily?basePath+'/#daily-quiz':basePath+paths[kind]+encodeURIComponent(rest.join(':'))+'/',locale,location.href);a.append(el('span','',typeIcons[kind]),el('strong','',isDaily?getMessage(locale,'dailyQuiz'):(cardLabels[id]||rest.join(' ').replaceAll('-',' '))));row2.append(a);});cards.append(row2);target.append(cards);
  const reset=el('button','fun-reset',t.reset);reset.type='button';reset.addEventListener('click',()=>{if(window.confirm(t.confirm)){resetRewardProfile();renderRewardPanel(target,{full,basePath,art,cardLabels});}});target.append(reset);
 }else{const link=el('a','fun-collection-link',t.collection+' →');link.href=basePath+'/my/';target.append(link);}
}
