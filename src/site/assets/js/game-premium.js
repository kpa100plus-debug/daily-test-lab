// New modes use their own device-local scores; classic account records stay unchanged.
export const MODE_STORAGE_KEY = 'daily-test-lab.game-mode-records.v1';
export const GAME_MODES = Object.freeze(['practice', 'classic', 'advanced', 'daily']);
export const modeProfiles = Object.freeze({
  'reaction-speed': {
    practice: { rounds: 1, min: 800, max: 1800 },
    classic: { rounds: 1, min: 1500, max: 3500 },
    advanced: { rounds: 5, min: 1300, max: 4200 },
    daily: { rounds: 3, min: 1300, max: 3500 }
  },
  memory: {
    practice: { tiles: 4, initial: 2, goal: 5, flash: 550, gap: 220 },
    classic: { tiles: 6, initial: 3, goal: 8, flash: 430, gap: 170 },
    advanced: { tiles: 9, initial: 4, goal: 10, flash: 330, gap: 150 },
    daily: { tiles: 6, initial: 3, goal: 8, flash: 430, gap: 170 }
  },
  'number-order': {
    practice: { count: 9, columns: 3 },
    classic: { count: 12, columns: 4 },
    advanced: { count: 20, columns: 4 },
    daily: { count: 16, columns: 4 }
  }
});

