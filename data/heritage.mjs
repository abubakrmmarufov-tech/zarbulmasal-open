// Third part of the collection (v0.4): writers after the classical age, one history book and three pieces of living heritage.
// Facts come from the pages listed in `heritageSources`; every page was opened and checked on 2026-12-23.
// Modern verse is under copyright, so these records describe the poets and quote nothing from them.
const localized = (en, tg, fa, ru) => ({ en, tg, fa, ru })
const record = (id, kind, scope, rights, refs, title, description, extra = {}) => ({ id, kind, scope, rights, refs, title, description, ...extra })
const note = "new-editorial"
const facts = "bibliographic-facts"

export const heritageSources = {
  bedil: { label: "Encyclopaedia Iranica · Bīdel, ʿAbd-al-Qāder", url: "https://www.iranicaonline.org/articles/bidel-bedil-mirza-abd-al-qader-b/" },
  bedilTajik: { label: "Khovar news agency · Conference of Bedil scholars in Dushanbe", url: "https://khovar.tj/2017/12/ej-uzuri-ma-damat-dar-dushanbe-amoishi-bedilshinoson-barguzor-meshavad/" },
  lohuti: { label: "Encyclopaedia Iranica · Lahuti, Abu’l-Qasem", url: "https://www.iranicaonline.org/articles/lahuti-abul-qasem/" },
  lohutiTajik: { label: "Rudaki Institute of Language and Literature · Abulqosim Lohuti", url: "https://izar.tj/en/node/640" },
  tursunzoda: { label: "Khovar news agency · Mirzo Tursunzoda, 114 years", url: "https://khovar.tj/2025/05/imr-z-ba-zodr-zi-vassofi-sul-u-d-st-mirzo-tursunzoda-114-sol-pur-meshavad/" },
  loiq: { label: "Encyclopaedia Iranica · Lāyeq Šēr-ʿAli", url: "https://www.iranicaonline.org/articles/layeq-ser-ali/" },
  loiqTajik: { label: "Khovar news agency · Loiq Sherali, 78 years", url: "https://khovar.tj/2019/05/oyad-az-sheru-suhan-b-i-vatan-imr-z-ba-zodr-zi-shoiri-hal-ii-to-ikiston-loi-sheral-78-sol-pur-meshavad/" },
  ghafurov: { label: "Encyclopaedia Iranica · Gafurov, Bobodzhan", url: "https://www.iranicaonline.org/articles/gafurov/" },
  ghafurovTajik: { label: "Khovar news agency · Symposium for 115 years of Bobojon Ghafurov", url: "https://khovar.tj/rus/2023/12/vystuplenie-prezidenta-respubliki-tadzhikistan-emomali-rahmona-na-mezhdunarodnom-simpoziume-bobodzhon-gafurov-krupnejshij-issledovatel-i-propagandist-istorii-tadzhikskogo-naroda-v-chest-115-letiya-aka/" },
  somoni: { label: "National Bank of Tajikistan · Banknotes and coins", url: "https://nbt.tj/en/banknotes_coins/" },
  navruz: { label: "UNESCO · Decision on Navruz (2016)", url: "https://ich.unesco.org/en/decisions/11.COM/10.B.1" },
  sumanak: { label: "UNESCO · Culture of sumanak cooking", url: "https://ich.unesco.org/en/RL/culture-of-sumanak-sumalak-cooking-02336" },
  shashmaqom: { label: "UNESCO · Shashmaqom music", url: "https://ich.unesco.org/en/RL/shashmaqom-music-00089" }
}

const lived = ["birth", "death", "age", "place", "birthPlace", "deathPlace"]

