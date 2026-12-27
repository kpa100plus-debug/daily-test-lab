import { getCurrentLocale, getMessage, translatePhraseWithDictionary, withLocaleUrl } from './locale.js?v=i18n-20261226-8';

// The content text is already localized by the content repository. Use the
// same existing locale phrase and score-unit translations for the dynamic portion.
export function buildChoiceShareText(text, choice, locale) {
  if (!choice) return text;
  if (locale === 'ko') return `${text} 나는 “${choice}” 선택!`;
  return `${text} · ${translatePhraseWithDictionary('나의 선택', locale)}: ${choice}`;
}

export function buildScoreShareText({shareText, title, mode, modeLabel, date, score}, locale) {
  const localizedScore = translatePhraseWithDictionary(score, locale);
  if (mode !== 'classic') return `${title} · ${modeLabel}${mode === 'daily' ? ' · ' + date : ''} · ${localizedScore}`;
  if (locale === 'ko') return `${shareText} 내 기록은 ${localizedScore}!`;
  return `${shareText} · ${translatePhraseWithDictionary('내 결과', locale)}: ${localizedScore}`;
}

// A resolved Web Share API call indicates that the operating system accepted the
// share payload, not that a recipient received it or a post was published.
const labels = {
  ko:['공유 화면으로 전달했어요. 실제 발송 여부는 해당 앱에서 확인해 주세요.','링크·내용 복사','이미지 저장','이미지 저장 요청을 보냈어요. 다운로드 폴더를 확인해 주세요.','복사 또는 저장을 완료하지 못했어요.','친구에게 보낼 결과 카드'],
  en:['Handed to your share app. Check there to confirm delivery.','Copy text & link','Save image','Image download requested. Check your downloads.','Copy or save could not be completed.','Result card for friends'],
  ja:['共有アプリに渡しました。送信結果はアプリで確認してください。','内容とリンクをコピー','画像を保存','画像のダウンロードを開始しました。保存先を確認してください。','コピーまたは保存ができませんでした。','友達に送る結果カード'],
  'zh-CN':['已交给分享应用，请在应用中确认是否发送。','复制内容和链接','保存图片','已请求下载图片，请查看下载目录。','无法完成复制或保存。','分享给好友的结果卡'],
  'zh-TW':['已交給分享應用程式，請在程式中確認是否送出。','複製內容與連結','儲存圖片','已請求下載圖片，請查看下載目錄。','無法完成複製或儲存。','傳給好友的結果卡'],
  es:['Se entregó a la aplicación de compartir. Comprueba allí el envío.','Copiar texto y enlace','Guardar imagen','Se solicitó la descarga. Revisa tus descargas.','No se pudo copiar o guardar.','Tarjeta de resultado para amigos'],
  fr:['Transmis à votre application de partage. Vérifiez-y l’envoi.','Copier texte et lien','Enregistrer l’image','Téléchargement demandé. Vérifiez vos téléchargements.','Impossible de copier ou d’enregistrer.','Carte de résultat pour vos amis'],
  de:['An die Teilen-App übergeben. Prüfe dort den Versand.','Text & Link kopieren','Bild speichern','Bild-Download angefordert. Prüfe deine Downloads.','Kopieren oder Speichern nicht möglich.','Ergebniskarte für Freunde'],
  pt:['Enviado ao aplicativo de compartilhamento. Confirme o envio nele.','Copiar texto e link','Salvar imagem','Download solicitado. Confira seus downloads.','Não foi possível copiar ou salvar.','Cartão de resultado para amigos'],
  id:['Diserahkan ke aplikasi berbagi. Konfirmasi pengirimannya di sana.','Salin teks dan tautan','Simpan gambar','Unduhan diminta. Periksa folder unduhan.','Tidak dapat menyalin atau menyimpan.','Kartu hasil untuk teman'],
  th:['ส่งไปยังแอปสำหรับแชร์แล้ว โปรดตรวจสอบการส่งในแอป','คัดลอกข้อความและลิงก์','บันทึกรูปภาพ','ขอให้ดาวน์โหลดรูปภาพแล้ว โปรดตรวจสอบโฟลเดอร์ดาวน์โหลด','ไม่สามารถคัดลอกหรือบันทึกได้','การ์ดผลลัพธ์สำหรับเพื่อน'],
  vi:['Đã chuyển sang ứng dụng chia sẻ. Hãy kiểm tra việc gửi trong ứng dụng.','Sao chép nội dung và liên kết','Lưu ảnh','Đã yêu cầu tải ảnh xuống. Hãy kiểm tra thư mục tải xuống.','Không thể sao chép hoặc lưu.','Thẻ kết quả gửi bạn bè'],
  hi:['शेयर ऐप को सौंप दिया। भेजे जाने की पुष्टि वहीं करें।','टेक्स्ट और लिंक कॉपी करें','चित्र सहेजें','चित्र डाउनलोड का अनुरोध किया। अपने डाउनलोड देखें।','कॉपी या सेव नहीं हो सका।','दोस्तों के लिए परिणाम कार्ड'],
  ar:['تم التسليم إلى تطبيق المشاركة. تحقق من الإرسال هناك.','نسخ النص والرابط','حفظ الصورة','تم طلب تنزيل الصورة. تحقق من التنزيلات.','تعذر النسخ أو الحفظ.','بطاقة النتيجة للأصدقاء'],
  ru:['Передано приложению для отправки. Проверьте доставку там.','Копировать текст и ссылку','Сохранить изображение','Запрошена загрузка изображения. Проверьте загрузки.','Не удалось скопировать или сохранить.','Карточка результата для друзей']
};
export const resultShareLabels = (locale=getCurrentLocale()) => {
  const [handoff,copy,save,downloaded,failed,heading] = labels[locale] || labels.en;
  const imageActions={ko:'이미지 공유',en:'Share image',ja:'画像を共有','zh-CN':'分享图片','zh-TW':'分享圖片',es:'Compartir imagen',fr:'Partager l’image',de:'Bild teilen',pt:'Compartilhar imagem',id:'Bagikan gambar',th:'แชร์รูปภาพ',vi:'Chia sẻ ảnh',hi:'चित्र शेयर करें',ar:'مشاركة الصورة',ru:'Поделиться изображением'};
  return {handoff,copy,save,downloaded,failed,heading,imageShare:imageActions[locale]||imageActions.en};
};
export function shareStatusMessage(method, locale = getCurrentLocale()) {
  if (method === 'shared') return resultShareLabels(locale).handoff;
  if (method === 'download-requested') return resultShareLabels(locale).downloaded;
  if (method === 'failed') return resultShareLabels(locale).failed;
  const key = {copied:'shareCopied',cancelled:'shareCancelled',manual:'shareManual'}[method];
  return key ? getMessage(locale,key) : '';
}
export function buildShareText({ text = '', url = '' } = {}) {
  return [String(text).trim(), String(url).trim()].filter(Boolean).join('\n\n');
}
export function normalizeShareData(shareData,locale=getCurrentLocale(),base=location.href) {
  const resolved=new URL(String(shareData?.url || base).trim(),base);
  if (!['http:','https:'].includes(resolved.protocol) || resolved.origin!==new URL(base).origin) throw new Error('Invalid share URL');
  return { title:String(shareData?.title || '').trim(),text:String(shareData?.text || '').trim(), url:withLocaleUrl(resolved.href,locale,base) };
}
export function buildSocialShareLinks(shareData) {
  const {url,text}=shareData;
  const encodedUrl=encodeURIComponent(url), encodedText=encodeURIComponent(text);
  return [
    {name:'X',url:`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`},
    {name:'Facebook',url:`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`},
    {name:'WhatsApp',url:`https://wa.me/?text=${encodeURIComponent(buildShareText(shareData))}`},
    {name:'Telegram',url:`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
  ];
}
function canUseNativeShare(shareData) {
  if (typeof navigator.share !== 'function') return false;
  try {return typeof navigator.canShare !== 'function' || navigator.canShare(shareData);} catch {return false;}
}
async function copyWithClipboard(text) {
  if (!window.isSecureContext || !navigator.clipboard?.writeText) return false;
  try {await navigator.clipboard.writeText(text);return true;} catch {return false;}
}
function copyWithSelection(text) {
  let field,active;
  try {
    active=document.activeElement;
    field=document.createElement('textarea');
    field.value=text;field.setAttribute('readonly','');field.setAttribute('aria-hidden','true');
    field.style.position='fixed';field.style.inset='-9999px auto auto -9999px';
    document.body.append(field);field.focus();field.select();field.setSelectionRange(0,field.value.length);
    return document.execCommand('copy') === true;
  } catch {return false;} finally {field?.remove();try{active?.focus({preventScroll:true});}catch{}}
}
export async function shareOrCopy(shareData,{forceCopy=false,promptFallback=true}={}) {
  let normalizedData;
  try {normalizedData=normalizeShareData(shareData);} catch {return {ok:false,method:'failed'};}
  if (!forceCopy && canUseNativeShare(normalizedData)) {
    try {await navigator.share(normalizedData);return {ok:true,method:'shared'};}
    catch(error){if(error?.name==='AbortError')return {ok:false,method:'cancelled'};}
  }
  const copyText=buildShareText(normalizedData);
  if(await copyWithClipboard(copyText)||copyWithSelection(copyText))return {ok:true,method:'copied'};
  // A prompt is only a manual fallback. It can never confirm the user's copy.
  if(promptFallback && typeof window.prompt==='function'){
    try{window.prompt(getMessage(getCurrentLocale(),'shareManual'),copyText);return {ok:false,method:'manual'};}catch{}
  }
  return {ok:false,method:'failed'};
}
// Pure local PNG generation. Only user-visible titles, result text and the public
// URL are included: raw answers, IDs, sign-in state and analytics never enter it.
function wrapCanvasText(ctx,text,maxWidth,maxLines){
  const source=String(text||'');const lines=[];let line='';
  const push=()=>{if(line.trim())lines.push(line.trim());line='';};
  for(const token of source.split(/(\n|[^\S\n]+)/).filter(Boolean)){
    if(token==='\n'){push();continue;}
    if(/^\s+$/.test(token)){if(line)line+=' ';continue;}
    if(line&&ctx.measureText(line+token).width>maxWidth)push();
    if(ctx.measureText(token).width<=maxWidth){line+=token;continue;}
    for(const character of Array.from(token)){
      if(line&&ctx.measureText(line+character).width>maxWidth)push();
      line+=character;
    }
  }
  push();
  if(lines.length>maxLines){lines.length=maxLines;let tail=lines.at(-1);while(tail&&ctx.measureText(tail+'…').width>maxWidth)tail=Array.from(tail).slice(0,-1).join('');lines[lines.length-1]=tail+'…';}
  return lines;
}
export async function createResultCardImage({title='',result='',summary='',emoji='✨',artMarkup='',url='',locale=getCurrentLocale()}={}){
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');
  const bg=ctx.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#f5edff');bg.addColorStop(1,'#e5f5ff');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
  ctx.fillStyle='#fff';ctx.fillRect(64,64,952,1222);ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=locale==='ar'?'rtl':'ltr';
  ctx.fillStyle='#563b9d';ctx.font='700 36px Arial, sans-serif';ctx.fillText('DAILY TEST LAB',540,142);
  let artDrawn=false;
  if(artMarkup.trimStart().startsWith('<svg')&&typeof Image==='function'&&typeof URL.createObjectURL==='function'){
    let objectUrl;
    try{objectUrl=URL.createObjectURL(new Blob([artMarkup],{type:'image/svg+xml;charset=utf-8'}));const image=new Image();await new Promise((done,fail)=>{image.onload=done;image.onerror=fail;image.src=objectUrl;});const scale=Math.min(470/image.naturalWidth,350/image.naturalHeight);ctx.drawImage(image,540-image.naturalWidth*scale/2,365-image.naturalHeight*scale/2,image.naturalWidth*scale,image.naturalHeight*scale);artDrawn=true;}catch{}finally{if(objectUrl)URL.revokeObjectURL(objectUrl);}
  }
  if(!artDrawn){ctx.font='148px Arial, sans-serif';ctx.fillText(emoji,540,365);}
  ctx.fillStyle='#362752';ctx.font='500 36px Arial, sans-serif';wrapCanvasText(ctx,title,840,2).forEach((line,i)=>ctx.fillText(line,540,575+i*47));
  ctx.fillStyle='#201736';ctx.font='800 62px Arial, sans-serif';wrapCanvasText(ctx,result,840,3).forEach((line,i)=>ctx.fillText(line,540,708+i*75));
  ctx.fillStyle='#4d4166';ctx.font='400 35px Arial, sans-serif';wrapCanvasText(ctx,summary,820,4).forEach((line,i)=>ctx.fillText(line,540,974+i*49));
  ctx.fillStyle='#563b9d';ctx.font='500 27px Arial, sans-serif';const link=normalizeShareData({url},locale).url;ctx.direction='ltr';wrapCanvasText(ctx,link,850,2).forEach((line,i)=>ctx.fillText(line,540,1192+i*33));
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image encoding failed')),'image/png'));
}
export async function downloadResultCard(data,preparedBlob){
  let objectUrl;
  try{const blob=preparedBlob||await createResultCardImage(data);objectUrl=URL.createObjectURL(blob);const link=document.createElement('a');link.href=objectUrl;link.download='daily-test-lab-result.png';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),15000);return {ok:true,method:'download-requested'};}catch{if(objectUrl)URL.revokeObjectURL(objectUrl);return {ok:false,method:'failed'};}
}
export async function shareResultCardImage(shareData,blob){
  if(!blob||typeof File!=='function')return {ok:false,method:'failed'};
  try{
    const normalized=normalizeShareData(shareData);
    const data={...normalized,files:[new File([blob],'daily-test-lab-result.png',{type:'image/png'})]};
    if(!canUseNativeShare(data))return {ok:false,method:'failed'};
    await navigator.share(data);return {ok:true,method:'shared'};
  }catch(error){return {ok:false,method:error?.name==='AbortError'?'cancelled':'failed'};}
}
// All SNS actions are user-initiated links to official compose pages. We never
// count a click as a post or automatically open a social site.
export function createResultShareTools({data,image,status,onAction}={}){
  const locale=getCurrentLocale(),ui=resultShareLabels(locale);
  const section=document.createElement('section');section.className='dtl-result-share-tools';section.setAttribute('aria-label',ui.heading);
  const row=document.createElement('div');row.className='dtl-result-share-actions';
  const makeButton=(text,action)=>{const b=document.createElement('button');b.type='button';b.className='result-retry-button';b.textContent=text;b.addEventListener('click',async()=>{b.disabled=true;try{const outcome=await action();if(status)status.textContent=shareStatusMessage(outcome.method,locale);onAction?.(outcome);}finally{b.disabled=false;}});return b;};
  let preparedBlob=null;
  const imageButton=makeButton(ui.imageShare,()=>shareResultCardImage(data,preparedBlob));
  imageButton.hidden=true;imageButton.style.display='none';
  row.append(makeButton(ui.copy,()=>shareOrCopy(data,{forceCopy:true})),makeButton(ui.save,()=>downloadResultCard(image,preparedBlob)),imageButton);
  // Prepare the card before a click so supported browsers retain user activation.
  if(typeof navigator?.share==='function'&&typeof navigator.canShare==='function'&&typeof File==='function'){
    createResultCardImage(image).then(blob=>{preparedBlob=blob;try{imageButton.hidden=!navigator.canShare({...normalizeShareData(data,locale),files:[new File([blob],'daily-test-lab-result.png',{type:'image/png'})]});if(!imageButton.hidden)imageButton.style.removeProperty('display');}catch{}}).catch(()=>{});
  }
  const socials=document.createElement('div');socials.className='dtl-result-social-links';
  try{for(const item of buildSocialShareLinks(normalizeShareData(data,locale))){const a=document.createElement('a');a.textContent=item.name;a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.className='result-retry-button';socials.append(a);}}catch{}
  section.append(row,socials);return section;
}
