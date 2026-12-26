import { describe, it, expect } from 'vitest';
import { THEMES } from '../../design/tokens';
import { clanModalTemplate } from '../../ui/templates/clanModal';
import { matchModalTemplate } from '../../ui/templates/matchModal';
import { streakModalTemplate } from '../../ui/templates/streakModal';
import { leagueModalTemplate } from '../../ui/templates/leagueModal';

describe('Arayüz Genelinde Tipografi, Kontrast ve Renk Uyumu Regresyon Testleri', () => {
  it('Tüm temaların metin ve arka plan tokenları tanımlı ve tutarlı olmalı', () => {
    const themeKeys = Object.keys(THEMES);
    expect(themeKeys.length).toBeGreaterThanOrEqual(5);

    themeKeys.forEach(key => {
      const theme = THEMES[key];
      expect(theme.bgApp).toBeTruthy();
      expect(theme.bgCard).toBeTruthy();
      expect(theme.textPrimary).toBeTruthy();
      expect(theme.textSecondary).toBeTruthy();
      expect(theme.accentGold).toBeTruthy();

      // textSecondary boş veya tanımsız olmamalı
      expect(theme.textSecondary.startsWith('#') || theme.textSecondary.startsWith('rgb')).toBe(true);
    });
  });

  it('Modallarda açık temayı bozan hardcoded text-slate-200 sızıntısı bulunmamalı', () => {
    expect(clanModalTemplate.includes('text-slate-200')).toBe(false);
    expect(matchModalTemplate.includes('text-slate-200')).toBe(false);
  });

  it('streakModal içinde hardcoded bg-slate-900 veya text-amber-200/90 sızıntısı bulunmamalı', () => {
    expect(streakModalTemplate.includes('bg-slate-900')).toBe(false);
    expect(streakModalTemplate.includes('text-amber-200/90')).toBe(false);
  });

  it('leagueModal içinde hardcoded text-slate-500 sızıntısı bulunmamalı', () => {
    expect(leagueModalTemplate.includes('text-slate-500')).toBe(false);
  });
});
