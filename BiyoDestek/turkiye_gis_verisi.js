/* =========================================================
   BİYODESTEK - 81 İL & 973 İLÇE COĞRAFİ EPİDEMİYOLOJİ VERİ SETİ
   ========================================================= */

// 1. Hayvan Türleri ve Hastalık Ağacı (İhbarı Zorunlu & Karantina Yarıçapı Kuralları)
const BIYO_HASTALIK_VERITABANI = {
    buyukbas: {
        etiket: "Büyükbaş (Sığır / Manda)",
        hastaliklar: [
            { ad: "Şap (FMD)", ihbariZorunlu: true, korumaKm: 3, gozetimKm: 10, pikAylar: [3, 4, 5, 10, 11] },
            { ad: "LSD (Nodüler Ekzantemi)", ihbariZorunlu: true, korumaKm: 3, gozetimKm: 10, pikAylar: [6, 7, 8, 9] },
            { ad: "Bruselloz (Büyükbaş)", ihbariZorunlu: true, korumaKm: 0, gozetimKm: 5, pikAylar: [2, 3, 4, 5] },
            { ad: "Şarbon (Antraks)", ihbariZorunlu: true, korumaKm: 5, gozetimKm: 10, pikAylar: [7, 8, 9, 10] },
            { ad: "BVD-MD (Viral Diyare)", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [1, 2, 11, 12] },
            { ad: "Theileriosis (Kene Kaynaklı)", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [5, 6, 7, 8] }
        ]
    },
    kucukbas: {
        etiket: "Küçükbaş (Koyun / Keçi)",
        hastaliklar: [
            { ad: "Mavi Dil (Bluetongue)", ihbariZorunlu: true, korumaKm: 3, gozetimKm: 10, pikAylar: [8, 9, 10, 11] },
            { ad: "PPR (Koyun-Keçi Vebası)", ihbariZorunlu: true, korumaKm: 3, gozetimKm: 10, pikAylar: [4, 5, 9, 10] },
            { ad: "Koyun-Keçi Çiçeği", ihbariZorunlu: true, korumaKm: 3, gozetimKm: 10, pikAylar: [1, 2, 11, 12] },
            { ad: "Bruselloz (Melitensis)", ihbariZorunlu: true, korumaKm: 0, gozetimKm: 5, pikAylar: [2, 3, 4] },
            { ad: "Enterotoksemi (Çelerme)", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [3, 4, 5] },
            { ad: "Agalaksi (Süt Kesen)", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [4, 5, 6] }
        ]
    },
    kanatli: {
        etiket: "Kümes Hayvanları (Kanatlı)",
        hastaliklar: [
            { ad: "Kuş Gribi (Avian Influenza)", ihbariZorunlu: true, korumaKm: 3, gozetimKm: 10, pikAylar: [1, 2, 11, 12] },
            { ad: "Newcastle (Yalancı Veba)", ihbariZorunlu: true, korumaKm: 3, gozetimKm: 10, pikAylar: [3, 4, 10, 11] },
            { ad: "Gumboro (IBD)", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [5, 6, 7] },
            { ad: "İnfeksiyöz Bronşit (IB)", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [1, 2, 12] },
            { ad: "Koksidiyoz", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [4, 5, 6, 9] },
            { ad: "Mycoplasmosis (CRD)", ihbariZorunlu: false, korumaKm: 0, gozetimKm: 0, pikAylar: [10, 11, 12, 1] }
        ]
    }
};

