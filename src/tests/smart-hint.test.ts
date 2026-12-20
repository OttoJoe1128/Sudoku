// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { setLang, t, applyStaticTranslations } from '../i18n/translations';
import { findSmartHint, getCandidates, formatHintSymbol } from '../engine/hintSolver';
import { initGameController, startGame, getGameRuntimeState } from '../controllers/gameController';
import { initAcademyController } from '../controllers/academyController';
import { auth } from '../api/firebase';

describe('Faz 2.5d Açıklamalı Akıllı İpucu Motoru & Faz 2.5c Bağlantı Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');

    if (auth) {
      (auth as any).currentUser = {
        uid: 'test_user_uid',
        getIdToken: () => Promise.resolve('mock_token'),
        stsTokenManager: { accessToken: 'mock_token' }
      };
    }

    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();

    initGameController({
      onUpdateGoldDisplay: () => {
        const goldEl = document.getElementById('menu-gold');
        if (goldEl) goldEl.innerText = UserManager.getGold().toString();
      }
    });

    initAcademyController();
  });

  describe('1. Naked Single Tespiti', () => {
    it('tek aday kalan hücrede findSmartHint naked_single döndürmeli', () => {
      const userBoard = [
        [1, 2, 3, 4, 5, 6, 7, 8, 0],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 1, 5, 6, 4, 8, 9, 7],
        [5, 6, 4, 8, 9, 7, 2, 3, 1],
        [8, 9, 7, 2, 3, 1, 5, 6, 4],
        [3, 1, 2, 6, 4, 5, 9, 7, 8],
        [6, 4, 5, 9, 7, 8, 3, 1, 2],
        [9, 7, 8, 3, 1, 2, 6, 4, 5]
      ];
      const solution = [
        [1, 2, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 1, 5, 6, 4, 8, 9, 7],
        [5, 6, 4, 8, 9, 7, 2, 3, 1],
        [8, 9, 7, 2, 3, 1, 5, 6, 4],
        [3, 1, 2, 6, 4, 5, 9, 7, 8],
        [6, 4, 5, 9, 7, 8, 3, 1, 2],
        [9, 7, 8, 3, 1, 2, 6, 4, 5]
      ];

      const hint = findSmartHint(userBoard, solution);
      expect(hint).not.toBeNull();
      expect(hint?.technique).toBe('naked_single');
      expect(hint?.row).toBe(0);
      expect(hint?.col).toBe(8);
      expect(hint?.digit).toBe(9);
    });
  });

  describe('2. Hidden Single Tespiti', () => {
    it('sıfır Naked Single içeren tahtada hidden_single_box döndürmeli', () => {
      const solution = [
        [1, 2, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 1, 5, 6, 4, 8, 9, 7],
        [5, 6, 4, 8, 9, 7, 2, 3, 1],
        [8, 9, 7, 2, 3, 1, 5, 6, 4],
        [3, 1, 2, 6, 4, 5, 9, 7, 8],
        [6, 4, 5, 9, 7, 8, 3, 1, 2],
        [9, 7, 8, 3, 1, 2, 6, 4, 5]
      ];
      const userBoard = solution.map((row, r) =>
        row.map((val, c) => {
          if (val === 2 || val === 3) return 0;
          if (val === 1 && !((r === 3 && c === 2) || (r === 6 && c === 1))) return 0;
          return val;
        })
      );

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (userBoard[r][c] === 0) {
            expect(getCandidates(userBoard, r, c).length).toBeGreaterThanOrEqual(2);
          }
        }
      }

      const hint = findSmartHint(userBoard, solution);
      expect(hint).not.toBeNull();
      expect(hint?.technique).toBe('hidden_single_box');
      expect(hint?.row).toBe(0);
      expect(hint?.col).toBe(0);
      expect(hint?.digit).toBe(1);
    });
  });

  describe('3. Wordoku Sembol Biçimlendirme', () => {
    it('formatHintSymbol Wordoku ve Klasik modda doğru karakterleri dönmeli', () => {
      expect(formatHintSymbol(1, 'wordoku')).toBe('A');
      expect(formatHintSymbol(9, 'wordoku')).toBe('I');
      expect(formatHintSymbol(5, 'wordoku')).toBe('E');
      expect(formatHintSymbol(7, 'classic')).toBe('7');
    });
  });

  describe('4. Önce Onaylı İpucu Akışı (Pre-Confirm Hint Flow)', () => {
    it('#btn-hint tıklayıp Vazgeç denince 0 altın düşmeli, 0 hak harcanmalı ve tahtada rakam açılmamalı', async () => {
      localStorage.setItem('sudoku_gold', '100');
      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const hintBtn = document.getElementById('btn-hint');
      expect(hintBtn).not.toBeNull();

      (hintBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      const confirmModal = document.getElementById('hint-confirm-modal');
      expect(confirmModal?.classList.contains('hidden')).toBe(false);

      // Vazgeç tıkla
      const cancelBtn = document.getElementById('btn-cancel-hint-confirm');
      (cancelBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      expect(confirmModal?.classList.contains('hidden')).toBe(true);
      expect(UserManager.getGold()).toBe(100);
      const banner = document.getElementById('smart-hint-banner');
      expect(banner?.classList.contains('hidden')).toBe(true);
    });

    it('#btn-hint tıklayıp Onayla denince 10 altın düşmeli, rakam anında tahtaya işlenmeli ve akıllı ipucu kartı açılmalı', async () => {
      localStorage.setItem('sudoku_gold', '100');
      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const hintBtn = document.getElementById('btn-hint');
      (hintBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      const confirmModal = document.getElementById('hint-confirm-modal');
      expect(confirmModal?.classList.contains('hidden')).toBe(false);

      const acceptBtn = document.getElementById('btn-accept-hint-confirm');
      (acceptBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      expect(confirmModal?.classList.contains('hidden')).toBe(true);
      expect(UserManager.getGold()).toBe(90);

      const banner = document.getElementById('smart-hint-banner');
      expect(banner?.classList.contains('hidden')).toBe(false);

      const applyBtnSpan = document.querySelector('#btn-apply-smart-hint span');
      expect(applyBtnSpan?.textContent).toContain('Anladım');

      // Anladım butonuna tıkla
      (document.getElementById('btn-apply-smart-hint') as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      expect(UserManager.getGold()).toBe(90);
      expect(banner?.classList.contains('hidden')).toBe(true);
    });

    it('Yetersiz altın durumunda #btn-hint tıklanınca onay modalı açılmalı, Onayla butonu gizlenmeli ve Reklam İzle butonu görünmeli', async () => {
      localStorage.setItem('sudoku_gold', '5');
      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const hintBtn = document.getElementById('btn-hint');
      (hintBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      expect(UserManager.getGold()).toBe(5);
      const confirmModal = document.getElementById('hint-confirm-modal');
      expect(confirmModal?.classList.contains('hidden')).toBe(false);

      const acceptBtn = document.getElementById('btn-accept-hint-confirm');
      expect(acceptBtn?.classList.contains('hidden')).toBe(true);

      const adBtn = document.getElementById('btn-hint-watch-ad');
      expect(adBtn?.classList.contains('hidden')).toBe(false);

      const metaEl = document.getElementById('hint-confirm-meta');
      expect(metaEl?.innerText).toContain('Yetersiz Altın');
    });

    it('EN modında onay modalı ve ipucu şeridinde Türkçe karakter, TR modunda İngilizce kelime sızmamalı', async () => {
      localStorage.setItem('sudoku_gold', '100');
      setLang('en');
      applyStaticTranslations();

      startGame(1, 'basit', undefined, undefined, 'classic', false);
      const hintBtn = document.getElementById('btn-hint');
      (hintBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      const confirmModal = document.getElementById('hint-confirm-modal');
      const textModal = confirmModal?.textContent || '';
      const trCharRegex = /[ğĞşŞıİçÇöÖüÜ]/;
      expect(trCharRegex.test(textModal)).toBe(false);

      (document.getElementById('btn-accept-hint-confirm') as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      const banner = document.getElementById('smart-hint-banner');
      const textBanner = banner?.textContent || '';
      expect(trCharRegex.test(textBanner)).toBe(false);
    });

    it('Son tek boş hücrede akıllı ipucu kullanıldığında onay sonrası zafer akışı tetiklenmeli', async () => {
      localStorage.setItem('sudoku_gold', '100');
      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const state = getGameRuntimeState();
      const solution = state.currentSolution;
      const uBoard = state.userBoard;
      const iBoard = state.initialBoard;

      let emptyCells: { r: number; c: number }[] = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (iBoard[r][c] === 0) {
            emptyCells.push({ r, c });
          }
        }
      }

      expect(emptyCells.length).toBeGreaterThan(1);

      const lastEmptyCell = emptyCells.pop()!;
      emptyCells.forEach(cell => {
        uBoard[cell.r][cell.c] = solution[cell.r][cell.c];
      });

      const lastCellEl = document.querySelectorAll('#sudoku-grid > div')[lastEmptyCell.r * 9 + lastEmptyCell.c] as HTMLElement;
      lastCellEl?.click();

      const hintBtn = document.getElementById('btn-hint');
      (hintBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      const acceptBtn = document.getElementById('btn-accept-hint-confirm');
      (acceptBtn as HTMLElement)?.click();

      await new Promise(r => setTimeout(r, 250));

      expect(UserManager.getVariantLevel('classic')).toBe(2);
    });
  });

  describe('5. Baştan Başla (#btn-restart-game) & Bölüm Hazırlık Modal Dönüşü', () => {
    it('Tek oyunculu Macera Haritasında #btn-restart-game görünür olmalı; tıklanıp onaylanınca #level-prep-modal açılmalı', async () => {
      startGame(1, 'basit', undefined, undefined, 'classic', false);
      const restartBtn = document.getElementById('btn-restart-game');
      expect(restartBtn).not.toBeNull();
      expect(restartBtn?.classList.contains('hidden')).toBe(false);

      (restartBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      const restartModal = document.getElementById('restart-game-modal');
      expect(restartModal?.classList.contains('hidden')).toBe(false);

      const confirmRestartBtn = document.getElementById('btn-confirm-restart-game');
      (confirmRestartBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      expect(restartModal?.classList.contains('hidden')).toBe(true);

      const levelPrepModal = document.getElementById('level-prep-modal');
      expect(levelPrepModal?.classList.contains('hidden')).toBe(false);
    });
  });

  describe('6. Profil Bildirim Toggle Switch Track Hizalama Doğrulaması', () => {
    it('#toggle-notifications yanındaki switch track div elamanı relative sınıfı taşımalı', () => {
      const toggle = document.getElementById('toggle-notifications');
      expect(toggle).not.toBeNull();
      const track = toggle?.nextElementSibling;
      expect(track?.classList.contains('relative')).toBe(true);
    });
  });
});
