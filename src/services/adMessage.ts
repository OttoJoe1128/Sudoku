import { t } from '../i18n/translations';

export function adMessage(reason?: string, revive = false) {
  switch (reason) {
    case 'web_unsupported': return t('crystal_vault_web_only');
    case 'offline': return t(revive ? 'sc_toast_ad_offline' : 'toast_reward_offline');
    case 'dismissed': return t('sc_toast_ad_dismissed');
    case 'busy': return t('toast_reward_busy');
    case 'privacy_or_init': return t('toast_reward_unavailable');
    case 'timeout': return t('toast_reward_timeout');
    default: return t(revive ? 'sc_toast_ad_failed' : 'toast_ad_failed');
  }
}
