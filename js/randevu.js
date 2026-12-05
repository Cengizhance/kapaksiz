// =========================================================
// Kapaksız - kör randevu sayfasına özel kodlar (randevu.html)
// 1. Ruh hali seçeneklerini moods.json'dan doldurma
// 2. Seçilen ruh haline göre Open Library'den paketleri getirme  (Ders 10)
// 3. İlk cümlede arama                                           (Ders 11)
//
// main.js'teki fonksiyonları kullanır: ruhHalleriniGetir, durumGoster,
// kitaplariGetir, kitaplariCevir, karistir, kitapKartiOlustur, ogeOlustur
// =========================================================

const ruhHaliSecimi = document.querySelector("#ruh-hali-secimi");
const aramaKutusu = document.querySelector("#arama-kutusu");
const durumMesaji = document.querySelector("#durum-mesaji");
const paketListesi = document.querySelector("#paket-listesi");
const filtreFormu = document.querySelector("#filtre-formu");

const PAKET_SAYISI = 12;      // Bir seferde gösterilecek en fazla paket
let ruhHalleri = [];          // moods.json'dan gelen liste (let: sonra değeri değişecek)
let aktifRuhHali = null;      // Şu an seçili ruh hali
let yuklenenKitaplar = [];    // Seçili ruh hali için API'den gelen (karıştırılmış) bütün kitaplar
let sonIstekNo = 0;           // Üst üste seçim yapılırsa eski cevap yenisinin üstüne yazmasın


// ---------------------------------------------------------
// 1. Ruh hali seçenekleri
// ---------------------------------------------------------
function secenekleriDoldur() {
  ruhHalleri.forEach(function (ruhHali) {
    const secenek = ogeOlustur("option", null, ruhHali.baslik);
    secenek.value = ruhHali.id;
    ruhHaliSecimi.appendChild(secenek);
  });
}

// id'si verilen ruh halini listede bulur. Bulamazsa undefined döner.
function ruhHaliniBul(id) {
  return ruhHalleri.find(function (ruhHali) {
    return ruhHali.id === id;
  });
}


// ---------------------------------------------------------
// 2. Paketleri getirme
// ---------------------------------------------------------
async function paketleriYukle(ruhHali) {
  const buIstekNo = ++sonIstekNo;           // Bu isteğe bir sıra numarası ver
  aktifRuhHali = ruhHali;
  yuklenenKitaplar = [];

  // replaceChildren(): İçindeki bütün eski kartları siler.
  paketListesi.replaceChildren();
  durumGoster(durumMesaji, "“" + ruhHali.baslik + "” için paketler hazırlanıyor...");

  try {
    const kitaplar = await kitaplariGetir(ruhHali.konu);

    // Bu cevap gelene kadar kullanıcı başka bir ruh hali seçtiyse, bu eski cevabı yok say.
    if (buIstekNo !== sonIstekNo) {
      return;
    }

    // Bu ruh haline uygun Türk kitapları (kendi dosyamızdan). Dosya okunamazsa
    // sayfa bozulmasın, sadece Open Library kitaplarıyla devam edilsin.
    let turkKitaplari = [];
    try {
      turkKitaplari = await turkKitaplariniGetir(ruhHali.id);
    } catch (hata) {
      console.error(hata);
    }

    // Önce Türk kitapları, kalan yerler Open Library'den karıştırılmış kitaplarla dolsun.
    // Toplam 12 paket olsun, sonra hepsini bir kez daha karıştıralım ki
    // Türk kitapları hep en başta durmasın.
    // ... (spread): Dizinin elemanlarını tek tek yeni dizinin içine açar.
    const bosYer = PAKET_SAYISI - turkKitaplari.length;
    const secilenler = karistir([...turkKitaplari, ...karistir(kitaplar).slice(0, bosYer)]);
    // Not: Çeviri servisinin günlük sınırı olduğu için bütün kitapları değil,
    // sadece gösterilecek 12 paketi çeviriyoruz.

    durumGoster(durumMesaji, "İlk cümleler Türkçeye çevriliyor...");
    const cevrilemeyen = await kitaplariCevir(secilenler);
    if (buIstekNo !== sonIstekNo) {
      return;                               // Çeviri sürerken başka ruh hali seçildiyse bırak
    }

    // Sakla: Arama yapılınca bu listenin içinde arayacağız.
    yuklenenKitaplar = secilenler;
    paketleriGoster();

    // Bazı cümleler çevrilemediyse (ör. günlük sınır dolduysa) kullanıcı nedenini bilsin.
    if (cevrilemeyen > 0 && !aramaKutusu.value.trim()) {
      durumGoster(durumMesaji, cevrilemeyen + " paketin ilk cümlesi şu an çevrilemedi, İngilizce aslıyla gösteriliyor.");
    }
  } catch (hata) {
    if (buIstekNo !== sonIstekNo) {
      return;
    }
    durumGoster(durumMesaji, "Paketler getirilemedi. İnternet bağlantını kontrol edip tekrar dene.", true);
    console.error(hata);
  }
}