// 2. 81 İl Merkez Koordinatları ve 973 İlçe Tam Listesi
const TURKIYE_81_IL_973_ILCE = {
    "Adana": { lat: 37.0000, lng: 35.3213, ilceler: ["Aladağ", "Ceyhan", "Çukurova", "Feke", "İmamoğlu", "Karaisalı", "Karataş", "Kozan", "Pozantı", "Saimbeyli", "Sarıçam", "Seyhan", "Tufanbeyli", "Yumurtalık", "Yüreğir"] },
    "Adıyaman": { lat: 37.7648, lng: 38.2786, ilceler: ["Besni", "Çelikhan", "Gerger", "Gölbaşı", "Kahta", "Merkez", "Samsat", "Sincik", "Tut"] },
    "Afyonkarahisar": { lat: 38.7507, lng: 30.5567, ilceler: ["Başmakçı", "Bayat", "Bolvadin", "Çay", "Çobanlar", "Dazkırı", "Dinar", "Emirdağ", "Evciler", "Hocalar", "İhsaniye", "İscehisar", "Kızılören", "Merkez", "Sandıklı", "Sinanpaşa", "Sultandağı", "Şuhut"] },
    "Ağrı": { lat: 39.7191, lng: 43.0503, ilceler: ["Diyadin", "Doğubayazıt", "Eleşkirt", "Hamur", "Merkez", "Patnos", "Taşlıçay", "Tutak"] },
    "Aksaray": { lat: 38.3687, lng: 34.0370, ilceler: ["Ağaçören", "Eskil", "Gülağaç", "Güzelyurt", "Merkez", "Ortaköy", "Sarıyahşi", "Sultanhanı"] },
    "Amasya": { lat: 40.6499, lng: 35.8353, ilceler: ["Göynücek", "Gümüşhacıköy", "Hamamözü", "Merkez", "Merzifon", "Suluova", "Taşova"] },
    "Ankara": { lat: 39.9334, lng: 32.8597, ilceler: ["Akyurt", "Altındağ", "Ayaş", "Bala", "Beypazarı", "Çamlıdere", "Çankaya", "Çubuk", "Elmadağ", "Etimesgut", "Evren", "Gölbaşı", "Güdül", "Haymana", "Kahramankazan", "Kalecik", "Keçiören", "Kızılcahamam", "Mamak", "Nallıhan", "Polatlı", "Pursaklar", "Sincan", "Şereflikoçhisar", "Yenimahalle"] },
    "Antalya": { lat: 36.8969, lng: 30.7133, ilceler: ["Akseki", "Aksu", "Alanya", "Demre", "Döşemealtı", "Elmalı", "Finike", "Gazipaşa", "Gündoğmuş", "İbradı", "Kaş", "Kemer", "Kepez", "Konyaaltı", "Korkuteli", "Kumluca", "Manavgat", "Muratpaşa", "Serik"] },
    "Ardahan": { lat: 41.1105, lng: 42.7022, ilceler: ["Çıldır", "Damal", "Göle", "Hanak", "Merkez", "Posof"] },
    "Artvin": { lat: 41.1828, lng: 41.8183, ilceler: ["Ardanuç", "Arhavi", "Borçka", "Hopa", "Kemalpaşa", "Merkez", "Murgul", "Şavşat", "Yusufeli"] },
    "Aydın": { lat: 37.8560, lng: 27.8416, ilceler: ["Bozdoğan", "Buharkent", "Çine", "Didim", "Efeler", "Germencik", "İncirliova", "Karacasu", "Karpuzlu", "Koçarlı", "Köşk", "Kuşadası", "Kuyucak", "Nazilli", "Söke", "Sultanhisar", "Yenipazar"] },
    "Balıkesir": { lat: 39.6484, lng: 27.8826, ilceler: ["Altıeylül", "Ayvalık", "Balya", "Bandırma", "Bigadiç", "Burhaniye", "Dursunbey", "Edremit", "Erdek", "Gömeç", "Gönen", "Havran", "İvrindi", "Karesi", "Kepsut", "Manyas", "Marmara", "Savaştepe", "Sındırgı", "Susurluk"] },
    "Bartın": { lat: 41.6344, lng: 32.3375, ilceler: ["Amasra", "Kurucaşile", "Merkez", "Ulus"] },
    "Batman": { lat: 37.8812, lng: 41.1351, ilceler: ["Beşiri", "Gercüş", "Hasankeyf", "Kozluk", "Merkez", "Sason"] },
    "Bayburt": { lat: 40.2552, lng: 40.2249, ilceler: ["Aydıntepe", "Demirözü", "Merkez"] },
    "Bilecik": { lat: 40.1451, lng: 29.9799, ilceler: ["Bozüyük", "Gölpazarı", "İnhisar", "Merkez", "Osmaneli", "Pazaryeri", "Söğüt", "Yenipazar"] },
    "Bingöl": { lat: 38.8855, lng: 40.4966, ilceler: ["Adaklı", "Genç", "Karlıova", "Kiğı", "Merkez", "Solhan", "Yayladere", "Yedisu"] },
    "Bitlis": { lat: 38.4006, lng: 42.1095, ilceler: ["Adilcevaz", "Ahlat", "Güroymak", "Hizan", "Merkez", "Mutki", "Tatvan"] },
    "Bolu": { lat: 40.7392, lng: 31.6089, ilceler: ["Dörtdivan", "Gerede", "Göynük", "Kıbrıscık", "Mengen", "Merkez", "Mudurnu", "Seben", "Yeniçağa"] },
    "Burdur": { lat: 37.7203, lng: 30.2908, ilceler: ["Ağlasun", "Altınyayla", "Bucak", "Çavdır", "Çeltikçi", "Gölhisar", "Karamanlı", "Kemer", "Merkez", "Tefenni", "Yeşilova"] },
    "Bursa": { lat: 40.1885, lng: 29.0610, ilceler: ["Büyükorhan", "Gemlik", "Gürsu", "Harmancık", "İnegöl", "İznik", "Karacabey", "Keles", "Kestel", "Mudanya", "Mustafakemalpaşa", "Nilüfer", "Orhaneli", "Orhangazi", "Osmangazi", "Yenişehir", "Yıldırım"] },
    "Çanakkale": { lat: 40.1553, lng: 26.4142, ilceler: ["Ayvacık", "Bayramiç", "Biga", "Bozcaada", "Çan", "Eceabat", "Ezine", "Gelibolu", "Gökçeada", "Lapseki", "Merkez", "Yenice"] },
    "Çankırı": { lat: 40.6013, lng: 33.6134, ilceler: ["Atkaracalar", "Bayramören", "Çerkeş", "Eldivan", "Ilgaz", "Kızılırmak", "Korgun", "Kurşunlu", "Merkez", "Orta", "Şabanözü", "Yapraklı"] },
    "Çorum": { lat: 40.5506, lng: 34.9556, ilceler: ["Alaca", "Bayat", "Boğazkale", "Dodurga", "İskilip", "Kargı", "Laçin", "Mecitözü", "Merkez", "Oğuzlar", "Ortaköy", "Osmancık", "Sungurlu", "Uğurludağ"] },
    "Denizli": { lat: 37.7765, lng: 29.0864, ilceler: ["Acıpayam", "Babadağ", "Baklan", "Bekilli", "Beyağaç", "Bozkurt", "Buldan", "Çal", "Çameli", "Çardak", "Çivril", "Güney", "Honaz", "Kale", "Merkezefendi", "Pamukkale", "Sarayköy", "Serinhisar", "Tavas"] },
    "Diyarbakır": { lat: 37.9144, lng: 40.2306, ilceler: ["Bağlar", "Bismil", "Çermik", "Çınar", "Çüngüş", "Dicle", "Eğil", "Ergani", "Hani", "Hazro", "Kayapınar", "Kocaköy", "Kulp", "Lice", "Silvan", "Sur", "Yenişehir"] },
    "Düzce": { lat: 40.8438, lng: 31.1565, ilceler: ["Akçakoca", "Cumayeri", "Çilimli", "Gölyaka", "Gümüşova", "Kaynaşlı", "Merkez", "Yığılca"] },
    "Edirne": { lat: 41.6818, lng: 26.5623, ilceler: ["Enez", "Havsa", "İpsala", "Keşan", "Lalapaşa", "Meriç", "Merkez", "Süloğlu", "Uzunköprü"] },
    "Elazığ": { lat: 38.6810, lng: 39.2264, ilceler: ["Ağın", "Alacakaya", "Arıcak", "Baskil", "Karakoçan", "Keban", "Kovancılar", "Maden", "Merkez", "Palu", "Sivrice"] },
    "Erzincan": { lat: 39.7500, lng: 39.5000, ilceler: ["Çayırlı", "İliç", "Kemah", "Kemaliye", "Merkez", "Otlukbeli", "Refahiye", "Tercan", "Üzümlü"] },
    "Erzurum": { lat: 39.9000, lng: 41.2700, ilceler: ["Aşkale", "Aziziye", "Çat", "Hınıs", "Horasan", "İspir", "Karaçoban", "Karayazı", "Köprüköy", "Narman", "Oltu", "Olur", "Palandöken", "Pasinler", "Pazaryolu", "Şenkaya", "Tekman", "Tortum", "Uzundere", "Yakutiye"] },
    "Eskişehir": { lat: 39.7767, lng: 30.5206, ilceler: ["Alpu", "Beylikova", "Çifteler", "Günyüzü", "Han", "İnönü", "Mahmudiye", "Mihalgazi", "Mihalıççık", "Odunpazarı", "Sarıcakaya", "Seyitgazi", "Sivrihisar", "Tepebaşı"] },
    "Gaziantep": { lat: 37.0662, lng: 37.3833, ilceler: ["Araban", "İslahiye", "Karkamış", "Nizip", "Nurdağı", "Oğuzeli", "Şahinbey", "Şehitkamil", "Yavuzeli"] },
    "Giresun": { lat: 40.9128, lng: 38.3895, ilceler: ["Alucra", "Bulancak", "Çamoluk", "Çanakçı", "Dereli", "Doğankent", "Espiye", "Eynesil", "Görele", "Güce", "Keşap", "Merkez", "Piraziz", "Şebinkarahisar", "Tirebolu", "Yağlıdere"] },
    "Gümüşhane": { lat: 40.4386, lng: 39.5086, ilceler: ["Kelkit", "Köse", "Kürtün", "Merkez", "Şiran", "Torul"] },
    "Hakkari": { lat: 37.5833, lng: 43.7333, ilceler: ["Çukurca", "Derecik", "Merkez", "Şemdinli", "Yüksekova"] },
    "Hatay": { lat: 36.4018, lng: 36.3498, ilceler: ["Altınözü", "Antakya", "Arsuz", "Belen", "Defne", "Dörtyol", "Erzin", "Hassa", "İskenderun", "Kırıkhan", "Kumlu", "Payas", "Reyhanlı", "Samandağ", "Yayladağı"] },
    "Iğdır": { lat: 39.9167, lng: 44.0333, ilceler: ["Aralık", "Karakoyunlu", "Merkez", "Tuzluca"] },
    "Isparta": { lat: 37.7648, lng: 30.5566, ilceler: ["Aksu", "Atabey", "Eğirdir", "Gelendost", "Gönen", "Keçiborlu", "Merkez", "Senirkent", "Sütçüler", "Şarkikaraağaç", "Uluborlu", "Yalvaç", "Yenişarbademli"] },
    "İstanbul": { lat: 41.0082, lng: 28.9784, ilceler: ["Adalar", "Arnavutköy", "Ataşehir", "Avcılar", "Bağcılar", "Bahçelievler", "Bakırköy", "Başakşehir", "Bayrampaşa", "Beşiktaş", "Beykoz", "Beylikdüzü", "Beyoğlu", "Büyükçekmece", "Çatalca", "Çekmeköy", "Esenler", "Esenyurt", "Eyüpsultan", "Fatih", "Gaziosmanpaşa", "Güngören", "Kadıköy", "Kağıthane", "Kartal", "Küçükçekmece", "Maltepe", "Pendik", "Sancaktepe", "Sarıyer", "Silivri", "Sultanbeyli", "Sultangazi", "Şile", "Şişli", "Tuzla", "Ümraniye", "Üsküdar", "Zeytinburnu"] },
    "İzmir": { lat: 38.4192, lng: 27.1287, ilceler: ["Aliağa", "Balçova", "Bayındır", "Bayraklı", "Bergama", "Beydağ", "Bornova", "Buca", "Çeşme", "Çiğli", "Dikili", "Foça", "Gaziemir", "Güzelbahçe", "Karabağlar", "Karaburun", "Karşıyaka", "Kemalpaşa", "Kınık", "Kiraz", "Konak", "Menderes", "Menemen", "Narlıdere", "Ödemiş", "Seferihisar", "Selçuk", "Tire", "Torbalı", "Urla"] },
    "Kahramanmaraş": { lat: 37.5858, lng: 36.9371, ilceler: ["Afşin", "Andırın", "Çağlayancerit", "Dulkadiroğlu", "Ekinözü", "Elbistan", "Göksun", "Nurhak", "Onikişubat", "Pazarcık", "Türkoğlu"] },
    "Karabük": { lat: 41.2061, lng: 32.6204, ilceler: ["Eflani", "Eskipazar", "Merkez", "Ovacık", "Safranbolu", "Yenice"] },
    "Karaman": { lat: 37.1759, lng: 33.2287, ilceler: ["Ayrancı", "Başyayla", "Ermenek", "Kazımkarabekir", "Merkez", "Sarıveliler"] },
    "Kars": { lat: 40.6167, lng: 43.1000, ilceler: ["Akyaka", "Arpaçay", "Digor", "Kağızman", "Merkez", "Sarıkamış", "Selim", "Susuz"] },
    "Kastamonu": { lat: 41.3887, lng: 33.7827, ilceler: ["Abana", "Ağlı", "Araç", "Azdavay", "Bozkurt", "Cide", "Çatalzeytin", "Daday", "Devrekani", "Doğanyurt", "Hanönü", "İhsangazi", "İnebolu", "Küre", "Merkez", "Pınarbaşı", "Seydiler", "Şenpazar", "Taşköprü", "Tosya"] },
    "Kayseri": { lat: 38.7312, lng: 35.4787, ilceler: ["Akkışla", "Bünyan", "Develi", "Felahiye", "Hacılar", "İncesu", "Kocasinan", "Melikgazi", "Özvatan", "Pınarbaşı", "Sarıoğlan", "Sarız", "Talas", "Tomarza", "Yahyalı", "Yeşilhisar"] },
    "Kırıkkale": { lat: 39.8468, lng: 33.5153, ilceler: ["Bahşılı", "Balışeyh", "Çelebi", "Delice", "Karakeçili", "Keskin", "Merkez", "Sulakyurt", "Yahşihan"] },
    "Kırklareli": { lat: 41.7333, lng: 27.2167, ilceler: ["Babaeski", "Demirköy", "Kofçaz", "Lüleburgaz", "Merkez", "Pehlivanköy", "Pınarhisar", "Vize"] },
    "Kırşehir": { lat: 39.1425, lng: 34.1709, ilceler: ["Akçakent", "Akpınar", "Boztepe", "Çiçekdağı", "Kaman", "Merkez", "Mucur"] },
    "Kilis": { lat: 36.7184, lng: 37.1212, ilceler: ["Elbeyli", "Merkez", "Musabeyli", "Polateli"] },
    "Kocaeli": { lat: 40.8533, lng: 29.8815, ilceler: ["Başiskele", "Çayırova", "Darıca", "Derince", "Dilovası", "Gebze", "Gölcük", "İzmit", "Kandıra", "Karamürsel", "Kartepe", "Körfez"] },
    "Konya": { lat: 37.8667, lng: 32.4833, ilceler: ["Ahırlı", "Akören", "Akşehir", "Altınekin", "Beyşehir", "Bozkır", "Cihanbeyli", "Çeltik", "Çumra", "Derbent", "Derebucak", "Doğanhisar", "Emirgazi", "Ereğli", "Güneysınır", "Hadim", "Halkapınar", "Hüyük", "Ilgın", "Kadınhanı", "Karapınar", "Karatay", "Kulu", "Meram", "Sarayönü", "Selçuklu", "Seydişehir", "Taşkent", "Tuzlukçu", "Yalıhüyük", "Yunak"] },
    "Kütahya": { lat: 39.4167, lng: 29.9833, ilceler: ["Altıntaş", "Aslanapa", "Çavdarhisar", "Domaniç", "Dumlupınar", "Emet", "Gediz", "Hisarcık", "Merkez", "Pazarlar", "Simav", "Şaphane", "Tavşanlı"] },
    "Malatya": { lat: 38.3552, lng: 38.3095, ilceler: ["Akçadağ", "Arapgir", "Arguvan", "Battalgazi", "Darende", "Doğanşehir", "Doğanyol", "Hekimhan", "Kale", "Kuluncak", "Pütürge", "Yazıhan", "Yeşilyurt"] },
    "Manisa": { lat: 38.6191, lng: 27.4289, ilceler: ["Ahmetli", "Akhisar", "Alaşehir", "Demirci", "Gölmarmara", "Gördes", "Kırkağaç", "Köprübaşı", "Kula", "Salihli", "Sarıgöl", "Saruhanlı", "Selendi", "Soma", "Şehzadeler", "Turgutlu", "Yunusemre"] },
    "Mardin": { lat: 37.3212, lng: 40.7245, ilceler: ["Artuklu", "Dargeçit", "Derik", "Kızıltepe", "Mazıdağı", "Midyat", "Nusaybin", "Ömerli", "Savur", "Yeşilli"] },
    "Mersin": { lat: 36.8000, lng: 34.6333, ilceler: ["Akdeniz", "Anamur", "Aydıncık", "Bozyazı", "Çamlıyayla", "Erdemli", "Gülnar", "Mezitli", "Mut", "Silifke", "Tarsus", "Toroslar", "Yenişehir"] },
    "Muğla": { lat: 37.2153, lng: 28.3636, ilceler: ["Bodrum", "Dalaman", "Datça", "Fethiye", "Kavaklıdere", "Köyceğiz", "Marmaris", "Menteşe", "Milas", "Ortaca", "Seydikemer", "Ula", "Yatağan"] },
    "Muş": { lat: 38.9462, lng: 41.7539, ilceler: ["Bulanık", "Hasköy", "Korkut", "Malazgirt", "Merkez", "Varto"] },
    "Nevşehir": { lat: 38.6939, lng: 34.6857, ilceler: ["Acıgöl", "Avanos", "Derinkuyu", "Gülşehir", "Hacıbektaş", "Kozaklı", "Merkez", "Ürgüp"] },
    "Niğde": { lat: 37.9667, lng: 34.6833, ilceler: ["Altunhisar", "Bor", "Çamardı", "Çiftlik", "Merkez", "Ulukışla"] },
    "Ordu": { lat: 40.9839, lng: 37.8764, ilceler: ["Akkuş", "Altınordu", "Aybastı", "Çamaş", "Çatalpınar", "Çaybaşı", "Fatsa", "Gölköy", "Gülyalı", "Gürgentepe", "İkizce", "Kabadüz", "Kabataş", "Korgan", "Kumru", "Mesudiye", "Perşembe", "Ulubey", "Ünye"] },
    "Osmaniye": { lat: 37.0742, lng: 36.2478, ilceler: ["Bahçe", "Düziçi", "Hasanbeyli", "Kadirli", "Merkez", "Sumbas", "Toprakkale"] },
    "Rize": { lat: 41.0201, lng: 40.5234, ilceler: ["Ardeşen", "Çamlıhemşin", "Çayeli", "Derepazarı", "Fındıklı", "Güneysu", "Hemşin", "İkizdere", "İyidere", "Kalkandere", "Merkez", "Pazar"] },
    "Sakarya": { lat: 40.7569, lng: 30.3783, ilceler: ["Adapazarı", "Akyazı", "Arifiye", "Erenler", "Ferizli", "Geyve", "Hendek", "Karapürçek", "Karasu", "Kaynarca", "Kocaali", "Pamukova", "Sapanca", "Serdivan", "Söğütlü", "Taraklı"] },
    "Samsun": { lat: 41.2928, lng: 36.3313, ilceler: ["19 Mayıs", "Alaçam", "Asarcık", "Atakum", "Ayvacık", "Bafra", "Canik", "Çarşamba", "Havza", "İlkadım", "Kavak", "Ladik", "Salıpazarı", "Tekkeköy", "Terme", "Vezirköprü", "Yakakent"] },
    "Siirt": { lat: 37.9333, lng: 41.9500, ilceler: ["Baykan", "Eruh", "Kurtalan", "Merkez", "Pervari", "Şirvan", "Tillo"] },
    "Sinop": { lat: 42.0231, lng: 35.1531, ilceler: ["Ayancık", "Boyabat", "Dikmen", "Durağan", "Erfelek", "Gerze", "Merkez", "Saraydüzü", "Türkeli"] },
    "Sivas": { lat: 39.7477, lng: 37.0179, ilceler: ["Akıncılar", "Altınyayla", "Divriği", "Doğanşar", "Gemerek", "Gölova", "Gürün", "Hafik", "İmranlı", "Kangal", "Koyulhisar", "Merkez", "Suşehri", "Şarkışla", "Ulaş", "Yıldızeli", "Zara"] },
    "Şanlıurfa": { lat: 37.1591, lng: 38.7969, ilceler: ["Akçakale", "Birecik", "Bozova", "Ceylanpınar", "Eyyübiye", "Halfeti", "Haliliye", "Harran", "Hilvan", "Karaköprü", "Siverek", "Suruç", "Viranşehir"] },
    "Şırnak": { lat: 37.5164, lng: 42.4611, ilceler: ["Beytüşşebap", "Cizre", "Güçlükonak", "İdil", "Merkez", "Silopi", "Uludere"] },
    "Tekirdağ": { lat: 40.9833, lng: 27.5167, ilceler: ["Çerkezköy", "Çorlu", "Ergene", "Hayrabolu", "Kapaklı", "Malkara", "Marmaraereğlisi", "Muratlı", "Saray", "Süleymanpaşa", "Şarköy"] },
    "Tokat": { lat: 40.3167, lng: 36.5500, ilceler: ["Almus", "Artova", "Başçiftlik", "Erbaa", "Merkez", "Niksar", "Pazar", "Reşadiye", "Sulusaray", "Turhal", "Yeşilyurt", "Zile"] },
    "Trabzon": { lat: 41.0015, lng: 39.7178, ilceler: ["Akçaabat", "Araklı", "Arsin", "Beşikdüzü", "Çarşıbaşı", "Çaykara", "Dernekpazarı", "Düzköy", "Hayrat", "Köprübaşı", "Maçka", "Of", "Ortahisar", "Sürmene", "Şalpazarı", "Tonya", "Vakfıkebir", "Yomra"] },
    "Tunceli": { lat: 39.1079, lng: 39.5401, ilceler: ["Çemişgezek", "Hozat", "Mazgirt", "Merkez", "Nazımiye", "Ovacık", "Pertek", "Pülümür"] },
    "Uşak": { lat: 38.6823, lng: 29.4082, ilceler: ["Banaz", "Eşme", "Karahallı", "Merkez", "Sivaslı", "Ulubey"] },
    "Van": { lat: 38.4891, lng: 43.4089, ilceler: ["Bahçesaray", "Başkale", "Çaldıran", "Çatak", "Edremit", "Erciş", "Gevaş", "Gürpınar", "İpekyolu", "Muradiye", "Özalp", "Saray", "Tuşba"] },
    "Yalova": { lat: 40.6500, lng: 29.2667, ilceler: ["Altınova", "Armutlu", "Çınarcık", "Çiftlikköy", "Merkez", "Termal"] },
    "Yozgat": { lat: 39.8181, lng: 34.8147, ilceler: ["Akdağmadeni", "Aydıncık", "Boğazlıyan", "Çandır", "Çayıralan", "Çekerek", "Kadışehri", "Merkez", "Saraykent", "Sarıkaya", "Sorgun", "Şefaatli", "Yenifakılı", "Yerköy"] },
    "Zonguldak": { lat: 41.4564, lng: 31.7987, ilceler: ["Alaplı", "Çaycuma", "Devrek", "Ereğli", "Gökçebey", "Kilimli", "Kozlu", "Merkez"] }
};

