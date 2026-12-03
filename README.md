# Kapaksız

**Canlı site:** https://cengizhance.github.io/kapaksiz/
**GitHub reposu:** https://github.com/Cengizhance/kapaksiz

> Kapağına bakma, ilk cümlesine bak.

CEN303 Web Mobil Programlama dersi final projesi (bireysel). Sadece HTML, CSS ve saf JavaScript ile yazıldı. Hiçbir kütüphane ya da framework kullanılmadı. Dışarıdan sadece Google Fonts (Lora, Special Elite) yükleniyor.

## Projenin amacı

Kapaksız, "kör randevu" usulü çalışan bir kitap sitesi. Kitaplar kâğıda sarılmış paketler gibi görünür. Paketin üstünde sadece kitabın **ilk cümlesi** ve birkaç etiket yazar. Kapak, isim ve yazar gizlidir. Kullanıcı ilk cümlesini beğendiği paketi açar, kart döner ve kitap ortaya çıkar. Okuduğu kitapları "Okudum, mühürle" düğmesiyle okuma pasaportuna mühür olarak basar ve yıllık okuma hedefini takip eder.

Amaç, kitabı kapağına ya da ününe göre değil, yazısına göre seçmeyi teşvik etmek.

## Sayfalar

| Sayfa | İçerik |
| --- | --- |
| `index.html`: Ana Sayfa | Karşılama bölümü, 8 ruh hali kartı (`data/moods.json`'dan gelir), her gün değişen "günün kör randevusu" |
| `randevu.html`: Kör Randevu | Ruh hali seçimi, ilk cümlede arama, Open Library'den gelen 12 paket. Paketler tıklayınca ya da Enter/Boşluk ile döner. |
| `pasaport.html`: Pasaportum | Mühürlenen kitaplar, yıllık hedef formu ve ilerleme çubuğu, pasaportu sıfırlama |
| `iletisim.html`: Kitap Öner | JavaScript ile doğrulanan kitap öneri formu |

Bütün sayfalarda aynı üst menü, karanlık mod düğmesi ve alt bilgi var. Telefonda menü hamburger düğmesiyle açılıp kapanıyor.

## Klasör yapısı

```
kapaksiz/
├── index.html, randevu.html, pasaport.html, iletisim.html
├── css/style.css        Tek CSS dosyası
├── js/tema.js           Karanlık mod tercihini sayfa çizilmeden uygular (<head>'de)
├── js/main.js           Bütün sayfaların ortak kodu (menü, tema, veri, kart, pasaport kaydı)
├── js/anasayfa.js       Ana sayfaya özel kod
├── js/randevu.js        Kör randevu sayfasına özel kod
├── js/pasaport.js       Pasaport sayfasına özel kod
├── js/iletisim.js       Form doğrulama
├── data/moods.json      8 ruh hali ve Open Library konuları
└── img/                 paket.svg ve ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

Satır numaraları teslim anındaki koda göredir.

### HTML

| Gereksinim | Nerede |
| --- | --- |
| En az 3 sayfa | 4 sayfa: `index.html`, `randevu.html`, `pasaport.html`, `iletisim.html` |
| Ortak menü | Her sayfada aynı `<nav class="ana-menu">`, ör. `index.html:28`. Bulunulan sayfa `aria-current="page"` ile işaretli. |
| Anlamsal etiketler | `<header>` `index.html:17`, `<main>` `:38`, `<section>` `:39, 46, 54`, `<footer>` `:63` |
| Meta viewport | `index.html:5` (her sayfanın 5. satırı) |
| Doğrulama nitelikleri olan form | `iletisim.html:52` (`required minlength maxlength`), `:58` (`type="email"`), `pasaport.html` hedef formu (`type="number" min max required`) |
| Anlamlı `alt` metni | `index.html:40` |

### CSS (`css/style.css`)

| Gereksinim | Satır |
| --- | --- |
| Tek harici dosya | Bütün sayfalar sadece `css/style.css`'i bağlıyor |
| `:root` değişkenleri | 24 (karanlık mod renkleri 52, `:root[data-tema="karanlik"]`) |
| Flexbox | 88 (`body`), üst bilgi, menü ve form alanları |
| Grid | 389 (kart ızgaraları), 395 (2 sütun) |
| En az 2 kırılma noktası | 753 (`min-width: 600px`), 785 (`min-width: 900px`) |
| Mobilde açılıp kapanan menü | 233 (`.ana-menu` kapalı), 241 (`.ana-menu.acik`) |
| Transition / animasyon | 95 (`transition`), 494 (3B kart çevirme), 605 (`@keyframes muhur-bas`) |
| `:hover` / `:focus` | 121 (`:hover`), 132 (`:focus-visible`) |
| Hareket azaltma tercihi | 820 (`prefers-reduced-motion`) |

### JavaScript: DOM

| Gereksinim | Nerede |
| --- | --- |
| Harici `.js`, satır içi olay yok | Bütün kod `js/` klasöründe. HTML'de hiç `onclick` vb. yok. |
| `addEventListener` ile en az 3 farklı olay | `click` `main.js:47`, `keydown` `main.js:56`, `change` `randevu.js:119`, `input` `randevu.js:136`, `submit` `iletisim.js:84` |
| `createElement` ile dinamik öğeler | `main.js:235` (`ogeOlustur` yardımcısı), `main.js:247` (`kitapKartiOlustur`), `anasayfa.js:25` (ruh hali kartı), `pasaport.js:32` (mühür) |
| Arama / filtre | `randevu.js:82` (`paketleriGoster`): yüklenen kitapları `filter` + `includes` ile ilk cümlede süzer (`:88-90`). Ruh hali seçimi de API'den gelen kitapları konuya göre filtreler. |
| `classList` | `main.js:36` (menü `toggle`), `main.js:142` (hata durumu), `iletisim.js:70` (`.hatali`) |

### JavaScript: veri

| Gereksinim | Nerede |
| --- | --- |
| `fetch` + `async/await` | `main.js:122` (`ruhHalleriniGetir`), `main.js:151` (`kitaplariGetir`). `yanit.ok` kontrolü `main.js:128`. |
| Yükleniyor durumu | `randevu.js:53` ("paketler hazırlanıyor..."), ortak fonksiyon `durumGoster` `main.js:140` |
| Hata durumu | `try/catch` ile `randevu.js:66-70`, `anasayfa.js:54`, `anasayfa.js:93` |
| `localStorage` | Tema: `tema.js:12`, `main.js:112`. Pasaport: `main.js:352` (okuma, `JSON.parse`), `main.js:361` (yazma). Yıllık hedef: `pasaport.js:114`. |

### JavaScript: form (`js/iletisim.js`)

| Gereksinim | Satır |
| --- | --- |
| `preventDefault` ile doğrulama | 87 |
| Kurallar | 36 (`alaniKontrolEt`: boş alan, en az/en fazla uzunluk, e-posta kalıbı) |
| Hata mesajı alanın yanında | 64-79 (`hatayiGoster`: alanın altındaki `#<alan>-hata` kutusuna yazar, `aria-invalid` ekler) |
| Başarı mesajı | 111-116 |

### Güvenlik

- Kullanıcıdan ya da API'den gelen bütün metinler `textContent` ile yazılıyor (`main.js:240`, `iletisim.js:67`). Projede hiç `innerHTML` kullanılmadı.
- Arama kutusuna ya da forma `<img src=x onerror=alert(1)>` yazıldığında kod çalışmıyor, düz metin olarak görünüyor. Bu tarayıcıda denendi.
- API anahtarı yok. Open Library anahtarsız çalışıyor.

### Kod yönetimi

`css/`, `js/`, `img/` klasörleri ayrı. Proje GitHub'da, her ders ayrı ve Türkçe açıklamalı bir commit olarak gönderildi.

## Kullanılan API: Open Library

Anahtar gerektirmeyen, ücretsiz bir kitap veritabanı.

- **Arama:** `https://openlibrary.org/search.json?subject=mystery&fields=key,title,author_name,first_sentence,cover_i,first_publish_year&limit=100`
  Her ruh haline bir konu (subject) karşılık geliyor (`data/moods.json`), ör. "Yağmurlu bir akşam" → `mystery`.
- **Kapak:** `https://covers.openlibrary.org/b/id/{cover_i}-M.jpg`

Bazı kitaplarda ilk cümle yok ya da başka dilde. Bunlar `main.js:203` (`ilkCumleUygunMu`) ile ayıklanıyor. Kalan kitaplar Fisher-Yates yöntemiyle karıştırılıyor (`main.js:212`), böylece her girişte farklı paketler çıkıyor.

## Ekran görüntüleri

| Ana sayfa | Kör randevu (açılmış paket) |
| --- | --- |
| ![Ana sayfa: karşılama bölümü ve sekiz ruh hali kartı](img/ekran/anasayfa.jpg) | ![Kör randevu sayfası: ilk cümleli paketler, ortadaki paket açılmış ve kapağı görünüyor](img/ekran/randevu.jpg) |

| Okuma pasaportu | Telefon, karanlık mod, menü açık |
| --- | --- |
| ![Pasaport sayfası: yıllık hedef ilerleme çubuğu ve üç kitap mührü](img/ekran/pasaport.jpg) | ![Telefon genişliğinde karanlık modda ana sayfa, hamburger menü açık](img/ekran/mobil-karanlik.jpg) |

## Yerelde çalıştırma

`fetch` ile `data/moods.json` okunduğu için sayfa dosyadan (`file://`) değil, küçük bir sunucudan açılmalı:

```
python -m http.server 5510
```

Sonra tarayıcıda `http://localhost:5510` adresine gidin.

## Yapay zekâ kullanım beyanı

Hocamızın izniyle bu projede **Claude (Anthropic)** yapay zekâ aracını, Claude Code masaüstü uygulaması üzerinden kullandım.

- **Konu ve tasarım kararları benim.** Kör randevu fikrini, site adını (Kapaksız) ve sayfa planını ben seçtim.
- **Kodu Claude yazdı, ders ders ilerledik.** Her derste Claude bir parçayı (ör. menü, Grid ızgaraları, fetch, form doğrulama) yazdı ve her satırın ne işe yaradığını Türkçe olarak açıkladı. Kodun içindeki açıklama satırları da bu yüzden ayrıntılı.
- **Benim yaptığım:** Açıklamaları okudum, her dersin sonunda sayfaları tarayıcıda (telefon, tablet, masaüstü genişliğinde) denedim ve Claude'un sorduğu küçük sorular üzerinde düşündüm.
- **Commit ve push** işlemlerini benim onayımla Claude yaptı. Bu yüzden commit'lerde `Co-Authored-By: Claude` satırı var.
- Son dersler (arama, okuma pasaportu, form doğrulama ve bu README) benim isteğimle tek oturumda yazıldı. Claude bunları tarayıcıda test etti. Ben açıklamalarını okuyup sayfaları teslimden önce kendim deneyeceğim.

Ders ders ayrıntılı kayıt: [AI-KULLANIMI.md](AI-KULLANIMI.md)