export function getChallengeDate(date = new Date()) {
  // Timezone is explicit: visitors share the same daily puzzle for a KST date.
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date);
  const part = (type) => parts.find((entry) => entry.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export function createDailyRandom(slug, date) {
  let hash = 2166136261;
  for (const character of `${slug}:${date}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
  }
  return () => {
    hash = (hash + 0x6D2B79F5) >>> 0;
    let value = hash;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
export function getModeProfile(slug, mode) {
  return { ...(modeProfiles[slug]?.[mode] || modeProfiles[slug]?.classic || {}) };
}
export function modeRecordId(slug, mode, date) {
  return `${slug}:${mode}${mode === 'daily' ? ':' + date : ''}`;
}
export function medianScore(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return Math.round(sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2);
}
export function updateModeRecords(records, slug, mode, date, score, direction, now = new Date()) {
  const key = modeRecordId(slug, mode, date);
  const previous = records[key] || {};
  const previousBest = Number(previous.best);
  const hasBest = previous.best !== undefined && Number.isFinite(previousBest);
  const bestWasBroken = !hasBest || (direction === 'higher' ? score > previousBest : score < previousBest);
  const record = { best: bestWasBroken ? score : previousBest, last: score,
    attempts: (Number(previous.attempts) || 0) + 1, updatedAt: now.toISOString() };
  // Retain 31 recent daily keys per game (no removal of traditional records).
  const updated = { ...records, [key]: record };
  for (const gameSlug of Object.keys(modeProfiles)) {
    const prefix = `${gameSlug}:daily:`;
    Object.keys(updated).filter((id) => id.startsWith(prefix)).sort().reverse()
      .slice(31).forEach((id) => delete updated[id]);
  }
  return { records: updated, record, bestWasBroken };
}

// Labels have explicit replacements for every language already supported by DTL.
// Order: choose mode, practice, classic, advanced, daily, local status, account
// status, date timezone, round, median, change mode, exit, today's record,
// goal, tiles, numbers, previous record, attempts, complete.
const labels = {
  ko: ['난이도 선택','연습','기본','고급','오늘의 도전','이 기기에만 저장','기본 모드만 계정 동기화','한국시간 기준','라운드','중앙값','난이도 바꾸기','나가기','오늘의 최고 기록','목표','타일','숫자','난이도별 최고 기록','도전 횟수','완료'],
  en: ['Choose difficulty','Practice','Classic','Advanced','Daily challenge','Saved on this device only','Classic syncs to your account','Korea time','Round','Median','Change difficulty','Exit','Today’s best','Goal','tiles','numbers','Best for this difficulty','Attempts','Complete'],
  ja: ['難易度を選ぶ','練習','基本','上級','今日の挑戦','この端末のみ保存','基本のみアカウント同期','韓国時間','ラウンド','中央値','難易度を変更','終了','今日の最高記録','目標','タイル','数字','難易度別最高記録','挑戦回数','完了'],
  'zh-CN': ['选择难度','练习','经典','高级','每日挑战','仅保存在此设备','仅经典模式同步到账号','韩国时间','回合','中位数','切换难度','退出','今日最佳','目标','方块','数字','此难度最佳','尝试次数','完成'],
  'zh-TW': ['選擇難度','練習','經典','進階','每日挑戰','僅儲存在此裝置','僅經典模式同步至帳號','韓國時間','回合','中位數','切換難度','離開','今日最佳','目標','方塊','數字','此難度最佳','挑戰次數','完成'],
  es: ['Elegir dificultad','Práctica','Clásico','Avanzado','Reto diario','Solo se guarda en este dispositivo','Clásico sincroniza con tu cuenta','Hora de Corea','Ronda','Mediana','Cambiar dificultad','Salir','Mejor de hoy','Objetivo','casillas','números','Mejor en esta dificultad','Intentos','Completado'],
  fr: ['Choisir la difficulté','Entraînement','Classique','Avancé','Défi du jour','Enregistré sur cet appareil uniquement','Classique synchronise votre compte','Heure coréenne','Manche','Médiane','Changer la difficulté','Quitter','Record du jour','Objectif','cases','nombres','Record à cette difficulté','Essais','Terminé'],
  de: ['Schwierigkeit wählen','Übung','Klassisch','Fortgeschritten','Tagesaufgabe','Nur auf diesem Gerät gespeichert','Klassisch wird mit dem Konto synchronisiert','Koreanische Zeit','Runde','Median','Schwierigkeit ändern','Verlassen','Tagesbestwert','Ziel','Felder','Zahlen','Bestwert dieser Schwierigkeit','Versuche','Abgeschlossen'],
  pt: ['Escolher dificuldade','Prática','Clássico','Avançado','Desafio diário','Salvo apenas neste dispositivo','Clássico sincroniza com sua conta','Hora da Coreia','Rodada','Mediana','Alterar dificuldade','Sair','Melhor de hoje','Meta','blocos','números','Melhor nesta dificuldade','Tentativas','Concluído'],
  id: ['Pilih tingkat','Latihan','Klasik','Lanjutan','Tantangan harian','Disimpan hanya di perangkat ini','Klasik tersinkron ke akun','Waktu Korea','Ronde','Median','Ubah tingkat','Keluar','Rekor hari ini','Target','kotak','angka','Rekor tingkat ini','Percobaan','Selesai'],
  th: ['เลือกระดับ','ฝึกฝน','คลาสสิก','ขั้นสูง','ภารกิจรายวัน','บันทึกในอุปกรณ์นี้เท่านั้น','คลาสสิกซิงก์กับบัญชี','เวลาเกาหลี','รอบ','ค่ามัธยฐาน','เปลี่ยนระดับ','ออก','สถิติวันนี้','เป้าหมาย','ช่อง','ตัวเลข','สถิติระดับนี้','จำนวนครั้ง','เสร็จสิ้น'],
  vi: ['Chọn độ khó','Luyện tập','Cổ điển','Nâng cao','Thử thách hằng ngày','Chỉ lưu trên thiết bị này','Cổ điển đồng bộ tài khoản','Giờ Hàn Quốc','Vòng','Trung vị','Đổi độ khó','Thoát','Kỷ lục hôm nay','Mục tiêu','ô','số','Kỷ lục độ khó này','Lượt thử','Hoàn thành'],
  hi: ['कठिनाई चुनें','अभ्यास','क्लासिक','उन्नत','दैनिक चुनौती','केवल इस डिवाइस पर सहेजा गया','क्लासिक खाते से सिंक होता है','कोरिया का समय','राउंड','माध्यिका','कठिनाई बदलें','बाहर जाएँ','आज का सर्वश्रेष्ठ','लक्ष्य','टाइल','संख्याएँ','इस कठिनाई का सर्वश्रेष्ठ','प्रयास','पूर्ण'],
  ar: ['اختر الصعوبة','تدريب','كلاسيكي','متقدم','تحدي اليوم','محفوظ على هذا الجهاز فقط','الكلاسيكي يزامن الحساب','توقيت كوريا','جولة','الوسيط','غيّر الصعوبة','خروج','أفضل نتيجة اليوم','الهدف','مربعات','أرقام','أفضل نتيجة لهذه الصعوبة','المحاولات','مكتمل'],
  ru: ['Выбор сложности','Тренировка','Классика','Продвинутый','Испытание дня','Только на этом устройстве','Классика синхронизируется с аккаунтом','Время Кореи','Раунд','Медиана','Изменить сложность','Выйти','Рекорд дня','Цель','плиток','чисел','Рекорд этой сложности','Попытки','Завершено']
};
const keys = ['choose','practice','classic','advanced','daily','local','sync','zone','round','median','change','exit','todayBest','goal','tiles','numbers','best','attempts','complete'];
export function premiumLabel(locale, key) {
  if (key === 'unavailable') return unavailable[locale] || unavailable.en;
  return (labels[locale] || labels.en)[keys.indexOf(key)] || key;
}
export function modeDescription(slug, mode, locale) {
  const profile = getModeProfile(slug, mode);
  const label = (key) => premiumLabel(locale, key);
  if (slug === 'reaction-speed') {
    return `${label('round')} × ${profile.rounds}${profile.rounds > 1 ? ` · ${label('median')}` : ''}`;
  }
  if (slug === 'memory') return `${profile.tiles} ${label('tiles')} · ${label('goal')} ${profile.goal}`;
  return locale === 'ko' ? `총 ${profile.count}개의 숫자` : `${profile.count} ${label('numbers')}`;
}

const instructions = {
  ko: ['초록색이 나타나면 누르세요. 정해진 라운드를 모두 끝내면 기록이 저장되며, 너무 일찍 누르면 처음부터 다시 시작합니다.', '표시된 순서를 그대로 눌러 보세요. 단계마다 한 칸씩 길어지고, 잘못 누르면 종료됩니다.', '1부터 마지막 숫자까지 차례대로 누르세요. 틀린 선택은 숫자를 지우지 않습니다.'],
  en: ['Tap after green appears. Complete every round to save a score; tapping too early restarts the attempt.', 'Tap in the same order shown. The sequence grows by one each level and an error ends the game.', 'Tap from 1 to the last number in order. Incorrect choices do not remove tiles.'],
  ja: ['緑になったら押してください。全ラウンドを終えると記録され、早すぎると最初からやり直します。','表示された順に押してください。各レベルで一つ増え、間違えると終了です。','1から最後の数字まで順番に押してください。間違えても数字は消えません。'],
  'zh-CN': ['变绿后点击。完成所有回合才保存成绩；过早点击需重新开始。','按显示顺序点击。每级增加一个方块，选错即结束。','从1按顺序点击到最后一个数字。选错不会移除方块。'],
  'zh-TW': ['變綠後點擊。完成所有回合才儲存成績；過早點擊需重新開始。','按顯示順序點擊。每級增加一個方塊，選錯即結束。','從1按順序點擊到最後一個數字。選錯不會移除方塊。'],
  es: ['Pulsa cuando aparezca el verde. Completa todas las rondas para guardar el registro; si pulsas antes, reinicia.', 'Pulsa en el orden indicado. La secuencia crece en uno por nivel y un error termina el juego.', 'Pulsa del 1 al último número en orden. Los errores no eliminan casillas.'],
  fr: ['Appuyez au vert. Terminez toutes les manches pour enregistrer le score ; trop tôt, il faut recommencer.', 'Reproduisez l’ordre affiché. La séquence augmente d’une case à chaque niveau ; une erreur termine le jeu.', 'Appuyez du 1 au dernier chiffre dans l’ordre. Une erreur ne retire pas de case.'],
  de: ['Tippe bei Grün. Der Bestwert zählt erst nach allen Runden; ein zu früher Tipp startet neu.', 'Tippe in der gezeigten Reihenfolge. Pro Stufe kommt ein Feld hinzu; ein Fehler beendet das Spiel.', 'Tippe von 1 bis zur letzten Zahl in Reihenfolge. Fehler entfernen keine Felder.'],
  pt: ['Toque quando aparecer verde. Termine todas as rodadas para salvar a pontuação; tocar cedo reinicia.', 'Toque na ordem exibida. A sequência aumenta uma posição por nível; um erro encerra o jogo.', 'Toque do 1 ao último número em ordem. Erros não removem blocos.'],
  id: ['Ketuk saat hijau muncul. Selesaikan semua ronde agar skor tersimpan; mengetuk terlalu awal mengulang percobaan.', 'Ketuk sesuai urutan. Tiap level bertambah satu; kesalahan mengakhiri permainan.', 'Ketuk angka dari 1 sampai terakhir secara berurutan. Pilihan salah tidak menghapus kotak.'],
  th: ['แตะเมื่อเป็นสีเขียว เล่นให้ครบทุก รอบเพื่อบันทึกคะแนน หากแตะเร็วไปจะต้องเริ่มใหม่', 'แตะตามลำดับที่แสดง แต่ละระดับเพิ่มหนึ่งช่อง ถ้าแตะผิดเกมจะจบ', 'แตะจากเลข 1 ถึงเลขสุดท้ายตามลำดับ หากแตะผิดช่องจะไม่หาย'],
  vi: ['Chạm khi màn hình màu xanh. Hoàn thành mọi vòng để lưu điểm; chạm sớm phải chơi lại.', 'Chạm theo thứ tự đã hiện. Mỗi cấp thêm một ô; chạm sai sẽ kết thúc trò chơi.', 'Chạm từ 1 đến số cuối theo thứ tự. Chọn sai không làm mất ô.'],
  hi: ['हरा दिखने पर टैप करें। रिकॉर्ड के लिए सभी राउंड पूरे करें; जल्दी टैप करने पर फिर शुरू करें।','दिखाए गए क्रम में टैप करें। हर स्तर में एक टाइल बढ़ेगी; गलती पर खेल समाप्त।','1 से अंतिम संख्या तक क्रम से टैप करें। गलत चयन से टाइल नहीं हटती।'],
  ar: ['اضغط عند ظهور اللون الأخضر. لإحراز نتيجة أكمل كل الجولات؛ الضغط المبكر يعيد المحاولة.','اضغط حسب الترتيب المعروض. تزداد السلسلة مربعاً في كل مستوى، والخطأ ينهي اللعبة.','اضغط من 1 إلى آخر رقم بالترتيب. الاختيار الخاطئ لا يزيل المربعات.'],
  ru: ['Нажмите при зелёном сигнале. Для записи результата закончите все раунды; раннее нажатие начнёт попытку заново.', 'Повторите показанную последовательность. Каждый уровень добавляет плитку; ошибка завершает игру.', 'Нажимайте числа от 1 до последнего по порядку. При ошибке плитки остаются.']
};
export function modeInstructions(slug, locale) {
  const index = ['reaction-speed', 'memory', 'number-order'].indexOf(slug);
  return (instructions[locale] || instructions.en)[index] || '';
}

const unavailable = {
  ko: '이 기기의 저장 공간에 접근할 수 없어 이번 기록만 표시합니다.',
  en: 'Storage is unavailable on this device. Only this attempt is displayed.',
  ja: '端末の保存領域にアクセスできないため今回の記録のみ表示します。',
  'zh-CN': '无法访问设备存储空间，仅显示本次成绩。',
  'zh-TW': '無法存取裝置儲存空間，僅顯示本次成績。',
  es: 'El almacenamiento no está disponible. Solo se muestra este intento.',
  fr: 'Stockage indisponible. Seul cet essai est affiché.',
  de: 'Speicher nicht verfügbar. Nur dieser Versuch wird angezeigt.',
  pt: 'Armazenamento indisponível. Apenas esta tentativa é exibida.',
  id: 'Penyimpanan tidak tersedia. Hanya percobaan ini ditampilkan.',
  th: 'ไม่สามารถเข้าถึงพื้นที่จัดเก็บ แสดงเฉพาะผลครั้งนี้',
  vi: 'Bộ nhớ không khả dụng. Chỉ hiển thị lượt này.',
  hi: 'स्टोरेज उपलब्ध नहीं है। केवल यह प्रयास दिखाया गया है।',
  ar: 'التخزين غير متاح. تُعرض نتيجة هذه المحاولة فقط.',
  ru: 'Хранилище недоступно. Показан только текущий результат.'
};
