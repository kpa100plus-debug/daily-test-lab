import {canUseNativeShare,manualShareLabels,shareTransport} from './share-transport.js?v=share-menu-20261228-2';
const words={
 ko:['공유하기','내용·링크 복사','다른 앱으로 공유','복사할 내용과 주소','내용·주소 복사됨','공유를 취소했어요.','공유 앱으로 전달했어요. 발송 여부는 해당 앱에서 확인하세요.','새 탭이 열리지 않으면 내용을 복사해 해당 앱에 붙여넣으세요.','카카오톡·인스타그램 등은 다른 앱으로 공유하거나 링크를 복사해 붙여넣으세요.','공유 방법을 선택하세요.'],
 en:['Share','Copy text & link','Share to another app','Text and link','Text and link copied','Sharing cancelled.','Handed to the share app. Confirm delivery there.','If a new tab does not open, copy the text and paste it into the app.','For KakaoTalk, Instagram or other apps, use device sharing or copy and paste.','Choose a sharing method.'],
 ja:['共有する','内容とリンクをコピー','別のアプリで共有','内容とリンク','内容とリンクをコピーしました','共有をキャンセルしました。','共有アプリに渡しました。送信結果はアプリで確認してください。','新しいタブが開かない場合、コピーしてアプリに貼り付けてください。','KakaoTalk や Instagram はアプリ共有またはコピーして貼り付けてください。','共有方法を選択してください。'],
 'zh-CN':['分享','复制内容和链接','分享到其他应用','内容和链接','内容和链接已复制','分享已取消。','已交给分享应用，请在应用中确认发送。','如果新标签页未打开，请复制内容并粘贴到应用中。','KakaoTalk、Instagram 等可使用设备分享或复制粘贴。','请选择分享方式。'],
 'zh-TW':['分享','複製內容與連結','分享到其他程式','內容與連結','內容與連結已複製','分享已取消。','已交給分享程式，請在程式中確認送出。','如果新分頁未開啟，請複製內容並貼到程式中。','KakaoTalk、Instagram 等可使用裝置分享或複製貼上。','請選擇分享方式。'],
 es:['Compartir','Copiar texto y enlace','Compartir en otra app','Texto y enlace','Texto y enlace copiados','Envío cancelado.','Entregado a la app. Confirma allí el envío.','Si no se abre una pestaña, copia el texto y pégalo en la app.','Para KakaoTalk o Instagram, comparte desde el dispositivo o copia y pega.','Elige cómo compartir.'],
 fr:['Partager','Copier texte et lien','Partager avec une autre app','Texte et lien','Texte et lien copiés','Partage annulé.','Transmis à l’application. Confirmez-y l’envoi.','Si aucun onglet ne s’ouvre, copiez le texte et collez-le dans l’app.','Pour KakaoTalk ou Instagram, utilisez le partage de l’appareil ou copiez-collez.','Choisissez un mode de partage.'],
 de:['Teilen','Text & Link kopieren','In anderer App teilen','Text und Link','Text und Link kopiert','Teilen abgebrochen.','An die App übergeben. Bestätige dort den Versand.','Wenn kein Tab geöffnet wird, kopiere den Text und füge ihn in der App ein.','Für KakaoTalk oder Instagram nutze die Gerätefreigabe oder kopiere den Link.','Wähle eine Freigabemethode.'],
 pt:['Compartilhar','Copiar texto e link','Compartilhar em outro app','Texto e link','Texto e link copiados','Compartilhamento cancelado.','Entregue ao app. Confirme o envio nele.','Se uma nova aba não abrir, copie o texto e cole no app.','Para KakaoTalk ou Instagram, use o compartilhamento do dispositivo ou copie e cole.','Escolha como compartilhar.'],
 id:['Bagikan','Salin teks dan tautan','Bagikan ke aplikasi lain','Teks dan tautan','Teks dan tautan disalin','Berbagi dibatalkan.','Diserahkan ke aplikasi. Konfirmasi pengiriman di sana.','Jika tab baru tidak terbuka, salin teks dan tempelkan di aplikasi.','Untuk KakaoTalk atau Instagram, gunakan berbagi perangkat atau salin dan tempel.','Pilih cara berbagi.'],
 th:['แชร์','คัดลอกข้อความและลิงก์','แชร์ไปยังแอปอื่น','ข้อความและลิงก์','คัดลอกข้อความและลิงก์แล้ว','ยกเลิกการแชร์แล้ว','ส่งให้แอปแล้ว โปรดตรวจสอบการส่งในแอป','หากแท็บใหม่ไม่เปิด ให้คัดลอกข้อความไปวางในแอป','สำหรับ KakaoTalk หรือ Instagram ให้แชร์ผ่านอุปกรณ์หรือคัดลอกและวาง','เลือกวิธีแชร์'],
 vi:['Chia sẻ','Sao chép nội dung và liên kết','Chia sẻ sang ứng dụng khác','Nội dung và liên kết','Đã sao chép nội dung và liên kết','Đã hủy chia sẻ.','Đã chuyển sang ứng dụng. Hãy kiểm tra việc gửi ở đó.','Nếu tab mới không mở, hãy sao chép và dán vào ứng dụng.','Với KakaoTalk hoặc Instagram, dùng chia sẻ thiết bị hoặc sao chép và dán.','Chọn cách chia sẻ.'],
 hi:['शेयर करें','टेक्स्ट और लिंक कॉपी करें','दूसरे ऐप में शेयर करें','टेक्स्ट और लिंक','टेक्स्ट और लिंक कॉपी हो गए','शेयर रद्द हुआ।','ऐप को सौंप दिया। भेजे जाने की पुष्टि वहीं करें।','नया टैब न खुले तो टेक्स्ट कॉपी कर ऐप में पेस्ट करें।','KakaoTalk या Instagram के लिए डिवाइस शेयरिंग या कॉपी-पेस्ट करें।','शेयर करने का तरीका चुनें।'],
 ar:['مشاركة','نسخ النص والرابط','المشاركة في تطبيق آخر','النص والرابط','تم نسخ النص والرابط','أُلغيت المشاركة.','تم التسليم إلى التطبيق. تحقق من الإرسال هناك.','إذا لم تفتح علامة تبويب جديدة، انسخ النص والصقه في التطبيق.','لـ KakaoTalk أو Instagram استخدم مشاركة الجهاز أو النسخ واللصق.','اختر طريقة المشاركة.'],
 ru:['Поделиться','Копировать текст и ссылку','Поделиться в другом приложении','Текст и ссылка','Текст и ссылка скопированы','Отправка отменена.','Передано приложению. Подтвердите отправку там.','Если вкладка не открылась, скопируйте текст и вставьте его в приложение.','Для KakaoTalk или Instagram используйте отправку с устройства или копирование.','Выберите способ отправки.']
};
export const shareMenuLabels=locale=>words[locale]||words.en;
export function socialShareLinks({url,text=''}){
 const u=encodeURIComponent(url),t=encodeURIComponent(text),combined=encodeURIComponent([text,url].filter(Boolean).join('\n\n'));
 return [
  {name:'X',icon:'𝕏',url:'https://twitter.com/intent/tweet?text='+t+'&url='+u},
  {name:'Facebook',icon:'f',url:'https://www.facebook.com/sharer/sharer.php?u='+u},
  {name:'WhatsApp',icon:'◉',url:'https://wa.me/?text='+combined},
  {name:'Telegram',icon:'➤',url:'https://t.me/share/url?url='+u+'&text='+t}
 ];
}
export function showShareMenu(data,{locale='en'}={}){
 const [heading,copy,native,fieldLabel,copied,cancelled,handoff,socialHint,appHint,choose]=shareMenuLabels(locale);
 const [, , closeLabel]=manualShareLabels(locale);
 const payload=[String(data.text||'').trim(),String(data.url||'').trim()].filter(Boolean).join('\n\n');
 return new Promise(resolve=>{
  let dialog,settled=false,final={ok:false,method:'cancelled'};
  const finish=()=>{if(settled)return;settled=true;dialog?.remove();try{focusTarget?.focus({preventScroll:true})}catch{}resolve(final)};
  const focusTarget=document.activeElement;
  try{
   const existing=document.querySelector('dialog[data-dtl-share-menu]');if(existing?.open)existing.close();else existing?.remove();
   dialog=document.createElement('dialog');dialog.dataset.dtlShareMenu='true';dialog.lang=locale;dialog.dir=locale==='ar'?'rtl':'ltr';dialog.setAttribute('aria-label',heading);
   dialog.style.cssText='box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(94vw,480px);max-height:88vh;overflow:auto;padding:18px;border:1px solid #4a6378;border-radius:18px;background:#152436;color:#edf5fa;font:15px/1.45 system-ui,sans-serif;z-index:2147483647;text-align:start;box-shadow:0 16px 52px #020811bb;';
   const btnStyle='display:flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;border:1px solid #476176;border-radius:10px;background:#203347;color:#edf5fa;font:700 14px/1.25 system-ui,sans-serif;text-decoration:none;text-align:center;cursor:pointer;padding:9px;overflow-wrap:anywhere;';
   const make=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el};
   const head=make('header','');head.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;';
   const h=make('h2',heading);h.style.cssText='font:800 21px/1.2 system-ui,sans-serif;margin:0;color:#f2f7fa;';
   const close=make('button','×');close.type='button';close.setAttribute('aria-label',closeLabel);close.style.cssText=btnStyle+'width:44px;min-width:44px;font-size:25px;';
   const brand=make('span','D');brand.setAttribute('aria-hidden','true');brand.style.cssText='display:grid;place-items:center;background:#c1ff65;color:#162620;border-radius:9px;font-weight:950;font-size:23px;width:35px;height:35px;flex:none;';const titleWrap=make('div','');titleWrap.style.cssText='display:flex;gap:10px;align-items:center;min-width:0;';titleWrap.append(brand,h);
   close.onclick=()=>{if(typeof dialog.close==='function'&&dialog.open)dialog.close();else finish()};head.append(titleWrap,close);
   const intro=make('p',choose);intro.style.cssText='margin:0 0 12px;color:#bed0dd;font-size:14px;';
   const preview=make('section','');preview.style.cssText='border:1px solid #456177;background:#1b2e40;border-radius:12px;padding:12px;margin-bottom:10px;';const previewTitle=make('strong',String(data.title||'DAILY TEST LAB'));previewTitle.style.cssText='display:block;font-size:15px;color:#eff7fb;overflow-wrap:anywhere;margin-bottom:5px;';let address='';try{const parsed=new URL(data.url);address=parsed.hostname+parsed.pathname}catch{}const previewUrl=make('span',address);previewUrl.style.cssText='font-size:12px;color:#a8d2e0;overflow-wrap:anywhere;';preview.append(previewTitle,previewUrl);
   const brandIcon=(name,bg)=>{const chip=make('span','');chip.style.cssText='display:grid;place-items:center;flex:none;width:29px;height:29px;border-radius:8px;background:'+bg;const img=document.createElement('img');img.src='/assets/img/share-brands/'+name.toLowerCase()+'.svg';img.alt='';img.width=17;img.height=17;img.style.cssText='width:17px;height:17px;filter:'+(name==='KakaoTalk'?'none':'invert(1)');chip.append(img);return chip};
   const field=document.createElement('textarea');field.value=payload;field.readOnly=true;field.rows=4;field.setAttribute('aria-label',fieldLabel);field.style.cssText='box-sizing:border-box;display:block;width:100%;max-width:100%;padding:10px;border:1px solid #456177;border-radius:8px;background:#0b1421;color:#d8e7ef;font:13px/1.4 system-ui,sans-serif;user-select:text;-webkit-user-select:text;resize:vertical;overflow-wrap:anywhere;max-height:26vh;';
   const select=()=>{field.focus();field.select();field.setSelectionRange(0,field.value.length)};
   const status=make('p','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.style.cssText='font:14px/1.4 system-ui,sans-serif;color:#c1ff65;margin:10px 0 0;min-height:20px;overflow-wrap:anywhere;';
   const actions=make('div','');actions.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:8px;margin:12px 0;';
   const copyBtn=make('button',copy);copyBtn.type='button';copyBtn.dataset.dtlShareCopy='true';copyBtn.style.cssText=btnStyle+'background:#c1ff65;color:#172721;';
   copyBtn.onclick=async()=>{copyBtn.disabled=true;try{const outcome=await shareTransport(data,{forceCopy:true,promptFallback:false,locale,selectionField:field});if(outcome.ok){status.textContent=copied;final=outcome;}else{status.textContent=manualShareLabels(locale)[0];select();if(!final.ok)final={ok:false,method:'manual'};}}finally{copyBtn.disabled=false;}};
   actions.append(copyBtn);
   if(canUseNativeShare(data)){
    const nativeBtn=make('button',native);nativeBtn.type='button';nativeBtn.dataset.dtlShareNative='true';nativeBtn.style.cssText=btnStyle;
    nativeBtn.onclick=async()=>{nativeBtn.disabled=true;try{await navigator.share(data);status.textContent=handoff;final={ok:true,method:'shared'};}catch(e){if(e?.name==='AbortError'){status.textContent=cancelled;if(!final.ok)final={ok:false,method:'cancelled'};}else{status.textContent=appHint;select();if(!final.ok)final={ok:false,method:'native-unavailable'};}}finally{nativeBtn.disabled=false;}};actions.append(nativeBtn);
   }
   const socials=make('div','');socials.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 12px;';
   for(const item of socialShareLinks(data)){
    const a=make('a','');const bg={X:'#07090b',Facebook:'#0866ff',WhatsApp:'#168746',Telegram:'#168bbb'}[item.name];const chip=brandIcon(item.name,bg);const label=make('span',item.name);a.append(chip,label);a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.dataset.dtlShareSocial=item.name;a.style.cssText=btnStyle+'gap:9px;justify-content:flex-start;';
    // A click is not a delivered post. Keep the manual fallback visible for blocked tabs.
    a.addEventListener('click',()=>{status.textContent=socialHint;if(!final.ok)final={ok:false,method:'social-open-requested'};});
    socials.append(a);
   }
   const appRow=make('div','');appRow.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;';for(const [name,bg] of [['KakaoTalk','#fee500'],['Instagram','#bb3268']]){const item=make('span','');item.style.cssText='display:inline-flex;align-items:center;gap:5px;color:#cfdae3;font-size:12px;';item.append(brandIcon(name,bg),make('span',name));appRow.append(item)}const hint=make('p',appHint);hint.style.cssText='margin:12px 0 0;color:#bccdda;font:13px/1.45 system-ui,sans-serif;overflow-wrap:anywhere;';
   dialog.append(head,intro,preview,field,actions,socials,appRow,hint,status);document.body.append(dialog);
   dialog.addEventListener('close',finish,{once:true});
   if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');dialog.style.display='block';}
   close.focus();
  }catch{final={ok:false,method:'failed'};finish();}
 });
}
