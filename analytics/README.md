# SudokuMap ölçüm altyapısı

## Sürüm sınırları

Bu dizin oyun paketine dahil edilmez. Canlı proje, faturalandırma, kurallar, BigQuery bağlantısı ve reklam konsolu dağıtım sırasında ayrıca doğrulanır. Önizleme web akışı, Android raporuna dahil edilmez. Web önizlemesinin gerçek Firebase projesine test verisi göndermemesi için Vercel Preview ortamında test projesine ait VITE_FIREBASE_* değerlerini kullanın. Android testleri ayrı yapılandırmada ve test reklam kimlikleriyle yapılmalı.

## Devreye alma sırası

1. Firebase uygulama kaydı ile com.ottojoe.sudokumap eşleşmesini, Android Analytics akışını, Play Veri Güvenliği beyanını, gizlilik metnini ve hedef yaş grubunu doğrulayın. UMP mesajını ve gerektiğinde gizlilik seçeneklerini AdMob'da yapılandırın. UMP kararı, Analytics, çökme raporları ve bildirim izinleri birbirinden bağımsızdır. Analytics ilk kullanıcı adı ekranından veya Profil → Ayarlar bölümünden seçilir. Tercihler cihaz kapsamındadır. Kapatma, geçmiş bulut verisini silmez.
2. Android DebugView ile boş başlangıç, izin, ret, yeniden açma, arka plan ve tekrar deneme akışlarını sınayın. Bir Android işlemi sadece Android akışında görünmeli. Çökme gönderimi varsayılan olarak kapalıdır. Onaylı oturumdan kalan rapor, sonraki açılışta onay devam ediyorsa gönderilir. Çökme testini yalnız iç dağıtımda yapın. Derleme sırasında Google Services ve Crashlytics eklentileri gereklidir.
3. Depodaki firestore.rules ile konsoldaki etkin kuralları karşılaştırın. Canlıya körlemesine aktarmayın. users üzerinde yalnız sahibine tek belge okuması ve token/zaman alanlarında yazma izni önerilir. users sayaç değişikliği, başkasının kaydı, listeleme, duel_daily ve reward_receipts istemci erişimi reddedilmelidir. Önce emülatörde doğrulayın. firebase.json kuralları otomatik dağıtmıyor. Eski leaderboard okuma ve istemci ekonomi yazımı ayrıca daraltılmalı. Sunucu sayaçları doğrulandıktan sonra VITE_SERVER_RECORDS=true ile kendi profilinde ayrı canlı kayıt açılır. Eski bot ve canlı toplamları buna eklenmez.
4. Colyseus üzerinde aynı matchId için atomik create uygulanır. Aynı sonuç iki kez işlenirse ikinci işlem günlük toplamları ve kullanıcıları etkilemez. Admin erişiminde UTC gününe göre duel_daily kayıtlarını kontrol edin. Bağlantı testi, iki oyuncu, kopma, süre sonu, beraberlik ve eşzamanlı tekrar içermeli. Üç başarısız deneme sonrası sunucu günlüğü kontrol edilmeli. Kalıcı kuyruk yoktur.
5. Ödül denetimi için sunucuda ADMOB_REWARDED_UNIT alanına reklam biriminin sayısal son kısmını yazın. AdMob SSV adresi HTTPS üzerinden /admob/ssv yoludur. Proxy sorguyu yeniden sıralamamalı veya çözmemeli. Otomatik TTL için reward_receipts.expiresAt alanını etkinleştirin. Doğrulanmış transaction_id tek defa kaydedilir. Bu denetim oyuncu bakiyesini değiştirmez. Ödülün sunucuya taşınması için oyuncuya bağlı, süreli tek kullanımlık bir yetki ve atomik bakiye defteri ayrıca gerekir.
6. Analytics günlük BigQuery dışa aktarımını bağlayın. Ham olay erişimini analistlerle sınırlandırın. Yalnız sorgu çalıştırma ve ilgili veri kümesini okuma yetkileriyle başlayın. Proje maliyet uyarısı ve sorgu kotası belirleyin. Komut önce kuru çalıştırma ile sınanır. Veri kümesi ve tarih örnektir.

~~~sh
python3 analytics/report.py analytics_123456789 --until 2026-12-25 --dry-run
python3 analytics/report.py analytics_123456789 --until 2026-12-25
~~~

Çıktı kullanıcı ana dizininde SudokuMap-Analytics klasöründe tarihe göre oluşturulur. Oyun sunucusuna veya Vercel'e yüklenmez. Rapor dosyası paylaşılmamalıdır. Sorgu başına üst sınır 1 GB. Son tarihi tamamlanmış bir dışa aktarım günü seçin. Geç gelen kayıtlar nedeniyle son günleri tekrar hesaplayın. Kalıcı zamanlama için aynı betik yetkili raporlama ortamında çalıştırılabilir.
7. Remote Config interstitial_games_interval parametresini sayı türünde ve varsayılan 2 ile tanımlayın. Tek alternatif 3. Mevcut yeni kullanıcı muafiyeti, reklam bekleme süresi ve ödül sonrası koruma sürer. Android'de deney etkinleşmeden önce baz ölçüm alın. İlk deneyde tek değişken reklam aralığı olmalı. Birincil ölçüt para birimi bazında ARPDAU, koruyucu ölçütler D1/D7, oyun tamamlama, çökme ve reklam sonrası terk. Yeterli örneklem ve tamamlanmış gözlem süresi olmadan kazanan seçmeyin. Geri alma için aralığı 2 yapın.

