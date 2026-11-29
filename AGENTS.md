# PROJE KURALLARI VE ÇALIŞMA PRENSİPLERİ (AGENTS.md)

## 1. PROJENİN AMACI VE KAPSAMI
**SudokuMap**, modern ve akıllı bir mobil & web Sudoku platformudur.
- **Disiplinler:** 5 Farklı Sudoku Modu (Klasik, Parçalı/Irregular, Hesap/Killer, Harfli/Wordoku, Samurai 5-Grid).
- **Seviye ve Harita Motoru:** 1.000 bölümlük ritim haritası (20 bölge, kilometre taşları, kapılar, muhafız bölümleri).
- **Çift Ekonomi ve Yetenekler:** Altın + Rün Kristali ekonomisi, 5 aktif/pasif yetenek (Kâhin Gözü, Mühür Kırıcı, Rün Mıknatısı, Ritim Bükücü, Kristal Kalkanı).
- **Sosyal ve Arenalar:** Canlı PvP ve YZ Bot Düelloları, Liderlik Tablosu, Rozetler, Evrensel Hesap Senkronizasyonu (Misafir + E-posta/Şifre).

## 2. KULLANILAN TEKNOLOJİLER VE MİMARİ
- **Dil ve Çalışma Zamanı:** TypeScript (Strict), HTML5, CSS3.
- **UI & Stil:** Native DOM manipülasyonu, Tailwind CSS (v4), Vite (v6).
- **Test Altyapısı:** Vitest (v5.1) + Happy DOM.
- **Veritabanı & Auth:** Firebase Auth (v13), Cloud Firestore (v13).
- **Mobil ve PWA:** Capacitor (v8) Android entegrasyonu, PWA Service Worker.

## 3. ZORUNLU ÇALIŞMA KURALLARI

### 🗣️ Dil ve İletişim
- Her zaman **Türkçe** konuşulacak ve raporlama Türkçe yapılacak.

### 📋 Planlama ve Onay (Plan-First)
- Büyük mimari değişikliklerden, yeni özellik eklemelerinden veya refactoring işlemlerinden önce **kullanıcıya onay için uygulama planı sunulacak**.
- Onay alınmadan ana kod üzerinde büyük değişiklikler başlatılmayacak.

### 🧩 Küçük, Güvenli ve Test Edilebilir Adımlar
- Kod değişiklikleri **kırılma riski olmadan, küçük ve adım adım** uygulanacak.
- Değişiklik sonrasında mevcut testlerin (247+ test) yeşil kaldığından emin olunacak.

### 🔍 Kök Neden Analizi ve Hata Raporlama
- Bir hata veya aksaklık oluştuğunda tahmin yürütülmeyecek; önce kök neden araştırılacak.
- Sorunun sebebi ve çözüm önerisi somut kanıtlarla (dosya yolu ve satır numarası) kullanıcıya raporlanacak.

### 🚀 Otomatik GitHub Pushing (Doğrulanmış Kod)
- `npm run release:check` (Typecheck + Vitest + Vite Build) aşamasından **tam başarıyla (%100 yeşil)** geçen güncellemeler otomatik olarak GitHub'a commit ve push yapılacak (`git commit`, `git push origin main`).

### 📱 Gecikmeli Android Senkronizasyonu (Sıkı Kapı)
- `npx cap sync android` veya `npx cap copy android` komutları **kesinlikle her şey kullanıcı tarafından onaylandıktan ve test edildikten sonra** çalıştırılacak.
- Onaysız otomatik Android build senkronizasyonu yapılmayacak.

### 🌐 Çift Dilli Bütünlük Garantisi
- `translations.ts` dosyasındaki `tr` ve `en` anahtarları %100 birebir eşit tutulacak, yeni eklenen her metin iki dilde de eksiksiz tanımlanacak.

### 🔓 Sıfır Duvar Kuralı (Google Play / Apple Uyumlu)
- Oyuncu ilk açılışta e-posta ile kaydolmaya zorlanmayacak; misafir modu kesintisiz ve tek tıkla çalışacak. E-posta seçeneği isteğe bağlı kalacak.

### 📐 Mobil Ergonomi ve Dokunma Standartları
- Ekrana eklenen veya güncellenen tüm UI bileşenlerinde `env(safe-area-inset-top/bottom)` alanları ve minimum ~44px dokunma hedefleri korunacak. Numpad ve buton düzenleri tek elle kullanıma tam uygun olacak.

### 🛡️ Test Ortamı Sahte Ağ Koruması
- Vitest unit testleri çalışırken canlı Firebase sunucularına sahte istek atılmayacak (`isTestRuntime()` mantığı korunacak).

## UI/UX & Kalite Anayasası
1. **Çift Modlu Tasarım:** Lobi/Harita/Menü ekranları "Yaşayan 3D Dünya & Dokunsal 3D" (koyu obsidyen cam, mikro-noise, kalın gövdeli basılma fizikli 3D butonlar, hacimli SVG ikonlar, sezonluk diorama derinliği); aktif oyun tahtası ise "Zen Konsantrasyon" (düşük göz yorgunluğu, net ızgara hiyerarşisi, min 48px dokunsal numpad) standardında olacak.
2. **Atlanamaz Menü Dosyaları:** Ana menü/lobi değişikliklerinde `src/design/backgrounds.ts`, `HeroAdventureCard.ts`, `LiveOpsPromoCard.ts`, `HeaderStatusMatrix.ts` ve `SlideDrawerMenu.ts` dosyaları asla dışarıda bırakılmayacak.
3. **Küçük ve Tam Fazlar:** Tek seferde 5'ten fazla modal veya ekran dosyasını sıkıştırma; büyük fazları alt fazlara (4A, 4B, 4C) bölerek her dosyayı eksiksiz bitir.
4. **Sıfır Kırılma & Dil Bütünlüğü:** Mevcut DOM ID'leri ve test sözleşmeleri korunacak; Türkçe arayüzde sabit İngilizce metin kalmayacak; her faz sonunda `npx vitest run` çalıştırılıp yeşil olduğu doğrulanacak.
5. **60 FPS Android WebView Kuralı:** Üst üste 2'den fazla `backdrop-blur` kullanma, buton basılma animasyonlarını GPU (`transform: translateY`) ile yap, alt/üst çubuklarda `safe-area-inset` uygula.