const poets = [
  record("bedil", "poets", "bedil", note, ["bedil", "bedilTajik"], localized("Bedil", "Абдулқодири Бедил", "بیدل دهلوی", "Бедиль"),
    localized(
      "Abdulqadir Bedil (1644–1721) wrote in Persian in India. He is the leading poet of the “Indian style” and is known for difficult, philosophical ghazals. He died in Delhi. Poets in Central Asia imitated him for generations, and singers in Tajikistan still perform his ghazals.",
      "Абдулқодири Бедил (1644–1721) дар Ҳиндустон ба забони форсӣ шеър мегуфт. Ӯ бузургтарин намояндаи «сабки ҳиндӣ» буда, бо ғазалҳои печида ва фалсафиаш машҳур аст. Дар Деҳлӣ даргузашт. Шоирони Осиёи Марказӣ насл ба насл аз ӯ пайравӣ кардаанд ва ҳофизони тоҷик то имрӯз ғазалҳои ӯро месароянд.",
      "عبدالقادر بیدل (۱۶۴۴–۱۷۲۱ میلادی) در هند به فارسی شعر می‌سرود. او برجسته‌ترین شاعر «سبک هندی» است و به غزل‌های دشوار و فلسفی شناخته می‌شود. در دهلی درگذشت. شاعران آسیای مرکزی نسل‌ها از او پیروی کرده‌اند و آوازخوانان تاجیک هنوز غزل‌هایش را به آواز می‌خوانند.",
      "Абдулкадир Бедиль (1644–1721) писал стихи на персидском языке в Индии. Он крупнейший поэт «индийского стиля» и известен сложными философскими газелями. Умер в Дели. Поэты Средней Азии подражали ему из поколения в поколение, а таджикские певцы до сих пор исполняют его газели."),
    { covers: ["birth", "death", "age", "place", "deathPlace"], related: ["shashmaqom"] }),
  record("lohuti", "poets", "lohuti", note, ["lohuti", "lohutiTajik"], localized("Abulqasim Lohuti", "Абулқосим Лоҳутӣ", "ابوالقاسم لاهوتی", "Абулькасим Лахути"),
    localized(
      "Abulqasim Lohuti (1887–1957) was born in Kermanshah, in Iran, and settled in Dushanbe in the 1920s. He wrote the words of the anthem of Soviet Tajikistan and was the first chairman of its Writers’ Union. He died in Moscow.",
      "Абулқосим Лоҳутӣ (1887–1957) дар Кирмоншоҳи Эрон таваллуд шуда, дар солҳои бистуми асри XX дар Душанбе муқим шуд. Ӯ матни суруди миллии Тоҷикистони шӯравиро навишт ва нахустин раиси Иттифоқи нависандагони Тоҷикистон буд. Дар Москва даргузашт.",
      "ابوالقاسم لاهوتی (۱۸۸۷–۱۹۵۷ میلادی) در کرمانشاه ایران زاده شد و در دههٔ ۱۹۲۰ در دوشنبه ساکن شد. او متن سرود ملی تاجیکستان شوروی را نوشت و نخستین رئیس اتحادیهٔ نویسندگان تاجیکستان بود. در مسکو درگذشت.",
      "Абулькасим Лахути (1887–1957) родился в Керманшахе, в Иране, и в 1920-х годах поселился в Душанбе. Он написал слова гимна Советского Таджикистана и был первым председателем Союза писателей республики. Умер в Москве."),
    { covers: lived, related: ["ayni", "tursunzoda"] }),
  record("tursunzoda", "poets", "tursunzoda", note, ["tursunzoda"], localized("Mirzo Tursunzoda", "Мирзо Турсунзода", "میرزا تورسون‌زاده", "Мирзо Турсунзаде"),
    localized(
      "Mirzo Tursunzoda (1911–1977) was born in Qaratogh, in the Hisor valley, and died in Dushanbe. His grave is in the Luchob cemetery there. He is a People’s Poet and a Hero of Tajikistan. From 1946 he led the Writers’ Union of Tajikistan. He is known as a poet of peace and friendship between peoples. One of his long poems is “Pisari Vatan”, “Son of the Homeland”.",
      "Мирзо Турсунзода (1911–1977) дар деҳаи Қаратоғи водии Ҳисор таваллуд шуда, дар Душанбе даргузашт ва дар оромгоҳи Лучоб ба хок супурда шуд. Ӯ Шоири халқии Тоҷикистон ва Қаҳрамони Тоҷикистон аст. Аз соли 1946 раиси Иттифоқи нависандагони Тоҷикистон буд. Ӯро шоири сулҳ ва дӯстии халқҳо меноманд. Достони «Писари Ватан» аз осори ӯст.",
      "میرزا تورسون‌زاده (۱۹۱۱–۱۹۷۷ میلادی) در روستای قره‌تاغ، در درهٔ حصار، زاده شد و در دوشنبه درگذشت و در گورستان لوچاب به خاک سپرده شد. او «شاعر خلقی» و «قهرمان تاجیکستان» است. از سال ۱۹۴۶ رئیس اتحادیهٔ نویسندگان تاجیکستان بود. او را شاعر صلح و دوستی ملت‌ها می‌نامند. منظومهٔ «پسر وطن» از آثار اوست.",
      "Мирзо Турсунзаде (1911–1977) родился в Каратаге, в Гиссарской долине, и умер в Душанбе, где похоронен на кладбище Лучоб. Он народный поэт и Герой Таджикистана. С 1946 года он возглавлял Союз писателей Таджикистана. Его называют певцом мира и дружбы народов. Среди его произведений — поэма «Сын Родины»."),
    { covers: [...lived, "grave"], related: ["lohuti", "loiq"] }),
  record("loiq", "poets", "loiq", note, ["loiq", "loiqTajik"], localized("Loiq Sherali", "Лоиқ Шералӣ", "لایق شیرعلی", "Лоик Шерали"),
    localized(
      "Loiq Sherali (1941–2000) was born in the village of Mazori Sharif near Panjakent and died in Dushanbe. He brought new forms and everyday speech into Tajik poetry. The mother tongue and the homeland are central to his verse. He received the Rudaki State Prize in 1978.",
      "Лоиқ Шералӣ (1941–2000) дар деҳаи Мазори Шарифи Панҷакент таваллуд шуда, дар Душанбе даргузашт. Ӯ ба шеъри тоҷикӣ шаклҳои нав ва забони зиндаи мардумро овард. Забони модарӣ ва Ватан мавзӯъҳои асосии ашъори ӯянд. Соли 1978 сазовори Ҷоизаи давлатии ба номи Рӯдакӣ шуд.",
      "لایق شیرعلی (۱۹۴۱–۲۰۰۰ میلادی) در روستای مزار شریف پنجکنت زاده شد و در دوشنبه درگذشت. او قالب‌های نو و زبان زندهٔ مردم را به شعر تاجیکی آورد. زبان مادری و میهن از موضوع‌های اصلی شعر اوست. در سال ۱۹۷۸ جایزهٔ دولتی رودکی را گرفت.",
      "Лоик Шерали (1941–2000) родился в кишлаке Мазори Шариф близ Пенджикента и умер в Душанбе. Он принёс в таджикскую поэзию новые формы и живую разговорную речь. Главные темы его стихов — родной язык и родина. В 1978 году он получил Государственную премию имени Рудаки."),
    { covers: lived, related: ["tursunzoda"] })
]

