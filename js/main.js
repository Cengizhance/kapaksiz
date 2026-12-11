// =========================================================
// Kapaksız - tüm sayfalarda ortak çalışan kodlar
//
// Bölümler:
// 1. Mobil menü              (Ders 7)
// 2. Karanlık mod            (Ders 8)
// 3. Veri yardımcıları       (Ders 9-10)
// 4. Kitap kartı (paket)     (Ders 10)
// 5. Pasaport kayıtları      (Ders 12)
//
// Bu dosya her sayfanın en sonunda yüklenir. O anda HTML'in
// tamamı hazır olduğu için öğeleri hemen bulabiliriz.
// Sayfaya özel dosyalar (anasayfa.js, randevu.js) bu dosyadan
// SONRA yüklenir ve buradaki fonksiyonları kullanır.
//
// Güvenlik kuralı: Dışarıdan gelen hiçbir metin innerHTML ile
// sayfaya yazılmaz, her zaman textContent kullanılır.
// =========================================================


// ---------------------------------------------------------
// 1. Mobil menü
// ---------------------------------------------------------

// querySelector: CSS seçicisiyle sayfadaki İLK eşleşen öğeyi bulur.
// const: Bu değişkene bir daha başka bir değer atanmayacak.
const menuDugmesi = document.querySelector(".menu-dugmesi");
const anaMenu = document.querySelector("#ana-menu");
const menuBaglantilari = document.querySelectorAll(".ana-menu a");  // querySelectorAll: HEPSİNİ bulur

// Menüyü açan ya da kapatan tek bir fonksiyon.
// acikMi true ise açar, false ise kapatır.
function menuyuAyarla(acikMi) {
  // classList.toggle(sinif, kosul): kosul true ise sınıfı ekler, false ise kaldırır.
  // CSS'teki .ana-menu.acik kuralı bu sınıf sayesinde devreye girer.
  anaMenu.classList.toggle("acik", acikMi);

  // Ekran okuyucu ve CSS (hamburger → X) için düğmenin durumunu güncelle.
  // setAttribute metin ister, bu yüzden true/false'u String ile metne çeviriyoruz.
  menuDugmesi.setAttribute("aria-expanded", String(acikMi));
  menuDugmesi.setAttribute("aria-label", acikMi ? "Menüyü kapat" : "Menüyü aç");
}

// Olay 1: click
// addEventListener(olayAdı, fonksiyon): O olay olduğunda fonksiyonu çalıştırır.
// HTML'e onclick yazmıyoruz; olaylar sadece burada bağlanıyor (ödev şartı).
menuDugmesi.addEventListener("click", function () {
  // Menü şu an açık mı? aria-expanded niteliğine bakarak öğreniyoruz.
  const suAnAcikMi = menuDugmesi.getAttribute("aria-expanded") === "true";
  menuyuAyarla(!suAnAcikMi);      // ! tersini alır: açıksa kapat, kapalıysa aç
});

// Olay 2: keydown
// Menü açıkken Esc tuşuna basılırsa menü kapanır ve odak düğmeye döner.
// Böylece klavye kullanan biri nerede kaldığını kaybetmez.
document.addEventListener("keydown", function (olay) {
  // olay: Tarayıcının verdiği bilgi nesnesi. olay.key basılan tuşun adı.
  if (olay.key === "Escape" && anaMenu.classList.contains("acik")) {
    menuyuAyarla(false);
    menuDugmesi.focus();
  }
});

// Menüdeki bir bağlantıya tıklanınca menü kapansın.
// forEach: Listedeki her öğe için aynı işi yapar.
menuBaglantilari.forEach(function (baglanti) {
  baglanti.addEventListener("click", function () {
    menuyuAyarla(false);
  });
});


// ---------------------------------------------------------
// 2. Karanlık mod
// ---------------------------------------------------------

// localStorage'daki anahtarın adı. Tek yerde tutuyoruz ki yazım hatası olmasın.
// Büyük harfle yazmak "bu değer hiç değişmeyen bir ayar" demenin yaygın yoludur.
const TEMA_ANAHTARI = "kapaksiz-tema";
const temaDugmesi = document.querySelector(".tema-dugmesi");