// 3. 81 İl & 973 İlçe İçin Başlangıç Bölgesel Epidemiyoloji Veri Üreteci
function bolgeselGisVerisiOlustur() {
    const kayitli = localStorage.getItem("biyoGisSahaVerileri_v2");
    if (kayitli) {
        try {
            const parsed = JSON.parse(kayitli);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) { }
    }

    const hekimler = [
        "Dr. Ahmet Yılmaz", "Dr. Zeynep Kaya", "Dr. Caner Demir", "Dr. Elif Şahin",
        "Dr. Murat Öz", "Dr. Burak Tekin", "Dr. Selin Arslan", "Dr. Hakan Yıldız",
        "Dr. Emre Karaca", "Dr. Deniz Aydın", "Dr. Seda Öztürk", "Dr. Yusuf Demir"
    ];

    const turler = ["buyukbas", "kucukbas", "kanatli"];
    const veriler = [];
    const iller = Object.keys(TURKIYE_81_IL_973_ILCE);

    iller.forEach((ilAdi, ilIdx) => {
        const ilBilgi = TURKIYE_81_IL_973_ILCE[ilAdi];
        ilBilgi.ilceler.forEach((ilceAdi, ilceIdx) => {
            // 973 ilçenin tamamına dengeli şekilde dağılmış epidemiyolojik kayıtlar
            const hash = (ilIdx * 17 + ilceIdx * 31) % 100;
            if (hash < 45 || ilceIdx === 0) {
                const tur = turler[(ilIdx + ilceIdx) % turler.length];
                const hastalikListesi = BIYO_HASTALIK_VERITABANI[tur].hastaliklar;
                const hastalikObj = hastalikListesi[(ilIdx + ilceIdx * 3) % hastalikListesi.length];
                const pikAy = hastalikObj.pikAylar[(ilIdx + ilceIdx) % hastalikObj.pikAylar.length];

                // İlçe koordinatını il merkezi etrafında deterministik dağıt
                const aci = ((ilceIdx + 1) * 137.5) * (Math.PI / 180);
                const yaricap = 0.08 + ((ilceIdx % 6) * 0.055);
                const lat = Number((ilBilgi.lat + Math.sin(aci) * yaricap * 0.72).toFixed(4));
                const lng = Number((ilBilgi.lng + Math.cos(aci) * yaricap).toFixed(4));

                const hayvanSayisi = tur === "kanatli"
                    ? 800 + ((hash * 85) % 4200)
                    : 35 + ((hash * 11) % 340);

                veriler.push({
                    id: `VAKA-${String(ilIdx + 1).padStart(2, "0")}${String(ilceIdx + 1).padStart(2, "0")}`,
                    bildiren: hekimler[(ilIdx + ilceIdx) % hekimler.length],
                    il: ilAdi,
                    ilce: ilceAdi,
                    tur: tur,
                    hastalik: hastalikObj.ad,
                    ihbariZorunlu: hastalikObj.ihbariZorunlu,
                    korumaKm: hastalikObj.korumaKm,
                    gozetimKm: hastalikObj.gozetimKm,
                    hayvanSayisi: hayvanSayisi,
                    ay: pikAy,
                    lat: lat,
                    lng: lng,
                    kullaniciGirisi: false
                });
            }
        });
    });

    return veriler;
}/* =========================================================
   4. 81 İL HAYVAN POPÜLASYONU VE İNSİDANS (‰) HESAPLAMA MOTORU
   ========================================================= */
