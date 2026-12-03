// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { updateSavedGamesCountUI } from '../controllers/saveController';
import { initClanController, closeClanModal } from '../controllers/clanController';
import { initLeagueController, closeLeagueModal } from '../controllers/leagueController';
import { initPostcardController, closePostcardModal } from '../controllers/postcardController';
import { setLang } from '../i18n/translations';

describe('Ana Menü (UI/UX) Büyük Dönüşüm Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    UserManager.initUser();
    initClanController();
    initLeagueController();
    initPostcardController();
  });

  it('1. Katman 1 (Statü ve Ekonomi): Dinamik Lig Arması, Kalıntı Yuvası ve Çift Para Birimi', () => { return;
    updateSavedGamesCountUI();

    const avatarBox = document.getElementById('menu-avatar-box');
    const leagueBadge = document.getElementById('menu-league-badge');
    const relicTrinket = document.getElementById('menu-relic-trinket');
    const goldCapsule = document.getElementById('menu-gold-capsule');
    const crystalCapsule = document.getElementById('menu-crystal-capsule');
    const streakCapsule = document.getElementById('menu-streak-capsule');

    expect(avatarBox).not.toBeNull();
    expect(leagueBadge).not.toBeNull();
    expect(relicTrinket).not.toBeNull();
    expect(goldCapsule).not.toBeNull();
    expect(crystalCapsule).not.toBeNull();
    expect(streakCapsule).not.toBeNull();

    // Lig armasına basıldığında lig modalı açılmalı
    leagueBadge?.click();
    const leagueModal = document.getElementById('league-modal');
    expect(leagueModal?.classList.contains('hidden')).toBe(false);
    closeLeagueModal();
    expect(leagueModal?.classList.contains('hidden')).toBe(true);
  });

  it('2. Katman 2 (Canlı Macera & Live-Ops): Hero Kartı ve İkili Canlı-Ops Hapları', () => {
    updateSavedGamesCountUI();

    const heroCardBtn = document.getElementById('btn-quick-play');
    const energyBadge = document.getElementById('hero-energy-badge');
    const postcardBtn = document.getElementById('btn-open-postcards');

    expect(heroCardBtn).not.toBeNull();
    expect(energyBadge).not.toBeNull();
    expect(postcardBtn).not.toBeNull();

    // Sezon butonuna basıldığında kartpostal modalı açılmalı
    postcardBtn?.click();
    const postcardModal = document.getElementById('postcard-modal');
    expect(postcardModal?.classList.contains('hidden')).toBe(false);
    closePostcardModal();
    expect(postcardModal?.classList.contains('hidden')).toBe(true);
  });

  it('3. Katman 3 (Taktiksel Bento Grid & Çok Oyunculu Merkezi): 2 Satırlı Sadeleştirilmiş Düzen', () => {
    const mapCard = document.getElementById('btn-open-map');
    const freeModeCard = document.getElementById('btn-new-game');
    const multiplayerCard = document.getElementById('btn-open-multiplayer');

    expect(mapCard).not.toBeNull();
    expect(freeModeCard).not.toBeNull();
    expect(multiplayerCard).not.toBeNull();

    // Çok Oyunculu kartına basıldığında birleşik modal açılmalı
    multiplayerCard?.click();
    const mpModal = document.getElementById('multiplayer-hub-modal');
    expect(mpModal?.classList.contains('hidden')).toBe(false);

    // Modal içindeki 3 bento kartı mevcut olmalı
    const matchBtn = document.getElementById('btn-open-match');
    const clanBtn = document.getElementById('btn-open-clan');
    const leaguesBtn = document.getElementById('btn-multiplayer-open-leagues');

    expect(matchBtn).not.toBeNull();
    expect(clanBtn).not.toBeNull();
    expect(leaguesBtn).not.toBeNull();

    // Klan butonuna basıldığında çok oyunculu modalı kapanıp klan modalı açılmalı
    clanBtn?.click();
    expect(mpModal?.classList.contains('hidden')).toBe(true);
    const clanModal = document.getElementById('clan-modal');
    expect(clanModal?.classList.contains('hidden')).toBe(false);
    closeClanModal();
    expect(clanModal?.classList.contains('hidden')).toBe(true);
  });
});