// Verilen temayı sayfaya uygular ve düğmeyi buna göre günceller.
// tema: "karanlik" ya da "acik" (ya da hiç kayıt yoksa null)
function temayiUygula(tema) {
  const karanlikMi = tema === "karanlik";

  // CSS'teki :root[data-tema="karanlik"] kuralı bu nitelik sayesinde devreye girer.
  if (karanlikMi) {
    document.documentElement.setAttribute("data-tema", "karanlik");
  } else {
    document.documentElement.removeAttribute("data-tema");
  }

  // Düğme, tıklayınca ne olacağını göstersin: karanlıktayken güneş, aydınlıktayken ay.
  temaDugmesi.textContent = karanlikMi ? "☀️" : "🌙";
  temaDugmesi.setAttribute("aria-label", karanlikMi ? "Açık moda geç" : "Karanlık moda geç");
  // aria-pressed: Ekran okuyucuya "bu düğme şu an basılı (açık)" bilgisini verir.
  temaDugmesi.setAttribute("aria-pressed", String(karanlikMi));
}

// Sayfa açılınca kayıtlı tercihi uygula. localStorage.getItem, kayıt yoksa null döndürür.
// (tema.js, <html>'e niteliği zaten eklemişti; burada düğmenin simgesini de ayarlıyoruz.)
temayiUygula(localStorage.getItem(TEMA_ANAHTARI));

temaDugmesi.addEventListener("click", function () {
  const suAnKaranlikMi = document.documentElement.getAttribute("data-tema") === "karanlik";
  const yeniTema = suAnKaranlikMi ? "acik" : "karanlik";

  temayiUygula(yeniTema);
  // localStorage.setItem(anahtar, değer): Tarayıcıya kalıcı olarak kaydeder.
  // Sekmeyi kapatıp yarın açsan da tercih hatırlanır.
  localStorage.setItem(TEMA_ANAHTARI, yeniTema);
});


// ---------------------------------------------------------
// 3. Veri yardımcıları
// ---------------------------------------------------------

// Kendi JSON dosyamızdaki ruh hallerini okur.
// async: Bu fonksiyonun içinde await kullanılabilir; fonksiyon bir Promise döndürür.
async function ruhHalleriniGetir() {
  // fetch: Bir adrese istek atar. await: Cevap gelene kadar bu satırda bekler,
  // ama tarayıcıyı dondurmaz; kullanıcı bu sırada sayfayı kullanmaya devam edebilir.
  const yanit = await fetch("data/moods.json");

  // fetch, dosya bulunamasa (404) bile hata fırlatmaz. Durumu kendimiz kontrol ederiz.
  // yanit.ok: Durum kodu 200-299 arasındaysa true.
  if (!yanit.ok) {
    throw new Error("Ruh halleri okunamadı (durum kodu " + yanit.status + ")");
  }

  // .json(): Gelen metni JavaScript dizisine/nesnesine çevirir. Bu da beklemek ister.
  return await yanit.json();
}

// Bir durum paragrafına mesaj yazar (yükleniyor, hata, bilgi).
// hataMi true ise CSS'teki .durum.hata kuralıyla kırmızı görünür.
// Mesaj boşsa CSS'teki .durum:empty kuralı paragrafı gizler.
function durumGoster(durumOgesi, metin, hataMi) {
  durumOgesi.textContent = metin;
  durumOgesi.classList.toggle("hata", Boolean(hataMi));
}

// Open Library adresleri. API anahtarı gerektirmez.
const API_ADRESI = "https://openlibrary.org/search.json";
const KAPAK_ADRESI = "https://covers.openlibrary.org/b/id/";

// Open Library'den bir konudaki kitapları çeker ve sadece işimize yarayanları döndürür.
// konu: moods.json'daki "konu" alanı, ör. "mystery"
async function kitaplariGetir(konu) {
  // encodeURIComponent: Konu adındaki boşluk gibi özel karakterleri adrese uygun hâle getirir.
  // fields: Sadece ihtiyacımız olan alanları ister; cevap küçük ve hızlı olur.
  const adres = API_ADRESI +
    "?subject=" + encodeURIComponent(konu) +
    "&fields=key,title,author_name,first_sentence,cover_i,first_publish_year" +
    "&limit=100";

  const yanit = await fetch(adres);
  if (!yanit.ok) {
    throw new Error("Open Library cevap vermedi (durum kodu " + yanit.status + ")");
  }
  const veri = await yanit.json();

  // veri.docs: Kitapların listesi.
  // map: Her ham kaydı bizim sade biçimimize çevirir; uygun olmayanlar null olur.
  // filter: null olanları atar. Sonuçta sadece oynanabilir kitaplar kalır.
  return veri.docs
    .map(kitabiDuzenle)
    .filter(function (kitap) {
      return kitap !== null;
    });
}

