import {getCurrentLocale, getMessage} from './locale.js?v=i18n-20261226-7';
const cacheKey = 'daily-test-lab.member.v1';
function updateMemberChip() {
  try {
    const member = JSON.parse(localStorage.getItem(cacheKey) || '{}');
    if (member.type === 'member') {
      const label = getMessage(getCurrentLocale(),'records');
      document.querySelectorAll('[data-member-link]').forEach((link) => {
        link.textContent = label;
        link.dataset.i18n = 'records';
        link.dataset.localizedAria = 'true';
        link.setAttribute('aria-label', [member.displayName,label].filter(Boolean).join(' · '));
      });
    }
  } catch {
    // Keep guest navigation usable when storage is unavailable.
  }
}
updateMemberChip();
document.addEventListener('daily-test-lab:locale-ready', updateMemberChip);
