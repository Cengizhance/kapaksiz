// =========================================================
// Kapaksız - ana sayfaya özel kodlar (index.html)
// 1. Ruh hali kartları: data/moods.json'dan okunup oluşturulur  (Ders 9)
// 2. Günün kör randevusu: Türk romanlarından bir paket           (Ders 10)
//
// main.js'teki fonksiyonları kullanır: ruhHalleriniGetir, durumGoster,
// turkKitaplariniGetir, kitapKartiOlustur, ogeOlustur
// =========================================================

const ruhHaliListesi = document.querySelector("#ruh-hali-listesi");
const ruhHaliDurumu = document.querySelector("#ruh-hali-durumu");
const gununKitabi = document.querySelector("#gunun-kitabi");
const gununDurumu = document.querySelector("#gunun-durumu");


// ---------------------------------------------------------
// 1. Ruh hali kartları
// ---------------------------------------------------------

// Tek bir ruh hali nesnesinden bir kart (bağlantı) oluşturur:
// <a class="ruh-hali-karti" href="randevu.html?ruh=yagmurlu-aksam">
//   <span class="ruh-hali-baslik">Yağmurlu bir akşam</span>
//   <span class="ruh-hali-ipucu">Battaniye, çay ve...</span>
// </a>
function ruhHaliKartiOlustur(ruhHali) {
  const kart = ogeOlustur("a", "ruh-hali-karti");
  // ?ruh=... : Adresin sonuna eklenen bilgi (sorgu parametresi).
  // Randevu sayfası bu bilgiyi okuyup hangi ruh halinin seçildiğini anlayacak.
  kart.href = "randevu.html?ruh=" + encodeURIComponent(ruhHali.id);

  // append: Birden çok öğeyi sırayla içine ekler.
  kart.append(
    ogeOlustur("span", "ruh-hali-baslik", ruhHali.baslik),
    ogeOlustur("span", "ruh-hali-ipucu", ruhHali.ipucu)
  );
  return kart;
}

async function ruhHalleriniGoster() {
  durumGoster(ruhHaliDurumu, "Ruh halleri yükleniyor...");

  // try/catch: try içindeki kodda bir hata olursa program durmaz,
  // catch bloğu çalışır ve kullanıcıya anlaşılır bir mesaj gösteririz.
  try {
    const ruhHalleri = await ruhHalleriniGetir();

    ruhHalleri.forEach(function (ruhHali) {
      ruhHaliListesi.appendChild(ruhHaliKartiOlustur(ruhHali));
    });

    durumGoster(ruhHaliDurumu, "");          // Mesajı temizle (CSS :empty ile gizlenir)
    return ruhHalleri;                       // Günün randevusu da bu listeyi kullanacak
  } catch (hata) {
    durumGoster(ruhHaliDurumu, "Ruh halleri yüklenemedi. Sayfayı yenilemeyi dene.", true);
    console.error(hata);                     // Ayrıntı geliştirici konsolunda görünsün
    return [];
  }
}


// ---------------------------------------------------------
// 2. Günün kör randevusu
// ---------------------------------------------------------

// Bugün hangi gün? 1 Ocak 1970'ten bu yana geçen gün sayısı.
// Aynı gün içinde herkes aynı ruh halini ve aynı kitabı görür; ertesi gün değişir.
function bugununSirasi() {
  const birGun = 24 * 60 * 60 * 1000;      // Bir günün milisaniye karşılığı
  return Math.floor(Date.now() / birGun);
}

async function gununRandevusunuGoster(ruhHalleri) {
  if (ruhHalleri.length === 0) {
    return;                                // Ruh halleri yüklenemediyse deneme
  }

  // % (mod): Bölümden kalan. Gün sayısı ne kadar büyük olursa olsun 0-7 arası bir sıra verir.
  const gun = bugununSirasi();
  const ruhHali = ruhHalleri[gun % ruhHalleri.length];

  durumGoster(gununDurumu, "Bugünün paketi hazırlanıyor...");
  try {
    // Günün randevusu her zaman bir Türk romanı: Cümlesi zaten Türkçe,
    // çeviri servisine bağlı değil (main.js: turkKitaplariniGetir).
    const kitaplar = await turkKitaplariniGetir(ruhHali.id);
    if (kitaplar.length === 0) {
      durumGoster(gununDurumu, "Bugün paketlenecek kitap bulunamadı. Yarın tekrar uğra!");
      return;
    }

    const kitap = kitaplar[gun % kitaplar.length];
    gununKitabi.appendChild(kitapKartiOlustur(kitap, [ruhHali.baslik, kitap.yil]));
    durumGoster(gununDurumu, "");
  } catch (hata) {
    durumGoster(gununDurumu, "Günün paketi getirilemedi. İnternet bağlantını kontrol edip sayfayı yenile.", true);
    console.error(hata);
  }
}


// ---------------------------------------------------------
// Başlat
// ---------------------------------------------------------
// Önce ruh hallerini göster, sonra aynı listeyle günün randevusunu hazırla.
// then: Bir Promise tamamlanınca çalışacak işi belirtir.
ruhHalleriniGoster().then(gununRandevusunuGoster);
