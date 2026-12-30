// @vitest-environment happy-dom
import {it,expect} from 'vitest';
import {setLang, t, applyStaticTranslations} from '../i18n/translations';
import {UIManager} from '../ui';
import {adMessage} from '../services/adMessage';

it('distinguishes rewarded ad errors from a 50 gold revive in both languages',()=>{
  for(const lang of ['tr','en'] as const) {
    setLang(lang);
    expect(adMessage('offline')).not.toContain('50');
    expect(adMessage('offline',true)).toContain('50');
    const messages = ['offline','timeout','dismissed','busy','privacy_or_init','sdk_3','web_unsupported'].map(r=>adMessage(r));
    expect(new Set(messages).size).toBe(messages.length);
    for(const msg of messages) expect(msg).not.toMatch(/^(toast_|sc_toast_|crystal_vault_)/);
    expect(t('duel_lives',{count:2})).toContain('2/3');
    for(const key of ['toast_invite_expired','toast_bot_match_started']) expect(t(key)).not.toBe(key);
  }
});

it('updates the welcome field and main actions in English',()=>{
  document.body.innerHTML='<div id="app"></div>';
  UIManager.mountUI();
  setLang('en');
  applyStaticTranslations();
  expect(document.querySelector<HTMLInputElement>('#username-input')?.placeholder).toBe('Enter username...');
  for(const [id,label] of [['btn-new-game','New Game'],['btn-open-map','Adventure Map'],['btn-open-multiplayer','Multiplayer']]) {
    expect(document.getElementById(id)?.textContent).toContain(label);
  }
});
