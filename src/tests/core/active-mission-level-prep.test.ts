// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../../ui';
import { UserManager } from '../../store/userState';
import { initGameController, startGame, handleExitGameRequest, getGameRuntimeState } from '../../controllers/gameController';
import { initLevelPrepController, openLevelPrepModal, closeLevelPrepModal } from '../../controllers/levelPrepController';
import { initSaveController, getPrimaryJourneyTarget } from '../../controllers/saveController';
import { SudokuGen } from '../../engine/sudoku';
import { setLang } from '../../i18n/translations';

describe('Aktif Görev (Hemen Oyna) & Bölüm Giriş Modalı Döngü Testleri', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    UserManager.initUser();
    initSaveController({ onPlaySavedGame: () => {} });
    initLevelPrepController();
    initGameController();
  });

  it('1. Kayıtlı oyun yoksa Aktif Görev butonuna basıldığında Bölüm Giriş Modalı açılmalı', () => {
    const quickPlayBtn = document.getElementById('btn-quick-play');
    expect(quickPlayBtn).not.toBeNull();

    // Tıklama simülasyonu (main.ts içindeki mantık)
    const target = getPrimaryJourneyTarget();
    expect(target.savedRecord).toBeUndefined();

    if (target.savedRecord) {
      startGame(target.level, target.savedRecord.diff, undefined, target.savedRecord, target.variant, false);
    } else {
      const diff = SudokuGen.getDifficulty(target.level);
      openLevelPrepModal({
        level: target.level,
        diff,
        variant: target.variant,
        onConfirmStart: (selectedAbilities) => {
          startGame(target.level, diff, undefined, undefined, target.variant, false, 0, selectedAbilities);
        }
      });
    }

    const prepModal = document.getElementById('level-prep-modal');
    expect(prepModal?.classList.contains('hidden')).toBe(false);
  });

  it('2. Bölüm Giriş Modalı açılıp oyuna girilmeden kapatılırsa, tekrar tıklandığında yine açılmalı', () => {
    // Aç
    openLevelPrepModal({
      level: 1,
      diff: 'basit',
      variant: 'classic',
      onConfirmStart: () => {}
    });
    const prepModal = document.getElementById('level-prep-modal');
    expect(prepModal?.classList.contains('hidden')).toBe(false);

    // Kapat (oyuna girmeden çıktı)
    closeLevelPrepModal();
    expect(prepModal?.classList.contains('hidden')).toBe(true);

    // Kayıt hala yok
    const target = getPrimaryJourneyTarget();
    expect(target.savedRecord).toBeUndefined();

    // Tekrar butona tıklandı -> yine açılmalı
    openLevelPrepModal({
      level: target.level,
      diff: 'basit',
      variant: target.variant,
      onConfirmStart: () => {}
    });
    expect(prepModal?.classList.contains('hidden')).toBe(false);
  });

  it('3. Oyuna bir kere başlandıktan sonra (kayıt varken) modal tekrar açılmamalı, doğrudan oyuna girmeli', () => {
    // Oyuna başla
    startGame(1, 'basit', undefined, undefined, 'classic', false);

    const gameView = document.getElementById('game-view');
    expect(gameView?.classList.contains('hidden')).toBe(false);

    // 1 hamle yapıldığını simüle et (hasPlayerMadeAnyMove için geçerli)
    const state = getGameRuntimeState();
    outer: for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (state.userBoard[r][c] === 0) {
          state.userBoard[r][c] = state.currentSolution[r][c];
          break outer;
        }
      }
    }

    // Menüye dönüldü (oyundan çıkış isteği yapıldı, otomatik kaydedilir)
    handleExitGameRequest();

    // Hedef kontrolü
    const target = getPrimaryJourneyTarget();
    expect(target.savedRecord).toBeDefined();

    // Kayıt olduğu için doğrudan startGame devam eder, levelPrepModal açılmaz
    const prepModal = document.getElementById('level-prep-modal');
    expect(prepModal?.classList.contains('hidden')).toBe(true);
  });
});
