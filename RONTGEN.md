# SudokuMap Proje Röntgen Raporu (RONTGEN.md)

**Tarih:** 28 Şubat 2025  
**Kapsam:** SudokuMap (Web & Capacitor Android WebView) UI/UX, Mimari ve Performans Analizi  
**Referans Doküman:** `7_g_nde_yay_n_haz_rl_ana_men_ui_ux_revize_faz_program.html` & `AGENTS.md`

---

## 1. Klasör ve Mimari Harita

### 1.1 Teknolojik Altyapı ve Çalışma Zamanı
- **Dil ve Standart:** TypeScript (Strict Mode)
- **UI & Stil Teknolojisi:** Native DOM manipülasyonu + String Template HTML Bileşenleri, Tailwind CSS (v4), Vite (v6)
- **Mobil Konteyner:** Capacitor (v8) Android Integration (Android WebView target)
- **Veritabanı & Kimlik Doğrulama:** Firebase Auth (v13), Cloud Firestore (v13)
- **Test Altyapısı:** Vitest (v5.1) + Happy DOM

### 1.2 Proje Klasör Ağacı
```
Sudoku-main/
├── src/
│   ├── api/               # Firebase istemci yapılandırması (firebase.ts)
│   ├── controllers/       # Sayfa ve modal kontrolcüleri (gameController, mapController, modalsController vb.)
│   ├── design/            # Tasarım token'ları, CSS, ikonlar ve arka plan tanımları (tokens.css, icons.ts)
│   ├── engine/            # Sudoku üreteci, solver, oyun mantığı, yetenekler, klan, lig ve ses motoru
│   ├── i18n/              # Çift dilli (TR/EN) çeviri sözlüğü (translations.ts)
│   ├── services/          # AdMob ve Auth servisleri
│   ├── store/             # Kullanıcı ve oyun durumu yönetimi (userState.ts, gameState.ts)
│   ├── ui/                # UI bileşenleri, modüller ve HTML şablonları
│   │   ├── components/    # Core (CustomButton, BadgeCapsule) ve Menu (HeroAdventureCard, SlideDrawerMenu vb.)
│   │   ├── modules/       # DOM bağlama ve güncelleme modülleri (coreUI, boardUI, mapUI, modalsUI vb.)
│   │   ├── templates/     # HTML String template dosyaları (menu.ts, map.ts, profileModal.ts vb.)
│   │   └── samuraiViewport.ts
│   └── utils/             # Güvenlik ve arıtma araçları (sanitize.ts)
```

### 1.3 State Yönetimi ve Navigasyon Akışı
- **State Yönetimi:** `src/store/userState.ts` (1582 satır) ve `src/store/gameState.ts` üzerinde pub/sub veya merkezi store yapısı yerine doğrudan metot çağrıları ve `localStorage` / Firebase senkronizasyonu ile yürütülmektedir.
- **Navigasyon Akışı:** Tek Sayfa Uygulaması (SPA) yapısındadır. `src/ui/modules/coreUI.ts` ana konteyner içinde tüm görünüm (`#view-menu`, `#view-map`, `#game-view`) ve modal HTML şablonlarını DOM'a yerleştirir (`mountUI`). Görünümler CSS `.hidden` / `.flex` sınıfları aracılığıyla gösterilip gizlenir.

---

## 2. Mimari Zayıflıklar

### 2.1 Aşırı Büyümüş ve Monolitik Dosyalar (Code Bloat)
- `src/controllers/gameController.ts` (1867 satır): Oyun döngüsü, timer, bot simülasyonu, tahta olayları, modal tetiklemeleri ve ses efektleri tek bir dosyada toplanmıştır.
- `src/store/userState.ts` (1582 satır): Profil verileri, rozetler, altın/kristal harcamaları, Firebase Firestore dinleyicileri ve istatistik hesaplamaları tek bir dev nesnede toplanmıştır.
- `src/i18n/translations.ts` (1720 satır): Tüm TR ve EN metin anahtarları modüllere bölünmeden tek bir dev sözlükte tutulmaktadır.

### 2.2 UI Katmanına Karışmış İş ve Oyun Mantığı
- `src/ui/modules/boardUI.ts`: Hücre çizimi sırasında bölge matrisi (`regionMap`), cage toplamı hesaplaması ve yetenek durum kontollerini üstlenmektedir.
- `src/ui/modules/modalsUI.ts`: HTML elemanlarını güncellemenin yanı sıra kullanıcı seviye hesaplamaları ve rozet durumu filtrelemelerini doğrudan UI fonksiyonları içinde gerçekleştirmektedir.