// API'den gelen tek bir kaydı kontrol eder ve sade bir nesneye çevirir.
// Kapağı ya da uygun bir ilk cümlesi olmayan kitap oyuna giremez → null.
function kitabiDuzenle(ham) {
  if (!ham.cover_i || !Array.isArray(ham.first_sentence)) {
    return null;
  }

  // first_sentence bir dizi; içinden ilk uygun olanı bul.
  const cumle = ham.first_sentence.find(ilkCumleUygunMu);
  if (!cumle) {
    return null;
  }

  return {
    anahtar: ham.key,                        // ör. "/works/OL472165W", her kitap için benzersiz
    baslik: ham.title,
    yazar: ham.author_name ? ham.author_name.join(", ") : "Bilinmeyen yazar",
    ilkCumle: cumle.trim(),
    kapakId: ham.cover_i,
    yil: ham.first_publish_year              // Bazı kayıtlarda yok; o zaman undefined olur
  };
}

// Türk yazarların kitapları Open Library'de var ama ilk cümleleri kayıtlı değil.
// Bu yüzden onları kendi dosyamızda (data/turk-kitaplari.json) gerçek Türkçe ilk
// cümleleriyle tutuyoruz. Kapakları yine Open Library'den geliyor.
// ruhHaliId: ör. "nostalji". O ruh haline uygun Türk kitaplarını döndürür.
async function turkKitaplariniGetir(ruhHaliId) {
  const yanit = await fetch("data/turk-kitaplari.json");
  if (!yanit.ok) {
    throw new Error("Türk kitapları okunamadı (durum kodu " + yanit.status + ")");
  }
  const kitaplar = await yanit.json();

  return kitaplar
    .filter(function (kitap) {
      return kitap.ruhHalleri.includes(ruhHaliId);
    })
    .map(function (kitap) {
      // dil: "tr" → Bu cümle zaten Türkçe; çevrilmesin, "Makine çevirisi" notu çıkmasın.
      // alintiMi: Bazı kitapların ilk cümlesini bulamadık; onlarda ilkCumle alanında
      // kitabın içinden bir alıntı var (JSON'da "tur": "alinti"). Kart bunu belirtecek.
      return {
        alintiMi: kitap.tur === "alinti",
        anahtar: kitap.anahtar,
        baslik: kitap.baslik,
        yazar: kitap.yazar,
        ilkCumle: kitap.ilkCumle,
        kapakId: kitap.kapakId,
        yil: kitap.yil,
        dil: "tr"
      };
    });
}

// Bazı ilk cümleler Felemenkçe, Almanca gibi başka dillerde geliyor.
// Basit bir kontrol: Sadece İngiliz alfabesi ve noktalama işaretleri olsun,
// uzunluğu makul olsun ve içinde en az 2 sık kullanılan İngilizce kelime geçsin.
const INGILIZCE_KELIMELER = /\b(the|and|of|to|was|he|she|it|i|that|is|his|her|had|with|for|on|in|a|my|you)\b/gi;

function ilkCumleUygunMu(cumle) {
  const sadeceLatin = /^[\x20-\x7E‘’“”–—…]+$/.test(cumle);
  const uzunlukUygun = cumle.length >= 20 && cumle.length <= 300;
  const eslesmeler = cumle.match(INGILIZCE_KELIMELER) || [];
  return sadeceLatin && uzunlukUygun && eslesmeler.length >= 2;
}

// Diziyi karıştırır (Fisher-Yates yöntemi). Her yüklemede farklı paketler gelsin diye.
// Sondan başa doğru her elemanı, kendisinden önceki rastgele bir elemanla yer değiştirir.
function karistir(dizi) {
  const kopya = dizi.slice();              // Asıl diziyi bozmamak için kopyası üzerinde çalış
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];   // İki elemanın yerini değiştir
  }
  return kopya;
}


