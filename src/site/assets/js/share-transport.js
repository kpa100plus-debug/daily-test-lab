export function canUseNativeShare(shareData) {
  if (typeof navigator.share !== 'function') return false;
  try {return typeof navigator.canShare !== 'function' || navigator.canShare(shareData);} catch {return false;}
}
async function copyWithClipboard(text) {
  if (!window.isSecureContext || !navigator.clipboard?.writeText) return false;
  // Some embedded/in-app browsers expose the API but never settle its promise.
  // Bound that attempt so the visible selectable fallback can always appear.
  let timer;
  try {
    return await Promise.race([
      Promise.resolve(navigator.clipboard.writeText(text)).then(()=>true,()=>false),
      new Promise(resolve=>{timer=setTimeout(()=>resolve(false),1200);})
    ]);
  } catch {return false;} finally {clearTimeout(timer);}
}
function copyWithSelection(text,selectionField) {
  let field,active;
  try {
    active=document.activeElement;
    if(selectionField){selectionField.focus();selectionField.select();selectionField.setSelectionRange(0,selectionField.value.length);return document.execCommand('copy')===true;}
    field=document.createElement('textarea');
    field.value=text;field.setAttribute('readonly','');field.setAttribute('aria-hidden','true');
    field.style.position='fixed';field.style.inset='-9999px auto auto -9999px';
    document.body.append(field);field.focus();field.select();field.setSelectionRange(0,field.value.length);
    return document.execCommand('copy') === true;
  } catch {return false;} finally {field?.remove();try{active?.focus({preventScroll:true});}catch{}}
}
const manualLabels={
 ko:['자동 복사가 안 됐어요. 아래 주소와 내용을 직접 복사해 주세요.','내용과 주소','닫기'],
 en:['Automatic copy did not work. Select and copy the text and link below.','Text and link','Close'],
 ja:['自動コピーできませんでした。下の内容とリンクを選択してコピーしてください。','内容とリンク','閉じる'],
 'zh-CN':['无法自动复制。请选中并复制下方内容和链接。','内容和链接','关闭'],
 'zh-TW':['無法自動複製。請選取並複製下方內容及連結。','內容與連結','關閉'],
 es:['No se pudo copiar automáticamente. Selecciona y copia el texto y enlace de abajo.','Texto y enlace','Cerrar'],
 fr:['La copie automatique a échoué. Sélectionnez et copiez le texte et le lien ci-dessous.','Texte et lien','Fermer'],
 de:['Automatisches Kopieren fehlgeschlagen. Wähle Text und Link unten aus und kopiere sie.','Text und Link','Schließen'],
 pt:['A cópia automática falhou. Selecione e copie o texto e o link abaixo.','Texto e link','Fechar'],
 id:['Salin otomatis gagal. Pilih dan salin teks dan tautan di bawah.','Teks dan tautan','Tutup'],
 th:['คัดลอกอัตโนมัติไม่สำเร็จ โปรดเลือกและคัดลอกข้อความและลิงก์ด้านล่าง','ข้อความและลิงก์','ปิด'],
 vi:['Không thể sao chép tự động. Hãy chọn và sao chép nội dung và liên kết bên dưới.','Nội dung và liên kết','Đóng'],
 hi:['अपने आप कॉपी नहीं हुआ। नीचे का टेक्स्ट और लिंक चुनकर कॉपी करें।','टेक्स्ट और लिंक','बंद करें'],
 ar:['تعذر النسخ التلقائي. حدد النص والرابط أدناه وانسخهما.','النص والرابط','إغلاق'],
 ru:['Автоматическое копирование не удалось. Выделите и скопируйте текст и ссылку ниже.','Текст и ссылка','Закрыть']
};
export const manualShareLabels=locale=>manualLabels[locale]||manualLabels.en;
export function showManualShare(text,locale="en"){
  const [instruction,fieldLabel,closeLabel]=manualShareLabels(locale);
  let dialog;const focusTarget=document.activeElement;
  try{
    const previous=document.querySelector('[data-dtl-manual-share]');previous?.remove();
    dialog=document.createElement('dialog');dialog.dataset.dtlManualShare='true';dialog.lang=locale;
    dialog.setAttribute('aria-label',fieldLabel);
    dialog.style.cssText='box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(92vw,420px);max-height:85vh;overflow:auto;padding:18px;border:1px solid #afa0d0;border-radius:16px;background:#fff;color:#241b37;font:15px/1.5 system-ui,sans-serif;z-index:2147483647;text-align:start;box-shadow:0 12px 50px #100b28aa;';
    const message=document.createElement('p');message.textContent=instruction;message.style.cssText='margin:0 0 12px;color:#241b37;';
    const field=document.createElement('textarea');field.value=text;field.readOnly=true;field.rows=4;field.setAttribute('aria-label',fieldLabel);
    field.style.cssText='box-sizing:border-box;display:block;width:100%;max-width:100%;resize:vertical;padding:10px;border:1px solid #7d689c;border-radius:8px;color:#241b37;background:#f7f4fc;font:inherit;user-select:text;-webkit-user-select:text;overflow-wrap:anywhere;';
    const button=document.createElement('button');button.type='button';button.textContent=closeLabel;button.style.cssText='display:block;margin:12px 0 0 auto;padding:10px 16px;min-height:44px;border:0;border-radius:8px;background:#563b9d;color:white;font:700 15px system-ui,sans-serif;cursor:pointer;';
    button.onclick=()=>{if(typeof dialog.close==='function'&&dialog.open)dialog.close();else{dialog.remove();focusTarget?.focus?.({preventScroll:true});}};
    dialog.addEventListener('close',()=>{dialog.remove();focusTarget?.focus?.({preventScroll:true});},{once:true});
    dialog.append(message,field,button);document.body.append(dialog);
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    field.focus();field.select();field.setSelectionRange(0,field.value.length);
    return true;
  }catch{dialog?.remove();return false;}
}
export async function shareTransport(normalizedData,{forceCopy=false,promptFallback=true,locale="en",selectionField}={}) {
  if (!forceCopy && canUseNativeShare(normalizedData)) {
    try {await navigator.share(normalizedData);return {ok:true,method:'shared'};}
    catch(error){if(error?.name==='AbortError')return {ok:false,method:'cancelled'};}
  }
  const copyText=[String(normalizedData.text||'').trim(),String(normalizedData.url||'').trim()].filter(Boolean).join('\n\n');
  if(await copyWithClipboard(copyText)||copyWithSelection(copyText,selectionField))return {ok:true,method:'copied'};
  // An explicit, selectable manual field stays available even in in-app browsers
  // that suppress blocking prompts. Manual display never confirms a copy.
  if(promptFallback){
    if(showManualShare(copyText,locale))return {ok:false,method:'manual'};
    if(typeof window.prompt==='function'){try{window.prompt(manualShareLabels(locale)[0],copyText);return {ok:false,method:'manual'};}catch{}}
  }
  return {ok:false,method:'failed'};
}