### 2.3 Kod Tekrarları ve Tutarsız DOM Eleman Tanımları
- Dinamik buton ve kapsüller için `CustomButton.ts` ve `BadgeCapsule.ts` tanımlanmış olmasına rağmen, ana menü ve modallarda çoğunlukla elle ham HTML buton string'leri yazılmıştır.
- `btn-open-saved-games` gibi bazı kritik DOM ID'leri hem `src/ui/templates/menu.ts` hem de `src/ui/components/menu/SlideDrawerMenu.ts` içinde mükerrer veya taşınmış halde yer almakta, bu da ID çakışmalarına riski yaratmaktadır.

---

## 3. Arayüz Hatalarının Kök Nedenleri

### 3.1 Dokunma Hedefi (Touch Target) Hataları (< 48 dp)
- **Kök Neden:** Android erişilebilirlik ve ergonomi standartlarına göre minimum dokunma alanı **48 dp × 48 dp** olmalıdır.
- **Kanıt / Dosya Referansları:**
  1. `src/ui/components/core/BadgeCapsule.ts` (Satır 24): `px-1.5 sm:px-2 py-1` kullanımı. Üst-alt `py-1` (4px) + font yüksekliği ile toplam tıklama yüksekliği **~20px - 24px** seviyesinde kalmaktadır.
  2. `src/ui/components/menu/HeaderStatusMatrix.ts` (Satır 32): `#btn-open-drawer` butonu `p-1.5` ve 24px SVG ikon ile toplam **~36px × 36px** boyutundadır.
  3. `src/ui/components/menu/HeaderStatusMatrix.ts` (Satır 46): `#btn-open-inbox` butonu `p-1.5` ile **~28px × 28px** boyutundadır.
  4. `src/ui/components/menu/SlideDrawerMenu.ts` (Satır 14): `#btn-close-drawer` butonu `p-1 text-xl` ile **~28px × 28px** alan kaplamaktadır.
  5. `src/ui/modules/coreUI.ts` (Satır 50-64): Global üst çubuktaki `#btn-sound-toggle`, `#btn-open-help`, `#btn-lang-toggle`, `#btn-theme-toggle` butonları `px-2.5 py-1` ile **~24px** yüksekliğindedir.

### 3.2 8 dp Izgara (Grid) ve Kenar Boşluğu İhlalleri
- **Kök Neden:** Tasarım kılavuzundaki 8 dp taban ızgarası yerine rastgele statik Tailwind boşluk sınıfları (`p-1.5`, `py-1`, `mb-1.5`, `gap-1.5`, `p-2.5`, `p-3.5`) kullanılmıştır.
- **Kanıt / Dosya Referansları:**
  1. `src/ui/templates/menu.ts` (Satır 8): `p-2.5 sm:p-3.5 gap-2` kullanımı 8 dp katlarına uymamaktadır.
  2. `src/ui/components/menu/BentoGridModes.ts` (Satır 4, 6, 42): `gap-2.5`, `p-3.5` kullanımı 8 dp düzenini bozmaktadır.

### 3.3 Çentik (Cutout) ve Güvenli Alan (Safe Area Insets) Eksikleri
- **Kök Neden:** Android cihazlarda kamera deliği, çentik ve alt navigasyon çubuğu ile çakışmayı önleyen `env(safe-area-inset-top/bottom)` değerleri kapsayıcılara bütüncül uygulanmamıştır.
- **Kanıt / Dosya Referansları:**
  1. `src/ui/templates/menu.ts` (Satır 8): `padding-top: max(env(safe-area-inset-top, 0px), 0.75rem)` eklenmiş ancak dikey kaydırma çubuğunun alt kısmı alt navigasyon çubuğuna dayanmaktadır.
  2. `src/ui/templates/profileModal.ts`, `authModal.ts`, `abilitiesModal.ts`: Modal pencere kapsayıcılarında safe-area insets bulunmamakta, çentikli cihazlarda üst başlık veya kapat düğmesi kamera deliğinin altında kalmaktadır.

### 3.4 Kontrast ve Sp Tipografi Ölçülendirme Sorunları
- **Kök Neden:** WCAG 2.1 AA (Metinlerde min 4.5:1, ikon/arayüzde min 3:1) standartlarına uyulmamakta ve `sp` ölçeği yerine piksel bazlı sabit küçük fontlar kullanılmıştır.
- **Kanıt / Dosya Referansları:**
  1. `src/ui/components/menu/HeaderStatusMatrix.ts` (Satır 37): `#menu-player-title` elemanında `text-[8px] sm:text-[9px]` (8px/9px) kullanılmıştır. Küçük ekranlarda okunabilirlik kaybolmaktadır.
  2. `src/ui/components/menu/SlideDrawerMenu.ts` (Satır 84): `text-[var(--text-secondary)] opacity-50` ve `opacity-40` renk kombinasyonları obsidyen koyu arka planda 4.5:1 kontrast oranının çok altındadır (yaklaşık 2.1:1).

---

## 4. Performans ve Yavaşlama Şüphelileri

