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

export function shareStatusMessage(method, locale = getCurrentLocale()) {
  const key = {shared:'shareShared', copied:'shareCopied', cancelled:'shareCancelled', manual:'shareManual'}[method];
  return key ? getMessage(locale,key) : '';
}

export function buildShareText({ text = '', url = '' } = {}) {
  return [String(text).trim(), String(url).trim()].filter(Boolean).join('\n\n');
}

function canUseNativeShare(shareData) {
  if (typeof navigator.share !== 'function') return false;
  try {
    return typeof navigator.canShare !== 'function' || navigator.canShare(shareData);
  } catch {
    return false;
  }
}

async function copyWithClipboard(text) {
  if (!window.isSecureContext || !navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function copyWithSelection(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.setAttribute('aria-hidden', 'true');
  field.style.position = 'fixed';
  field.style.inset = '-9999px auto auto -9999px';
  document.body.append(field);
  field.focus();
  field.select();
  field.setSelectionRange(0, field.value.length);
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  field.remove();
  return copied;
}

export async function shareOrCopy(shareData) {
  const normalizedData = {
    title: String(shareData?.title || '').trim(),
    text: String(shareData?.text || '').trim(),
    url: withLocaleUrl(String(shareData?.url || location.href).trim(), getCurrentLocale())
  };

  if (canUseNativeShare(normalizedData)) {
    try {
      await navigator.share(normalizedData);
      return { ok: true, method: 'shared' };
    } catch (error) {
      if (error?.name === 'AbortError') return { ok: false, method: 'cancelled' };
    }
  }

  const copyText = buildShareText(normalizedData);
  if (await copyWithClipboard(copyText) || copyWithSelection(copyText)) {
    return { ok: true, method: 'copied' };
  }

  window.prompt(getMessage(getCurrentLocale(),'shareManual'), copyText);
  return { ok: false, method: 'manual' };
}