// ---------------------------------------------------------
// Türkçe çeviri
// ---------------------------------------------------------
// Open Library'deki ilk cümleler neredeyse hep İngilizce. Türkçe ilk cümlesi olan
// kitap çok az. Bu yüzden İngilizce cümleleri MyMemory çeviri servisiyle Türkçeye
// çeviriyoruz. Bu servis de anahtarsız çalışıyor.
// Sınırı: Anahtarsız kullanımda günde yaklaşık 5000 karakter. Bunu idareli kullanmak için
// her çeviriyi localStorage'da saklıyoruz; aynı cümle bir daha çevrilmiyor.
const CEVIRI_ADRESI = "https://api.mymemory.translated.net/get";
const CEVIRI_ANAHTARI = "kapaksiz-ceviriler";

// Kayıtlı çevirileri okur. Biçimi: { "İngilizce cümle": "Türkçe çevirisi", ... }
function ceviriDeposunuOku() {
  try {
    return JSON.parse(localStorage.getItem(CEVIRI_ANAHTARI)) || {};
  } catch (hata) {
    return {};                             // Kayıt bozuksa boş depoyla başla
  }
}

// Servis bazen kesme işaretini &#39; gibi HTML kodlarıyla gönderiyor.
// innerHTML kullanmadan, bilinen birkaç kodu kendimiz düz karaktere çeviriyoruz.
function htmlKodlariniCoz(metin) {
  return metin
    .replaceAll("&#39;", "’")
    .replaceAll("&quot;", "\"")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

// Tek bir İngilizce cümleyi Türkçeye çevirir.
async function turkceyeCevir(metin) {
  // langpair=en|tr: İngilizceden Türkçeye
  const adres = CEVIRI_ADRESI + "?langpair=en|tr&q=" + encodeURIComponent(metin);

  const yanit = await fetch(adres);
  if (!yanit.ok) {
    throw new Error("Çeviri servisi cevap vermedi (durum kodu " + yanit.status + ")");
  }
  const veri = await yanit.json();

  // Servis, günlük sınır dolunca da 200 dönebiliyor; asıl durum cevabın içinde yazıyor.
  if (Number(veri.responseStatus) !== 200 || veri.quotaFinished) {
    throw new Error("Çeviri yapılamadı: " + veri.responseDetails);
  }
  return htmlKodlariniCoz(veri.responseData.translatedText.trim());
}

// Kitap listesindeki her kitaba ilkCumleTr alanını ekler.
// Çevrilemeyen kitapta bu alan olmaz; kart o zaman İngilizce aslını gösterir.
// Döndürdüğü sayı: Çevrilemeyen kitap sayısı.
async function kitaplariCevir(kitaplar) {
  const depo = ceviriDeposunuOku();
  let cevrilemeyen = 0;

  // Promise.all: Bütün çeviri isteklerini aynı anda başlatır, hepsi bitince devam eder.
  // Sırayla tek tek isteseydik 12 kitap için 12 kat beklerdik.
  await Promise.all(kitaplar.map(async function (kitap) {
    if (kitap.dil === "tr") {
      return;                              // Türk kitabı: Cümlesi zaten Türkçe
    }
    if (depo[kitap.ilkCumle]) {
      kitap.ilkCumleTr = depo[kitap.ilkCumle];   // Daha önce çevrilmiş: servise hiç gitme
      return;
    }
    try {
      kitap.ilkCumleTr = await turkceyeCevir(kitap.ilkCumle);
      depo[kitap.ilkCumle] = kitap.ilkCumleTr;
    } catch (hata) {
      cevrilemeyen++;
      console.error(hata);
    }
  }));

  // Depoyu bütün çeviriler bitince bir kez kaydediyoruz. Her istek kendi kaydetseydi
  // aynı anda biten istekler birbirinin kaydını ezebilirdi.
  localStorage.setItem(CEVIRI_ANAHTARI, JSON.stringify(depo));
  return cevrilemeyen;
}


// ---------------------------------------------------------
// 4. Kitap kartı (paket)
// ---------------------------------------------------------
// Üretilen yapı (CSS Bölüm 5'teki .kitap-karti kurallarıyla eşleşir):
// <article class="kitap-karti">
//   <div class="kart-ic">
//     <div class="kart-yuz kart-on" role="button" tabindex="0">  ilk cümle + etiketler </div>
//     <div class="kart-yuz kart-arka">  kapak + başlık + yazar + düğme </div>
//   </div>
// </article>

// Küçük yardımcı: Etiketi ve sınıfı verilen bir öğe oluşturur, isteğe bağlı metin yazar.
function ogeOlustur(etiket, sinif, metin) {
  const oge = document.createElement(etiket);
  if (sinif) {
    oge.classList.add(sinif);
  }
  if (metin) {
    oge.textContent = metin;               // textContent: Metin olduğu gibi yazılır, HTML olarak çalışmaz
  }
  return oge;
}

// kitap: kitabiDuzenle'nin döndürdüğü nesne
// etiketler: Ön yüzde gösterilecek küçük etiketler, ör. ["Yağmurlu bir akşam", 1937]
function kitapKartiOlustur(kitap, etiketler) {
  const kart = ogeOlustur("article", "kitap-karti");
  const ic = ogeOlustur("div", "kart-ic");

  // --- Ön yüz: Paket ---
  const on = ogeOlustur("div", "kart-yuz");
  on.classList.add("kart-on");
  // Ön yüz bir <div>, ama düğme gibi davranıyor. Klavyeyle de ulaşılabilsin diye:
  on.setAttribute("role", "button");       // Ekran okuyucu "düğme" desin
  on.setAttribute("tabindex", "0");        // Tab tuşuyla odaklanılabilsin
  // Türkçe çevirisi varsa onu, yoksa İngilizce aslını göster.
  const cevrildiMi = Boolean(kitap.ilkCumleTr);
  // Bazı cümleler (ve çevirileri) kendi tırnaklarıyla geliyor. Biz de tırnak eklediğimiz
  // için ""…"" gibi çift tırnak çıkmasın: Baştaki ve sondaki tırnakları atıyoruz.
  // Düzenli ifade: ^ baş, $ son, [...] içindeki karakterlerden biri, + bir ya da daha fazla.
  const cumle = (cevrildiMi ? kitap.ilkCumleTr : kitap.ilkCumle)
    .replace(/^["“”'‘’]+|["“”'‘’]+$/g, "");
  on.setAttribute("aria-label", "Paketi aç. " + (kitap.alintiMi ? "Alıntı: " : "İlk cümle: ") + cumle);

  const alinti = ogeOlustur("blockquote", "ilk-cumle");
  const cumleParagrafi = ogeOlustur("p", null, "“" + cumle + "”");
  // lang: Ekran okuyucu cümleyi doğru dilin telaffuzuyla okusun.
  cumleParagrafi.lang = (cevrildiMi || kitap.dil === "tr") ? "tr" : "en";
  alinti.appendChild(cumleParagrafi);
  if (cevrildiMi) {
    // Dürüst olalım: Bu cümle kitabın Türkçe baskısından değil, makine çevirisi.
    // title: Fareyle üstüne gelince İngilizce aslı görünür.
    const not = ogeOlustur("p", "ceviri-notu", "Makine çevirisi");
    not.title = "Aslı: " + kitap.ilkCumle;
    alinti.appendChild(not);
  } else if (kitap.alintiMi) {
    // Bu cümle kitabın ilk cümlesi değil, içinden bir alıntı. Okuyan bunu bilsin.
    // Aynı küçük not görünüşünü (.ceviri-notu) kullanıyoruz.
    alinti.appendChild(ogeOlustur("p", "ceviri-notu", "Kitaptan bir alıntı"));
  }
  on.appendChild(alinti);

  const etiketListesi = ogeOlustur("ul", "etiketler");
  etiketler
    .filter(Boolean)                       // Boş etiketleri (ör. yılı bilinmeyen) atla
    .forEach(function (etiket) {
      etiketListesi.appendChild(ogeOlustur("li", null, String(etiket)));
    });
  on.appendChild(etiketListesi);

  // --- Arka yüz: Kapak ve isim ---
  const arka = ogeOlustur("div", "kart-yuz");
  arka.classList.add("kart-arka");

  const kapak = ogeOlustur("img", "kart-kapak");
  kapak.src = KAPAK_ADRESI + kitap.kapakId + "-M.jpg";
  kapak.alt = kitap.baslik + " kitabının kapağı";
  kapak.loading = "lazy";                  // Kart ekrana yaklaşınca indirilsin, sayfa hızlı açılsın
  kapak.width = 120;
  kapak.height = 180;

  const okuDugmesi = ogeOlustur("button", "dugme", "Okudum, mühürle");
  okuDugmesi.type = "button";
  okuDugmesi.classList.add("okudum-dugmesi");

  // Düğmeyi "mühürlendi" hâline getiren küçük yardımcı.
  function dugmeyiMuhurlu(metin) {
    okuDugmesi.textContent = metin;
    okuDugmesi.disabled = true;            // disabled: Düğme artık tıklanamaz
  }

  // Bu kitap daha önce pasaporta eklendiyse düğme baştan pasif görünsün.
  if (pasaporttaVarMi(kitap.anahtar)) {
    dugmeyiMuhurlu("Pasaportunda ✓");
  }

  // Tıklanınca kitabı pasaporta (localStorage) kaydet.
  okuDugmesi.addEventListener("click", function () {
    pasaportaEkle(kitap);
    dugmeyiMuhurlu("Mühürlendi ✓");
  });

  // Klavyeyle de geri dönülebilsin diye gerçek bir düğme. (Gerçek <button> olduğu için
  // Enter ve Boşluk tuşları kendiliğinden çalışır.) Tıklanınca arka yüzün click olayı
  // da çalışır ve paket kapanır; ayrıca bir dinleyiciye gerek yok.
  const kapatDugmesi = ogeOlustur("button", "kart-kapat-dugmesi", "↺ Alıntıya dön");
  kapatDugmesi.type = "button";

  // Favori düğmesi: Aç/kapa çalışır. Mühür düğmesinden farkı, tekrar tıklanınca geri alınabilmesi.
  const favoriDugmesi = ogeOlustur("button", "favori-dugmesi", "");
  favoriDugmesi.type = "button";

  // Düğmenin yazısını ve durumunu tek yerden ayarlayan küçük fonksiyon.
  // aria-pressed: Ekran okuyucuya bunun basılı/basılı değil durumu olan bir düğme olduğunu söyler.
  function favoriDugmesiniGuncelle(favoride) {
    favoriDugmesi.textContent = favoride ? "♥ Favorilerimde" : "♡ Favorilere ekle";
    favoriDugmesi.setAttribute("aria-pressed", String(favoride));
    favoriDugmesi.classList.toggle("favoride", favoride);   // toggle(ad, koşul): koşul true ise ekler, false ise siler
  }
  favoriDugmesiniGuncelle(favorideMi(kitap.anahtar));     // Sayfa açılırken eski kaydı yansıt

  favoriDugmesi.addEventListener("click", function () {
    favoriDugmesiniGuncelle(favoriyiDegistir(kitap));
  });

  arka.append(
    kapak,
    ogeOlustur("h3", "kart-baslik", kitap.baslik),
    ogeOlustur("p", "kart-yazar", kitap.yazar),
    okuDugmesi,
    favoriDugmesi,
    kapatDugmesi
  );

  ic.append(on, arka);
  kart.appendChild(ic);

  // --- Paketi açma ---
  function paketiAc() {
    kart.classList.add("acik");            // CSS: .kitap-karti.acik .kart-ic → 180° döner
    on.setAttribute("tabindex", "-1");     // Görünmeyen ön yüz artık Tab ile seçilmesin
    on.setAttribute("aria-hidden", "true");
    okuDugmesi.focus({ preventScroll: true });   // Klavye odağı açılan yüze geçsin
  }

  // --- Paketi tekrar kapatma (alıntıya dönme) ---
  function paketiKapat() {
    kart.classList.remove("acik");         // CSS: Kart tekrar 0°'ye döner, ilk cümle görünür
    on.setAttribute("tabindex", "0");      // Ön yüz yeniden Tab ile seçilebilsin
    on.removeAttribute("aria-hidden");
    on.focus({ preventScroll: true });     // Klavye odağı ön yüze dönsün
  }

  on.addEventListener("click", paketiAc);

  // Arka yüzün boş bir yerine tıklanınca paket kapansın.
  // Ama "Okudum, mühürle" düğmesine tıklanınca kapanmasın: closest, tıklanan öğe
  // ya da üstlerinden biri <button> mı diye bakar.
  arka.addEventListener("click", function (olay) {
    if (olay.target.closest("button") && olay.target !== kapatDugmesi) {
      return;
    }
    paketiKapat();
  });
  // Gerçek <button> öğeleri Enter ve Boşluk tuşuyla kendiliğinden çalışır.
  // Bizim ön yüzümüz bir <div> olduğu için bunu kendimiz ekliyoruz.
  on.addEventListener("keydown", function (olay) {
    if (olay.key === "Enter" || olay.key === " ") {
      olay.preventDefault();               // Boşluk tuşu sayfayı aşağı kaydırmasın
      paketiAc();
    }
  });

  return kart;
}


// ---------------------------------------------------------
// 5. Pasaport kayıtları (localStorage)
// ---------------------------------------------------------
// localStorage sadece METİN saklayabilir. Bir diziyi saklamak için:
//   kaydederken: JSON.stringify(dizi)  → '[{"baslik":"1984",...}]' metni
//   okurken:     JSON.parse(metin)     → tekrar JavaScript dizisi
const PASAPORT_ANAHTARI = "kapaksiz-pasaport";

// Pasaporttaki bütün kayıtları dizi olarak döndürür. Kayıt yoksa boş dizi.
function pasaportuOku() {
  const metin = localStorage.getItem(PASAPORT_ANAHTARI);
  if (!metin) {
    return [];
  }
  // Kayıt bir şekilde bozulduysa (elle değiştirildiyse) JSON.parse hata fırlatır.
  // Sitenin çökmemesi için hatayı yakalayıp boş pasaportla devam ediyoruz.
  try {
    const kayitlar = JSON.parse(metin);
    return Array.isArray(kayitlar) ? kayitlar : [];
  } catch (hata) {
    console.error("Pasaport kaydı okunamadı:", hata);
    return [];
  }
}

function pasaportuKaydet(kayitlar) {
  localStorage.setItem(PASAPORT_ANAHTARI, JSON.stringify(kayitlar));
}

// Bu kitap (benzersiz anahtarıyla) pasaportta var mı?
// some: Dizide koşulu sağlayan en az bir eleman varsa true döner.
function pasaporttaVarMi(anahtar) {
  return pasaportuOku().some(function (kayit) {
    return kayit.anahtar === anahtar;
  });
}

// Kitabı pasaporta ekler. Aynı kitap iki kez eklenmez.
function pasaportaEkle(kitap) {
  if (pasaporttaVarMi(kitap.anahtar)) {
    return;
  }
  const kayitlar = pasaportuOku();
  kayitlar.push({
    anahtar: kitap.anahtar,
    baslik: kitap.baslik,
    yazar: kitap.yazar,
    // toISOString: Tarihi "2026-12-03T14:05:00.000Z" biçiminde metne çevirir; saklaması kolay.
    tarih: new Date().toISOString()
  });
  pasaportuKaydet(kayitlar);
}


// ---------------------------------------------------------
// 6. Favoriler (localStorage)
// ---------------------------------------------------------
// Pasaport "okuduklarım", favoriler "beğendiklerim" listesi. Okumadan da beğenilebilir,
// o yüzden ayrı bir listede tutuyoruz. Kapak da saklanıyor ki pasaport sayfasında
// favorinin kapağı gösterilebilsin.
const FAVORI_ANAHTARI = "kapaksiz-favoriler";

function favorileriOku() {
  try {
    const kayitlar = JSON.parse(localStorage.getItem(FAVORI_ANAHTARI));
    return Array.isArray(kayitlar) ? kayitlar : [];   // Kayıt yoksa JSON.parse(null) = null → []
  } catch (hata) {
    console.error("Favori kaydı okunamadı:", hata);
    return [];
  }
}

function favorileriKaydet(kayitlar) {
  localStorage.setItem(FAVORI_ANAHTARI, JSON.stringify(kayitlar));
}

function favorideMi(anahtar) {
  return favorileriOku().some(function (kayit) {
    return kayit.anahtar === anahtar;
  });
}

// Kitap favorideyse çıkarır, değilse ekler (aç/kapa düğmesi gibi).
// Döndürdüğü değer: İşlemden sonra kitap favoride mi (true/false).
function favoriyiDegistir(kitap) {
  const kayitlar = favorileriOku();

  if (favorideMi(kitap.anahtar)) {
    // filter: Bu kitap dışındakileri tutar, yani bu kitabı listeden çıkarır.
    favorileriKaydet(kayitlar.filter(function (kayit) {
      return kayit.anahtar !== kitap.anahtar;
    }));
    return false;
  }

  kayitlar.push({
    anahtar: kitap.anahtar,
    baslik: kitap.baslik,
    yazar: kitap.yazar,
    kapakId: kitap.kapakId,
    tarih: new Date().toISOString()
  });
  favorileriKaydet(kayitlar);
  return true;
}