## Veri sözlüğü ve yorumlama

- schema_rev=1. Ham kimlik, ad, e-posta, tahta dizisi, koordinat, bildirim tokenı veya serbest metin özel parametre olarak gönderilmez. Firebase SDK tarafından işlenen uygulama örneği ve cihaz bilgileri ayrı değerlendirilmelidir.
- surface_open ve surface_time tek ön ekranı izler. Aktif süre 30 saniyede ve geçişte aktarılır. 60 saniyelik hareketsizlik sonrası durur. Ani kapanış son parçayı kaybettirebilir. local_hour cihaz saatidir. Rapor günleri Analytics mülkünün günüdür. Gece yarısını geçen oturum iki güne dağılabilir.
- Günlük aktif cihaz, aktif süre, oyun başlangıcı, devam veya pratik olayı olan tekil user_pseudo_id'dir. Günlük, 7 ve 30 günlük sayılar aynı tanımı kullanır. Geri dönüş first_open gününden itibaren tam 1, 7 ve 30 gün sonra ölçülür. İlk açılış onay ve veri geçmişiyle sınırlıdır. Yeterince uzun veri geçmişi yoksa sonuçlar eksiktir.
- level_start ve level_resume birer deneme başlatır. attempt_id her denemede değişir. level_complete, level_fail ve level_leave ayrı sonuçlardır. Çıkış, kayıtlı oyunu daha sonra açmayı engellemez. Sonucu gelmeyen bir deneme otomatik yenilgi sayılmaz. duel_complete istemci başına, duel_daily maç başına sayılır.
- hint_view gösterilen tekniği, lesson_practice uygulamayı, practice_result cevap denemesini ölçer. level_complete.technique motorun bulduğu en ileri tekniktir. Oyuncunun düşünce biçimini kanıtlamaz. Samuray'da merkez tahta esas alınır.
- ad_request gösterim girişimidir. Ön yükleme veya reklam teklifi sayısı değildir. ad_visible SDK gösterimidir. ad_result ödül veya hata sonucudur. placement_value reklam gelirinin tahmini mikro birimini taşır. Otomatik ad_impression ile toplanmaz. Para birimlerini birleştirmeyin. Aynı gösterim kimliği yalnız bellekte son 256 kayıtta kontrol edilir. Ödeme mutabakatında AdMob esas alınır.
- currency_change ölçümlenen yerel bakiye hareketidir. Bulut eşitlemesi ve eski doğrudan yazımlar nedeniyle muhasebe defteri olarak kullanılmamalı. ux_feedback isteğe bağlı, yedi günde bir profil üzerinden gönderilebilir.
- Rapor uyarıları ön inceleme içindir. Günlük grup başına en az 30 denemede %15 reklam hatası veya %40 açık çıkış eşiği kullanılır. Otomatik ayar değiştirme veya harici bildirim yoktur.

## Web ve Android raporları

EU konumunda her platformu ayrı sorgulayın. Web için komuta `--platform WEB` ekleyin.
Android varsayılandır. Dosya adları sırasıyla `-web.html` ve `-android.html` ile biter.
Web kohortu first_visit, Android kohortu first_open kullanır. Kullanıcı sayılarını platformlar arasında toplamayın.
Eski şemasız özel olaylar rapora dahil edilmez. Reklam denetimindeki userId her hazırlamada yenilenen rastgele bir referanstır.
Ön yüklemeyle gelen SSV kayıtlarında customData preload olabilir. Yerleşim kırılımını placement_value üzerinden okuyun.

## Klan yazma geçişi

Bu sürümde varsayılan kurallar ve eski istemci protokolü korunuyor. Yeni kurallar ayrı tutulur.
Canlıya geçmeden önce bir test projesinde aşağıdaki sırayı doğrulayın.

1. Klan üyeleri, roller, lider UID ve eski davetleri doğrulayın. Eski kullanıcı adına bağlı davetler yeniden gönderilmeli.
2. Sunucuda CLAN_COMMANDS=1, istemcide VITE_CLAN_COMMANDS=1 ayarlayın. VITE_DUEL_SERVER_URL aynı güvenilir sunucunun wss adresi olmalı. HTTPS üzerinden /clan/command yolunu etkinleştirin.
3. Yerel test komutunu çalıştırın.

~~~sh
firebase emulators:exec --config firebase.clan-test.json --only firestore --project demo-sudokumap "node analytics/clan-emulator.mjs"
~~~

4. İki hesapla davet, kabul, ayrılma, hafta geçişi, bağış ve sandık kontrollerini yapın. Çevrimdışıyken yazma reddedilir.
5. Eski istemciler güncellenmeden firestore.server-clans.rules dosyasını canlıya uygulamayın. Geçişte diğer canlı kuralları karşılaştırın. Sonrasında yalnız sunucu yazabilmeli. Sunucu devre dışı kalırsa klan yazmalarını durdurun.

Sunucu üyelik, işlem türü ve yetki kontrolü yapar. Katkı miktarlarının gerçek oyun sonucuna dayanması ve cihazdaki altın/kristal işlemlerinin sunucuyla atomik olması henüz garanti edilmez. Mevcut bakiyeler ve rolleri denetlemeden rekabet ödüllerini açmayın.
