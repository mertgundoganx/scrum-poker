import type { LandingContent } from '@/app/landingTypes';

const tr: LandingContent = {
  breadcrumb: "Yazdırılabilir kartlar",
  title: "Yazdırılabilir Planning Poker kartları",
  subtitle: "Bir deste seç, yazdır, çizgilerden kes. A4 ya da Letter kağıtta sayfa başına dokuz kart; istersen sayfayı PDF olarak da kaydedebilirsin.",
  sections: [
    {
      blocks: [
        { p: "Bazen bütün ekip aynı odadadır ve kağıt kartlarla oynamak daha keyiflidir. Aşağıdan bir deste seç ya da kendi değerlerini yaz ve yazdır. Kağıda **yalnızca kartlar** basılır: başlık yok, reklam yok, filigran yok. Hiçbir yere bir şey gönderilmez, kayıt olman da gerekmez." },
      ],
    },
    {
      title: "İyi bir deste nasıl yazdırılır?",
      blocks: [
        {
          ol: [
            "**Kişi başına bir takım yazdır.** Bağımsız oy verebilmek için herkese eksiksiz bir deste gerekir; bu yüzden yazdırma penceresinde kopya sayısını tahmin yapacak kişi sayısına göre ayarla ve bir de yedek ekle.",
            "**Kalın kağıt kullan.** 200 ila 250 g/m² ağırlığındaki karton, değerin arkadan görünmesini engeller. Sıradan fotokopi kağıdı kullanacaksan renkli bir kağıda yazdır ya da kesmeden önce sayfayı ikinci bir kağıda yapıştır.",
            "**Ölçeği %100'de bırak.** Kartlar yan yana üç, alt alta üç olacak şekilde dizilir. Sayfaya sığdıran ölçek seçenekleri sorun çıkarmaz; daha fazla küçültmek ise kartların masanın öbür ucundan okunmasını zorlaştırır.",
            "**Kesik çizgilerden kes.** Kağıt giyotini makastan daha düzgün kenarlar verir ve bir sayfa bir dakikada biter.",
            "**PDF mi istiyorsun?** Yazdırma penceresinde hedef (yazıcı) olarak “PDF olarak kaydet” seçeneğini seç. Dosya aynı sayfadır; iyi yazıcı kimdeyse ona gönderebilirsin.",
          ],
        },
      ],
    },
    {
      title: "Hangi desteyi yazdırmalı?",
      blocks: [
        { p: "Araç, online odalardaki destelerin aynısını yazdırır; böylece ekip ölçeğini baştan öğrenmek zorunda kalmadan kağıtla ekran arasında geçiş yapabilir." },
        {
          decks: [
            { title: "Scrum", cards: '0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100, ?, ☕', desc: "Satın alabileceğin basılı destelerin çoğundaki değerler. On üç kart: kişi başına iki sayfa." },
            { title: "Fibonacci", cards: '0, 1, 2, 3, 5, 8, 13, 21, 34, 55, ?, ☕', desc: "Dizinin yalın hali. On iki kart. Aralıkların neden büyüdüğünü [Fibonacci ile Planning Poker](/fibonacci-planning-poker) sayfası anlatıyor." },
            { title: "T-Shirt", cards: 'Z, T, XXS, XS, S, M, L, XL, XXL, XXXL, ?, ☕', desc: "Sayılar yerine bedenler; yol haritası öğeleri ve karma gruplar için. Ayrıntılar [T-Shirt boyutlandırma](/t-shirt-sizing) sayfasında." },
            { title: "2'nin kuvvetleri", cards: '0, 1, 2, 4, 8, 16, 32, 64, 128, ?, ☕', desc: "On bir kart; her biri bir öncekinin iki katı." },
            { title: "Kendi desten", cards: "2 ila 20 kart, her biri en fazla 4 karakter", desc: "1'den 5'e bir ölçek, S / M / L ya da tek sayfaya sığan dokuz kartlık bir deste." },
          ],
        },
        { p: "Kağıttan tasarruf önceliğinse `1, 2, 3, 5, 8, 13, 20, ?, ☕` gibi dokuz kartlık özel bir deste kişi başına tam bir sayfa tutar. Her değerin ve iki özel kartın ne anlama geldiğini [Planning Poker kartları](/planning-poker-cards) sayfasında bulabilirsin." },
      ],
    },
    {
      title: "Kağıt kartlarla bir tur nasıl oynanır?",
      blocks: [
        {
          ol: [
            "Biri hikayeyi okur, ekip sorularını sorar.",
            "Herkes bir kart seçer ve masaya **kapalı olarak** koyar. Henüz kimse sayı konuşmaz.",
            "Üçe kadar sayılır ve bütün kartlar aynı anda çevrilir.",
            "En yüksek ve en düşük kartı oynayanlar gerekçelerini anlatır; ardından ekip yeniden oy verir ya da bir değerde anlaşır.",
            "Bir kişi sonucu not eder, çünkü kağıt kartlar kayıt tutmaz.",
          ],
        },
        { p: "Bütün mesele kartların aynı anda açılmasıdır: böylece ilk söylenen sayı herkesi kendine doğru çekemez. [Adım adım rehber](/guide) bir oturumu daha ayrıntılı anlatıyor." },
      ],
    },
    {
      title: "Kağıt ne zaman yetmez?",
      blocks: [
        { p: "Kağıt, tek bir masanın etrafında toplanmış tek bir ekipte en iyi sonucu verir. Bir ekip arkadaşın toplantıya uzaktan bağlandığında, kimse not tutmak istemediğinde ya da destedeki 8 yine kaybolduğunda işler zorlaşır. Online bir oda oyları gizleme, açma, istatistik ve kayıt işlerini senin yerine yapar; maliyeti de kağıtla aynıdır: sıfır. Hiçbir şey oluşturmadan [demoda bir tur deneyebilirsin](/demo)." },
      ],
    },
  ],
  faqTitle: "Sıkça sorulan sorular",
  faq: [
    { q: "Yazdırılabilir deste ücretsiz mi?", a: "Evet. Kayıt yok, filigran yok, kaç kez yazdıracağına dair bir sınır da yok. Kartları tarayıcın çizer; bize hiçbir şey gönderilmez." },
    { q: "Kartları PDF olarak nasıl alırım?", a: "Yazdır düğmesine bas ve hedef olarak “PDF olarak kaydet” (ya da “Microsoft Print to PDF”) seçeneğini seç. Güncel masaüstü ve mobil tarayıcıların hepsinde bu seçenek bulunur." },
    { q: "Kartların boyutu ne kadar?", a: "Sayfaya yan yana üç, alt alta üç kart sığar: A4'te yaklaşık 60 × 84 mm, US Letter'da biraz daha geniş; yani standart bir oyun kartına yakın. Kesin boyut yazıcının kenar boşluklarına bağlıdır." },
    { q: "Kaç takım gerekir?", a: "Tahmin yapan her kişi için bir takım. Gözlemciler ve Product Owner genellikle oy vermez, bu yüzden onlara gerekmez." },
    { q: "Kendi değerlerimle kart yazdırabilir miyim?", a: "Evet. “Kendi kartların” seçeneğini seç ve değerleri virgülle ayırarak yaz: en fazla 20 kart, her biri en fazla 4 karakter." },
  ],
  ctaText: "Ekibin bir kısmı bugün uzaktan mı çalışıyor? O zaman bir oda aç: aynı desteler, gizli oylar, saklanan sonuçlar. Ücretsiz, kayıt gerekmez.",
  ctaLabel: "Ücretsiz oda oluştur",
  relatedTitle: "Okumaya devam et",
  related: [
    { href: '/planning-poker-cards', label: "Planning Poker kartları: değerler ve desteler" },
    { href: '/fibonacci-planning-poker', label: "Fibonacci ile Planning Poker" },
    { href: '/t-shirt-sizing', label: "Çevik ekiplerde T-Shirt boyutlandırma" },
    { href: '/guide', label: "Adım adım Scrum Poker oturumu nasıl yürütülür?" },
    { href: '/sprint-velocity-calculator', label: "Sprint velocity hesaplayıcı" },
  ],
  printCards: {
    deck: "Deste",
    decks: {
      scrum: 'Scrum (0, ½, 1 … 100)',
      fibonacci: 'Fibonacci (0, 1, 2 … 55)',
      tshirt: 'T-Shirt (XS … XXL)',
      powers: "2'nin kuvvetleri (0, 1, 2 … 128)",
      custom: "Kendi kartların",
    },
    custom: "Kartların",
    customHint: "Virgülle ayır. En fazla 20 kart, her biri en fazla 4 karakter.",
    print: "Kartları yazdır",
    hint: "Sayfa başına dokuz kart. PDF almak için yazdırma penceresinde “PDF olarak kaydet” seçeneğini seç.",
    preview: "Yazdırılacak kartlar",
  },
};

export default tr;
