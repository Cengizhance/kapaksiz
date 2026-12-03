// =========================================================
// Kapaksız - okuma pasaportu sayfasına özel kodlar (pasaport.html)
// 1. Mühürleri localStorage'daki kayıtlardan oluşturma
// 2. Yıllık hedef: kaydetme ve ilerleme çubuğu
// 3. Pasaportu sıfırlama
//
// main.js'teki fonksiyonları kullanır: pasaportuOku, pasaportuKaydet, ogeOlustur
// =========================================================

const muhurListesi = document.querySelector("#muhur-listesi");
const bosDurum = document.querySelector("#bos-durum");
const sifirlaDugmesi = document.querySelector("#sifirla-dugmesi");
const hedefFormu = document.querySelector("#hedef-formu");
const hedefSayisi = document.querySelector("#hedef-sayisi");
const ilerlemeMetni = document.querySelector("#ilerleme-metni");
const hedefCubugu = document.querySelector("#hedef-cubugu");

const HEDEF_ANAHTARI = "kapaksiz-hedef";
const BU_YIL = new Date().getFullYear();


// ---------------------------------------------------------
// 1. Mühürler
// ---------------------------------------------------------

// Tek bir kayıttan mühür oluşturur:
// <li class="muhur">
//   <span class="muhur-yil">2026</span>
//   <span class="muhur-baslik">1984</span>
//   <span class="muhur-yazar">George Orwell</span>
// </li>
function muhurOlustur(kayit, sira) {
  const muhur = ogeOlustur("li", "muhur");
  const okunmaYili = new Date(kayit.tarih).getFullYear();

  muhur.append(
    ogeOlustur("span", "muhur-yil", String(okunmaYili)),
    ogeOlustur("span", "muhur-baslik", kayit.baslik),
    ogeOlustur("span", "muhur-yazar", kayit.yazar)
  );

  // Mühürler aynı anda değil, kısa aralıklarla tek tek basılsın.
  // style ile tek bir CSS özelliğini JavaScript'ten veriyoruz.
  muhur.style.animationDelay = (sira * 0.08) + "s";
  return muhur;
}

function muhurleriGoster() {
  // En son okunan en başta görünsün: reverse dizinin sırasını ters çevirir.
  const kayitlar = pasaportuOku().reverse();

  muhurListesi.replaceChildren();
  kayitlar.forEach(function (kayit, sira) {
    muhurListesi.appendChild(muhurOlustur(kayit, sira));
  });

  // Kayıt yoksa "Pasaportun henüz boş" mesajı görünsün, sıfırla düğmesi gizlensin.
  // hidden özelliği true olunca HTML'deki hidden niteliği eklenir.
  const bosMu = kayitlar.length === 0;
  bosDurum.hidden = !bosMu;
  sifirlaDugmesi.hidden = bosMu;
}


// ---------------------------------------------------------
// 2. Yıllık hedef
// ---------------------------------------------------------

// Bu yıl okunan kitap sayısı
function buYilOkunanSayisi() {
  return pasaportuOku().filter(function (kayit) {
    return new Date(kayit.tarih).getFullYear() === BU_YIL;
  }).length;
}

function ilerlemeyiGoster() {
  // Number: localStorage'dan gelen metni sayıya çevirir. Kayıt yoksa Number(null) = 0.
  const hedef = Number(localStorage.getItem(HEDEF_ANAHTARI));
  const okunan = buYilOkunanSayisi();

  if (!hedef) {
    ilerlemeMetni.textContent = "Henüz bir hedef belirlemedin. Bu yıl " + okunan + " kitap mühürledin.";
    hedefCubugu.max = 1;
    hedefCubugu.value = 0;
    return;
  }

  hedefSayisi.value = hedef;              // Kutuda kayıtlı hedef görünsün
  hedefCubugu.max = hedef;
  hedefCubugu.value = Math.min(okunan, hedef);   // Hedef aşılsa da çubuk taşmasın

  // Math.round: Yüzdeyi tam sayıya yuvarlar.
  const yuzde = Math.round((okunan / hedef) * 100);
  if (okunan >= hedef) {
    ilerlemeMetni.textContent = BU_YIL + " hedefin tamam: " + okunan + " / " + hedef + " kitap. Tebrikler!";
  } else {
    ilerlemeMetni.textContent = BU_YIL + " için " + okunan + " / " + hedef + " kitap (%" + yuzde + "). " +
      (hedef - okunan) + " paket daha açmalısın.";
  }
}

// Olay: submit. Hedef formu gönderilince sayfa yenilenmesin, hedefi kaydedelim.
hedefFormu.addEventListener("submit", function (olay) {
  olay.preventDefault();                  // Varsayılan davranış: sayfayı yenilemek. Engelliyoruz.

  const hedef = Number(hedefSayisi.value);
  // Number.isInteger: Tam sayı mı? (2.5 kitap hedeflenemez)
  if (!Number.isInteger(hedef) || hedef < 1 || hedef > 365) {
    ilerlemeMetni.textContent = "Lütfen 1 ile 365 arasında tam bir sayı yaz.";
    hedefSayisi.focus();
    return;
  }

  localStorage.setItem(HEDEF_ANAHTARI, String(hedef));
  ilerlemeyiGoster();
});


// ---------------------------------------------------------
// 3. Sıfırlama
// ---------------------------------------------------------
sifirlaDugmesi.addEventListener("click", function () {
  // confirm: Tarayıcının "Tamam / İptal" penceresi. İptal'e basılırsa false döner.
  const eminMi = confirm("Bütün mühürler silinecek. Emin misin?");
  if (!eminMi) {
    return;
  }
  localStorage.removeItem(PASAPORT_ANAHTARI);
  muhurleriGoster();
  ilerlemeyiGoster();
});


// ---------------------------------------------------------
// Başlat
// ---------------------------------------------------------
muhurleriGoster();
ilerlemeyiGoster();
