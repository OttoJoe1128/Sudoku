import { tr } from './locales/tr';
import { en } from './locales/en';

export type AppLang = 'tr' | 'en';

export const TRANSLATIONS: Record<AppLang, Record<string, string>> = {
  tr,
  en,
};

let currentAppLang: AppLang = 'tr';

export function initDefaultLang(): AppLang {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('sudoku_lang') : null;
    if (raw === 'en' || raw === 'tr') {
      currentAppLang = raw;
      return raw;
    }
    if (typeof navigator !== 'undefined' && navigator.language) {
      const devLang = navigator.language.toLowerCase();
      const detected: AppLang = devLang.startsWith('tr') ? 'tr' : 'en';
      setLang(detected);
      return detected;
    }
  } catch {
    // ignore
  }
  return currentAppLang;
}

export function getLang(): AppLang {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('sudoku_lang') : null;
    if (raw === 'en' || raw === 'tr') {
      currentAppLang = raw;
    }
  } catch {
    // ignore
  }
  return currentAppLang;
}

export function setLang(lang: AppLang): void {
  currentAppLang = lang;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_lang', lang);
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = lang;
    }
  } catch {
    // ignore
  }
}

export function t(key: string, params?: Record<string, string | number>): string {
  const currentLang = getLang();
  let str = TRANSLATIONS[currentLang]?.[key] || TRANSLATIONS.tr?.[key] || key;

  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }

  return str;
}

export function translateRankName(title: string = ''): string {
  const cleanTitle = title.replace(/^[^\p{L}]+/u, '').trim();
  const currentLang = getLang();

  if (currentLang === 'en') {
    const rankMap: Record<string, string> = {
      'Çırak': 'Apprentice',
      'Kaşif': 'Explorer',
      'Zihin Ustası': 'Mind Master',
      'Üstat': 'Master',
      'Büyükusta': 'Grandmaster',
      'rank_apprentice': 'Apprentice',
      'rank_explorer': 'Explorer',
      'rank_mind_master': 'Mind Master',
      'rank_master': 'Master',
      'rank_grandmaster': 'Grandmaster'
    };
    return rankMap[cleanTitle] || rankMap[title] || cleanTitle;
  }

  const trRankMap: Record<string, string> = {
    'Apprentice': 'Çırak',
    'Explorer': 'Kaşif',
    'Mind Master': 'Zihin Ustası',
    'Master': 'Üstat',
    'Grandmaster': 'Büyükusta',
    'rank_apprentice': 'Çırak',
    'rank_explorer': 'Kaşif',
    'rank_mind_master': 'Zihin Ustası',
    'rank_master': 'Üstat',
    'rank_grandmaster': 'Büyükusta'
  };

  return trRankMap[cleanTitle] || trRankMap[title] || cleanTitle;
}

export function applyStaticTranslations(root: ParentNode = document): void {
  const elements = root.querySelectorAll('[data-i18n]');
  elements.forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) {
      const translated = t(key);
      if (translated) {
        el.textContent = translated;
      }
    }
  });

  const phElements = root.querySelectorAll('[data-i18n-ph]');
  phElements.forEach((el) => {
    const key = el.getAttribute('data-i18n-ph');
    if (key && el instanceof HTMLInputElement) {
      el.placeholder = t(key);
    }
  });

  const titleElements = root.querySelectorAll('[data-i18n-title]');
  titleElements.forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key && el instanceof HTMLElement) {
      el.title = t(key);
    }
  });
}