const history = [
  record("ismoil-somoni", "history", "ismoil-somoni", note, ["bukhara", "bukharaUnesco", "somoni"], localized("Ismoil Somoni", "Исмоили Сомонӣ", "اسماعیل سامانی", "Исмаил Самани"),
    localized(
      "Ismoil Somoni (849–907) was a Samanid emir who ruled from 892 to 907. In Tajikistan he is honoured as the founder of the first centralized Tajik state. His tomb in Bukhara is a masterpiece of tenth-century architecture. Tajikistan’s currency, the somoni, has carried his name since 2000.",
      "Исмоили Сомонӣ (849–907) аз амирони Сомонӣ буд ва солҳои 892–907 ҳукмронӣ кард. Дар Тоҷикистон ӯро поягузори нахустин давлати мутамаркази тоҷикон медонанд. Мақбараи ӯ дар Бухоро аз шоҳкориҳои меъмории асри X аст. Пули миллии Тоҷикистон, сомонӣ, аз соли 2000 номи ӯро дорад.",
      "اسماعیل سامانی (۸۴۹–۹۰۷ میلادی) از امیران سامانی بود و از ۸۹۲ تا ۹۰۷ فرمان راند. در تاجیکستان او را بنیان‌گذار نخستین دولت متمرکز تاجیکان می‌دانند. آرامگاه او در بخارا از شاهکارهای معماری سدهٔ دهم است. پول ملی تاجیکستان، سامانی، از سال ۲۰۰۰ نام او را دارد.",
      "Исмаил Самани (849–907) — саманидский эмир, правивший в 892–907 годах. В Таджикистане его чтят как основателя первого централизованного государства таджиков. Его мавзолей в Бухаре — шедевр архитектуры X века. С 2000 года его имя носит национальная валюта Таджикистана — сомони."),
    { covers: ["birth", "death", "age", "reign", "grave", "place"], related: ["samanids", "bukhara"] }),
  record("navruz", "history", "navruz", note, ["navruz", "sumanak"], localized("Navruz", "Наврӯз", "نوروز", "Навруз"),
    localized(
      "Navruz, “new day”, is the spring New Year. In Tajikistan and many other countries it begins on 21 March. Families gather around a festive table, put on new clothes and visit relatives and neighbours. Tajik women cook sumanak from sprouted wheat. UNESCO recognizes both Navruz and the cooking of sumanak as living heritage.",
      "Наврӯз, яъне «рӯзи нав», соли нави баҳорист. Дар Тоҷикистон ва бисёр кишварҳои дигар он 21 март оғоз мешавад. Мардум дастархони идона меороянд, либоси нав мепӯшанд ва ба дидорбинии хешу ҳамсояҳо мераванд. Занони тоҷик аз гандуми сабзонида суманак мепазанд. ЮНЕСКО ҳам Наврӯз ва ҳам суманакпазиро ҳамчун мероси фарҳангии ғайримоддӣ эътироф кардааст.",
      "نوروز، یعنی «روز نو»، سال نو بهاری است. در تاجیکستان و بسیاری از کشورهای دیگر از ۲۱ مارس آغاز می‌شود. مردم سفرهٔ جشن می‌آرایند، لباس نو می‌پوشند و به دیدار خویشان و همسایگان می‌روند. زنان تاجیک از گندم جوانه‌زده سمنک (سمنو) می‌پزند. یونسکو نوروز و پختن سمنک را میراث فرهنگی ناملموس شناخته است.",
      "Навруз, то есть «новый день», — весенний Новый год. В Таджикистане и многих других странах он наступает 21 марта. Люди накрывают праздничный стол, надевают новую одежду, навещают родных и соседей. Таджикские женщины варят суманак из проросшей пшеницы. ЮНЕСКО признала Навруз и приготовление суманака нематериальным культурным наследием."),
    { covers: ["exact"] }),
  record("shashmaqom", "history", "shashmaqom", note, ["shashmaqom"], localized("Shashmaqom", "Шашмақом", "شش‌مقام", "Шашмаком"),
    localized(
      "Shashmaqom, “six maqoms”, is the classical music of Tajikistan and Uzbekistan. It brings singing, instruments and poetry together, and Bukhara was its historic centre. Singers perform with lutes, fiddles, frame drums and flutes. UNESCO placed it on its list of living heritage in 2008.",
      "Шашмақом, яъне «шаш мақом», мусиқии классикии Тоҷикистон ва Ӯзбекистон аст. Дар он овоз, соз ва шеър ба ҳам меоянд. Маркази таърихии он Бухоро буд. Ҳофизон онро бо танбӯр, ғиҷҷак, доира ва най месароянд. ЮНЕСКО онро соли 2008 ба феҳристи мероси фарҳангии ғайримоддӣ дохил кард.",
      "شش‌مقام، یعنی «شش مقام»، موسیقی کلاسیک تاجیکستان و ازبکستان است. در آن آواز، ساز و شعر به هم می‌پیوندند. مرکز تاریخی آن بخارا بود. خوانندگان آن را با تنبور، غیچک، دایره و نی اجرا می‌کنند. یونسکو در سال ۲۰۰۸ آن را در فهرست میراث فرهنگی ناملموس ثبت کرد.",
      "Шашмаком, то есть «шесть макомов», — классическая музыка Таджикистана и Узбекистана. В нём соединяются голос, инструменты и поэзия. Его историческим центром была Бухара. Певцы исполняют его в сопровождении танбура, гиджака, дойры и ная. В 2008 году ЮНЕСКО внесла его в список нематериального культурного наследия."),
    { covers: ["count", "instrument"], related: ["bedil", "bukhara"] })
]

