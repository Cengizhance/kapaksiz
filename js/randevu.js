// =========================================================
// Kapaksız - kör randevu sayfasına özel kodlar (randevu.html)
// 1. Ruh hali seçeneklerini moods.json'dan doldurma
// 2. Seçilen ruh haline göre Open Library'den paketleri getirme  (Ders 10)
// 3. Arama                                                        (Ders 11)
//
// main.js'teki fonksiyonları kullanır: ruhHalleriniGetir, durumGoster,
// kitaplariGetir, karistir, kitapKartiOlustur, ogeOlustur
// =========================================================

const ruhHaliSecimi = document.querySelector("#ruh-hali-secimi");
const durumMesaji = document.querySelector("#durum-mesaji");
const paketListesi = document.querySelector("#paket-listesi");
const filtreFormu = document.querySelector("#filtre-formu");

const PAKET_SAYISI = 12;      // Bir seferde gösterilecek en fazla paket
let ruhHalleri = [];          // moods.json'dan gelen liste (let: sonra değeri değişecek)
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
// 2. Paketleri getirme ve gösterme
// ---------------------------------------------------------
async function paketleriYukle(ruhHali) {
  const buIstekNo = ++sonIstekNo;           // Bu isteğe bir sıra numarası ver

  // replaceChildren(): İçindeki bütün eski kartları siler.
  paketListesi.replaceChildren();
  durumGoster(durumMesaji, "“" + ruhHali.baslik + "” için paketler hazırlanıyor...");

  try {
    const kitaplar = await kitaplariGetir(ruhHali.konu);

    // Bu cevap gelene kadar kullanıcı başka bir ruh hali seçtiyse, bu eski cevabı yok say.
    if (buIstekNo !== sonIstekNo) {
      return;
    }

    if (kitaplar.length === 0) {
      durumGoster(durumMesaji, "Bu ruh hali için şu an paket bulunamadı. Başka birini dene.");
      return;
    }

    // Karıştırıp ilk 12 tanesini al: Her seferinde farklı paketler.
    const secilenler = karistir(kitaplar).slice(0, PAKET_SAYISI);
    secilenler.forEach(function (kitap) {
      paketListesi.appendChild(kitapKartiOlustur(kitap, [ruhHali.baslik, kitap.yil]));
    });

    durumGoster(durumMesaji, "");
  } catch (hata) {
    if (buIstekNo !== sonIstekNo) {
      return;
    }
    durumGoster(durumMesaji, "Paketler getirilemedi. İnternet bağlantını kontrol edip tekrar dene.", true);
    console.error(hata);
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
    paketListesi.replaceChildren();
    durumGoster(durumMesaji, "Paketleri görmek için bir ruh hali seç.");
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