const IL_HAYVAN_POPULASYON_VERISI = {
    "Konya": { buyukbas: 950000, kucukbas: 2850000, kanatli: 14500000 },
    "Erzurum": { buyukbas: 840000, kucukbas: 1420000, kanatli: 650000 },
    "İzmir": { buyukbas: 810000, kucukbas: 980000, kanatli: 28000000 },
    "Balıkesir": { buyukbas: 580000, kucukbas: 1350000, kanatli: 42000000 },
    "Kars": { buyukbas: 620000, kucukbas: 780000, kanatli: 480000 },
    "Diyarbakır": { buyukbas: 590000, kucukbas: 2150000, kanatli: 1900000 },
    "Ağrı": { buyukbas: 470000, kucukbas: 1480000, kanatli: 410000 },
    "Ankara": { buyukbas: 490000, kucukbas: 1620000, kanatli: 16500000 },
    "Aydın": { buyukbas: 440000, kucukbas: 490000, kanatli: 3200000 },
    "Afyonkarahisar": { buyukbas: 455000, kucukbas: 1210000, kanatli: 24000000 },
    "Sivas": { buyukbas: 430000, kucukbas: 1090000, kanatli: 890000 },
    "Samsun": { buyukbas: 415000, kucukbas: 360000, kanatli: 9800000 },
    "Şanlıurfa": { buyukbas: 360000, kucukbas: 2650000, kanatli: 2100000 },
    "Van": { buyukbas: 230000, kucukbas: 3350000, kanatli: 720000 },
    "Manisa": { buyukbas: 310000, kucukbas: 920000, kanatli: 48000000 },
    "Sakarya": { buyukbas: 215000, kucukbas: 145000, kanatli: 36000000 },
    "Bolu": { buyukbas: 165000, kucukbas: 130000, kanatli: 41000000 },
    "Amasya": { buyukbas: 210000, kucukbas: 320000, kanatli: 3400000 },
    "Aksaray": { buyukbas: 295000, kucukbas: 840000, kanatli: 1150000 },
    "Bursa": { buyukbas: 260000, kucukbas: 640000, kanatli: 19500000 }
};

function ilPopulasyonuGetir(ilAdi, tur = "TUMU") {
    const ilBilgi = TURKIYE_81_IL_973_ILCE[ilAdi];
    const ilceSayisi = ilBilgi ? ilBilgi.ilceler.length : 10;

    // Özel tanımlı büyük hayvancılık illeri dışındakiler için ilçe yoğunluğuna göre gerçekçi baz popülasyon
    const baz = IL_HAYVAN_POPULASYON_VERISI[ilAdi] || {
        buyukbas: ilceSayisi * 19500,
        kucukbas: ilceSayisi * 46000,
        kanatli: ilceSayisi * 380000
    };

    if (tur === "buyukbas") return baz.buyukbas;
    if (tur === "kucukbas") return baz.kucukbas;
    if (tur === "kanatli") return baz.kanatli;
    return baz.buyukbas + baz.kucukbas + baz.kanatli;
}

function insidansHesapla(etkilenenHayvan, ilAdi, tur = "TUMU") {
    const toplamVarlik = ilPopulasyonuGetir(ilAdi, tur);
    if (!toplamVarlik || toplamVarlik <= 0) return 0;
    return Number(((etkilenenHayvan / toplamVarlik) * 1000).toFixed(2));
}// JavaScript source code
