# Sudoku - Üretim Sistemi İnceleme Planı (AUDIT PLAN)

## 1. Oyun Çalışma Prensipleri & Mimari Özeti
- **Tech Stack:** Vite, TypeScript, TailwindCSS, Firebase (Analytics/Auth), Capacitor (Mobile).
- **Architecture:** Klasik Vanilla TypeScript SPA mimarisi. UI render'ları template string'ler üzerinden (ör. `usernameModal.ts`) yapılıyor. State yönetimi `src/store` içerisinde ve `localStorage` / `Firebase` ile senkronize çalışıyor. Arayüz bileşenleri `UIManager` tarafından yönetiliyor. Oyun mantığı `engine/` altında yer alıyor.
- **Ads:** AdMob (Capacitor eklentisi) üzerinden, `adService.ts` içinde yönetiliyor. Interstitial (tam ekran) ve Rewarded (ödüllü) reklam köprüleri kullanılmış.
- **Streak/Rewards:** Günlük girişler ve ödüller `streakController.ts`, `streakRewards.ts` ve `userState.ts` arasında paylaşılıyor.

## 2. Önceliklendirilmiş Yapılacaklar Listesi

### P0 (Canlı Kritik Hatalar) - *[Tamamlandı]*
- [x] **Kullanıcı Adı Giriş Modal'ı (Mobil UX):** Ekrana sığmama, klavye açıldığında taşma sorunu.
- [x] **Günlük Giriş Ödülü Hataları:** Tarih kaymaları (UTC vs Local), çift claim alma veya ödülün hiç alınamaması problemleri.
- [x] **Reklam Gösterim & Sıklık Sorunu:** Oyuna başlarken art arda gelen veya hemen ilk açılışta tetiklenen spam reklam gösterimlerinin engellenmesi ve mantıklı cooldown süresinin stabil çalışması.
- [x] **Oyun Tanıtım Turu (App Tour) Hedefleme:** Adım 4 (Çok Oyunculu) ve Adım 5 (Yan Menü) için smooth scroll gecikmesinden kaynaklanan hedef kaymasının giderilmesi; canlı scroll/resize senkronizasyonu.
- [x] **Günlük Seri Takvim Hizalaması (Streak Grid):** 7 günlük grid üzerinde kristal metinlerinin kırılmasıyla oluşan zikzak (aşağı/yukarı) görünümün sabit dikey yuvalarla (72px) tek düzlemde eşitlenmesi.
- [x] **Günlük Ödüllerin Yetenekler ve Macera Haritasına Entegrasyonu:** Her gün kristal ödülü verilmesi, ödül alındığında Yetenekler Tapınağı ve Macera Haritası eylem köprüsünün (CTA) eklenmesi ve uçuş animasyonu ile geri bildirim sağlanması.

### P1 (Oyun Deneyimi & Kararlılık)
- PWA/Web performans optimizasyonları (Render gecikmeleri, asset preloading).
- Offline mod (İnternetsiz ortamda save state ve sync mekanizmaları).
- Reklam yüklenemediğinde oluşan haksız durumların (ödül verilememesi) ele alınması.
- UI/UX geçiş animasyonlarının daha pürüzsüz hale getirilmesi.

### P2 (Profesyonel Cila & Optimizasyon)
- Kodun bileşen (component) tabanlı daha modüler hale getirilmesi.
- Unit Test kapsamının genişletilmesi.
- Firebase sorgularının optimize edilmesi.
