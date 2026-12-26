// @vitest-environment happy-dom
import {it,expect} from 'vitest';
import {UIManager} from '../ui';
import {applyStaticTranslations,setLang} from '../i18n/translations';
import {setupCustomTimeButtons,refreshTiers} from '../controllers/modalsController';
import {tiers} from '../engine/tiers';

it('shows the main mission before seasonal content and all rewards in both languages',()=>{
  document.body.innerHTML='<div id="app"></div>';
  UIManager.mountUI();
  const menu = document.getElementById('view-menu')!;
  expect(menu.innerHTML.indexOf('btn-quick-play')).toBeLessThan(menu.innerHTML.indexOf('btn-open-postcards'));
  setupCustomTimeButtons();
  for (const lang of ['tr','en'] as const) {
    setLang(lang);
    applyStaticTranslations();
    document.getElementById('btn-custom-time-no-limit')!.click();
    refreshTiers();
    for(const [i,tier] of tiers.entries()) {
      const button = document.getElementById('btn-custom-' + tier)!;
      expect(button.style.display).not.toBe('none');
      expect(button.textContent).toContain('+'+[10,20,35,50,65][i]);
    }
    document.getElementById('btn-custom-time-3m')!.click();
    expect(document.getElementById('btn-custom-usta')!.style.display).toBe('none');
    expect(document.getElementById('btn-custom-uzman')!.textContent).toContain('+75');
  }
});