### 4.1 Re-rendering DOM Fırtınası (Hücre ve Tahta Yeniden Çizimi)
- **Kök Neden:** Sudoku tahtasında her bir hücre seçiminde veya sayı girişinde tüm 81 hücre DOM elemanı silinip baştan oluşturulmaktadır.
- **Kanıt / Dosya Referansı:**
  - `src/ui/modules/boardUI.ts` (Satır 51-53): `boardEl.innerHTML = ''` çağrısı yapılıp 81 adet `div` düğümü yeniden üretilmekte ve tüm event listener'lar baştan bağlanmaktadır. Samurai Sudoku modunda (5 ızgara = 405 hücre) bu durum düşük/orta seviye Android WebView cihazlarında hissedilir tıklama gecikmelerine (jank/stutter) yol açmaktadır.

### 4.2 GPU ve Kare Hızı Düşüşü (Ağır Visual / Backdrop-Blur Katmanları)
- **Kök Neden:** Android WebView bileşeninde üst üste kullanılan CSS `backdrop-blur` efektleri GPU rasterization işlemcisini aşırı yorarak 60 FPS kuralını bozmaktadır.
- **Kanıt / Dosya Referansları:**
  1. `src/ui/components/menu/HeaderStatusMatrix.ts` (Satır 27): `backdrop-blur-xl`
  2. `src/ui/components/menu/SlideDrawerMenu.ts` (Satır 5): `backdrop-blur-2xl`
  3. `src/ui/components/menu/HeroAdventureCard.ts` (Satır 35): `backdrop-blur-sm`
  4. `src/ui/modules/coreUI.ts` (Satır 41): `backdrop-blur-md`  
  Aynı ekranda üst üste 3-4 katman `backdrop-blur` çalışması Android WebView karesini 30 FPS'in altına düşürmektedir.

### 4.3 Zamanlayıcı (Timer) ve Bellek Sızıntısı Riskleri
- **Kök Neden:** `gameController.ts` ve `arenaController.ts` dosyalarında başlatılan `setInterval` döngülerinin menüye dönüşte veya modal kapanışında zaman zaman temizlenememesi.
- **Kanıt / Dosya Referansı:** `src/controllers/gameController.ts` içinde timer referansının duruma göre sıfırlanmaması ve arka plan `visibilitychange` durumunda CPU tüketmeye devam edebilmesi.

---

## 5. Öncelikli Düzeltme Sırası

Tasarım ve uygulama kalitesini en yüksek etki ve en düşük riskle sağlamak adına revizyonlar şu sırayla gerçekleştirilmelidir:

### 🎯 Öncelik 1: Ana Menü Revizyonu (HTML Rehberi Faz 1 → Faz 4)
1. **Faz 1 (8 dp Izgara & Safe Area):** `src/design/tokens.css` ve `src/ui/templates/menu.ts` dosyalarında dış kenar boşluklarını `16 dp` / `24 dp`'ye sabitlemek; `env(safe-area-inset-top/bottom)` insets sistemini kitlemek.
2. **Faz 2 (Hiyerarşi & Kontrast):** `HeaderStatusMatrix.ts`, `HeroAdventureCard.ts`, `LiveOpsPromoCard.ts` ve `BentoGridModes.ts` dosyalarındaki renk ve kontrast oranlarını WCAG 4.5:1 seviyesine getirmek; z-index ve katman derinliğini düzenlemek.
3. **Faz 3 (Dokunma Hedefleri & Tipografi):** Tüm tıklanabilir buton ve kapsüllerin dokunma alanını minimum **48 dp × 48 dp** yapmak; `[8px]`/`[9px]` gibi piksel fontları kaldırıp sp/rem standart tipografi ölçeğine geçirmek.
4. **Faz 4 (Cihaz Matrisi & WebView Optimizasyonu):** Üst üste binen `backdrop-blur` katmanlarını sadeleştirip GPU dostu CSS `transform` ve düzgün opaklık katmanlarına dönüştürmek.

### 🎯 Öncelik 2: Ana Menüye Bağlı Modallar & Çekmece Menü
- `SlideDrawerMenu.ts`, `profileModal.ts`, `savedGamesModal.ts`, `inboxModal.ts`, `authModal.ts` bileşenlerinde 48 dp dokunma hedefleri, güvenli alan insets ve 8 dp ızgara uyumunu tamamlamak.

### 🎯 Öncelik 3: Ortak Bildirim Kartları & Toast / Banner Bileşenleri
- Toast, snackbar ve duyuru kartlarında tipografi ve dokunma alanı standartlarını uygulamak.

### 🎯 Öncelik 4: Oyun Ekranı & Ortak Bileşenler (BoardUI)
- `boardUI.ts` içindeki `innerHTML = ''` DOM silme-yazma mantığını hücre elemanı güncelleme (DOM element re-use) yöntemiyle değiştirerek 60 FPS performans kilitlenmesini sağlamak.
