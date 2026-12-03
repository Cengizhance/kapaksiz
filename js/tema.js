// =========================================================
// Kapaksız - tema ön yükleyici
//
// Bu küçük dosya <head> içinde, sayfa çizilmeden ÖNCE çalışır.
// Kayıtlı tema karanlıksa <html> öğesine hemen data-tema="karanlik" ekler.
// Böylece karanlık modu seçmiş kullanıcı, her sayfa açılışında önce
// beyaz sayfa görüp sonra kararmasını izlemek zorunda kalmaz.
//
// Düğmeye tıklayınca temayı değiştiren kod main.js içinde (Bölüm 2).
// =========================================================

if (localStorage.getItem("kapaksiz-tema") === "karanlik") {
  document.documentElement.setAttribute("data-tema", "karanlik");
}
