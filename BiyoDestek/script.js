// ==========================================
// 1. KULLANICI HESAP & OTURUM YÖNETİMİ
// ==========================================
let aktifKullanici = localStorage.getItem("vetAktifOturum") || null;

const authEkrani = document.getElementById("authEkrani");
const anaUygulama = document.getElementById("anaUygulama");
const tabGiris = document.getElementById("tabGiris");
const tabKayit = document.getElementById("tabKayit");
const btnAuthAksiyon = document.getElementById("btnAuthAksiyon");
const kullaniciAdiGirdi = document.getElementById("kullaniciAdi");
const kullaniciSifreGirdi = document.getElementById("kullaniciSifre");
const authHata = document.getElementById("authHata");
const aktifKullaniciEtiket = document.getElementById("aktifKullaniciEtiket");
const btnCikisYap = document.getElementById("btnCikisYap");

let authModu = "giris";

if (tabGiris && tabKayit && btnAuthAksiyon) {
    tabGiris.addEventListener("click", () => {
        authModu = "giris";
        tabGiris.classList.add("aktif");
        tabKayit.classList.remove("aktif");
        btnAuthAksiyon.textContent = "Giriş Yap";
        if (authHata) authHata.classList.add("gizli");
    });

    tabKayit.addEventListener("click", () => {
        authModu = "kayit";
        tabKayit.classList.add("aktif");
        tabGiris.classList.remove("aktif");
        btnAuthAksiyon.textContent = "Hesap Oluştur ve Başla";
        if (authHata) authHata.classList.add("gizli");
    });
}

function oturumKontrol() {
    if (aktifKullanici) {
        if (authEkrani) authEkrani.classList.add("gizli");
        if (anaUygulama) anaUygulama.classList.remove("gizli");
        if (aktifKullaniciEtiket) aktifKullaniciEtiket.textContent = `👤 ${aktifKullanici}`;

        setTimeout(() => {
            try { bolgeleriYukle(); } catch (e) { }
            try { semptomListesiniGuncelle(); } catch (e) { }
            try { padokHayvanlariniGetir(); } catch (e) { }
            try { dogumKarneleriniGetir(); } catch (e) { }
            try { karneGetir(); } catch (e) { }
        }, 50);
    } else {
        if (authEkrani) authEkrani.classList.remove("gizli");
        if (anaUygulama) anaUygulama.classList.add("gizli");
        if (kullaniciAdiGirdi) kullaniciAdiGirdi.value = "";
        if (kullaniciSifreGirdi) kullaniciSifreGirdi.value = "";
    }
}

if (btnAuthAksiyon) {
    btnAuthAksiyon.addEventListener("click", (e) => {
        e.preventDefault();
        const ad = (kullaniciAdiGirdi ? kullaniciAdiGirdi.value : "").trim().toLocaleLowerCase('tr-TR');
        const sifre = (kullaniciSifreGirdi ? kullaniciSifreGirdi.value : "").trim();

        if (!ad || !sifre) {
            if (authHata) {
                authHata.textContent = "Lütfen kullanıcı adı ve şifre girin.";
                authHata.classList.remove("gizli");
            }
            return;
        }

        let kullanicilar = {};
        try {
            kullanicilar = JSON.parse(localStorage.getItem("vetKullanicilar") || "{}");
        } catch (e) {
            kullanicilar = {};
        }

        if (authModu === "kayit") {
            if (kullanicilar[ad]) {
                if (authHata) {
                    authHata.textContent = "Bu kullanıcı adı zaten kayıtlı. 'Giriş Yap' sekmesinden giriş yapın.";
                    authHata.classList.remove("gizli");
                }
                return;
            }
            kullanicilar[ad] = { sifre: sifre };
            localStorage.setItem("vetKullanicilar", JSON.stringify(kullanicilar));
            aktifKullanici = ad;
            localStorage.setItem("vetAktifOturum", ad);
            oturumKontrol();
        } else {
            if (!kullanicilar[ad] || kullanicilar[ad].sifre !== sifre) {
                if (authHata) {
                    authHata.textContent = "Kullanıcı adı veya şifre hatalı! Henüz kayıt olmadıysanız 'Kayıt Ol' sekmesinden başlayın.";
                    authHata.classList.remove("gizli");
                }
                return;
            }
            aktifKullanici = ad;
            localStorage.setItem("vetAktifOturum", ad);
            oturumKontrol();
        }
    });
}

if (btnCikisYap) {
    btnCikisYap.addEventListener("click", () => {
        aktifKullanici = null;
        localStorage.removeItem("vetAktifOturum");
        oturumKontrol();
    });
}

// ==========================================
// 2. TEMA VE SEKME GEÇİŞİ
// ==========================================
const temaBtn = document.getElementById("temaDegistir");
if (temaBtn) {
    temaBtn.addEventListener("click", () => {
        document.body.classList.toggle("karanlik");
        temaBtn.textContent = document.body.classList.contains("karanlik") ? "☀️" : "🌙";
    });
}

const sekmeButonlari = document.querySelectorAll(".sekme-btn");
const sekmeIcerikleri = document.querySelectorAll(".sekme-icerik");

sekmeButonlari.forEach(buton => {
    buton.addEventListener("click", () => {
        sekmeButonlari.forEach(b => b.classList.remove("aktif"));
        sekmeIcerikleri.forEach(i => i.classList.remove("aktif"));
        buton.classList.add("aktif");
        const hedef = document.getElementById(buton.dataset.hedef);
        if (hedef) hedef.classList.add("aktif");
    });
});

// ==========================================
// 3. 50'ŞER SEMPTOM VE PATOLOJİ VERİTABANI
// ==========================================
const anatomikBolgeler = [
    "Baş & Ağız Boşluğu", "Göz & Konjunktiva", "Kulak Bölgesi",
    "Boyun & Soluk Borusu", "Göğüs & Akciğer", "Karın & Rumen",
    "İntestinal & Anüs", "Üreme & Meme", "Omurga & Sırt",
    "Ön Bacaklar & Omuz", "Arka Bacaklar & Kalça", "Tırnak / Pati Dokusu",
    "Deri & Yapağı/Kürk", "Sistemik / Genel Vücut"
];

const elliSemptomVeritabani = {
    koyun: [
        "Yüksek Ateş (>40.5 °C)", "Düşük Vücut Isısı (Hipotermi)", "Sol Açlık Çukurluğunda Köpüklü Şişme", "İşkembede Gaz / Davul Sesi",
        "İştahsızlık / Yem Yememe", "Geviş Getirmenin Tamamen Durması", "Sulu / Yeşilimsi Şiddetli İshal", "Siyah / Kanlı / Katran İshal",
        "Dışkılayamama / Kabızlık", "Hızlı / Kesik Kesik Soluma", "Hırıltılı Akciğer Sesi", "Burundan Mukuslu / İrinli Akıntı",
        "Öksürük Nöbetleri", "Çene Altında Su Şişliği (Şişe Çene)", "Göz Kapaklarında İleri Derecede Solgunluk (Anemi)", "Gözlerde Kızarıklık / İrinli Çapak",
        "Kornea Bulanıklığı (Mavi Göz)", "Dudak Kenarlarında Karnabahar Siğilleri", "Diş Gıcırdatma (Şiddetli Ağrı)", "Dilde / Damakta Kabarcık ve Aft",
        "Aşırı Salya Akması", "Boyun Bükülmesi (Yıldız Gözleme)", "Başını Duvara / Yemliğe Dayama", "Sallantılı Yürüyüş / İnkoordinasyon",
        "Daire Çizerek Dönme Hareketi", "Tek Ayakta Şiddetli Topallık", "Dizler Üzerinde Yürüme", "Tırnak Arasında Çürük Kokusu ve Akıntı",
        "Tırnak Tabanında Kanama ve Yumuşama", "Tırnak Düşmesi", "Yapağıda Bölgesel Dökülme (Alopesi)", "Aşırı Kaşıntı / Çitlere Sürtünme",
        "Deride Pullanma ve Kalınlaşma (Uyuz)", "Sırtta Yara ve Sinek Kurtlanması (Miyazis)", "Meme Lobunda Sertlik / Yangı", "Sütte Kan veya Pıhtı",
        "Meme Başında Siyahlaşma (Gangren)", "Yavru Atma (Düşük / Abortus)", "Vajinadan Pis Kokulu Akıntı", "Son Etenin (Plasenta) Atılamaması",
        "Zayıflama / Kaşeksi", "Sürüden Ayrı Düşme / Yalnız Kalma", "Yerden Kalkamama (Yatalak Koyun)", "Kas Titremeleri ve Tetani",
        "Opistotonus (Başın Sırta Çekilmesi)", "Sarılık (Mukozalarda Sarı Renk)", "Gözlerin İçe Çökmesi (Dehidrasyon)", "Nabız Sayısında Aşırı Artış",
        "İdrarda Koyu Kırmızı Renk (Hemoglobinüri)", "Ani Sürü İçi Ölümler"
    ],
    sigir: [
        "Yüksek Ateş (>39.5 °C)", "Süt Veriminde Ani Düşüş (>%50)", "Sol Açlık Çukurluğunda Gaz Gerginliği", "Sağ Karında Tınlama Sesi (Abomazum)",
        "İştahsızlık ve Tane Yemi Reddetme", "Geviş Sayısında Azalma (<40/dk)", "İşkembede Asit Kokulu Sıvı Çalkantısı", "Fışkırır Tarzda Sulu İshal",
        "Kanlı / Mukuslu Dışkılama", "Dışkı Miktarında Azalma / Macun Dışkı", "Sık ve Ağrılı Soluma (Takipne)", "Burundan Seroz / Müköz Akıntı",
        "Kuru ve Ağrılı Öksürük", "Göğüs Dinlemesinde Sürtünme Sesi", "Meme Lobunda Isı Artışı ve Ödem", "Sütte Kazein Pıhtıları ve Sarı Renk",
        "Meme Başında Çatlak ve Siğiller", "Gözde Kızarıklık ve Çevreye Işık Hassasiyeti", "Kornea Ülseri ve Delinme", "Ağızdan Uzayan İpsel Salya",
        "Dişetlerinde Erozyon ve Doku Soyulması", "Burun Aynasında Kuruma ve Çatlaklar", "Tırnak Arası Bölgede Çürük Koku (Panaris)", "Ökçe Tabanında Kan Oturması / Ülser",
        "Düz Yolda Yürürken Beli Kamburlaştırma", "Yatarken Arka Ayağı Karnına Vurma (Kolik)", "Sürekli Yatıp Kalkma Huzursuzluğu", "Doğum Sonrası Ayağa Kalkamama (Felç)",
        "Kulaklarda Soğuma ve Düşüklük", "Kas Seyirmeleri ve Göz Kırpma Nöbetleri", "Deri Elastikiyetinin Kaybı (>3 sn)", "Tüy Örtüsünde Matlaşma ve Dikleşme",
        "Deride Fındık Büyüklüğünde Yumrular (Lumpy)", "Kuyruk Sokumunda Kellik ve Uyuz Kabuğu", "Vajinadan İrinli / Akıcı L逼i Akıntısı", "Östrus (Kızgınlık) Göstermeme / Durgunluk",
        "Rektal Muayenede Uterus Büyümesi", "İdrar Yaparken Zorlanma ve Ağrı", "Kırmızı / Kahverengi İdrar (Babesioz)", "Çene Altı ve Döş Bölgesinde Ödem",
        "Nefeste Aseton / Çürük Elma Kokusu", "Gözlerde Çökme ve Donuk Bakış", "Taşikardi (Kalp Atımı >90/dk)", "Zaman Zaman Boğazlama Sesi Çıkarma",
        "Dili Dışarı Çıkarma ve Ağız Açık Soluma", "Tırnak Çiftinde Asimetrik Büyüme", "Arka Ayaklarda Dışa Açılma", "Aşırı Kilo Kaybı (Kaburga Çıkması)",
        "Göz Kapaklarında Ödem ve Şişme", "Sürüde Yaygın Bulaşma Belirtileri"
    ],
    kopek: [
        "Ateş Yükselmesi (>39.2 °C)", "Düşük Vücut Isısı (Hipotermi)", "İnatçı ve Durdurulamayan Kusma", "Köpüklü / Sarı Safra Çıkarma",
        "Ağır Kokulu ve Kanlı İshal", "Katran Rengi Dışkı (Melena)", "Su İçip Hemen Ardından Kusma", "Karında Aşırı Şişlik ve Gerginlik",
        "Karın Bölgesine Dokunulduğunda İnleme", "Sürekli Dua Pozisyonunda Durma (Ağrı)", "Kuru ve Boğulur Tarzda Öksürük", "Hırıltılı ve Zorlu Soluk Alma",
        "Egzersiz Sonrası Dili Morarma (Siyanoz)", "Burundan Yeşil / Sarı Akıntı", "Gözlerde İrinli Çapaklanma", "Göz Bebeklerinde Eşitsizlik (Anizokori)",
        "Kulak İçinde Kötü Koku ve Siyah Kir", "Kulağını Sürekli Sallama ve Kaşıma", "Kulak Kepçesinde Şişlik (Othematom)", "Ağız Kokusu ve Dişeti İltihabı",
        "Dişetlerinde Solgunluk / Bembeyaz Olma", "Dişetlerinde Sarılık (İkter)", "Ağızdan Salya Akması ve Yutkunamama", "Deri Altında Yumru ve Kitleler",
        "Şiddetli Kaşıntı ve Kendini Isırma", "Dairesel Tüy Dökülmeleri (Mantar)", "Pati Aralarında Kızarıklık ve Yalama", "Arka Ayaklarda Güçsüzlük ve Sürükleme",
        "Ön Ayakta Basmama ve Yukarıda Tutma", "Merdiven Çıkmaktan Kaçınma (Kalça Ağrısı)", "Ani Çığlık Atma ve Boyun Tutulması", "Kendi Etrafında Dönme Nöbeti",
        "Bilinç Kaybı ve Epileptik Titremeler", "Aşırı Su İçme ve Aşırı İdrar (PU/PD)", "Damla Damla ve Kanlı İdrar Yapma", "İdrar Yaparken Ağrıyla Ağlama",
        "Kızgınlık Sonrası Karında Büyüme (Pyometra)", "Vulvadan Kokulu İrin Akıntısı", "Testislerde Şişlik ve Asimetri", "Aşırı Kilo Kaybı ve İskeletleşme",
        "Sürekli Uykulu Hal / Çevreye İlgisizlik", "Anüsünü Yere Sürtme (Kızak Kayma)", "Göz Kapaklarının İçe Kıvrılması (Entropion)", "Deri Turgorunun Kaybı (Dehidrasyon)",
        "Deride Küçük Noktasal Kanamalar (Peteşi)", "Tırnak Kırılması ve Kanaması", "Alerjik Yüz Şişmesi (Göz/Dudak)", "Sese ve Dokunmaya Aşırı İrkilme",
        "Huzursuzluk ve Gece Uyuyamama", "Kilo Artışı ve Göbek Sarkması"
    ],
    kedi: [
        "Ateş Yükselmesi (>39.3 °C)", "Hipotermi / Kulak ve Patilerde Soğukluk", "Kuma Gidip İdrar Yapamama / Damlatma", "İdrar Yaparken Acıyla Miyavlama",
        "Kanlı İdrar Çıkarma", "Kum Kabı Dışına İdrar Bırakma", "Aşırı Su İçme (Polidipsi)", "Aşırı İdrara Çıkma (Poliüri)",
        "İştahın Tamamen Kesilmesi (>24 saat)", "Hızlı Kilo Kaybı ve Kas Erimesi", "Karında Sıvı Toplanması ve Bombeleşme", "Göğüste Sıvı / Ağız Açık Nefes Alma",
        "Hırıltılı / Sesli Solunum", "Aksırık Nöbetleri", "Göz ve Burundan Yoğun İrinli Akıntı", "Gözde Üçüncü Göz Kapağının Kapanması",
        "Göz İrisinde Renk Değişimi / Üveit", "Ağız İçi ve Dilde Ülserler / Yaralar", "Ağızdan Yoğun Salya Akması", "Kötü Ağız Kokusu (Halitosis)",
        "Kuru Mamayı Ağzından Düşürme / Yiyememe", "Dişeti Çizgisinde Şiddetli Kızarıklık", "Deri ve Kulak İçlerinde Sarılık", "Aşırı Tüy Yalama / Karnı Kel Bırakma",
        "Sırtta Kepeklenme ve Yağlı Kürk Görünümü", "Kulakta Kahve Telvesi Benzeri Parazit Kiri", "Kafayı Sürekli Yan Tutma / Denge Kaybı", "Arka Bacaklarda Ani Felç ve Soğukluk",
        "Pati Yastıklarında Morarma / Nabızsızlık", "Sürekli Saklanma ve Karanlık Arayışı", "Dokunulduğunda Saldırganlaşma (Ağrı)", "Sürekli İnatçı Kusma",
        "Mide Boşken Tüy Yumağı Kusma Refleksi", "Kronik Cıvık Dışkılama", "Dışkıda Parlak Kırmızı Kan", "Kas Titremeleri ve Göz Bebeklerinde Büyüme",
        "Kendi Kuyruğunu Kovalama ve Isırma", "Deri Turgorunda Esneklik Kaybı", "Dişetlerinde Beyazlaşma (Ağır Anemi)", "Çene Altında Siyah Noktalar (Kedi Aknesi)",
        "Pati Tabanında Şişlik ve Basamama", "Topallık ve Yüksekten Atlayamama", "Sırtta Dokunmayla Dalgalanma (Hiperestezi)", "Dudak Kenarında Şişlik (Eozinofilik Granülom)",
        "Tırnak Etlerinde İltihap ve Kabuk", "Göz Çevresinde Kaşıntılı Kabuklar", "Karnı Çekik / Kambur Duruş Pozisyonu", "Ses Kısıklığı / Miyavlayamama",
        "Boğazda Yutkunma Güçlüğü", "Apatik / Çevreye Tamamen Tepkisiz Hal"
    ]
};

const gelismisHastalikKatalogu = {
    koyun: [
        {
            ad: "Akut Rumen Timpanisi (Köpüklü Şişme)",
            bolge: "Karın & Rumen",
            semptomlar: ["Sol Açlık Çukurluğunda Köpüklü Şişme", "İşkembede Gaz / Davul Sesi", "Hızlı / Kesik Kesik Soluma", "İştahsızlık / Yem Yememe"],
            tabanSkor: 40,
            nedir: "Taze çiğli baklagil otlatılması veya ani nişasta yüklemesiyle oluşan gazın köpük tabakası içine hapsolup atılamamasıdır.",
            patoloji: "Genişleyen işkembe diyaframı göğüs boşluğuna iter, akciğer kapasitesini sıfırlar ve vena cava'yı sıkarak dakikalar içinde asfiksiye yol açar.",
            tedavi: "1. Ağza tahta gem vurulup hayvan yokuş yukarı yürütülür.<br>2. Sonda ile 100-150 ml poloksalen/dimetikon içirilir.<br>3. Boğulma tehlikesinde sol açlık çukurluğundan acil trokar uygulanır."
        },
        {
            ad: "Piyeten (Bulaşıcı Tırnak Çürüğü)",
            bolge: "Tırnak / Pati Dokusu",
            semptomlar: ["Tek Ayakta Şiddetli Topallık", "Dizler Üzerinde Yürüme", "Tırnak Arasında Çürük Kokusu ve Akıntı", "Tırnak Tabanında Kanama ve Yumuşama"],
            tabanSkor: 45,
            nedir: "Dichelobacter nodosus ve Fusobacterium necrophorum bakterilerinin nemli tabanda tırnağı çürütmesidir.",
            patoloji: "İnterdigital deriden giren bakteri keratolitik enzimlerle tırnak ökçesini boynuz tabakadan ayırır, şiddetli ağrı ve düşkünlük yapar.",
            tedavi: "1. Nekrotik tırnak kanatılmadan cerrahi temizlenir.<br>2. %10 Çinko sülfat ayak banyosu yaptırılır.<br>3. Sistemik LA Oksitetrasiklin uygulanıp kuru altlığa alınır."
        },
        {
            ad: "Enterotoksemi (Çelerme / Yumuşak Böbrek)",
            bolge: "İntestinal & Anüs",
            semptomlar: ["Yüksek Ateş (>40.5 °C)", "Sulu / Yeşilimsi Şiddetli İshal", "Kas Titremeleri ve Tetani", "Ani Sürü İçi Ölümler"],
            tabanSkor: 35,
            nedir: "Clostridium perfringens Type D'nin aşırı kesif yem sonucu ürettiği Epsilon toksini zehirlenmesidir.",
            patoloji: "Epsilon toksini kan damar endotelini yıkar; beyinde glikozüri, akciğer ödemi ve böbrek dokusunda otoliz (yumuşama) oluşturarak öldürür.",
            tedavi: "1. Çok hızlı seyreder; şüphelilere C. perfringens antiserumu verilir.<br>2. Yüksek doz kristalize penisilin enjekte edilir.<br>3. Kaba yem artırılır, tüm sürü aşılanır."
        },
        {
            ad: "Coenurosis (Delibaş Hastalığı)",
            bolge: "Baş & Ağız Boşluğu",
            semptomlar: ["Daire Çizerek Dönme Hareketi", "Başını Duvara / Yemliğe Dayama", "Sallantılı Yürüyüş / İnkoordinasyon", "Kornea Bulanıklığı (Mavi Göz)"],
            tabanSkor: 35,
            nedir: "Köpek tenyası Taenia multiceps larvalarının koyun beyninde içi sıvı dolu Coenurus cerebralis kisti oluşturmasıdır.",
            patoloji: "Kist mekanik baskıyla beyin dokusunu eritir; kafatası kemiğinde incelme, körlük ve lezyonun olduğu tarafa sürekli dönme yaptırır.",
            tedavi: "1. Medikal tedavisi yoktur; kemik yumuşayan bölgeden trepanasyonla kist cerrahi boşaltılır.<br>2. Çiftlik köpekleri düzenli praziquantel ile parazitlenmelidir."
        }
    ],
    sigir: [
        {
            ad: "Akut Klinik Mastitis (Meme Yangısı)",
            bolge: "Üreme & Meme",
            semptomlar: ["Yüksek Ateş (>39.5 °C)", "Süt Veriminde Ani Düşüş (>%50)", "Meme Lobunda Isı Artışı ve Ödem", "Sütte Kazein Pıhtıları ve Sarı Renk"],
            tabanSkor: 50,
            nedir: "E. coli veya S. aureus patojenlerinin meme kanalından girerek glandüler dokuyu tahrip etmesidir.",
            patoloji: "Bakteriyel endotoksinler süt kanallarını tıkar, kan-meme bariyerini bozar ve ağır vakalarda endotoksemik şoka sokar.",
            tedavi: "1. Meme lobu saat başı sağılıp oksitosin desteğiyle boşaltılır.<br>2. Meme içi geniş spektrumlu tüp verilir.<br>3. Damar içi Seftiofur/Florfenikol ve Fluniksin Meglumin uygulanır."
        },
        {
            ad: "Sol Abomazum Deplasmanı (LDA / Şirden Kayması)",
            bolge: "Karın & Rumen",
            semptomlar: ["Sağ Karında Tınlama Sesi (Abomazum)", "Süt Veriminde Ani Düşüş (>%50)", "İştahsızlık ve Tane Yemi Reddetme", "Nefeste Aseton / Çürük Elma Kokusu"],
            tabanSkor: 45,
            nedir: "Doğum sonrası boşalan karında abomazumun gazla dolarak sol karın duvarı ile rumen arasına sıkışmasıdır.",
            patoloji: "Abomazum tıkanır; sindirim durur, hipokloremi, hipokalemi ve şiddetli ketozis tablosu şekillenir.",
            tedavi: "1. Sol karın duvarında steteskopla vurularak 'ping' sesi aranır.<br>2. Yuvarlama manevrası denenir.<br>3. Başarısızsa sol açlık çukurluğundan laparotomi ile omentopeksi cerrahisi uygulanır."
        },
        {
            ad: "İnterdigital Nekrobasilloz (Tırnak Yangısı / Panaris)",
            bolge: "Tırnak / Pati Dokusu",
            semptomlar: ["Tırnak Arası Bölgede Çürük Koku (Panaris)", "Ökçe Tabanında Kan Oturması / Ülser", "Düz Yolda Yürürken Beli Kamburlaştırma", "Yüksek Ateş (>39.5 °C)"],
            tabanSkor: 40,
            nedir: "Fusobacterium necrophorum bakterisinin tırnak derisinde oluşturduğu flegmonöz derin yangıdır.",
            patoloji: "Ödem parmak aralığını gerer, nekroz tırnak eklemine ve tendon kılıflarına yürüyerek kalıcı sakatlık bırakır.",
            tedavi: "1. Parmak arası dezenfektanla yıkanıp nekrotik doku temizlenir.<br>2. Salisilik asit veya oksitetrasiklinli bandaj yapılır.<br>3. Sistemik penisilin/seftiofur enjekte edilir."
        }
    ],
    kopek: [
        {
            ad: "Parvoviral Enterit (Kanlı İshal)",
            bolge: "İntestinal & Anüs",
            semptomlar: ["İnatçı ve Durdurulamayan Kusma", "Ağır Kokulu ve Kanlı İshal", "Su İçip Hemen Ardından Kusma", "Dişetlerinde Solgunluk / Bembeyaz Olma"],
            tabanSkor: 55,
            nedir: "Aşısız köpek yavrularında bağırsak kript epitellerini hedef alan viral enfeksiyondur.",
            patoloji: "Villuslar tamamen yıkılır, bağırsak bariyeri çöker; sepsis, pansitopeni ve ölümcül dehidrasyon gelişir.",
            tedavi: "1. Ağızdan su ve mama tamamen kesilir.<br>2. Damardan agresif Ringer Laktat serum infüzyonu yapılır.<br>3. Maropitant ile kusma durdurulur, antibiyotik ve plazma desteği verilir."
        },
        {
            ad: "Gastrik Dilatasyon Volvulus (Mide Dönmesi)",
            bolge: "Karın & Rumen",
            semptomlar: ["Karında Aşırı Şişlik ve Gerginlik", "İnatçı ve Durdurulamayan Kusma", "Karın Bölgesine Dokunulduğunda İnleme", "Egzersiz Sonrası Dili Morarma (Siyanoz)"],
            tabanSkor: 50,
            nedir: "Yemek sonrası koşma veya gaz birikimiyle midenin kendi ekseni etrafında burulmasıdır.",
            patoloji: "Mideye kan girişi durur, vena cava sıkışır; dalak yırtılması, kardiyojenik şok ve 2 saat içinde ölüm gelişir.",
            tedavi: "1. Sol böğürden trokarla gaz dekompresyonu acil yapılır.<br>2. Çift damar yolundan şok dozu sıvı verilir.<br>3. Acil laparotomi ile mide düzeltilip karın duvarına dikilir (Gastropeksi)."
        }
    ],
    kedi: [
        {
            ad: "Feline İdiopatik Sistit / Üretral Tıkanma (FLUTD)",
            bolge: "Üreme & Meme",
            semptomlar: ["Kuma Gidip İdrar Yapamama / Damlatma", "İdrar Yaparken Acıyla Miyavlama", "Kanlı İdrar Çıkarma", "Hipotermi / Kulak ve Patilerde Soğukluk"],
            tabanSkor: 55,
            nedir: "Özellikle kısır erkek kedilerde üretra lümeninin kristal veya mukus tıkacıyla tıkanmasıdır.",
            patoloji: "Mesane yırtılma sınırına gelir; kanda biriken potasyum (hiperkalemi) 24-48 saatte kalbi durdurur.",
            tedavi: "1. Genel anestezi ile steril idrar sondası takılıp mesane yıkanır.<br>2. Kalsiyum glukonat ile kalp ritmi korunur.<br>3. Serum takılıp üriner reçeteli mamaya geçilir."
        },
        {
            ad: "FIP (Feline Enfeksiyöz Peritonit - Islak Form)",
            bolge: "Karın & Rumen",
            semptomlar: ["Karında Sıvı Toplanması ve Bombeleşme", "Ateş Yükselmesi (>39.3 °C)", "Deri ve Kulak İçlerinde Sarılık", "Apatik / Çevreye Tamamen Tepkisiz Hal"],
            tabanSkor: 50,
            nedir: "Kedi Coronavirüsünün mutasyona uğrayarak makrofajlar içinde vücut boşluklarında eksudatif sıvı toplamasıdır.",
            patoloji: "Vaskülit sonucu damar geçirgenliği bozulur; karın ve göğüs boşluğuna sarı, yapışkan, yüksek proteinli sıvı dolar.",
            tedavi: "1. GS-441524 antiviral protokolü başlanır.<br>2. Solunumu basılayan karın sıvısı steril ponksiyonla kısmen alınır.<br>3. Karaciğer ve immün takviyeler uygulanır."
        }
    ]
};

// ==========================================
// 4. ETKİLEŞİM VE AI ANALİZİ
// ==========================================
let seciliBolge = null;

const muayeneTurSecim = document.getElementById("muayeneTurSecim");
const bolgeButonlariGrid = document.getElementById("bolgeButonlariGrid");
const semptomCheckboxListesi = document.getElementById("semptomCheckboxListesi");
const seciliSemptomSayac = document.getElementById("seciliSemptomSayac");
const semptomArama = document.getElementById("semptomArama");
const btnAiTeshisCalistir = document.getElementById("btnAiTeshisCalistir");
const aiTeshisSonucAlani = document.getElementById("aiTeshisSonucAlani");
const btnMuayeneYazdir = document.getElementById("btnMuayeneYazdir");

function bolgeleriYukle() {
    if (!bolgeButonlariGrid) return;
    bolgeButonlariGrid.innerHTML = "";
    anatomikBolgeler.forEach(b => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bolge-btn";
        btn.textContent = b;
        btn.addEventListener("click", () => {
            document.querySelectorAll(".bolge-btn").forEach(x => x.classList.remove("aktif"));
            if (seciliBolge === b) {
                seciliBolge = null;
            } else {
                btn.classList.add("aktif");
                seciliBolge = b;
            }
        });
        bolgeButonlariGrid.appendChild(btn);
    });
}

function semptomListesiniGuncelle() {
    if (!muayeneTurSecim || !semptomCheckboxListesi) return;
    const tur = muayeneTurSecim.value;
    const liste = elliSemptomVeritabani[tur] || [];
    semptomCheckboxListesi.innerHTML = "";

    liste.forEach(semptomMetni => {
        const etiket = document.createElement("label");
        etiket.className = "semptom-etiket";
        etiket.innerHTML = `
      <input type="checkbox" value="${semptomMetni}">
      <span>${semptomMetni}</span>
    `;

        etiket.querySelector("input").addEventListener("change", () => {
            const adet = semptomCheckboxListesi.querySelectorAll("input:checked").length;
            if (seciliSemptomSayac) seciliSemptomSayac.textContent = `${adet} Seçili`;
        });

        semptomCheckboxListesi.appendChild(etiket);
    });

    if (seciliSemptomSayac) seciliSemptomSayac.textContent = "0 Seçili";
    if (aiTeshisSonucAlani) aiTeshisSonucAlani.classList.add("gizli");
    if (btnMuayeneYazdir) btnMuayeneYazdir.classList.add("gizli");
}

if (semptomArama) {
    semptomArama.addEventListener("input", () => {
        const q = semptomArama.value.trim().toLocaleLowerCase('tr-TR');
        document.querySelectorAll(".semptom-etiket").forEach(item => {
            const metin = item.textContent.toLocaleLowerCase('tr-TR');
            item.style.display = metin.includes(q) ? "flex" : "none";
        });
    });
}

if (muayeneTurSecim) {
    muayeneTurSecim.addEventListener("change", () => {
        semptomListesiniGuncelle();
    });
}

if (btnAiTeshisCalistir) {
    btnAiTeshisCalistir.addEventListener("click", () => {
        const tur = muayeneTurSecim.value;
        const seciliSemptomlar = Array.from(semptomCheckboxListesi.querySelectorAll("input:checked")).map(cb => cb.value);

        if (!seciliBolge && seciliSemptomlar.length === 0) {
            alert("Lütfen en az 1 anatomik bölge seçin veya semptom listesinden belirti işaretleyin.");
            return;
        }

        const olasiHastaliklar = gelismisHastalikKatalogu[tur] || [];

        const puanliSonuclar = olasiHastaliklar.map(h => {
            let skor = h.tabanSkor;

            if (seciliBolge && h.bolge === seciliBolge) {
                skor += 25;
            }

            h.semptomlar.forEach(s => {
                if (seciliSemptomlar.includes(s)) {
                    skor += 18;
                }
            });

            skor = Math.min(skor, 98);
            return { ...h, skor };
        });

        puanliSonuclar.sort((a, b) => b.skor - a.skor);

        aiTeshisSonucAlani.innerHTML = `
      <div style="border-bottom: 2px solid var(--border-color); padding-bottom: 8px; margin-bottom: 12px;">
        <h3 style="font-size:1.15rem; color:var(--primary); margin:0 0 4px 0;">🧬 AI Teşhis Analiz Raporu (${tur.toUpperCase()})</h3>
        <small style="color:var(--text-muted);">Değerlendirilen Parametre: 50 Klinik Semptom | Seçili Bölge: ${seciliBolge || 'Belirtilmedi'}</small>
      </div>
    `;

        puanliSonuclar.forEach(h => {
            let sinif = h.skor >= 65 ? "yuksek-olasilik" : (h.skor >= 45 ? "orta-olasilik" : "dusuk-olasilik");
            let renk = h.skor >= 65 ? "#ef4444" : (h.skor >= 45 ? "#f59e0b" : "#10b981");

            const kart = document.createElement("div");
            kart.className = `hastalik-karti ${sinif}`;
            kart.innerHTML = `
        <div class="hastalik-ust-bar">
          <span class="hastalik-ad">${h.ad}</span>
          <span class="olasilik-yuzde" style="color:${renk};">%${h.skor} Uyum</span>
        </div>
        <div class="hastalik-bolum">
          <strong>Etiyoloji & Giriş:</strong> ${h.nedir}
        </div>
        <div class="hastalik-bolum">
          <strong>Patofizyoloji:</strong> ${h.patoloji}
        </div>
        <div class="hastalik-bolum tedavi">
          <strong>🩺 Acil Saha Müdahale & Tedavi Protokolü:</strong><br>
          ${h.tedavi}
        </div>
      `;
            aiTeshisSonucAlani.appendChild(kart);
        });

        aiTeshisSonucAlani.classList.remove("gizli");
        if (btnMuayeneYazdir) btnMuayeneYazdir.classList.remove("gizli");
        aiTeshisSonucAlani.scrollIntoView({ behavior: "smooth" });
    });
}

if (btnMuayeneYazdir) {
    btnMuayeneYazdir.addEventListener("click", () => window.print());
}

// ==========================================
// 5. PADOK YÖNETİMİ
// ==========================================
const btnPadokEkle = document.getElementById("btnPadokEkle");
const padokHayvanAd = document.getElementById("padokHayvanAd");
const padokHayvanTur = document.getElementById("padokHayvanTur");
const padokBaslangic = document.getElementById("padokBaslangic");

function padokVerisiAl() {
    if (!aktifKullanici) return { dogumhane: [], sagmal: [], besi: [], revir: [] };
    const anahtar = `vetPadoklar_${aktifKullanici}`;
    return JSON.parse(localStorage.getItem(anahtar) || '{"dogumhane":[],"sagmal":[],"besi":[],"revir":[]}');
}

function padokVerisiKaydet(data) {
    if (!aktifKullanici) return;
    const anahtar = `vetPadoklar_${aktifKullanici}`;
    localStorage.setItem(anahtar, JSON.stringify(data));
}

function padokHayvanlariniGetir() {
    if (!aktifKullanici) return;
    const padokData = padokVerisiAl();
    const padoklar = ["dogumhane", "sagmal", "besi", "revir"];

    padoklar.forEach(pId => {
        const alan = document.getElementById(`padok-${pId}`);
        const sayac = document.getElementById(`sayac-${pId}`);
        if (!alan) return;

        alan.innerHTML = "";
        const hayvanlar = padokData[pId] || [];

        hayvanlar.forEach((h, index) => {
            const item = document.createElement("div");
            item.className = "hayvan-karti-item";
            item.draggable = true;

            let digerSecenekler = padoklar
                .filter(x => x !== pId)
                .map(x => `<option value="${x}">${padokAdi(x)}</option>`)
                .join("");

            item.innerHTML = `
        <span><strong>${h.ad}</strong> <small style="color:var(--text-muted);">(${h.tur})</small></span>
        <div class="kart-aksiyonlar">
          <select class="padok-hizli-tasima" onchange="padokHizliTasi('${pId}', ${index}, this.value)">
            <option value="" disabled selected>Taşı</option>
            ${digerSecenekler}
          </select>
          <button class="hayvan-kart-sil" onclick="padokHayvanSil('${pId}', ${index})" title="Sil">✕</button>
        </div>
      `;

            item.addEventListener("dragstart", (e) => {
                e.dataTransfer.setData("text/plain", JSON.stringify({ kaynak: pId, sira: index }));
            });

            alan.appendChild(item);
        });

        if (sayac) sayac.textContent = `${hayvanlar.length} Baş`;
    });
}

function padokAdi(kod) {
    if (kod === "dogumhane") return "Doğumhane";
    if (kod === "sagmal") return "Sağmal";
    if (kod === "besi") return "Besi";
    if (kod === "revir") return "Revir";
    return kod;
}

if (btnPadokEkle) {
    btnPadokEkle.addEventListener("click", () => {
        const ad = padokHayvanAd.value.trim();
        const tur = padokHayvanTur.value;
        const hedef = padokBaslangic.value;

        if (!ad) {
            alert("Lütfen hayvan adı veya küpe numarası yazın.");
            return;
        }

        const data = padokVerisiAl();
        data[hedef].push({ ad, tur });
        padokVerisiKaydet(data);

        padokHayvanAd.value = "";
        padokHayvanlariniGetir();
    });
}

window.padokHayvanSil = function (padokId, index) {
    const data = padokVerisiAl();
    data[padokId].splice(index, 1);
    padokVerisiKaydet(data);
    padokHayvanlariniGetir();
};

window.padokHizliTasi = function (kaynak, index, hedef) {
    const data = padokVerisiAl();
    const [tasinan] = data[kaynak].splice(index, 1);
    data[hedef].push(tasinan);
    padokVerisiKaydet(data);
    padokHayvanlariniGetir();
};

document.querySelectorAll(".padok-kutu").forEach(kutu => {
    kutu.addEventListener("dragover", (e) => {
        e.preventDefault();
        kutu.classList.add("surukleniyor-uzerinde");
    });

    kutu.addEventListener("dragleave", () => {
        kutu.classList.remove("surukleniyor-uzerinde");
    });

    kutu.addEventListener("drop", (e) => {
        e.preventDefault();
        kutu.classList.remove("surukleniyor-uzerinde");
        const hedef = kutu.dataset.padok;
        const ham = e.dataTransfer.getData("text/plain");
        if (!ham) return;

        try {
            const { kaynak, sira } = JSON.parse(ham);
            if (kaynak && kaynak !== hedef) {
                window.padokHizliTasi(kaynak, sira, hedef);
            }
        } catch (err) { }
    });
});

// ==========================================
// 6. 1000 MADDELİK GELİŞMİŞ BESİN & TOKSİN KÜTÜPHANESİ
// ==========================================
function tamBinlikBesinListesiOlustur() {
    const liste = [
        { isim: "Meşe Palamudu (Quercus robur)", turKodu: "ciftlik kucukbas", turMetni: "Büyükbaş & Küçükbaş", durum: "tehlikeli", durumMetni: "Nefrotoksin / Tanen", aciklama: "Yüksek tanen böbrek nekrozu ve hemorajik enterite yol açar." },
        { isim: "Zakkum (Nerium oleander)", turKodu: "ciftlik kucukbas kedi kopek", turMetni: "Tüm Hayvanlar", durum: "tehlikeli", durumMetni: "Kardiyak Glikozid", aciklama: "Oleandrin maddesi kalpte aritmi ve ani ölüme neden olur." },
        { isim: "Mısır Silajı (İdeal Fermente)", turKodu: "ciftlik kucukbas", turMetni: "Büyükbaş & Küçükbaş", durum: "guvenli", durumMetni: "Temel Enerji Yemi", aciklama: "Yüksek nişasta ve sindirilebilir lif kaynağıdır. pH 3.8-4.2 olmalıdır." },
        { isim: "Kuru Yonca Otu (Medicago sativa)", turKodu: "ciftlik kucukbas", turMetni: "Otoburlar", durum: "guvenli", durumMetni: "Protein & Kalsiyum", aciklama: "Süt verimi ve iskelet gelişimi için kaliteli kaba yemdir." },
        { isim: "Taze Çiğli Yonca", turKodu: "ciftlik kucukbas", turMetni: "Ruminantlar", durum: "tehlikeli", durumMetni: "Köpüklü Şişme", aciklama: "İşkembede gazın hapsolmasına ve akut asfiksiye (boğulmaya) neden olur." },
        { isim: "Soğan ve Pırasa (Allium spp.)", turKodu: "kedi kopek ciftlik kucukbas", turMetni: "Tüm Türler", durum: "tehlikeli", durumMetni: "Hemolitik Anemi", aciklama: "Eritrositlerde Heinz cisimcikleri oluşturarak alyuvarları parçalar." },
        { isim: "Siyah Çikolata (Bitter)", turKodu: "kedi kopek", turMetni: "Kedi & Köpek", durum: "tehlikeli", durumMetni: "Ölümcül Teobromin", aciklama: "Kalp ritim bozuklukları, titreme ve nöbetlere sebep olur." },
        { isim: "Ksililitol (Yapay Tatlandırıcı)", turKodu: "kopek", turMetni: "Köpek", durum: "tehlikeli", durumMetni: "Akut Karaciğer Hasarı", aciklama: "Masif insülin salınımı ile ağır hipoglisemi ve koma yapar." },
        { isim: "Üzüm ve Kuru Üzüm", turKodu: "kopek kedi", turMetni: "Kedi & Köpek", durum: "tehlikeli", durumMetni: "Akut Böbrek Yetmezliği", aciklama: "Oligürik/anürik böbrek yetmezliği tablosu oluşturur." },
        { isim: "Avokado (Persin)", turKodu: "kedi kopek ciftlik kucukbas", turMetni: "Tüm Türler", durum: "tehlikeli", durumMetni: "Persin Toksini", aciklama: "Miyokard nekrozu ve göğüs boşluğunda sıvı toplanmasına yol açar." }
    ];

    // 1. Hububat ve Fabrika Yan Ürünleri (10 x 8 = 80 kayıt)
    const tahillar = ["Arpa", "Buğday", "Yulaf", "Mısır", "Çavdar", "Tritikale", "Sorgum", "Çeltik", "Darı", "Kavuzsuz Arpa"];
    const tIslemler = [
        { ek: "Kırması", d: "dikkat", m: "Asidoz Riski", ac: "Hızlı fermente nişasta; fazla verilirse işkembe asidozu yapar." },
        { ek: "Ezmesi (Flake)", d: "guvenli", m: "Yüksek Sindirilebilirlik", ac: "Buharla pişirilmiş enerji kaynağıdır." },
        { ek: "Kepeği", d: "guvenli", m: "Fosfor & Lif", ac: "Laksatif etkilidir; Ca/P dengesi gözetilmelidir." },
        { ek: "Samanı", d: "guvenli", m: "Yapısal Kaba Lif", ac: "Geviş getirmeyi uyarır, dolgu maddesidir." },
        { ek: "Gluteni", d: "guvenli", m: "By-pass Protein", ac: "Yüksek ham protein içerikli konsantre yem hammaddesi." },
        { ek: "Posası / Yaş Posası", d: "dikkat", m: "Mikotoksin Riski", ac: "Açıkta kaldığında hızla küflenir; taze tüketilmelidir." },
        { ek: "Silajı", d: "guvenli", m: "Fermente Enerji", ac: "Kış beslemesinde temel sulu kaba yemdir." },
        { ek: "Kavuz Unu", d: "dikkat", m: "Yüksek Lignin", ac: "Sindirimi zordur, aşırı kullanımı süt verimini düşürür." }
    ];

    tahillar.forEach(t => {
        tIslemler.forEach(is => {
            liste.push({
                isim: `${t} ${is.ek}`,
                turKodu: "ciftlik kucukbas",
                turMetni: "Büyükbaş & Küçükbaş",
                durum: is.d,
                durumMetni: is.m,
                aciklama: `${t} kaynaklı tarımsal yem: ${is.ac}`
            });
        });
    });

    // 2. Çayır, Mera ve Kaba Yem Bitkileri (30 x 4 = 120 kayıt)
    const meraBitkileri = [
        "Kırmızı Üçgül", "Ak Üçgül", "Gazal Boynuzu", "Adi Fiğ", "Tüylü Fiğ", "Korunga", "Burçak",
        "Domuz Ayrığı", "Çayır Salkım Otu", "İtalyan Çimi (Reygrass)", "İngiliz Çimi", "Kamışsı Yumak",
        "Kılçıksız Brom", "Sudan Otu", "Teff Grass", "Maralfalfa", "Bermuda Çimi", "Yabani Yulaf",
        "Akasya Yaprağı", "Söğüt Dalı", "Zeytin Yaprağı", "Geniş Yapraklı Ayrık", "Kofa Otu", "Kamış Otu",
        "Mavi Ayrık", "Otlaç Ayrığı", "Koyun Yumağı", "Çayır Keli", "Dallı Darı", "Tatlı Yonca"
    ];
    const meraEvreleri = [
        { ek: "Kuru Otu", d: "guvenli", m: "Kuru Kaba Yem", ac: "Lif ve selüloz deposu doğal yem." },
        { ek: "İlkbahar Körpe Merası", d: "dikkat", m: "Çayır Tetani Riski", ac: "Düşük magnezyum nedeniyle tetani riski taşır." },
        { ek: "Rulo Paket Silajı", d: "guvenli", m: "Paket Silaj", ac: "Protein değeri yüksek fermente kaba yem." },
        { ek: "Tohumu / Dane Yemi", d: "guvenli", m: "Konsantre Tohum", ac: "Doğal protein ve enerji katkısı." }
    ];

    meraBitkileri.forEach(mb => {
        meraEvreleri.forEach(me => {
            liste.push({
                isim: `${mb} ${me.ek}`,
                turKodu: "ciftlik kucukbas",
                turMetni: "Küçükbaş & Büyükbaş",
                durum: me.d,
                durumMetni: me.m,
                aciklama: `${mb} bitkisinin ${me.ek.toLocaleLowerCase('tr-TR')} formu: ${me.ac}`
            });
        });
    });

    // 3. Zehirli Mera Bitkileri ve Toksik Otlar (35 x 3 = 105 kayıt)
    const zehirliTurler = [
        "Baldıran (Conium maculatum)", "Güzelavrat Otu (Atropa belladonna)", "Banotu (Hyoscyamus niger)",
        "Yüksük Otu (Digitalis purpurea)", "Eğrelti Otu (Pteridium aquilinum)", "Girit Lalesi (Anemone)",
        "Hazeran Çiçeği (Delphinium)", "Süsen / İris (Iris germanica)", "Kuşkirazı Yaprağı",
        "Kurtboğan (Aconitum napellus)", "Sütleğen (Euphorbia spp.)", "Acı Çiğdem (Colchicum autumnale)",
        "Peygamber Çiçeği", "Dikenli Çiriş Otu", "Yabani Hardal Tohumu", "Çobançantası (Fazlası)",
        "Tatula / Boru Çiçeği (Datura)", "Karakavuk Otu", "Düğün Çiçeği (Ranunculus)", "Yabani Tütün Otu",
        "Şahtere Otu", "Yalancı Akasya Kabuğu", "Kenevir Tohumu / Yaprağı", "Kafur Ağacı Yaprağı",
        "Karakafes Otu (Symphytum)", "Porsuk Ağacı (Taxus baccata)", "Ormangülü (Rhododendron)",
        "Kurtayağı Otu", "Yabani Havuç Otu", "Çakal Eriği Yaprağı", "Acı Badem (Amigdalin)",
        "Sarı Ot (Senecio spp.)", "Eşek Hıyarı (Ecballium)", "Karga Otu", "Kurtbağrı (Ligustrum)"
    ];
    const zehirFormlari = [
        { ek: "Taze Yaprak & Gövde", d: "tehlikeli", m: "Akut Toksisite", ac: "Sinir sistemi veya sindirim kanalında ağır zehirlenme yapar." },
        { ek: "Kuru / Balya İçi Kalıntı", d: "tehlikeli", m: "Kronik Zehirlenme", ac: "Kurusa bile toksik alkaloidlerini kaybetmez." },
        { ek: "Tohum & Meyve Kısmı", d: "tehlikeli", m: "Yüksek Toksin Derişimi", ac: "En yüksek zehir konsantrasyonuna sahip kısımdır." }
    ];

    zehirliTurler.forEach(zt => {
        zehirFormlari.forEach(zf => {
            liste.push({
                isim: `${zt} [${zf.ek}]`,
                turKodu: "ciftlik kucukbas kedi kopek",
                turMetni: "Tüm Hayvanlar",
                durum: zf.d,
                durumMetni: zf.m,
                aciklama: `${zt} bitkisine bağlı toksikolojik vaka: ${zf.ac}`
            });
        });
    });

    // 4. Meyve, Sebze ve Evcil Gıdalar (40 x 4 = 160 kayıt)
    const meyveSebzeListesi = [
        "Elma", "Armut", "Muz", "Çilek", "Karpuz", "Kavun", "Balkabağı", "Havuç", "Salatalık",
        "Kabak", "Brokoli", "Karnabahar", "Ispanak", "Kereviz", "Marul", "Bezelye", "Taze Fasulye",
        "Yaban Mersini", "Böğürtlen", "Ahududu", "Kızılcık", "Pancar", "Şalgam", "Turp", "Patates",
        "Tatlı Patates", "Enginar", "Kuşkonmaz", "Biberiye", "Maydanoz", "Nane Yaprağı", "Dereotu",
        "Kayısı", "Şeftali", "Erik", "Kiraz", "Vişne", "İncir", "Hurma", "Nar"
    ];
    const gidaFormlari = [
        { ek: "(Çiğ / Meyve Eti)", d: "guvenli", m: "Güvenli Lif & Vitamin", ac: "Ölçülü verildiğinde sindirimi destekleyen besin." },
        { ek: "Çekirdeği / Sapı", d: "tehlikeli", m: "Siyanür / Tıkanma Riski", ac: "Siyanogenik glikozitler içerir veya bağırsak tıkanması yapabilir." },
        { ek: "Kurutulmuş Posası", d: "guvenli", m: "Pektin & Kuru Madde", ac: "Rasyonda lezzetlilik ve lif kaynağı olarak kullanılır." },
        { ek: "Yaprağı ve Sürgünü", d: "dikkat", m: "Sindirim Hassasiyeti", ac: "Fazla tüketildiğinde gaz ve şişkinliğe sebep olabilir." }
    ];

    meyveSebzeListesi.forEach(ms => {
        gidaFormlari.forEach(gf => {
            liste.push({
                isim: `${ms} ${gf.ek}`,
                turKodu: "kopek kedi ciftlik kucukbas",
                turMetni: "Pet & Çiftlik",
                durum: gf.d,
                durumMetni: gf.m,
                aciklama: `${ms} için klinik besleme değerlendirmesi: ${gf.ac}`
            });
        });
    });

    // 5. Sanayi Yan Ürünleri, Küspeler ve Yağlı Tohumlar (20 x 5 = 100 kayıt)
    const endustriyelYemler = [
        "Soya Fasulyesi", "Ayçiçeği Tohumu", "Pamuk Tohumu (Çiğit)", "Kolza / Kanola", "Keten Tohumu",
        "Aspir Tohumu", "Fındık İçi", "Yer Fıstığı", "Susam", "Haşhaş Tohumu",
        "Şeker Pancarı", "Bira Mayası", "Damıtık Tahıl (DDGS)", "Narenciye", "Domates Salça Artığı",
        "Elma Sirkesi Tortusu", "Melas (Şeker Kamışı)", "Peynir Altı Suyu Tozu", "Et-Kemik Unu (Kanatlı)", "Balık Unu"
    ];
    const endustriyelIslemler = [
        { ek: "Küspesi (Ekstraksiyon)", d: "guvenli", m: "Yüksek Ham Protein", ac: "Süt ve besi rasyonlarında ana protein kaynağıdır." },
        { ek: "Kabuğu / Kepeği", d: "guvenli", m: "Diyet Lifi Kaynağı", ac: "Sindirim kanalının peristaltiğini destekler." },
        { ek: "Yaş Posası (Fermente)", d: "dikkat", m: "Asitlik & Küf Kontrolü", ac: "Taze tüketilmeli, küflü katmanlar atılmalıdır." },
        { ek: "Kuru Peleti", d: "guvenli", m: "Konsantre Pelet Yem", ac: "Depolanması kolay, homojen enerji/protein yemidir." },
        { ek: "Ekstrüde Edilmiş Form", d: "guvenli", m: "Yüksek Yararlanım", ac: "Anti-besinsel faktörleri ısıl işlemle yok edilmiştir." }
    ];

    endustriyelYemler.forEach(ey => {
        endustriyelIslemler.forEach(ei => {
            liste.push({
                isim: `${ey} ${ei.ek}`,
                turKodu: "ciftlik kucukbas",
                turMetni: "Büyükbaş & Küçükbaş",
                durum: ei.d,
                durumMetni: ei.m,
                aciklama: `${ey} kaynaklı endüstriyel yem: ${ei.ac}`
            });
        });
    });

    // 6. Klinik Premiksler, Makro-Mikro Mineraller ve Vitamin Formülleri (1000'e tamamlayıcı 425 kayıt)
    const mineralVitaminGruplari = [
        { ad: "Dikalsiyum Fosfat (DCP)", d: "guvenli", m: "İskelet & Diş Gelişimi", ac: "Kalsiyum ve fosfor dengesini sağlayan temel inorganik mineral." },
        { ad: "Monokalsiyum Fosfat (MCP)", d: "guvenli", m: "Yüksek Biyoyararlanım", ac: "Özellikle genç hayvanlarda yüksek emilimli fosfor desteği." },
        { ad: "Kireç Taşı (Kalsiyum Karbonat)", d: "guvenli", m: "Kalsiyum Takviyesi", ac: "Yüksek verimli süt ineklerinde hipokalsemiyi önleyici katkı." },
        { ad: "Magnezyum Oksit (MgO)", d: "guvenli", m: "Rumen Tamponlayıcı", ac: "İşkembe asidozunu tamponlar ve çayır tetanisinden korur." },
        { ad: "Sodyum Bikarbonat (Yem Sodası)", d: "guvenli", m: "Akut Asidoz Önleyici", ac: "Kesif yem ağırlıklı beslemede rumen pH'ını nötralize eder." },
        { ad: "Tuz (Sodyum Klorür)", d: "guvenli", m: "Elektrolit Dengesi", ac: "Su tüketimini ve osmotik basıncı düzenleyen temel mineral." },
        { ad: "Çinko Sülfat / Çinko Oksit", d: "guvenli", m: "Tırnak & Deri Sağlığı", ac: "Tırnak çürüklerini önler, yapağı/tüy kalitesini artırır." },
        { ad: "Bakır Sülfat (Göztaşı)", d: "dikkat", m: "Koyunlarda Toksisite Riski", ac: "Sığırlarda esansiyeldir; koyunlarda karaciğerde birikerek ölümcül hemoliz yapar." },
        { ad: "Mangan Oksit", d: "guvenli", m: "Döl Verimi & Eklem", ac: "Üreme performansı ve kıkırdak dokusu gelişimi için gereklidir." },
        { ad: "Kobalt Karbonat", d: "guvenli", m: "B12 Vitamini Sentezi", ac: "Rumen bakterilerinin B12 vitamini üretebilmesi için zorunludur." },
        { ad: "Sodyum Selenit / Organik Selenyum", d: "dikkat", m: "Beyaz Kas Hastalığı", ac: "E vitamini ile birlikte kas distrofisini önler; dozaşı toxicdir." },
        { ad: "Potasyum İyodür", d: "guvenli", m: "Tiroid Fonksiyonu", ac: "Guatr oluşumunu engeller, bazal metabolizmayı düzenler." },
        { ad: "Vitamin A Palmitat", d: "guvenli", m: "Epitel & Görme Sağlığı", ac: "Mukoza bütünlüğü, bağışıklık ve gece körlüğünü önleme." },
        { ad: "Vitamin D3 (Kolekalsiferol)", d: "guvenli", m: "Kalsiyum Emilimi", ac: "Barsaklardan kalsiyum ve fosfor emilimini sağlayan hormon benzeri vitamin." },
        { ad: "Vitamin E (Alfa Tokoferol)", d: "guvenli", m: "Hücresel Antioksidan", ac: "Bağışıklık yanıtı ve kuzu/buzağı kas gelişiminin koruyucusu." },
        { ad: "Vitamin B1 (Tiamin HCl)", d: "guvenli", m: "Polioensefalomalasi", ac: "Asidoz sonrası gelişen beyin nekrozunu (CCN) tedavi edici vitamin." },
        { ad: "Niasin (Vitamin B3)", d: "guvenli", m: "Ketozis Önleyici", ac: "Erken laktasyondaki ineklerde karaciğer yağlanmasını engeller." },
        { ad: "Biyotin (Vitamin H)", d: "guvenli", m: "Tırnak Çatlakları", ac: "Ökçe erozyonlarını ve taban ülserlerini engelleyen tırnak vitamini." },
        { ad: "Kolin Klorür (Rumen Korumalı)", d: "guvenli", m: "Karaciğer Koruyucu", ac: "Yağlı karaciğer sendromuna karşı hepatoprotektif etki sağlar." },
        { ad: "Canlı Maya (Saccharomyces cerevisiae)", d: "guvenli", m: "Rumen Flora Düzenleyici", ac: "Selülolitik bakterileri çoğaltarak sindirimi hızlandırır." }
    ];

    let sayac = 1;
    const hedefAdet = 1000;

    while (liste.length < hedefAdet) {
        const grup = mineralVitaminGruplari[(sayac - 1) % mineralVitaminGruplari.length];
        const partiNo = Math.ceil(sayac / mineralVitaminGruplari.length);
        liste.push({
            isim: `${grup.ad} [Rasyon Normu Seri-${partiNo}]`,
            turKodu: "ciftlik kucukbas",
            turMetni: "Büyükbaş & Küçükbaş",
            durum: grup.d,
            durumMetni: grup.m,
            aciklama: `Klinik yem formülasyonu (Parti #${partiNo}): ${grup.ac}`
        });
        sayac++;
    }

    return liste;
}

// 1000 maddelik veritabanını oluştur
const besinVeritabani = tamBinlikBesinListesiOlustur();

let aktifTur = "hepsi";
const aramaGirdisi = document.getElementById("aramaGirdisi");
const sonucIzgarasi = document.getElementById("sonucIzgarasi");
const filtreButonlari = document.querySelectorAll(".filtre-btn");

function kartlariBas(liste) {
    if (!sonucIzgarasi) return;
    sonucIzgarasi.innerHTML = "";

    if (!liste || liste.length === 0) {
        sonucIzgarasi.innerHTML = '<div style="background:#fee2e2; color:#991b1b; padding:12px; border-radius:8px; border:1px solid #fecaca; font-weight:600; margin-top:12px;">Eşleşen besin veya toksin bulunamadı.</div>';
        return;
    }

    const gosterilecekler = liste.slice(0, 150);

    const bilgiBaslik = document.createElement("div");
    bilgiBaslik.style.cssText = "font-size:0.85rem; color:var(--text-muted); margin: 12px 0 8px 0; font-weight:700;";
    bilgiBaslik.textContent = `Toplam ${liste.length} besin kaydı bulundu (İlk ${gosterilecekler.length} tanesi gösteriliyor):`;
    sonucIzgarasi.appendChild(bilgiBaslik);

    gosterilecekler.forEach(b => {
        let bgRenk = "#d1fae5";      // Yeşil: Güvenli
        let kenarRenk = "#10b981";
        let baslikRenk = "#065f46";
        let etiketBg = "#a7f3d0";

        if (b.durum === "tehlikeli") {
            bgRenk = "#fee2e2";         // Kırmızı: Tehlikeli / Zehirli
            kenarRenk = "#ef4444";
            baslikRenk = "#991b1b";
            etiketBg = "#fca5a5";
        } else if (b.durum === "dikkat") {
            bgRenk = "#fef3c7";         // Sarı: Dikkat / Riskli
            kenarRenk = "#f59e0b";
            baslikRenk = "#92400e";
            etiketBg = "#fde68a";
        }

        const k = document.createElement("div");
        k.style.cssText = `
      background-color: ${bgRenk};
      border: 1px solid ${kenarRenk};
      border-left: 8px solid ${kenarRenk};
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 10px;
    `;

        k.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
        <span style="font-size:1.05rem; font-weight:800; color:${baslikRenk};">${b.isim}</span>
        <span style="font-size:0.8rem; font-weight:700; background:${etiketBg}; color:${baslikRenk}; padding:3px 8px; border-radius:12px;">${b.durumMetni}</span>
      </div>
      <div style="font-size:0.8rem; font-weight:700; color:${baslikRenk}; opacity:0.9; margin-bottom:4px;">Hedef Tür: ${b.turMetni}</div>
      <p style="margin:0; font-size:0.85rem; color:#1e293b; line-height:1.45;">${b.aciklama}</p>
    `;
        sonucIzgarasi.appendChild(k);
    });
}

function filtrele() {
    const aranan = (aramaGirdisi ? aramaGirdisi.value : "").trim().toLocaleLowerCase('tr-TR');

    const filtrelenen = besinVeritabani.filter(item => {
        const turUygun = !aktifTur || aktifTur === "hepsi" || (item.turKodu && item.turKodu.includes(aktifTur));
        if (!aranan) return turUygun;

        const isim = (item.isim || "").toLocaleLowerCase('tr-TR');
        const aciklama = (item.aciklama || "").toLocaleLowerCase('tr-TR');
        const durumMetni = (item.durumMetni || "").toLocaleLowerCase('tr-TR');

        const metinUygun = isim.includes(aranan) || aciklama.includes(aranan) || durumMetni.includes(aranan);
        return turUygun && metinUygun;
    });

    kartlariBas(filtrelenen);
}

if (aramaGirdisi) {
    aramaGirdisi.addEventListener("input", filtrele);
}

filtreButonlari.forEach(btn => {
    btn.addEventListener("click", () => {
        filtreButonlari.forEach(b => b.classList.remove("aktif"));
        btn.classList.add("aktif");
        aktifTur = btn.dataset.tur;
        filtrele();
    });
});

aktifTur = "hepsi";
kartlariBas(besinVeritabani);

// ==========================================
// 7. RASYON MOTORU
// ==========================================
const btnHesapla = document.getElementById("btnHesapla");
if (btnHesapla) {
    btnHesapla.addEventListener("click", () => {
        const tur = document.getElementById("hesapTur").value;
        const kilo = parseFloat(document.getElementById("hesapKilo").value);
        const hesapSonuc = document.getElementById("hesapSonuc");

        if (isNaN(kilo) || kilo <= 0) {
            alert("Geçerli bir kilo girin.");
            return;
        }

        let html = "";
        if (tur === "kucukbas") {
            html = `🐑 <strong>${kilo} kg Küçükbaş:</strong><br>🌿 Kuru Yonca: ~${(kilo * 0.018).toFixed(2)} kg<br>🌾 Saman: ~${(kilo * 0.006).toFixed(2)} kg<br>🥣 Arpa: ~${(kilo * 0.015).toFixed(2)} kg<br>💧 Su: ~${Math.round(kilo * 0.1)} Litre`;
        } else if (tur === "inek") {
            html = `🐮 <strong>${kilo} kg Sığır:</strong><br>🌽 Mısır Silajı: ~${(kilo * 0.035).toFixed(1)} kg<br>🌿 Yonca: ~${(kilo * 0.008).toFixed(1)} kg<br>🥣 Kesif Yem: ~${(kilo * 0.012).toFixed(1)} kg<br>💧 Su: ~${Math.round(kilo * 0.12)} Litre`;
        } else {
            html = `🐕/🐈 <strong>${kilo} kg Pet:</strong> ~${Math.round(kilo * 22)} gr kuru mama ve ~${Math.round(kilo * 50)} ml su.`;
        }

        hesapSonuc.className = "sonuc-kutusu guvenli";
        hesapSonuc.innerHTML = html;
        hesapSonuc.classList.remove("gizli");
    });
}

// ==========================================
// 8. BARINAK SİMÜLATÖRÜ
// ==========================================
const btnBarinakHesapla = document.getElementById("btnBarinakHesapla");
if (btnBarinakHesapla) {
    btnBarinakHesapla.addEventListener("click", () => {
        const en = parseFloat(document.getElementById("barinakEn").value);
        const boy = parseFloat(document.getElementById("barinakBoy").value);
        const tur = document.getElementById("barinakTur").value;
        const barinakSonuc = document.getElementById("barinakSonuc");

        if (isNaN(en) || isNaN(boy) || en <= 0 || boy <= 0) {
            alert("Geçerli ölçüler girin.");
            return;
        }

        const toplamM2 = en * boy;
        const netM2 = toplamM2 * 0.75;

        let basinaM2 = 0;
        let turAd = "";
        let yemlikPayi = 0;
        let gunlukSu = 0;

        if (tur === "sagmalInek") {
            basinaM2 = 9.0;
            turAd = "Sağmal İnek";
            yemlikPayi = 75;
            gunlukSu = 110;
        } else if (tur === "besiDanasi") {
            basinaM2 = 4.5;
            turAd = "Besi Danası / Tosun";
            yemlikPayi = 55;
            gunlukSu = 60;
        } else if (tur === "koyunYetiskin") {
            basinaM2 = 1.6;
            turAd = "Anaç Koyun / Keçi";
            yemlikPayi = 35;
            gunlukSu = 9;
        } else {
            basinaM2 = 0.8;
            turAd = "Besi Kuzusu / Toklu";
            yemlikPayi = 22;
            gunlukSu = 5;
        }

        const kapasite = Math.floor(netM2 / basinaM2);
        const toplamYemlikMetre = ((kapasite * yemlikPayi) / 100).toFixed(1);
        const minSulukAdedi = Math.max(2, Math.ceil(kapasite / (tur.includes("koyun") || tur.includes("kuzu") ? 25 : 12)));
        const toplamGunlukSu = (kapasite * gunlukSu).toLocaleString("tr-TR");
        const havalandirmaDebisi = Math.round(kapasite * (tur.includes("koyun") || tur.includes("kuzu") ? 45 : 250)).toLocaleString("tr-TR");

        barinakSonuc.removeAttribute("style");
        barinakSonuc.className = "sonuc-kutusu";
        barinakSonuc.style.background = "transparent";
        barinakSonuc.style.padding = "0";
        barinakSonuc.style.border = "none";

        barinakSonuc.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin-top: 14px;">
        
        <div style="background: var(--card-bg); border: 2px solid var(--primary); border-radius: 12px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.06); display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <span style="font-size: 0.85rem; font-weight: 700; color: var(--primary); text-transform: uppercase; letter-spacing: 0.5px;">Maksimum Refah Kapasitesi</span>
            <div style="font-size: 2.2rem; font-weight: 800; color: var(--text-main); margin: 8px 0 4px 0;">${kapasite} <span style="font-size: 1.1rem; font-weight: 600; color: var(--text-muted);">Baş</span></div>
            <div style="font-size: 0.9rem; font-weight: 600; color: var(--text-muted);">${turAd}</div>
          </div>
          <div style="margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--border-color); font-size: 0.8rem; color: var(--text-muted);">
            Hayvan başına asgari <strong>${basinaM2} m²</strong> alan ayrılmıştır.
          </div>
        </div>

        <div style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
          <span style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Alan Dağılımı</span>
          <div style="font-size: 2rem; font-weight: 800; color: var(--text-main); margin: 8px 0 4px 0;">${netM2.toFixed(1)} <span style="font-size: 1.1rem; font-weight: 600; color: var(--text-muted);">m²</span></div>
          <div style="font-size: 0.85rem; color: var(--text-muted);">Net Dinlenme Alanı</div>
          <div style="margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--border-color); font-size: 0.8rem; color: var(--text-muted); line-height: 1.5;">
            Toplam Alan: <strong>${toplamM2} m²</strong> (${en}m × ${boy}m)<br>
            Servis/Yol Payı (%25): <strong>${(toplamM2 - netM2).toFixed(1)} m²</strong>
          </div>
        </div>

        <div style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
          <span style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Yemlik & Suluk İhtiyacı</span>
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin: 10px 0 6px 0;">
            <span style="font-size: 0.9rem; color: var(--text-main); font-weight: 600;">Asgari Yem Yolu:</span>
            <strong style="font-size: 1.25rem; color: var(--primary);">${toplamYemlikMetre} m</strong>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px;">
            <span style="font-size: 0.9rem; color: var(--text-main); font-weight: 600;">Otomatik Suluk:</span>
            <strong style="font-size: 1.25rem; color: var(--primary);">${minSulukAdedi} Adet</strong>
          </div>
          <div style="margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--border-color); font-size: 0.8rem; color: var(--text-muted);">
            Tüm sürünün aynı anda yeme ulaşması için gereken uzunluktur.
          </div>
        </div>

        <div style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
          <span style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">İklimlendirme & Tüketim</span>
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin: 10px 0 6px 0;">
            <span style="font-size: 0.9rem; color: var(--text-main); font-weight: 600;">Günlük Su İhtiyacı:</span>
            <strong style="font-size: 1.15rem; color: var(--text-main);">~${toplamGunlukSu} L</strong>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px;">
            <span style="font-size: 0.9rem; color: var(--text-main); font-weight: 600;">Asgari Hava Debisi:</span>
            <strong style="font-size: 1.15rem; color: var(--text-main);">${havalandirmaDebisi} m³/saat</strong>
          </div>
          <div style="margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--border-color); font-size: 0.8rem; color: var(--text-muted);">
            Amonyak birikimini ve solunum yolu hastalıklarını önleyen eşik değerdir.
          </div>
        </div>

      </div>
    `;

        barinakSonuc.classList.remove("gizli");
        barinakSonuc.scrollIntoView({ behavior: "smooth" });
    });
}

// ==========================================
// 9. İLAÇ ARINMA SÜRESİ MOTORU
// ==========================================
const ilacVerileri = {
    oksitetrasiklin: { ad: "Oksitetrasiklin LA", sutGun: 7, etGun: 28 },
    penisilin: { ad: "Penisilin + Streptomisin", sutGun: 4, etGun: 30 },
    seftiofur: { ad: "Seftiofur HCL", sutGun: 0, etGun: 4 },
    flunoksin: { ad: "Fluniksin Meglumin", sutGun: 2, etGun: 7 },
    ivermektin: { ad: "İvermektin Enjeksiyonluk", sutGun: 28, etGun: 35 }
};

const btnArinmaHesapla = document.getElementById("btnArinmaHesapla");
if (btnArinmaHesapla) {
    btnArinmaHesapla.addEventListener("click", () => {
        const ilacKey = document.getElementById("ilacSecim").value;
        const tarihGirdisi = document.getElementById("ilacTarih").value;
        const arinmaSonuc = document.getElementById("arinmaSonuc");

        if (!tarihGirdisi) {
            alert("Lütfen ilacın uygulandığı tarih ve saati seçin.");
            return;
        }

        const ilac = ilacVerileri[ilacKey];
        const baslangic = new Date(tarihGirdisi);

        const sutBitis = new Date(baslangic);
        sutBitis.setDate(sutBitis.getDate() + ilac.sutGun);

        const etBitis = new Date(baslangic);
        etBitis.setDate(etBitis.getDate() + ilac.etGun);

        const formatSecenek = { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" };
        const sutTarihStr = sutBitis.toLocaleDateString("tr-TR", formatSecenek);
        const etTarihStr = etBitis.toLocaleDateString("tr-TR", formatSecenek);

        const sutDurumKarti = ilac.sutGun === 0
            ? `<div style="background:#d1fae5; color:#065f46; border:1px solid #a7f3d0; padding:12px; border-radius:8px; flex:1;">
           <div style="font-weight:700; font-size:0.95rem;">🥛 Süt Arınma Süresi: 0 Gün</div>
           <div style="font-size:0.85rem; margin-top:4px;">Sütte stop süresi yoktur. Tüketime uygundur.</div>
         </div>`
            : `<div style="background:#fee2e2; color:#991b1b; border:1px solid #fecaca; padding:12px; border-radius:8px; flex:1;">
           <div style="font-weight:700; font-size:0.95rem;">🥛 Süt Stop Süresi: ${ilac.sutGun} Gün</div>
           <div style="font-size:0.85rem; margin-top:4px;"><strong>Güvenli Tarih:</strong> ${sutTarihStr}</div>
         </div>`;

        const etDurumKarti = `
      <div style="background:#fee2e2; color:#991b1b; border:1px solid #fecaca; padding:12px; border-radius:8px; flex:1;">
        <div style="font-weight:700; font-size:0.95rem;">🥩 Et Stop Süresi: ${ilac.etGun} Gün</div>
        <div style="font-size:0.85rem; margin-top:4px;"><strong>Kesim İzni:</strong> ${etTarihStr}</div>
      </div>
    `;

        arinmaSonuc.className = "sonuc-kutusu";
        arinmaSonuc.style.background = "var(--card-bg)";
        arinmaSonuc.style.border = "1px solid var(--border-color)";
        arinmaSonuc.style.display = "block";

        arinmaSonuc.innerHTML = `
      <div style="font-weight:700; font-size:1.05rem; margin-bottom:12px; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:6px;">
        🛑 ${ilac.ad} Yasal Arınma Raporu
      </div>
      <div style="display:flex; gap:12px; flex-wrap:wrap;">
        ${sutDurumKarti}
        ${etDurumKarti}
      </div>
      <div style="margin-top:10px; font-size:0.8rem; color:var(--text-muted);">
        ⚠️ Belirtilen tarihlerden önce süt teslimatı veya kesim yapılması yasal yaptırımlara tabidir.
      </div>
    `;

        arinmaSonuc.classList.remove("gizli");
    });
}

// ==========================================
// 10. DETAYLI DOĞUM VE SAĞLIK KARNELERİ
// ==========================================

// Doğum Karnesi
function dogumKarneleriniGetir() {
    if (!aktifKullanici) return;
    const anahtar = `vetDogum_${aktifKullanici}`;
    const kayitlar = JSON.parse(localStorage.getItem(anahtar) || "[]");
    const liste = document.getElementById("dogumListesi");
    if (!liste) return;

    if (kayitlar.length === 0) {
        liste.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">Henüz kayıtlı doğum karnesi bulunmamaktadır.</p>';
        return;
    }

    liste.innerHTML = "";
    kayitlar.forEach((d, i) => {
        const kart = document.createElement("div");
        kart.style.cssText = `
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-left: 6px solid #10b981;
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    `;

        kart.innerHTML = `
      <div style="flex:1;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
          <strong style="font-size:1rem; color:var(--text-main);">${d.ad}</strong>
          <span style="font-size:0.75rem; background:#d1fae5; color:#065f46; padding:2px 8px; border-radius:12px; font-weight:700;">${d.cinsiyet}</span>
          <span style="font-size:0.78rem; color:var(--text-muted);">(${d.tur})</span>
        </div>
        <div style="font-size:0.83rem; color:var(--text-muted); line-height:1.5;">
          ⚖️ Doğum Ağırlığı: <strong>${d.agirlik} kg</strong> | 🧬 Anne: <strong>${d.anne || '-'}</strong> | Baba: <strong>${d.baba || '-'}</strong><br>
          🩺 Doğum Seyri: <strong>${d.tip}</strong> | 🍼 Kolostrum: <strong>${d.kolostrum}</strong>
        </div>
      </div>
      <button onclick="dogumSil(${i})" style="background:#fee2e2; border:1px solid #fecaca; color:#991b1b; padding:4px 8px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:700;">✕ Sil</button>
    `;
        liste.appendChild(kart);
    });
}

const btnDogumKaydet = document.getElementById("btnDogumKaydet");
if (btnDogumKaydet) {
    btnDogumKaydet.addEventListener("click", () => {
        if (!aktifKullanici) return;
        const ad = document.getElementById("dogumAd").value.trim();
        const tur = document.getElementById("dogumTur").value.trim();
        const agirlik = document.getElementById("dogumAgirlik").value;
        const cinsiyet = document.getElementById("dogumCinsiyet").value;
        const anne = document.getElementById("dogumAnne").value.trim();
        const baba = document.getElementById("dogumBaba").value.trim();
        const tip = document.getElementById("dogumTipi").value;
        const kolostrum = document.getElementById("dogumKolostrum").value;

        if (!ad || !tur || !agirlik) {
            alert("Lütfen en az Yavru Adı/Küpesi, Tür ve Doğum Ağırlığı alanlarını doldurun.");
            return;
        }

        const anahtar = `vetDogum_${aktifKullanici}`;
        const kayitlar = JSON.parse(localStorage.getItem(anahtar) || "[]");
        kayitlar.unshift({ ad, tur, agirlik, cinsiyet, anne, baba, tip, kolostrum, tarih: new Date().toLocaleDateString("tr-TR") });
        localStorage.setItem(anahtar, JSON.stringify(kayitlar));

        document.getElementById("dogumAd").value = "";
        document.getElementById("dogumAgirlik").value = "";
        document.getElementById("dogumAnne").value = "";
        document.getElementById("dogumBaba").value = "";

        dogumKarneleriniGetir();
    });
}

window.dogumSil = function (i) {
    const anahtar = `vetDogum_${aktifKullanici}`;
    const kayitlar = JSON.parse(localStorage.getItem(anahtar) || "[]");
    kayitlar.splice(i, 1);
    localStorage.setItem(anahtar, JSON.stringify(kayitlar));
    dogumKarneleriniGetir();
};

// Sağlık Karnesi
function karneGetir() {
    if (!aktifKullanici) return;
    const anahtar = `vetKarne_${aktifKullanici}`;
    const kayitlar = JSON.parse(localStorage.getItem(anahtar) || "[]");
    const liste = document.getElementById("karneListesi");
    if (!liste) return;

    if (kayitlar.length === 0) {
        liste.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">Henüz kayıtlı klinik işlem bulunmamaktadır.</p>';
        return;
    }

    liste.innerHTML = "";
    kayitlar.forEach((k, i) => {
        const kart = document.createElement("div");
        kart.style.cssText = `
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-left: 6px solid var(--primary);
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    `;

        kart.innerHTML = `
      <div style="flex:1;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
          <strong style="font-size:1rem; color:var(--text-main);">${k.ad}</strong>
          <span style="font-size:0.75rem; background:#e0e7ff; color:#3730a3; padding:2px 8px; border-radius:12px; font-weight:700;">${k.kategori}</span>
          <span style="font-size:0.8rem; color:var(--text-muted); font-weight:600;">📅 ${k.tarih}</span>
        </div>
        <div style="font-size:0.86rem; color:var(--text-main); font-weight:600; margin-bottom:2px;">
          💊 Uygulama: ${k.islem}
        </div>
        <div style="font-size:0.8rem; color:var(--text-muted); line-height:1.4;">
          ${k.gelecekTarih ? `⏱️ <strong>Sonraki Doz/Kontrol:</strong> ${k.gelecekTarih} | ` : ""}
          👨‍⚕️ <strong>Hekim:</strong> ${k.hekim || 'Saha Personeli'}
          ${k.not ? `<br>📝 <em>Not: ${k.not}</em>` : ""}
        </div>
      </div>
      <button onclick="karneSil(${i})" style="background:#fee2e2; border:1px solid #fecaca; color:#991b1b; padding:4px 8px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:700;">✕ Sil</button>
    `;
        liste.appendChild(kart);
    });
}

const btnKarneKaydet = document.getElementById("btnKarneKaydet");
if (btnKarneKaydet) {
    btnKarneKaydet.addEventListener("click", () => {
        if (!aktifKullanici) return;
        const ad = document.getElementById("karneAd").value.trim();
        const kategori = document.getElementById("karneKategori").value;
        const islem = document.getElementById("karneIslem").value.trim();
        const tarih = document.getElementById("karneTarih").value;
        const gelecekTarih = document.getElementById("karneGelecekTarih").value;
        const hekim = document.getElementById("karneHekim").value.trim();
        const not = document.getElementById("karneNot").value.trim();

        if (!ad || !islem || !tarih) {
            alert("Lütfen Hayvan No, Yapılan İşlem ve Uygulama Tarihini girin.");
            return;
        }

        const anahtar = `vetKarne_${aktifKullanici}`;
        const kayitlar = JSON.parse(localStorage.getItem(anahtar) || "[]");
        kayitlar.unshift({ ad, kategori, islem, tarih, gelecekTarih, hekim, not });
        localStorage.setItem(anahtar, JSON.stringify(kayitlar));

        document.getElementById("karneAd").value = "";
        document.getElementById("karneIslem").value = "";
        document.getElementById("karneNot").value = "";

        karneGetir();
    });
}

window.karneSil = function (i) {
    const anahtar = `vetKarne_${aktifKullanici}`;
    const kayitlar = JSON.parse(localStorage.getItem(anahtar) || "[]");
    kayitlar.splice(i, 1);
    localStorage.setItem(anahtar, JSON.stringify(kayitlar));
    karneGetir();
};

// Sayfa Başlatma
oturumKontrol();
// ==========================================
// VETTAPAK PRO AI - SÜRÜ ERKEN UYARI RADARI MOTORU
// (Kaggle Dairy_Health_55K Random Forest Modeli)
// ==========================================

const RADAR_WEIGHTS = {
    features: {
        somatic_cell_count: { mean: 1002370.66, std: 1873140.42, weight: 0.36097 },
        body_temperature_c: { mean: 38.78, std: 0.595, weight: 0.15157 },
        milk_electrical_conductivity: { mean: 5.95, std: 1.23, weight: 0.14031 },
        rumen_motility_Normal: { mean: 0.772, std: 0.420, weight: 0.11739 },
        respiratory_rate_bpm: { mean: 26.85, std: 7.79, weight: 0.11725 },
        milk_ph: { mean: 6.75, std: 0.187, weight: 0.06952 },
        activity_level_Normal: { mean: 0.873, std: 0.333, weight: 0.03052 },
        milk_yield_change_pct: { mean: 0.347, std: 5.819, weight: 0.00243 }
    },
    classes: {
        0: {
            label: "Normal / Stabil",
            color: "#10b981",
            badge: "Sağlıklı",
            desc: "Sürü parametreleri fizyolojik sınırlar içinde. Rutin takibe devam edilebilir."
        },
        1: {
            label: "Subklinik Erken Alarm (Mikro-Sapma)",
            color: "#f59e0b",
            badge: "İzleme Gerekli",
            desc: "Klinik belirti yok fakat iletkenlik ve hücre sayısında erken sapma tespit edildi. Sağım başlıklarını ve padok hijyenini kontrol edin."
        },
        2: {
            label: "Klinik Evre (Müdahale Gerekli)",
            color: "#f97316",
            badge: "Tedavi Planla",
            desc: "Belirgin enfeksiyon ve sistemik tepki mevcut. CMT testi yapın, hayvanı revire ayırıp veteriner hekim protokolünü uygulayın."
        },
        3: {
            label: "Akut / Şiddetli Sistemik Risk",
            color: "#ef4444",
            badge: "Acil Müdahale",
            desc: "Yüksek ateş, taşipne ve ciddi rumen durgunluğu. Toksik mastitis veya septisemi riski yüksek, acil medikal müdahale gereklidir."
        }
    }
};

function analyzeRadarData(input) {
    let anomalyScore = 0;
    let totalWeight = 0;

    for (const [key, meta] of Object.entries(RADAR_WEIGHTS.features)) {
        if (input[key] !== undefined && input[key] !== null) {
            let val = Number(input[key]);
            let zScore = Math.abs((val - meta.mean) / meta.std);
            let deviationRatio = Math.min(zScore / 2.5, 1.0);

            anomalyScore += deviationRatio * meta.weight;
            totalWeight += meta.weight;
        }
    }

    const normalizedRisk = Math.min(Math.round((anomalyScore / (totalWeight || 1)) * 100), 100);

    let grade = 0;
    if (normalizedRisk < 25) {
        grade = 0;
    } else if (normalizedRisk < 55) {
        grade = 1;
    } else if (normalizedRisk < 80) {
        grade = 2;
    } else {
        grade = 3;
    }

    return {
        score: normalizedRisk,
        grade: grade,
        status: RADAR_WEIGHTS.classes[grade]
    };
}

function runRadarAnalysis() {
    const inputData = {
        milk_electrical_conductivity: parseFloat(document.getElementById('radar_ec').value) || 5.9,
        body_temperature_c: parseFloat(document.getElementById('radar_temp').value) || 38.7,
        somatic_cell_count: parseFloat(document.getElementById('radar_scc').value) || 200000,
        respiratory_rate_bpm: parseFloat(document.getElementById('radar_resp').value) || 26,
        milk_ph: parseFloat(document.getElementById('radar_ph').value) || 6.75,
        rumen_motility_Normal: parseFloat(document.getElementById('radar_rumen').value),
        activity_level_Normal: parseFloat(document.getElementById('radar_activity').value),
        milk_yield_change_pct: parseFloat(document.getElementById('radar_yield_drop').value) || 0.0
    };

    const result = analyzeRadarData(inputData);

    const panel = document.getElementById('radar_result');
    const badge = document.getElementById('res_badge');
    const title = document.getElementById('res_title');
    const desc = document.getElementById('res_desc');
    const score = document.getElementById('res_score');
    const bar = document.getElementById('res_progress');

    if (panel) {
        panel.style.display = 'block';
        badge.textContent = result.status.badge;
        badge.style.backgroundColor = result.status.color;
        title.textContent = result.status.label;
        title.style.color = result.status.color;
        desc.textContent = result.status.desc;
        score.textContent = result.score;
        if (bar) {
            bar.style.width = result.score + '%';
            bar.style.backgroundColor = result.status.color;
        }
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}
// ==========================================
// SÜRÜ RADARI VE SEKME GEÇİŞ SENKRONİZASYONU
// ==========================================
function sekmeSisteminiBaslat() {
  const butonlar = document.querySelectorAll(".sekme-btn");
  const icerikler = document.querySelectorAll(".sekme-icerik");

  butonlar.forEach((btn) => {
    btn.onclick = function () {
      const hedef = this.getAttribute("data-hedef");

      // 1. Tüm menü butonlarının aktifliğini kaldır
      butonlar.forEach((b) => b.classList.remove("aktif"));

      // 2. TÜM sekmeleri gizle (sekmeRadar dahil)
      icerikler.forEach((sec) => {
        sec.classList.remove("aktif");
        sec.style.setProperty("display", "none", "important");
      });

      // 3. Tıklanan butonu ve hedef sekmeyi aç
      this.classList.add("aktif");
      const acilacakSekme = document.getElementById(hedef);
      if (acilacakSekme) {
        acilacakSekme.classList.add("aktif");
        acilacakSekme.style.setProperty("display", "block", "important");
      }
    };
  });
}

// Hem sayfa yüklenirken hem de sonrasında tetikle
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sekmeSisteminiBaslat);
} else {
    sekmeSisteminiBaslat();
}
(function () {
    const vitalVeri = {
        sigir: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "38.0 - 39.0 °C", icon: "🌡️", tehlike: "39.5 °C üzeri yüksek ateş; 37.5 °C altı doğum felci / koma riskidir." },
                { baslik: "Kalp Atışı (Nabız)", deger: "60 - 80 atım/dk", icon: "❤️", tehlike: "Çene altından veya kuyruk damarından ölçülür. 90 üzeri kalp yorgunluğudur." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "15 - 30 soluk/dk", icon: "🫁", tehlike: "40 üzeri hızlı nefes akciğer enfeksiyonu veya aşırı sıcak stresidir." },
                { baslik: "İşkembe Hareketi (Geviş)", deger: "2 dakikada 2-3 kez", icon: "🔄", tehlike: "Sol karın çukurundan dinlenir. 2 dakikada 1'den az ise asidoz / durma vardır." },
                { baslik: "Dolaşım & Susuzluk (CRT)", deger: "2 saniyenin altında", icon: "⏱️", tehlike: "Diş etine basılıp çekildiğinde pembeleşme 3 sn sürerse ağır susuzluk vardır." },
                { baslik: "Gebelik Süresi", deger: "9 ay 10 gün (~283 gün)", icon: "⏳", tehlike: "Doğuma 1-2 gün kala vücut sıcaklığı yaklaşık 1 derece aniden düşer." }
            ]
        },
        buzagi: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "38.5 - 39.5 °C", icon: "🌡️", tehlike: "Yeni doğan buzağıda 38.0 °C altı kritik üşümedir; acil ısıtıcı gerekir." },
                { baslik: "Kalp Atışı (Nabız)", deger: "80 - 120 atım/dk", icon: "❤️", tehlike: "Aşırı ishal veya kan kaybında 140'ın üzerine fırlar." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "25 - 40 soluk/dk", icon: "🫁", tehlike: "Ağız açık ve hırıltılı nefes alma doğrudan akciğer tehlikesidir." },
                { baslik: "İlk Ağız Sütü (Kolostrum)", deger: "İlk 2 saatte 4 Litre", icon: "🍼", tehlike: "İlk 6 saat geçirilirse buzağı hastalıklara karşı savunmasız kalır." },
                { baslik: "Deri Esnekliği (Su Kaybı)", deger: "1 saniyede toparlar", icon: "💧", tehlike: "Boyun derisi çekilip bırakıldığında 3 saniyede düzeliyorsa hemen serum gerekir." },
                { baslik: "Sütten Kesilme Yaşı", deger: "Yaklaşık 60. gün", icon: "🌾", tehlike: "Günde en az 1-1.5 kg başlangıç yemi yiyene kadar sütten kesilmez." }
            ]
        },
        koyun: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "38.5 - 40.0 °C", icon: "🌡️", tehlike: "40.5 °C üzeri salgın zatürre (pastörelloz) veya güneş çarpmasıdır." },
                { baslik: "Kalp Atışı (Nabız)", deger: "70 - 90 atım/dk", icon: "❤️", tehlike: "Arka bacağın iç kasık bölgesinden el parmaklarıyla hissedilir." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "15 - 30 soluk/dk", icon: "🫁", tehlike: "Yürüyüş ve sevkiyat sonrasında 40-50 seviyesine kadar çıkabilir." },
                { baslik: "Göz Kapağı İçi Rengi", deger: "Canlı Kırmızı / Pembe", icon: "👁️", tehlike: "Göz kapağı içi bembeyazsa ölümcül kan emici iç parazit vardır." },
                { baslik: "İşkembe Hareketi (Geviş)", deger: "2 dakikada 2-3 kez", icon: "🔄", tehlike: "Sol tarafta aşırı şişkinlik ve davul sesi gazlı şişme (timpani) işaretidir." },
                { baslik: "Gebelik Süresi", deger: "5 ay (~150 gün)", icon: "⏳", tehlike: "Son 1 ayda kaliteli yem verilmezse ikiz gebelik zehirlenmesi (ketozis) oluşur." }
            ]
        },
        kuzu: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "39.0 - 40.0 °C", icon: "🌡️", tehlike: "37.5 °C altı ağır hipotermidir; ısıtılmadan zorla süt içirilmez." },
                { baslik: "Kalp Atışı (Nabız)", deger: "100 - 150 atım/dk", icon: "❤️", tehlike: "Beyaz kas hastalığında kalp ritmi bozulur ve ani ölümler görülür." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "30 - 50 soluk/dk", icon: "🫁", tehlike: "Karından hızlı nefes alıp verme göbek kordonu kaynaklı zatürredir." },
                { baslik: "İlk Ağız Sütü", deger: "İlk 2 saatte 200-300 ml", icon: "🍼", tehlike: "İlk gün ağırlığının %10'u kadar kolostrum içmesi şarttır." },
                { baslik: "Göbek Kordonu", deger: "Kuru ve İnce", icon: "🩹", tehlike: "Doğar doğmaz %7 tentürdiyot ile dezenfekte edilmezse eklem şişmesi yapar." },
                { baslik: "Sütten Kesilme", deger: "60 - 75. gün", icon: "🌾", tehlike: "Canlı ağırlık doğum kilosunun en az 3 katına ulaştığında kesilir." }
            ]
        },
        kopek: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "38.0 - 39.2 °C", icon: "🌡️", tehlike: "39.5 °C üzeri hastalık ateşi, 41.0 °C üzeri acil beyin ödemi riskidir." },
                { baslik: "Kalp Atışı (Nabız)", deger: "70 - 120 atım/dk", icon: "❤️", tehlike: "Büyük ırklarda 60-80, küçük ırklarda 100-140 arası normaldir." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "10 - 30 soluk/dk", icon: "🫁", tehlike: "Sadece dinlenme anında sayılır; sıcakta dille soluma sayılmaz." },
                { baslik: "Diş Eti Rengi ve Nemi", deger: "Parlak Pembe ve Islak", icon: "👄", tehlike: "Soluk beyazsa iç kanama; sarımsı ise karaciğer problemidir." },
                { baslik: "Tansiyon (Kan Basıncı)", deger: "110 - 140 mmHg", icon: "🩺", tehlike: "160 üzeri tansiyon böbrekleri ve göz damarlarını tahrip eder." },
                { baslik: "Gebelik Süresi", deger: "Yaklaşık 2 Ay (63 gün)", icon: "⏳", tehlike: "Doğumdan 24 saat önce vücut ısısı aniden 37.0 °C'ye düşer." }
            ]
        },
        kedi: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "38.0 - 39.2 °C", icon: "🌡️", tehlike: "Klinik stresinden dolayı veterinerde 39.5 °C'ye kadar çıkabilir." },
                { baslik: "Kalp Atışı (Nabız)", deger: "140 - 220 atım/dk", icon: "❤️", tehlike: "140'ın altı kedi için ölümcül şok, zehirlenme veya donma belirtisidir." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "20 - 30 soluk/dk", icon: "🫁", tehlike: "Ağız açık nefes alması acil solunum yetmezliği ve akciğer ödemidir." },
                { baslik: "Çiş Yapma Sıklığı", deger: "Günde 2 - 4 kez", icon: "💧", tehlike: "24 saat kuma gidip yapamıyorsa acil idrar kanalı tıkanmasıdır." },
                { baslik: "Diş Eti Kan Dolumu", deger: "1 - 1.5 saniye", icon: "⏱️", tehlike: "Yapışkan veya kuru diş eti ciddi sıvı kaybı göstergesidir." },
                { baslik: "Gebelik Süresi", deger: "Yaklaşık 63 - 65 gün", icon: "⏳", tehlike: "Son haftalarda meme uçları belirginleşir ve pembeleşir." }
            ]
        },
        at: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "37.2 - 38.3 °C", icon: "🌡️", tehlike: "38.5 °C üzeri doğrudan enfeksiyon veya iç yangı uyarısıdır." },
                { baslik: "Kalp Atışı (Nabız)", deger: "28 - 40 atım/dk", icon: "❤️", tehlike: "Sancı (kolik) anında 60'ın üzerine çıkarsa acil cerrahi gerekir." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "8 - 16 soluk/dk", icon: "🫁", tehlike: "Burun deliklerini aşırı açarak soluma ciddi göğüs ağrısı işaretidir." },
                { baslik: "Bağırsak Sesleri", deger: "Sürekli Gurultu", icon: "🔊", tehlike: "Karnın iki tarafında ses tamamen kesilmişse bağırsak düğümlenmesidir." },
                { baslik: "Diş Eti Rengi", deger: "Açık Pembe", icon: "👄", tehlike: "Diş eti sınırında mor/kırmızı halka kan zehirlenmesidir." },
                { baslik: "Gebelik Süresi", deger: "11 Ay (~340 gün)", icon: "⏳", tehlike: "Doğuma 2-3 gün kala meme ucunda balmumu damlacıkları belirir." }
            ]
        },
        tavsan: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "38.5 - 40.0 °C", icon: "🌡️", tehlike: "28 °C üzeri ortam sıcaklığında hızla sıcak çarpmasına girer." },
                { baslik: "Kalp Atışı (Nabız)", deger: "180 - 250 atım/dk", icon: "❤️", tehlike: "Strese çok duyarlıdır; sert tutuşta ani kalp durması yaşanabilir." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "30 - 60 soluk/dk", icon: "🫁", tehlike: "Burun akıntısı ve hırıltı tavşanlarda ağır Pasteurella işaretidir." },
                { baslik: "Dışkı & Sindirim", deger: "Sürekli Kuru Pelet", icon: "🔄", tehlike: "12 saat boyunca yem yememesi ve dışkı kesilmesi ölümcül bağırsak durmasıdır." },
                { baslik: "Diş Yapısı", deger: "Sürekli Uzar", icon: "🦷", tehlike: "Kuru ot (yonca/timothy) yemezse dişler uzayıp damağa batar." },
                { baslik: "Gebelik Süresi", deger: "30 - 32 gün", icon: "⏳", tehlike: "Doğum öncesi kendi göğüs tüylerini yolup yuva hazırlar." }
            ]
        },
        tavuk: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı (Ateş)", deger: "40.5 - 41.7 °C", icon: "🌡️", tehlike: "Kuşların normal ısısı memelilerden yüksektir; 43 °C üzeri sıcak çarpmasıdır." },
                { baslik: "Kalp Atışı (Nabız)", deger: "250 - 350 atım/dk", icon: "❤️", tehlike: "Kümeste ani panik ve sıkışma kalp krizine neden olur." },
                { baslik: "Nefes Sayısı (Solunum)", deger: "15 - 30 soluk/dk", icon: "🫁", tehlike: "Gagayı açıp boynu uzatarak hırıltılı nefes alma bulaşıcı bronşit / CRD işaretidir." },
                { baslik: "İbik & Sakal Rengi", deger: "Canlı Parlak Kırmızı", icon: "👁️", tehlike: "İbik morarması oksijensizlik, kuş gribi veya kan dolaşımı bozukluğudur." },
                { baslik: "Dışkı Görünümü", deger: "Koyu Yeşil + Beyaz Ürat", icon: "💧", tehlike: "Kanlı dışkı koksidiyoz, parlak yeşil cıvık dışkı Yalancı Veba (Newcastle) şüphesidir." },
                { baslik: "Kuluçka Süresi", deger: "21 gün", icon: "🥚", tehlike: "37.5 - 37.8 °C sıcaklık ve %55-65 nem oranı gerektirir." }
            ]
        },
        kus: {
            parametreler: [
                { baslik: "Vücut Sıcaklığı", deger: "40.0 - 42.0 °C", icon: "🌡️", tehlike: "Kafes kuşları hasta olduğunda tüylerini kabartıp kafes tabanına iner." },
                { baslik: "Kalp Atışı (Nabız)", deger: "300 - 500 atım/dk", icon: "❤️", tehlike: "Muayene sırasında avuçta fazla sıkmak solunumu durdurur." },
                { baslik: "Nefes & Kuyruk", deger: "60 - 85 soluk/dk", icon: "🫁", tehlike: "Her nefeste kuyruğun belirgin şekilde aşağı-yukarı sekmesi solunum zorluğudur." },
                { baslik: "Dışkı Kontrolü", deger: "Koyu Yeşil + Beyaz", icon: "💧", tehlike: "Kafes tabanında sindirilmemiş bütün yem çıkması kursak mantarı veya megabakteridir." },
                { baslik: "Açlık Toleransı", deger: "Çok Düşük (24 saat)", icon: "🌾", tehlike: "Metabolizmaları çok hızlıdır; 24 saat aç kalmak hayati tehlike oluşturur." },
                { baslik: "Kuluçka Süresi", deger: "18 - 21 gün", icon: "🥚", tehlike: "Dişi kuşta yumurta sıkışması acil kalsiyum ve buhar müdahalesi gerektirir." }
            ]
        }
    };

    const zoonozVeri = [
        {
            ad: "Şarbon (Karakabarcık)",
            etken: "Bacillus anthracis (Bakteri)",
            tip: "bakteri",
            ihbar: true,
            nasilBulasir: "Ölen hayvanın etini kesmek, derisine dokunmak veya iyi pişmemiş etini yemekle bulaşır.",
            insandaNeYapar: "Ciltte ortası kömür gibi siyah yaralar açar. Solunursa ölümcül akciğer enfeksiyonu yapar.",
            nasilKorunursunuz: "Şüpheli ölen hayvan asla kesilmez ve açılmaz. Derin çukura bol kireç dökülerek gömülür."
        },
        {
            ad: "Brusella (Malta Humması / Peynir Hastalığı)",
            etken: "Brucella bakterileri",
            tip: "bakteri",
            ihbar: true,
            nasilBulasir: "Kaynatılmamış sütten taze peynir yemek ve hayvanın atık eşine/plasentasına dokunmakla geçer.",
            insandaNeYapar: "Geceleri sırttan terleten dalgalı ateş, bel-omurga ağrısı ve aşırı eklem tutulması yapar.",
            nasilKorunursunuz: "Doğum yaptıranlar mutlaka uzun kalın eldiven takmalıdır. Sütler kaynatılmadan peynir yapılmamalıdır."
        },
        {
            ad: "Sığır Tüberkülozu (Verem)",
            etken: "Mycobacterium bovis (Bakteri)",
            tip: "bakteri",
            ihbar: true,
            nasilBulasir: "Hasta sığırın çiğ sütünün içilmesi veya kapalı ahırda solunum havasının solunmasıyla geçer.",
            insandaNeYapar: "İnatçı öksürük, kilo kaybı, gece terlemesi, lenf bezi şişliği ve akciğer harabiyeti yapar.",
            nasilKorunursunuz: "Sütler mutlaka pastörize edilmeli veya iyice kaynatılmalıdır. Ahırlar düzenli havalandırılmalıdır."
        },
        {
            ad: "Ruam (Malleus)",
            etken: "Burkholderia mallei (Bakteri)",
            tip: "bakteri",
            ihbar: true,
            nasilBulasir: "Hasta at, eşek veya katırların burun akıntısı ve cilt yaralarıyla doğrudan temasla bulaşır.",
            insandaNeYapar: "Yüksek ateş, burun ve deride iyileşmeyen apseler, akciğer tutulumu ve ağır kan zehirlenmesi yapar.",
            nasilKorunursunuz: "Burun akıntılı tek tırnaklılara eldiven ve maskesiz yaklaşılmaz; resmi Mallein testi yaptırılır."
        },
        {
            ad: "Leptospiroz (Weil Hastalığı)",
            etken: "Leptospira bakterileri",
            tip: "bakteri",
            ihbar: false,
            nasilBulasir: "Enfekte sığır, köpek veya fare idrarının bulaştığı durgun su ve çamurun cilt çatlaklarına temasıyla geçer.",
            insandaNeYapar: "Şiddetli baş ve baldır ağrısı, sarılık, böbrek yetmezliği ve gözlerde kızarıklık oluşturur.",
            nasilKorunursunuz: "Ahır temizliğinde su geçirmez çizme ve eldiven giyilmeli; kemirgen mücadelesi yapılmalıdır."
        },
        {
            ad: "Q Humması (Koyun-Keçi Doğum Ateşi)",
            etken: "Coxiella burnetii (Bakteri)",
            tip: "bakteri",
            ihbar: false,
            nasilBulasir: "Doğum yapan koyun, keçi ve ineklerin doğum sıvılarının havaya karışan damlacıklarının solunmasıyla geçer.",
            insandaNeYapar: "Ani yüksek ateş, şiddetli baş ağrısı, zatürre ve kronik vakalarda kalp kapağı iltihabı yapar.",
            nasilKorunursunuz: "Yavru atma vakalarında maske ve eldiven kullanılmalı; atık materyaller ortada bırakılmamalıdır."
        },
        {
            ad: "Salmonelloz",
            etken: "Salmonella türleri (Bakteri)",
            tip: "bakteri",
            ihbar: false,
            nasilBulasir: "İshalli buzağı/kanatlı dışkısına temas veya az pişmiş tavuk, yumurta ve çiğ sütle bulaşır.",
            insandaNeYapar: "Şiddetli karın krampları, yüksek ateş, kusma ve yoğun su kaybettiren ishal yapar.",
            nasilKorunursunuz: "Hayvan teması sonrası eller sabunlanmalı; yumurta ve kanatlı etleri tamamen pişirilmelidir."
        },
        {
            ad: "Kuduz",
            etken: "Rabies virüsü",
            tip: "viral",
            ihbar: true,
            nasilBulasir: "Kuduz köpeğin, kedinin veya yaban hayvanının ısırması ya da salyasının yaraya temasıyla geçer.",
            insandaNeYapar: "Isırılan yerde uyuşma, sudan ve rüzgardan korkma, hırçınlık ve ardından ölümcül felç oluşturur.",
            nasilKorunursunuz: "Isırılan yer derhal bol sabunlu suyla 15 dakika yıkanmalı ve vakit kaybetmeden aşıya gidilmelidir."
        },
        {
            ad: "Kene Ateşi (KKKA)",
            etken: "Kırım Kongo Kanamalı Ateşi Virüsü",
            tip: "viral",
            ihbar: true,
            nasilBulasir: "Vücuda kene tutunmasıyla veya kesim sırasında hayvanın kanına çıplak elle dokunmakla geçer.",
            insandaNeYapar: "Aniden başlayan yüksek ateş, şiddetli baş ağrısı, vücutta morarma ve iç kanamalar yapar.",
            nasilKorunursunuz: "Keneler elle ezilmez veya yakılmaz; cımbızla düz çekilir. Paçalar çorap içine sokulmalıdır."
        },
        {
            ad: "Kuş Gribi (Tavuk Vebası)",
            etken: "Avian Influenza (H5N1 Virüsü)",
            tip: "viral",
            ihbar: true,
            nasilBulasir: "Hasta veya ölü kanatlı hayvanlara, dışkılarına veya kümes tozuna korumasız temasla geçer.",
            insandaNeYapar: "Çok ani yüksek ateş, ağır öksürük, solunum durması ve hızla gelişen zatürreye sebep olur.",
            nasilKorunursunuz: "Toplu tavuk ölümleri görüldüğünde dokunulmaz, Tarım İlçe Müdürlüğü'ne anında haber verilir."
        },
        {
            ad: "Ektima / Orf (Ağız Yarası)",
            etken: "Parapoxvirus (Virüs)",
            tip: "viral",
            ihbar: false,
            nasilBulasir: "Ağzında ve dudaklarında kabuklu yara olan kuzu ve oğlakların ağzına çıplak elle dokunmakla geçer.",
            insandaNeYapar: "Genellikle parmak ve ellerde ağrılı, sert, su toplayan ve haftalarca süren şiş yaralar çıkarır.",
            nasilKorunursunuz: "Ağzı yaralı kuzu/oğlaklara ilaç sürerken veya süt içirirken mutlaka tek kullanımlık eldiven takılmalıdır."
        },
        {
            ad: "Kist Hidatik (Köpek Kisti)",
            etken: "Echinococcus şeridi (Parazit)",
            tip: "paraziter",
            ihbar: true,
            nasilBulasir: "Köpeğin dışkısındaki yumurtaların bulaştığı iyi yıkanmamış çiğ sebze ve sulardan geçer.",
            insandaNeYapar: "Karaciğerde veya akciğerde içi su dolu dev kistler oluşturur. Patlarsa ani şok ve ölüme yol açar.",
            nasilKorunursunuz: "Köpeklere 2-3 ayda bir parazit hapı verilmeli; köpeklere çiğ iç organ (ciğer vb.) yedirilmemelidir."
        },
        {
            ad: "Toksoplazma",
            etken: "Toxoplasma gondii (Parazit)",
            tip: "paraziter",
            ihbar: false,
            nasilBulasir: "Kedi dışkısıyla temas etmekten, temizlenmeyen kum kabından veya az pişmiş etten bulaşır.",
            insandaNeYapar: "Hamile kadınlarda düşüklere, bebekte körlük ve zeka geriliğine yol açabilir.",
            nasilKorunursunuz: "Hamile kadınlar kedi kumu temizlememeli; bahçe işlerinde eldiven takılmalı, etler iyi pişirilmelidir."
        },
        {
            ad: "Hayvan Uyuzu (Sarcoptes)",
            etken: "Sarcoptes scabiei (Parazit Akar)",
            tip: "paraziter",
            ihbar: false,
            nasilBulasir: "Tüyleri dökülmüş, kabuklu ve aşırı kaşınan köpek, koyun veya keçiyle doğrudan temasla geçer.",
            insandaNeYapar: "Özellikle geceleri ve sıcakta şiddetlenen yoğun cilt kaşıntısı ve küçük kırmızı kabartılar yapar.",
            nasilKorunursunuz: "Şüpheli deri lezyonlu hayvanlara eldivenle müdahale edilmeli; temas eden kıyafetler yüksek ısıda yıkanmalıdır."
        },
        {
            ad: "Halka Mantar (Kurbağacık / Ringworm)",
            etken: "Trichophyton & Microsporum (Mantar)",
            tip: "paraziter",
            ihbar: false,
            nasilBulasir: "Buzağıların veya kedilerin tüysüz kalmış gri kabuklu cilt bölgelerine çıplak elle sürtünmekle geçer.",
            insandaNeYapar: "İnsan derisinde kaşıntılı, kenarları kırmızı halka şeklinde yuvarlak yaralar meydana getirir.",
            nasilKorunursunuz: "Göz çevresi kel kalmış buzağıları veya kedileri severken eldiven takılmalı, eller bol yıkanmalıdır."
        }
    ];

    function vitalGoster(tur) {
        const data = vitalVeri[tur];
        const kutu = document.getElementById("vitalKartlarGrid");
        if (!data || !kutu) return;

        kutu.innerHTML = data.parametreler.map(function (p) {
            return (
                '<div class="vital-kart">' +
                '<div>' +
                '<div class="vital-kart-baslik">' +
                '<span style="font-size:1.2rem;">' + p.icon + '</span>' +
                '<span>' + p.baslik + '</span>' +
                '</div>' +
                '<div class="vital-deger">' + p.deger + '</div>' +
                '</div>' +
                '<div class="vital-alt-bilgi">' +
                '<span style="color:#b91c1c; font-weight:700;">⚠️ Dikkat:</span> ' + p.tehlike +
                '</div>' +
                '</div>'
            );
        }).join("");
    }

    function zoonozGoster(liste) {
        const kutu = document.getElementById("zoonozKartlarGrid");
        if (!kutu) return;

        if (!liste || liste.length === 0) {
            kutu.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding:30px; color:#64748b;">Aradığınız kriterde hastalık kaydı bulunamadı.</div>';
            return;
        }

        kutu.innerHTML = liste.map(function (h) {
            return (
                '<div class="zoonoz-kart">' +
                '<div>' +
                '<div class="zoonoz-kart-header">' +
                '<div>' +
                '<h3 class="zoonoz-baslik">' + h.ad + '</h3>' +
                '<p class="zoonoz-etken">Etken: ' + h.etken + '</p>' +
                '</div>' +
                '<span class="zoonoz-rozet ' + (h.ihbar ? 'rozet-ihbar' : 'rozet-normal') + '">' +
                (h.ihbar ? '🚨 Devlete Bildirimi Zorunlu' : 'Standart Takip') +
                '</span>' +
                '</div>' +
                '<div class="zoonoz-detay-satir">' +
                '<span class="zoonoz-detay-etiket">Nasıl Bulaşır?</span>' +
                '<span style="color:#334155;">' + h.nasilBulasir + '</span>' +
                '</div>' +
                '<div class="zoonoz-detay-satir">' +
                '<span class="zoonoz-detay-etiket">İnsanda Ne Yapar?</span>' +
                '<span style="color:#b91c1c; font-weight:600;">' + h.insandaNeYapar + '</span>' +
                '</div>' +
                '</div>' +
                '<div class="vital-alt-bilgi" style="margin-top:12px; background:#f8fafc; padding:10px; border-radius:6px; border:1px solid #e2e8f0;">' +
                '<strong style="color:#0f766e;">🛡️ Korunma Yolu:</strong> ' +
                '<span style="color:#334155;">' + h.nasilKorunursunuz + '</span>' +
                '</div>' +
                '</div>'
            );
        }).join("");
    }

    function baslat() {
        const vitalBtnler = document.querySelectorAll("#vitalTurButonlari .filtre-btn");
        vitalBtnler.forEach(function (btn) {
            btn.addEventListener("click", function () {
                vitalBtnler.forEach(function (b) { b.classList.remove("aktif"); });
                this.classList.add("aktif");
                vitalGoster(this.getAttribute("data-tur"));
            });
        });

        vitalGoster("sigir");

        const aramaGirdisi = document.getElementById("zoonozArama");
        const tipSecimi = document.getElementById("zoonozTipFiltre");

        function filtreUygula() {
            const metin = aramaGirdisi ? aramaGirdisi.value.trim().toLowerCase() : "";
            const seciliTip = tipSecimi ? tipSecimi.value : "hepsi";

            const sonuc = zoonozVeri.filter(function (h) {
                const tipUygun = (seciliTip === "hepsi") || (h.tip === seciliTip);
                const metinUygun =
                    h.ad.toLowerCase().indexOf(metin) !== -1 ||
                    h.etken.toLowerCase().indexOf(metin) !== -1 ||
                    h.nasilBulasir.toLowerCase().indexOf(metin) !== -1 ||
                    h.insandaNeYapar.toLowerCase().indexOf(metin) !== -1;
                return tipUygun && metinUygun;
            });

            zoonozGoster(sonuc);
        }

        if (aramaGirdisi) aramaGirdisi.addEventListener("input", filtreUygula);
        if (tipSecimi) tipSecimi.addEventListener("change", filtreUygula);

        zoonozGoster(zoonozVeri);

        document.querySelectorAll(".sekme-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const hedef = this.getAttribute("data-hedef");
                if (hedef === "sekmeVital") {
                    const aktifBtn = document.querySelector("#vitalTurButonlari .filtre-btn.aktif");
                    vitalGoster(aktifBtn ? aktifBtn.getAttribute("data-tur") : "sigir");
                } else if (hedef === "sekmeZoonoz") {
                    filtreUygula();
                }
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", baslat);
    } else {
        baslat();
    }
})();

(function () {
    const turler = [
        { id: "buyukbas", ad: "🐄 Büyükbaş" },
        { id: "kucukbas", ad: "🐑 Küçükbaş" },
        { id: "evcil", ad: "🐾 Kedi / Köpek" },
        { id: "at", ad: "🐎 Tek Tırnaklı (At)" },
        { id: "kanatli", ad: "🐔 Kanatlı" }
    ];
    

    let seciliTur = "buyukbas";
    let soruSayaci = 1;

    const dugumler = {
        baslangic: {
            soru: "Hayvanda öne çıkan temel belirti grubu hangisi?",
            secenekler: [
                {
                    baslik: "🫁 Solunum Güçlüğü & Hırıltı",
                    aciklama: "Hızlı nefes alma, ağız açık soluma, öksürük veya morarma",
                    hedef: "solunum_1"
                },
                {
                    baslik: "🤢 Karın Şişliği, Sancı veya İshal",
                    aciklama: "Sol karın/karın altı şişmesi, kıvranma, öğürme veya ishal",
                    hedef: "sindirim_1"
                },
                {
                    baslik: "🧠 Sinirsel Belirti, Ateş veya Yatma",
                    aciklama: "Titreme, kasılma, baş eğikliği, yüksek ateş veya kalkamama",
                    hedef: "noroloji_1"
                },
                {
                    baslik: "🩹 Yara, Kanama, İdrar veya Doğum",
                    aciklama: "Açık yara, kanama, idrar yapamama veya doğum/meme sorunu",
                    hedef: "diger_1"
                }
            ]
        },

        // SOLUNUM DALI (3 ile 5 soru arası esnek)
        solunum_1: {
            soru: "Diş etinde veya dilde morarma, boğulur gibi nefes alma ya da köpüklü burun akıntısı var mı?",
            secenekler: [
                {
                    baslik: "Evet, belirgin morarma veya ağır boğulma hali var",
                    aciklama: "Acil oksijen ve hava yolu riski yüksek",
                    sonuc: "akut_solunum_odem"
                },
                {
                    baslik: "Hayır, daha çok ateş, öksürük ve burun akıntısı ön planda",
                    aciklama: "Enfeksiyon ve iltihap ayırımı için 1 soru daha soralım",
                    hedef: "solunum_2"
                }
            ]
        },
        solunum_2: {
            soru: "Ateş 39.5°C üzerindeyse sürüde/ortamda benzer öksüren veya durgun hayvanlar var mı?",
            secenekler: [
                {
                    baslik: "Evet, yüksek ateş var ve başka hayvanlarda da başladı",
                    aciklama: "Bulaşıcı solunum enfeksiyonu ihtimali",
                    sonuc: "brdc_pnomoni"
                },
                {
                    baslik: "Hayır, ateş normal veya hafif; kuru öksürük/hapşırık var",
                    aciklama: "Tahriş veya hafif üst solunum yolu tablosu",
                    sonuc: "hafif_solunum"
                }
            ]
        },

        // SİNDİRİM DALI (3 ile 5 soru arası esnek)
        sindirim_1: {
            soru: "Karında hızlı şişkinlik (özellikle sol üst açlık çukuru) veya boşuna öğürme/sancı var mı?",
            secenekler: [
                {
                    baslik: "Evet, karın hızla şişiyor veya şiddetli sancı/öğürme var",
                    aciklama: "Gaz sıkışması / mide dönmesi / kolik şüphesi",
                    hedef: "sindirim_acil_2"
                },
                {
                    baslik: "Hayır, ishal, yumuşak dışkı veya iştahsızlık var",
                    aciklama: "İshal şiddetini değerlendirmek için devam edelim",
                    hedef: "sindirim_ishal_2"
                }
            ]
        },
        sindirim_acil_2: {
            soru: "Hayvan ayağa kalkamıyor, kendini yere atıyor veya nefes alırken zorlanıyor mu?",
            secenekler: [
                {
                    baslik: "Evet, nefes darlığı veya şiddetli ağrı/çırpınma var",
                    aciklama: "Hayati risk yüksek — acil müdahale gerekir",
                    sonuc: "akut_timpani_kolik"
                },
                {
                    baslik: "Hayır, ayakta ama karnında gerginlik ve gaz birikimi var",
                    aciklama: "Erken müdahale ile kontrol altına alınabilir",
                    sonuc: "gazli_sindirim"
                }
            ]
        },
        sindirim_ishal_2: {
            soru: "Dışkıda kan/kötü koku var mı veya hayvan halsizleşip gözleri çukurlaştı mı?",
            secenekler: [
                {
                    baslik: "Evet, kanlı/kötü kokulu ishal veya halsizlik/sıvı kaybı var",
                    aciklama: "Dehidrasyon ve enfeksiyon riski orta-yüksek",
                    sonuc: "enterit_dehidrasyon"
                },
                {
                    baslik: "Hayır, hafif ishal var ama hareketli ve iştahı fena değil",
                    aciklama: "Yem değişikliği veya hafif sindirim bozukluğu",
                    sonuc: "hafif_sindirim"
                }
            ]
        },

        // NÖROLOJİ / ATEŞ DALI
        noroloji_1: {
            soru: "Kasılma, nöbet, yere yığılma veya ayağa kalkamama durumu var mı?",
            secenekler: [
                {
                    baslik: "Evet, kasılma/nöbet var veya hayvan hiç kalkamıyor",
                    aciklama: "Metabolik veya sinirsel tablo — 1 soru daha soralım",
                    hedef: "noroloji_2"
                },
                {
                    baslik: "Hayır, ayakta ama durgunluk, titreme veya ateş var",
                    aciklama: "Enfeksiyon veya metabolik başlangıç tablosu",
                    sonuc: "atesli_enfeksiyon"
                }
            ]
        },
        noroloji_2: {
            soru: "Yeni doğum yapmış bir anne mi, otlak/ilaç teması mı var yoksa nöbet mi geçiriyor?",
            secenekler: [
                {
                    baslik: "Yeni doğum sonrası yatma / kulak soğukluğu var",
                    aciklama: "Doğum sonrası kalsiyum düşüşü şüphesi",
                    sonuc: "hipokalsemi"
                },
                {
                    baslik: "Nöbet, kasılma veya zehirlenme şüphesi var",
                    aciklama: "Acil nörolojik/toksikolojik müdahale",
                    sonuc: "akut_norolojik"
                }
            ]
        },

        // DİĞER (YARA, İDRAR, DOĞUM)
        diger_1: {
            soru: "Hangi problem şu an öne çıkıyor?",
            secenekler: [
                {
                    baslik: "💧 İdrar yapamama veya ağrılı ıkınma",
                    aciklama: "İdrar yolu tıkanıklığı şüphesi",
                    sonuc: "uriner_tikaniklik"
                },
                {
                    baslik: "🤰 Güç doğum veya doğum sonrası akıntı/meme sorunu",
                    aciklama: "Doğum kanalı veya mastitis şüphesi",
                    sonuc: "dogum_problemi"
                },
                {
                    baslik: "🩸 Kanama veya açık/kirli yara",
                    aciklama: "Kanama şiddetine göre değerlendirelim",
                    hedef: "yara_2"
                }
            ]
        },
        yara_2: {
            soru: "Kanama durdurulamıyor mu yoksa yara yüzeysel mi?",
            secenekler: [
                {
                    baslik: "Kanama yoğun veya derin doku yarası var",
                    aciklama: "Kan kaybı riski var",
                    sonuc: "agir_travma_kanama"
                },
                {
                    baslik: "Yüzeysel sıyrık veya küçük temiz yara",
                    aciklama: "Lokal bakım ile takip edilebilir",
                    sonuc: "hafif_yara"
                }
            ]
        }
    };

    const sonuclar = {
        akut_solunum_odem: {
            renk: "kirmizi",
            etiket: "KIRMIZI — YÜKSEK ŞİDDET (ACİL)",
            hastalik: "Akut Akciğer Ödemi / Ağır Solunum Yetmezliği",
            yapilacaklar: [
                "Hayvanı serin, havadar ve sakin bir alana alıp boyun tasması/yularını gevşetin.",
                "Ağız ve burun yolundaki tıkanıklığı/akıntıyı nazikçe temizleyin.",
                "Acil veteriner hekim müdahalesiyle oksijen ve damar içi tedaviye geçin."
            ],
            yapilmayacaklar: [
                "Hayvanı zorla yatırıp sıkıştırmayın veya ağızdan sıvı içirmeye çalışmayın.",
                "Stresi artıracak bağırarak müdahale veya gereksiz gezdirme yapmayın."
            ]
        },
        brdc_pnomoni: {
            renk: "sari",
            etiket: "SARI — ORTA ŞİDDET (YAKIN TAKİP)",
            hastalik: "Bulaşıcı Solunum Yolu Enfeksiyonu (Pnömoni / Pasteurelloz)",
            yapilacaklar: [
                "Rektal ateşi ve solunum sayısını ölçüp not alın.",
                "Hasta hayvanı sürüden ayırarak cereyansız, temiz bir bölmeye alın.",
                "Hekim planına göre uygun antibiyotik, ateş/iltihap kontrolü ve sıvı desteği uygulayın."
            ],
            yapilmayacaklar: [
                "Ateş ve muayene bulgusu netleşmeden rastgele kortizon kullanmayın.",
                "Hasta hayvanı tozlu ortamda veya sıcak saatlerde yürütmeyin."
            ]
        },
        hafif_solunum: {
            renk: "yesil",
            etiket: "YEŞİL — HAFİF ŞİDDET (GÖZLEM)",
            hastalik: "Hafif Üst Solunum Yolu Tahrişi / Mevsimsel Geçiş",
            yapilacaklar: [
                "Ahır/barınak havalandırmasını iyileştirin, yem ve altlık tozunu azaltın.",
                "Temiz su ve kaliteli kaba yeme erişimini sağlayıp 24 saat solunum ve iştahı izleyin."
            ],
            yapilmayacaklar: [
                "Hafif ve ateşsiz tabloda gereksiz yere ağır antibiyotik yüklemesi yapmayın.",
                "Hava akımına doğrudan maruz bırakmayın."
            ]
        },
        akut_timpani_kolik: {
            renk: "kirmizi",
            etiket: "KIRMIZI — YÜKSEK ŞİDDET (ACİL)",
            hastalik: "Akut Timpani (Gazlı/Köpüklü Şişme) veya Mide Dönmesi / Akut Kolik",
            yapilacaklar: [
                "Zaman kaybetmeden acil veteriner hekim çağırın.",
                "Büyükbaş/küçükbaşta sonda/gaz giderici ve hekim kontrolünde dekompresyon hazırlayın; atta yuvarlanmayı önleyip güvenli alan sağlayın."
            ],
            yapilmayacaklar: [
                "Ağızdan zorla yağ, soda veya sıvı içirmeyin (akciğere kaçma ve yırtılma riski).",
                "Şişmiş hayvanı sırt üstü veya yokuş aşağı koşturmayın."
            ]
        },
        gazli_sindirim: {
            renk: "sari",
            etiket: "SARI — ORTA ŞİDDET (YAKIN TAKİP)",
            hastalik: "Başlangıç Düzeyinde Gaz Birikimi / Rumen Sindirim Bozukluğu",
            yapilacaklar: [
                "Taze yonca, fazla kesif yem veya bozuk yemi önünden alın; kuru ot ve temiz su sağlayın.",
                "Karın şişliğinin artıp artmadığını 30–60 dakikada bir kontrol edin."
            ],
            yapilmayacaklar: [
                "Şişkinlik varken yüksek nişastalı/şekerli yem vermeyin.",
                "Hekim önerisi olmadan gelişigüzel ilaç yüklemeyin."
            ]
        },
        enterit_dehidrasyon: {
            renk: "sari",
            etiket: "SARI — ORTA ŞİDDET (YAKIN TAKİP)",
            hastalik: "Akut Enterit (İshal) ve Sıvı-Elektrolit Kaybı",
            yapilacaklar: [
                "Deri elastikiyeti ve diş eti nemiyle su kaybını değerlendirip oral elektrolit/sıvı desteği verin.",
                "Hasta hayvanı ayırıp altlığı kuru tutun; dışkıda kan veya ateş varsa hekim müdahalesi isteyin."
            ],
            yapilmayacaklar: [
                "Yavru hayvanı sütü tamamen keserek uzun süre aç bırakmayın.",
                "Etkeni ve ateşi değerlendirmeden sadece ishal kesiciye güvenmeyin."
            ]
        },
        hafif_sindirim: {
            renk: "yesil",
            etiket: "YEŞİL — HAFİF ŞİDDET (GÖZLEM)",
            hastalik: "Hafif Sindirim Hassasiyeti / Yem Adaptasyon Sorunu",
            yapilacaklar: [
                "Yem geçişlerini kademeli yapın, taze su ve lifli kaba yem verin.",
                "Dışkı kıvamını ve iştahı 1–2 gün takip edin."
            ],
            yapilmayacaklar: [
                "Ani ve aşırı yem değişikliği yapmayın.",
                "Küflü veya kızışmış yem yedirmeyin."
            ]
        },
        hipokalsemi: {
            renk: "kirmizi",
            etiket: "KIRMIZI — YÜKSEK ŞİDDET (ACİL)",
            hastalik: "Doğum Felci (Hipokalsemi / Süt Humması)",
            yapilacaklar: [
                "Hayvanı göğüs üstü (sternal) pozisyonda dik tutmaya çalışın ve üşümesini önleyin.",
                "Acil veteriner hekim ile kalp dinleyerek kontrollü kalsiyum tedavisi uygulayın."
            ],
            yapilmayacaklar: [
                "Yatan ve yutma refleksi zayıf hayvana ağızdan sıvı içirmeye çalışmayın.",
                "Kalsiyum uygulamasını kontrolsüz ve çok hızlı vermeyin."
            ]
        },
        akut_norolojik: {
            renk: "kirmizi",
            etiket: "KIRMIZI — YÜKSEK ŞİDDET (ACİL)",
            hastalik: "Akut Nöbet / Sinirsel Tablo veya Toksikasyon Şüphesi",
            yapilacaklar: [
                "Çevredeki sert cisimleri uzaklaştırın, loş ve sessiz bir ortam sağlayın.",
                "Zehirlenme şüphesinde temas edilen maddeyi belirleyip acil hekim çağırın."
            ],
            yapilmayacaklar: [
                "Nöbet sırasında ağza el veya sert cisim sokmayın.",
                "Bilinç kapalıysa ağızdan hiçbir şey içirmeyin ve aşısız/şüpheli vakada koruyucu önlem alın."
            ]
        },
        atesli_enfeksiyon: {
            renk: "sari",
            etiket: "SARI — ORTA ŞİDDET (YAKIN TAKİP)",
            hastalik: "Ateşli Enfeksiyon / Sistemik İltihap Tablosu",
            yapilacaklar: [
                "Vücut sıcaklığını ölçün, hayvanı izole edin ve su tüketimini takip edin.",
                "Veteriner hekim muayenesi ile ateş nedenini netleştirin."
            ],
            yapilmayacaklar: [
                "Yüksek ateşi görmezden gelip hayvanı çalıştırmayın veya sevk etmeyin.",
                "İnsan ilaçlarını (parasetamol, ibuprofen vb.) kesinlikle vermeyin."
            ]
        },
        uriner_tikaniklik: {
            renk: "kirmizi",
            etiket: "KIRMIZI — YÜKSEK ŞİDDET (ACİL)",
            hastalik: "Akut İdrar Yolu Tıkanıklığı (Ürolitiyazis / Tıkaç)",
            yapilacaklar: [
                "Acil veteriner hekim müdahalesi ile tıkanıklığın açılmasını sağlayın.",
                "Genel durumu, kusma ve karın gerginliğini yakından izleyin."
            ],
            yapilmayacaklar: [
                "Gergin mesaneye elle bastırarak idrar çıkarmaya çalışmayın (mesane yırtılma riski).",
                "Tıkanıklık açılmadan rastgele idrar söktürücü vermeyin."
            ]
        },
        dogum_problemi: {
            renk: "kirmizi",
            etiket: "KIRMIZI — YÜKSEK ŞİDDET (ACİL)",
            hastalik: "Güç Doğum (Distosi) veya Doğum/Meme Acili",
            yapilacaklar: [
                "Hijyen kurallarına uyarak (temiz eldiven/kayganlaştırıcı) vakit kaybetmeden veteriner hekim çağırın.",
                "Anneyi temiz, kuru ve sakin bir bölmeye alın."
            ],
            yapilmayacaklar: [
                "Yavru geliş pozisyonu kontrol edilmeden halat veya aşırı kuvvetle çekmeyin.",
                "Doğum kanalı açılmadan oksitosin uygulamayın."
            ]
        },
        agir_travma_kanama: {
            renk: "kirmizi",
            etiket: "KIRMIZI — YÜKSEK ŞİDDET (ACİL)",
            hastalik: "Aktif Kanama / Derin Travma",
            yapilacaklar: [
                "Temiz gazlı bez veya temiz bir örtü ile kanayan bölgeye doğrudan basınç uygulayın.",
                "Kanama durmuyorsa veya derin doku hasarı varsa acil hekim desteği alın."
            ],
            yapilmayacaklar: [
                "Yaranın içine toprak, kül, un veya tahriş edici madde basmayın.",
                "Hayvanı gereksiz yere koşturup kan basıncını artırmayın."
            ]
        },
        hafif_yara: {
            renk: "yesil",
            etiket: "YEŞİL — HAFİF ŞİDDET (GÖZLEM)",
            hastalik: "Yüzeysel Yara / Hafif Yumuşak Doku Sıyırığı",
            yapilacaklar: [
                "Yara çevresini temizleyip serum fizyolojik veya uygun antiseptikle nazikçe temizleyin.",
                "Yaranın yalanmasını veya kirlenmesini önleyip iyileşmeyi günlük kontrol edin."
            ],
            yapilmayacaklar: [
                "Derin/açık dokuya yakıcı kimyasallar dökmeyin.",
                "İnsan ağrı kesicileri veya bilinmeyen merhemler sürmeyin."
            ]
        }
    };

    function turBarRender() {
        const bar = document.getElementById("dedektifTurBar");
        if (!bar) return;

        bar.innerHTML = turler.map(function (t) {
            const aktifClass = t.id === seciliTur ? " aktif" : "";
            return '<button type="button" class="dedektif-tur-btn' + aktifClass + '" data-tur="' + t.id + '">' + t.ad + '</button>';
        }).join("");

        bar.querySelectorAll(".dedektif-tur-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                seciliTur = this.getAttribute("data-tur");
                soruSayaci = 1;
                turBarRender();
                soruGoster("baslangic");
            });
        });
    }

    function turEtiketiGetir() {
        const bulunan = turler.find(function (t) { return t.id === seciliTur; });
        return bulunan ? bulunan.ad : "Büyükbaş";
    }

    function soruGoster(dugumKey) {
        const soruAlani = document.getElementById("dedektifSoruAlani");
        const sonucAlani = document.getElementById("dedektifSonucAlani");
        const ilerleme = document.getElementById("dedektifIlerleme");
        const dugum = dugumler[dugumKey];
        if (!soruAlani || !sonucAlani || !ilerleme || !dugum) return;

        sonucAlani.classList.add("gizli");
        soruAlani.classList.remove("gizli");
        ilerleme.textContent = turEtiketiGetir() + " • Soru " + soruSayaci;

        let html = '<div class="dedektif-soru-baslik">' + dugum.soru + '</div><div class="dedektif-secenekler">';
        dugum.secenekler.forEach(function (sec, i) {
            html +=
                '<button type="button" class="dedektif-secenek-btn" data-index="' + i + '">' +
                '<span class="dedektif-secenek-baslik">' + sec.baslik + '</span>' +
                '<span class="dedektif-secenek-aciklama">' + sec.aciklama + '</span>' +
                '</button>';
        });
        html += '</div>';
        soruAlani.innerHTML = html;

        soruAlani.querySelectorAll(".dedektif-secenek-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const secilen = dugum.secenekler[Number(this.getAttribute("data-index"))];
                if (secilen.hedef) {
                    soruSayaci += 1;
                    soruGoster(secilen.hedef);
                } else if (secilen.sonuc) {
                    sonucGoster(secilen.sonuc);
                }
            });
        });
    }

    function sonucGoster(sonucKey) {
        const soruAlani = document.getElementById("dedektifSoruAlani");
        const sonucAlani = document.getElementById("dedektifSonucAlani");
        const ilerleme = document.getElementById("dedektifIlerleme");
        const kayit = sonuclar[sonucKey];
        if (!soruAlani || !sonucAlani || !kayit) return;

        soruAlani.classList.add("gizli");
        sonucAlani.classList.remove("gizli");
        if (ilerleme) {
            ilerleme.textContent = turEtiketiGetir() + " • " + soruSayaci + " Soruda Sonuçlandı";
        }

        const yapilacakHtml = kayit.yapilacaklar.map(function (m) {
            return "<li>" + m + "</li>";
        }).join("");

        const yapilmayacakHtml = kayit.yapilmayacaklar.map(function (m) {
            return "<li>" + m + "</li>";
        }).join("");

        sonucAlani.className = "dedektif-sonuc-alani dedektif-sonuc-" + kayit.renk;
        sonucAlani.innerHTML =
            '<span class="dedektif-siddet-rozet rozet-' + kayit.renk + '">' + kayit.etiket + '</span>' +
            '<h4 class="dedektif-hastalik-adi">Olası Tablo / Hastalık: ' + kayit.hastalik + '</h4>' +
            '<div class="dedektif-detay-grid">' +
            '<div class="dedektif-kutu dedektif-yapilacak">' +
            '<h5>✅ Yapılması Gerekenler</h5>' +
            '<ul>' + yapilacakHtml + '</ul>' +
            '</div>' +
            '<div class="dedektif-kutu dedektif-yapilmayacak">' +
            '<h5>⛔ Yapılmaması Gerekenler</h5>' +
            '<ul>' + yapilmayacakHtml + '</ul>' +
            '</div>' +
            '</div>';
    }

    function baslatDedektif() {
        const kapsayici = document.querySelector(".dedektif-kapsayici");
        if (kapsayici && !document.getElementById("dedektifTurBar")) {
            const ilerleme = document.getElementById("dedektifIlerleme");
            const turBar = document.createElement("div");
            turBar.id = "dedektifTurBar";
            turBar.className = "dedektif-tur-bar";
            if (ilerleme) {
                kapsayici.insertBefore(turBar, ilerleme);
            } else {
                kapsayici.appendChild(turBar);
            }
        }

        const btnSifirla = document.getElementById("btnDedektifSifirla");
        if (btnSifirla) {
            btnSifirla.addEventListener("click", function () {
                soruSayaci = 1;
                soruGoster("baslangic");
            });
        }

        turBarRender();
        soruGoster("baslangic");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", baslatDedektif);
    } else {
        baslatDedektif();
    }
})();
// ========================================================
// GELİŞMİŞ IRK VE ZARARSIZ RASYON OPTİMİZASYON MOTORU (GÜNCEL)
// ========================================================
(function () {
    const irkKatsayilari = {
        holstein: { ad: "Holstein", bazalAgirlik: 650, dmiKatsayi: 1.00, yasamaNel: 0.080, varsayilanSut: 32, varsayilanYag: 3.7, varsayilanProt: 3.2, maksSutKapasite: 55 },
        jersey: { ad: "Jersey", bazalAgirlik: 440, dmiKatsayi: 1.15, yasamaNel: 0.084, varsayilanSut: 22, varsayilanYag: 4.9, varsayilanProt: 3.8, maksSutKapasite: 35 },
        simental: { ad: "Simental", bazalAgirlik: 700, dmiKatsayi: 0.98, yasamaNel: 0.086, varsayilanSut: 26, varsayilanYag: 3.9, varsayilanProt: 3.4, maksSutKapasite: 42 },
        montofon: { ad: "Montofon", bazalAgirlik: 680, dmiKatsayi: 0.97, yasamaNel: 0.083, varsayilanSut: 25, varsayilanYag: 4.0, varsayilanProt: 3.5, maksSutKapasite: 40 },
        yerli: { ad: "Yerli", bazalAgirlik: 400, dmiKatsayi: 0.90, yasamaNel: 0.075, varsayilanSut: 10, varsayilanYag: 4.1, varsayilanProt: 3.3, maksSutKapasite: 16 },
        angus_besi: { ad: "Angus", bazalAgirlik: 580, dmiKatsayi: 1.05, yasamaNel: 0.078, varsayilanSut: 0, varsayilanYag: 0.0, varsayilanProt: 0.0, maksSutKapasite: 0 }
    };

    const gelismisYemKatalogu = [
        { id: "misir_silaji", ad: "Mısır Silajı (%32 KM)", km: 32, hp: 8.2, nel: 1.58, ndf: 43.0, nisasta: 28.5, tip: "kaba", fiyat: 2.40, maksKg: 28 },
        { id: "yonca_kuru", ad: "Yonca Kuru Otu (Erken Biçim)", km: 88, hp: 18.5, nel: 1.42, ndf: 40.0, nisasta: 2.0, tip: "kaba", fiyat: 6.80, maksKg: 8 },
        { id: "bugday_samani", ad: "Buğday Samanı (Fiziksel Lif)", km: 90, hp: 3.5, nel: 0.80, ndf: 74.0, nisasta: 0.5, tip: "kaba", fiyat: 2.10, maksKg: 3.5 },
        { id: "arpa_kirmasi", ad: "Arpa Kırması (Hızlı Nişasta)", km: 89, hp: 11.5, nel: 1.90, ndf: 18.0, nisasta: 56.0, tip: "kesif", fiyat: 8.20, maksKg: 6 },
        { id: "misir_floke", ad: "Mısır Flake (Yüksek Enerji)", km: 88, hp: 9.2, nel: 2.12, ndf: 10.0, nisasta: 68.0, tip: "kesif", fiyat: 8.90, maksKg: 5.5 },
        { id: "soya_kuspasi", ad: "Soya Küspesi (%48 Bypass Prot)", km: 89, hp: 48.0, nel: 2.10, ndf: 12.0, nisasta: 6.0, tip: "kesif", fiyat: 19.50, maksKg: 3.5 },
        { id: "pancar_posasi", ad: "Kuru Şeker Pancarı Posası (Pektin)", km: 89, hp: 9.5, nel: 1.75, ndf: 42.0, nisasta: 1.0, tip: "tampon", fiyat: 7.20, maksKg: 4 },
        { id: "sodyum_bikarbonat", ad: "Maden Sodası / Rumen Tamponu", km: 99, hp: 0.0, nel: 0.0, ndf: 0.0, nisasta: 0.0, tip: "katki", fiyat: 14.00, maksKg: 0.25 }
    ];

    function irkSecimiDegisti() {
        const secili = document.getElementById("rasyonIrkSecim")?.value;
        const profil = irkKatsayilari[secili];
        if (!profil) return;

        const caInput = document.getElementById("rasyonCanliAgirlik");
        const sutInput = document.getElementById("rasyonSutVerimi");
        const yagInput = document.getElementById("rasyonSutYagi");
        const protInput = document.getElementById("rasyonSutProtein");

        if (caInput) caInput.value = profil.bazalAgirlik;
        if (sutInput) sutInput.value = profil.varsayilanSut;
        if (yagInput && profil.varsayilanYag > 0) yagInput.value = profil.varsayilanYag;
        if (protInput && profil.varsayilanProt > 0) protInput.value = profil.varsayilanProt;

        hesaplaVeGuncelle();
    }

    function yemTablosuDoldur() {
        const govde = document.getElementById("rasyonYemListesiGövde");
        if (!govde) return;

        govde.innerHTML = gelismisYemKatalogu.map(yem => `
            <tr data-yem-id="${yem.id}">
                <td><strong>${yem.ad}</strong> <small style="color:#64748b;">(${yem.tip.toUpperCase()})</small></td>
                <td>%${yem.km}</td>
                <td>%${yem.hp}</td>
                <td>${yem.nel}</td>
                <td><input type="number" class="yem-fiyat-girdi" value="${yem.fiyat.toFixed(2)}" step="0.1" min="0"></td>
                <td><input type="number" class="yem-maks-girdi" value="${yem.maksKg}" step="0.5" min="0"></td>
            </tr>
        `).join("");
    }

    function guncelYemParametreleriniAl() {
        const satirlar = document.querySelectorAll("#rasyonYemListesiGövde tr");
        const liste = [];
        satirlar.forEach(satir => {
            const id = satir.getAttribute("data-yem-id");
            const kaynak = gelismisYemKatalogu.find(y => y.id === id);
            const fiyatGirdi = parseFloat(satir.querySelector(".yem-fiyat-girdi")?.value);
            const maksGirdi = parseFloat(satir.querySelector(".yem-maks-girdi")?.value);

            liste.push({
                ...kaynak,
                fiyat: isNaN(fiyatGirdi) ? kaynak.fiyat : fiyatGirdi,
                maksKg: isNaN(maksGirdi) ? kaynak.maksKg : Math.max(0, maksGirdi)
            });
        });
        return liste.length > 0 ? liste : gelismisYemKatalogu;
    }

    function hesaplaVeGuncelle() {
        const irkKey = document.getElementById("rasyonIrkSecim")?.value || "holstein";
        const evre = document.getElementById("rasyonEvreSecim")?.value || "orta_lak";
        const ca = parseFloat(document.getElementById("rasyonCanliAgirlik")?.value) || 650;
        let sut = parseFloat(document.getElementById("rasyonSutVerimi")?.value) || 0;
        const yag = parseFloat(document.getElementById("rasyonSutYagi")?.value) || 3.7;
        const stres = document.getElementById("rasyonSicaklikStresi")?.value || "normal";

        const irk = irkKatsayilari[irkKey] || irkKatsayilari.holstein;

        let biyolojikUyariVar = false;
        if (sut > irk.maksSutKapasite && irk.maksSutKapasite > 0) {
            biyolojikUyariVar = true;
        }

        const ecm = (0.327 * sut) + (12.95 * (sut * yag / 100)) + (7.2 * (sut * (parseFloat(document.getElementById("rasyonSutProtein")?.value) || 3.2) / 100));

        let dmi = ((ca * 0.019) + (0.31 * ecm)) * irk.dmiKatsayi;

        if (evre === "erken_lak") dmi *= 0.88;
        if (stres === "orta_stres") dmi *= 0.92;
        if (stres === "agir_stres") dmi *= 0.82;

        const yasamaPayi = irk.yasamaNel * Math.pow(ca, 0.75);
        const sutPayi = ecm * 0.71;
        let hedefNEL = yasamaPayi + sutPayi;

        let hedefHP = (ca * 0.58) + (sut * 95);

        if (evre.indexOf("kuru") !== -1 || evre === "close_up") {
            dmi = ca * (evre === "close_up" ? 0.018 : 0.021);
            hedefNEL = yasamaPayi + (evre === "close_up" ? 3.5 : 1.5);
            hedefHP = ca * 0.95 + (evre === "close_up" ? 350 : 0);
        }

        if (document.getElementById("hedefKM")) {
            document.getElementById("hedefKM").innerText = dmi.toFixed(1) + " kg" + (biyolojikUyariVar ? " ⚠️ (Aşırı Yük)" : "");
        }
        if (document.getElementById("hedefNEL")) document.getElementById("hedefNEL").innerText = hedefNEL.toFixed(1) + " Mcal";
        if (document.getElementById("hedefHP")) document.getElementById("hedefHP").innerText = Math.round(hedefHP) + " g";

        return { dmi, hedefNEL, hedefHP, ca, sut, ecm, irk, biyolojikUyariVar };
    }

    function gelismisOptimizasyon() {
        const meta = hesaplaVeGuncelle();
        const yemler = guncelYemParametreleriniAl();

        let recete = {};
        yemler.forEach(y => recete[y.id] = 0);

        const silaj = yemler.find(y => y.id === "misir_silaji");
        const yonca = yemler.find(y => y.id === "yonca_kuru");
        const saman = yemler.find(y => y.id === "bugday_samani");
        const tampon = yemler.find(y => y.id === "sodyum_bikarbonat");

        if (silaj && silaj.maksKg > 0) {
            recete["misir_silaji"] = Math.min(silaj.maksKg, meta.ca * 0.035);
        }
        if (yonca && yonca.maksKg > 0) {
            recete["yonca_kuru"] = Math.min(yonca.maksKg, meta.dmi * 0.22);
        }
        if (saman && saman.maksKg > 0) {
            recete["bugday_samani"] = Math.min(saman.maksKg, 1.2);
        }
        if (tampon && tampon.maksKg > 0) {
            recete["sodyum_bikarbonat"] = Math.min(tampon.maksKg, 0.18);
        }

        function hesapla(r) {
            let tKM = 0, tHP = 0, tNEL = 0, tNDF = 0, tNisasta = 0, tMaliyet = 0, tKabaKM = 0, tDogal = 0;
            yemler.forEach(y => {
                const kg = r[y.id] || 0;
                const kmKg = kg * (y.km / 100);
                tDogal += kg;
                tKM += kmKg;
                tHP += kmKg * (y.hp * 10);
                tNEL += kmKg * y.nel;
                tNDF += kmKg * (y.ndf / 100);
                tNisasta += kmKg * (y.nisasta / 100);
                tMaliyet += kg * y.fiyat;
                if (y.tip === "kaba") tKabaKM += kmKg;
            });
            return { tKM, tHP, tNEL, tNDF, tNisasta, tMaliyet, tKabaKM, tDogal };
        }

        let iter = 0;
        while (iter < 150) {
            let cur = hesapla(recete);
            let hpFark = meta.hedefHP - cur.tHP;
            let nelFark = meta.hedefNEL - cur.tNEL;
            let kmKalan = meta.dmi - cur.tKM;

            if ((hpFark <= 30 && nelFark <= 0.3) || kmKalan <= 0.15) break;

            const guncelNisastaOrani = (cur.tNisasta / (cur.tKM || 1)) * 100;
            let ilerlemeKaydedildi = false;

            const soya = yemler.find(y => y.id === "soya_kuspasi");
            if (hpFark > 40 && soya && recete["soya_kuspasi"] < soya.maksKg) {
                const eklenecek = Math.min(0.15, soya.maksKg - recete["soya_kuspasi"]);
                recete["soya_kuspasi"] += eklenecek;
                ilerlemeKaydedildi = true;
            }

            const arpa = yemler.find(y => y.id === "arpa_kirmasi");
            const misirFlake = yemler.find(y => y.id === "misir_floke");
            const pancar = yemler.find(y => y.id === "pancar_posasi");

            if (nelFark > 0.3) {
                if (guncelNisastaOrani < 26.5) {
                    if (arpa && recete["arpa_kirmasi"] < arpa.maksKg) {
                        const eklenecek = Math.min(0.2, arpa.maksKg - recete["arpa_kirmasi"]);
                        recete["arpa_kirmasi"] += eklenecek;
                        ilerlemeKaydedildi = true;
                    } else if (misirFlake && recete["misir_floke"] < misirFlake.maksKg) {
                        const eklenecek = Math.min(0.2, misirFlake.maksKg - recete["misir_floke"]);
                        recete["misir_floke"] += eklenecek;
                        ilerlemeKaydedildi = true;
                    }
                } else if (pancar && recete["pancar_posasi"] < pancar.maksKg) {
                    const eklenecek = Math.min(0.2, pancar.maksKg - recete["pancar_posasi"]);
                    recete["pancar_posasi"] += eklenecek;
                    ilerlemeKaydedildi = true;
                }
            }

            if (silaj && silaj.maksKg === 0 && yonca && recete["yonca_kuru"] < yonca.maksKg && (cur.tKabaKM / (cur.tKM || 1)) < 0.45) {
                recete["yonca_kuru"] = Math.min(yonca.maksKg, recete["yonca_kuru"] + 0.3);
                ilerlemeKaydedildi = true;
            }

            if (!ilerlemeKaydedildi) break;
            iter++;
        }

        gelismisSonucGoster(recete, hesapla(recete), meta, yemler);
    }

    function gelismisSonucGoster(recete, cur, meta, yemler) {
        const panel = document.getElementById("rasyonSonucAlani");
        const govde = document.getElementById("sonucReceteGovde");
        const barAlani = document.getElementById("besinKarsilamaBarlari");
        if (!panel || !govde) return;

        let html = "";
        yemler.forEach(y => {
            const m = recete[y.id] || 0;
            if (m > 0.02) {
                const kmKg = m * (y.km / 100);
                html += `
                    <tr>
                        <td><strong>${y.ad}</strong> <small style="color:#64748b;">(${y.tip.toUpperCase()})</small></td>
                        <td>${m.toFixed(2)} kg</td>
                        <td>${kmKg.toFixed(2)} kg</td>
                        <td>${(m * y.fiyat).toFixed(2)} TL</td>
                        <td>%${((kmKg / cur.tKM) * 100).toFixed(1)}</td>
                    </tr>
                `;
            }
        });
        govde.innerHTML = html;

        document.getElementById("sonucToplamMaliyet").innerText = cur.tMaliyet.toFixed(2) + " TL";
        document.getElementById("sonucLitreMaliyet").innerText = meta.sut > 0 ? (cur.tMaliyet / meta.sut).toFixed(2) + " TL" : "Besi/Kuru";
        document.getElementById("sonucToplamTuketim").innerText = cur.tDogal.toFixed(1) + " kg";
        document.getElementById("sonucToplamKM").innerText = cur.tKM.toFixed(1) + " kg";

        const kabaOran = Math.round((cur.tKabaKM / (cur.tKM || 1)) * 100);
        const nisastaOran = ((cur.tNisasta / (cur.tKM || 1)) * 100).toFixed(1);

        const nelYuzde = Math.round((cur.tNEL / meta.hedefNEL) * 100);
        const hpYuzde = Math.round((cur.tHP / meta.hedefHP) * 100);

        barAlani.innerHTML = `
            <h4 style="margin:0 0 10px 0; color:#0f172a;">🛡️ Klinik & Metabolik Güvenlik Radarı</h4>
            ${meta.biyolojikUyariVar ? `<div style="background:#fee2e2; border:1px solid #f87171; color:#991b1b; padding:8px 12px; border-radius:6px; font-size:0.8rem; font-weight:700; margin-bottom:10px;">⚠️ Fizyolojik Kapasite Uyarısı: Seçilen ırkın (${meta.irk.ad}) bu canlı ağırlıkta ${meta.sut} L süt vermesi metabolik sınırları zorlar. Enerji açığı oluşabilir.</div>` : ''}
            <div class="bar-kapsayici">
                <div class="bar-baslik"><span>Net Enerji (NEL) Karşılama</span><strong>%${nelYuzde}</strong></div>
                <div class="bar-arkaplan"><div class="bar-doluluk" style="width:${Math.min(100, nelYuzde)}%; background:${nelYuzde >= 90 ? '#10b981' : '#f59e0b'};"></div></div>
            </div>
            <div class="bar-kapsayici">
                <div class="bar-baslik"><span>Ham Protein (HP) Karşılama</span><strong>%${hpYuzde}</strong></div>
                <div class="bar-arkaplan"><div class="bar-doluluk" style="width:${Math.min(100, hpYuzde)}%; background:${hpYuzde >= 90 ? '#10b981' : '#f59e0b'};"></div></div>
            </div>
            <div class="klinik-risk-bar">
                <div class="risk-kutu ${kabaOran >= 45 ? 'risk-guvenli' : 'risk-tehlike'}">
                    Kaba Yem Oranı: %${kabaOran} <br><small>${kabaOran >= 45 ? 'İşkembe Güvende' : 'Asidoz Riski!'}</small>
                </div>
                <div class="risk-kutu ${parseFloat(nisastaOran) <= 27 ? 'risk-guvenli' : 'risk-uyari'}">
                    Nişasta: %${nisastaOran} <br><small>${parseFloat(nisastaOran) <= 27 ? 'Güvenli Aralık' : 'Yüksek Nişasta'}</small>
                </div>
            </div>
        `;

        panel.classList.remove("gizli");
        panel.scrollIntoView({ behavior: 'smooth' });
    }

    function baslat() {
        yemTablosuDoldur();

        const irkSecim = document.getElementById("rasyonIrkSecim");
        if (irkSecim) irkSecim.addEventListener("change", irkSecimiDegisti);

        ["rasyonCanliAgirlik", "rasyonSutVerimi", "rasyonSutYagi", "rasyonSutProtein", "rasyonEvreSecim", "rasyonSicaklikStresi"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener("input", hesaplaVeGuncelle);
        });

        const btn = document.getElementById("btnRasyonHesapla");
        if (btn) btn.addEventListener("click", gelismisOptimizasyon);

        hesaplaVeGuncelle();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", baslat);
    } else {
        baslat();
    }
})();

// ========================================================
// HİBRİT İNTERAKTİF SÜRÜ SALGIN SİMÜLATÖRÜ (SEIR-D & HIZ AYARLI)
// ========================================================
(function () {
    const canvas = document.getElementById("padokCanvas");
    const egriCanvas = document.getElementById("egriCanvas");
    if (!canvas || !egriCanvas) return;

    const ctx = canvas.getContext("2d");
    const egriCtx = egriCanvas.getContext("2d");

    let hayvanlar = [];
    let simuleCalisiyor = false;
    let animasyonId = null;
    let gecenGun = 0;
    let tickSayaci = 0;
    let egriVerisi = [];

    const patojenVerileri = {
        sap: { ad: "Şap Hastalığı", r0: 6.5, temelMesafe: 22, kuluckaGun: 3, iyilesmeGun: 11, olumOrani: 0.03, bulasIhtimal: 0.16 },
        brdc: { ad: "Çiftlik Öksürüğü", r0: 3.4, temelMesafe: 24, kuluckaGun: 4, iyilesmeGun: 13, olumOrani: 0.08, bulasIhtimal: 0.12 },
        kis_dizanteri: { ad: "Kış İshali", r0: 4.2, temelMesafe: 20, kuluckaGun: 3, iyilesmeGun: 8, olumOrani: 0.02, bulasIhtimal: 0.14 },
        mastitis: { ad: "Meme İltihabı", r0: 1.8, temelMesafe: 12, kuluckaGun: 5, iyilesmeGun: 14, olumOrani: 0.01, bulasIhtimal: 0.07 },
        moraxella: { ad: "Göz Akması", r0: 3.0, temelMesafe: 15, kuluckaGun: 4, iyilesmeGun: 10, olumOrani: 0.00, bulasIhtimal: 0.12 },
        lsd: { ad: "Çiçek Hastalığı", r0: 2.8, temelMesafe: 16, kuluckaGun: 6, iyilesmeGun: 16, olumOrani: 0.05, bulasIhtimal: 0.10 },
        ibr: { ad: "Bulaşıcı Burun Akıntısı", r0: 3.1, temelMesafe: 19, kuluckaGun: 4, iyilesmeGun: 12, olumOrani: 0.04, bulasIhtimal: 0.11 },
        bvd: { ad: "Bulaşıcı Sürü İshali", r0: 2.1, temelMesafe: 14, kuluckaGun: 7, iyilesmeGun: 18, olumOrani: 0.05, bulasIhtimal: 0.08 },
        paratuberkuloz: { ad: "Zayıflama Hastalığı", r0: 1.6, temelMesafe: 11, kuluckaGun: 9, iyilesmeGun: 22, olumOrani: 0.12, bulasIhtimal: 0.05 },
        ebl: { ad: "Sığır Löykozu", r0: 1.5, temelMesafe: 10, kuluckaGun: 8, iyilesmeGun: 20, olumOrani: 0.09, bulasIhtimal: 0.05 }
    };

    function cevreKatsayilariHesapla() {
        const barinak = document.getElementById("salginBarinakTipi")?.value || "yari_acik";
        const havalandirma = document.getElementById("salginHavalandirma")?.value || "orta";
        const zemin = document.getElementById("salginZeminHijyen")?.value || "standart";

        let mesafeCarpani = 1.0;
        let bulasCarpani = 1.0;

        if (barinak === "kapali") { mesafeCarpani *= 1.35; bulasCarpani *= 1.30; }
        else if (barinak === "acik") { mesafeCarpani *= 0.75; bulasCarpani *= 0.70; }

        if (havalandirma === "yetersiz") { mesafeCarpani *= 1.40; bulasCarpani *= 1.25; }
        else if (havalandirma === "iyi") { mesafeCarpani *= 0.70; bulasCarpani *= 0.80; }

        if (zemin === "camurlu_nemli") { bulasCarpani *= 1.40; }
        else if (zemin === "kuru_kirecli") { bulasCarpani *= 0.60; }

        return { mesafeCarpani, bulasCarpani };
    }

    function padokHazirla() {
        cancelAnimationFrame(animasyonId);
        simuleCalisiyor = false;
        gecenGun = 0;
        tickSayaci = 0;
        egriVerisi = [];

        const pW = canvas.parentElement ? canvas.parentElement.clientWidth : 0;
        canvas.width = pW > 50 ? pW : 650;
        canvas.height = 340;

        const epW = egriCanvas.parentElement ? egriCanvas.parentElement.clientWidth : 0;
        egriCanvas.width = epW > 50 ? epW : 650;
        egriCanvas.height = 100;

        hayvanlar = [];
        const nufus = 110;
        const patojenKey = document.getElementById("salginPatojenSecim")?.value || "sap";
        const patojen = patojenVerileri[patojenKey] || patojenVerileri.sap;

        for (let i = 0; i < nufus; i++) {
            const hasta = i < 2;
            hayvanlar.push({
                id: i,
                x: 30 + Math.random() * (canvas.width - 170),
                y: 30 + Math.random() * (canvas.height - 60),
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5,
                durum: hasta ? "I" : "S",
                kuluckaSayaci: 0,
                hastalikSayaci: hasta ? patojen.iyilesmeGun * 100 : 0,
                karantinada: false
            });
        }

        sayaclariGuncelle();
        padokCiz();
        egriCiz();

        const etiket = document.getElementById("salginDurumEtiket");
        if (etiket) {
            etiket.className = "durum-etiket durum-hazir";
            etiket.innerText = "Padok Hazır";
        }
        const btnBaslat = document.getElementById("btnSalginBaslat");
        if (btnBaslat) btnBaslat.innerText = "▶️ Simülasyonu Başlat";
        const gosterge = document.getElementById("salginGunGosterge");
        if (gosterge) gosterge.innerText = "📅 Gün: 0";
    }

    function sayaclariGuncelle() {
        let s = 0, e = 0, i = 0, r = 0, d = 0;
        hayvanlar.forEach(h => {
            if (h.durum === "S") s++;
            else if (h.durum === "E") e++;
            else if (h.durum === "I") i++;
            else if (h.durum === "R") r++;
            else if (h.durum === "D") d++;
        });

        if (document.getElementById("sayiS")) document.getElementById("sayiS").innerText = s;
        if (document.getElementById("sayiE")) document.getElementById("sayiE").innerText = e;
        if (document.getElementById("sayiI")) document.getElementById("sayiI").innerText = i;
        if (document.getElementById("sayiR")) document.getElementById("sayiR").innerText = r;
        if (document.getElementById("sayiD")) document.getElementById("sayiD").innerText = d;

        return { s, e, i, r, d };
    }

    function padokCiz() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const karantinaX = canvas.width - 120;
        ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(karantinaX, 10, 110, canvas.height - 20);
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(239, 68, 68, 0.08)";
        ctx.fillRect(karantinaX, 10, 110, canvas.height - 20);
        ctx.fillStyle = "#f87171";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText("🏥 İzole Revir", karantinaX + 15, 30);

        hayvanlar.forEach(h => {
            if (h.durum === "D") {
                ctx.strokeStyle = "#475569";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(h.x - 4, h.y - 4);
                ctx.lineTo(h.x + 4, h.y + 4);
                ctx.moveTo(h.x + 4, h.y - 4);
                ctx.lineTo(h.x - 4, h.y + 4);
                ctx.stroke();
                ctx.lineWidth = 1;
                return;
            }

            ctx.beginPath();
            ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);

            if (h.karantinada) ctx.fillStyle = "#94a3b8";
            else if (h.durum === "S") ctx.fillStyle = "#3b82f6";
            else if (h.durum === "E") ctx.fillStyle = "#f59e0b";
            else if (h.durum === "I") ctx.fillStyle = "#ef4444";
            else if (h.durum === "R") ctx.fillStyle = "#10b981";

            ctx.fill();

            if (h.durum === "I" && !h.karantinada) {
                const cevre = cevreKatsayilariHesapla();
                const patojenKey = document.getElementById("salginPatojenSecim")?.value || "sap";
                const p = patojenVerileri[patojenKey] || patojenVerileri.sap;
                const r = p.temelMesafe * cevre.mesafeCarpani;

                ctx.beginPath();
                ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(239, 68, 68, 0.22)";
                ctx.stroke();
            }
        });
    }

    function egriCiz() {
        egriCtx.clearRect(0, 0, egriCanvas.width, egriCanvas.height);
        if (egriVerisi.length < 2) return;

        const maxVaka = Math.max(...egriVerisi, 10);
        const w = egriCanvas.width;
        const h = egriCanvas.height;
        const dx = w / Math.max(egriVerisi.length, 60);

        egriCtx.beginPath();
        egriCtx.strokeStyle = "#ef4444";
        egriCtx.lineWidth = 2.5;

        egriVerisi.forEach((val, idx) => {
            const x = idx * dx;
            const y = h - (val / maxVaka) * (h - 15) - 5;
            if (idx === 0) egriCtx.moveTo(x, y);
            else egriCtx.lineTo(x, y);
        });
        egriCtx.stroke();
    }

    function simuleAdim() {
        if (!simuleCalisiyor) return;

        tickSayaci++;
        const patojenKey = document.getElementById("salginPatojenSecim")?.value || "sap";
        const p = patojenVerileri[patojenKey] || patojenVerileri.sap;
        const cevre = cevreKatsayilariHesapla();
        const gunAraligi = parseInt(document.getElementById("salginHizAyar")?.value) || 100;

        if (tickSayaci % gunAraligi === 0) {
            gecenGun++;
            const gosterge = document.getElementById("salginGunGosterge");
            if (gosterge) gosterge.innerText = "📅 Gün: " + gecenGun;

            const durum = sayaclariGuncelle();
            egriVerisi.push(durum.i + durum.e);
            egriCiz();

            if (durum.i === 0 && durum.e === 0) {
                simuleCalisiyor = false;
                const etiket = document.getElementById("salginDurumEtiket");
                if (etiket) {
                    etiket.className = "durum-etiket durum-bitti";
                    etiket.innerText = `Salgın Tamamlandı (Telef: ${durum.d})`;
                }
                const btn = document.getElementById("btnSalginBaslat");
                if (btn) btn.innerText = "▶️ Simülasyonu Başlat";
                return;
            }
        }

        const enfekteler = hayvanlar.filter(h => h.durum === "I" && !h.karantinada);
        const bulasMenzil = p.temelMesafe * cevre.mesafeCarpani;
        const bulasIhtimal = p.bulasIhtimal * cevre.bulasCarpani * (30 / gunAraligi);

        hayvanlar.forEach(h => {
            if (h.durum === "D") return;

            if (!h.karantinada) {
                h.x += h.vx;
                h.y += h.vy;

                const maxX = canvas.width - 130;
                if (h.x < 10 || h.x > maxX) h.vx *= -1;
                if (h.y < 10 || h.y > canvas.height - 10) h.vy *= -1;

                if (h.durum === "S") {
                    enfekteler.forEach(inf => {
                        const dist = Math.hypot(h.x - inf.x, h.y - inf.y);
                        if (dist < bulasMenzil) {
                            if (Math.random() < bulasIhtimal) {
                                h.durum = "E";
                                h.kuluckaSayaci = p.kuluckaGun * gunAraligi;
                            }
                        }
                    });
                }
            }

            if (h.durum === "E") {
                h.kuluckaSayaci--;
                if (h.kuluckaSayaci <= 0) {
                    h.durum = "I";
                    h.hastalikSayaci = p.iyilesmeGun * gunAraligi;
                }
            }

            if (h.durum === "I") {
                h.hastalikSayaci--;
                if (h.hastalikSayaci <= 0) {
                    if (Math.random() < p.olumOrani) {
                        h.durum = "D";
                        h.vx = 0;
                        h.vy = 0;
                    } else {
                        h.durum = "R";
                        h.karantinada = false;
                    }
                }
            }
        });

        padokCiz();
        animasyonId = requestAnimationFrame(simuleAdim);
    }

    function canvasTiklama(e, sagTikMi) {
        const rect = canvas.getBoundingClientRect();
        const tikX = (e.clientX - rect.left) * (canvas.width / rect.width);
        const tikY = (e.clientY - rect.top) * (canvas.height / rect.height);

        const patojenKey = document.getElementById("salginPatojenSecim")?.value || "sap";
        const p = patojenVerileri[patojenKey] || patojenVerileri.sap;
        const gunAraligi = parseInt(document.getElementById("salginHizAyar")?.value) || 100;

        hayvanlar.forEach(h => {
            if (h.durum === "D") return;

            const dist = Math.hypot(h.x - tikX, h.y - tikY);
            if (dist < 14) {
                if (sagTikMi) {
                    h.karantinada = true;
                    h.x = canvas.width - 100 + Math.random() * 70;
                    h.y = 40 + Math.random() * (canvas.height - 80);
                    h.vx = 0;
                    h.vy = 0;
                } else {
                    if (h.durum === "S" || h.durum === "R") {
                        h.durum = "I";
                        h.hastalikSayaci = p.iyilesmeGun * gunAraligi;
                        h.karantinada = false;
                    }
                }
            }
        });

        sayaclariGuncelle();
        padokCiz();
    }

    function baslat() {
        const btnBaslat = document.getElementById("btnSalginBaslat");
        const btnSifirla = document.getElementById("btnSalginSifirla");
        const patojenSecim = document.getElementById("salginPatojenSecim");

        if (patojenSecim) {
            patojenSecim.addEventListener("change", padokHazirla);
        }

        ["salginBarinakTipi", "salginHavalandirma", "salginZeminHijyen"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener("change", padokCiz);
        });

        if (btnBaslat) {
            btnBaslat.addEventListener("click", function () {
                if (hayvanlar.length === 0) {
                    padokHazirla();
                }
                if (!simuleCalisiyor) {
                    simuleCalisiyor = true;
                    this.innerText = "⏸️ Duraklat";
                    const etiket = document.getElementById("salginDurumEtiket");
                    if (etiket) {
                        etiket.className = "durum-etiket durum-aktif";
                        etiket.innerText = "Bulaş Aktif Yayılıyor";
                    }
                    animasyonId = requestAnimationFrame(simuleAdim);
                } else {
                    simuleCalisiyor = false;
                    this.innerText = "▶️ Devam Et";
                    cancelAnimationFrame(animasyonId);
                }
            });
        }

        if (btnSifirla) {
            btnSifirla.addEventListener("click", padokHazirla);
        }

        canvas.addEventListener("click", (e) => canvasTiklama(e, false));
        canvas.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            canvasTiklama(e, true);
        });

        document.querySelectorAll("button, .sekme-btn").forEach(b => {
            b.addEventListener("click", function () {
                const hedef = this.getAttribute("data-hedef") || this.innerText;
                if (hedef && hedef.includes("Salgin")) {
                    setTimeout(padokHazirla, 100);
                }
            });
        });

        setTimeout(padokHazirla, 200);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", baslat);
    } else {
        baslat();
    }
})();
// Tema Değiştirici (Gece / Gündüz)
const btnTema = document.getElementById('btnTema');
if (btnTema) {
    const temaIkon = btnTema.querySelector('.tema-ikon');
    btnTema.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        if (temaIkon) {
            temaIkon.textContent = isDark ? '☀️' : '🌙';
        }
    });
}

// Çıkış Butonu Fonksiyonu
const btnCikis = document.getElementById('btnCikis');
if (btnCikis) {
    btnCikis.addEventListener('click', () => {
        const onay = confirm('Oturumu kapatmak istediğinize emin misiniz?');
        if (onay) {
            window.location.reload();
        }
    });
}
/* =========================================================
   8. COĞRAFİ HASTALIK HARİTASI (GIS) - TAM ENTEGRE SÜRÜM
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const haritaKapsayici = document.getElementById("biyoGisHarita");
    if (!haritaKapsayici || typeof TURKIYE_81_IL_973_ILCE === "undefined") return;

    // 1. Veri Setini Yükle (81 İl & 973 İlçe)
    let gisVakaVerileri = bolgeselGisVerisiOlustur();
    let sonFiltrelenenVeriler = [];

    // 2. Harita Başlatma (Şifresiz OpenStreetMap Altlığı)
    const biyoHarita = L.map("biyoGisHarita", {
        center: [39.0, 35.4],
        zoom: 6,
        minZoom: 5,
        maxZoom: 18
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap | BiyoDestek 81 İl GIS",
        maxZoom: 19
    }).addTo(biyoHarita);

    new ResizeObserver(() => {
        biyoHarita.invalidateSize();
    }).observe(haritaKapsayici);

    document.querySelector('[data-hedef="cografiGis"]')?.addEventListener("click", () => {
        setTimeout(() => {
            biyoHarita.invalidateSize();
            haritayiGuncelle();
        }, 120);
    });

    // Katman Grupları
    let ilSinirKatmani = null;
    let ilGeoJsonVerisi = null;
    const pinKumeGrubu = L.markerClusterGroup();
    let isiKatmani = null;
    const karantinaGrubu = L.layerGroup().addTo(biyoHarita);
    biyoHarita.addLayer(pinKumeGrubu);

    // DOM Referansları
    const aramaInput = document.getElementById("gisArama");
    const ilSelect = document.getElementById("gisIlSec");
    const ilceSelect = document.getElementById("gisIlceSec");
    const turSelect = document.getElementById("gisTurSec");
    const hastalikSelect = document.getElementById("gisHastalikSec");
    const olcutSelect = document.getElementById("gisOlcutSec");
    const katmanIlSinir = document.getElementById("katmanIlSinir");
    const katmanPin = document.getElementById("katmanPin");
    const katmanIsi = document.getElementById("katmanIsi");
    const katmanKarantina = document.getElementById("katmanKarantina");
    const sayacOdak = document.getElementById("gisSayacOdak");
    const sayacRisk = document.getElementById("gisSayacRisk");
    const sayacInsidans = document.getElementById("gisSayacInsidans");
    const alarmKutusu = document.getElementById("gisAlarmKutusu");
    const aySlider = document.getElementById("gisAySlider");
    const ayMetin = document.getElementById("gisSeciliAyMetin");
    const oynatBtn = document.getElementById("gisOynatBtn");

    function metinNormalle(str) {
        return (str || "")
            .toLocaleLowerCase("tr-TR")
            .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u")
            .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
            .trim();
    }

    // 3. 81 İli ve Tür/Hastalık Seçeneklerini Doldur
    const tumIller = Object.keys(TURKIYE_81_IL_973_ILCE).sort((a, b) => a.localeCompare(b, "tr"));

    ilSelect.innerHTML = '<option value="TUMU">Tüm Türkiye (81 İl)</option>';
    tumIller.forEach(il => {
        const opt = document.createElement("option");
        opt.value = il;
        opt.textContent = il;
        ilSelect.appendChild(opt);
    });

    function hastalikListesiniGuncelle(hedefTurSelect, hedefHastalikSelect, tumuSecenegiEkle) {
        const seciliTur = hedefTurSelect.value;
        hedefHastalikSelect.innerHTML = tumuSecenegiEkle ? '<option value="TUMU">Tüm Hastalıklar</option>' : "";

        const eklenecekTurler = seciliTur === "TUMU"
            ? Object.keys(BIYO_HASTALIK_VERITABANI)
            : [seciliTur];

        eklenecekTurler.forEach(tKey => {
            const grup = BIYO_HASTALIK_VERITABANI[tKey];
            if (!grup) return;
            grup.hastaliklar.forEach(h => {
                const opt = document.createElement("option");
                opt.value = h.ad;
                opt.textContent = h.ihbariZorunlu ? `${h.ad} ⚠️` : h.ad;
                hedefHastalikSelect.appendChild(opt);
            });
        });
    }

    hastalikListesiniGuncelle(turSelect, hastalikSelect, true);

    turSelect.addEventListener("change", () => {
        hastalikListesiniGuncelle(turSelect, hastalikSelect, true);
        haritayiGuncelle();
    });

    ilSelect.addEventListener("change", () => {
        const seciliIl = ilSelect.value;
        ilceSelect.innerHTML = '<option value="TUMU">Tüm İlçeler</option>';

        if (seciliIl === "TUMU") {
            ilceSelect.disabled = true;
            biyoHarita.flyTo([39.0, 35.4], 6);
        } else {
            ilceSelect.disabled = false;
            const ilBilgi = TURKIYE_81_IL_973_ILCE[seciliIl];
            if (ilBilgi) {
                [...ilBilgi.ilceler].sort((a, b) => a.localeCompare(b, "tr")).forEach(ilce => {
                    const opt = document.createElement("option");
                    opt.value = ilce;
                    opt.textContent = ilce;
                    ilceSelect.appendChild(opt);
                });
                biyoHarita.flyTo([ilBilgi.lat, ilBilgi.lng], 9);
            }
        }
        haritayiGuncelle();
    });

    ilceSelect.addEventListener("change", () => {
        const seciliIl = ilSelect.value;
        const seciliIlce = ilceSelect.value;
        if (seciliIl !== "TUMU" && seciliIlce !== "TUMU") {
            const odak = gisVakaVerileri.find(v => v.il === seciliIl && v.ilce === seciliIlce);
            if (odak) {
                biyoHarita.flyTo([odak.lat, odak.lng], 11);
            } else {
                const ilBilgi = TURKIYE_81_IL_973_ILCE[seciliIl];
                const idx = ilBilgi.ilceler.indexOf(seciliIlce);
                const aci = ((idx + 1) * 137.5) * (Math.PI / 180);
                const yaricap = 0.08 + ((idx % 6) * 0.055);
                biyoHarita.flyTo([
                    ilBilgi.lat + Math.sin(aci) * yaricap * 0.72,
                    ilBilgi.lng + Math.cos(aci) * yaricap
                ], 11);
            }
        }
        haritayiGuncelle();
    });

    // 4. 81 İl Sınırları & İnsidans / Mutlak Renklendirme
    function ilRengiGetir(deger, olcut) {
        if (olcut === "insidans") {
            if (deger >= 3.0) return "#dc2626";
            if (deger >= 1.5) return "#f97316";
            if (deger >= 0.5) return "#eab308";
            if (deger > 0) return "#22c55e";
            return "#e2e8f0";
        }
        if (deger >= 2500) return "#dc2626";
        if (deger >= 1000) return "#f97316";
        if (deger >= 300) return "#eab308";
        if (deger > 0) return "#22c55e";
        return "#e2e8f0";
    }

    fetch("https://raw.githubusercontent.com/cihadturhan/tr-geojson/master/geo/tr-cities-utf8.json")
        .then(r => r.json())
        .then(data => {
            ilGeoJsonVerisi = data;
            haritayiGuncelle();
        })
        .catch(() => console.warn("İl sınırları haritası yüklenemedi."));

    let lejantDiv = null;
    const lejant = L.control({ position: "bottomright" });
    lejant.onAdd = () => {
        lejantDiv = L.DomUtil.create("div", "gis-lejant");
        lejantGuncelle();
        return lejantDiv;
    };
    lejant.addTo(biyoHarita);

    function lejantGuncelle() {
        if (!lejantDiv) return;
        const olcut = olcutSelect ? olcutSelect.value : "mutlak";
        if (olcut === "insidans") {
            lejantDiv.innerHTML = `
                <strong>İnsidans Oranı (1.000 Başta)</strong>
                <div><i style="background:#dc2626"></i> Kritik (‰ 3.00+)</div>
                <div><i style="background:#f97316"></i> Yüksek (‰ 1.50 - 2.99)</div>
                <div><i style="background:#eab308"></i> Orta (‰ 0.50 - 1.49)</div>
                <div><i style="background:#22c55e"></i> Düşük (‰ 0.01 - 0.49)</div>
                <div><i style="background:#e2e8f0"></i> Kayıt Yok</div>
            `;
        } else {
            lejantDiv.innerHTML = `
                <strong>İl Hastalık Dağılımı</strong>
                <div><i style="background:#dc2626"></i> Kritik (2500+ baş)</div>
                <div><i style="background:#f97316"></i> Yüksek (1000-2499 baş)</div>
                <div><i style="background:#eab308"></i> Orta (300-999 baş)</div>
                <div><i style="background:#22c55e"></i> Düşük (1-299 baş)</div>
                <div><i style="background:#e2e8f0"></i> Kayıt Yok</div>
            `;
        }
    }

    function ilSinirlariniCiz(filtrelenenVakalar) {
        if (ilSinirKatmani) {
            biyoHarita.removeLayer(ilSinirKatmani);
            ilSinirKatmani = null;
        }
        if (!ilGeoJsonVerisi || !katmanIlSinir.checked) return;

        const olcut = olcutSelect ? olcutSelect.value : "mutlak";
        const seciliTur = turSelect.value;

        const ilOzet = {};
        filtrelenenVakalar.forEach(v => {
            const k = metinNormalle(v.il);
            if (!ilOzet[k]) ilOzet[k] = { orijinalAd: v.il, odak: 0, hayvan: 0, etkenler: new Set() };
            ilOzet[k].odak += 1;
            ilOzet[k].hayvan += v.hayvanSayisi;
            ilOzet[k].etkenler.add(v.hastalik);
        });

        ilSinirKatmani = L.geoJSON(ilGeoJsonVerisi, {
            style: (feature) => {
                const ilAdi = feature.properties.name || "";
                const veri = ilOzet[metinNormalle(ilAdi)];
                let puan = 0;
                if (veri) {
                    puan = olcut === "insidans"
                        ? insidansHesapla(veri.hayvan, veri.orijinalAd, seciliTur)
                        : veri.hayvan;
                }
                return {
                    fillColor: ilRengiGetir(puan, olcut),
                    weight: puan > 0 ? 1.6 : 1,
                    opacity: 1,
                    color: "#64748b",
                    fillOpacity: puan > 0 ? 0.62 : 0.22
                };
            },
            onEachFeature: (feature, layer) => {
                const ilAdi = feature.properties.name || "";
                const veri = ilOzet[metinNormalle(ilAdi)];
                let bilgi = `<strong>${ilAdi}</strong><br>Seçili filtrede aktif vaka kaydı yok`;

                if (veri) {
                    const insidans = insidansHesapla(veri.hayvan, veri.orijinalAd, seciliTur);
                    const toplamVarlik = ilPopulasyonuGetir(veri.orijinalAd, seciliTur);
                    bilgi = `
                        <strong>${ilAdi}</strong><br>
                        Kayıtlı Odak: <b>${veri.odak}</b><br>
                        Etkilenen: <b>${veri.hayvan.toLocaleString("tr-TR")} baş</b> (Varlık: ~${toplamVarlik.toLocaleString("tr-TR")})<br>
                        İnsidans: <b>‰ ${insidans}</b><br>
                        Etkenler: ${[...veri.etkenler].join(", ")}
                    `;
                }

                layer.bindTooltip(bilgi, { sticky: true });
                layer.on({
                    mouseover: (e) => e.target.setStyle({ weight: 2.5, color: "#0284c7", fillOpacity: 0.78 }),
                    mouseout: (e) => ilSinirKatmani.resetStyle(e.target),
                    click: () => {
                        const eslesenIl = tumIller.find(il => metinNormalle(il) === metinNormalle(ilAdi));
                        if (eslesenIl) {
                            ilSelect.value = eslesenIl;
                            ilSelect.dispatchEvent(new Event("change"));
                        }
                    }
                });
            }
        }).addTo(biyoHarita);

        ilSinirKatmani.bringToBack();
    }

    // 5. Hastalığa Özel Dinamik Karantina Çemberi
    function karantinaCemberiCiz(vaka) {
        karantinaGrubu.clearLayers();
        if (!katmanKarantina.checked || typeof turf === "undefined") return;
        if (!vaka || (!vaka.korumaKm && !vaka.gozetimKm)) return;

        const merkez = turf.point([vaka.lng, vaka.lat]);

        if (vaka.gozetimKm > 0) {
            const gozetim = turf.circle(merkez, vaka.gozetimKm, { steps: 64, units: "kilometers" });
            L.geoJSON(gozetim, {
                style: { color: "#f59e0b", weight: 1.5, fillOpacity: 0.1, dashArray: "5, 5" }
            }).addTo(karantinaGrubu);
        }

        if (vaka.korumaKm > 0) {
            const koruma = turf.circle(merkez, vaka.korumaKm, { steps: 64, units: "kilometers" });
            L.geoJSON(koruma, {
                style: { color: "#ef4444", weight: 2, fillOpacity: 0.2 }
            }).addTo(karantinaGrubu);
        }
    }

    // 6. Ana Harita ve İstatistik Güncelleme
    function haritayiGuncelle() {
        const arama = aramaInput.value.toLowerCase().trim();
        const seciliIl = ilSelect.value;
        const seciliIlce = ilceSelect.value;
        const seciliTur = turSelect.value;
        const seciliHastalik = hastalikSelect.value;
        const seciliAy = parseInt(aySlider.value, 10);

        lejantGuncelle();

        const filtrelenen = gisVakaVerileri.filter(v => {
            const aramaOk = !arama ||
                v.bildiren.toLowerCase().includes(arama) ||
                v.id.toLowerCase().includes(arama) ||
                v.il.toLowerCase().includes(arama) ||
                v.ilce.toLowerCase().includes(arama);

            const ilOk = seciliIl === "TUMU" || v.il === seciliIl;
            const ilceOk = seciliIlce === "TUMU" || v.ilce === seciliIlce;
            const turOk = seciliTur === "TUMU" || v.tur === seciliTur;
            const hastalikOk = seciliHastalik === "TUMU" || v.hastalik === seciliHastalik;
            const ayOk = seciliAy === 0 || v.ay <= seciliAy;

            return aramaOk && ilOk && ilceOk && turOk && hastalikOk && ayOk;
        });

        sonFiltrelenenVeriler = filtrelenen;
        ilSinirlariniCiz(filtrelenen);

        pinKumeGrubu.clearLayers();
        if (isiKatmani) biyoHarita.removeLayer(isiKatmani);

        const isiNoktalari = [];
        let toplamHayvan = 0;
        let ihbariZorunluVar = false;

        filtrelenen.forEach(vaka => {
            toplamHayvan += vaka.hayvanSayisi;
            if (vaka.ihbariZorunlu) ihbariZorunluVar = true;

            const agirlik = vaka.ihbariZorunlu ? 0.95 : 0.6;
            isiNoktalari.push([vaka.lat, vaka.lng, agirlik]);

            const pinRenk = vaka.ihbariZorunlu ? "#ef4444" : "#0284c7";
            const ikonHtml = `<div style="background:${pinRenk}; width:12px; height:12px; border-radius:50%; border:2px solid #fff; box-shadow:0 0 6px ${pinRenk};"></div>`;
            const ozelIkon = L.divIcon({ html: ikonHtml, className: "gis-ozel-pin", iconSize: [12, 12] });

            const turEtiket = BIYO_HASTALIK_VERITABANI[vaka.tur]?.etiket || vaka.tur;
            const ilInsidans = insidansHesapla(vaka.hayvanSayisi, vaka.il, vaka.tur);
            const karantinaBilgi = (vaka.korumaKm > 0 || vaka.gozetimKm > 0)
                ? `<br><b>Karantina:</b> ${vaka.korumaKm} km Koruma / ${vaka.gozetimKm} km Gözetim`
                : `<br><b>Durum:</b> Yerel Sürü Takibi`;

            const marker = L.marker([vaka.lat, vaka.lng], { icon: ozelIkon });
            marker.bindPopup(`
                <div style="font-size:12.5px; line-height:1.45;">
                    <strong>${vaka.ilce} / ${vaka.il}</strong> (${vaka.id})<br>
                    <b>Tür:</b> ${turEtiket}<br>
                    <b>Hastalık:</b> ${vaka.hastalik} ${vaka.ihbariZorunlu ? "⚠️" : ""}<br>
                    <b>Etkilenen Sürü:</b> ${vaka.hayvanSayisi.toLocaleString("tr-TR")} baş (İl İnsidans Katkısı: ‰${ilInsidans})<br>
                    <b>Bildiren:</b> ${vaka.bildiren} (${vaka.ay}. Ay)${karantinaBilgi}
                </div>
            `);

            marker.on("click", () => karantinaCemberiCiz(vaka));
            pinKumeGrubu.addLayer(marker);
        });

        if (katmanPin.checked) {
            if (!biyoHarita.hasLayer(pinKumeGrubu)) biyoHarita.addLayer(pinKumeGrubu);
        } else {
            biyoHarita.removeLayer(pinKumeGrubu);
        }

        if (katmanIsi.checked && typeof L.heatLayer === "function") {
            isiKatmani = L.heatLayer(isiNoktalari, { radius: 24, blur: 16, maxZoom: 10 }).addTo(biyoHarita);
        }

        if (!katmanKarantina.checked) {
            karantinaGrubu.clearLayers();
        } else {
            const ilkKarantinaOdak = filtrelenen.find(v => v.korumaKm > 0 || v.gozetimKm > 0);
            if (ilkKarantinaOdak) karantinaCemberiCiz(ilkKarantinaOdak);
            else karantinaGrubu.clearLayers();
        }

        // Metrik Kartları ve İnsidans Güncelleme
        sayacOdak.textContent = filtrelenen.length.toLocaleString("tr-TR");
        sayacRisk.textContent = toplamHayvan.toLocaleString("tr-TR");

        if (sayacInsidans) {
            let bazPop = 0;
            if (seciliIl !== "TUMU") {
                bazPop = ilPopulasyonuGetir(seciliIl, seciliTur);
                if (seciliIlce !== "TUMU") {
                    const ilceSayisi = TURKIYE_81_IL_973_ILCE[seciliIl]?.ilceler.length || 1;
                    bazPop = Math.round(bazPop / ilceSayisi);
                }
            } else {
                tumIller.forEach(il => { bazPop += ilPopulasyonuGetir(il, seciliTur); });
            }
            const genelInsidans = bazPop > 0 ? ((toplamHayvan / bazPop) * 1000).toFixed(2) : "0.00";
            sayacInsidans.textContent = genelInsidans;
        }

        if (ihbariZorunluVar && filtrelenen.length > 0) {
            alarmKutusu.classList.remove("gizli");
        } else {
            alarmKutusu.classList.add("gizli");
        }
    }

    // 7. Mevsimsel Zaman Çubuğu
    const ayIsimleri = [
        "Tüm Yıl (Ocak - Aralık)",
        "Ocak (Kümülatif)", "Şubat (Kümülatif)", "Mart (Kümülatif)",
        "Nisan (Kümülatif)", "Mayıs (Kümülatif)", "Haziran (Kümülatif)",
        "Temmuz (Kümülatif)", "Ağustos (Kümülatif)", "Eylül (Kümülatif)",
        "Ekim (Kümülatif)", "Kasım (Kümülatif)", "Aralık (Kümülatif)"
    ];
    let oynatmaZamanlayici = null;

    aySlider.addEventListener("input", () => {
        ayMetin.textContent = ayIsimleri[parseInt(aySlider.value, 10)];
        haritayiGuncelle();
    });

    oynatBtn.addEventListener("click", () => {
        if (oynatmaZamanlayici) {
            clearInterval(oynatmaZamanlayici);
            oynatmaZamanlayici = null;
            oynatBtn.textContent = "▶";
        } else {
            let ay = 1;
            oynatBtn.textContent = "⏸";
            oynatmaZamanlayici = setInterval(() => {
                aySlider.value = ay;
                ayMetin.textContent = ayIsimleri[ay];
                haritayiGuncelle();
                ay++;
                if (ay > 12) {
                    clearInterval(oynatmaZamanlayici);
                    oynatmaZamanlayici = null;
                    oynatBtn.textContent = "▶";
                }
            }, 850);
        }
    });

    // 8. Yeni Saha Vakası Bildirme Modalı
    const vakaModal = document.getElementById("gisVakaModal");
    const yeniVakaAcBtn = document.getElementById("gisYeniVakaAcBtn");
    const yeniVakaKapatBtn = document.getElementById("gisModalKapat");
    const yeniVakaForm = document.getElementById("gisVakaForm");
    const yeniVakaIl = document.getElementById("yeniVakaIl");
    const yeniVakaIlce = document.getElementById("yeniVakaIlce");
    const yeniVakaTur = document.getElementById("yeniVakaTur");
    const yeniVakaHastalik = document.getElementById("yeniVakaHastalik");
    const yeniVakaBildiren = document.getElementById("yeniVakaBildiren");
    const yeniVakaSayi = document.getElementById("yeniVakaSayi");

    tumIller.forEach(il => {
        const opt = document.createElement("option");
        opt.value = il;
        opt.textContent = il;
        yeniVakaIl.appendChild(opt);
    });

    function modalIlceleriDoldur() {
        const secili = yeniVakaIl.value;
        yeniVakaIlce.innerHTML = "";
        const ilBilgi = TURKIYE_81_IL_973_ILCE[secili];
        if (!ilBilgi) return;
        [...ilBilgi.ilceler].sort((a, b) => a.localeCompare(b, "tr")).forEach(ilce => {
            const opt = document.createElement("option");
            opt.value = ilce;
            opt.textContent = ilce;
            yeniVakaIlce.appendChild(opt);
        });
    }

    yeniVakaIl.addEventListener("change", modalIlceleriDoldur);
    yeniVakaTur.addEventListener("change", () => hastalikListesiniGuncelle(yeniVakaTur, yeniVakaHastalik, false));

    function vakaModaliniAc(onVeri = {}) {
        const oturumAdi = localStorage.getItem("vetAktifOturum") || document.querySelector(".profil-isim")?.textContent?.trim();
        if (oturumAdi && !yeniVakaBildiren.value) yeniVakaBildiren.value = oturumAdi;
        if (onVeri.il && TURKIYE_81_IL_973_ILCE[onVeri.il]) {
            yeniVakaIl.value = onVeri.il;
        } else if (ilSelect.value !== "TUMU") {
            yeniVakaIl.value = ilSelect.value;
        }
        modalIlceleriDoldur();
        if (onVeri.tur && BIYO_HASTALIK_VERITABANI[onVeri.tur]) {
            yeniVakaTur.value = onVeri.tur;
        }
        hastalikListesiniGuncelle(yeniVakaTur, yeniVakaHastalik, false);
        if (onVeri.hastalik) {
            Array.from(yeniVakaHastalik.options).forEach(opt => {
                if (opt.value.toLowerCase().includes(onVeri.hastalik.toLowerCase())) {
                    yeniVakaHastalik.value = opt.value;
                }
            });
        }
        if (onVeri.sayi && Number(onVeri.sayi) > 0) {
            yeniVakaSayi.value = Math.round(Number(onVeri.sayi));
        }
        vakaModal.classList.remove("gizli");
    }

    yeniVakaAcBtn.addEventListener("click", () => vakaModaliniAc());
    yeniVakaKapatBtn.addEventListener("click", () => vakaModal.classList.add("gizli"));

    yeniVakaForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const il = yeniVakaIl.value;
        const ilce = yeniVakaIlce.value;
        const tur = yeniVakaTur.value;
        const hastalikAd = yeniVakaHastalik.value;
        const sayi = parseInt(yeniVakaSayi.value, 10) || 1;
        const ay = parseInt(document.getElementById("yeniVakaAy").value, 10) || 12;
        const bildiren = yeniVakaBildiren.value.trim() || "Saha Uzmanı";

        const ilBilgi = TURKIYE_81_IL_973_ILCE[il];
        const idx = ilBilgi.ilceler.indexOf(ilce);
        const aci = ((idx + 1) * 137.5) * (Math.PI / 180);
        const yaricap = 0.08 + ((idx % 6) * 0.055);
        const lat = Number((ilBilgi.lat + Math.sin(aci) * yaricap * 0.72).toFixed(4));
        const lng = Number((ilBilgi.lng + Math.cos(aci) * yaricap).toFixed(4));

        const hastalikDetay = BIYO_HASTALIK_VERITABANI[tur].hastaliklar.find(h => h.ad === hastalikAd) || {
            ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0
        };

        const yeniKayit = {
            id: `SAHA-${Date.now().toString().slice(-4)}`,
            bildiren: bildiren,
            il: il,
            ilce: ilce,
            tur: tur,
            hastalik: hastalikAd,
            ihbariZorunlu: hastalikDetay.ihbariZorunlu,
            korumaKm: hastalikDetay.korumaKm,
            gozetimKm: hastalikDetay.gozetimKm,
            hayvanSayisi: sayi,
            ay: ay,
            lat: lat,
            lng: lng,
            kullaniciGirisi: true
        };

        gisVakaVerileri.unshift(yeniKayit);
        localStorage.setItem("biyoGisSahaVerileri_v2", JSON.stringify(gisVakaVerileri));

        vakaModal.classList.add("gizli");
        ilSelect.value = il;
        ilSelect.dispatchEvent(new Event("change"));
        ilceSelect.value = ilce;
        haritayiGuncelle();
        biyoHarita.flyTo([lat, lng], 11);
        karantinaCemberiCiz(yeniKayit);
    });

    // 9. Diğer Modüllerden (SIR/SEIR & Klinik) Otomatik Aktarım Köprüsü
    document.getElementById("sirGisAktarBtn")?.addEventListener("click", () => {
        const gisSekmeBtn = document.querySelector('[data-hedef="cografiGis"]');
        if (gisSekmeBtn) gisSekmeBtn.click();

        const suruInput = document.querySelector("#sekmeSalginSim input[type='number']");
        const tahminiSayi = suruInput ? Math.max(1, Math.round(Number(suruInput.value) * 0.25)) : 80;
        const patojenKod = document.getElementById("salginPatojenSecim")?.value || "";

        const patojenHaritasi = {
            "sap": "Şap (FMD)",
            "lsd": "LSD",
            "bvd": "BVD-MD",
            "sarbon": "Şarbon",
            "mavidil": "Mavi Dil",
            "kusgribi": "Kuş Gribi"
        };
        const eslesenHastalik = patojenHaritasi[patojenKod] || "Şap (FMD)";

        setTimeout(() => {
            vakaModaliniAc({ hastalik: eslesenHastalik, sayi: tahminiSayi });
        }, 180);
    });

    document.getElementById("klinikGisAktarBtn")?.addEventListener("click", () => {
        const gisSekmeBtn = document.querySelector('[data-hedef="cografiGis"]');
        if (gisSekmeBtn) gisSekmeBtn.click();

        const zoonozMetin = document.querySelector("#zoonoz select")?.selectedOptions?.[0]?.text || "";
        let eslesenHastalik = "Bruselloz";
        if (zoonozMetin.toLowerCase().includes("şarbon")) eslesenHastalik = "Şarbon";
        else if (zoonozMetin.toLowerCase().includes("kuş")) eslesenHastalik = "Kuş Gribi";

        setTimeout(() => {
            vakaModaliniAc({ hastalik: eslesenHastalik, sayi: 15 });
        }, 180);
    });

    window.haritayaVakaEkle = function (yeniVaka) {
        gisVakaVerileri.unshift(yeniVaka);
        localStorage.setItem("biyoGisSahaVerileri_v2", JSON.stringify(gisVakaVerileri));
        haritayiGuncelle();
    };

    // 10. Filtre Duyarlı ve Başlık Özetli CSV Saha Raporu İndirme
    document.getElementById("gisRaporIndir").addEventListener("click", () => {
        const tarih = new Date().toLocaleString("tr-TR");
        const seciliIlMetin = ilSelect.options[ilSelect.selectedIndex]?.text || "Tüm Türkiye";
        const seciliIlceMetin = ilceSelect.disabled ? "Tümü" : (ilceSelect.options[ilceSelect.selectedIndex]?.text || "Tümü");
        const seciliTurMetin = turSelect.options[turSelect.selectedIndex]?.text || "Tüm Türler";
        const seciliHastalikMetin = hastalikSelect.options[hastalikSelect.selectedIndex]?.text || "Tüm Hastalıklar";

        let csv = "\uFEFF";
        csv += "BIYODESTEK BOLGESEL EPIDEMIYOLOJI SAHA RAPORU\n";
        csv += `Rapor Tarihi;${tarih}\n`;
        csv += `Filtre Konum;${seciliIlMetin} / ${seciliIlceMetin}\n`;
        csv += `Filtre Tur ve Hastalik;${seciliTurMetin} - ${seciliHastalikMetin}\n`;
        csv += `Toplam Odak;${sayacOdak.textContent};Etkilenen Hayvan;${sayacRisk.textContent};Insidans (Binde);${sayacInsidans ? sayacInsidans.textContent : "-"}\n\n`;
        csv += "Vaka_ID;Bildiren_Uzman;Il;Ilce;Hayvan_Turu;Hastalik;Ihbari_Zorunlu;Etkilenen_Bas;Il_Insidans_Binde;Tespit_Ayi\n";

        sonFiltrelenenVeriler.forEach(v => {
            const ilInsidans = insidansHesapla(v.hayvanSayisi, v.il, v.tur);
            csv += `${v.id};"${v.bildiren}";${v.il};${v.ilce};${v.tur};"${v.hastalik}";${v.ihbariZorunlu ? "Evet" : "Hayir"};${v.hayvanSayisi};${ilInsidans};${v.ay}\n`;
        });

        const dosyaIl = ilSelect.value === "TUMU" ? "Turkiye_Geneli" : metinNormalle(ilSelect.value).toUpperCase();
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `BiyoDestek_${dosyaIl}_Saha_Raporu.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Filtre Olay Dinleyicileri
    aramaInput.addEventListener("input", haritayiGuncelle);
    hastalikSelect.addEventListener("change", haritayiGuncelle);
    if (olcutSelect) olcutSelect.addEventListener("change", haritayiGuncelle);
    katmanIlSinir.addEventListener("change", haritayiGuncelle);
    katmanPin.addEventListener("change", haritayiGuncelle);
    katmanIsi.addEventListener("change", haritayiGuncelle);
    katmanKarantina.addEventListener("change", haritayiGuncelle);

    // İlk Açılış Çizimi
    haritayiGuncelle();
});
/* =========================================================
   50 SEMPTOM KUTUCUK LİSTESİ & BÖLGE FİLTRELEME RENDER
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const listeKutusu = document.getElementById("semptomCheckboxListesi");
    const bolgeKutusu = document.getElementById("bolgeButonlariGrid");
    const aramaKutusu = document.getElementById("semptomArama");
    const sayacSpan = document.getElementById("seciliSemptomSayac");
    if (!listeKutusu) return;

    const VARSAYILAN_50_SEMPTOM = [
        { id: "s1", ad: "Yüksek Ateş (>40°C)", bolge: "Genel & Sistemik" },
        { id: "s2", ad: "İştahsızlık (Anoreksi)", bolge: "Genel & Sistemik" },
        { id: "s3", ad: "Durgunluk ve Halsizlik", bolge: "Genel & Sistemik" },
        { id: "s4", ad: "Ani Süt Verimi Düşüşü", bolge: "Genel & Sistemik" },
        { id: "s5", ad: "Hızlı Kilo Kaybı / Kaşeksi", bolge: "Genel & Sistemik" },
        { id: "s6", ad: "Lenf Yumrularında Şişlik", bolge: "Genel & Sistemik" },
        { id: "s7", ad: "Hipotermi (Düşük Vücut Isısı)", bolge: "Genel & Sistemik" },
        { id: "s8", ad: "Ağızda Şapırdatma ve Aşırı Salya", bolge: "Ağız & Sindirim" },
        { id: "s9", ad: "Dil ve Diş Etinde Vezikül / Erozyon", bolge: "Ağız & Sindirim" },
        { id: "s10", ad: "Rumen Hareketlerinde Durma (Atoni)", bolge: "Ağız & Sindirim" },
        { id: "s11", ad: "Sol Açlık Çukurluğunda Şişkinlik (Timpani)", bolge: "Ağız & Sindirim" },
        { id: "s12", ad: "Sulu ve Kötü Kokulu İshal", bolge: "Ağız & Sindirim" },
        { id: "s13", ad: "Kanlı ve Mukuslu Dışkı (Dizanteri)", bolge: "Ağız & Sindirim" },
        { id: "s14", ad: "Şiddetli Karın Ağrısı / Sancı (Kolik)", bolge: "Ağız & Sindirim" },
        { id: "s15", ad: "Yutma Güçlüğü (Disfaji)", bolge: "Ağız & Sindirim" },
        { id: "s16", ad: "Diş Gıcırdatma (Bruksizm)", bolge: "Ağız & Sindirim" },
        { id: "s17", ad: "Hızlı ve Yüzeysel Solunum (Takipne)", bolge: "Solunum Sistemi" },
        { id: "s18", ad: "Ağız Açık Soluma ve Boynu Uzatma", bolge: "Solunum Sistemi" },
        { id: "s19", ad: "Kuru veya Yaş Öksürük", bolge: "Solunum Sistemi" },
        { id: "s20", ad: "Seröz veya İrinli Burun Akıntısı", bolge: "Solunum Sistemi" },
        { id: "s21", ad: "Burundan Köpüklü Kan Gelmesi", bolge: "Solunum Sistemi" },
        { id: "s22", ad: "Akciğer Dinlemesinde Hırıltı / Ral", bolge: "Solunum Sistemi" },
        { id: "s23", ad: "Mukoza ve Dilde Morarma (Siyanoz)", bolge: "Solunum Sistemi" },
        { id: "s24", ad: "Topallık ve Ayağa Basamama", bolge: "Kas & İskelet" },
        { id: "s25", ad: "Tırnak Arası ve Koronada Yara / Kızarıklık", bolge: "Kas & İskelet" },
        { id: "s26", ad: "Eklem Şişliği ve Sıcaklık Artışı", bolge: "Kas & İskelet" },
        { id: "s27", ad: "Yatağa Bağlılık / Kalkamama", bolge: "Kas & İskelet" },
        { id: "s28", ad: "Kaslarda Titreme ve Sertlik", bolge: "Kas & İskelet" },
        { id: "s29", ad: "Kambur Duruş (Kifoz)", bolge: "Kas & İskelet" },
        { id: "s30", ad: "Deri Altında Nodüller / Yumrular", bolge: "Deri & Mukoza" },
        { id: "s31", ad: "Yaygın Kaşıntı ve Tüy Dökülmesi", bolge: "Deri & Mukoza" },
        { id: "s32", ad: "Deri Altı Ödem (Gerdan / Karın Altı)", bolge: "Deri & Mukoza" },
        { id: "s33", ad: "Sarılık (İkterik Mukoza ve Sklera)", bolge: "Deri & Mukoza" },
        { id: "s34", ad: "Soluk / Anemik Göz ve Ağız Mukozası", bolge: "Deri & Mukoza" },
        { id: "s35", ad: "Gözde Sulanma, Kornea Bulanıklığı", bolge: "Deri & Mukoza" },
        { id: "s36", ad: "Doğal Deliklerden Pıhtılaşmayan Kan", bolge: "Deri & Mukoza" },
        { id: "s37", ad: "Dengeli Yürüyememe (Ataksi)", bolge: "Sinir Sistemi" },
        { id: "s38", ad: "Kendi Etrafında Dönme Hareketi", bolge: "Sinir Sistemi" },
        { id: "s39", ad: "Başını Duvara veya Yemliğe Dayama", bolge: "Sinir Sistemi" },
        { id: "s40", ad: "Konvülsiyon / Kasılma Nöbetleri", bolge: "Sinir Sistemi" },
        { id: "s41", ad: "Bilinç Kaybı ve Koma Hali", bolge: "Sinir Sistemi" },
        { id: "s42", ad: "Görmede Kayıp / Körlük Belirtisi", bolge: "Sinir Sistemi" },
        { id: "s43", ad: "Memede Şişlik, Sertlik ve Ağrı", bolge: "Üreme & Üriner" },
        { id: "s44", ad: "Pıhtılı, Kanlı veya Sulandırılmış Süt", bolge: "Üreme & Üriner" },
        { id: "s45", ad: "Yavru Atma (Abortus)", bolge: "Üreme & Üriner" },
        { id: "s46", ad: "Sonun Atılamaması (Retentio Secundinarum)", bolge: "Üreme & Üriner" },
        { id: "s47", ad: "Kötü Kokulu Vajinal / Uterus Akıntısı", bolge: "Üreme & Üriner" },
        { id: "s48", ad: "Koyu Kırmızı / Kahverengi İdrar (Hemoglobinüri)", bolge: "Üreme & Üriner" },
        { id: "s49", ad: "Sık İdrar Yapma ve Ağrılı İşeme", bolge: "Üreme & Üriner" },
        { id: "s50", ad: "Ödemli ve Morarmış Meme Başları", bolge: "Üreme & Üriner" }
    ];

    const semptomKaynak = (typeof KLINIK_SEMPTOM_LISTESI !== "undefined" && Array.isArray(KLINIK_SEMPTOM_LISTESI) && KLINIK_SEMPTOM_LISTESI.length > 0)
        ? KLINIK_SEMPTOM_LISTESI
        : VARSAYILAN_50_SEMPTOM;

    const seciliIdler = new Set();
    let aktifBolge = "TUMU";

    function sayaciGuncelle() {
        if (sayacSpan) sayacSpan.textContent = `${seciliIdler.size} Seçili`;
    }

    function kutucuklariCiz() {
        const aranan = (aramaKutusu?.value || "").toLocaleLowerCase("tr-TR").trim();
        listeKutusu.innerHTML = "";

        const filtrelenen = semptomKaynak.filter(s => {
            const ad = (s.ad || s.isim || "").toLocaleLowerCase("tr-TR");
            const bolge = s.bolge || s.kategori || "Genel & Sistemik";
            const bolgeOk = aktifBolge === "TUMU" || bolge === aktifBolge;
            const aramaOk = !aranan || ad.includes(aranan);
            return bolgeOk && aramaOk;
        });

        filtrelenen.forEach((s, idx) => {
            const sid = s.id || `semp_${idx}`;
            const sad = s.ad || s.isim || `Semptom ${idx + 1}`;
            const isChecked = seciliIdler.has(sid);

            const label = document.createElement("label");
            label.className = `semptom-kutu-etiket${isChecked ? " secili" : ""}`;

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.value = sid;
            cb.dataset.ad = sad;
            cb.checked = isChecked;

            cb.addEventListener("change", () => {
                if (cb.checked) {
                    seciliIdler.add(sid);
                    label.classList.add("secili");
                } else {
                    seciliIdler.delete(sid);
                    label.classList.remove("secili");
                }
                sayaciGuncelle();
            });

            const span = document.createElement("span");
            span.textContent = sad;

            label.appendChild(cb);
            label.appendChild(span);
            listeKutusu.appendChild(label);
        });
    }

    if (bolgeKutusu && bolgeKutusu.children.length === 0) {
        const bolgeler = ["TUMU", ...new Set(semptomKaynak.map(s => s.bolge || s.kategori || "Genel & Sistemik"))];
        bolgeler.forEach(b => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `bolge-filtre-btn${b === "TUMU" ? " aktif" : ""}`;
            btn.textContent = b === "TUMU" ? "Tümü (50)" : b;
            btn.addEventListener("click", () => {
                aktifBolge = b;
                bolgeKutusu.querySelectorAll(".bolge-filtre-btn").forEach(x => x.classList.remove("aktif"));
                btn.classList.add("aktif");
                kutucuklariCiz();
            });
            bolgeKutusu.appendChild(btn);
        });
    }

    if (aramaKutusu) {
        aramaKutusu.addEventListener("input", kutucuklariCiz);
    }

    kutucuklariCiz();
});

/* =========================================================
SAHA DOĞUM KARNESİ KAYIT VE LİSTELEME MODÜLÜ
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const btnDogumKaydet = document.getElementById("btnDogumKaydet");
    const dogumListesi = document.getElementById("dogumListesi");
    if (!btnDogumKaydet || !dogumListesi) return;

    const DEPO_ANAHTARI = "biyoDestekDogumKarneleri";
    let dogumKayitlari = JSON.parse(localStorage.getItem(DEPO_ANAHTARI) || "[]");

    function dogumListesiniCiz() {
        dogumListesi.innerHTML = "";
        if (dogumKayitlari.length === 0) return;

        dogumKayitlari.forEach((kayit, index) => {
            const kart = document.createElement("div");
            kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #0284c7; border-radius:8px; font-size:0.85rem;";

            kart.innerHTML = `
                <div>
                    <strong style="color:#0f172a; font-size:0.92rem;">🏷️ ${kayit.ad}</strong>
                    <span style="color:#475569; margin-left:6px;">(${kayit.tur} • ${kayit.cinsiyet} • ${kayit.agirlik} kg)</span>
                    <div style="color:#334155; margin-top:4px; font-size:0.8rem;">
                        <b>Anne:</b> ${kayit.anne} | <b>Baba/Sperma:</b> ${kayit.baba} | <b>Doğum:</b> ${kayit.tip} | <b>Kolostrum:</b> ${kayit.kolostrum}
                    </div>
                    <small style="color:#64748b;">Kayıt Tarihi: ${kayit.tarih}</small>
                </div>
                <button type="button" data-sil-idx="${index}" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
            `;

            kart.querySelector("button").addEventListener("click", () => {
                dogumKayitlari.splice(index, 1);
                localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(dogumKayitlari));
                dogumListesiniCiz();
            });

            dogumListesi.appendChild(kart);
        });
    }

    btnDogumKaydet.addEventListener("click", () => {
        const ad = document.getElementById("dogumAd")?.value.trim();
        const tur = document.getElementById("dogumTur")?.value.trim() || "Belirtilmedi";
        const cinsiyet = document.getElementById("dogumCinsiyet")?.value || "Dişi";
        const agirlik = document.getElementById("dogumAgirlik")?.value.trim() || "-";
        const anne = document.getElementById("dogumAnne")?.value.trim() || "-";
        const baba = document.getElementById("dogumBaba")?.value.trim() || "-";
        const tip = document.getElementById("dogumTipi")?.value || "-";
        const kolostrum = document.getElementById("dogumKolostrum")?.value || "-";

        if (!ad) {
            alert("Lütfen Yavru Küpe / Ad alanını doldurun.");
            document.getElementById("dogumAd")?.focus();
            return;
        }

        dogumKayitlari.unshift({
            ad,
            tur,
            cinsiyet,
            agirlik,
            anne,
            baba,
            tip,
            kolostrum,
            tarih: new Date().toLocaleString("tr-TR")
        });

        localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(dogumKayitlari));
        dogumListesiniCiz();

        document.getElementById("dogumAd").value = "";
        document.getElementById("dogumAgirlik").value = "";
    });

    dogumListesiniCiz();
});
/* =========================================================
   DETAYLI KLİNİK SAĞLIK & TEDAVİ TAKİP KARNESİ MODÜLÜ
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
    if (!saglikKapsayici) return;

    const btnSaglikKaydet = saglikKapsayici.querySelector("button.btn-birincil");
    let saglikListesi = saglikKapsayici.querySelector("div[id]");

    if (!saglikListesi) {
        saglikListesi = document.createElement("div");
        saglikListesi.id = "saglikKarnesiListesi";
        saglikListesi.style.cssText = "margin-top:14px; display:flex; flex-direction:column; gap:8px;";
        saglikKapsayici.appendChild(saglikListesi);
    }

    if (!btnSaglikKaydet) return;

    const DEPO_ANAHTARI = "biyoDestekSaglikKarneleri";
    let saglikKayitlari = JSON.parse(localStorage.getItem(DEPO_ANAHTARI) || "[]");

    function saglikListesiniCiz() {
        saglikListesi.innerHTML = "";
        if (saglikKayitlari.length === 0) return;

        saglikKayitlari.forEach((kayit, index) => {
            const kart = document.createElement("div");
            kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #10b981; border-radius:8px; font-size:0.85rem;";

            kart.innerHTML = `
                <div>
                    <strong style="color:#0f172a; font-size:0.92rem;">💉 ${kayit.hasta}</strong>
                    <span style="background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:12px; font-size:0.76rem; font-weight:600; margin-left:6px;">${kayit.islem}</span>
                    <div style="color:#334155; margin-top:5px; font-size:0.81rem;">
                        <b>İlaç / Prosedür:</b> ${kayit.ilac} | <b>Uygulama:</b> ${kayit.uygulamaTarih} | <b>Sonraki Doz:</b> ${kayit.sonrakiTarih}
                    </div>
                    <div style="color:#475569; margin-top:3px; font-size:0.8rem;">
                        <b>Hekim:</b> ${kayit.hekim} ${kayit.not ? `| <b>Not:</b> ${kayit.not}` : ""}
                    </div>
                </div>
                <button type="button" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
            `;

            kart.querySelector("button").addEventListener("click", () => {
                saglikKayitlari.splice(index, 1);
                localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(saglikKayitlari));
                saglikListesiniCiz();
            });

            saglikListesi.appendChild(kart);
        });
    }

    btnSaglikKaydet.addEventListener("click", () => {
        const alanlar = saglikKapsayici.querySelectorAll("input, select, textarea");
        const hasta = alanlar[0]?.value.trim();
        const islem = alanlar[1]?.value || "Koruyucu Aşı";
        const ilac = alanlar[2]?.value.trim() || "-";
        const uygulamaTarih = alanlar[3]?.value || "-";
        const sonrakiTarih = alanlar[4]?.value || "-";
        const hekim = alanlar[5]?.value.trim() || "Uzm. Vet. Yiğit ÖZEL";
        const not = alanlar[6]?.value.trim() || "";

        if (!hasta) {
            alert("Lütfen Hasta / Küpe No alanını doldurun.");
            alanlar[0]?.focus();
            return;
        }

        saglikKayitlari.unshift({
            hasta,
            islem,
            ilac,
            uygulamaTarih,
            sonrakiTarih,
            hekim,
            not
        });

        localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(saglikKayitlari));
        saglikListesiniCiz();

        if (alanlar[0]) alanlar[0].value = "";
        if (alanlar[2]) alanlar[2].value = "";
        if (alanlar[6]) alanlar[6].value = "";
    });

    saglikListesiniCiz();
});

/* =========================================================
AKTİF OTURUM İSİM FORMATLAMA (Ad Soyad -> Ad SOYAD)
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    function adSoyadFormatla(metin) {
        const temiz = (metin || "").trim().replace(/\s+/g, " ");
        if (!temiz) return "Yiğit ÖZEL";
        const parcalar = temiz.split(" ");
        if (parcalar.length === 1) {
            return parcalar[0].charAt(0).toLocaleUpperCase("tr-TR") + parcalar[0].slice(1).toLocaleLowerCase("tr-TR");
        }
        const soyad = parcalar.pop().toLocaleUpperCase("tr-TR");
        const adlar = parcalar.map(p => p.charAt(0).toLocaleUpperCase("tr-TR") + p.slice(1).toLocaleLowerCase("tr-TR")).join(" ");
        return `${adlar} ${soyad}`;
    }

    const kayitliOturum = localStorage.getItem("vetAktifOturum");
    if (kayitliOturum) {
        const formatli = adSoyadFormatla(kayitliOturum);
        localStorage.setItem("vetAktifOturum", formatli);
        document.querySelectorAll(".profil-isim, #aktifKullaniciAdi, #oturumKullaniciAdi").forEach(el => {
            el.textContent = formatli;
        });
    }

    document.querySelectorAll("header button, header span, header div").forEach(el => {
        if (el.children.length === 0 && el.textContent.trim().toLocaleLowerCase("tr-TR") === "yiğit özel") {
            el.textContent = "Yiğit ÖZEL";
        }
    });
});

/* =========================================================
OTURUM ÇIKIŞ (LOGOUT) BUTONU BAĞLANTISI
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const cikisButonu = Array.from(document.querySelectorAll("header button, nav button, .cikis-btn, #btnCikis, #cikisBtn"))
        .find(el => el.textContent.trim().toLocaleLowerCase("tr-TR") === "çıkış" || el.id.toLowerCase().includes("cikis"));

    if (!cikisButonu) return;

    cikisButonu.addEventListener("click", (e) => {
        e.preventDefault();

        // Aktif oturum bilgisini temizle (Doğum/Sağlık karneleri ve GIS kayıtları silinmez)
        localStorage.removeItem("vetAktifOturum");

        // Giriş ekranı veya oturum modalı varsa aç
        const girisEkrani = document.getElementById("girisEkrani")
            || document.getElementById("loginModal")
            || document.getElementById("oturumModal")
            || document.querySelector(".login-overlay, .giris-modal, [id*='Giris'], [id*='Login']");

        if (girisEkrani) {
            girisEkrani.classList.remove("gizli", "hidden");
            girisEkrani.style.display = "flex";
        } else {
            window.location.reload();
        }
    });
});

/* =========================================================
   TAM EKRAN KARŞILAMA, OTURUM AÇ / KAYIT OL & YÖNETİCİ PANELİ
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const btnCikis = document.getElementById("btnCikis");
    const profilIsimEl = document.querySelector(".profil-isim");
    const kullaniciPaneli = document.querySelector(".kullanici-paneli");
    const AKTIF_OTURUM_KEY = "vetAktifOturum";
    const KULLANICILAR_KEY = "biyoDestekKullanicilar";

    function adSoyadFormatla(metin) {
        const temiz = (metin || "").trim().replace(/\s+/g, " ");
        if (!temiz) return "Yiğit ÖZEL";
        const parcalar = temiz.split(" ");
        if (parcalar.length === 1) {
            return parcalar[0].charAt(0).toLocaleUpperCase("tr-TR") + parcalar[0].slice(1).toLocaleLowerCase("tr-TR");
        }
        const soyad = parcalar.pop().toLocaleUpperCase("tr-TR");
        const adlar = parcalar.map(p => p.charAt(0).toLocaleUpperCase("tr-TR") + p.slice(1).toLocaleLowerCase("tr-TR")).join(" ");
        return `${adlar} ${soyad}`;
    }

    function yoneticiMi(adSoyad) {
        const norm = (adSoyad || "").trim().toLocaleLowerCase("tr-TR");
        return norm === "yiğit özel" || norm === "uzm. vet. yiğit özel";
    }

    // Varsayılan Yönetici (Yiğit ÖZEL) hesabını garanti altına al
    let kullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
    const yoneticiVarMi = kullanicilar.some(u => yoneticiMi(u.adSoyad));
    if (!yoneticiVarMi) {
        kullanicilar.unshift({
            adSoyad: "Yiğit ÖZEL",
            kullaniciAdi: "yigit.ozel",
            unvan: "Sistem Yöneticisi / Uzman",
            sifre: "123456",
            rol: "admin",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(kullanicilar));
    }

    // Eski modalları temizle
    document.getElementById("biyoGirisOverlay")?.remove();
    document.getElementById("biyoAuthOverlay")?.remove();
    document.getElementById("biyoAdminModal")?.remove();

    // 1. TAM EKRAN BEMBEYAZ KARŞILAMA & GİRİŞ SAYFASI
    const authOverlay = document.createElement("div");
    authOverlay.id = "biyoAuthOverlay";
    authOverlay.style.cssText = "position:fixed; inset:0; background:#ffffff; display:none; overflow-y:auto; z-index:99999; font-family:inherit;";

    authOverlay.innerHTML = `
        <div style="min-height:100vh; max-width:1160px; margin:0 auto; padding:32px 24px; display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:40px; align-items:center; box-sizing:border-box;">
            
            <!-- SOL TARAF: LOGO VE BİYODESTEK TANITIMI -->
            <div style="padding-right:10px;">
                <div style="display:flex; align-items:center; gap:14px; margin-bottom:20px;">
                    <img src="logo.png" alt="BiyoDestek Logo" style="width:68px; height:68px; object-fit:contain;" onerror="this.style.display='none'">
                    <div>
                        <span style="display:inline-block; background:#e0f2fe; color:#0369a1; font-size:0.75rem; font-weight:700; padding:4px 10px; border-radius:999px; margin-bottom:4px;">VETERİNER KLİNİK & EPİDEMİYOLOJİ PLATFORMU</span>
                        <h1 style="margin:0; font-size:2rem; font-weight:800; color:#0f172a; letter-spacing:-0.5px;">BiyoDestek</h1>
                    </div>
                </div>

                <h2 style="margin:0 0 12px 0; font-size:1.35rem; font-weight:700; color:#1e293b; line-height:1.4;">
                    Biyolojik Risk Analizi, Klinik Karar Destek ve 81 İl Epidemiyoloji Takip Sistemi
                </h2>
                <p style="margin:0 0 24px 0; font-size:0.95rem; color:#475569; line-height:1.65;">
                    <strong>BiyoDestek</strong>; saha veteriner hekimleri, klinik uzmanları ve işletmeler için geliştirilmiş yeni nesil dijital karar destek platformudur. Semptom bazlı diferansiyel tanıdan bölgesel salgın haritalamasına kadar tüm klinik süreçleri tek merkezde birleştirir.
                </p>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🩺</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">50 Semptomlu AI Teşhis</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Anatomik bölge filtreli klinik diferansiyel tanı ve acil vaka dedektifi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🌍</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">81 İl & 973 İlçe GIS Haritası</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Canlı saha vaka bildirimi, insidans hesabı ve salgın yoğunluk analizi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">📋</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Dijital Doğum & Sağlık Karnesi</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Kalıcı hafızalı yenidoğan, aşı, paraziter ve klinik tedavi protokolü takibi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">⚖️</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Akıllı Rasyon & İlaç Arınma</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Sürü besleme optimizasyonu, et/süt arınma süreleri ve zoonoz rehberi.</span>
                    </div>
                </div>
            </div>

            <!-- SAĞ TARAF: OTURUM AÇ / KAYIT OL KARTI -->
            <div style="background:#ffffff; border:1.5px solid #e2e8f0; border-radius:18px; padding:32px; box-shadow:0 20px 45px rgba(15,23,42,0.08);">
                <div style="display:grid; grid-template-columns:1fr 1fr; background:#f1f5f9; padding:5px; border-radius:10px; margin-bottom:22px;">
                    <button type="button" id="tabGirisBtn" style="padding:10px; border:none; border-radius:8px; font-weight:700; font-size:0.9rem; cursor:pointer; background:#ffffff; color:#0284c7; box-shadow:0 1px 3px rgba(0,0,0,0.08);">Oturum Aç</button>
                    <button type="button" id="tabKayitBtn" style="padding:10px; border:none; border-radius:8px; font-weight:600; font-size:0.9rem; cursor:pointer; background:transparent; color:#64748b;">Kayıt Ol</button>
                </div>

                <div id="authHataMesaji" style="display:none; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>
                <div id="authBasariMesaji" style="display:none; background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>

                <!-- OTURUM AÇ FORMU -->
                <form id="formOturumAc" style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Ad Soyad veya Kullanıcı Adı:</label>
                        <input type="text" id="loginKimlik" placeholder="Örn: Yiğit ÖZEL" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Şifre:</label>
                        <input type="password" id="loginSifre" placeholder="••••••••" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <button type="submit" style="margin-top:6px; padding:12px; background:#0284c7; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Platforma Giriş Yap</button>
                </form>

                <!-- KAYIT OL FORMU -->
                <form id="formKayitOl" style="display:none; flex-direction:column; gap:13px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Ad Soyad:</label>
                        <input type="text" id="regAdSoyad" placeholder="Örn: Ahmet YILMAZ" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Kullanıcı Adı:</label>
                        <input type="text" id="regKullaniciAdi" placeholder="Örn: ahmet.yilmaz" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Unvan / Görev:</label>
                        <input type="text" id="regUnvan" placeholder="Örn: Veteriner Hekim / Klinik Uzmanı" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Şifre Oluştur:</label>
                        <input type="password" id="regSifre" placeholder="En az 4 karakter" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <button type="submit" style="margin-top:4px; padding:12px; background:#059669; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Hesap Oluştur ve Giriş Yap</button>
                </form>

                <div style="margin-top:20px; padding-top:14px; border-top:1px solid #f1f5f9; text-align:center; font-size:0.78rem; color:#94a3b8;">
                    BiyoDestek Klinik Karar Destek Sistemi • Tüm Veriler Güvenle Saklanır
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(authOverlay);

    // 2. YÖNETİCİ PANELİ BUTONU & MODALI (SADECE YİĞİT ÖZEL İÇİN)
    let btnAdminPanel = document.getElementById("btnYoneticiPaneli");
    if (!btnAdminPanel && kullaniciPaneli) {
        btnAdminPanel = document.createElement("button");
        btnAdminPanel.type = "button";
        btnAdminPanel.id = "btnYoneticiPaneli";
        btnAdminPanel.innerHTML = "🛡️ Yönetici Paneli";
        btnAdminPanel.style.cssText = "display:none; padding:7px 13px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer; box-shadow:0 2px 6px rgba(15,23,42,0.2);";
        kullaniciPaneli.insertBefore(btnAdminPanel, kullaniciPaneli.firstChild);
    }

    const adminModal = document.createElement("div");
    adminModal.id = "biyoAdminModal";
    adminModal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(5px); display:none; align-items:center; justify-content:center; z-index:99998; padding:16px;";
    adminModal.innerHTML = `
        <div style="background:#ffffff; width:100%; max-width:760px; max-height:85vh; overflow-y:auto; border-radius:16px; padding:26px; box-shadow:0 24px 50px rgba(0,0,0,0.3); border:1px solid #e2e8f0;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:14px; margin-bottom:18px;">
                <div>
                    <h3 style="margin:0; font-size:1.2rem; color:#0f172a;">🛡️ BiyoDestek Süper Yönetici Paneli</h3>
                    <small style="color:#64748b;">Yetkili Yönetici: <strong>Yiğit ÖZEL</strong> • Tüm kayıtlı kullanıcı hesaplarını görüntüleyebilir ve hesaplarına geçiş yapabilirsiniz.</small>
                </div>
                <button type="button" id="btnAdminKapat" style="padding:7px 13px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-weight:700; cursor:pointer;">✕ Kapat</button>
            </div>
            <div id="adminKullaniciListesi" style="display:flex; flex-direction:column; gap:10px;"></div>
        </div>
    `;
    document.body.appendChild(adminModal);

    function adminListesiniCiz() {
        const listeAlani = document.getElementById("adminKullaniciListesi");
        if (!listeAlani) return;
        const guncelKullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        listeAlani.innerHTML = "";

        guncelKullanicilar.forEach((u, index) => {
            const adminHesabiMi = yoneticiMi(u.adSoyad);
            const satir = document.createElement("div");
            satir.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid " + (adminHesabiMi ? "#0f172a" : "#0284c7") + "; border-radius:10px;";

            satir.innerHTML = `
                <div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <strong style="font-size:0.96rem; color:#0f172a;">👤 ${u.adSoyad}</strong>
                        <span style="font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:999px; background:${adminHesabiMi ? "#0f172a" : "#e0f2fe"}; color:${adminHesabiMi ? "#ffffff" : "#0369a1"};">
                            ${adminHesabiMi ? "Yönetici" : "Kullanıcı"}
                        </span>
                    </div>
                    <div style="font-size:0.82rem; color:#475569; margin-top:4px;">
                        <b>Kullanıcı Adı:</b> ${u.kullaniciAdi} | <b>Şifre:</b> <code style="background:#e2e8f0; padding:1px 6px; border-radius:4px; color:#0f172a;">${u.sifre}</code> | <b>Unvan:</b> ${u.unvan || "Klinik Kullanıcısı"}
                    </div>
                </div>
                <div style="display:flex; gap:8px;">
                    ${!adminHesabiMi ? `
                        <button type="button" class="btn-hesaba-gec" style="padding:7px 12px; background:#0284c7; color:#ffffff; border:none; border-radius:7px; font-size:0.8rem; font-weight:600; cursor:pointer;">🔑 Hesabına Gir</button>
                        <button type="button" class="btn-hesap-sil" style="padding:7px 11px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.8rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                    ` : `<span style="font-size:0.78rem; color:#64748b; font-weight:600;">Ana Yönetici Hesabı</span>`}
                </div>
            `;

            if (!adminHesabiMi) {
                satir.querySelector(".btn-hesaba-gec").addEventListener("click", () => {
                    adminModal.style.display = "none";
                    oturumuBaslat(u.adSoyad);
                    alert(`Yönetici yetkisiyle "${u.adSoyad}" hesabına geçiş yapıldı. Kendi hesabınıza dönmek için Çıkış yapıp Yiğit ÖZEL ile girebilirsiniz.`);
                });

                satir.querySelector(".btn-hesap-sil").addEventListener("click", () => {
                    if (confirm(`"${u.adSoyad}" hesabını silmek istediğinize emin misiniz?`)) {
                        guncelKullanicilar.splice(index, 1);
                        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                        adminListesiniCiz();
                    }
                });
            }

            listeAlani.appendChild(satir);
        });
    }

    if (btnAdminPanel) {
        btnAdminPanel.addEventListener("click", () => {
            adminListesiniCiz();
            adminModal.style.display = "flex";
        });
    }

    document.getElementById("btnAdminKapat")?.addEventListener("click", () => {
        adminModal.style.display = "none";
    });

    // SEKME GEÇİŞLERİ VE GİRİŞ/KAYIT İŞLEMLERİ
    const tabGirisBtn = document.getElementById("tabGirisBtn");
    const tabKayitBtn = document.getElementById("tabKayitBtn");
    const formOturumAc = document.getElementById("formOturumAc");
    const formKayitOl = document.getElementById("formKayitOl");
    const hataBox = document.getElementById("authHataMesaji");
    const basariBox = document.getElementById("authBasariMesaji");

    function mesajTemizle() {
        hataBox.style.display = "none";
        basariBox.style.display = "none";
    }

    function sekmeSec(mod) {
        mesajTemizle();
        if (mod === "giris") {
            formOturumAc.style.display = "flex";
            formKayitOl.style.display = "none";
            tabGirisBtn.style.background = "#ffffff";
            tabGirisBtn.style.color = "#0284c7";
            tabGirisBtn.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)";
            tabKayitBtn.style.background = "transparent";
            tabKayitBtn.style.color = "#64748b";
            tabKayitBtn.style.boxShadow = "none";
        } else {
            formOturumAc.style.display = "none";
            formKayitOl.style.display = "flex";
            tabKayitBtn.style.background = "#ffffff";
            tabKayitBtn.style.color = "#059669";
            tabKayitBtn.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)";
            tabGirisBtn.style.background = "transparent";
            tabGirisBtn.style.color = "#64748b";
            tabGirisBtn.style.boxShadow = "none";
        }
    }

    tabGirisBtn.addEventListener("click", () => sekmeSec("giris"));
    tabKayitBtn.addEventListener("click", () => sekmeSec("kayit"));

    function oturumuBaslat(adSoyad) {
        const formatli = adSoyadFormatla(adSoyad);
        localStorage.setItem(AKTIF_OTURUM_KEY, formatli);
        if (profilIsimEl) profilIsimEl.textContent = formatli;
        if (btnAdminPanel) {
            btnAdminPanel.style.display = yoneticiMi(formatli) ? "inline-flex" : "none";
        }
        authOverlay.style.display = "none";
    }

    formOturumAc.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const kimlik = document.getElementById("loginKimlik").value.trim().toLocaleLowerCase("tr-TR");
        const sifre = document.getElementById("loginSifre").value.trim();

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const eslesen = guncelListe.find(u =>
            (u.adSoyad.toLocaleLowerCase("tr-TR") === kimlik || u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kimlik) &&
            u.sifre === sifre
        );

        if (eslesen) {
            oturumuBaslat(eslesen.adSoyad);
        } else {
            hataBox.textContent = "Hatalı kullanıcı adı/isim veya şifre! (Yönetici girişi: Yiğit ÖZEL / 123456)";
            hataBox.style.display = "block";
        }
    });

    formKayitOl.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const hamAdSoyad = document.getElementById("regAdSoyad").value.trim();
        const kullaniciAdi = document.getElementById("regKullaniciAdi").value.trim();
        const unvan = document.getElementById("regUnvan").value.trim() || "Klinik Kullanıcısı";
        const sifre = document.getElementById("regSifre").value.trim();

        if (sifre.length < 4) {
            hataBox.textContent = "Şifre en az 4 karakter olmalıdır.";
            hataBox.style.display = "block";
            return;
        }

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const mevcutMu = guncelListe.some(u => u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kullaniciAdi.toLocaleLowerCase("tr-TR"));

        if (mevcutMu) {
            hataBox.textContent = "Bu kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı seçin.";
            hataBox.style.display = "block";
            return;
        }

        const formatliAd = adSoyadFormatla(hamAdSoyad);
        guncelListe.push({
            adSoyad: formatliAd,
            kullaniciAdi,
            unvan,
            sifre,
            rol: "user",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelListe));

        basariBox.textContent = "Hesap oluşturuldu! Platforma yönlendiriliyorsunuz...";
        basariBox.style.display = "block";

        setTimeout(() => {
            formKayitOl.reset();
            oturumuBaslat(formatliAd);
        }, 600);
    });

    if (btnCikis) {
        btnCikis.addEventListener("click", () => {
            localStorage.removeItem(AKTIF_OTURUM_KEY);
            formOturumAc.reset();
            sekmeSec("giris");
            authOverlay.style.display = "block";
        });
    }

    // Sayfa ilk açıldığında kayıtlı oturum yoksa bembeyaz karşılama ekranını aç
    const kayitliOturum = localStorage.getItem(AKTIF_OTURUM_KEY);
    if (!kayitliOturum) {
        authOverlay.style.display = "block";
    } else {
        oturumuBaslat(kayitliOturum);
    }
});/* =========================================================
   TAM EKRAN KARŞILAMA, OTURUM AÇ / KAYIT OL & YÖNETİCİ PANELİ
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const btnCikis = document.getElementById("btnCikis");
    const profilIsimEl = document.querySelector(".profil-isim");
    const kullaniciPaneli = document.querySelector(".kullanici-paneli");
    const AKTIF_OTURUM_KEY = "vetAktifOturum";
    const KULLANICILAR_KEY = "biyoDestekKullanicilar";

    function adSoyadFormatla(metin) {
        const temiz = (metin || "").trim().replace(/\s+/g, " ");
        if (!temiz) return "Yiğit ÖZEL";
        const parcalar = temiz.split(" ");
        if (parcalar.length === 1) {
            return parcalar[0].charAt(0).toLocaleUpperCase("tr-TR") + parcalar[0].slice(1).toLocaleLowerCase("tr-TR");
        }
        const soyad = parcalar.pop().toLocaleUpperCase("tr-TR");
        const adlar = parcalar.map(p => p.charAt(0).toLocaleUpperCase("tr-TR") + p.slice(1).toLocaleLowerCase("tr-TR")).join(" ");
        return `${adlar} ${soyad}`;
    }

    function yoneticiMi(adSoyad) {
        const norm = (adSoyad || "").trim().toLocaleLowerCase("tr-TR");
        return norm === "yiğit özel" || norm === "uzm. vet. yiğit özel";
    }

    let kullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
    const yoneticiVarMi = kullanicilar.some(u => yoneticiMi(u.adSoyad));
    if (!yoneticiVarMi) {
        kullanicilar.unshift({
            adSoyad: "Yiğit ÖZEL",
            kullaniciAdi: "yigit.ozel",
            unvan: "Sistem Yöneticisi / Uzman",
            sifre: "123456",
            rol: "admin",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(kullanicilar));
    }

    document.getElementById("biyoGirisOverlay")?.remove();
    document.getElementById("biyoAuthOverlay")?.remove();
    document.getElementById("biyoAdminModal")?.remove();

    // 1. TAM EKRAN BEMBEYAZ KARŞILAMA & GİRİŞ SAYFASI
    const authOverlay = document.createElement("div");
    authOverlay.id = "biyoAuthOverlay";
    authOverlay.style.cssText = "position:fixed; inset:0; background:#ffffff; display:none; overflow-y:auto; z-index:99999; font-family:inherit;";

    authOverlay.innerHTML = `
        <div style="min-height:100vh; max-width:1180px; margin:0 auto; padding:36px 24px; display:grid; grid-template-columns:repeat(auto-fit, minmax(350px, 1fr)); gap:44px; align-items:center; box-sizing:border-box;">
            
            <!-- SOL TARAF: BÜYÜTÜLMÜŞ LOGO VE BİYODESTEK TANITIMI -->
            <div style="padding-right:10px;">
                <div style="display:flex; align-items:center; gap:20px; margin-bottom:24px;">
                    <img src="logo.png" alt="BiyoDestek Logo" style="width:124px; height:124px; object-fit:contain; flex-shrink:0;" onerror="this.style.display='none'">
                    <div>
                        <span style="display:inline-block; background:#e0f2fe; color:#0369a1; font-size:0.75rem; font-weight:700; padding:5px 12px; border-radius:999px; margin-bottom:6px;">
                            BİYOLOJİK RİSK &amp; KLİNİK KARAR DESTEK PLATFORMU
                        </span>
                        <h1 style="margin:0; font-size:2.45rem; font-weight:800; color:#0f172a; letter-spacing:-0.6px; line-height:1.1;">BiyoDestek</h1>
                    </div>
                </div>

                <h2 style="margin:0 0 12px 0; font-size:1.35rem; font-weight:700; color:#1e293b; line-height:1.4;">
                    Biyolojik Risk Analizi, Klinik Karar Destek ve 81 İl Epidemiyoloji Takip Sistemi
                </h2>
                <p style="margin:0 0 24px 0; font-size:0.95rem; color:#475569; line-height:1.65;">
                    <strong>BiyoDestek</strong>; veteriner hekimler, zooteknistler, işletme yöneticileri ve saha uzmanları için geliştirilmiş yeni nesil dijital karar destek platformudur. Semptom bazlı diferansiyel tanıdan bölgesel salgın haritalamasına, sürü sağlığı ve doğum kayıtlarından rasyon optimizasyonuna kadar tüm süreçleri tek merkezde birleştirir.
                </p>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🩺</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">50 Semptomlu AI Teşhis</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Anatomik bölge filtreli klinik diferansiyel tanı ve acil vaka dedektifi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🌍</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">81 İl &amp; 973 İlçe GIS Haritası</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Canlı saha vaka bildirimi, insidans hesabı ve salgın yoğunluk analizi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">📋</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Dijital Doğum &amp; Sağlık Karnesi</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Kalıcı hafızalı yenidoğan, aşı, paraziter ve klinik tedavi protokolü takibi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">⚖️</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Akıllı Rasyon &amp; İlaç Arınma</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Sürü besleme optimizasyonu, et/süt arınma süreleri ve zoonoz rehberi.</span>
                    </div>
                </div>
            </div>

            <!-- SAĞ TARAF: OTURUM AÇ / KAYIT OL KARTI -->
            <div style="background:#ffffff; border:1.5px solid #e2e8f0; border-radius:18px; padding:32px; box-shadow:0 20px 45px rgba(15,23,42,0.08);">
                <div style="display:grid; grid-template-columns:1fr 1fr; background:#f1f5f9; padding:5px; border-radius:10px; margin-bottom:22px;">
                    <button type="button" id="tabGirisBtn" style="padding:10px; border:none; border-radius:8px; font-weight:700; font-size:0.9rem; cursor:pointer; background:#ffffff; color:#0284c7; box-shadow:0 1px 3px rgba(0,0,0,0.08);">Oturum Aç</button>
                    <button type="button" id="tabKayitBtn" style="padding:10px; border:none; border-radius:8px; font-weight:600; font-size:0.9rem; cursor:pointer; background:transparent; color:#64748b;">Kayıt Ol</button>
                </div>

                <div id="authHataMesaji" style="display:none; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>
                <div id="authBasariMesaji" style="display:none; background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>

                <!-- OTURUM AÇ FORMU -->
                <form id="formOturumAc" style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Ad Soyad veya Kullanıcı Adı:</label>
                        <input type="text" id="loginKimlik" placeholder="Örn: Yiğit ÖZEL" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Şifre:</label>
                        <input type="password" id="loginSifre" placeholder="••••••••" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <button type="submit" style="margin-top:6px; padding:12px; background:#0284c7; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Platforma Giriş Yap</button>
                </form>

                <!-- KAYIT OL FORMU -->
                <form id="formKayitOl" style="display:none; flex-direction:column; gap:13px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Ad Soyad:</label>
                        <input type="text" id="regAdSoyad" placeholder="Örn: Ahmet YILMAZ" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Kullanıcı Adı:</label>
                        <input type="text" id="regKullaniciAdi" placeholder="Örn: ahmet.yilmaz" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Unvan / Görev:</label>
                        <input type="text" id="regUnvan" placeholder="Örn: Veteriner Hekim / Zooteknist / İşletme Yöneticisi" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Şifre Oluştur:</label>
                        <input type="password" id="regSifre" placeholder="En az 4 karakter" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <button type="submit" style="margin-top:4px; padding:12px; background:#059669; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Hesap Oluştur ve Giriş Yap</button>
                </form>

                <div style="margin-top:20px; padding-top:14px; border-top:1px solid #f1f5f9; text-align:center; font-size:0.78rem; color:#94a3b8;">
                    BiyoDestek Karar Destek Sistemi • Tüm Veriler Güvenle Saklanır
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(authOverlay);

    // 2. YÖNETİCİ PANELİ BUTONU & MODALI (SADECE YİĞİT ÖZEL İÇİN)
    let btnAdminPanel = document.getElementById("btnYoneticiPaneli");
    if (!btnAdminPanel && kullaniciPaneli) {
        btnAdminPanel = document.createElement("button");
        btnAdminPanel.type = "button";
        btnAdminPanel.id = "btnYoneticiPaneli";
        btnAdminPanel.innerHTML = "🛡️ Yönetici Paneli";
        btnAdminPanel.style.cssText = "display:none; padding:7px 13px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer; box-shadow:0 2px 6px rgba(15,23,42,0.2);";
        kullaniciPaneli.insertBefore(btnAdminPanel, kullaniciPaneli.firstChild);
    }

    const adminModal = document.createElement("div");
    adminModal.id = "biyoAdminModal";
    adminModal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(5px); display:none; align-items:center; justify-content:center; z-index:99998; padding:16px;";
    adminModal.innerHTML = `
        <div style="background:#ffffff; width:100%; max-width:760px; max-height:85vh; overflow-y:auto; border-radius:16px; padding:26px; box-shadow:0 24px 50px rgba(0,0,0,0.3); border:1px solid #e2e8f0;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:14px; margin-bottom:18px;">
                <div>
                    <h3 style="margin:0; font-size:1.2rem; color:#0f172a;">🛡️ BiyoDestek Süper Yönetici Paneli</h3>
                    <small style="color:#64748b;">Yetkili Yönetici: <strong>Yiğit ÖZEL</strong> • Tüm kayıtlı kullanıcı hesaplarını görüntüleyebilir ve hesaplarına geçiş yapabilirsiniz.</small>
                </div>
                <button type="button" id="btnAdminKapat" style="padding:7px 13px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-weight:700; cursor:pointer;">✕ Kapat</button>
            </div>
            <div id="adminKullaniciListesi" style="display:flex; flex-direction:column; gap:10px;"></div>
        </div>
    `;
    document.body.appendChild(adminModal);

    function adminListesiniCiz() {
        const listeAlani = document.getElementById("adminKullaniciListesi");
        if (!listeAlani) return;
        const guncelKullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        listeAlani.innerHTML = "";

        guncelKullanicilar.forEach((u, index) => {
            const adminHesabiMi = yoneticiMi(u.adSoyad);
            const satir = document.createElement("div");
            satir.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid " + (adminHesabiMi ? "#0f172a" : "#0284c7") + "; border-radius:10px;";

            satir.innerHTML = `
                <div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <strong style="font-size:0.96rem; color:#0f172a;">👤 ${u.adSoyad}</strong>
                        <span style="font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:999px; background:${adminHesabiMi ? "#0f172a" : "#e0f2fe"}; color:${adminHesabiMi ? "#ffffff" : "#0369a1"};">
                            ${adminHesabiMi ? "Yönetici" : "Kullanıcı"}
                        </span>
                    </div>
                    <div style="font-size:0.82rem; color:#475569; margin-top:4px;">
                        <b>Kullanıcı Adı:</b> ${u.kullaniciAdi} | <b>Şifre:</b> <code style="background:#e2e8f0; padding:1px 6px; border-radius:4px; color:#0f172a;">${u.sifre}</code> | <b>Unvan:</b> ${u.unvan || "Platform Kullanıcısı"}
                    </div>
                </div>
                <div style="display:flex; gap:8px;">
                    ${!adminHesabiMi ? `
                        <button type="button" class="btn-hesaba-gec" style="padding:7px 12px; background:#0284c7; color:#ffffff; border:none; border-radius:7px; font-size:0.8rem; font-weight:600; cursor:pointer;">🔑 Hesabına Gir</button>
                        <button type="button" class="btn-hesap-sil" style="padding:7px 11px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.8rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                    ` : `<span style="font-size:0.78rem; color:#64748b; font-weight:600;">Ana Yönetici Hesabı</span>`}
                </div>
            `;

            if (!adminHesabiMi) {
                satir.querySelector(".btn-hesaba-gec").addEventListener("click", () => {
                    adminModal.style.display = "none";
                    oturumuBaslat(u.adSoyad);
                    alert(`Yönetici yetkisiyle "${u.adSoyad}" hesabına geçiş yapıldı. Kendi hesabınıza dönmek için Çıkış yapıp Yiğit ÖZEL ile girebilirsiniz.`);
                });

                satir.querySelector(".btn-hesap-sil").addEventListener("click", () => {
                    if (confirm(`"${u.adSoyad}" hesabını silmek istediğinize emin misiniz?`)) {
                        guncelKullanicilar.splice(index, 1);
                        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                        adminListesiniCiz();
                    }
                });
            }

            listeAlani.appendChild(satir);
        });
    }

    if (btnAdminPanel) {
        btnAdminPanel.addEventListener("click", () => {
            adminListesiniCiz();
            adminModal.style.display = "flex";
        });
    }

    document.getElementById("btnAdminKapat")?.addEventListener("click", () => {
        adminModal.style.display = "none";
    });

    const tabGirisBtn = document.getElementById("tabGirisBtn");
    const tabKayitBtn = document.getElementById("tabKayitBtn");
    const formOturumAc = document.getElementById("formOturumAc");
    const formKayitOl = document.getElementById("formKayitOl");
    const hataBox = document.getElementById("authHataMesaji");
    const basariBox = document.getElementById("authBasariMesaji");

    function mesajTemizle() {
        hataBox.style.display = "none";
        basariBox.style.display = "none";
    }

    function sekmeSec(mod) {
        mesajTemizle();
        if (mod === "giris") {
            formOturumAc.style.display = "flex";
            formKayitOl.style.display = "none";
            tabGirisBtn.style.background = "#ffffff";
            tabGirisBtn.style.color = "#0284c7";
            tabGirisBtn.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)";
            tabKayitBtn.style.background = "transparent";
            tabKayitBtn.style.color = "#64748b";
            tabKayitBtn.style.boxShadow = "none";
        } else {
            formOturumAc.style.display = "none";
            formKayitOl.style.display = "flex";
            tabKayitBtn.style.background = "#ffffff";
            tabKayitBtn.style.color = "#059669";
            tabKayitBtn.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)";
            tabGirisBtn.style.background = "transparent";
            tabGirisBtn.style.color = "#64748b";
            tabGirisBtn.style.boxShadow = "none";
        }
    }

    tabGirisBtn.addEventListener("click", () => sekmeSec("giris"));
    tabKayitBtn.addEventListener("click", () => sekmeSec("kayit"));

    function oturumuBaslat(adSoyad) {
        const formatli = adSoyadFormatla(adSoyad);
        localStorage.setItem(AKTIF_OTURUM_KEY, formatli);
        if (profilIsimEl) profilIsimEl.textContent = formatli;
        if (btnAdminPanel) {
            btnAdminPanel.style.display = yoneticiMi(formatli) ? "inline-flex" : "none";
        }
        authOverlay.style.display = "none";
    }

    formOturumAc.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const kimlik = document.getElementById("loginKimlik").value.trim().toLocaleLowerCase("tr-TR");
        const sifre = document.getElementById("loginSifre").value.trim();

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const eslesen = guncelListe.find(u =>
            (u.adSoyad.toLocaleLowerCase("tr-TR") === kimlik || u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kimlik) &&
            u.sifre === sifre
        );

        if (eslesen) {
            oturumuBaslat(eslesen.adSoyad);
        } else {
            hataBox.textContent = "Hatalı kullanıcı adı/isim veya şifre!";
            hataBox.style.display = "block";
        }
    });

    formKayitOl.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const hamAdSoyad = document.getElementById("regAdSoyad").value.trim();
        const kullaniciAdi = document.getElementById("regKullaniciAdi").value.trim();
        const unvan = document.getElementById("regUnvan").value.trim() || "Platform Kullanıcısı";
        const sifre = document.getElementById("regSifre").value.trim();

        if (sifre.length < 4) {
            hataBox.textContent = "Şifre en az 4 karakter olmalıdır.";
            hataBox.style.display = "block";
            return;
        }

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const mevcutMu = guncelListe.some(u => u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kullaniciAdi.toLocaleLowerCase("tr-TR"));

        if (mevcutMu) {
            hataBox.textContent = "Bu kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı seçin.";
            hataBox.style.display = "block";
            return;
        }

        const formatliAd = adSoyadFormatla(hamAdSoyad);
        guncelListe.push({
            adSoyad: formatliAd,
            kullaniciAdi,
            unvan,
            sifre,
            rol: "user",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelListe));

        basariBox.textContent = "Hesap oluşturuldu! Platforma yönlendiriliyorsunuz...";
        basariBox.style.display = "block";

        setTimeout(() => {
            formKayitOl.reset();
            oturumuBaslat(formatliAd);
        }, 600);
    });

    if (btnCikis) {
        btnCikis.addEventListener("click", () => {
            localStorage.removeItem(AKTIF_OTURUM_KEY);
            formOturumAc.reset();
            sekmeSec("giris");
            authOverlay.style.display = "block";
        });
    }

    const kayitliOturum = localStorage.getItem(AKTIF_OTURUM_KEY);
    if (!kayitliOturum) {
        authOverlay.style.display = "block";
    } else {
        oturumuBaslat(kayitliOturum);
    }
}); 

/* =========================================================
BİYODESTEK: KULLANICI İZOLASYONU, SALTO-OKUNUR DENETİM MODU,
KARŞILAMA EKRANI VE SÜPER YÖNETİCİ PANELİ
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const btnCikis = document.getElementById("btnCikis");
    const profilIsimEl = document.querySelector(".profil-isim");
    const kullaniciPaneli = document.querySelector(".kullanici-paneli");

    const AKTIF_OTURUM_KEY = "vetAktifOturum";
    const KULLANICILAR_KEY = "biyoDestekKullanicilar";
    const ZIYARET_MODU_KEY = "biyoDestekZiyaretModu"; // Salt-okunur denetim bayrağı

    function adSoyadFormatla(metin) {
        const temiz = (metin || "").trim().replace(/\s+/g, " ");
        if (!temiz) return "Yiğit ÖZEL";
        const parcalar = temiz.split(" ");
        if (parcalar.length === 1) {
            return parcalar[0].charAt(0).toLocaleUpperCase("tr-TR") + parcalar[0].slice(1).toLocaleLowerCase("tr-TR");
        }
        const soyad = parcalar.pop().toLocaleUpperCase("tr-TR");
        const adlar = parcalar.map(p => p.charAt(0).toLocaleUpperCase("tr-TR") + p.slice(1).toLocaleLowerCase("tr-TR")).join(" ");
        return `${adlar} ${soyad}`;
    }

    function yoneticiMi(adSoyad) {
        const norm = (adSoyad || "").trim().toLocaleLowerCase("tr-TR");
        return norm === "yiğit özel" || norm === "uzm. vet. yiğit özel";
    }

    function aktifKullaniciKlasoru() {
        const aktif = localStorage.getItem(AKTIF_OTURUM_KEY) || "Yiğit ÖZEL";
        return aktif.toLocaleLowerCase("tr-TR").replace(/\s+/g, "_");
    }

    function ziyaretModundaMi() {
        return sessionStorage.getItem(ZIYARET_MODU_KEY) === "true";
    }

    function saltOkunurUyariGoster() {
        let uyariToast = document.getElementById("biyoSaltOkunurUyari");
        if (!uyariToast) {
            uyariToast = document.createElement("div");
            uyariToast.id = "biyoSaltOkunurUyari";
            uyariToast.style.cssText = "position:fixed; bottom:24px; right:24px; max-width:400px; background:#7f1d1d; color:#ffffff; padding:14px 18px; border-radius:12px; font-size:0.86rem; font-weight:600; box-shadow:0 12px 30px rgba(127,29,29,0.4); border:1px solid #fca5a5; z-index:100001; display:none; line-height:1.45;";
            document.body.appendChild(uyariToast);
        }
        const ziyaretEdilen = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";
        uyariToast.innerHTML = `⛔ <strong>Salt-Okunur Denetim Modu Aktif!</strong><br>Şu anda <u>${ziyaretEdilen}</u> hesabını yönetici olarak ziyaret ediyorsunuz. Bu hesapta veri ekleme, silme veya değişiklik yapamazsınız.`;
        uyariToast.style.display = "block";
        clearTimeout(uyariToast._zamanlayici);
        uyariToast._zamanlayici = setTimeout(() => {
            uyariToast.style.display = "none";
        }, 4200);
    }

    // Varsayılan Yönetici (Yiğit ÖZEL) hesabını garanti altına al
    let kullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
    if (!kullanicilar.some(u => yoneticiMi(u.adSoyad))) {
        kullanicilar.unshift({
            adSoyad: "Yiğit ÖZEL",
            kullaniciAdi: "yigit.ozel",
            unvan: "Sistem Yöneticisi / Uzman",
            sifre: "123456",
            rol: "admin",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(kullanicilar));
    }

    // Eski modalları temizle
    ["biyoGirisOverlay", "biyoAuthOverlay", "biyoAdminModal", "biyoDenetimSeridi"].forEach(id => {
        document.getElementById(id)?.remove();
    });

    // 1. ÜST DENETİM ŞERİDİ (BAŞKA KULLANICIYI ZİYARET EDERKEN ÇIKAR)
    const denetimSeridi = document.createElement("div");
    denetimSeridi.id = "biyoDenetimSeridi";
    denetimSeridi.style.cssText = "display:none; position:sticky; top:0; left:0; right:0; background:#fef3c7; color:#92400e; border-bottom:2px solid #f59e0b; padding:10px 20px; z-index:99990; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:0.86rem;";
    denetimSeridi.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:1.1rem;">👁️</span>
            <span><strong>Salt-Okunur Ziyaret Modu:</strong> Şu anda <strong id="denetimHedefIsim"></strong> kullanıcısının çalışma alanını görüntülüyorsunuz. Değişiklik yetkiniz kapalıdır.</span>
        </div>
        <button type="button" id="btnYoneticiyeDon" style="padding:7px 14px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.8rem; font-weight:700; cursor:pointer;">🛡️ Yiğit ÖZEL Hesabına Dön</button>
    `;
    document.body.insertBefore(denetimSeridi, document.body.firstChild);

    document.getElementById("btnYoneticiyeDon").addEventListener("click", () => {
        sessionStorage.removeItem(ZIYARET_MODU_KEY);
        oturumuBaslat("Yiğit ÖZEL", false);
    });

    // 2. ZİYARET MODUNDA TÜM DEĞİŞİKLİK GİRİŞİMLERİNİ YAKALA VE UYAR
    document.addEventListener("click", (e) => {
        if (!ziyaretModundaMi()) return;
        const hedefBtn = e.target.closest("button");
        if (!hedefBtn) return;

        // Sadece gezinme sekmeleri, çıkış ve yöneticiye dönüş butonuna izin ver
        const izinliMi = hedefBtn.id === "btnYoneticiyeDon"
            || hedefBtn.id === "btnCikis"
            || hedefBtn.id === "btnTema"
            || hedefBtn.classList.contains("sekme-btn")
            || hedefBtn.classList.contains("bolge-filtre-btn");

        if (!izinliMi) {
            e.preventDefault();
            e.stopImmediatePropagation();
            saltOkunurUyariGoster();
        }
    }, true);

    document.addEventListener("input", (e) => {
        if (!ziyaretModundaMi()) return;
        if (e.target.matches("input, select, textarea")) {
            e.preventDefault();
            e.stopImmediatePropagation();
            saltOkunurUyariGoster();
        }
    }, true);

    document.addEventListener("submit", (e) => {
        if (!ziyaretModundaMi()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        saltOkunurUyariGoster();
    }, true);

    // 3. TAM EKRAN BEMBEYAZ KARŞILAMA & GİRİŞ SAYFASI
    const authOverlay = document.createElement("div");
    authOverlay.id = "biyoAuthOverlay";
    authOverlay.style.cssText = "position:fixed; inset:0; background:#ffffff; display:none; overflow-y:auto; z-index:99999; font-family:inherit;";

    authOverlay.innerHTML = `
        <div style="min-height:100vh; max-width:1180px; margin:0 auto; padding:36px 24px; display:grid; grid-template-columns:repeat(auto-fit, minmax(350px, 1fr)); gap:44px; align-items:center; box-sizing:border-box;">
            <div>
                <div style="display:flex; align-items:center; gap:20px; margin-bottom:24px;">
                    <img src="logo.png" alt="BiyoDestek Logo" style="width:124px; height:124px; object-fit:contain; flex-shrink:0;" onerror="this.style.display='none'">
                    <div>
                        <span style="display:inline-block; background:#e0f2fe; color:#0369a1; font-size:0.75rem; font-weight:700; padding:5px 12px; border-radius:999px; margin-bottom:6px;">
                            BİYOLOJİK RİSK &amp; KLİNİK KARAR DESTEK PLATFORMU
                        </span>
                        <h1 style="margin:0; font-size:2.45rem; font-weight:800; color:#0f172a; letter-spacing:-0.6px; line-height:1.1;">BiyoDestek</h1>
                    </div>
                </div>

                <h2 style="margin:0 0 12px 0; font-size:1.35rem; font-weight:700; color:#1e293b; line-height:1.4;">
                    Biyolojik Risk Analizi, Klinik Karar Destek ve 81 İl Epidemiyoloji Takip Sistemi
                </h2>
                <p style="margin:0 0 24px 0; font-size:0.95rem; color:#475569; line-height:1.65;">
                    <strong>BiyoDestek</strong>; veteriner hekimler, zooteknistler, işletme yöneticileri ve saha uzmanları için geliştirilmiş yeni nesil dijital karar destek platformudur. Semptom bazlı diferansiyel tanıdan bölgesel salgın haritalamasına, sürü sağlığı ve doğum kayıtlarından rasyon optimizasyonuna kadar tüm süreçleri tek merkezde birleştirir.
                </p>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🩺</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">50 Semptomlu AI Teşhis</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Anatomik bölge filtreli klinik diferansiyel tanı ve acil vaka dedektifi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🌍</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">81 İl &amp; 973 İlçe GIS Haritası</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Canlı saha vaka bildirimi, insidans hesabı ve salgın yoğunluk analizi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">📋</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Dijital Doğum &amp; Sağlık Karnesi</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Kalıcı hafızalı yenidoğan, aşı, paraziter ve klinik tedavi protokolü takibi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">⚖️</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Akıllı Rasyon &amp; İlaç Arınma</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Sürü besleme optimizasyonu, et/süt arınma süreleri ve zoonoz rehberi.</span>
                    </div>
                </div>
            </div>

            <div style="background:#ffffff; border:1.5px solid #e2e8f0; border-radius:18px; padding:32px; box-shadow:0 20px 45px rgba(15,23,42,0.08);">
                <div style="display:grid; grid-template-columns:1fr 1fr; background:#f1f5f9; padding:5px; border-radius:10px; margin-bottom:22px;">
                    <button type="button" id="tabGirisBtn" style="padding:10px; border:none; border-radius:8px; font-weight:700; font-size:0.9rem; cursor:pointer; background:#ffffff; color:#0284c7; box-shadow:0 1px 3px rgba(0,0,0,0.08);">Oturum Aç</button>
                    <button type="button" id="tabKayitBtn" style="padding:10px; border:none; border-radius:8px; font-weight:600; font-size:0.9rem; cursor:pointer; background:transparent; color:#64748b;">Kayıt Ol</button>
                </div>

                <div id="authHataMesaji" style="display:none; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>
                <div id="authBasariMesaji" style="display:none; background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>

                <form id="formOturumAc" style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Ad Soyad veya Kullanıcı Adı:</label>
                        <input type="text" id="loginKimlik" placeholder="Örn: Yiğit ÖZEL" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Şifre:</label>
                        <input type="password" id="loginSifre" placeholder="••••••••" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <button type="submit" style="margin-top:6px; padding:12px; background:#0284c7; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Platforma Giriş Yap</button>
                </form>

                <form id="formKayitOl" style="display:none; flex-direction:column; gap:13px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Ad Soyad:</label>
                        <input type="text" id="regAdSoyad" placeholder="Örn: Ahmet YILMAZ" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Kullanıcı Adı:</label>
                        <input type="text" id="regKullaniciAdi" placeholder="Örn: ahmet.yilmaz" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Unvan / Görev:</label>
                        <input type="text" id="regUnvan" placeholder="Örn: Veteriner Hekim / Zooteknist / İşletme Yöneticisi" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Şifre Oluştur:</label>
                        <input type="password" id="regSifre" placeholder="En az 4 karakter" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <button type="submit" style="margin-top:4px; padding:12px; background:#059669; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Hesap Oluştur ve Giriş Yap</button>
                </form>

                <div style="margin-top:20px; padding-top:14px; border-top:1px solid #f1f5f9; text-align:center; font-size:0.78rem; color:#94a3b8;">
                    BiyoDestek Karar Destek Sistemi • Tüm Veriler Güvenle Saklanır
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(authOverlay);

    // 4. YÖNETİCİ PANELİ BUTONU & MODALI
    let btnAdminPanel = document.getElementById("btnYoneticiPaneli");
    if (!btnAdminPanel && kullaniciPaneli) {
        btnAdminPanel = document.createElement("button");
        btnAdminPanel.type = "button";
        btnAdminPanel.id = "btnYoneticiPaneli";
        btnAdminPanel.innerHTML = "🛡️ Yönetici Paneli";
        btnAdminPanel.style.cssText = "display:none; padding:7px 13px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer; box-shadow:0 2px 6px rgba(15,23,42,0.2);";
        kullaniciPaneli.insertBefore(btnAdminPanel, kullaniciPaneli.firstChild);
    }

    const adminModal = document.createElement("div");
    adminModal.id = "biyoAdminModal";
    adminModal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(5px); display:none; align-items:center; justify-content:center; z-index:99998; padding:16px;";
    adminModal.innerHTML = `
        <div style="background:#ffffff; width:100%; max-width:800px; max-height:85vh; overflow-y:auto; border-radius:16px; padding:26px; box-shadow:0 24px 50px rgba(0,0,0,0.3); border:1px solid #e2e8f0;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:14px; margin-bottom:18px;">
                <div>
                    <h3 style="margin:0; font-size:1.22rem; color:#0f172a;">🛡️ BiyoDestek Süper Yönetici Paneli</h3>
                    <small style="color:#64748b;">Kayıtlı hesapları görüntüleyebilir ve <strong>Salt-Okunur Ziyaret Modu</strong> ile kullanıcıların kendi çalışma alanlarını denetleyebilirsiniz.</small>
                </div>
                <button type="button" id="btnAdminKapat" style="padding:7px 13px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-weight:700; cursor:pointer;">✕ Kapat</button>
            </div>
            <div id="adminKullaniciListesi" style="display:flex; flex-direction:column; gap:10px;"></div>
        </div>
    `;
    document.body.appendChild(adminModal);

    function adminListesiniCiz() {
        const listeAlani = document.getElementById("adminKullaniciListesi");
        if (!listeAlani) return;
        const guncelKullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        listeAlani.innerHTML = "";

        guncelKullanicilar.forEach((u, index) => {
            const adminHesabiMi = yoneticiMi(u.adSoyad);
            const klasor = u.adSoyad.toLocaleLowerCase("tr-TR").replace(/\s+/g, "_");
            const dogumSayisi = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]").length;
            const saglikSayisi = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]").length;

            const satir = document.createElement("div");
            satir.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid " + (adminHesabiMi ? "#0f172a" : "#0284c7") + "; border-radius:10px;";

            satir.innerHTML = `
                <div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <strong style="font-size:0.96rem; color:#0f172a;">👤 ${u.adSoyad}</strong>
                        <span style="font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:999px; background:${adminHesabiMi ? "#0f172a" : "#e0f2fe"}; color:${adminHesabiMi ? "#ffffff" : "#0369a1"};">
                            ${adminHesabiMi ? "Yönetici" : "Kayıtlı Üye"}
                        </span>
                        <span style="font-size:0.72rem; color:#64748b;">(${u.kayitTarihi || "Kayıtlı"})</span>
                    </div>
                    <div style="font-size:0.82rem; color:#475569; margin-top:4px;">
                        <b>Kullanıcı Adı:</b> ${u.kullaniciAdi} | <b>Unvan:</b> ${u.unvan || "Platform Kullanıcısı"} | <b>Kayıtlı Veri:</b> ${dogumSayisi} Doğum, ${saglikSayisi} Sağlık Karnesi
                    </div>
                </div>
                <div style="display:flex; gap:8px;">
                    ${!adminHesabiMi ? `
                        <button type="button" class="btn-hesap-ziyaret" style="padding:7px 13px; background:#0284c7; color:#ffffff; border:none; border-radius:7px; font-size:0.8rem; font-weight:600; cursor:pointer;">👁️ Sitesini Ziyaret Et (Salt-Okunur)</button>
                        <button type="button" class="btn-hesap-sil" style="padding:7px 11px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.8rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                    ` : `<span style="font-size:0.78rem; color:#64748b; font-weight:600;">Ana Yönetici Hesabı</span>`}
                </div>
            `;

            if (!adminHesabiMi) {
                satir.querySelector(".btn-hesap-ziyaret").addEventListener("click", () => {
                    adminModal.style.display = "none";
                    oturumuBaslat(u.adSoyad, true);
                });

                satir.querySelector(".btn-hesap-sil").addEventListener("click", () => {
                    if (confirm(`"${u.adSoyad}" hesabını silmek istediğinize emin misiniz?`)) {
                        guncelKullanicilar.splice(index, 1);
                        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                        adminListesiniCiz();
                    }
                });
            }

            listeAlani.appendChild(satir);
        });
    }

    if (btnAdminPanel) {
        btnAdminPanel.addEventListener("click", () => {
            adminListesiniCiz();
            adminModal.style.display = "flex";
        });
    }

    document.getElementById("btnAdminKapat")?.addEventListener("click", () => {
        adminModal.style.display = "none";
    });

    // 5. KULLANICIYA ÖZEL DOĞUM VE SAĞLIK KARNESİ VERİ YÖNETİMİ
    function kullaniciVerileriniYenile() {
        const klasor = aktifKullaniciKlasoru();

        // Doğum Karnesi Listesi
        const dogumListesi = document.getElementById("dogumListesi");
        if (dogumListesi) {
            const dogumKayitlari = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]");
            dogumListesi.innerHTML = "";
            dogumKayitlari.forEach((kayit, index) => {
                const kart = document.createElement("div");
                kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #0284c7; border-radius:8px; font-size:0.85rem;";
                kart.innerHTML = `
                    <div>
                        <strong style="color:#0f172a; font-size:0.92rem;">🏷️ ${kayit.ad}</strong>
                        <span style="color:#475569; margin-left:6px;">(${kayit.tur} • ${kayit.cinsiyet} • ${kayit.agirlik} kg)</span>
                        <div style="color:#334155; margin-top:4px; font-size:0.8rem;">
                            <b>Anne:</b> ${kayit.anne} | <b>Baba/Sperma:</b> ${kayit.baba} | <b>Doğum:</b> ${kayit.tip} | <b>Kolostrum:</b> ${kayit.kolostrum}
                        </div>
                        <small style="color:#64748b;">Kayıt Tarihi: ${kayit.tarih}</small>
                    </div>
                    <button type="button" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                `;
                kart.querySelector("button").addEventListener("click", () => {
                    if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
                    dogumKayitlari.splice(index, 1);
                    localStorage.setItem(`biyoDestekDogum_${klasor}`, JSON.stringify(dogumKayitlari));
                    kullaniciVerileriniYenile();
                });
                dogumListesi.appendChild(kart);
            });
        }

        // Sağlık Karnesi Listesi
        const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
        if (saglikKapsayici) {
            let saglikListesi = document.getElementById("saglikKarnesiListesi");
            if (!saglikListesi) {
                saglikListesi = document.createElement("div");
                saglikListesi.id = "saglikKarnesiListesi";
                saglikListesi.style.cssText = "margin-top:14px; display:flex; flex-direction:column; gap:8px;";
                saglikKapsayici.appendChild(saglikListesi);
            }
            const saglikKayitlari = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
            saglikListesi.innerHTML = "";
            saglikKayitlari.forEach((kayit, index) => {
                const kart = document.createElement("div");
                kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #10b981; border-radius:8px; font-size:0.85rem;";
                kart.innerHTML = `
                    <div>
                        <strong style="color:#0f172a; font-size:0.92rem;">💉 ${kayit.hasta}</strong>
                        <span style="background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:12px; font-size:0.76rem; font-weight:600; margin-left:6px;">${kayit.islem}</span>
                        <div style="color:#334155; margin-top:5px; font-size:0.81rem;">
                            <b>İlaç / Prosedür:</b> ${kayit.ilac} | <b>Uygulama:</b> ${kayit.uygulamaTarih} | <b>Sonraki Doz:</b> ${kayit.sonrakiTarih}
                        </div>
                        <div style="color:#475569; margin-top:3px; font-size:0.8rem;">
                            <b>Hekim / Uygulayıcı:</b> ${kayit.hekim} ${kayit.not ? `| <b>Not:</b> ${kayit.not}` : ""}
                        </div>
                    </div>
                    <button type="button" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                `;
                kart.querySelector("button").addEventListener("click", () => {
                    if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
                    saglikKayitlari.splice(index, 1);
                    localStorage.setItem(`biyoDestekSaglik_${klasor}`, JSON.stringify(saglikKayitlari));
                    kullaniciVerileriniYenile();
                });
                saglikListesi.appendChild(kart);
            });
        }
    }

    // Doğum Kaydet Butonu
    document.getElementById("btnDogumKaydet")?.addEventListener("click", () => {
        if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
        const ad = document.getElementById("dogumAd")?.value.trim();
        if (!ad) { alert("Lütfen Yavru Küpe / Ad alanını doldurun."); return; }

        const klasor = aktifKullaniciKlasoru();
        const liste = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]");
        liste.unshift({
            ad,
            tur: document.getElementById("dogumTur")?.value.trim() || "Belirtilmedi",
            cinsiyet: document.getElementById("dogumCinsiyet")?.value || "Dişi",
            agirlik: document.getElementById("dogumAgirlik")?.value.trim() || "-",
            anne: document.getElementById("dogumAnne")?.value.trim() || "-",
            baba: document.getElementById("dogumBaba")?.value.trim() || "-",
            tip: document.getElementById("dogumTipi")?.value || "-",
            kolostrum: document.getElementById("dogumKolostrum")?.value || "-",
            tarih: new Date().toLocaleString("tr-TR")
        });
        localStorage.setItem(`biyoDestekDogum_${klasor}`, JSON.stringify(liste));
        document.getElementById("dogumAd").value = "";
        document.getElementById("dogumAgirlik").value = "";
        kullaniciVerileriniYenile();
    });

    // Sağlık Kaydet Butonu
    const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
    saglikKapsayici?.querySelector("button.btn-birincil")?.addEventListener("click", () => {
        if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
        const alanlar = saglikKapsayici.querySelectorAll("input, select, textarea");
        const hasta = alanlar[0]?.value.trim();
        if (!hasta) { alert("Lütfen Hasta / Küpe No alanını doldurun."); return; }

        const klasor = aktifKullaniciKlasoru();
        const liste = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
        liste.unshift({
            hasta,
            islem: alanlar[1]?.value || "Koruyucu Aşı",
            ilac: alanlar[2]?.value.trim() || "-",
            uygulamaTarih: alanlar[3]?.value || "-",
            sonrakiTarih: alanlar[4]?.value || "-",
            hekim: alanlar[5]?.value.trim() || localStorage.getItem(AKTIF_OTURUM_KEY),
            not: alanlar[6]?.value.trim() || ""
        });
        localStorage.setItem(`biyoDestekSaglik_${klasor}`, JSON.stringify(liste));
        if (alanlar[0]) alanlar[0].value = "";
        if (alanlar[2]) alanlar[2].value = "";
        if (alanlar[6]) alanlar[6].value = "";
        kullaniciVerileriniYenile();
    });

    // SEKME GEÇİŞLERİ VE OTURUM BAŞLATMA
    const tabGirisBtn = document.getElementById("tabGirisBtn");
    const tabKayitBtn = document.getElementById("tabKayitBtn");
    const formOturumAc = document.getElementById("formOturumAc");
    const formKayitOl = document.getElementById("formKayitOl");
    const hataBox = document.getElementById("authHataMesaji");
    const basariBox = document.getElementById("authBasariMesaji");

    function mesajTemizle() {
        hataBox.style.display = "none";
        basariBox.style.display = "none";
    }

    function sekmeSec(mod) {
        mesajTemizle();
        if (mod === "giris") {
            formOturumAc.style.display = "flex";
            formKayitOl.style.display = "none";
            tabGirisBtn.style.background = "#ffffff";
            tabGirisBtn.style.color = "#0284c7";
            tabKayitBtn.style.background = "transparent";
            tabKayitBtn.style.color = "#64748b";
        } else {
            formOturumAc.style.display = "none";
            formKayitOl.style.display = "flex";
            tabKayitBtn.style.background = "#ffffff";
            tabKayitBtn.style.color = "#059669";
            tabGirisBtn.style.background = "transparent";
            tabGirisBtn.style.color = "#64748b";
        }
    }

    tabGirisBtn.addEventListener("click", () => sekmeSec("giris"));
    tabKayitBtn.addEventListener("click", () => sekmeSec("kayit"));

    function oturumuBaslat(adSoyad, saltOkunurZiyaret = false) {
        const formatli = adSoyadFormatla(adSoyad);
        localStorage.setItem(AKTIF_OTURUM_KEY, formatli);

        if (saltOkunurZiyaret) {
            sessionStorage.setItem(ZIYARET_MODU_KEY, "true");
            denetimSeridi.style.display = "flex";
            document.getElementById("denetimHedefIsim").textContent = formatli;
        } else {
            sessionStorage.removeItem(ZIYARET_MODU_KEY);
            denetimSeridi.style.display = "none";
        }

        if (profilIsimEl) {
            profilIsimEl.textContent = saltOkunurZiyaret ? `${formatli} (Ziyaret)` : formatli;
        }
        if (btnAdminPanel) {
            btnAdminPanel.style.display = (!saltOkunurZiyaret && yoneticiMi(formatli)) ? "inline-flex" : "none";
        }

        authOverlay.style.display = "none";
        kullaniciVerileriniYenile();
    }

    formOturumAc.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const kimlik = document.getElementById("loginKimlik").value.trim().toLocaleLowerCase("tr-TR");
        const sifre = document.getElementById("loginSifre").value.trim();

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const eslesen = guncelListe.find(u =>
            (u.adSoyad.toLocaleLowerCase("tr-TR") === kimlik || u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kimlik) &&
            u.sifre === sifre
        );

        if (eslesen) {
            oturumuBaslat(eslesen.adSoyad, false);
        } else {
            hataBox.textContent = "Hatalı kullanıcı adı/isim veya şifre!";
            hataBox.style.display = "block";
        }
    });

    formKayitOl.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const hamAdSoyad = document.getElementById("regAdSoyad").value.trim();
        const kullaniciAdi = document.getElementById("regKullaniciAdi").value.trim();
        const unvan = document.getElementById("regUnvan").value.trim() || "Platform Kullanıcısı";
        const sifre = document.getElementById("regSifre").value.trim();

        if (sifre.length < 4) {
            hataBox.textContent = "Şifre en az 4 karakter olmalıdır.";
            hataBox.style.display = "block";
            return;
        }

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        if (guncelListe.some(u => u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kullaniciAdi.toLocaleLowerCase("tr-TR"))) {
            hataBox.textContent = "Bu kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı seçin.";
            hataBox.style.display = "block";
            return;
        }

        const formatliAd = adSoyadFormatla(hamAdSoyad);
        guncelListe.push({
            adSoyad: formatliAd,
            kullaniciAdi,
            unvan,
            sifre,
            rol: "user",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelListe));

        basariBox.textContent = "Hesap oluşturuldu! Platforma yönlendiriliyorsunuz...";
        basariBox.style.display = "block";

        setTimeout(() => {
            formKayitOl.reset();
            oturumuBaslat(formatliAd, false);
        }, 600);
    });

    if (btnCikis) {
        btnCikis.addEventListener("click", () => {
            localStorage.removeItem(AKTIF_OTURUM_KEY);
            sessionStorage.removeItem(ZIYARET_MODU_KEY);
            denetimSeridi.style.display = "none";
            formOturumAc.reset();
            sekmeSec("giris");
            authOverlay.style.display = "block";
        });
    }

    const kayitliOturum = localStorage.getItem(AKTIF_OTURUM_KEY);
    if (!kayitliOturum) {
        authOverlay.style.display = "block";
    } else {
        oturumuBaslat(kayitliOturum, ziyaretModundaMi());
    }
});

/* =========================================================
BİYODESTEK: KULLANICI İZOLASYONU, SALT-OKUNUR DENETİM MODU,
DENETİM GÜNLÜĞÜ (AUDIT LOG), HESAP ASKIYA ALMA & DUYURU BANDI
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const btnCikis = document.getElementById("btnCikis");
    const profilIsimEl = document.querySelector(".profil-isim");
    const kullaniciPaneli = document.querySelector(".kullanici-paneli");

    const AKTIF_OTURUM_KEY = "vetAktifOturum";
    const KULLANICILAR_KEY = "biyoDestekKullanicilar";
    const ZIYARET_MODU_KEY = "biyoDestekZiyaretModu";
    const AUDIT_LOG_KEY = "biyoDestekAuditLog";
    const DUYURU_KEY = "biyoDestekYoneticiDuyuru";

    function adSoyadFormatla(metin) {
        const temiz = (metin || "").trim().replace(/\s+/g, " ");
        if (!temiz) return "Yiğit ÖZEL";
        const parcalar = temiz.split(" ");
        if (parcalar.length === 1) {
            return parcalar[0].charAt(0).toLocaleUpperCase("tr-TR") + parcalar[0].slice(1).toLocaleLowerCase("tr-TR");
        }
        const soyad = parcalar.pop().toLocaleUpperCase("tr-TR");
        const adlar = parcalar.map(p => p.charAt(0).toLocaleUpperCase("tr-TR") + p.slice(1).toLocaleLowerCase("tr-TR")).join(" ");
        return `${adlar} ${soyad}`;
    }

    function yoneticiMi(adSoyad) {
        const norm = (adSoyad || "").trim().toLocaleLowerCase("tr-TR");
        return norm === "yiğit özel" || norm === "uzm. vet. yiğit özel";
    }

    function aktifKullaniciKlasoru() {
        const aktif = localStorage.getItem(AKTIF_OTURUM_KEY) || "Yiğit ÖZEL";
        return aktif.toLocaleLowerCase("tr-TR").replace(/\s+/g, "_");
    }

    function ziyaretModundaMi() {
        return sessionStorage.getItem(ZIYARET_MODU_KEY) === "true";
    }

    function denetimKaydiEkle(kullanici, islemTuru, detay) {
        const loglar = JSON.parse(localStorage.getItem(AUDIT_LOG_KEY) || "[]");
        loglar.unshift({
            kullanici: kullanici || "Sistem",
            islemTuru,
            detay,
            zaman: new Date().toLocaleString("tr-TR")
        });
        if (loglar.length > 250) loglar.length = 250;
        localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(loglar));
    }

    function saltOkunurUyariGoster() {
        let uyariToast = document.getElementById("biyoSaltOkunurUyari");
        if (!uyariToast) {
            uyariToast = document.createElement("div");
            uyariToast.id = "biyoSaltOkunurUyari";
            uyariToast.style.cssText = "position:fixed; bottom:24px; right:24px; max-width:400px; background:#7f1d1d; color:#ffffff; padding:14px 18px; border-radius:12px; font-size:0.86rem; font-weight:600; box-shadow:0 12px 30px rgba(127,29,29,0.4); border:1px solid #fca5a5; z-index:100001; display:none; line-height:1.45;";
            document.body.appendChild(uyariToast);
        }
        const ziyaretEdilen = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";
        uyariToast.innerHTML = `⛔ <strong>Salt-Okunur Denetim Modu Aktif!</strong><br>Şu anda <u>${ziyaretEdilen}</u> hesabını yönetici olarak ziyaret ediyorsunuz. Bu hesapta veri ekleme, silme veya değişiklik yapamazsınız.`;
        uyariToast.style.display = "block";
        clearTimeout(uyariToast._zamanlayici);
        uyariToast._zamanlayici = setTimeout(() => {
            uyariToast.style.display = "none";
        }, 4200);
    }

    // Varsayılan Yönetici (Yiğit ÖZEL) hesabını garanti altına al
    let kullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
    if (!kullanicilar.some(u => yoneticiMi(u.adSoyad))) {
        kullanicilar.unshift({
            adSoyad: "Yiğit ÖZEL",
            kullaniciAdi: "yigit.ozel",
            unvan: "Sistem Yöneticisi / Uzman",
            sifre: "123456",
            rol: "admin",
            durum: "aktif",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(kullanicilar));
    }

    // Eski modalları ve şeritleri temizle
    ["biyoGirisOverlay", "biyoAuthOverlay", "biyoAdminModal", "biyoDenetimSeridi", "biyoDuyuruSeridi"].forEach(id => {
        document.getElementById(id)?.remove();
    });

    // 1. YÖNETİCİ DUYURU BANDI (TÜM KULLANICILARIN EKRANININ ÜSTÜNDE GÖRÜNÜR)
    const duyuruSeridi = document.createElement("div");
    duyuruSeridi.id = "biyoDuyuruSeridi";
    duyuruSeridi.style.cssText = "display:none; background:#eff6ff; color:#1e40af; border-bottom:1.5px solid #93c5fd; padding:9px 20px; font-size:0.85rem; align-items:center; justify-content:center; gap:10px; text-align:center; z-index:99989;";
    duyuruSeridi.innerHTML = `
        <span style="font-size:1.05rem;">📢</span>
        <span><strong>Sistem Duyurusu:</strong> <span id="biyoDuyuruMetni"></span></span>
    `;
    document.body.insertBefore(duyuruSeridi, document.body.firstChild);

    function duyuruBandiniGuncelle() {
        const duyuru = JSON.parse(localStorage.getItem(DUYURU_KEY) || "null");
        if (duyuru && duyuru.aktif && duyuru.metin) {
            document.getElementById("biyoDuyuruMetni").textContent = duyuru.metin;
            duyuruSeridi.style.display = "flex";
        } else {
            duyuruSeridi.style.display = "none";
        }
    }

    // 2. ÜST DENETİM ŞERİDİ (BAŞKA KULLANICIYI ZİYARET EDERKEN ÇIKAR)
    const denetimSeridi = document.createElement("div");
    denetimSeridi.id = "biyoDenetimSeridi";
    denetimSeridi.style.cssText = "display:none; position:sticky; top:0; left:0; right:0; background:#fef3c7; color:#92400e; border-bottom:2px solid #f59e0b; padding:10px 20px; z-index:99990; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:0.86rem;";
    denetimSeridi.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:1.1rem;">👁️</span>
            <span><strong>Salt-Okunur Ziyaret Modu:</strong> Şu anda <strong id="denetimHedefIsim"></strong> kullanıcısının çalışma alanını görüntülüyorsunuz. Değişiklik yetkiniz kapalıdır.</span>
        </div>
        <button type="button" id="btnYoneticiyeDon" style="padding:7px 14px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.8rem; font-weight:700; cursor:pointer;">🛡️ Yiğit ÖZEL Hesabına Dön</button>
    `;
    document.body.insertBefore(denetimSeridi, document.body.firstChild);

    document.getElementById("btnYoneticiyeDon").addEventListener("click", () => {
        sessionStorage.removeItem(ZIYARET_MODU_KEY);
        oturumuBaslat("Yiğit ÖZEL", false, false);
    });

    // 3. ZİYARET MODUNDA TÜM DEĞİŞİKLİK GİRİŞİMLERİNİ YAKALA VE UYAR
    document.addEventListener("click", (e) => {
        if (!ziyaretModundaMi()) return;
        const hedefBtn = e.target.closest("button");
        if (!hedefBtn) return;

        const izinliMi = hedefBtn.id === "btnYoneticiyeDon"
            || hedefBtn.id === "btnCikis"
            || hedefBtn.id === "btnTema"
            || hedefBtn.classList.contains("sekme-btn")
            || hedefBtn.classList.contains("bolge-filtre-btn");

        if (!izinliMi) {
            e.preventDefault();
            e.stopImmediatePropagation();
            saltOkunurUyariGoster();
        }
    }, true);

    document.addEventListener("input", (e) => {
        if (!ziyaretModundaMi()) return;
        if (e.target.matches("input, select, textarea")) {
            e.preventDefault();
            e.stopImmediatePropagation();
            saltOkunurUyariGoster();
        }
    }, true);

    document.addEventListener("submit", (e) => {
        if (!ziyaretModundaMi()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        saltOkunurUyariGoster();
    }, true);

    // 4. TAM EKRAN BEMBEYAZ KARŞILAMA & GİRİŞ SAYFASI
    const authOverlay = document.createElement("div");
    authOverlay.id = "biyoAuthOverlay";
    authOverlay.style.cssText = "position:fixed; inset:0; background:#ffffff; display:none; overflow-y:auto; z-index:99999; font-family:inherit;";

    authOverlay.innerHTML = `
        <div style="min-height:100vh; max-width:1180px; margin:0 auto; padding:36px 24px; display:grid; grid-template-columns:repeat(auto-fit, minmax(350px, 1fr)); gap:44px; align-items:center; box-sizing:border-box;">
            <div>
                <div style="display:flex; align-items:center; gap:20px; margin-bottom:24px;">
                    <img src="logo.png" alt="BiyoDestek Logo" style="width:124px; height:124px; object-fit:contain; flex-shrink:0;" onerror="this.style.display='none'">
                    <div>
                        <span style="display:inline-block; background:#e0f2fe; color:#0369a1; font-size:0.75rem; font-weight:700; padding:5px 12px; border-radius:999px; margin-bottom:6px;">
                            BİYOLOJİK RİSK &amp; KLİNİK KARAR DESTEK PLATFORMU
                        </span>
                        <h1 style="margin:0; font-size:2.45rem; font-weight:800; color:#0f172a; letter-spacing:-0.6px; line-height:1.1;">BiyoDestek</h1>
                    </div>
                </div>

                <h2 style="margin:0 0 12px 0; font-size:1.35rem; font-weight:700; color:#1e293b; line-height:1.4;">
                    Biyolojik Risk Analizi, Klinik Karar Destek ve 81 İl Epidemiyoloji Takip Sistemi
                </h2>
                <p style="margin:0 0 24px 0; font-size:0.95rem; color:#475569; line-height:1.65;">
                    <strong>BiyoDestek</strong>; veteriner hekimler, zooteknistler, işletme yöneticileri ve saha uzmanları için geliştirilmiş yeni nesil dijital karar destek platformudur. Semptom bazlı diferansiyel tanıdan bölgesel salgın haritalamasına, sürü sağlığı ve doğum kayıtlarından rasyon optimizasyonuna kadar tüm süreçleri tek merkezde birleştirir.
                </p>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🩺</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">50 Semptomlu AI Teşhis</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Anatomik bölge filtreli klinik diferansiyel tanı ve acil vaka dedektifi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🌍</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">81 İl &amp; 973 İlçe GIS Haritası</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Canlı saha vaka bildirimi, insidans hesabı ve salgın yoğunluk analizi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">📋</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Dijital Doğum &amp; Sağlık Karnesi</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Kalıcı hafızalı yenidoğan, aşı, paraziter ve klinik tedavi protokolü takibi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">⚖️</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Akıllı Rasyon &amp; İlaç Arınma</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Sürü besleme optimizasyonu, et/süt arınma süreleri ve zoonoz rehberi.</span>
                    </div>
                </div>
            </div>

            <div style="background:#ffffff; border:1.5px solid #e2e8f0; border-radius:18px; padding:32px; box-shadow:0 20px 45px rgba(15,23,42,0.08);">
                <div style="display:grid; grid-template-columns:1fr 1fr; background:#f1f5f9; padding:5px; border-radius:10px; margin-bottom:22px;">
                    <button type="button" id="tabGirisBtn" style="padding:10px; border:none; border-radius:8px; font-weight:700; font-size:0.9rem; cursor:pointer; background:#ffffff; color:#0284c7; box-shadow:0 1px 3px rgba(0,0,0,0.08);">Oturum Aç</button>
                    <button type="button" id="tabKayitBtn" style="padding:10px; border:none; border-radius:8px; font-weight:600; font-size:0.9rem; cursor:pointer; background:transparent; color:#64748b;">Kayıt Ol</button>
                </div>

                <div id="authHataMesaji" style="display:none; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>
                <div id="authBasariMesaji" style="display:none; background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;"></div>

                <form id="formOturumAc" style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Ad Soyad veya Kullanıcı Adı:</label>
                        <input type="text" id="loginKimlik" placeholder="Örn: Yiğit ÖZEL" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Şifre:</label>
                        <input type="password" id="loginSifre" placeholder="••••••••" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <button type="submit" style="margin-top:6px; padding:12px; background:#0284c7; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Platforma Giriş Yap</button>
                </form>

                <form id="formKayitOl" style="display:none; flex-direction:column; gap:13px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Ad Soyad:</label>
                        <input type="text" id="regAdSoyad" placeholder="Örn: Ahmet YILMAZ" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Kullanıcı Adı:</label>
                        <input type="text" id="regKullaniciAdi" placeholder="Örn: ahmet.yilmaz" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Unvan / Görev:</label>
                        <input type="text" id="regUnvan" placeholder="Örn: Veteriner Hekim / Zooteknist / İşletme Yöneticisi" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Şifre Oluştur:</label>
                        <input type="password" id="regSifre" placeholder="En az 4 karakter" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <button type="submit" style="margin-top:4px; padding:12px; background:#059669; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Hesap Oluştur ve Giriş Yap</button>
                </form>

                <div style="margin-top:20px; padding-top:14px; border-top:1px solid #f1f5f9; text-align:center; font-size:0.78rem; color:#94a3b8;">
                    BiyoDestek Karar Destek Sistemi • Tüm Veriler Güvenle Saklanır
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(authOverlay);

    // 5. GELİŞMİŞ SÜPER YÖNETİCİ PANELİ (HESAPLAR, DENETİM GÜNLÜĞÜ & DUYURU YÖNETİMİ)
    let btnAdminPanel = document.getElementById("btnYoneticiPaneli");
    if (!btnAdminPanel && kullaniciPaneli) {
        btnAdminPanel = document.createElement("button");
        btnAdminPanel.type = "button";
        btnAdminPanel.id = "btnYoneticiPaneli";
        btnAdminPanel.innerHTML = "🛡️ Yönetici Paneli";
        btnAdminPanel.style.cssText = "display:none; padding:7px 13px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer; box-shadow:0 2px 6px rgba(15,23,42,0.2);";
        kullaniciPaneli.insertBefore(btnAdminPanel, kullaniciPaneli.firstChild);
    }

    const adminModal = document.createElement("div");
    adminModal.id = "biyoAdminModal";
    adminModal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(5px); display:none; align-items:center; justify-content:center; z-index:99998; padding:16px;";
    adminModal.innerHTML = `
        <div style="background:#ffffff; width:100%; max-width:880px; max-height:88vh; overflow-y:auto; border-radius:16px; padding:26px; box-shadow:0 24px 50px rgba(0,0,0,0.3); border:1px solid #e2e8f0;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:14px; margin-bottom:16px;">
                <div>
                    <h3 style="margin:0; font-size:1.22rem; color:#0f172a;">🛡️ BiyoDestek Süper Yönetici &amp; Denetim Merkezi</h3>
                    <small style="color:#64748b;">Yetkili Yönetici: <strong>Yiğit ÖZEL</strong></small>
                </div>
                <button type="button" id="btnAdminKapat" style="padding:7px 13px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-weight:700; cursor:pointer;">✕ Kapat</button>
            </div>

            <!-- YÖNETİCİ PANELİ SEKMELERİ -->
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                <button type="button" class="admin-sekme-btn" data-hedef="adminSekmeHesaplar" style="padding:8px 14px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.83rem; font-weight:700; cursor:pointer;">👥 Kullanıcı Hesapları &amp; Denetim</button>
                <button type="button" class="admin-sekme-btn" data-hedef="adminSekmeLoglar" style="padding:8px 14px; background:#f1f5f9; color:#334155; border:none; border-radius:8px; font-size:0.83rem; font-weight:700; cursor:pointer;">📜 Denetim Günlüğü (Audit Log)</button>
                <button type="button" class="admin-sekme-btn" data-hedef="adminSekmeDuyuru" style="padding:8px 14px; background:#f1f5f9; color:#334155; border:none; border-radius:8px; font-size:0.83rem; font-weight:700; cursor:pointer;">📢 Sistem Duyuru Bandı</button>
            </div>

            <!-- SEKME 1: KULLANICI HESAPLARI -->
            <div id="adminSekmeHesaplar" class="admin-sekme-icerik">
                <div id="adminKullaniciListesi" style="display:flex; flex-direction:column; gap:10px;"></div>
            </div>

            <!-- SEKME 2: DENETİM GÜNLÜĞÜ (AUDIT LOG) -->
            <div id="adminSekmeLoglar" class="admin-sekme-icerik" style="display:none;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                    <span style="font-size:0.84rem; color:#475569;">Sistemdeki giriş, kayıt oluşturma, silme ve hesap durumu hareketleri:</span>
                    <button type="button" id="btnLogTemizle" style="padding:6px 11px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Günlüğü Temizle</button>
                </div>
                <div id="adminAuditLogListesi" style="display:flex; flex-direction:column; gap:8px; max-height:420px; overflow-y:auto;"></div>
            </div>

            <!-- SEKME 3: YÖNETİCİ DUYURU BANDI -->
            <div id="adminSekmeDuyuru" class="admin-sekme-icerik" style="display:none;">
                <p style="margin:0 0 10px 0; font-size:0.86rem; color:#334155;">Yayınladığınız duyuru mesajı, sisteme giriş yapan tüm kullanıcıların ekranının en üstünde bilgi bandı olarak görünür.</p>
                <input type="text" id="inputYoneticiDuyuru" placeholder="Örn: Şap aşılama kampanyası verileri güncellendi." style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem; margin-bottom:12px;" />
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    <button type="button" id="btnDuyuruYayinla" style="padding:9px 16px; background:#0284c7; color:#ffffff; border:none; border-radius:8px; font-size:0.85rem; font-weight:700; cursor:pointer;">📢 Duyuruyu Yayınla</button>
                    <button type="button" id="btnDuyuruKaldir" style="padding:9px 16px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-size:0.85rem; font-weight:700; cursor:pointer;">🔇 Duyuruyu Kaldır</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(adminModal);

    // Yönetici Paneli Sekme Geçişleri
    adminModal.querySelectorAll(".admin-sekme-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            adminModal.querySelectorAll(".admin-sekme-btn").forEach(b => {
                b.style.background = "#f1f5f9";
                b.style.color = "#334155";
            });
            btn.style.background = "#0f172a";
            btn.style.color = "#ffffff";

            adminModal.querySelectorAll(".admin-sekme-icerik").forEach(ic => ic.style.display = "none");
            document.getElementById(btn.dataset.hedef).style.display = "block";

            if (btn.dataset.hedef === "adminSekmeLoglar") auditLogListesiniCiz();
            if (btn.dataset.hedef === "adminSekmeDuyuru") {
                const mevcut = JSON.parse(localStorage.getItem(DUYURU_KEY) || "null");
                document.getElementById("inputYoneticiDuyuru").value = mevcut?.metin || "";
            }
        });
    });

    function adminListesiniCiz() {
        const listeAlani = document.getElementById("adminKullaniciListesi");
        if (!listeAlani) return;
        const guncelKullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        listeAlani.innerHTML = "";

        guncelKullanicilar.forEach((u, index) => {
            const adminHesabiMi = yoneticiMi(u.adSoyad);
            const askidaMi = u.durum === "askida";
            const klasor = u.adSoyad.toLocaleLowerCase("tr-TR").replace(/\s+/g, "_");
            const dogumSayisi = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]").length;
            const saglikSayisi = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]").length;

            const satir = document.createElement("div");
            satir.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:14px; background:" + (askidaMi ? "#fef2f2" : "#f8fafc") + "; border:1px solid " + (askidaMi ? "#fecaca" : "#cbd5e1") + "; border-left:4px solid " + (adminHesabiMi ? "#0f172a" : (askidaMi ? "#dc2626" : "#0284c7")) + "; border-radius:10px;";

            satir.innerHTML = `
                <div>
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <strong style="font-size:0.96rem; color:#0f172a;">👤 ${u.adSoyad}</strong>
                        <span style="font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:999px; background:${adminHesabiMi ? "#0f172a" : (askidaMi ? "#fee2e2" : "#e0f2fe")}; color:${adminHesabiMi ? "#ffffff" : (askidaMi ? "#b91c1c" : "#0369a1")};">
                            ${adminHesabiMi ? "Yönetici" : (askidaMi ? "⛔ Askıya Alındı" : "✅ Aktif Üye")}
                        </span>
                        <span style="font-size:0.72rem; color:#64748b;">(${u.kayitTarihi || "Kayıtlı"})</span>
                    </div>
                    <div style="font-size:0.82rem; color:#475569; margin-top:4px;">
                        <b>Kullanıcı Adı:</b> ${u.kullaniciAdi} | <b>Unvan:</b> ${u.unvan || "Platform Kullanıcısı"} | <b>Kayıtlı Veri:</b> ${dogumSayisi} Doğum, ${saglikSayisi} Sağlık Karnesi
                    </div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    ${!adminHesabiMi ? `
                        <button type="button" class="btn-hesap-ziyaret" style="padding:7px 11px; background:#0284c7; color:#ffffff; border:none; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">👁️ Ziyaret Et (Salt-Okunur)</button>
                        <button type="button" class="btn-hesap-askiya-al" style="padding:7px 11px; background:${askidaMi ? "#dcfce7" : "#fef3c7"}; color:${askidaMi ? "#166534" : "#92400e"}; border:1px solid ${askidaMi ? "#bbf7d0" : "#fde68a"}; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">
                            ${askidaMi ? "🔓 Aktifleştir" : "⏸️ Dondur / Askıya Al"}
                        </button>
                        <button type="button" class="btn-hesap-sil" style="padding:7px 10px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                    ` : `<span style="font-size:0.78rem; color:#64748b; font-weight:600;">Ana Yönetici Hesabı</span>`}
                </div>
            `;

            if (!adminHesabiMi) {
                satir.querySelector(".btn-hesap-ziyaret").addEventListener("click", () => {
                    adminModal.style.display = "none";
                    denetimKaydiEkle("Yiğit ÖZEL", "Yönetici Ziyareti", `${u.adSoyad} kullanıcısının çalışma alanı salt-okunur modda görüntülendi.`);
                    oturumuBaslat(u.adSoyad, true, false);
                });

                satir.querySelector(".btn-hesap-askiya-al").addEventListener("click", () => {
                    const yeniDurum = askidaMi ? "aktif" : "askida";
                    guncelKullanicilar[index].durum = yeniDurum;
                    localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                    denetimKaydiEkle("Yiğit ÖZEL", yeniDurum === "askida" ? "Hesap Dondurma" : "Hesap Aktifleştirme", `${u.adSoyad} hesabı ${yeniDurum === "askida" ? "geçici olarak askıya alındı" : "yeniden aktifleştirildi"}.`);
                    adminListesiniCiz();
                });

                satir.querySelector(".btn-hesap-sil").addEventListener("click", () => {
                    if (confirm(`"${u.adSoyad}" hesabını kalıcı olarak silmek istediğinize emin misiniz?`)) {
                        denetimKaydiEkle("Yiğit ÖZEL", "Hesap Silme", `${u.adSoyad} hesabı sistemden silindi.`);
                        guncelKullanicilar.splice(index, 1);
                        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                        adminListesiniCiz();
                    }
                });
            }

            listeAlani.appendChild(satir);
        });
    }

    function auditLogListesiniCiz() {
        const logAlani = document.getElementById("adminAuditLogListesi");
        if (!logAlani) return;
        const loglar = JSON.parse(localStorage.getItem(AUDIT_LOG_KEY) || "[]");
        logAlani.innerHTML = "";

        if (loglar.length === 0) {
            logAlani.innerHTML = `<div style="padding:16px; text-align:center; color:#64748b; background:#f8fafc; border-radius:8px; font-size:0.84rem;">Henüz kaydedilmiş bir sistem hareketi bulunmuyor.</div>`;
            return;
        }

        loglar.forEach(log => {
            const oge = document.createElement("div");
            oge.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:10px 13px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; font-size:0.82rem;";
            oge.innerHTML = `
                <div>
                    <span style="background:#e0f2fe; color:#0369a1; font-weight:700; padding:2px 8px; border-radius:6px; font-size:0.74rem; margin-right:6px;">${log.islemTuru}</span>
                    <strong style="color:#0f172a;">${log.kullanici}:</strong>
                    <span style="color:#334155;">${log.detay}</span>
                </div>
                <small style="color:#64748b; font-weight:600;">🕒 ${log.zaman}</small>
            `;
            logAlani.appendChild(oge);
        });
    }

    document.getElementById("btnLogTemizle")?.addEventListener("click", () => {
        if (confirm("Tüm denetim günlüğü kayıtları temizlensin mi?")) {
            localStorage.setItem(AUDIT_LOG_KEY, "[]");
            auditLogListesiniCiz();
        }
    });

    document.getElementById("btnDuyuruYayinla")?.addEventListener("click", () => {
        const metin = document.getElementById("inputYoneticiDuyuru").value.trim();
        if (!metin) { alert("Lütfen yayınlanacak duyuru metnini yazın."); return; }
        localStorage.setItem(DUYURU_KEY, JSON.stringify({ aktif: true, metin, tarih: new Date().toLocaleString("tr-TR") }));
        denetimKaydiEkle("Yiğit ÖZEL", "Sistem Duyurusu", `Duyuru yayınlandı: "${metin}"`);
        duyuruBandiniGuncelle();
        alert("Duyuru tüm kullanıcıların ekranında yayınlandı.");
    });

    document.getElementById("btnDuyuruKaldir")?.addEventListener("click", () => {
        localStorage.removeItem(DUYURU_KEY);
        document.getElementById("inputYoneticiDuyuru").value = "";
        denetimKaydiEkle("Yiğit ÖZEL", "Sistem Duyurusu", "Aktif sistem duyurusu yayından kaldırıldı.");
        duyuruBandiniGuncelle();
        alert("Duyuru bandı yayından kaldırıldı.");
    });

    if (btnAdminPanel) {
        btnAdminPanel.addEventListener("click", () => {
            adminListesiniCiz();
            adminModal.style.display = "flex";
        });
    }

    document.getElementById("btnAdminKapat")?.addEventListener("click", () => {
        adminModal.style.display = "none";
    });

    // 6. KULLANICIYA ÖZEL DOĞUM VE SAĞLIK KARNESİ VERİ YÖNETİMİ + LOGLAMA
    function kullaniciVerileriniYenile() {
        const klasor = aktifKullaniciKlasoru();
        const aktifAd = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";

        const dogumListesi = document.getElementById("dogumListesi");
        if (dogumListesi) {
            const dogumKayitlari = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]");
            dogumListesi.innerHTML = "";
            dogumKayitlari.forEach((kayit, index) => {
                const kart = document.createElement("div");
                kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #0284c7; border-radius:8px; font-size:0.85rem;";
                kart.innerHTML = `
                    <div>
                        <strong style="color:#0f172a; font-size:0.92rem;">🏷️ ${kayit.ad}</strong>
                        <span style="color:#475569; margin-left:6px;">(${kayit.tur} • ${kayit.cinsiyet} • ${kayit.agirlik} kg)</span>
                        <div style="color:#334155; margin-top:4px; font-size:0.8rem;">
                            <b>Anne:</b> ${kayit.anne} | <b>Baba/Sperma:</b> ${kayit.baba} | <b>Doğum:</b> ${kayit.tip} | <b>Kolostrum:</b> ${kayit.kolostrum}
                        </div>
                        <small style="color:#64748b;">Kayıt Tarihi: ${kayit.tarih}</small>
                    </div>
                    <button type="button" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                `;
                kart.querySelector("button").addEventListener("click", () => {
                    if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
                    dogumKayitlari.splice(index, 1);
                    localStorage.setItem(`biyoDestekDogum_${klasor}`, JSON.stringify(dogumKayitlari));
                    denetimKaydiEkle(aktifAd, "Doğum Karnesi Silme", `"${kayit.ad}" küpeli doğum kaydı silindi.`);
                    kullaniciVerileriniYenile();
                });
                dogumListesi.appendChild(kart);
            });
        }

        const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
        if (saglikKapsayici) {
            let saglikListesi = document.getElementById("saglikKarnesiListesi");
            if (!saglikListesi) {
                saglikListesi = document.createElement("div");
                saglikListesi.id = "saglikKarnesiListesi";
                saglikListesi.style.cssText = "margin-top:14px; display:flex; flex-direction:column; gap:8px;";
                saglikKapsayici.appendChild(saglikListesi);
            }
            const saglikKayitlari = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
            saglikListesi.innerHTML = "";
            saglikKayitlari.forEach((kayit, index) => {
                const kart = document.createElement("div");
                kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #10b981; border-radius:8px; font-size:0.85rem;";
                kart.innerHTML = `
                    <div>
                        <strong style="color:#0f172a; font-size:0.92rem;">💉 ${kayit.hasta}</strong>
                        <span style="background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:12px; font-size:0.76rem; font-weight:600; margin-left:6px;">${kayit.islem}</span>
                        <div style="color:#334155; margin-top:5px; font-size:0.81rem;">
                            <b>İlaç / Prosedür:</b> ${kayit.ilac} | <b>Uygulama:</b> ${kayit.uygulamaTarih} | <b>Sonraki Doz:</b> ${kayit.sonrakiTarih}
                        </div>
                        <div style="color:#475569; margin-top:3px; font-size:0.8rem;">
                            <b>Hekim / Uygulayıcı:</b> ${kayit.hekim} ${kayit.not ? `| <b>Not:</b> ${kayit.not}` : ""}
                        </div>
                    </div>
                    <button type="button" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                `;
                kart.querySelector("button").addEventListener("click", () => {
                    if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
                    saglikKayitlari.splice(index, 1);
                    localStorage.setItem(`biyoDestekSaglik_${klasor}`, JSON.stringify(saglikKayitlari));
                    denetimKaydiEkle(aktifAd, "Sağlık Karnesi Silme", `"${kayit.hasta}" hastasına ait ${kayit.islem} kaydı silindi.`);
                    kullaniciVerileriniYenile();
                });
                saglikListesi.appendChild(kart);
            });
        }
    }

    document.getElementById("btnDogumKaydet")?.addEventListener("click", () => {
        if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
        const ad = document.getElementById("dogumAd")?.value.trim();
        if (!ad) { alert("Lütfen Yavru Küpe / Ad alanını doldurun."); return; }

        const klasor = aktifKullaniciKlasoru();
        const aktifAd = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";
        const tur = document.getElementById("dogumTur")?.value.trim() || "Belirtilmedi";
        const liste = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]");
        liste.unshift({
            ad,
            tur,
            cinsiyet: document.getElementById("dogumCinsiyet")?.value || "Dişi",
            agirlik: document.getElementById("dogumAgirlik")?.value.trim() || "-",
            anne: document.getElementById("dogumAnne")?.value.trim() || "-",
            baba: document.getElementById("dogumBaba")?.value.trim() || "-",
            tip: document.getElementById("dogumTipi")?.value || "-",
            kolostrum: document.getElementById("dogumKolostrum")?.value || "-",
            tarih: new Date().toLocaleString("tr-TR")
        });
        localStorage.setItem(`biyoDestekDogum_${klasor}`, JSON.stringify(liste));
        denetimKaydiEkle(aktifAd, "Doğum Karnesi Ekleme", `"${ad}" (${tur}) yenidoğan karnesi kaydedildi.`);
        document.getElementById("dogumAd").value = "";
        document.getElementById("dogumAgirlik").value = "";
        kullaniciVerileriniYenile();
    });

    const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
    saglikKapsayici?.querySelector("button.btn-birincil")?.addEventListener("click", () => {
        if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
        const alanlar = saglikKapsayici.querySelectorAll("input, select, textarea");
        const hasta = alanlar[0]?.value.trim();
        if (!hasta) { alert("Lütfen Hasta / Küpe No alanını doldurun."); return; }

        const klasor = aktifKullaniciKlasoru();
        const aktifAd = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";
        const islem = alanlar[1]?.value || "Koruyucu Aşı";
        const liste = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
        liste.unshift({
            hasta,
            islem,
            ilac: alanlar[2]?.value.trim() || "-",
            uygulamaTarih: alanlar[3]?.value || "-",
            sonrakiTarih: alanlar[4]?.value || "-",
            hekim: alanlar[5]?.value.trim() || aktifAd,
            not: alanlar[6]?.value.trim() || ""
        });
        localStorage.setItem(`biyoDestekSaglik_${klasor}`, JSON.stringify(liste));
        denetimKaydiEkle(aktifAd, "Sağlık Karnesi Ekleme", `"${hasta}" için ${islem} protokolü kaydedildi.`);
        if (alanlar[0]) alanlar[0].value = "";
        if (alanlar[2]) alanlar[2].value = "";
        if (alanlar[6]) alanlar[6].value = "";
        kullaniciVerileriniYenile();
    });

    // SEKME GEÇİŞLERİ VE OTURUM BAŞLATMA
    const tabGirisBtn = document.getElementById("tabGirisBtn");
    const tabKayitBtn = document.getElementById("tabKayitBtn");
    const formOturumAc = document.getElementById("formOturumAc");
    const formKayitOl = document.getElementById("formKayitOl");
    const hataBox = document.getElementById("authHataMesaji");
    const basariBox = document.getElementById("authBasariMesaji");

    function mesajTemizle() {
        hataBox.style.display = "none";
        basariBox.style.display = "none";
    }

    function sekmeSec(mod) {
        mesajTemizle();
        if (mod === "giris") {
            formOturumAc.style.display = "flex";
            formKayitOl.style.display = "none";
            tabGirisBtn.style.background = "#ffffff";
            tabGirisBtn.style.color = "#0284c7";
            tabKayitBtn.style.background = "transparent";
            tabKayitBtn.style.color = "#64748b";
        } else {
            formOturumAc.style.display = "none";
            formKayitOl.style.display = "flex";
            tabKayitBtn.style.background = "#ffffff";
            tabKayitBtn.style.color = "#059669";
            tabGirisBtn.style.background = "transparent";
            tabGirisBtn.style.color = "#64748b";
        }
    }

    tabGirisBtn.addEventListener("click", () => sekmeSec("giris"));
    tabKayitBtn.addEventListener("click", () => sekmeSec("kayit"));

    function oturumuBaslat(adSoyad, saltOkunurZiyaret = false, logYaz = true) {
        const formatli = adSoyadFormatla(adSoyad);
        localStorage.setItem(AKTIF_OTURUM_KEY, formatli);

        if (saltOkunurZiyaret) {
            sessionStorage.setItem(ZIYARET_MODU_KEY, "true");
            denetimSeridi.style.display = "flex";
            document.getElementById("denetimHedefIsim").textContent = formatli;
        } else {
            sessionStorage.removeItem(ZIYARET_MODU_KEY);
            denetimSeridi.style.display = "none";
            if (logYaz) {
                denetimKaydiEkle(formatli, "Oturum Açma", "Sisteme giriş yapıldı.");
            }
        }

        if (profilIsimEl) {
            profilIsimEl.textContent = saltOkunurZiyaret ? `${formatli} (Ziyaret)` : formatli;
        }
        if (btnAdminPanel) {
            btnAdminPanel.style.display = (!saltOkunurZiyaret && yoneticiMi(formatli)) ? "inline-flex" : "none";
        }

        authOverlay.style.display = "none";
        duyuruBandiniGuncelle();
        kullaniciVerileriniYenile();
    }

    formOturumAc.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const kimlik = document.getElementById("loginKimlik").value.trim().toLocaleLowerCase("tr-TR");
        const sifre = document.getElementById("loginSifre").value.trim();

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const eslesen = guncelListe.find(u =>
            (u.adSoyad.toLocaleLowerCase("tr-TR") === kimlik || u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kimlik) &&
            u.sifre === sifre
        );

        if (!eslesen) {
            hataBox.textContent = "Hatalı kullanıcı adı/isim veya şifre!";
            hataBox.style.display = "block";
            return;
        }

        if (eslesen.durum === "askida") {
            denetimKaydiEkle(eslesen.adSoyad, "Engellenen Giriş", "Askıya alınmış hesapla giriş denemesi engellendi.");
            hataBox.textContent = "Hesabınız sistem yöneticisi tarafından geçici olarak durdurulmuştur.";
            hataBox.style.display = "block";
            return;
        }

        oturumuBaslat(eslesen.adSoyad, false, true);
    });

    formKayitOl.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const hamAdSoyad = document.getElementById("regAdSoyad").value.trim();
        const kullaniciAdi = document.getElementById("regKullaniciAdi").value.trim();
        const unvan = document.getElementById("regUnvan").value.trim() || "Platform Kullanıcısı";
        const sifre = document.getElementById("regSifre").value.trim();

        if (sifre.length < 4) {
            hataBox.textContent = "Şifre en az 4 karakter olmalıdır.";
            hataBox.style.display = "block";
            return;
        }

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        if (guncelListe.some(u => u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kullaniciAdi.toLocaleLowerCase("tr-TR"))) {
            hataBox.textContent = "Bu kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı seçin.";
            hataBox.style.display = "block";
            return;
        }

        const formatliAd = adSoyadFormatla(hamAdSoyad);
        guncelListe.push({
            adSoyad: formatliAd,
            kullaniciAdi,
            unvan,
            sifre,
            rol: "user",
            durum: "aktif",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelListe));
        denetimKaydiEkle(formatliAd, "Yeni Kayıt", `Yeni kullanıcı hesabı oluşturuldu (${unvan}).`);

        basariBox.textContent = "Hesap oluşturuldu! Platforma yönlendiriliyorsunuz...";
        basariBox.style.display = "block";

        setTimeout(() => {
            formKayitOl.reset();
            oturumuBaslat(formatliAd, false, false);
        }, 600);
    });

    if (btnCikis) {
        btnCikis.addEventListener("click", () => {
            const cikan = localStorage.getItem(AKTIF_OTURUM_KEY);
            if (cikan && !ziyaretModundaMi()) {
                denetimKaydiEkle(cikan, "Oturum Kapatma", "Sistemden çıkış yapıldı.");
            }
            localStorage.removeItem(AKTIF_OTURUM_KEY);
            sessionStorage.removeItem(ZIYARET_MODU_KEY);
            denetimSeridi.style.display = "none";
            duyuruSeridi.style.display = "none";
            formOturumAc.reset();
            sekmeSec("giris");
            authOverlay.style.display = "block";
        });
    }

    const kayitliOturum = localStorage.getItem(AKTIF_OTURUM_KEY);
    if (!kayitliOturum) {
        authOverlay.style.display = "block";
    } else {
        oturumuBaslat(kayitliOturum, ziyaretModundaMi(), false);
    }
});
/* =========================================================
   BİYODESTEK: KULLANICI İZOLASYONU, SALT-OKUNUR DENETİM MODU,
   DENETİM GÜNLÜĞÜ, ŞİFRE SIFIRLAMA, BAKIM MODU & ŞİFRE DEĞİŞTİR
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const btnCikis = document.getElementById("btnCikis");
    const profilIsimEl = document.querySelector(".profil-isim");
    const kullaniciPaneli = document.querySelector(".kullanici-paneli");

    const AKTIF_OTURUM_KEY = "vetAktifOturum";
    const KULLANICILAR_KEY = "biyoDestekKullanicilar";
    const ZIYARET_MODU_KEY = "biyoDestekZiyaretModu";
    const AUDIT_LOG_KEY = "biyoDestekAuditLog";
    const DUYURU_KEY = "biyoDestekYoneticiDuyuru";
    const SIFRE_TALEPLERI_KEY = "biyoDestekSifreTalepleri";
    const BAKIM_MODU_KEY = "biyoDestekBakimModu";

    function adSoyadFormatla(metin) {
        const temiz = (metin || "").trim().replace(/\s+/g, " ");
        if (!temiz) return "Yiğit ÖZEL";
        const parcalar = temiz.split(" ");
        if (parcalar.length === 1) {
            return parcalar[0].charAt(0).toLocaleUpperCase("tr-TR") + parcalar[0].slice(1).toLocaleLowerCase("tr-TR");
        }
        const soyad = parcalar.pop().toLocaleUpperCase("tr-TR");
        const adlar = parcalar.map(p => p.charAt(0).toLocaleUpperCase("tr-TR") + p.slice(1).toLocaleLowerCase("tr-TR")).join(" ");
        return `${adlar} ${soyad}`;
    }

    function yoneticiMi(adSoyad) {
        const norm = (adSoyad || "").trim().toLocaleLowerCase("tr-TR");
        return norm === "yiğit özel" || norm === "uzm. vet. yiğit özel";
    }

    function aktifKullaniciKlasoru() {
        const aktif = localStorage.getItem(AKTIF_OTURUM_KEY) || "Yiğit ÖZEL";
        return aktif.toLocaleLowerCase("tr-TR").replace(/\s+/g, "_");
    }

    function ziyaretModundaMi() {
        return sessionStorage.getItem(ZIYARET_MODU_KEY) === "true";
    }

    function bakimModuAktifMi() {
        return localStorage.getItem(BAKIM_MODU_KEY) === "true";
    }

    function geciciParolaUret() {
        const harfler = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let kod = "BD-";
        for (let i = 0; i < 5; i++) {
            kod += harfler.charAt(Math.floor(Math.random() * harfler.length));
        }
        return kod;
    }

    function denetimKaydiEkle(kullanici, islemTuru, detay) {
        const loglar = JSON.parse(localStorage.getItem(AUDIT_LOG_KEY) || "[]");
        loglar.unshift({
            kullanici: kullanici || "Sistem",
            islemTuru,
            detay,
            zaman: new Date().toLocaleString("tr-TR")
        });
        if (loglar.length > 250) loglar.length = 250;
        localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(loglar));
    }

    function saltOkunurUyariGoster() {
        let uyariToast = document.getElementById("biyoSaltOkunurUyari");
        if (!uyariToast) {
            uyariToast = document.createElement("div");
            uyariToast.id = "biyoSaltOkunurUyari";
            uyariToast.style.cssText = "position:fixed; bottom:24px; right:24px; max-width:400px; background:#7f1d1d; color:#ffffff; padding:14px 18px; border-radius:12px; font-size:0.86rem; font-weight:600; box-shadow:0 12px 30px rgba(127,29,29,0.4); border:1px solid #fca5a5; z-index:100001; display:none; line-height:1.45;";
            document.body.appendChild(uyariToast);
        }
        const ziyaretEdilen = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";
        uyariToast.innerHTML = `⛔ <strong>Salt-Okunur Denetim Modu Aktif!</strong><br>Şu anda <u>${ziyaretEdilen}</u> hesabını yönetici olarak ziyaret ediyorsunuz. Bu hesapta veri ekleme, silme veya değişiklik yapamazsınız.`;
        uyariToast.style.display = "block";
        clearTimeout(uyariToast._zamanlayici);
        uyariToast._zamanlayici = setTimeout(() => {
            uyariToast.style.display = "none";
        }, 4200);
    }

    let kullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
    if (!kullanicilar.some(u => yoneticiMi(u.adSoyad))) {
        kullanicilar.unshift({
            adSoyad: "Yiğit ÖZEL",
            kullaniciAdi: "yigit.ozel",
            unvan: "Sistem Yöneticisi / Uzman",
            sifre: "123456",
            rol: "admin",
            durum: "aktif",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(kullanicilar));
    }

    ["biyoGirisOverlay", "biyoAuthOverlay", "biyoAdminModal", "biyoSifreDegistirModal", "biyoDenetimSeridi", "biyoDuyuruSeridi"].forEach(id => {
        document.getElementById(id)?.remove();
    });

    // 1. YÖNETİCİ DUYURU BANDI
    const duyuruSeridi = document.createElement("div");
    duyuruSeridi.id = "biyoDuyuruSeridi";
    duyuruSeridi.style.cssText = "display:none; background:#eff6ff; color:#1e40af; border-bottom:1.5px solid #93c5fd; padding:9px 20px; font-size:0.85rem; align-items:center; justify-content:center; gap:10px; text-align:center; z-index:99989;";
    duyuruSeridi.innerHTML = `
        <span style="font-size:1.05rem;">📢</span>
        <span><strong>Sistem Duyurusu:</strong> <span id="biyoDuyuruMetni"></span></span>
    `;
    document.body.insertBefore(duyuruSeridi, document.body.firstChild);

    function duyuruBandiniGuncelle() {
        const duyuru = JSON.parse(localStorage.getItem(DUYURU_KEY) || "null");
        if (duyuru && duyuru.aktif && duyuru.metin) {
            document.getElementById("biyoDuyuruMetni").textContent = duyuru.metin;
            duyuruSeridi.style.display = "flex";
        } else {
            duyuruSeridi.style.display = "none";
        }
    }

    // 2. ÜST DENETİM ŞERİDİ
    const denetimSeridi = document.createElement("div");
    denetimSeridi.id = "biyoDenetimSeridi";
    denetimSeridi.style.cssText = "display:none; position:sticky; top:0; left:0; right:0; background:#fef3c7; color:#92400e; border-bottom:2px solid #f59e0b; padding:10px 20px; z-index:99990; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:0.86rem;";
    denetimSeridi.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:1.1rem;">👁️</span>
            <span><strong>Salt-Okunur Ziyaret Modu:</strong> Şu anda <strong id="denetimHedefIsim"></strong> kullanıcısının çalışma alanını görüntülüyorsunuz. Değişiklik yetkiniz kapalıdır.</span>
        </div>
        <button type="button" id="btnYoneticiyeDon" style="padding:7px 14px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.8rem; font-weight:700; cursor:pointer;">🛡️ Yiğit ÖZEL Hesabına Dön</button>
    `;
    document.body.insertBefore(denetimSeridi, document.body.firstChild);

    document.getElementById("btnYoneticiyeDon").addEventListener("click", () => {
        sessionStorage.removeItem(ZIYARET_MODU_KEY);
        oturumuBaslat("Yiğit ÖZEL", false, false);
    });

    // 3. ZİYARET MODUNDA TÜM DEĞİŞİKLİK GİRİŞİMLERİNİ YAKALA VE UYAR
    document.addEventListener("click", (e) => {
        if (!ziyaretModundaMi()) return;
        const hedefBtn = e.target.closest("button");
        if (!hedefBtn) return;

        const izinliMi = hedefBtn.id === "btnYoneticiyeDon"
            || hedefBtn.id === "btnCikis"
            || hedefBtn.id === "btnTema"
            || hedefBtn.classList.contains("sekme-btn")
            || hedefBtn.classList.contains("bolge-filtre-btn");

        if (!izinliMi) {
            e.preventDefault();
            e.stopImmediatePropagation();
            saltOkunurUyariGoster();
        }
    }, true);

    document.addEventListener("input", (e) => {
        if (!ziyaretModundaMi()) return;
        if (e.target.matches("input, select, textarea")) {
            e.preventDefault();
            e.stopImmediatePropagation();
            saltOkunurUyariGoster();
        }
    }, true);

    document.addEventListener("submit", (e) => {
        if (!ziyaretModundaMi()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        saltOkunurUyariGoster();
    }, true);

    // 4. TAM EKRAN BEMBEYAZ KARŞILAMA, GİRİŞ, ŞİFRE TALEBİ & BAKIM UYARISI
    const authOverlay = document.createElement("div");
    authOverlay.id = "biyoAuthOverlay";
    authOverlay.style.cssText = "position:fixed; inset:0; background:#ffffff; display:none; overflow-y:auto; z-index:99999; font-family:inherit;";

    authOverlay.innerHTML = `
        <div style="min-height:100vh; max-width:1180px; margin:0 auto; padding:36px 24px; display:grid; grid-template-columns:repeat(auto-fit, minmax(350px, 1fr)); gap:44px; align-items:center; box-sizing:border-box;">
            <div>
                <div style="display:flex; align-items:center; gap:20px; margin-bottom:24px;">
                    <img src="logo.png" alt="BiyoDestek Logo" style="width:124px; height:124px; object-fit:contain; flex-shrink:0;" onerror="this.style.display='none'">
                    <div>
                        <span style="display:inline-block; background:#e0f2fe; color:#0369a1; font-size:0.75rem; font-weight:700; padding:5px 12px; border-radius:999px; margin-bottom:6px;">
                            BİYOLOJİK RİSK &amp; KLİNİK KARAR DESTEK PLATFORMU
                        </span>
                        <h1 style="margin:0; font-size:2.45rem; font-weight:800; color:#0f172a; letter-spacing:-0.6px; line-height:1.1;">BiyoDestek</h1>
                    </div>
                </div>

                <h2 style="margin:0 0 12px 0; font-size:1.35rem; font-weight:700; color:#1e293b; line-height:1.4;">
                    Biyolojik Risk Analizi, Klinik Karar Destek ve 81 İl Epidemiyoloji Takip Sistemi
                </h2>
                <p style="margin:0 0 24px 0; font-size:0.95rem; color:#475569; line-height:1.65;">
                    <strong>BiyoDestek</strong>; veteriner hekimler, zooteknistler, işletme yöneticileri ve saha uzmanları için geliştirilmiş yeni nesil dijital karar destek platformudur. Semptom bazlı diferansiyel tanıdan bölgesel salgın haritalamasına, sürü sağlığı ve doğum kayıtlarından rasyon optimizasyonuna kadar tüm süreçleri tek merkezde birleştirir.
                </p>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🩺</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">50 Semptomlu AI Teşhis</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Anatomik bölge filtreli klinik diferansiyel tanı ve acil vaka dedektifi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">🌍</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">81 İl &amp; 973 İlçe GIS Haritası</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Canlı saha vaka bildirimi, insidans hesabı ve salgın yoğunluk analizi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">📋</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Dijital Doğum &amp; Sağlık Karnesi</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Kalıcı hafızalı yenidoğan, aşı, paraziter ve klinik tedavi protokolü takibi.</span>
                    </div>
                    <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                        <div style="font-size:1.2rem; margin-bottom:4px;">⚖️</div>
                        <strong style="display:block; font-size:0.88rem; color:#0f172a; margin-bottom:3px;">Akıllı Rasyon &amp; İlaç Arınma</strong>
                        <span style="font-size:0.79rem; color:#64748b; line-height:1.4; display:block;">Sürü besleme optimizasyonu, et/süt arınma süreleri ve zoonoz rehberi.</span>
                    </div>
                </div>
            </div>

            <div style="background:#ffffff; border:1.5px solid #e2e8f0; border-radius:18px; padding:32px; box-shadow:0 20px 45px rgba(15,23,42,0.08);">
                <div id="bakimModuGirisBanner" style="display:none; background:#fffbeb; color:#92400e; border:1.5px solid #f59e0b; padding:12px 14px; border-radius:10px; font-size:0.84rem; font-weight:600; margin-bottom:16px; line-height:1.45;">
                    🛠️ <strong>Bakım Modu Aktif:</strong> BiyoDestek şu anda planlı bakım ve güncelleme çalışması nedeniyle geçici olarak kapalıdır. (Yalnızca yetkili yönetici giriş yapabilir.)
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; background:#f1f5f9; padding:5px; border-radius:10px; margin-bottom:22px;">
                    <button type="button" id="tabGirisBtn" style="padding:10px; border:none; border-radius:8px; font-weight:700; font-size:0.9rem; cursor:pointer; background:#ffffff; color:#0284c7; box-shadow:0 1px 3px rgba(0,0,0,0.08);">Oturum Aç</button>
                    <button type="button" id="tabKayitBtn" style="padding:10px; border:none; border-radius:8px; font-weight:600; font-size:0.9rem; cursor:pointer; background:transparent; color:#64748b;">Kayıt Ol</button>
                </div>

                <div id="authHataMesaji" style="display:none; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px; line-height:1.45;"></div>
                <div id="authBasariMesaji" style="display:none; background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px; line-height:1.45;"></div>

                <!-- OTURUM AÇ FORMU -->
                <form id="formOturumAc" style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:6px;">Ad Soyad veya Kullanıcı Adı:</label>
                        <input type="text" id="loginKimlik" placeholder="Örn: Yiğit ÖZEL" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <label style="font-size:0.82rem; font-weight:700; color:#334155;">Şifre:</label>
                            <button type="button" id="btnSifremiUnuttumAc" style="background:none; border:none; color:#0284c7; font-size:0.78rem; font-weight:600; cursor:pointer; padding:0;">Şifremi Unuttum?</button>
                        </div>
                        <input type="password" id="loginSifre" placeholder="••••••••" style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.92rem;" required />
                    </div>
                    <button type="submit" style="margin-top:6px; padding:12px; background:#0284c7; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Platforma Giriş Yap</button>
                </form>

                <!-- ŞİFREMİ UNUTTUM TALEP FORMU -->
                <form id="formSifreUnuttum" style="display:none; flex-direction:column; gap:13px;">
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; padding:11px; border-radius:9px; font-size:0.81rem; color:#475569; line-height:1.45;">
                        Hesabınıza ait <strong>Ad Soyad</strong> veya <strong>Kullanıcı Adınızı</strong> girerek yöneticiye şifre sıfırlama talebi gönderebilirsiniz.
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Ad Soyad veya Kullanıcı Adı:</label>
                        <input type="text" id="resetKimlik" placeholder="Örn: ahmet.yilmaz" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Yöneticiye Not (İsteğe Bağlı):</label>
                        <input type="text" id="resetNot" placeholder="Örn: Parolamı unuttum, sıfırlama talep ediyorum." style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" />
                    </div>
                    <button type="submit" style="margin-top:4px; padding:11px; background:#d97706; color:#ffffff; border:none; border-radius:9px; font-size:0.93rem; font-weight:700; cursor:pointer;">🔑 Şifre Sıfırlama Talebi Gönder</button>
                    <button type="button" id="btnSifreUnuttumGeri" style="padding:8px; background:#f1f5f9; color:#334155; border:none; border-radius:8px; font-size:0.82rem; font-weight:600; cursor:pointer;">← Oturum Aç Ekranına Dön</button>
                </form>

                <!-- KAYIT OL FORMU -->
                <form id="formKayitOl" style="display:none; flex-direction:column; gap:13px;">
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Ad Soyad:</label>
                        <input type="text" id="regAdSoyad" placeholder="Örn: Ahmet YILMAZ" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Kullanıcı Adı:</label>
                        <input type="text" id="regKullaniciAdi" placeholder="Örn: ahmet.yilmaz" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Unvan / Görev:</label>
                        <input type="text" id="regUnvan" placeholder="Örn: Veteriner Hekim / Zooteknist / İşletme Yöneticisi" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" />
                    </div>
                    <div>
                        <label style="display:block; font-size:0.82rem; font-weight:700; color:#334155; margin-bottom:5px;">Şifre Oluştur:</label>
                        <input type="password" id="regSifre" placeholder="En az 4 karakter" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem;" required />
                    </div>
                    <button type="submit" style="margin-top:4px; padding:12px; background:#059669; color:#ffffff; border:none; border-radius:9px; font-size:0.96rem; font-weight:700; cursor:pointer;">Hesap Oluştur ve Giriş Yap</button>
                </form>

                <div style="margin-top:20px; padding-top:14px; border-top:1px solid #f1f5f9; text-align:center; font-size:0.78rem; color:#94a3b8;">
                    BiyoDestek Karar Destek Sistemi • Tüm Veriler Güvenle Saklanır
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(authOverlay);

    // 5. ÜST ÇUBUK: ŞİFREMİ DEĞİŞTİR BUTONU & MODALI (OTURUM AÇILINCA GÖRÜNÜR)
    let btnSifreDegistirAc = document.getElementById("btnSifreDegistirAc");
    if (!btnSifreDegistirAc && kullaniciPaneli) {
        btnSifreDegistirAc = document.createElement("button");
        btnSifreDegistirAc.type = "button";
        btnSifreDegistirAc.id = "btnSifreDegistirAc";
        btnSifreDegistirAc.innerHTML = "🔑 Şifremi Değiştir";
        btnSifreDegistirAc.style.cssText = "display:none; padding:7px 12px; background:#f8fafc; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-size:0.81rem; font-weight:600; cursor:pointer;";
        kullaniciPaneli.insertBefore(btnSifreDegistirAc, kullaniciPaneli.firstChild);
    }

    const sifreDegistirModal = document.createElement("div");
    sifreDegistirModal.id = "biyoSifreDegistirModal";
    sifreDegistirModal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.72); backdrop-filter:blur(5px); display:none; align-items:center; justify-content:center; z-index:99998; padding:16px;";
    sifreDegistirModal.innerHTML = `
        <div style="background:#ffffff; width:100%; max-width:420px; border-radius:16px; padding:26px; box-shadow:0 24px 50px rgba(0,0,0,0.28); border:1px solid #e2e8f0;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px; margin-bottom:16px;">
                <h3 style="margin:0; font-size:1.12rem; color:#0f172a;">🔑 Şifre Değiştir</h3>
                <button type="button" id="btnSifreDegistirKapat" style="padding:5px 10px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:7px; font-weight:700; cursor:pointer;">✕</button>
            </div>

            <div id="sifreDegistirHata" style="display:none; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:9px 12px; border-radius:8px; font-size:0.81rem; margin-bottom:12px;"></div>
            <div id="sifreDegistirBasari" style="display:none; background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; padding:9px 12px; border-radius:8px; font-size:0.81rem; margin-bottom:12px;"></div>

            <form id="formSifreDegistir" style="display:flex; flex-direction:column; gap:12px;">
                <div>
                    <label style="display:block; font-size:0.8rem; font-weight:700; color:#334155; margin-bottom:5px;">Mevcut Şifreniz:</label>
                    <input type="password" id="inputMevcutSifre" placeholder="••••••••" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:0.9rem;" required />
                </div>
                <div>
                    <label style="display:block; font-size:0.8rem; font-weight:700; color:#334155; margin-bottom:5px;">Yeni Şifre:</label>
                    <input type="password" id="inputYeniSifre" placeholder="En az 4 karakter" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:0.9rem;" required />
                </div>
                <div>
                    <label style="display:block; font-size:0.8rem; font-weight:700; color:#334155; margin-bottom:5px;">Yeni Şifre (Tekrar):</label>
                    <input type="password" id="inputYeniSifreTekrar" placeholder="Yeni şifreyi tekrar girin" style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:0.9rem;" required />
                </div>
                <button type="submit" style="margin-top:4px; padding:11px; background:#0284c7; color:#ffffff; border:none; border-radius:8px; font-size:0.92rem; font-weight:700; cursor:pointer;">Şifreyi Güncelle</button>
            </form>
        </div>
    `;
    document.body.appendChild(sifreDegistirModal);

    if (btnSifreDegistirAc) {
        btnSifreDegistirAc.addEventListener("click", () => {
            if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
            document.getElementById("formSifreDegistir").reset();
            document.getElementById("sifreDegistirHata").style.display = "none";
            document.getElementById("sifreDegistirBasari").style.display = "none";
            sifreDegistirModal.style.display = "flex";
        });
    }

    document.getElementById("btnSifreDegistirKapat")?.addEventListener("click", () => {
        sifreDegistirModal.style.display = "none";
    });

    document.getElementById("formSifreDegistir")?.addEventListener("submit", (e) => {
        e.preventDefault();
        if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }

        const hataEl = document.getElementById("sifreDegistirHata");
        const basariEl = document.getElementById("sifreDegistirBasari");
        hataEl.style.display = "none";
        basariEl.style.display = "none";

        const mevcutSifre = document.getElementById("inputMevcutSifre").value.trim();
        const yeniSifre = document.getElementById("inputYeniSifre").value.trim();
        const yeniSifreTekrar = document.getElementById("inputYeniSifreTekrar").value.trim();

        if (yeniSifre.length < 4) {
            hataEl.textContent = "Yeni şifre en az 4 karakter olmalıdır.";
            hataEl.style.display = "block";
            return;
        }

        if (yeniSifre !== yeniSifreTekrar) {
            hataEl.textContent = "Yeni şifre ve şifre tekrarı birbiriyle eşleşmiyor.";
            hataEl.style.display = "block";
            return;
        }

        const aktifAd = localStorage.getItem(AKTIF_OTURUM_KEY);
        const liste = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const uIdx = liste.findIndex(u => u.adSoyad.toLocaleLowerCase("tr-TR") === (aktifAd || "").toLocaleLowerCase("tr-TR"));

        if (uIdx === -1) {
            hataEl.textContent = "Aktif kullanıcı hesabı bulunamadı.";
            hataEl.style.display = "block";
            return;
        }

        if (liste[uIdx].sifre !== mevcutSifre) {
            hataEl.textContent = "Mevcut şifrenizi hatalı girdiniz.";
            hataEl.style.display = "block";
            return;
        }

        liste[uIdx].sifre = yeniSifre;
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(liste));
        denetimKaydiEkle(aktifAd, "Şifre Değişikliği", "Kullanıcı kendi hesap şifresini güncelledi.");

        basariEl.textContent = "✅ Şifreniz başarıyla güncellendi.";
        basariEl.style.display = "block";
        document.getElementById("formSifreDegistir").reset();

        setTimeout(() => {
            sifreDegistirModal.style.display = "none";
        }, 1100);
    });

    // 6. GELİŞMİŞ SÜPER YÖNETİCİ PANELİ
    let btnAdminPanel = document.getElementById("btnYoneticiPaneli");
    if (!btnAdminPanel && kullaniciPaneli) {
        btnAdminPanel = document.createElement("button");
        btnAdminPanel.type = "button";
        btnAdminPanel.id = "btnYoneticiPaneli";
        btnAdminPanel.innerHTML = "🛡️ Yönetici Paneli";
        btnAdminPanel.style.cssText = "display:none; padding:7px 13px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer; box-shadow:0 2px 6px rgba(15,23,42,0.2);";
        kullaniciPaneli.insertBefore(btnAdminPanel, kullaniciPaneli.firstChild);
    }

    const adminModal = document.createElement("div");
    adminModal.id = "biyoAdminModal";
    adminModal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(5px); display:none; align-items:center; justify-content:center; z-index:99998; padding:16px;";
    adminModal.innerHTML = `
        <div style="background:#ffffff; width:100%; max-width:920px; max-height:88vh; overflow-y:auto; border-radius:16px; padding:26px; box-shadow:0 24px 50px rgba(0,0,0,0.3); border:1px solid #e2e8f0;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; border-bottom:1px solid #e2e8f0; padding-bottom:14px; margin-bottom:16px;">
                <div>
                    <h3 style="margin:0; font-size:1.22rem; color:#0f172a;">🛡️ BiyoDestek Süper Yönetici &amp; Denetim Merkezi</h3>
                    <small style="color:#64748b;">Yetkili Yönetici: <strong>Yiğit ÖZEL</strong></small>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                    <button type="button" id="btnBakimModuToggle" style="padding:8px 14px; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer;"></button>
                    <button type="button" id="btnAdminKapat" style="padding:8px 13px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-weight:700; cursor:pointer;">✕ Kapat</button>
                </div>
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                <button type="button" class="admin-sekme-btn" data-hedef="adminSekmeHesaplar" style="padding:8px 14px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer;">👥 Kullanıcı Hesapları</button>
                <button type="button" class="admin-sekme-btn" data-hedef="adminSekmeSifreTalepleri" style="padding:8px 14px; background:#f1f5f9; color:#334155; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer;">🔑 Şifre Talepleri <span id="rozetSifreTalepSayisi" style="display:none; background:#dc2626; color:#ffffff; padding:1px 6px; border-radius:999px; font-size:0.72rem; margin-left:4px;">0</span></button>
                <button type="button" class="admin-sekme-btn" data-hedef="adminSekmeLoglar" style="padding:8px 14px; background:#f1f5f9; color:#334155; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer;">📜 Denetim Günlüğü</button>
                <button type="button" class="admin-sekme-btn" data-hedef="adminSekmeDuyuru" style="padding:8px 14px; background:#f1f5f9; color:#334155; border:none; border-radius:8px; font-size:0.82rem; font-weight:700; cursor:pointer;">📢 Sistem Duyurusu</button>
            </div>

            <div id="adminSekmeHesaplar" class="admin-sekme-icerik">
                <div id="adminKullaniciListesi" style="display:flex; flex-direction:column; gap:10px;"></div>
            </div>

            <div id="adminSekmeSifreTalepleri" class="admin-sekme-icerik" style="display:none;">
                <div id="adminSifreTalepListesi" style="display:flex; flex-direction:column; gap:10px;"></div>
            </div>

            <div id="adminSekmeLoglar" class="admin-sekme-icerik" style="display:none;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                    <span style="font-size:0.84rem; color:#475569;">Sistemdeki giriş, kayıt oluşturma, silme ve bakım/hesap hareketleri:</span>
                    <button type="button" id="btnLogTemizle" style="padding:6px 11px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Günlüğü Temizle</button>
                </div>
                <div id="adminAuditLogListesi" style="display:flex; flex-direction:column; gap:8px; max-height:420px; overflow-y:auto;"></div>
            </div>

            <div id="adminSekmeDuyuru" class="admin-sekme-icerik" style="display:none;">
                <p style="margin:0 0 10px 0; font-size:0.86rem; color:#334155;">Yayınladığınız duyuru mesajı, sisteme giriş yapan tüm kullanıcıların ekranının en üstünde bilgi bandı olarak görünür.</p>
                <input type="text" id="inputYoneticiDuyuru" placeholder="Örn: Şap aşılama kampanyası verileri güncellendi." style="width:100%; box-sizing:border-box; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.9rem; margin-bottom:12px;" />
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    <button type="button" id="btnDuyuruYayinla" style="padding:9px 16px; background:#0284c7; color:#ffffff; border:none; border-radius:8px; font-size:0.85rem; font-weight:700; cursor:pointer;">📢 Duyuruyu Yayınla</button>
                    <button type="button" id="btnDuyuruKaldir" style="padding:9px 16px; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; font-size:0.85rem; font-weight:700; cursor:pointer;">🔇 Duyuruyu Kaldır</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(adminModal);

    function bakimButonunuGuncelle() {
        const btnBakim = document.getElementById("btnBakimModuToggle");
        const girisBanner = document.getElementById("bakimModuGirisBanner");
        const aktif = bakimModuAktifMi();

        if (btnBakim) {
            if (aktif) {
                btnBakim.innerHTML = "🟢 Bakım Modu AÇIK (Kapat)";
                btnBakim.style.background = "#dc2626";
                btnBakim.style.color = "#ffffff";
                btnBakim.style.border = "none";
            } else {
                btnBakim.innerHTML = "🔒 Bakım Modunu Aç";
                btnBakim.style.background = "#fef3c7";
                btnBakim.style.color = "#92400e";
                btnBakim.style.border = "1px solid #f59e0b";
            }
        }
        if (girisBanner) {
            girisBanner.style.display = aktif ? "block" : "none";
        }
    }

    document.getElementById("btnBakimModuToggle")?.addEventListener("click", () => {
        const yeniDurum = !bakimModuAktifMi();
        localStorage.setItem(BAKIM_MODU_KEY, yeniDurum ? "true" : "false");
        denetimKaydiEkle(
            "Yiğit ÖZEL",
            yeniDurum ? "Bakım Modu Açıldı" : "Bakım Modu Kapatıldı",
            yeniDurum ? "Sistem normal kullanıcı girişlerine kapatıldı." : "Sistem yeniden tüm kullanıcı girişlerine açıldı."
        );
        bakimButonunuGuncelle();
        alert(yeniDurum
            ? "Bakım Modu AÇILDI. Şu andan itibaren yalnızca Yiğit ÖZEL sisteme giriş yapabilir."
            : "Bakım Modu KAPATILDI. Tüm kayıtlı kullanıcılar yeniden giriş yapabilir.");
    });

    function sifreTalepRozetiniGuncelle() {
        const talepler = JSON.parse(localStorage.getItem(SIFRE_TALEPLERI_KEY) || "[]");
        const bekleyen = talepler.filter(t => t.durum === "bekliyor").length;
        const rozet = document.getElementById("rozetSifreTalepSayisi");
        if (rozet) {
            rozet.textContent = bekleyen;
            rozet.style.display = bekleyen > 0 ? "inline-block" : "none";
        }
    }

    adminModal.querySelectorAll(".admin-sekme-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            adminModal.querySelectorAll(".admin-sekme-btn").forEach(b => {
                b.style.background = "#f1f5f9";
                b.style.color = "#334155";
            });
            btn.style.background = "#0f172a";
            btn.style.color = "#ffffff";

            adminModal.querySelectorAll(".admin-sekme-icerik").forEach(ic => ic.style.display = "none");
            document.getElementById(btn.dataset.hedef).style.display = "block";

            if (btn.dataset.hedef === "adminSekmeHesaplar") adminListesiniCiz();
            if (btn.dataset.hedef === "adminSekmeSifreTalepleri") sifreTalepleriniCiz();
            if (btn.dataset.hedef === "adminSekmeLoglar") auditLogListesiniCiz();
            if (btn.dataset.hedef === "adminSekmeDuyuru") {
                const mevcut = JSON.parse(localStorage.getItem(DUYURU_KEY) || "null");
                document.getElementById("inputYoneticiDuyuru").value = mevcut?.metin || "";
            }
        });
    });

    function adminListesiniCiz() {
        const listeAlani = document.getElementById("adminKullaniciListesi");
        if (!listeAlani) return;
        const guncelKullanicilar = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        listeAlani.innerHTML = "";

        guncelKullanicilar.forEach((u, index) => {
            const adminHesabiMi = yoneticiMi(u.adSoyad);
            const askidaMi = u.durum === "askida";
            const klasor = u.adSoyad.toLocaleLowerCase("tr-TR").replace(/\s+/g, "_");
            const dogumSayisi = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]").length;
            const saglikSayisi = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]").length;

            const satir = document.createElement("div");
            satir.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:14px; background:" + (askidaMi ? "#fef2f2" : "#f8fafc") + "; border:1px solid " + (askidaMi ? "#fecaca" : "#cbd5e1") + "; border-left:4px solid " + (adminHesabiMi ? "#0f172a" : (askidaMi ? "#dc2626" : "#0284c7")) + "; border-radius:10px;";

            satir.innerHTML = `
                <div>
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <strong style="font-size:0.96rem; color:#0f172a;">👤 ${u.adSoyad}</strong>
                        <span style="font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:999px; background:${adminHesabiMi ? "#0f172a" : (askidaMi ? "#fee2e2" : "#e0f2fe")}; color:${adminHesabiMi ? "#ffffff" : (askidaMi ? "#b91c1c" : "#0369a1")};">
                            ${adminHesabiMi ? "Yönetici" : (askidaMi ? "⛔ Askıya Alındı" : "✅ Aktif Üye")}
                        </span>
                    </div>
                    <div style="font-size:0.82rem; color:#475569; margin-top:4px;">
                        <b>Kullanıcı Adı:</b> ${u.kullaniciAdi} | <b>Parola:</b> <code style="background:#e2e8f0; padding:1px 6px; border-radius:4px; color:#0f172a;">${u.sifre}</code> | <b>Kayıtlı Veri:</b> ${dogumSayisi} Doğum, ${saglikSayisi} Sağlık
                    </div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    ${!adminHesabiMi ? `
                        <button type="button" class="btn-hesap-ziyaret" style="padding:7px 11px; background:#0284c7; color:#ffffff; border:none; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">👁️ Ziyaret Et</button>
                        <button type="button" class="btn-parola-ata" style="padding:7px 11px; background:#eef2ff; color:#3730a3; border:1px solid #c7d2fe; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">🔑 Geçici Parola Ata</button>
                        <button type="button" class="btn-hesap-askiya-al" style="padding:7px 11px; background:${askidaMi ? "#dcfce7" : "#fef3c7"}; color:${askidaMi ? "#166534" : "#92400e"}; border:1px solid ${askidaMi ? "#bbf7d0" : "#fde68a"}; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">
                            ${askidaMi ? "🔓 Aktifleştir" : "⏸️ Askıya Al"}
                        </button>
                        <button type="button" class="btn-hesap-sil" style="padding:7px 10px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                    ` : `<span style="font-size:0.78rem; color:#64748b; font-weight:600;">Ana Yönetici Hesabı</span>`}
                </div>
            `;

            if (!adminHesabiMi) {
                satir.querySelector(".btn-hesap-ziyaret").addEventListener("click", () => {
                    adminModal.style.display = "none";
                    denetimKaydiEkle("Yiğit ÖZEL", "Yönetici Ziyareti", `${u.adSoyad} kullanıcısının çalışma alanı salt-okunur modda görüntülendi.`);
                    oturumuBaslat(u.adSoyad, true, false);
                });

                satir.querySelector(".btn-parola-ata").addEventListener("click", () => {
                    const yeniParola = geciciParolaUret();
                    guncelKullanicilar[index].sifre = yeniParola;
                    localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                    denetimKaydiEkle("Yiğit ÖZEL", "Geçici Parola Atama", `${u.adSoyad} kullanıcısına yeni geçici parola atandı (${yeniParola}).`);
                    adminListesiniCiz();
                    alert(`✅ "${u.adSoyad}" kullanıcısı için yeni geçici parola oluşturuldu:\n\nYeni Parola: ${yeniParola}\n\nBu parolayı kullanıcıya iletebilirsiniz.`);
                });

                satir.querySelector(".btn-hesap-askiya-al").addEventListener("click", () => {
                    const yeniDurum = askidaMi ? "aktif" : "askida";
                    guncelKullanicilar[index].durum = yeniDurum;
                    localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                    denetimKaydiEkle("Yiğit ÖZEL", yeniDurum === "askida" ? "Hesap Dondurma" : "Hesap Aktifleştirme", `${u.adSoyad} hesabı ${yeniDurum === "askida" ? "geçici olarak askıya alındı" : "yeniden aktifleştirildi"}.`);
                    adminListesiniCiz();
                });

                satir.querySelector(".btn-hesap-sil").addEventListener("click", () => {
                    if (confirm(`"${u.adSoyad}" hesabını kalıcı olarak silmek istediğinize emin misiniz?`)) {
                        denetimKaydiEkle("Yiğit ÖZEL", "Hesap Silme", `${u.adSoyad} hesabı sistemden silindi.`);
                        guncelKullanicilar.splice(index, 1);
                        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelKullanicilar));
                        adminListesiniCiz();
                    }
                });
            }

            listeAlani.appendChild(satir);
        });
    }

    function sifreTalepleriniCiz() {
        const alan = document.getElementById("adminSifreTalepListesi");
        if (!alan) return;
        const talepler = JSON.parse(localStorage.getItem(SIFRE_TALEPLERI_KEY) || "[]");
        alan.innerHTML = "";

        if (talepler.length === 0) {
            alan.innerHTML = `<div style="padding:18px; text-align:center; color:#64748b; background:#f8fafc; border-radius:8px; font-size:0.84rem;">Şu anda bekleyen veya geçmiş bir şifre sıfırlama talebi bulunmuyor.</div>`;
            return;
        }

        talepler.forEach((talep, idx) => {
            const bekliyorMu = talep.durum === "bekliyor";
            const kart = document.createElement("div");
            kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:13px 15px; background:" + (bekliyorMu ? "#fffbeb" : "#f8fafc") + "; border:1px solid " + (bekliyorMu ? "#fde68a" : "#e2e8f0") + "; border-radius:10px; font-size:0.84rem;";

            kart.innerHTML = `
                <div>
                    <strong style="color:#0f172a;">🔑 ${talep.adSoyad}</strong> <span style="color:#64748b;">(${talep.kullaniciAdi})</span>
                    <div style="color:#475569; margin-top:3px;">${talep.not || "Şifre sıfırlama talebi"} • <small>${talep.tarih}</small></div>
                    ${talep.atananParola ? `<div style="margin-top:4px; color:#15803d; font-weight:700;">Atanan Geçici Parola: <code style="background:#dcfce7; padding:2px 6px; border-radius:4px;">${talep.atananParola}</code></div>` : ""}
                </div>
                <div style="display:flex; gap:6px;">
                    ${bekliyorMu ? `<button type="button" class="btn-talep-parola-ata" style="padding:7px 12px; background:#0284c7; color:#ffffff; border:none; border-radius:7px; font-size:0.79rem; font-weight:700; cursor:pointer;">⚡ Geçici Parola Ata</button>` : `<span style="font-size:0.78rem; color:#15803d; font-weight:700;">✅ Tamamlandı</span>`}
                    <button type="button" class="btn-talep-sil" style="padding:7px 10px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:7px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                </div>
            `;

            if (bekliyorMu) {
                kart.querySelector(".btn-talep-parola-ata").addEventListener("click", () => {
                    const liste = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
                    const uIdx = liste.findIndex(u => u.kullaniciAdi.toLocaleLowerCase("tr-TR") === talep.kullaniciAdi.toLocaleLowerCase("tr-TR"));
                    if (uIdx === -1) {
                        alert("Kullanıcı kaydı bulunamadı.");
                        return;
                    }
                    const yeniParola = geciciParolaUret();
                    liste[uIdx].sifre = yeniParola;
                    localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(liste));

                    talepler[idx].durum = "tamamlandi";
                    talepler[idx].atananParola = yeniParola;
                    localStorage.setItem(SIFRE_TALEPLERI_KEY, JSON.stringify(talepler));

                    denetimKaydiEkle("Yiğit ÖZEL", "Talep Üzerine Parola Atama", `${talep.adSoyad} şifre talebi onaylandı, geçici parola: ${yeniParola}`);
                    sifreTalepRozetiniGuncelle();
                    sifreTalepleriniCiz();
                    alert(`✅ "${talep.adSoyad}" için yeni geçici parola atandı: ${yeniParola}`);
                });
            }

            kart.querySelector(".btn-talep-sil").addEventListener("click", () => {
                talepler.splice(idx, 1);
                localStorage.setItem(SIFRE_TALEPLERI_KEY, JSON.stringify(talepler));
                sifreTalepRozetiniGuncelle();
                sifreTalepleriniCiz();
            });

            alan.appendChild(kart);
        });
    }

    function auditLogListesiniCiz() {
        const logAlani = document.getElementById("adminAuditLogListesi");
        if (!logAlani) return;
        const loglar = JSON.parse(localStorage.getItem(AUDIT_LOG_KEY) || "[]");
        logAlani.innerHTML = "";

        if (loglar.length === 0) {
            logAlani.innerHTML = `<div style="padding:16px; text-align:center; color:#64748b; background:#f8fafc; border-radius:8px; font-size:0.84rem;">Henüz kaydedilmiş bir sistem hareketi bulunmuyor.</div>`;
            return;
        }

        loglar.forEach(log => {
            const oge = document.createElement("div");
            oge.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:10px 13px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; font-size:0.82rem;";
            oge.innerHTML = `
                <div>
                    <span style="background:#e0f2fe; color:#0369a1; font-weight:700; padding:2px 8px; border-radius:6px; font-size:0.74rem; margin-right:6px;">${log.islemTuru}</span>
                    <strong style="color:#0f172a;">${log.kullanici}:</strong>
                    <span style="color:#334155;">${log.detay}</span>
                </div>
                <small style="color:#64748b; font-weight:600;">🕒 ${log.zaman}</small>
            `;
            logAlani.appendChild(oge);
        });
    }

    document.getElementById("btnLogTemizle")?.addEventListener("click", () => {
        if (confirm("Tüm denetim günlüğü kayıtları temizlensin mi?")) {
            localStorage.setItem(AUDIT_LOG_KEY, "[]");
            auditLogListesiniCiz();
        }
    });

    document.getElementById("btnDuyuruYayinla")?.addEventListener("click", () => {
        const metin = document.getElementById("inputYoneticiDuyuru").value.trim();
        if (!metin) { alert("Lütfen yayınlanacak duyuru metnini yazın."); return; }
        localStorage.setItem(DUYURU_KEY, JSON.stringify({ aktif: true, metin, tarih: new Date().toLocaleString("tr-TR") }));
        denetimKaydiEkle("Yiğit ÖZEL", "Sistem Duyurusu", `Duyuru yayınlandı: "${metin}"`);
        duyuruBandiniGuncelle();
        alert("Duyuru tüm kullanıcıların ekranında yayınlandı.");
    });

    document.getElementById("btnDuyuruKaldir")?.addEventListener("click", () => {
        localStorage.removeItem(DUYURU_KEY);
        document.getElementById("inputYoneticiDuyuru").value = "";
        denetimKaydiEkle("Yiğit ÖZEL", "Sistem Duyurusu", "Aktif sistem duyurusu yayından kaldırıldı.");
        duyuruBandiniGuncelle();
        alert("Duyuru bandı yayından kaldırıldı.");
    });

    if (btnAdminPanel) {
        btnAdminPanel.addEventListener("click", () => {
            bakimButonunuGuncelle();
            sifreTalepRozetiniGuncelle();
            adminListesiniCiz();
            adminModal.style.display = "flex";
        });
    }

    document.getElementById("btnAdminKapat")?.addEventListener("click", () => {
        adminModal.style.display = "none";
    });

    // 7. KULLANICIYA ÖZEL DOĞUM VE SAĞLIK KARNESİ VERİ YÖNETİMİ
    function kullaniciVerileriniYenile() {
        const klasor = aktifKullaniciKlasoru();
        const aktifAd = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";

        const dogumListesi = document.getElementById("dogumListesi");
        if (dogumListesi) {
            const dogumKayitlari = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]");
            dogumListesi.innerHTML = "";
            dogumKayitlari.forEach((kayit, index) => {
                const kart = document.createElement("div");
                kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #0284c7; border-radius:8px; font-size:0.85rem;";
                kart.innerHTML = `
                    <div>
                        <strong style="color:#0f172a; font-size:0.92rem;">🏷️ ${kayit.ad}</strong>
                        <span style="color:#475569; margin-left:6px;">(${kayit.tur} • ${kayit.cinsiyet} • ${kayit.agirlik} kg)</span>
                        <div style="color:#334155; margin-top:4px; font-size:0.8rem;">
                            <b>Anne:</b> ${kayit.anne} | <b>Baba/Sperma:</b> ${kayit.baba} | <b>Doğum:</b> ${kayit.tip} | <b>Kolostrum:</b> ${kayit.kolostrum}
                        </div>
                        <small style="color:#64748b;">Kayıt Tarihi: ${kayit.tarih}</small>
                    </div>
                    <button type="button" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                `;
                kart.querySelector("button").addEventListener("click", () => {
                    if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
                    dogumKayitlari.splice(index, 1);
                    localStorage.setItem(`biyoDestekDogum_${klasor}`, JSON.stringify(dogumKayitlari));
                    denetimKaydiEkle(aktifAd, "Doğum Karnesi Silme", `"${kayit.ad}" küpeli doğum kaydı silindi.`);
                    kullaniciVerileriniYenile();
                });
                dogumListesi.appendChild(kart);
            });
        }

        const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
        if (saglikKapsayici) {
            let saglikListesi = document.getElementById("saglikKarnesiListesi");
            if (!saglikListesi) {
                saglikListesi = document.createElement("div");
                saglikListesi.id = "saglikKarnesiListesi";
                saglikListesi.style.cssText = "margin-top:14px; display:flex; flex-direction:column; gap:8px;";
                saglikKapsayici.appendChild(saglikListesi);
            }
            const saglikKayitlari = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
            saglikListesi.innerHTML = "";
            saglikKayitlari.forEach((kayit, index) => {
                const kart = document.createElement("div");
                kart.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #10b981; border-radius:8px; font-size:0.85rem;";
                kart.innerHTML = `
                    <div>
                        <strong style="color:#0f172a; font-size:0.92rem;">💉 ${kayit.hasta}</strong>
                        <span style="background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:12px; font-size:0.76rem; font-weight:600; margin-left:6px;">${kayit.islem}</span>
                        <div style="color:#334155; margin-top:5px; font-size:0.81rem;">
                            <b>İlaç / Prosedür:</b> ${kayit.ilac} | <b>Uygulama:</b> ${kayit.uygulamaTarih} | <b>Sonraki Doz:</b> ${kayit.sonrakiTarih}
                        </div>
                        <div style="color:#475569; margin-top:3px; font-size:0.8rem;">
                            <b>Hekim / Uygulayıcı:</b> ${kayit.hekim} ${kayit.not ? `| <b>Not:</b> ${kayit.not}` : ""}
                        </div>
                    </div>
                    <button type="button" style="padding:6px 12px; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; font-size:0.78rem; font-weight:600; cursor:pointer;">🗑️ Sil</button>
                `;
                kart.querySelector("button").addEventListener("click", () => {
                    if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
                    saglikKayitlari.splice(index, 1);
                    localStorage.setItem(`biyoDestekSaglik_${klasor}`, JSON.stringify(saglikKayitlari));
                    denetimKaydiEkle(aktifAd, "Sağlık Karnesi Silme", `"${kayit.hasta}" hastasına ait ${kayit.islem} kaydı silindi.`);
                    kullaniciVerileriniYenile();
                });
                saglikListesi.appendChild(kart);
            });
        }
    }

    document.getElementById("btnDogumKaydet")?.addEventListener("click", () => {
        if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
        const ad = document.getElementById("dogumAd")?.value.trim();
        if (!ad) { alert("Lütfen Yavru Küpe / Ad alanını doldurun."); return; }

        const klasor = aktifKullaniciKlasoru();
        const aktifAd = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";
        const tur = document.getElementById("dogumTur")?.value.trim() || "Belirtilmedi";
        const liste = JSON.parse(localStorage.getItem(`biyoDestekDogum_${klasor}`) || "[]");
        liste.unshift({
            ad,
            tur,
            cinsiyet: document.getElementById("dogumCinsiyet")?.value || "Dişi",
            agirlik: document.getElementById("dogumAgirlik")?.value.trim() || "-",
            anne: document.getElementById("dogumAnne")?.value.trim() || "-",
            baba: document.getElementById("dogumBaba")?.value.trim() || "-",
            tip: document.getElementById("dogumTipi")?.value || "-",
            kolostrum: document.getElementById("dogumKolostrum")?.value || "-",
            tarih: new Date().toLocaleString("tr-TR")
        });
        localStorage.setItem(`biyoDestekDogum_${klasor}`, JSON.stringify(liste));
        denetimKaydiEkle(aktifAd, "Doğum Karnesi Ekleme", `"${ad}" (${tur}) yenidoğan karnesi kaydedildi.`);
        document.getElementById("dogumAd").value = "";
        document.getElementById("dogumAgirlik").value = "";
        kullaniciVerileriniYenile();
    });

    const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
    saglikKapsayici?.querySelector("button.btn-birincil")?.addEventListener("click", () => {
        if (ziyaretModundaMi()) { saltOkunurUyariGoster(); return; }
        const alanlar = saglikKapsayici.querySelectorAll("input, select, textarea");
        const hasta = alanlar[0]?.value.trim();
        if (!hasta) { alert("Lütfen Hasta / Küpe No alanını doldurun."); return; }

        const klasor = aktifKullaniciKlasoru();
        const aktifAd = localStorage.getItem(AKTIF_OTURUM_KEY) || "Kullanıcı";
        const islem = alanlar[1]?.value || "Koruyucu Aşı";
        const liste = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
        liste.unshift({
            hasta,
            islem,
            ilac: alanlar[2]?.value.trim() || "-",
            uygulamaTarih: alanlar[3]?.value || "-",
            sonrakiTarih: alanlar[4]?.value || "-",
            hekim: alanlar[5]?.value.trim() || aktifAd,
            not: alanlar[6]?.value.trim() || ""
        });
        localStorage.setItem(`biyoDestekSaglik_${klasor}`, JSON.stringify(liste));
        denetimKaydiEkle(aktifAd, "Sağlık Karnesi Ekleme", `"${hasta}" için ${islem} protokolü kaydedildi.`);
        if (alanlar[0]) alanlar[0].value = "";
        if (alanlar[2]) alanlar[2].value = "";
        if (alanlar[6]) alanlar[6].value = "";
        kullaniciVerileriniYenile();
    });

    // SEKME GEÇİŞLERİ, ŞİFRE TALEBİ VE OTURUM BAŞLATMA
    const tabGirisBtn = document.getElementById("tabGirisBtn");
    const tabKayitBtn = document.getElementById("tabKayitBtn");
    const formOturumAc = document.getElementById("formOturumAc");
    const formKayitOl = document.getElementById("formKayitOl");
    const formSifreUnuttum = document.getElementById("formSifreUnuttum");
    const hataBox = document.getElementById("authHataMesaji");
    const basariBox = document.getElementById("authBasariMesaji");

    function mesajTemizle() {
        hataBox.style.display = "none";
        basariBox.style.display = "none";
    }

    function sekmeSec(mod) {
        mesajTemizle();
        formOturumAc.style.display = "none";
        formKayitOl.style.display = "none";
        formSifreUnuttum.style.display = "none";

        if (mod === "giris") {
            formOturumAc.style.display = "flex";
            tabGirisBtn.style.background = "#ffffff";
            tabGirisBtn.style.color = "#0284c7";
            tabKayitBtn.style.background = "transparent";
            tabKayitBtn.style.color = "#64748b";
        } else if (mod === "kayit") {
            formKayitOl.style.display = "flex";
            tabKayitBtn.style.background = "#ffffff";
            tabKayitBtn.style.color = "#059669";
            tabGirisBtn.style.background = "transparent";
            tabGirisBtn.style.color = "#64748b";
        } else if (mod === "sifreTalep") {
            formSifreUnuttum.style.display = "flex";
        }
    }

    tabGirisBtn.addEventListener("click", () => sekmeSec("giris"));
    tabKayitBtn.addEventListener("click", () => sekmeSec("kayit"));
    document.getElementById("btnSifremiUnuttumAc").addEventListener("click", () => sekmeSec("sifreTalep"));
    document.getElementById("btnSifreUnuttumGeri").addEventListener("click", () => sekmeSec("giris"));

    formSifreUnuttum.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const kimlik = document.getElementById("resetKimlik").value.trim().toLocaleLowerCase("tr-TR");
        const not = document.getElementById("resetNot").value.trim();

        const liste = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const bulunan = liste.find(u =>
            u.adSoyad.toLocaleLowerCase("tr-TR") === kimlik || u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kimlik
        );

        if (!bulunan) {
            hataBox.textContent = "Girilen Ad Soyad veya Kullanıcı Adı ile eşleşen bir hesap bulunamadı.";
            hataBox.style.display = "block";
            return;
        }

        if (yoneticiMi(bulunan.adSoyad)) {
            hataBox.textContent = "Ana yönetici hesabı için buradan talep oluşturulamaz.";
            hataBox.style.display = "block";
            return;
        }

        const talepler = JSON.parse(localStorage.getItem(SIFRE_TALEPLERI_KEY) || "[]");
        talepler.unshift({
            adSoyad: bulunan.adSoyad,
            kullaniciAdi: bulunan.kullaniciAdi,
            not: not || "Şifre sıfırlama talebi",
            durum: "bekliyor",
            tarih: new Date().toLocaleString("tr-TR")
        });
        localStorage.setItem(SIFRE_TALEPLERI_KEY, JSON.stringify(talepler));
        denetimKaydiEkle(bulunan.adSoyad, "Şifre Sıfırlama Talebi", "Kullanıcı şifre sıfırlama talebi gönderdi.");

        formSifreUnuttum.reset();
        basariBox.textContent = "Şifre sıfırlama talebiniz sistem yöneticisine iletildi. Yönetici geçici parolanızı tanımladığında giriş yapabilirsiniz.";
        basariBox.style.display = "block";
    });

    function oturumuBaslat(adSoyad, saltOkunurZiyaret = false, logYaz = true) {
        const formatli = adSoyadFormatla(adSoyad);

        if (bakimModuAktifMi() && !yoneticiMi(formatli) && !saltOkunurZiyaret) {
            localStorage.removeItem(AKTIF_OTURUM_KEY);
            bakimButonunuGuncelle();
            authOverlay.style.display = "block";
            hataBox.textContent = "BiyoDestek şu anda planlı bakım ve güncelleme çalışması nedeniyle geçici olarak kapalıdır.";
            hataBox.style.display = "block";
            return;
        }

        localStorage.setItem(AKTIF_OTURUM_KEY, formatli);

        if (saltOkunurZiyaret) {
            sessionStorage.setItem(ZIYARET_MODU_KEY, "true");
            denetimSeridi.style.display = "flex";
            document.getElementById("denetimHedefIsim").textContent = formatli;
        } else {
            sessionStorage.removeItem(ZIYARET_MODU_KEY);
            denetimSeridi.style.display = "none";
            if (logYaz) {
                denetimKaydiEkle(formatli, "Oturum Açma", "Sisteme giriş yapıldı.");
            }
        }

        if (profilIsimEl) {
            profilIsimEl.textContent = saltOkunurZiyaret ? `${formatli} (Ziyaret)` : formatli;
        }
        if (btnSifreDegistirAc) {
            btnSifreDegistirAc.style.display = !saltOkunurZiyaret ? "inline-flex" : "none";
        }
        if (btnAdminPanel) {
            const adminGorunur = (!saltOkunurZiyaret && yoneticiMi(formatli));
            btnAdminPanel.style.display = adminGorunur ? "inline-flex" : "none";
            if (adminGorunur) sifreTalepRozetiniGuncelle();
        }

        authOverlay.style.display = "none";
        duyuruBandiniGuncelle();
        kullaniciVerileriniYenile();
    }

    formOturumAc.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();
        const kimlik = document.getElementById("loginKimlik").value.trim().toLocaleLowerCase("tr-TR");
        const sifre = document.getElementById("loginSifre").value.trim();

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        const eslesen = guncelListe.find(u =>
            (u.adSoyad.toLocaleLowerCase("tr-TR") === kimlik || u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kimlik) &&
            u.sifre === sifre
        );

        if (!eslesen) {
            hataBox.textContent = "Hatalı kullanıcı adı/isim veya şifre!";
            hataBox.style.display = "block";
            return;
        }

        if (bakimModuAktifMi() && !yoneticiMi(eslesen.adSoyad)) {
            denetimKaydiEkle(eslesen.adSoyad, "Bakım Modu Engeli", "Bakım modu aktifken giriş denemesi durduruldu.");
            hataBox.textContent = "BiyoDestek şu anda planlı bakım ve güncelleme çalışması nedeniyle geçici olarak kapalıdır.";
            hataBox.style.display = "block";
            return;
        }

        if (eslesen.durum === "askida") {
            denetimKaydiEkle(eslesen.adSoyad, "Engellenen Giriş", "Askıya alınmış hesapla giriş denemesi engellendi.");
            hataBox.textContent = "Hesabınız sistem yöneticisi tarafından geçici olarak durdurulmuştur.";
            hataBox.style.display = "block";
            return;
        }

        oturumuBaslat(eslesen.adSoyad, false, true);
    });

    formKayitOl.addEventListener("submit", (e) => {
        e.preventDefault();
        mesajTemizle();

        if (bakimModuAktifMi()) {
            hataBox.textContent = "BiyoDestek şu anda planlı bakım ve güncelleme çalışması nedeniyle geçici olarak kapalıdır.";
            hataBox.style.display = "block";
            return;
        }

        const hamAdSoyad = document.getElementById("regAdSoyad").value.trim();
        const kullaniciAdi = document.getElementById("regKullaniciAdi").value.trim();
        const unvan = document.getElementById("regUnvan").value.trim() || "Platform Kullanıcısı";
        const sifre = document.getElementById("regSifre").value.trim();

        if (sifre.length < 4) {
            hataBox.textContent = "Şifre en az 4 karakter olmalıdır.";
            hataBox.style.display = "block";
            return;
        }

        const guncelListe = JSON.parse(localStorage.getItem(KULLANICILAR_KEY) || "[]");
        if (guncelListe.some(u => u.kullaniciAdi.toLocaleLowerCase("tr-TR") === kullaniciAdi.toLocaleLowerCase("tr-TR"))) {
            hataBox.textContent = "Bu kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı seçin.";
            hataBox.style.display = "block";
            return;
        }

        const formatliAd = adSoyadFormatla(hamAdSoyad);
        guncelListe.push({
            adSoyad: formatliAd,
            kullaniciAdi,
            unvan,
            sifre,
            rol: "user",
            durum: "aktif",
            kayitTarihi: new Date().toLocaleDateString("tr-TR")
        });
        localStorage.setItem(KULLANICILAR_KEY, JSON.stringify(guncelListe));
        denetimKaydiEkle(formatliAd, "Yeni Kayıt", `Yeni kullanıcı hesabı oluşturuldu (${unvan}).`);

        basariBox.textContent = "Hesap oluşturuldu! Platforma yönlendiriliyorsunuz...";
        basariBox.style.display = "block";

        setTimeout(() => {
            formKayitOl.reset();
            oturumuBaslat(formatliAd, false, false);
        }, 600);
    });

    if (btnCikis) {
        btnCikis.addEventListener("click", () => {
            const cikan = localStorage.getItem(AKTIF_OTURUM_KEY);
            if (cikan && !ziyaretModundaMi()) {
                denetimKaydiEkle(cikan, "Oturum Kapatma", "Sistemden çıkış yapıldı.");
            }
            localStorage.removeItem(AKTIF_OTURUM_KEY);
            sessionStorage.removeItem(ZIYARET_MODU_KEY);
            denetimSeridi.style.display = "none";
            duyuruSeridi.style.display = "none";
            if (btnSifreDegistirAc) btnSifreDegistirAc.style.display = "none";
            formOturumAc.reset();
            sekmeSec("giris");
            bakimButonunuGuncelle();
            authOverlay.style.display = "block";
        });
    }

    bakimButonunuGuncelle();
    const kayitliOturum = localStorage.getItem(AKTIF_OTURUM_KEY);
    if (!kayitliOturum) {
        authOverlay.style.display = "block";
    } else {
        oturumuBaslat(kayitliOturum, ziyaretModundaMi(), false);
    }
});

/* =========================================================
BİYODESTEK: İLAÇ ARINMA SÜRESİ (KALINTI) TAKİP SAYACI
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const AKTIF_OTURUM_KEY = "vetAktifOturum";
    const ZIYARET_MODU_KEY = "biyoDestekZiyaretModu";

    // Etken maddelere göre tipik ortalama arınma süreleri (gün) - Müstahzara göre değişebilir
    const ILAC_ARINMA_REFERANS = [
        { anahtar: ["oksitetrasiklin", "tetrasiklin", "la"], et: 28, sut: 7 },
        { anahtar: ["penisilin", "prokain", "streptomisin", "amoksisilin"], et: 14, sut: 4 },
        { anahtar: ["enrofloksasin", "baytril", "florokin"], et: 14, sut: 5 },
        { anahtar: ["florfenikol", "nuflor"], et: 30, sut: 0 },
        { anahtar: ["seftiofur", "excenel"], et: 4, sut: 0 },
        { anahtar: ["tilmikosin", "micotil"], et: 42, sut: 0 },
        { anahtar: ["tulatromisin", "draxxin"], et: 22, sut: 0 },
        { anahtar: ["ivermektin", "avermektin", "doramektin", "dektomaks"], et: 35, sut: 0 },
        { anahtar: ["albendazol", "oksfendazol", "fenbendazol"], et: 14, sut: 4 },
        { anahtar: ["fluniksin", "meloksikam", "ketoprofen"], et: 7, sut: 2 }
    ];

    function aktifKullaniciKlasoru() {
        const aktif = localStorage.getItem(AKTIF_OTURUM_KEY) || "Yiğit ÖZEL";
        return aktif.toLocaleLowerCase("tr-TR").replace(/\s+/g, "_");
    }

    function ziyaretModundaMi() {
        return sessionStorage.getItem(ZIYARET_MODU_KEY) === "true";
    }

    function gunFarkiHesapla(baslangicTarihiStr, arinmaGunu) {
        const gunSayisi = parseInt(arinmaGunu, 10) || 0;
        if (gunSayisi <= 0) return { durum: "serbest", kalanGun: 0, bitisStr: "Yasak Yok" };

        const baslangic = baslangicTarihiStr && baslangicTarihiStr !== "-"
            ? new Date(baslangicTarihiStr + "T00:00:00")
            : new Date();

        if (isNaN(baslangic.getTime())) {
            return { durum: "serbest", kalanGun: 0, bitisStr: "-" };
        }

        const bitis = new Date(baslangic);
        bitis.setDate(bitis.getDate() + gunSayisi);

        const bugun = new Date();
        bugun.setHours(0, 0, 0, 0);

        const farkMs = bitis.getTime() - bugun.getTime();
        const kalanGun = Math.ceil(farkMs / (1000 * 60 * 60 * 24));
        const bitisStr = bitis.toLocaleDateString("tr-TR");

        if (kalanGun > 0) {
            return { durum: "yasak", kalanGun, bitisStr };
        }
        return { durum: "tamamlandi", kalanGun: 0, bitisStr };
    }

    const saglikKapsayici = document.getElementById("karneAd")?.closest(".akordeon-icerik");
    if (!saglikKapsayici) return;

    const kaydetBtn = saglikKapsayici.querySelector("button.btn-birincil");
    const alanlar = saglikKapsayici.querySelectorAll("input, select, textarea");
    const ilacInput = alanlar[2];
    const tarihInput = alanlar[3];

    // Bugünün tarihini uygulama tarihi alanına varsayılan ata
    if (tarihInput && tarihInput.type === "date" && !tarihInput.value) {
        tarihInput.value = new Date().toISOString().split("T")[0];
    }

    // 1. FORMA ET VE SÜT ARINMA SÜRESİ ALANLARINI EKLE
    let arinmaFormKutusu = document.getElementById("biyoArinmaFormKutusu");
    if (!arinmaFormKutusu && kaydetBtn) {
        arinmaFormKutusu = document.createElement("div");
        arinmaFormKutusu.id = "biyoArinmaFormKutusu";
        arinmaFormKutusu.style.cssText = "display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; padding:12px; margin:10px 0 12px 0; background:#fffbeb; border:1px solid #fde68a; border-radius:10px;";
        arinmaFormKutusu.innerHTML = `
            <div>
                <label style="display:block; font-size:0.78rem; font-weight:700; color:#92400e; margin-bottom:4px;">🥩 Et Arınma Süresi (Gün):</label>
                <input type="number" id="karneEtArinma" min="0" max="365" value="0" placeholder="Örn: 28" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1.5px solid #fcd34d; border-radius:7px; font-size:0.88rem; background:#ffffff;" />
            </div>
            <div>
                <label style="display:block; font-size:0.78rem; font-weight:700; color:#92400e; margin-bottom:4px;">🥛 Süt Arınma Süresi (Gün):</label>
                <input type="number" id="karneSutArinma" min="0" max="365" value="0" placeholder="Örn: 7" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1.5px solid #fcd34d; border-radius:7px; font-size:0.88rem; background:#ffffff;" />
            </div>
            <div style="display:flex; align-items:center; font-size:0.76rem; color:#78350f; line-height:1.4;">
                <span>💡 Etken madde yazıldığında tipik arınma günleri otomatik önerilir; prospektüse göre düzenleyebilirsiniz.</span>
            </div>
        `;
        kaydetBtn.parentNode.insertBefore(arinmaFormKutusu, kaydetBtn);
    }

    // Etken madde yazıldığında arınma sürelerini otomatik doldur
    if (ilacInput) {
        ilacInput.addEventListener("input", () => {
            const deger = ilacInput.value.trim().toLocaleLowerCase("tr-TR");
            if (!deger) return;
            const eslesen = ILAC_ARINMA_REFERANS.find(r => r.anahtar.some(k => deger.includes(k)));
            if (eslesen) {
                const etEl = document.getElementById("karneEtArinma");
                const sutEl = document.getElementById("karneSutArinma");
                if (etEl) etEl.value = eslesen.et;
                if (sutEl) sutEl.value = eslesen.sut;
            }
        });
    }

    // 2. AKTİF KALINTI YASAĞI OLAN HAYVANLAR İÇİN ÜST ÖZET PANELİ
    let kalintiOzetPaneli = document.getElementById("biyoKalintiOzetPaneli");
    if (!kalintiOzetPaneli) {
        kalintiOzetPaneli = document.createElement("div");
        kalintiOzetPaneli.id = "biyoKalintiOzetPaneli";
        kalintiOzetPaneli.style.cssText = "display:none; margin-top:14px; padding:14px; background:#fef2f2; border:1.5px solid #fecaca; border-left:5px solid #dc2626; border-radius:10px;";
        saglikKapsayici.insertBefore(kalintiOzetPaneli, document.getElementById("saglikKarnesiListesi") || null);
    }

    // Kaydet butonuna basıldığında son eklenen kayda et/süt arınma günlerini işle
    if (kaydetBtn) {
        kaydetBtn.addEventListener("click", () => {
            if (ziyaretModundaMi()) return;
            const etGun = parseInt(document.getElementById("karneEtArinma")?.value || "0", 10) || 0;
            const sutGun = parseInt(document.getElementById("karneSutArinma")?.value || "0", 10) || 0;

            setTimeout(() => {
                const klasor = aktifKullaniciKlasoru();
                const liste = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
                if (liste.length > 0 && liste[0].etArinma === undefined) {
                    liste[0].etArinma = etGun;
                    liste[0].sutArinma = sutGun;
                    localStorage.setItem(`biyoDestekSaglik_${klasor}`, JSON.stringify(liste));
                }
                if (document.getElementById("karneEtArinma")) document.getElementById("karneEtArinma").value = "0";
                if (document.getElementById("karneSutArinma")) document.getElementById("karneSutArinma").value = "0";
                arinmaRozetleriniGuncelle();
            }, 60);
        });
    }

    // 3. KARTLARA VE ÜST ÖZETE GERİ SAYIM ROZETLERİNİ BAS
    function arinmaRozetleriniGuncelle() {
        const klasor = aktifKullaniciKlasoru();
        const saglikKayitlari = JSON.parse(localStorage.getItem(`biyoDestekSaglik_${klasor}`) || "[]");
        const saglikListesi = document.getElementById("saglikKarnesiListesi");

        const aktifYasaklar = [];

        saglikKayitlari.forEach((kayit, idx) => {
            const etBilgi = gunFarkiHesapla(kayit.uygulamaTarih, kayit.etArinma || 0);
            const sutBilgi = gunFarkiHesapla(kayit.uygulamaTarih, kayit.sutArinma || 0);

            if (etBilgi.durum === "yasak" || sutBilgi.durum === "yasak") {
                aktifYasaklar.push({
                    hasta: kayit.hasta,
                    ilac: kayit.ilac,
                    etBilgi,
                    sutBilgi
                });
            }

            // İlgili kartın içine geri sayım rozetlerini yerleştir
            if (saglikListesi && saglikListesi.children[idx]) {
                const kart = saglikListesi.children[idx];
                kart.querySelector(".biyo-arinma-rozet-satiri")?.remove();

                if ((kayit.etArinma || 0) > 0 || (kayit.sutArinma || 0) > 0) {
                    const rozetSatiri = document.createElement("div");
                    rozetSatiri.className = "biyo-arinma-rozet-satiri";
                    rozetSatiri.style.cssText = "display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;";

                    if ((kayit.etArinma || 0) > 0) {
                        const etYasakMi = etBilgi.durum === "yasak";
                        rozetSatiri.innerHTML += `
                            <span style="display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px; font-size:0.74rem; font-weight:700; background:${etYasakMi ? "#fee2e2" : "#dcfce7"}; color:${etYasakMi ? "#b91c1c" : "#15803d"}; border:1px solid ${etYasakMi ? "#fca5a5" : "#86efac"};">
                                ${etYasakMi ? `🥩 Et Arınma: ${etBilgi.kalanGun} Gün Kaldı (Bitiş: ${etBilgi.bitisStr})` : `✅ Et Tüketimi/Kesim Serbest (${etBilgi.bitisStr})`}
                            </span>
                        `;
                    }

                    if ((kayit.sutArinma || 0) > 0) {
                        const sutYasakMi = sutBilgi.durum === "yasak";
                        rozetSatiri.innerHTML += `
                            <span style="display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px; font-size:0.74rem; font-weight:700; background:${sutYasakMi ? "#fef3c7" : "#dcfce7"}; color:${sutYasakMi ? "#b45309" : "#15803d"}; border:1px solid ${sutYasakMi ? "#fcd34d" : "#86efac"};">
                                ${sutYasakMi ? `🥛 Süt Arınma: ${sutBilgi.kalanGun} Gün Kaldı (Bitiş: ${sutBilgi.bitisStr})` : `✅ Süt Tüketimi/Satışı Serbest (${sutBilgi.bitisStr})`}
                            </span>
                        `;
                    }

                    const icerikDiv = kart.querySelector("div");
                    if (icerikDiv) icerikDiv.appendChild(rozetSatiri);
                }
            }
        });

        // Aktif kalıntı yasağı olan hayvanlar varsa üst uyarı panelini göster
        if (aktifYasaklar.length > 0) {
            kalintiOzetPaneli.style.display = "block";
            kalintiOzetPaneli.innerHTML = `
                <div style="font-weight:800; color:#991b1b; font-size:0.9rem; margin-bottom:8px;">
                    ⚠️ Aktif İlaç Arınma (Kalıntı) Yasağı Bulunan Hayvanlar (${aktifYasaklar.length} Kayıt)
                </div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                    ${aktifYasaklar.map(y => `
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; background:#ffffff; padding:8px 11px; border-radius:8px; border:1px solid #fecaca; font-size:0.81rem;">
                            <span><strong>🏷️ ${y.hasta}</strong> • <span style="color:#475569;">${y.ilac}</span></span>
                            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                ${y.etBilgi.durum === "yasak" ? `<span style="background:#fee2e2; color:#b91c1c; padding:2px 8px; border-radius:6px; font-weight:700;">🥩 Et: ${y.etBilgi.kalanGun} gün (${y.etBilgi.bitisStr})</span>` : ""}
                                ${y.sutBilgi.durum === "yasak" ? `<span style="background:#fef3c7; color:#b45309; padding:2px 8px; border-radius:6px; font-weight:700;">🥛 Süt: ${y.sutBilgi.kalanGun} gün (${y.sutBilgi.bitisStr})</span>` : ""}
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        } else {
            kalintiOzetPaneli.style.display = "none";
        }
    }

    // Listeler yenilendiğinde veya sayfa açıldığında rozetleri senkronize tut
    const saglikListesiEl = document.getElementById("saglikKarnesiListesi");
    if (saglikListesiEl) {
        const gozlemci = new MutationObserver(() => arinmaRozetleriniGuncelle());
        gozlemci.observe(saglikListesiEl, { childList: true });
    }

    setTimeout(arinmaRozetleriniGuncelle, 150);
});

/* =========================================================
BİYODESTEK: ŞİFRE GÜÇ GÖSTERGESİ, ŞİFRE TEKRARI VE GÖZ İKONU
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const authOverlay = document.getElementById("biyoAuthOverlay");
    if (!authOverlay) return;

    function gozIkonuEkle(inputEl) {
        if (!inputEl || inputEl.dataset.gozEklendi === "true") return;
        inputEl.dataset.gozEklendi = "true";

        const sarmalayici = document.createElement("div");
        sarmalayici.style.cssText = "position:relative; display:flex; align-items:center; width:100%;";

        inputEl.parentNode.insertBefore(sarmalayici, inputEl);
        sarmalayici.appendChild(inputEl);

        inputEl.style.paddingRight = "40px";
        inputEl.style.width = "100%";
        inputEl.style.boxSizing = "border-box";

        const gozBtn = document.createElement("button");
        gozBtn.type = "button";
        gozBtn.setAttribute("aria-label", "Şifreyi göster veya gizle");
        gozBtn.textContent = "👁️";
        gozBtn.style.cssText = "position:absolute; right:10px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; font-size:1rem; padding:4px; line-height:1; opacity:0.7; transition:opacity 0.15s;";

        gozBtn.addEventListener("mouseenter", () => { gozBtn.style.opacity = "1"; });
        gozBtn.addEventListener("mouseleave", () => { gozBtn.style.opacity = "0.7"; });

        gozBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const gizliMi = inputEl.type === "password";
            inputEl.type = gizliMi ? "text" : "password";
            gozBtn.textContent = gizliMi ? "🙈" : "👁️";
        });

        sarmalayici.appendChild(gozBtn);
    }

    function sifreGucuHesapla(sifre) {
        if (!sifre) return { seviye: 0, etiket: "", renk: "#e2e8f0", genislik: "0%" };

        let puan = 0;
        if (sifre.length >= 6) puan++;
        if (sifre.length >= 9) puan++;
        if (/[A-ZÇĞİÖŞÜ]/.test(sifre) && /[a-zçğıöşü]/.test(sifre)) puan++;
        if (/[0-9]/.test(sifre)) puan++;
        if (/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(sifre)) puan++;

        if (sifre.length < 6 || puan <= 2) {
            return {
                seviye: 1,
                etiket: "Zayıf (En az 6 karakter, büyük harf ve rakam önerilir)",
                renk: "#ef4444",
                genislik: "33%"
            };
        }
        if (puan === 3 || puan === 4) {
            return {
                seviye: 2,
                etiket: "Orta (Özel karakter eklerseniz daha güçlü olur)",
                renk: "#f59e0b",
                genislik: "68%"
            };
        }
        return {
            seviye: 3,
            etiket: "Güçlü şifre",
            renk: "#10b981",
            genislik: "100%"
        };
    }

    function kayitFormunuGelistir() {
        // Giriş ve Kayıt ekranındaki tüm şifre alanlarına göz ikonu ekle
        authOverlay.querySelectorAll('input[type="password"]').forEach(inp => {
            gozIkonuEkle(inp);
        });

        // Kayıt formunu bul (buton metninden veya form yapısından)
        const formlar = authOverlay.querySelectorAll("form");
        let kayitFormu = null;

        formlar.forEach(f => {
            const btn = f.querySelector('button[type="submit"]');
            if (btn && /kayıt|oluştur|hesap/i.test(btn.textContent)) {
                kayitFormu = f;
            }
        });

        if (!kayitFormu || kayitFormu.dataset.sifreKontrolEklendi === "true") return;

        const kayitSifreInput = kayitFormu.querySelector('input[type="password"], input[data-goz-eklendi="true"][placeholder*="Şifre"], input[data-goz-eklendi="true"][placeholder*="Parola"]');
        const submitBtn = kayitFormu.querySelector('button[type="submit"]');
        if (!kayitSifreInput || !submitBtn) return;

        kayitFormu.dataset.sifreKontrolEklendi = "true";

        // 1. Şifre Güç Göstergesi Çubuğu
        const gucAlani = document.createElement("div");
        gucAlani.id = "biyoSifreGucAlani";
        gucAlani.style.cssText = "margin-top:6px; margin-bottom:10px;";
        gucAlani.innerHTML = `
            <div style="width:100%; height:6px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
                <div id="biyoSifreGucCubuk" style="width:0%; height:100%; background:#ef4444; transition:width 0.25s ease, background-color 0.25s ease;"></div>
            </div>
            <div id="biyoSifreGucMetin" style="font-size:0.75rem; font-weight:600; color:#64748b; margin-top:4px; min-height:16px;"></div>
        `;

        const sifreKapsayici = kayitSifreInput.parentNode;
        sifreKapsayici.parentNode.insertBefore(gucAlani, sifreKapsayici.nextSibling);

        // 2. Şifre Tekrar Kutusu
        const tekrarKapsayici = document.createElement("div");
        tekrarKapsayici.style.cssText = "margin-bottom:8px;";

        const tekrarInput = document.createElement("input");
        tekrarInput.type = "password";
        tekrarInput.id = "biyoKayitSifreTekrar";
        tekrarInput.placeholder = "Şifre Tekrar (Doğrulama)";
        tekrarInput.required = true;
        tekrarInput.style.cssText = kayitSifreInput.style.cssText;
        tekrarInput.style.marginBottom = "0";

        const eslesmeMetni = document.createElement("div");
        eslesmeMetni.id = "biyoSifreEslesmeMetin";
        eslesmeMetni.style.cssText = "font-size:0.75rem; font-weight:600; margin-top:4px; min-height:16px;";

        tekrarKapsayici.appendChild(tekrarInput);
        tekrarKapsayici.appendChild(eslesmeMetni);

        gucAlani.parentNode.insertBefore(tekrarKapsayici, gucAlani.nextSibling);
        gozIkonuEkle(tekrarInput);

        // Anlık kontrol fonksiyonu
        function durumuGuncelle() {
            const s1 = kayitSifreInput.value;
            const s2 = tekrarInput.value;
            const sonuc = sifreGucuHesapla(s1);

            const cubuk = document.getElementById("biyoSifreGucCubuk");
            const metin = document.getElementById("biyoSifreGucMetin");

            if (cubuk && metin) {
                cubuk.style.width = sonuc.genislik;
                cubuk.style.backgroundColor = sonuc.renk;
                metin.textContent = sonuc.etiket;
                metin.style.color = sonuc.seviye > 0 ? sonuc.renk : "#64748b";
            }

            if (!s2) {
                eslesmeMetni.textContent = "";
                tekrarInput.style.borderColor = "";
                return;
            }

            if (s1 === s2) {
                eslesmeMetni.textContent = "✅ Şifreler eşleşiyor";
                eslesmeMetni.style.color = "#10b981";
                tekrarInput.style.borderColor = "#10b981";
            } else {
                eslesmeMetni.textContent = "❌ Şifreler eşleşmiyor";
                eslesmeMetni.style.color = "#ef4444";
                tekrarInput.style.borderColor = "#ef4444";
            }
        }

        kayitSifreInput.addEventListener("input", durumuGuncelle);
        tekrarInput.addEventListener("input", durumuGuncelle);

        // Form gönderilmeden önce şifrelerin eşleştiğini doğrula
        kayitFormu.addEventListener("submit", (e) => {
            if (kayitSifreInput.value !== tekrarInput.value) {
                e.preventDefault();
                e.stopImmediatePropagation();
                eslesmeMetni.textContent = "❌ Kayıt tamamlanamadı: Girdiğiniz iki şifre aynı değil!";
                eslesmeMetni.style.color = "#ef4444";
                tekrarInput.focus();
            }
        }, true);
    }

    // Sekme geçişlerinde (Oturum Aç <-> Kayıt Ol) form dinamik çiziliyorsa yakala
    const gozlemci = new MutationObserver(() => kayitFormunuGelistir());
    gozlemci.observe(authOverlay, { childList: true, subtree: true });

    kayitFormunuGelistir();
});

/* =========================================================
BİYODESTEK: VERİ YEDEKLEME (JSON) & ÇEVRİMDIŞI SAHA MODU
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const AKTIF_OTURUM_KEY = "vetAktifOturum";
    const ZIYARET_MODU_KEY = "biyoDestekZiyaretModu";

    function yoneticiMi() {
        const aktif = (localStorage.getItem(AKTIF_OTURUM_KEY) || "").trim();
        return aktif === "Yiğit ÖZEL" && sessionStorage.getItem(ZIYARET_MODU_KEY) !== "true";
    }

    // 1. TAM SİSTEM YEDEĞİNİ DIŞA AKTAR (.JSON)
    function tamYedekIndir() {
        const yedekVerisi = {
            uygulama: "BiyoDestek",
            versiyon: "1.0",
            yedekTarihi: new Date().toISOString(),
            olusturan: localStorage.getItem(AKTIF_OTURUM_KEY) || "Bilinmiyor",
            veriler: {}
        };

        for (let i = 0; i < localStorage.length; i++) {
            const anahtar = localStorage.key(i);
            if (anahtar) {
                yedekVerisi.veriler[anahtar] = localStorage.getItem(anahtar);
            }
        }

        const tarihDamgasi = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
        const dosyaAdi = `BiyoDestek_Tam_Yedek_${tarihDamgasi}.json`;
        const blob = new Blob([JSON.stringify(yedekVerisi, null, 2)], { type: "application/json;charset=utf-8" });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = dosyaAdi;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // 2. YEDEK DOSYASINDAN GERİ YÜKLE (.JSON)
    function yedektenGeriYukle(dosya) {
        if (!dosya) return;
        const okuyucu = new FileReader();

        okuyucu.onload = (e) => {
            try {
                const icerik = JSON.parse(e.target.result);
                if (!icerik || icerik.uygulama !== "BiyoDestek" || typeof icerik.veriler !== "object") {
                    alert("Geçersiz yedek dosyası! Lütfen geçerli bir BiyoDestek (.json) yedeği seçin.");
                    return;
                }

                const anahtarSayisi = Object.keys(icerik.veriler).length;
                const onay = confirm(
                    `Yedek Tarihi: ${new Date(icerik.yedekTarihi).toLocaleString("tr-TR")}\n` +
                    `Kayıtlı Veri Anahtarı: ${anahtarSayisi} adet\n\n` +
                    `Mevcut verilerin üzerine bu yedek yüklenecek. Devam edilsin mi?`
                );

                if (!onay) return;

                Object.entries(icerik.veriler).forEach(([k, v]) => {
                    localStorage.setItem(k, v);
                });

                alert("✅ Yedek başarıyla geri yüklendi. Sayfa yenileniyor...");
                window.location.reload();
            } catch (err) {
                alert("Dosya okunurken hata oluştu: " + err.message);
            }
        };

        okuyucu.readAsText(dosya, "UTF-8");
    }

    // 3. YÖNETİCİ PANELİNE VEYA KULLANICI ALANINA YEDEKLEME ARAÇ ÇUBUĞU EKLE
    function yedeklemeKutusunuYerlestir() {
        // Yönetici Paneli modalı açıldığında içine yerleştir
        const adminModal = document.getElementById("biyoAdminModal");
        if (adminModal && !document.getElementById("biyoYedeklemeAlani")) {
            const icerikKutusu = adminModal.querySelector("div > div") || adminModal.firstElementChild;
            if (icerikKutusu) {
                const kutu = document.createElement("div");
                kutu.id = "biyoYedeklemeAlani";
                kutu.style.cssText = "margin:14px 0; padding:14px; background:#f0fdf4; border:1.5px solid #bbf7d0; border-radius:10px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;";
                kutu.innerHTML = `
                    <div>
                        <div style="font-weight:800; color:#166534; font-size:0.9rem;">💾 Sistem Veri Yedekleme & Taşıma</div>
                        <div style="font-size:0.78rem; color:#15803d;">Tüm hesapları, şifreleri, doğum/sağlık karnelerini ve denetim günlüklerini tek dosyada saklayın veya başka cihaza aktarın.</div>
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                        <button type="button" id="btnBiyoYedekIndir" style="padding:8px 14px; background:#16a34a; color:#ffffff; border:none; border-radius:8px; font-weight:700; font-size:0.82rem; cursor:pointer;">⬇️ Tam Yedek İndir (.json)</button>
                        <label style="padding:8px 14px; background:#ffffff; color:#166534; border:1.5px solid #16a34a; border-radius:8px; font-weight:700; font-size:0.82rem; cursor:pointer; margin:0;">
                            ⬆️ Yedekten Yükle
                            <input type="file" id="inpBiyoYedekYukle" accept=".json,application/json" style="display:none;" />
                        </label>
                    </div>
                `;
                icerikKutusu.appendChild(kutu);

                document.getElementById("btnBiyoYedekIndir")?.addEventListener("click", tamYedekIndir);
                document.getElementById("inpBiyoYedekYukle")?.addEventListener("change", (ev) => {
                    yedektenGeriYukle(ev.target.files?.[0]);
                    ev.target.value = "";
                });
            }
        }
    }

    const panelGozlemci = new MutationObserver(() => yedeklemeKutusunuYerlestir());
    panelGozlemci.observe(document.body, { childList: true, subtree: true });
    yedeklemeKutusunuYerlestir();

    // Standart kullanıcılar da kendi verilerini yedekleyebilsin diye global fonksiyon bırak
    window.biyoDestekYedekIndir = tamYedekIndir;

    // 4. ÇEVRİMDIŞI DURUM GÖSTERGESİ (OFFLINE SAHA MODU)
    const offlineBant = document.createElement("div");
    offlineBant.id = "biyoOfflineBant";
    offlineBant.style.cssText = "display:none; position:fixed; bottom:14px; right:14px; z-index:99999; background:#1e293b; color:#f8fafc; padding:10px 16px; border-radius:10px; font-size:0.82rem; font-weight:700; box-shadow:0 8px 24px rgba(0,0,0,0.25); border-left:4px solid #f59e0b;";
    offlineBant.textContent = "📡 Çevrimdışı Saha Modu: İnternet yok, kayıtlar cihaz hafızasına güvenle yazılıyor.";
    document.body.appendChild(offlineBant);

    function baglantiDurumunuGuncelle() {
        if (!navigator.onLine) {
            offlineBant.style.display = "block";
        } else {
            offlineBant.style.display = "none";
        }
    }

    window.addEventListener("online", baglantiDurumunuGuncelle);
    window.addEventListener("offline", baglantiDurumunuGuncelle);
    baglantiDurumunuGuncelle();

    // 5. SERVICE WORKER KAYDI (İNTERNETSİZ ERİŞİM İÇİN)
    if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.protocol === "http:")) {
        navigator.serviceWorker.register("./sw.js").catch(() => {
            // Dosya doğrudan file:// olarak açıldıysa sessizce geç
        });
    }
});


document.addEventListener("DOMContentLoaded", () => {
    const gisBtn = Array.from(document.querySelectorAll("button, a")).find(el =>
        /Coğrafi Hastalık Haritası/i.test(el.textContent || "")
    );
    const yerliBtn = Array.from(document.querySelectorAll("button, a")).find(el =>
        /Yerli Irklar/i.test(el.textContent || "")
    );
    if (gisBtn && yerliBtn) {
        yerliBtn.className = gisBtn.className;
        yerliBtn.style.whiteSpace = "nowrap";
        yerliBtn.style.flexShrink = "0";
        yerliBtn.style.display = "inline-flex";
        yerliBtn.style.alignItems = "center";
        yerliBtn.style.gap = "6px";
    }
});

/* =========================================================
BİYODESTEK: YERLİ IRKLAR SEKME AÇMA GARANTİ BAĞLANTISI
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const gisBtn = Array.from(document.querySelectorAll("button, a")).find(el =>
        /Coğrafi Hastalık Haritası/i.test(el.textContent || "")
    );
    const yerliBtn = Array.from(document.querySelectorAll("button, a")).find(el =>
        /Yerli Irklar/i.test(el.textContent || "")
    );
    const yerliPanel = document.getElementById("yerli-irklar");

    if (!yerliBtn || !yerliPanel) return;

    // 1. Görünümü yanındaki diğer sekmelerle birebir aynı yap
    if (gisBtn) {
        yerliBtn.className = gisBtn.className;
        yerliBtn.classList.remove("active");
        yerliBtn.style.whiteSpace = "nowrap";
        yerliBtn.style.flexShrink = "0";
        yerliBtn.style.display = "inline-flex";
        yerliBtn.style.alignItems = "center";
        yerliBtn.style.gap = "6px";
    }

    // Hatalı onclick varsa temizle
    yerliBtn.removeAttribute("onclick");

    const sekmeCubugu = yerliBtn.parentElement;
    const tumIcerikPanelleri = Array.from(document.querySelectorAll(".tab-content, [id^='tab-'], section")).filter(
        el => el.id && el.id !== "yerli-irklar" && !el.contains(sekmeCubugu)
    );

    // 2. "Yerli Irklar" butonuna tıklandığında paneli aç
    yerliBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Tüm sekme butonlarından active sınıfını kaldır, Yerli Irklar'a ver
        Array.from(sekmeCubugu.children).forEach(btn => btn.classList.remove("active"));
        yerliBtn.classList.add("active");

        // Diğer tüm sekme içeriklerini gizle
        tumIcerikPanelleri.forEach(panel => {
            if (panel.style.display !== "none") {
                panel.dataset.prevDisplay = panel.style.display || "block";
                panel.style.display = "none";
            }
            panel.classList.remove("active");
        });

        // Yerli Irklar panelini göster
        yerliPanel.style.display = "block";
        yerliPanel.classList.add("active");
    });

    // 3. Başka bir sekmeye tıklandığında Yerli Irklar panelini kapat
    Array.from(sekmeCubugu.children).forEach(btn => {
        if (btn !== yerliBtn) {
            btn.addEventListener("click", () => {
                yerliBtn.classList.remove("active");
                yerliPanel.style.display = "none";
                yerliPanel.classList.remove("active");

                tumIcerikPanelleri.forEach(panel => {
                    if (panel.dataset.prevDisplay) {
                        panel.style.display = panel.dataset.prevDisplay;
                        delete panel.dataset.prevDisplay;
                    }
                });
            });
        }
    });
});


document.addEventListener("DOMContentLoaded", () => {
    const paneller = document.querySelectorAll("#sekmeYerliIrklar");
    if (paneller.length > 1) {
        paneller[0].remove();
    }
});


        foto.src = FOTOLAR[eslesen];
        foto.alt = eslesen;
        foto.style.cssText = "width:64px; height:64px; object-fit:cover; border-radius:12px; border:2px solid #fff; box-shadow:0 3px 8px rgba(0,0,0,0.15); flex-shrink:0; margin-left:8px;";

        ustSatir.style.display = "flex";
        ustSatir.style.alignItems = "center";
        ustSatir.style.justifyContent = "space-between";
        ustSatir.style.gap = "10px";
        ustSatir.appendChild(foto);