const books = [
  record("tojikon", "books", "ghafurov", facts, ["ghafurovTajik", "ghafurov"], localized("The Tajiks, by Bobojon Ghafurov", "«Тоҷикон»-и Бобоҷон Ғафуров", "تاجیکان، نوشتهٔ باباجان غفوراف", "«Таджики» Бободжона Гафурова"),
    localized(
      "The historian Bobojon Ghafurov (1908–1977) was born near Khujand. His best-known book, “The Tajiks”, came out in Moscow in 1972. It tells the history of the Tajik people from ancient times. He played a large part in setting up the Academy of Sciences of Tajikistan and was named a Hero of Tajikistan in 1997.",
      "Муаррих Бобоҷон Ғафуров (1908–1977) дар наздикии Хуҷанд таваллуд шудааст. Машҳуртарин китоби ӯ «Тоҷикон» соли 1972 дар Москва чоп шуд. Он таърихи халқи тоҷикро аз замонҳои қадим нақл мекунад. Ӯ дар таъсиси Академияи илмҳои Тоҷикистон саҳми калон дошт. Соли 1997 ба ӯ унвони Қаҳрамони Тоҷикистон дода шуд.",
      "باباجان غفوراف (۱۹۰۸–۱۹۷۷ میلادی)، تاریخ‌نگار تاجیک، در نزدیکی خجند زاده شد. مشهورترین کتاب او، «تاجیکان»، در سال ۱۹۷۲ در مسکو منتشر شد. این کتاب تاریخ مردم تاجیک را از روزگار باستان بازمی‌گوید. او در بنیان‌گذاری آکادمی علوم تاجیکستان سهم بزرگی داشت. در سال ۱۹۹۷ عنوان «قهرمان تاجیکستان» به او داده شد.",
      "Историк Бободжон Гафуров (1908–1977) родился близ Худжанда. Его самая известная книга «Таджики» вышла в Москве в 1972 году. Она рассказывает историю таджикского народа с древнейших времён. Он сыграл большую роль в создании Академии наук Таджикистана. В 1997 году ему присвоили звание Героя Таджикистана."),
    { covers: ["birth", "death", "age", "place", "birthPlace", "written"] })
]

export const heritageRecords = { poets, history, books }
