const patterns=Object.freeze([
 {id:'duo-shapes',tiles:['●','◆','●','◆','?'],options:['◆','●','★'],correct:'●',rule:'● ◆'},
 {id:'number-steps',tiles:['2','5','8','11','?'],options:['12','14','17'],correct:'14',rule:'+3'},
 {id:'triple-shapes',tiles:['★','▲','■','★','▲','?'],options:['▲','■','★'],correct:'■',rule:'★ ▲ ■'},
 {id:'squares',tiles:['1','4','9','16','?'],options:['20','24','25'],correct:'25',rule:'1² 2² 3² 4² 5²'},
 {id:'alternating',tiles:['●','●','▲','●','●','?'],options:['▲','●','◆'],correct:'▲',rule:'● ● ▲'},
 {id:'doubling',tiles:['3','6','12','24','?'],options:['36','48','42'],correct:'48',rule:'×2'},
 {id:'stairs',tiles:['1','3','6','10','?'],options:['14','16','15'],correct:'15',rule:'+2 +3 +4 +5'},
 {id:'reverse',tiles:['8','7','5','2','?'],options:['−2','0','−1'],correct:'−2',rule:'−1 −2 −3 −4'},
 {id:'fourth-shape',tiles:['★','◆','▲','★','◆','?'],options:['◆','▲','★'],correct:'▲',rule:'★ ◆ ▲'},
 {id:'steps-2',tiles:['5','10','15','20','?'],options:['24','25','30'],correct:'25',rule:'+5'}
]);
export function dailyPuzzle(date=new Date()){
 const d=date instanceof Date?date:new Date(date);const day=Math.floor(d.getTime()/86400000);if(!Number.isFinite(day))return patterns[0];return patterns[((day%patterns.length)+patterns.length)%patterns.length];
}
const i18n={
 ko:['다음에 올 모양 또는 숫자는?','정답! 규칙:','다시 생각해 봐요. 정답:','선택'],en:['Which shape or number comes next?','Correct! Pattern:','Try another tomorrow. Answer:','Choice'],ja:['次に来る形や数字は？','正解！規則：','答え：','選択'],'zh-CN':['下一个图形或数字是什么？','正确！规律：','答案：','选择'],'zh-TW':['下一個圖形或數字是？','答對了！規律：','答案：','選擇'],es:['¿Qué forma o número sigue?','¡Correcto! Patrón:','Respuesta:','Opción'],fr:['Quelle forme ou quel nombre suit ?','Correct ! Motif :','Réponse :','Choix'],de:['Welche Form oder Zahl folgt?','Richtig! Regel:','Antwort:','Auswahl'],pt:['Qual forma ou número vem a seguir?','Correto! Padrão:','Resposta:','Escolha'],id:['Bentuk atau angka berikutnya?','Benar! Pola:','Jawaban:','Pilihan'],th:['รูปหรือเลขใดต่อไป?','ถูกต้อง! รูปแบบ:','คำตอบ:','ตัวเลือก'],vi:['Hình hoặc số nào tiếp theo?','Đúng! Quy luật:','Đáp án:','Lựa chọn'],hi:['अगली आकृति या संख्या कौन-सी है?','सही! पैटर्न:','उत्तर:','विकल्प'],ar:['ما الشكل أو الرقم التالي؟','صحيح! النمط:','الإجابة:','اختيار'],ru:['Какая фигура или число дальше?','Верно! Правило:','Ответ:','Выбор']
};
export function puzzleLabels(locale){return i18n[locale]||i18n.en;}
