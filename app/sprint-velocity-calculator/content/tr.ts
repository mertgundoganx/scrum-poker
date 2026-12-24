import type { LandingContent } from '@/app/landingTypes';

const tr: LandingContent = {
  breadcrumb: "Velocity hesaplayıcı",
  title: "Sprint velocity hesaplayıcı",
  subtitle: "Ekibinin son sprintlerde tamamladığı story point'leri gir. Ortalamayı, aralığı ve backlog'un geri kalanının büyük olasılıkla kaç sprint süreceğini gör.",
  sections: [
    {
      blocks: [
        { p: "**Velocity**, bir ekibin bir sprintte tamamladığı story point sayısıdır. Tek bir sprint pek bir şey söylemez; son birkaç sprintin ortalaması ve bu sprintlerin birbirinden ne kadar farklı olduğu ise bir scrum ekibinin elindeki en dürüst planlama verisidir. Kendi sayılarını aşağıya yaz. Hesaplama tarayıcında yapılır; hiçbir şey kaydedilmez ya da gönderilmez." },
      ],
    },
    {
      title: "Sayılar nasıl hesaplanır?",
      blocks: [
        {
          ul: [
            "**Ortalama velocity**, tamamlanan puanların toplamının sprint sayısına bölümüdür. Yalnızca Tamamlanma Tanımı'nı (Definition of Done) karşılayan işler sayılır; “neredeyse bitti” denen bir hikaye, bittiği sprintte hesaba girer.",
            "**Aralık**, en yavaş ve en iyi sprintindir. Aralığı ortalamanın arkasına gizlememek bilinçli bir tercih: ikisi arasındaki fark, öngörünün ne kadar belirsiz olduğunu gösterir.",
            "**Öngörü**, backlog'da kalan puanları bu üç tempodan her birine böler ve sonucu tam sprint sayısına yukarı yuvarlar; çünkü bir sürüm sprintin ortasında yayınlanmaz.",
          ],
        },
        { example: "**Örnek.** Bir ekip 21, 18, 25 ve 23 puan tamamladı. Ortalama sprint başına 21,8 puan, aralık 18 ile 25 arası. Geriye 120 puan kaldıysa bu, ortalama tempoyla 6 sprint eder; her sprint en iyisi gibi geçerse 5, en yavaşı gibi geçerse 7. İki haftalık sprintlerle: yaklaşık 12 hafta, iki hafta eksiği ya da fazlasıyla." },
      ],
    },
    {
      title: "Kaç sprint girmeli?",
      blocks: [
        { p: "Bakmaya değecek en az sayı üçtür; çoğu ekip beş ile sekiz arasında karar kılar. Daha azında sıra dışı tek bir sprint sonucu belirler; çok daha fazlasında ise artık var olmayan bir ekibin, bir kod tabanının ve bir tahmin alışkanlığının ortalamasını alırsın. Hesaplayıcı en fazla son 24 değeri kullanır." },
        { p: "Bir daha yaşanmayacağından emin değilsen sıra dışı bir sprinti listede bırak. Ekibin yarısının hasta olduğu sprint, ekibinin bir yıl boyunca nasıl çalıştığının bir parçasıdır; sprint süresini değiştirmeden önceki sprint ise değildir." },
      ],
    },
    {
      title: "Öngörü nasıl okunur?",
      blocks: [
        { p: "Paydaşlara tek bir sayı değil, aralığı ver. “Büyük olasılıkla altı sprint, beş ile yedi arasında” arkasında durabileceğin bir cümledir; “on iki hafta” ise yazıya döküldüğü anda verilmiş bir söze dönüşür. Buradaki en iyi ve en yavaş senaryolar basit sınırlardır: her sprintin en iyi ya da en kötü sprintin gibi geçtiği varsayılır; bu yüzden gerçek sonuç neredeyse her zaman ikisinin arasında kalır." },
        { p: "Bir öngörü, ancak backlog için girdiğin sayı kadar iyidir. Henüz kimsenin tahmin etmediği hikayeler ve henüz kimsenin aklına gelmemiş olanlar bu sayının içinde değildir. Backlog'unun sprint başına ne kadar büyüdüğünü izleyen ekipler, çoğu zaman bunun velocity'deki dalgalanmadan daha önemli olduğunu görür." },
      ],
    },
    {
      title: "Velocity ne değildir?",
      blocks: [
        {
          ul: [
            "**Verimlilik puanı değildir.** Puanlar bir ekibin kendi göreli ölçeğidir. 40 puan tamamlayan ekip, 20 puan tamamlayan ekibin iki katı iş yapıyor değildir.",
            "**Ekipler arasında karşılaştırılamaz**; nedeni de aynıdır.",
            "**Hedef değildir.** Velocity bir hedefe dönüştüğünde tahminler ona yetişecek kadar şişer ve sayı artık hiçbir şey söylemez.",
            "**Saat cinsinden değildir.** Farkın açıkça anlatılmasını istersen [story point mi, saat mi?](/blog/story-points-vs-hours) yazısına bak.",
          ],
        },
        { p: "Konunun daha ayrıntılı anlatımı, velocity sprintten sprinte dalgalandığında ne yapılacağıyla birlikte, [çevik ekiplerde velocity](/blog/agile-velocity) yazısında." },
      ],
    },
    {
      title: "Daha istikrarlı velocity, daha istikrarlı tahminlerle başlar",
      blocks: [
        { p: "Bir ekibin velocity'sindeki dalgalanmanın büyük bölümü, bir iki kişinin sözüyle belirlenen tahminlerden ya da tahmin edilemeyecek kadar büyük hikayelerden kaynaklanır. Herkes kartını seçene kadar oyların gizli kaldığı ortak tahmin bunu dengeler: uç oyları verenler gerekçesini anlatır, birbirinden çok farklı kartlar toplayan hikayeler de sprinte girmeden önce bölünür. [Planning poker](/blog/what-is-planning-poker) tam da bunun içindir ve bir oda açmak birkaç saniye sürer." },
      ],
    },
  ],
  faqTitle: "Sıkça sorulan sorular",
  faq: [
    { q: "Sprint velocity nasıl hesaplanır?", a: "Ekibin bir sprintte tamamladığı her şeyin story point'lerini topla. Planlama için son birkaç sprintin ortalamasını kullan: tamamlanan toplam puan bölü sprint sayısı." },
    { q: "İyi bir velocity kaçtır?", a: "Böyle bir sayı yok. Velocity, ekibin hikayelerini nasıl boyutlandırdığına bağlıdır; bu yüzden bir sayı ancak aynı ekibin önceki sprintleriyle karşılaştırıldığında anlam taşır. İstikrarlı bir velocity, yüksek bir velocity'den daha yararlıdır." },
    { q: "Bitmemiş hikayeler sayılır mı?", a: "Hayır. Bir hikaye, Tamamlanma Tanımı'nı karşıladığı sprintte tam puanıyla sayılır; öncesinde hiç sayılmaz. Kısmi puan vermek sayıyı daha düzgün gösterir, öngörüyü ise kötüleştirir." },
    { q: "Hatalar ve rutin işler dahil edilmeli mi?", a: "Tutarlı olduğun sürece iki yol da işler. Tahmin edilmeyen işler her sprintten aşağı yukarı aynı payı alıyorsa velocity bunu zaten yansıtır; yeter ki bu işleri bazı sprintlerde tahmin edip bazılarında etmemezlik yapma." },
    { q: "Bununla bir sürüm tarihi öngörebilir miyim?", a: "Sprint cinsinden bir aralık, sprint süresini de girersen hafta cinsinden bir aralık elde edersin. Bunu söz verilecek bir tarih olarak değil, her sprint gözden geçirilecek bir öngörü olarak gör." },
  ],
  ctaText: "Bir sonraki sprinti birlikte tahmin edin: gizli oylar, aynı anda açılan kartlar ve bütün ekibin üzerinde anlaştığı bir sayı. Ücretsiz, kayıt gerekmez.",
  ctaLabel: "Ücretsiz oda oluştur",
  relatedTitle: "Okumaya devam et",
  related: [
    { href: '/blog/agile-velocity', label: "Çevik ekiplerde velocity" },
    { href: '/blog/story-points-vs-hours', label: "Story point mi, saat mi?" },
    { href: '/blog/sprint-planning-checklist', label: "Sprint planlama kontrol listesi" },
    { href: '/fibonacci-planning-poker', label: "Fibonacci ile Planning Poker" },
    { href: '/jira-planning-poker', label: "Jira görevleri için Planning Poker" },
    { href: '/sprint-capacity-calculator', label: "Sprint kapasite hesaplayıcı" },
  ],
  velocity: {
    sprints: "Son sprintlerinde tamamlanan puanlar",
    sprintsHint: "En eskisi başta olacak şekilde, virgül ya da boşlukla ayır. Üç ila sekiz sprint işe yarar bir ortalama verir.",
    backlog: "Backlog'da kalan puan (isteğe bağlı)",
    weeks: "Hafta cinsinden sprint süresi (isteğe bağlı)",
    empty: "Velocity değerini görmek için en az bir sprint gir.",
    resultTitle: "Velocity değerin",
    average: "Ortalama",
    range: "Aralık",
    rangeValue: "{min} – {max}",
    perSprint: "puan / sprint",
    forecastTitle: "Backlog'u bitirmek için gereken sprint sayısı",
    likely: "Ortalama tempoyla",
    best: "Her sprint en iyisi gibi geçerse",
    worst: "Her sprint en yavaşı gibi geçerse",
    sprintCount: { one: "{count} sprint", other: "{count} sprint" },
    weekCount: { one: "{count} hafta", other: "{count} hafta" },
    withWeeks: "{sprints} (yaklaşık {weeks})",
    never: "Ufukta bitiş yok: o sprintte hiçbir şey tamamlanmadı",
    caveat: "Bu bir öngörüdür, taahhüt değil: backlog'un olduğu gibi kaldığını ve ekibin şimdiye kadarki gibi çalışmayı sürdürdüğünü varsayar.",
  },
};

export default tr;
