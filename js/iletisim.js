// =========================================================
// Kapaksız - kitap öner sayfasına özel kodlar (iletisim.html)
// Formu JavaScript ile doğrular:
// - Gönderimde preventDefault ile sayfanın yenilenmesini durdurur
// - Hata mesajlarını ilgili alanın hemen altında gösterir
// - Başarılı gönderimde kullanıcıya teşekkür mesajı gösterir
//
// Kuralları HTML'deki niteliklerden okur (required, minlength, maxlength,
// type="email"). Böylece kural tek yerde yazılı kalır.
// =========================================================

const oneriFormu = document.querySelector("#oneri-formu");
const basariMesaji = document.querySelector("#basari-mesaji");

// Formdaki doğrulanacak alanlar. querySelectorAll ile hepsini bir listeye alıyoruz.
const formAlanlari = oneriFormu.querySelectorAll("input, select, textarea");

// Tarayıcının kendi (İngilizce/sistem dilindeki) baloncuk uyarılarını kapatıyoruz.
// HTML'deki nitelikler yerinde kalıyor; mesajları biz, Türkçe ve alanın altında göstereceğiz.
oneriFormu.noValidate = true;

// Her alanın kullanıcıya görünen adı (hata mesajlarında kullanılacak).
const ALAN_ADLARI = {
  "ad": "Adın",
  "eposta": "E-posta adresin",
  "kitap-adi": "Kitabın adı",
  "ruh-hali": "Ruh hali",
  "ilk-cumle": "İlk cümle"
};

// Basit bir e-posta kalıbı: boşluksuz metin + @ + boşluksuz metin + nokta + boşluksuz metin
const EPOSTA_KALIBI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// Tek bir alanı kontrol eder. Hata varsa mesajını, yoksa boş metin döndürür.
function alaniKontrolEt(alan) {
  const deger = alan.value.trim();
  const ad = ALAN_ADLARI[alan.id];

  // required: Boş bırakılamaz. (select için boş değer "Seçiniz" seçeneğidir.)
  if (alan.required && deger === "") {
    return alan.tagName === "SELECT"
      ? "Lütfen bir ruh hali seç."
      : ad + " boş bırakılamaz.";
  }

  // minlength niteliği yoksa alan.minLength -1 olur; o zaman bu kontrol atlanır.
  if (alan.minLength > 0 && deger.length < alan.minLength) {
    return ad + " en az " + alan.minLength + " karakter olmalı (şu an " + deger.length + ").";
  }

  if (alan.maxLength > 0 && deger.length > alan.maxLength) {
    return ad + " en fazla " + alan.maxLength + " karakter olabilir.";
  }

  if (alan.type === "email" && !EPOSTA_KALIBI.test(deger)) {
    return "Geçerli bir e-posta adresi yaz (ör. ad@ornek.com).";
  }

  return "";                               // Hata yok
}

// Alanın hata durumunu ekranda gösterir ya da temizler.
function hatayiGoster(alan, mesaj) {
  // Her alanın altında id'si "<alan id>-hata" olan bir <span> var (iletisim.html).
  const hataKutusu = document.querySelector("#" + alan.id + "-hata");
  hataKutusu.textContent = mesaj;          // textContent: Güvenli yazım (ödev şartı)

  const hataliMi = mesaj !== "";
  alan.classList.toggle("hatali", hataliMi);   // CSS: kırmızı kenarlık
  // aria-invalid: Ekran okuyucuya "bu alan hatalı" der.
  alan.setAttribute("aria-invalid", String(hataliMi));
  // aria-describedby: Ekran okuyucu alana gelince hata mesajını da okusun.
  if (hataliMi) {
    alan.setAttribute("aria-describedby", hataKutusu.id);
  } else {
    alan.removeAttribute("aria-describedby");
  }
  return hataliMi;
}


// Olay: submit. Gönder düğmesine basılınca (ya da bir alanda Enter'a basılınca) çalışır.
oneriFormu.addEventListener("submit", function (olay) {
  // Formun varsayılan davranışı sayfayı yenileyip veriyi bir adrese göndermektir.
  // Bizim bir sunucumuz yok; önce kendimiz kontrol edeceğiz.
  olay.preventDefault();

  basariMesaji.hidden = true;
  let ilkHataliAlan = null;

  formAlanlari.forEach(function (alan) {
    const mesaj = alaniKontrolEt(alan);
    const hataliMi = hatayiGoster(alan, mesaj);
    if (hataliMi && !ilkHataliAlan) {
      ilkHataliAlan = alan;
    }
  });

  // En az bir hata varsa: İlk hatalı alana odaklan, kullanıcı nereden başlayacağını bilsin.
  if (ilkHataliAlan) {
    ilkHataliAlan.focus();
    return;
  }

  // Hepsi geçerli: Teşekkür mesajını göster.
  // Kullanıcının yazdığı ad ve kitap adı textContent ile yazılıyor;
  // biri ad yerine <script> yazsa bile kod çalışmaz, düz metin olarak görünür.
  const ad = document.querySelector("#ad").value.trim();
  const kitapAdi = document.querySelector("#kitap-adi").value.trim();
  basariMesaji.textContent = "Teşekkürler " + ad + "! “" + kitapAdi +
    "” önerin paketlenmek üzere sıraya alındı.";
  basariMesaji.hidden = false;

  oneriFormu.reset();                      // Alanları temizle
  basariMesaji.focus();                    // Ekran okuyucu mesajı okusun
});


// Olay: input. Bir alanda hata gösterildikten sonra kullanıcı düzeltmeye başlayınca
// mesaj anında güncellensin; düzelince kaybolsun.
formAlanlari.forEach(function (alan) {
  alan.addEventListener("input", function () {
    if (alan.classList.contains("hatali")) {
      hatayiGoster(alan, alaniKontrolEt(alan));
    }
  });
});
