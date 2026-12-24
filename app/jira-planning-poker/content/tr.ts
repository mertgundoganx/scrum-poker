import type { LandingContent } from '@/app/landingTypes';

const tr: LandingContent = {
  breadcrumb: "Jira için Planning Poker",
  title: "Jira görevleri için eklentisiz Planning Poker",
  subtitle: "Görevleri Jira'dan dışa aktar, ücretsiz bir odada birlikte tahmin edin ve story point'leri CSV olarak geri götür. Kurulacak uygulama yok, izin isteyeceğin bir yönetici yok.",
  sections: [
    {
      blocks: [
        { p: "Jira'da story point için bir alan var, ama ekibin o sayıya birlikte ulaşmasını sağlayan bir yol yok. Alışılmış çözüm bir Marketplace uygulamasıdır; bunu bir yöneticinin kurması gerekir, çoğu zaman bir lisans ve güvenlik incelemesi de ister. Bu sayfa öteki yolu gösteriyor: Scrum Poker Online, Jira'nın zaten dışa aktardığı dosyayı okur ve Jira'nın geri okuyabileceği bir dosya yazar. Bu **bir Jira entegrasyonu değildir** ve Jira sitene hiçbir zaman bağlanmaz. İşin özü de bu: kurulacak bir şey yok, verilecek bir erişim izni yok." },
      ],
    },
    {
      title: "1. adım: görevleri Jira'dan dışa aktar",
      blocks: [
        { p: "Jira'da görev aramasını (ya da backlog'unun filtresini) aç ve sonucu tahmin etmek istediklerinle sınırla: örneğin bir sonraki sprintin henüz tahmin edilmemiş hikayeleri. Ardından sonucu **CSV** olarak dışa aktar. **Issue key** ve **Summary** sütunlarını içeren her dışa aktarım işe yarar; fazladan sütunlar yok sayılır." },
        { p: "Yalnızca birkaç görev mi tahmin edeceksin? Dışa aktarımı atla. Anahtar ve özet hücrelerini herhangi bir hesap tablosundan kopyala ya da hikayeleri her satıra bir tane gelecek şekilde yaz; örneğin `SHOP-142 Teslimat adresini kaydet`." },
      ],
    },
    {
      title: "2. adım: görevleri bir odaya yükle",
      blocks: [
        {
          ol: [
            "Adını girerek [bir oda oluştur](/). Ekibinin story point için kullandığı desteyi seç; bu genellikle Scrum ya da Fibonacci'dir.",
            "**Hikayeler** panelinde **Dosyadan aktar…** seçeneğine tıkla ve CSV dosyasını seç. Oda kaç hikaye bulduğunu ve hangi sütunları kullandığını gösterir; onayladığında hikayeler sıraya eklenir.",
            "Oda bağlantısını paylaş. Ekip arkadaşların yalnızca bir ad girerek katılır; kimsenin hesap açması gerekmez.",
          ],
        },
        { p: "Dosya tarayıcında okunur. Odaya yalnızca her hikayenin metni, yani anahtar ve özet gider; açıklamalar, atanan kişiler, yorumlar ve diğer bütün sütunlar bilgisayarında kalır. Sıraya her biri en fazla 140 karakterlik en çok 100 hikaye sığar; daha uzun özetler kısaltılır." },
      ],
    },
    {
      title: "3. adım: görev anahtarlarını tıklanabilir yap",
      blocks: [
        { p: "Oda ayarlarını aç ve **Görev bağlantısı** alanına Jira adresini, anahtarın geleceği yere `{key}` koyarak yaz:" },
        { example: "`https://your-company.atlassian.net/browse/{key}`" },
        { p: "Bundan sonra bir hikayedeki SHOP-142 gibi her anahtar, görevi yeni sekmede açan bir bağlantıya dönüşür. Herkes görevi kendi Jira oturumuyla açar; yani oda, bağlantının ardında ne olduğunu hiçbir zaman görmez." },
      ],
    },
    {
      title: "4. adım: tahmin edin",
      blocks: [
        { p: "Sıradaki ilk hikaye, oylanacak hikaye olur. Herkes bir kart seçer, kartlar birlikte açılır ve oda dağılımı, ortalamayı ve önerilen bir değeri gösterir. Tartışmanın ardından **nihai tahmini** belirle ve devam et; bir sonraki hikaye kendiliğinden gelir. Henüz hazır olmadığı anlaşılan hikayeler atlanabilir ve sıraya geri döner. [Rehber](/guide) eksiksiz bir oturumu adım adım anlatıyor; [tahminde uzlaşı sağlama](/blog/estimation-consensus) yazısı ise kartların uyuşmadığı turları ele alıyor." },
      ],
    },
    {
      title: "5. adım: story point'leri Jira'ya geri götür",
      blocks: [
        { p: "Oturumun **Geçmiş** bölümünde **CSV indir** seçeneğine tıkla. Dosyada tahmin edilen her hikaye için bir satır bulunur:" },
        { example: "`Issue key`, `Summary`, `Story Points`, `Final`, `Average`, `Median`, `Votes`" },
        {
          ul: [
            "**Story Points**, nihai tahmin bir sayı olduğunda onu içerir; bu yüzden doğrudan Jira'daki alana karşılık gelir. T-Shirt bedeninde ya da “?” kartında boş kalır ve değer **Final** sütununda yer alır.",
            "**Birkaç görev için** en hızlı yol, sayıları bu listeden Jira'ya elle yazmaktır.",
            "**Çok sayıda görev için** Jira'nın CSV içe aktarımı, Issue key sütunu eşlendiğinde mevcut görevleri güncelleyebilir. Çoğu Jira kurulumunda bu içe aktarım yalnızca yöneticilere açıktır; bu yüzden dosyayı onlara gönder.",
            "**Kayıt altına almak için** “Markdown olarak kopyala”, bir Confluence sayfasına ya da sprintin planlama görevine yapıştırabileceğin bir tablo verir.",
          ],
        },
      ],
    },
    {
      title: "Bu yol neleri yapmaz?",
      blocks: [
        {
          ul: [
            "Jira'ya kendiliğinden yazmaz. Son adım sana kalır.",
            "Açıklamaları, ekleri ya da kabul kriterlerini okumaz: bunları görev bağlantısı Jira'da açar.",
            "Eşitleme yapmaz. Backlog Jira'da değişirse yeniden dışa aktar.",
          ],
        },
        { p: "Ekibin her gün tahmin yapıyorsa ve sayının, kartlar çevrildiği anda göreve işlenmesini istiyorsa bir Marketplace uygulaması daha uygun olur. Sprint başına bir kez tahmin yapıyorsan ve Jira'ya bir uygulama daha eklemek istemiyorsan bu yol beş dakikanı alır ve hiçbir maliyeti yoktur." },
        { p: "Jira ve Confluence, Atlassian'ın ticari markalarıdır. Scrum Poker Online bağımsız bir projedir; Atlassian ile bir bağlantısı yoktur ve Atlassian tarafından onaylanmış değildir." },
      ],
    },
  ],
  faqTitle: "Sıkça sorulan sorular",
  faq: [
    { q: "Jira'ya bir şey kurmam gerekiyor mu?", a: "Hayır. Jira'dan bir CSV dışa aktarır ve tarayıcında bir odaya içe aktarırsın. Jira sitene hiçbir şey eklenmez ve bunun için yönetici onayı gerekmez." },
    { q: "Scrum Poker Online, Jira'ma erişiyor mu?", a: "Hayır. Jira'ya hiçbir zaman bağlanmaz. Seçtiğin dosyayı tarayıcında okur ve ekibinin bulunduğu odaya yalnızca görev anahtarlarını ve özetleri gönderir." },
    { q: "İçe aktarma için hangi sütunlar gerekli?", a: "“Issue key” (ya da “Key”) ve “Summary” (ya da “Title”) içeren bir başlık satırı. Virgülle, noktalı virgülle ve sekmeyle ayrılmış dosyaların hepsi çalışır; bir hesap tablosundan yapıştırılan hücreler de öyle." },
    { q: "Jira Data Center ya da başka takip araçlarıyla çalışır mı?", a: "Evet. Anahtar ve başlık sütunu içeren bir CSV dışa aktarabilen her araç aynı şekilde çalışır: Jira Cloud ve Data Center, Azure DevOps, Linear, bir hesap tablosu üzerinden GitHub issue'ları ya da düz bir liste." },
    { q: "Sonuçlar ne kadar süre saklanır?", a: "Bir oda, herkes ayrıldıktan bir saat sonra silinir. Oda sahibi odayı saklarsa son 50 sonuç gizli sahip bağlantısı üzerinden erişilebilir kalır; böylece CSV daha sonra da indirilebilir." },
  ],
  ctaText: "Dışa aktarım hazır mı? Bir oda aç, dosyayı içe aktar ve bağlantıyı ekibine gönder. Ücretsiz, kayıt gerekmez.",
  ctaLabel: "Ücretsiz oda oluştur",
  relatedTitle: "Okumaya devam et",
  related: [
    { href: '/guide', label: "Adım adım Scrum Poker oturumu nasıl yürütülür?" },
    { href: '/blog/remote-sprint-planning', label: "Uzaktan sprint planlama nasıl yapılır?" },
    { href: '/blog/sprint-planning-checklist', label: "Sprint planlama kontrol listesi" },
    { href: '/sprint-velocity-calculator', label: "Sprint velocity hesaplayıcı" },
    { href: '/blog/free-scrum-poker-tools', label: "En iyi ücretsiz Scrum Poker araçları" },
  ],
};

export default tr;
