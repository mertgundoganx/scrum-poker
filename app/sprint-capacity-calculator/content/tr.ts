import type { LandingContent } from '@/app/landingTypes';

const tr: LandingContent = {
  breadcrumb: "Kapasite hesaplayıcı",
  title: "Sprint kapasite hesaplayıcı",
  subtitle: "Ekibin kaç kişi olduğunu, sprintin kaç iş günü sürdüğünü ve izin günlerini gir. Elinizde gerçekten kaç kişi-gün olduğunu, velocity değerini biliyorsan kaç story point planlamanız gerektiğini gör.",
  sections: [
    {
      blocks: [
        { p: "**Kapasite**, ekibin önündeki sprint için sahip olduğu zamandır: kişi sayısı çarpı iş günü, eksi izinli günler, eksi her günün sprint işine hiç ayrılamayan kısmı. Velocity sıradan bir sprintte ne kadar iş çıktığını söyler; kapasite ise bir sonraki sprintin sıradan olup olmadığını. Sayılarını aşağıya yaz. Hesaplama tarayıcında yapılır; hiçbir şey kaydedilmez ya da gönderilmez." },
      ],
    },
    {
      title: "Hesaplayıcı nasıl kullanılır?",
      blocks: [
        {
          ul: [
            "**Ekip üyeleri**, sprint işleri üzerinde çalışan kişilerdir. Yarı zamanlı çalışan biri 0,5 sayılır.",
            "**Sprintteki iş günü**, iki haftalık bir sprint için 10'dur. Resmi tatili ya buradan düş ya da izin günlerine ekle; ikisini birden yapma.",
            "**Ekibin toplam izin günü**, herkesin izin, eğitim ve benzeri nedenlerle tam gün yok olduğu günlerin toplamıdır. Üç kişi ikişer gün yoksa 6 yazarsın.",
            "**Odak faktörü**, bir iş gününün sprint işine giden payıdır. Hiç ölçmediysen 70 olarak bırak.",
            "**Velocity ve olağan kişi-gün** isteğe bağlıdır: ortalama velocity değerin ve bu ortalamanın çıktığı sprintlerdeki kullanılabilir kişi-gün. İkisini de girersen hesaplayıcı velocity'yi bu sprinte göre ölçekler.",
          ],
        },
        { example: "**Örnek.** Altı kişi, on iş günlük bir sprint, toplam sekiz gün izin: 6 × 10 − 8 = 52 kişi-gün kullanılabilir. Odak faktörü %70 ise bunun 36,4 kişi-günü sprint işine gider. Ekip, 60 kişi-günlük bir sprintte genellikle 30 puan tamamlıyorsa bu sefer yaklaşık 30 × 52 ÷ 60 = 26 puan planlamalıdır." },
      ],
    },
    {
      title: "Odak faktörü ne demek?",
      blocks: [
        { p: "Kimse iş gününün tamamını sprint işlerine harcamaz. Toplantılar, başka ekipler için yapılan incelemeler, destek soruları, canlı ortamdaki sorunlar, mülakatlar, e-postalar ve bunların her birinden sonra işe yeniden odaklanmak için geçen süre aynı günün içinden çıkar. Odak faktörü geriye kalandır: %70 ile sekiz saatlik bir günde yaklaşık beş buçuk saat sprint işi yapılır." },
        { p: "Çoğu ekip %60 ile %80 arasında bir yere oturur. %60'ın altındaysa ekibin asıl işi sprint değil, başka bir şeydir ve bunu açıkça konuşmakta yarar var. %80'in üstündeki bir sayı ise çoğu zaman ölçülmemiş, seçilmiştir: hastalanan birine, bozulan bir build'e ya da bir arkadaşın sorusuna yer bırakmaz. Yeni kurulmuş ya da destek yükü ağır bir ekibin %60 ile başlaması iyi olur." },
        { p: "Kendi değerini ölçmek için birkaç geçmiş sprinte bak: sprint işine gerçekten harcanan saatleri, insanların işte olduğu saatlere böl. Story point ile planlayan ekipler bu ölçümü atlayabilir: odak faktörü o zaman günlerin nereye gittiğini açıklar, puanlar ise velocity'den gelir." },
      ],
    },
    {
      title: "Kapasite ile velocity arasındaki ilişki",
      blocks: [
        { p: "İkisi farklı sorulara cevap verir. [Velocity](/sprint-velocity-calculator) geriye bakar: ekibin sprint başına ortalama kaç puan tamamladığını söyler. Kapasite ileriye bakar: belirli bir sprintteki kişileri ve günleri. Velocity; olağan toplantılarını, olağan kesintilerini ve olağan izin payını zaten içerir. Bu yüzden daha iyi bir başlangıç noktasıdır." },
        { p: "Kapasite, olağan olmayan bir sprint için yapılan düzeltmedir. Ekibin normalde 60, bu sprintte 52 kişi-günü varsa velocity değerinin 52 ÷ 60'ını planla. Odak faktörü iki sprintte de aynıysa bu orandan sadeleşip gider; buradaki öneri de bu yüzden kullanılabilir kişi-günü kullanılabilir kişi-günle karşılaştırır. İkisini birlikte kullanmak üzerine daha fazlası [Çevik ekiplerde velocity](/blog/agile-velocity) yazısında." },
      ],
    },
    {
      title: "Sık yapılan hatalar",
      blocks: [
        {
          ul: [
            "**%100 üzerinden planlamak.** On gün boyunca altı kişi, 60 günlük sprint işi demek değildir. Her saate ihtiyaç duyan bir plan ilk kesintide bozulur ve ekip planın ciddiye alınmadığını öğrenir.",
            "**Tatilleri ve izinleri unutmak.** İki haftalık bir sprintteki tek bir resmi tatil, kapasitenin onda biridir. İzinleri planlamadan önce sor; bir hikaye tıkandığında değil.",
            "**Kapasiteyi taahhüt saymak.** Kapasite elindeki alandır, onu doldurma sözü değil. Taahhüt sprint hedefidir; puan sayısı ise bir öngörü.",
            "**Yalnızca kısmen orada olanları tam saymak.** Haftanın çoğunu toplantıda geçiren bir ekip lideri ya da iki başka ekiple paylaşılan bir uzman 1 değil, 0,3 ya da 0,5 kişidir.",
            "**Kişi başına kota dağıtmak.** Kapasite ekibin sayısıdır. Kişilere bölündüğünde bireysel hedeflere dönüşür ve insanlar birbirinin işini bitirmesine yardım etmeyi bırakır.",
          ],
        },
      ],
    },
    {
      title: "Kapasiteden sprint planına",
      blocks: [
        { p: "Kapasite ne kadar işin sığacağını söyler; hikayelerin ne kadar tuttuğunu söylemez. O, hikayeleri birlikte tahmin etmekten gelir: herkes seçimini yapana kadar oylar gizli kalır, böylece bir hikayenin büyüklüğü tek bir kişinin değil, ekibin sayısı olur. Puanlar bu sprintin kaldırabileceği miktara ulaşana kadar backlog'un başından hikaye çek, sonra dur. Gerisi [sprint planlama kontrol listesinde](/blog/sprint-planning-checklist) adım adım anlatılıyor." },
      ],
    },
  ],
  faqTitle: "Sıkça sorulan sorular",
  faq: [
    { q: "Sprint kapasitesi nasıl hesaplanır?", a: "Kişi sayısını sprintteki iş günü sayısıyla çarp, izinli günleri çıkar: kullanılabilir kişi-gün budur. Sprint işine giden günleri bulmak için bunu odak faktörüyle çarp." },
    { q: "İyi bir odak faktörü kaçtır?", a: "Çoğu ekip için %60 ile %80 arası. %70 ile başla; birkaç sprint boyunca planı tamamlananlarla karşılaştır ve ayarla." },
    { q: "Kapasite saatle mi ölçülür, story point ile mi?", a: "Zamanla: kişi-gün olarak ya da bir gündeki saat sayısıyla çarparsan saat olarak. Story point'ler velocity'den gelir; kapasite yalnızca bu sprintte olağan velocity değerinin ne kadarını bekleyebileceğini söyler." },
    { q: "Kapasite ile velocity arasındaki fark nedir?", a: "Velocity, ekibin geçmiş sprintlerde puan olarak tamamladığı iştir. Kapasite, önündeki sprintte sahip olduğu zamandır. Velocity'yi temel al; sprint kısaysa ya da izinli olanlar varsa kapasiteyle düzelt." },
    { q: "Scrum Master ve Product Owner sayılır mı?", a: "Yalnızca zamanlarının sprint işlerine giden payı kadar. Haftanın yarısında geliştirme de yapan bir Scrum Master 0,5 sayılır; sprint işleri üzerinde çalışmayan bir Product Owner 0." },
  ],
  ctaText: "Ne kadar iş sığacağını biliyor musun? Hikayeleri birlikte tahmin edin: gizli oylar, aynı anda açılan kartlar ve bütün ekibin üzerinde anlaştığı bir sayı. Ücretsiz, kayıt gerekmez.",
  ctaLabel: "Ücretsiz oda oluştur",
  relatedTitle: "Okumaya devam et",
  related: [
    { href: '/sprint-velocity-calculator', label: "Sprint velocity hesaplayıcı" },
    { href: '/blog/agile-velocity', label: "Çevik ekiplerde velocity" },
    { href: '/blog/sprint-planning-checklist', label: "Sprint planlama kontrol listesi" },
    { href: '/blog/story-points-vs-hours', label: "Story point mi, saat mi?" },
    { href: '/jira-planning-poker', label: "Jira görevleri için Planning Poker" },
  ],
  capacity: {
    people: "Ekip üyesi sayısı",
    days: "Sprintteki iş günü",
    daysOff: "Ekibin toplam izin günü",
    daysOffHint: "İzinler, tatiller ve tam gün yok olunan diğer günler; herkesinki toplanır.",
    focus: "Odak faktörü (%)",
    focusHint: "Bir günün sprint işine giden payı. Genellikle 60 ile 80 arasındadır.",
    velocity: "Puan olarak ortalama velocity (isteğe bağlı)",
    usual: "Olağan bir sprintteki kişi-gün (isteğe bağlı)",
    usualHint: "Bu velocity'nin çıktığı sprintlerdeki kullanılabilir kişi-gün.",
    empty: "Kapasiteni görmek için ekip üyesi sayısını ve iş günü sayısını gir.",
    resultTitle: "Bu sprintin kapasitesi",
    available: "Kullanılabilir",
    focused: "Sprint işine giden, {focus} odakla",
    personDays: { one: "kişi-gün", other: "kişi-gün" },
    suggested: "Planlanacak puan",
    points: { one: "story point", other: "story point" },
    caveat: "Bu, planlama için bir başlangıç noktasıdır, taahhüt değil: velocity değerinin bu sprintin kişi-gün sayısına göre ölçeklenmiş hali.",
  },
};

export default tr;