// ---------------------------------------------------------
// 3. Gösterme ve arama
// ---------------------------------------------------------

// Yüklenen kitapları arama kutusundaki metne göre süzer ve ilk 12 tanesini gösterir.
// Hem paketler ilk geldiğinde hem de arama kutusuna her harf yazıldığında çalışır.
function paketleriGoster() {
  // trim: Baştaki ve sondaki boşlukları atar. toLocaleLowerCase("tr"): Türkçe kurallarıyla
  // küçük harfe çevirir ("I" → "ı", "İ" → "i"). Böylece "Gece" yazan da "gece" yazan da
  // aynı sonucu bulur.
  const aranan = aramaKutusu.value.trim().toLocaleLowerCase("tr");

  // Arama kutusu boşsa hepsi, doluysa sadece ilk cümlesinde aranan metin geçenler.
  // Türkçe çevirisi olmayan kitapta İngilizce aslında aranır.
  const eslesenler = yuklenenKitaplar.filter(function (kitap) {
    const cumle = kitap.ilkCumleTr || kitap.ilkCumle;
    return cumle.toLocaleLowerCase("tr").includes(aranan);
  });

  paketListesi.replaceChildren();

  if (yuklenenKitaplar.length === 0) {
    durumGoster(durumMesaji, "Bu ruh hali için şu an paket bulunamadı. Başka birini dene.");
    return;
  }

  if (eslesenler.length === 0) {
    // Kullanıcının yazdığı metni ekrana yazıyoruz: textContent kullanan durumGoster
    // sayesinde biri arama kutusuna HTML kodu yazsa bile çalışmaz, düz metin görünür.
    durumGoster(durumMesaji, "İlk cümlesinde “" + aramaKutusu.value.trim() + "” geçen bir paket bulunamadı.");
    return;
  }

  eslesenler.slice(0, PAKET_SAYISI).forEach(function (kitap) {
    paketListesi.appendChild(kitapKartiOlustur(kitap, [aktifRuhHali.baslik, kitap.yil]));
  });

  // Arama yapılıyorsa kaç sonuç bulunduğunu söyle, yapılmıyorsa mesajı temizle.
  if (aranan) {
    durumGoster(durumMesaji, eslesenler.length + " paketin ilk cümlesinde “" + aramaKutusu.value.trim() + "” geçiyor.");
  } else {
    durumGoster(durumMesaji, "");
  }
}

// Olay: change. Açılır listeden başka bir ruh hali seçilince çalışır.
ruhHaliSecimi.addEventListener("change", function () {
  const ruhHali = ruhHaliniBul(ruhHaliSecimi.value);
  if (ruhHali) {
    // Adres çubuğunu da güncelle: Sayfa yenilenirse ya da bağlantı paylaşılırsa aynı seçim gelsin.
    // history.replaceState sayfayı yeniden yüklemeden sadece adresi değiştirir.
    history.replaceState(null, "", "?ruh=" + encodeURIComponent(ruhHali.id));
    paketleriYukle(ruhHali);
  } else {
    aktifRuhHali = null;
    yuklenenKitaplar = [];
    paketListesi.replaceChildren();
    durumGoster(durumMesaji, "Paketleri görmek için bir ruh hali seç.");
  }
});

// Olay: input. Arama kutusuna her harf yazıldığında ya da silindiğinde çalışır.
// (change olayı ise ancak kutudan çıkınca çalışırdı; anlık sonuç için input kullanıyoruz.)
aramaKutusu.addEventListener("input", function () {
  if (!aktifRuhHali) {
    durumGoster(durumMesaji, "Önce bir ruh hali seç, sonra paketlerin ilk cümlelerinde arama yapabilirsin.");
    return;
  }
  if (yuklenenKitaplar.length > 0) {
    paketleriGoster();
  }
});

// Formda Enter'a basılırsa sayfa yenilenmesin; bu form sadece filtre için.
filtreFormu.addEventListener("submit", function (olay) {
  olay.preventDefault();
});


// ---------------------------------------------------------
// Başlat
// ---------------------------------------------------------
async function sayfayiBaslat() {
  try {
    ruhHalleri = await ruhHalleriniGetir();
  } catch (hata) {
    durumGoster(durumMesaji, "Ruh halleri yüklenemedi. Sayfayı yenilemeyi dene.", true);
    console.error(hata);
    return;
  }

  secenekleriDoldur();

  // Ana sayfadan bir ruh hali kartına tıklanarak gelindiyse adres şöyledir:
  // randevu.html?ruh=yagmurlu-aksam
  // URLSearchParams adresin ? sonrasını okumamızı sağlar.
  const parametreler = new URLSearchParams(window.location.search);
  const ruhHali = ruhHaliniBul(parametreler.get("ruh"));

  if (ruhHali) {
    ruhHaliSecimi.value = ruhHali.id;       // Açılır listede de seçili görünsün
    paketleriYukle(ruhHali);
  } else {
    durumGoster(durumMesaji, "Paketleri görmek için bir ruh hali seç.");
  }
}

sayfayiBaslat();
