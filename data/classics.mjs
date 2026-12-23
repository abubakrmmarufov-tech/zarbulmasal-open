// Second part of the collection (v0.3): writers from Firdavsi to Ayni, with their verses, books and words.
// Facts come from the pages listed in `classicSources`; every page was opened and checked on 2026-12-23.
const localized = (en, tg, fa, ru) => ({ en, tg, fa, ru })
const excerpt = (fa, tg, en, ru) => localized(en, tg, fa, ru)
const record = (id, kind, scope, rights, refs, title, description, extra = {}) => ({ id, kind, scope, rights, refs, title, description, ...extra })
const note = "new-editorial"
const facts = "bibliographic-facts"
const text = "public-domain-original"
const folk = "traditional-short-expression"

export const classicSources = {
  fitzwilliam: { label: "Fitzwilliam Museum, Cambridge · Ferdowsi: the Poet and the Legend", url: "https://shahnameh.fitzmuseum.cam.ac.uk/ferdowsi" },
  agaKhan: { label: "Aga Khan Museum · Folio from the Shahnameh of Shah Tahmasp", url: "https://collections.agakhanmuseum.org/collection/artifact/the-death-of-zahhak-akm155" },
  shahnamaOpening: { label: "Ganjoor · Shahnama, opening section", url: "https://ganjoor.net/ferdousi/shahname/aghaz/sh1" },
  ferdowsiLife: { label: "Encyclopaedia Iranica · Ferdowsi, life", url: "https://www.iranicaonline.org/articles/ferdowsi-i/" },
  khayyam: { label: "MacTutor, University of St Andrews · Omar Khayyam", url: "https://mathshistory.st-andrews.ac.uk/Biographies/Khayyam/" },
  khayyamLife: { label: "Encyclopaedia Iranica · Omar Khayyam, life", url: "https://www.iranicaonline.org/articles/khayyam-omar/khayyam-omar-i-life/" },
  khayyamPoem: { label: "Ganjoor · Khayyam, quatrain 66", url: "https://ganjoor.net/khayyam/robaee/sh66" },
  nosir: { label: "Princeton University Library · Nāṣir-i Khusraw", url: "https://dpul.princeton.edu/badakhshan_collection/feature/na-ir-i-khusraw" },
  nosirPortrait: { label: "Institute of Ismaili Studies · Nasir Khusraw: A Portrait (PDF)", url: "https://iis.ac.uk/wp-content/uploads/2024/10/hunsberger_khusraw_portrait-269198911.pdf" },
  nosirPoem: { label: "Ganjoor · Nasir Khusraw, ode 6", url: "https://ganjoor.net/naserkhosro/divann/ghaside-naser/sh6" },
  rumi: { label: "Dar al-Masnavi · Rumi and His Place in the History of Sufism (PDF)", url: "https://www.dar-al-masnavi.org/pdf/gamard.rumi.essay.pdf" },
  rumiLife: { label: "Dar al-Masnavi · The Life and Works of Rumi (PDF)", url: "https://www.dar-al-masnavi.org/mawlana.encyclopaedia.pdf" },
  rumiTomb: { label: "Ministry of Culture and Tourism of Türkiye · Konya", url: "https://www.ktb.gov.tr/EN-99279/konya.html" },
  masnaviOpening: { label: "Ganjoor · Masnavi, book 1, opening", url: "https://ganjoor.net/moulavi/masnavi/daftar1/sh1" },
  hafez: { label: "EBSCO Research Starters · Hafiz", url: "https://www.ebsco.com/research-starters/biography/hafiz" },
  hafezLife: { label: "Encyclopaedia Iranica · Hafez, life and times", url: "https://www.iranicaonline.org/articles/hafez-ii/" },
  hafezTajik: { label: "Rudaki Institute of Language and Literature · The language of Hafiz’s ghazals", url: "https://izar.tj/ru/node/1301" },
  hafezPoem: { label: "Ganjoor · Hafez, ghazal 3", url: "https://ganjoor.net/hafez/ghazal/sh3" },
  kamol: { label: "Khovar news agency · 700 years of Kamol Khujandi", url: "https://khovar.tj/2020/10/suhanronii-peshvoi-millat-emomal-ra-mon-dar-simpoziumi-bajnalmilal-ba-iftihori-700-solagii-kamoli-hu-and88/" },
  kamolLife: { label: "Ministry of Internal Affairs of Tajikistan · Kamol Khujandi", url: "https://www.mvd.tj/57-kamoli-huand.html" },
  kamolIranica: { label: "Encyclopaedia Iranica · Kamāl Khojandi", url: "https://www.iranicaonline.org/articles/kamal-kojandi/" },
  kamolPoem: { label: "Ganjoor · Kamol Khujandi, ghazal 773", url: "https://ganjoor.net/khojandi/ghazalkk/sh773" },
  jomi: { label: "Khovar news agency · Honouring Abdurahman Jomi", url: "https://khovar.tj/2014/09/buzurgdoshti-mavlono-abdura-1203-moni-1206-om-1251/" },
  jomiLife: { label: "Encyclopaedia Iranica · Jāmi, life and works", url: "https://www.iranicaonline.org/articles/jami-i/" },
  jomiTomb: { label: "Golha Project · Jami", url: "https://www.golha.co.uk/en/people/543" },
  baharestan: { label: "University of Oregon · Al-Beharistan (The Abode of Nature)", url: "https://expo.uoregon.edu/spotlight/medieval-manuscripts/feature/al-beharistan-the-abode-of-nature" },
  baharestanLesson: { label: "Donish.org · Tajik literature, grade 9: Bahoriston", url: "https://donish.org/ru/course/learn/32-adabiyoti-tojik-sinfi-9/lesson/309--bahoriston-.-sababi-navishta-shudani-asar--sokht-va-tarkibi-on" },
  ayni: { label: "Committee on Language and Terminology of Tajikistan · Sadriddin Ayni", url: "https://kumitaizabon.tj/tg/print/152" },
  ayniLife: { label: "Hamilton College · Central Asian history: Sadriddin Ayni", url: "https://academics.hamilton.edu/central-asian-history/khalid-reformers" },
  scripts: { label: "Omniglot · Tajik alphabets", url: "https://www.omniglot.com/writing/tajik.htm" },
  scriptsAyni: { label: "Rudaki Institute of Language and Literature · Ayni and the change of alphabet", url: "https://izar.tj/en/node/975" },
  badakhshanWisdom: { label: "University of Central Asia · Badakhshan Folk Wisdom (PDF, in Tajik)", url: "https://ucentralasia.org/media/qdwmxd3s/badakhshan-folk-wisdom-book-taj.pdf" },
  friendProverb: { label: "Ovozi Tojik newspaper · On choosing friends", url: "https://ovozitojik.uz/news/15385" },
  donish: { label: "Moʿin Persian Dictionary · dānish", url: "https://vajehyab.com/moein/%D8%AF%D8%A7%D9%86%D8%B4" },
  nay: { label: "Moʿin Persian Dictionary · nay", url: "https://vajehyab.com/moein/%D9%86%DB%8C" },
  qofila: { label: "Moʿin Persian Dictionary · qāfila", url: "https://vajehyab.com/moein/%D9%82%D8%A7%D9%81%D9%84%D9%87" }
}

const poets = [
  record("ferdowsi", "poets", "ferdowsi", note, ["fitzwilliam", "ferdowsiLife", "agaKhan"], localized("Ferdowsi", "Абулқосим Фирдавсӣ", "ابوالقاسم فردوسی", "Абулькасим Фирдоуси"),
    localized(
      "Abulqasim Ferdowsi was born around 940 in or near the city of Tus. He worked on the Shahnama for more than thirty years and completed it in 1010. He died in 1020 or 1025 and was buried in his own garden in Tus, where his mausoleum stands today.",
      "Абулқосим Фирдавсӣ тақрибан соли 940 дар шаҳри Тӯс ё наздикии он таваллуд шудааст. Ӯ «Шоҳнома»-ро беш аз сӣ сол навишт ва соли 1010 ба анҷом расонд. Соли 1020 ё 1025 даргузашт ва дар боғи худ дар Тӯс ба хок супурда шуд. Имрӯз мақбараи ӯ дар ҳамон ҷост.",
      "ابوالقاسم فردوسی حدود سال ۹۴۰ میلادی در شهر توس یا نزدیکی آن زاده شد. او بیش از سی سال به سرودن شاهنامه مشغول بود و آن را در سال ۱۰۱۰ میلادی به پایان رساند. در ۱۰۲۰ یا ۱۰۲۵ درگذشت و در باغ خود در توس به خاک سپرده شد. آرامگاه او امروز همان‌جاست.",
      "Абулькасим Фирдоуси родился около 940 года в городе Тусе или рядом с ним. Он писал «Шахнаме» больше тридцати лет и завершил поэму в 1010 году. Он умер в 1020 или 1025 году и был похоронен в собственном саду в Тусе, где сейчас стоит его мавзолей."),
    { covers: ["birth", "death", "duration", "place", "birthPlace", "deathPlace", "grave", "written"], related: ["shahnama", "knowledge-couplet"] }),
  record("khayyam", "poets", "khayyam", note, ["khayyam", "khayyamLife"], localized("Omar Khayyam", "Умари Хайём", "عمر خیام", "Омар Хайям"),
    localized(
      "Omar Khayyam (1048–1131) was born and died in Nishapur, and his grave is there. He was a mathematician and astronomer who also wrote poetry. He helped reform the calendar in 1079. Many quatrains carry his name, but only some of them are certainly his.",
      "Умари Хайём (1048–1131) дар Нишопур таваллуд шуда, ҳамон ҷо даргузашт ва ба хок супурда шуд. Ӯ риёзидон ва ситорашинос буд ва шеър ҳам мегуфт. Соли 1079 дар ислоҳи тақвим саҳм гирифт. Рубоиёти зиёдеро ба ӯ нисбат медиҳанд, вале танҳо қисме аз онҳо бешубҳа аз они ӯст.",
      "عمر خیام (۱۰۴۸–۱۱۳۱ میلادی) در نیشابور زاده شد و همان‌جا درگذشت و به خاک سپرده شد. او ریاضی‌دان و ستاره‌شناس بود و شعر هم می‌سرود. در سال ۱۰۷۹ در اصلاح تقویم سهم داشت. رباعی‌های بسیاری به او نسبت داده می‌شود، اما تنها بخشی از آن‌ها بی‌تردید از اوست.",
      "Омар Хайям (1048–1131) родился и умер в Нишапуре, там же находится его могила. Он был математиком и астрономом и писал стихи. В 1079 году он участвовал в реформе календаря. Ему приписывают множество четверостиший, но лишь часть из них точно принадлежит ему."),
    { covers: ["birth", "death", "age", "place", "birthPlace", "deathPlace", "grave"], related: ["caravan-of-life"] }),
  record("nosir-khusrav", "poets", "nosir", note, ["nosir", "nosirPortrait"], localized("Nasir Khusraw", "Носири Хусрав", "ناصر خسرو", "Насир Хосров"),
    localized(
      "Nasir Khusraw was born in 1004 in Qubodiyon, in the southwest of present-day Tajikistan. He travelled to Cairo and Mecca and became the chief Ismaili preacher in Khorasan. He later took refuge in Yumgan, in Badakhshan, and died there between 1072 and 1088. Pilgrims still visit his shrine.",
      "Носири Хусрав соли 1004 дар Қубодиён, дар ҷанубу ғарби Тоҷикистони имрӯза, таваллуд шудааст. Ӯ ба Қоҳира ва Макка сафар кард ва дар Хуросон сарвари доиён, яъне мубаллиғони исмоилӣ, шуд. Баъдтар ба Юмгони Бадахшон паноҳ бурд ва дар байни солҳои 1072 ва 1088 ҳамон ҷо даргузашт. Мақбараи ӯ то имрӯз зиёратгоҳ аст.",
      "ناصر خسرو در سال ۱۰۰۴ میلادی در قبادیان، در جنوب غربی تاجیکستان امروز، زاده شد. او به قاهره و مکه سفر کرد و در خراسان سرپرست داعیان اسماعیلی شد. بعدها به یمگان بدخشان پناه برد و میان سال‌های ۱۰۷۲ و ۱۰۸۸ همان‌جا درگذشت. آرامگاه او هنوز زیارتگاه است.",
      "Насир Хосров родился в 1004 году в Кубодиёне, на юго-западе современного Таджикистана. Он побывал в Каире и Мекке и стал главным исмаилитским проповедником в Хорасане. Позже он нашёл убежище в Юмгане, в Бадахшане, и умер там между 1072 и 1088 годами. Его гробница до сих пор привлекает паломников."),
    { covers: ["birth", "death", "place", "birthPlace", "deathPlace", "grave"], related: ["tree-of-knowledge", "safarnama"] }),
  record("rumi", "poets", "rumi", note, ["rumi", "rumiLife", "rumiTomb"], localized("Rumi (Jalal al-Din Balkhi)", "Ҷалолиддини Балхӣ (Румӣ)", "جلال‌الدین محمد بلخی (مولوی)", "Джалаладдин Руми (Балхи)"),
    localized(
      "Jalal al-Din Balkhi, known as Rumi, lived from 1207 to 1273. His family came from the Balkh region, and he was probably born in Vakhsh, in today’s Tajikistan. He settled in Konya, where he died and where his mausoleum stands. His best-known work is the Masnavi.",
      "Ҷалолиддини Балхӣ, ки бо номи Румӣ ва Мавлоно машҳур аст, солҳои 1207–1273 зиндагӣ кардааст. Хонадони ӯ аз сарзамини Балх буд ва худи ӯ эҳтимолан дар Вахш, дар Тоҷикистони имрӯза, таваллуд шудааст. Ӯ дар Қуния муқим шуд ва ҳамон ҷо даргузашт. Мақбараи ӯ низ дар Қуния аст. Машҳуртарин асараш «Маснавӣ» мебошад.",
      "جلال‌الدین محمد بلخی، معروف به مولوی و مولانا، از ۱۲۰۷ تا ۱۲۷۳ میلادی زندگی کرد. خانواده‌اش از سرزمین بلخ بود و خود او به احتمال زیاد در وخش، در تاجیکستان امروز، زاده شد. او در قونیه ساکن شد و همان‌جا درگذشت. آرامگاهش نیز در قونیه است. مشهورترین اثرش مثنوی است.",
      "Джалаладдин Балхи, известный как Руми, жил в 1207–1273 годах. Его семья происходила из области Балх, а сам он, вероятно, родился в Вахше, на территории современного Таджикистана. Он поселился в Конье и там умер. В Конье стоит и его мавзолей. Его самое известное произведение — «Маснави»."),
    { covers: ["birth", "death", "age", "place", "birthPlace", "deathPlace", "grave"], related: ["reed-song", "masnavi"] }),
  record("hafez", "poets", "hafez", note, ["hafez", "hafezLife", "hafezTajik"], localized("Hafez of Shiraz", "Ҳофизи Шерозӣ", "حافظ شیرازی", "Хафиз Ширази"),
    localized(
      "Hafez of Shiraz was a fourteenth-century poet and a master of the ghazal. He was born in Shiraz between about 1315 and 1320 and died there around 1390. His tomb is one of the city’s most popular monuments. People still open his collected poems, the Divan, to look for a sign about the future.",
      "Ҳофизи Шерозӣ шоири асри XIV ва устоди ғазал буд. Ӯ тахминан дар байни солҳои 1315 ва 1320 дар Шероз таваллуд шуда, тақрибан соли 1390 ҳамон ҷо даргузашт. Оромгоҳи ӯ аз машҳуртарин ёдгориҳои Шероз аст. Мардум то имрӯз аз девони ӯ фол мекушоянд.",
      "حافظ شیرازی شاعر سدهٔ چهاردهم میلادی و استاد غزل بود. او حدود سال‌های ۱۳۱۵ تا ۱۳۲۰ میلادی در شیراز زاده شد و حدود ۱۳۹۰ همان‌جا درگذشت. آرامگاهش از مشهورترین یادگارهای شیراز است. مردم هنوز هم دیوان او را برای فال گرفتن باز می‌کنند.",
      "Хафиз Ширази — поэт XIV века, мастер газели. Он родился в Ширазе примерно между 1315 и 1320 годами и умер там же около 1390 года. Его гробница — один из самых известных памятников города. По его «Дивану» люди до сих пор гадают о будущем."),
    { covers: ["birth", "death", "age", "place", "birthPlace", "deathPlace", "grave"], related: ["shirazi-turk"] }),
  record("kamol", "poets", "kamol", note, ["kamol", "kamolLife", "kamolIranica"], localized("Kamol Khujandi", "Камоли Хуҷандӣ", "کمال خجندی", "Камол Худжанди"),
    localized(
      "Kamol Khujandi (about 1320–1400) was a fourteenth-century ghazal poet. He was born in Khujand, in the north of today’s Tajikistan, and later settled in Tabriz. He died there and was buried in his own garden.",
      "Камоли Хуҷандӣ (тақрибан 1320–1400) шоири ғазалсарои асри XIV буд. Ӯ дар Хуҷанд, дар шимоли Тоҷикистони имрӯза, таваллуд шуда, баъдтар дар Табрез муқим шуд. Ҳамон ҷо даргузашт ва дар боғи худ ба хок супурда шуд.",
      "کمال خجندی (حدود ۱۳۲۰–۱۴۰۰ میلادی) شاعر غزل‌سرای سدهٔ چهاردهم بود. او در خجند، در شمال تاجیکستان امروز، زاده شد و بعدها در تبریز ساکن شد. همان‌جا درگذشت و در باغ خود به خاک سپرده شد.",
      "Камол Худжанди (около 1320–1400) — поэт XIV века, мастер газели. Он родился в Худжанде, на севере современного Таджикистана, а позже поселился в Тебризе. Там он умер и был похоронен в собственном саду."),
    { covers: ["birth", "death", "age", "place", "birthPlace", "deathPlace", "grave"], related: ["by-my-eyes"] }),
  record("jomi", "poets", "jomi", note, ["jomi", "jomiLife", "jomiTomb", "baharestan"], localized("Jami (Abd al-Rahman Jami)", "Абдурраҳмони Ҷомӣ", "عبدالرحمان جامی", "Абдуррахман Джами"),
    localized(
      "Abd al-Rahman Jami (1414–1492) was a poet and scholar. He was born in Kharjerd, in the Jam district of Khorasan, and wrote for many years in Herat, where he died and is buried. His works include the Haft Awrang, a set of seven long poems, and the Baharestan.",
      "Абдурраҳмони Ҷомӣ (1414–1492) шоир ва донишманд буд. Ӯ дар Харҷирди вилояти Ҷом, дар Хуросон, таваллуд шуда, солҳои зиёд дар Ҳирот эҷод кард. Ҳамон ҷо даргузашт ва ба хок супурда шуд. «Ҳафт авранг», ки аз ҳафт маснавӣ иборат аст, ва «Баҳористон» аз осори ӯст.",
      "عبدالرحمان جامی (۱۴۱۴–۱۴۹۲ میلادی) شاعر و دانشمند بود. او در خرجرد، در ولایت جام خراسان، زاده شد و سال‌های بسیار در هرات به نوشتن و سرودن پرداخت. همان‌جا درگذشت و به خاک سپرده شد. هفت اورنگ، شامل هفت مثنوی، و بهارستان از آثار اوست.",
      "Абдуррахман Джами (1414–1492) — поэт и учёный. Он родился в Харджерде, в области Джам в Хорасане, и много лет писал в Герате, где умер и похоронен. Среди его произведений — «Хафт авранг», цикл из семи поэм, и «Бахаристан»."),
    { covers: ["birth", "death", "age", "place", "birthPlace", "deathPlace", "grave", "count"], related: ["baharestan"] }),
  record("ayni", "poets", "ayni", note, ["ayni", "ayniLife"], localized("Sadriddin Ayni", "Садриддин Айнӣ", "صدرالدین عینی", "Садриддин Айни"),
    localized(
      "Sadriddin Ayni (1878–1954) was born in the village of Soktare in the Bukhara region. He is regarded as the founder of Tajik realist prose. In 1951 he was elected the first president of the Academy of Sciences of Tajikistan. He died in Dushanbe and is buried there in the park that bears his name.",
      "Садриддин Айнӣ (1878–1954) дар деҳаи Соктареи вилояти Бухоро таваллуд шудааст. Ӯро асосгузори насри реалистии тоҷик мешуморанд. Соли 1951 аввалин президенти Академияи илмҳои Тоҷикистон интихоб шуд. Дар Душанбе даргузашт. Оромгоҳаш дар ҳамин шаҳр, дар боғест, ки номи ӯро дорад.",
      "صدرالدین عینی (۱۸۷۸–۱۹۵۴ میلادی) در روستای ساکتری در ولایت بخارا زاده شد. او را بنیان‌گذار نثر واقع‌گرای تاجیک می‌دانند. در سال ۱۹۵۱ نخستین رئیس آکادمی علوم تاجیکستان شد. در دوشنبه درگذشت و در همین شهر، در پارکی که نام او را دارد، به خاک سپرده شد.",
      "Садриддин Айни (1878–1954) родился в кишлаке Соктаре Бухарской области. Его считают основоположником таджикской реалистической прозы. В 1951 году он был избран первым президентом Академии наук Таджикистана. Он умер в Душанбе и похоронен там же, в парке, который носит его имя."),
    { covers: ["birth", "death", "age", "place", "birthPlace", "deathPlace", "grave"], related: ["yoddoshtho", "tajik-scripts"] })
]

const poems = [
  record("knowledge-couplet", "poems", "ferdowsi", text, ["shahnamaOpening"], localized("Whoever is wise is strong", "Тавоно бувад, ҳар кӣ доно бувад", "توانا بود هر که دانا بود", "Силён тот, кто мудр"),
    localized(
      "This couplet stands near the opening of the Shahnama. Ferdowsi says that knowledge gives a person strength and keeps an old heart young.",
      "Ин байт дар оғози «Шоҳнома» омадааст. Ба гуфтаи Фирдавсӣ, дониш ба инсон қувват мебахшад ва дили пирро ҷавон нигоҳ медорад.",
      "این بیت در آغاز شاهنامه آمده است. فردوسی می‌گوید دانش به انسان نیرو می‌دهد و دل پیر را جوان نگه می‌دارد.",
      "Этот бейт стоит в начале «Шахнаме». Фирдоуси говорит, что знание даёт человеку силу и сохраняет молодость старому сердцу."),
    { excerpt: excerpt("توانا بود هر که دانا بود\nز دانش دل پیر برنا بود", "Тавоно бувад, ҳар кӣ доно бувад,\nЗи дониш дили пир барно бувад.", "Whoever is wise is strong;\nknowledge makes an old heart young.", "Силён тот, кто мудр:\nот знания и старое сердце молодо."),
      related: ["word-donish", "shahnama", "tree-of-knowledge"] }),
  record("caravan-of-life", "poems", "khayyam", text, ["khayyamPoem", "khayyam"], localized("The caravan of life", "Ин қофилаи умр", "این قافلهٔ عمر", "Караван жизни"),
    localized(
      "The quatrain compares life to a caravan passing by and asks the reader to hold on to a joyful moment. Ganjoor prints it among Khayyam’s quatrains, though the authorship of many of these poems is uncertain.",
      "Ин рубоӣ умрро ба қофилаи гузарон монанд мекунад ва мегӯяд, ки лаҳзаи шодиро ғанимат донед. Он дар сомонаи «Ганҷур» дар қатори рубоиёти Хайём омадааст, гарчанде муаллифи бисёре аз ин рубоиҳо аниқ нест.",
      "این رباعی عمر را به قافله‌ای گذران تشبیه می‌کند و می‌گوید لحظهٔ شاد را دریابید. گنجور آن را در میان رباعیات خیام آورده است، هرچند سرایندهٔ بسیاری از این رباعی‌ها قطعی نیست.",
      "Четверостишие сравнивает жизнь с проходящим караваном и советует ценить радостный миг. На сайте «Ганджур» оно помещено среди рубаи Хайяма, хотя авторство многих из них не доказано."),
    { excerpt: excerpt("این قافلهٔ عمر عجب می‌گذرد\nدریاب دمی که با طرب می‌گذرد", "Ин қофилаи умр аҷаб мегузарад,\nДарёб даме, ки бо тараб мегузарад.", "How strangely this caravan of life goes by!\nHold on to the moment that passes in joy.", "Как удивительно проходит караван жизни!\nЛови миг, который проходит в радости."),
      related: ["word-qofila"] }),
  record("tree-of-knowledge", "poems", "nosir", text, ["nosirPoem"], localized("If your tree bears the fruit of knowledge", "Дарахти ту гар бори дониш бигирад", "درخت تو گر بار دانش بگیرد", "Если твоё дерево даст плод знания"),
    localized(
      "Nasir Khusraw pictures a person as a tree and knowledge as its fruit. The poem begins by telling the reader not to blame fate, because someone who has knowledge can rise above it.",
      "Носири Хусрав инсонро ба дарахт ва донишро ба меваи он монанд мекунад. Дар оғози шеър ӯ мегӯяд, ки тақдирро накӯҳиш макун, зеро шахси донишманд аз он болотар меравад.",
      "ناصر خسرو انسان را به درخت و دانش را به میوهٔ آن تشبیه می‌کند. شعر با این سخن آغاز می‌شود که روزگار را نکوهش مکن، زیرا انسان دانا از آن فراتر می‌رود.",
      "Насир Хосров сравнивает человека с деревом, а знание — с его плодом. Стихотворение начинается с совета не винить судьбу: знающий человек способен подняться над ней."),
    { excerpt: excerpt("درخت تو گر بار دانش بگیرد\nبه زیر آوری چرخ نیلوفری را", "Дарахти ту гар бори дониш бигирад,\nБа зер оварӣ чархи нилуфариро.", "If your tree bears the fruit of knowledge,\nyou will bring down the azure wheel of heaven.", "Если твоё дерево даст плод знания,\nты подчинишь себе лазурный небосвод."),
      related: ["word-donish", "knowledge-couplet"] }),
  record("reed-song", "poems", "rumi", text, ["masnaviOpening", "rumi"], localized("The song of the reed", "Бишнав ин най", "بشنو این نی", "Песнь тростника"),
    localized(
      "The Masnavi opens with the voice of a reed flute that complains of separation. In the next couplet the reed says it was cut from the reed bed. The first line is worded differently in some editions.",
      "«Маснавӣ» бо овози най оғоз мешавад, ки аз ҷудоӣ шикоят мекунад. Дар байти баъдӣ най мегӯяд, ки ӯро аз найистон буридаанд. Дар баъзе нашрҳо мисраи аввал ба гунаи дигар омадааст.",
      "مثنوی با صدای نی آغاز می‌شود که از جدایی شکایت می‌کند. در بیت بعد، نی می‌گوید که او را از نیستان بریده‌اند. در برخی چاپ‌ها مصراع نخست به گونه‌ای دیگر آمده است.",
      "«Маснави» начинается голосом ная — тростниковой флейты, которая жалуется на разлуку. В следующем бейте тростник говорит, что его вырезали из родных зарослей. В некоторых изданиях первая строка звучит иначе."),
    { excerpt: excerpt("بشنو این نی چون شکایت می‌کند\nاز جدایی‌ها حکایت می‌کند", "Бишнав ин най чун шикоят мекунад,\nАз ҷудоиҳо ҳикоят мекунад.", "Listen to this reed, how it complains\nand tells its tale of separations.", "Послушай, как жалуется этот най,\nрассказывая о разлуках."),
      related: ["word-nay", "masnavi"] }),
  record("shirazi-turk", "poems", "hafez", text, ["hafezPoem"], localized("Samarkand and Bukhara for a beauty mark", "Агар он турки шерозӣ", "اگر آن ترک شیرازی", "Самарканд и Бухара за родинку"),
    localized(
      "Hafez would give away Samarkand and Bukhara for the dark beauty mark of his beloved. The exaggeration shows how much a kind glance is worth to him.",
      "Ҳофиз барои холи сиёҳи маҳбуб Самарқанду Бухороро мебахшад. Ин муболиға нишон медиҳад, ки илтифоти ёр барои шоир чӣ қадар арзиш дорад.",
      "حافظ برای خال سیاه محبوب سمرقند و بخارا را می‌بخشد. این اغراق نشان می‌دهد که مهر یار برای شاعر چه ارزشی دارد.",
      "Хафиз готов отдать Самарканд и Бухару за родинку возлюбленной. Преувеличение показывает, как дорога поэту её благосклонность."),
    { excerpt: excerpt("اگر آن ترک شیرازی به دست آرد دل ما را\nبه خال هندویش بخشم سمرقند و بخارا را", "Агар он турки шерозӣ ба даст орад дили моро,\nБа холи ҳиндуяш бахшам Самарқанду Бухороро.", "If that Turk of Shiraz would take my heart in hand,\nfor the dark beauty mark I would give Samarkand and Bukhara.", "Если та ширазская турчанка примет моё сердце,\nза её родинку я отдам Самарканд и Бухару.") }),
  record("by-my-eyes", "poems", "kamol", text, ["kamolPoem"], localized("“By my eyes!”", "Гуфтам: ба чашм!", "گفتم: به چشم!", "«Слушаюсь!» — сказал я"),
    localized(
      "The beloved gives one order after another, and the poet always answers “ba chashm”, literally “on my eyes”: “gladly, as you wish”. The first orders are about looking, so the phrase also keeps its literal meaning.",
      "Ёр паиҳам фармон медиҳад ва шоир ҳар бор «ба чашм» мегӯяд, яъне «бо ҷону дил». Фармонҳои аввал ба нигоҳ кардан дахл доранд, аз ин рӯ калимаи «чашм» маънои аслии худро ҳам ҳифз мекунад.",
      "یار پی‌درپی فرمان می‌دهد و شاعر هر بار «به چشم» می‌گوید، یعنی «با جان و دل». فرمان‌های نخست دربارهٔ نگاه کردن است، پس واژهٔ «چشم» معنای اصلی خود را هم نگه می‌دارد.",
      "Возлюбленная отдаёт одно повеление за другим, а поэт каждый раз отвечает «ба чашм» — буквально «на мои глаза», то есть «с радостью». Первые повеления касаются взгляда, поэтому слово «чашм» сохраняет и прямой смысл."),
    { excerpt: excerpt("گفت یار از غیر ما پوشان نظر گفتم: به چشم!\nوآنگهی دزدیده در ما می‌نگر گفتم: به چشم!", "Гуфт ёр: «Аз ғайри мо пӯшон назар», гуфтам: «Ба чашм!»\n«В-он гаҳе дуздида дар мо менигар», гуфтам: «Ба чашм!»", "“Turn your gaze from all but me,” said my love. “By my eyes!” I said.\n“Then steal a glance at me.” “By my eyes!” I said.", "«Отведи взор от всех, кроме меня», — сказала любимая. «Слушаюсь!» — сказал я.\n«А потом украдкой взгляни на меня». «Слушаюсь!» — сказал я.") })
]

const proverbs = [
  record("one-hand", "proverbs", "general", folk, ["badakhshanWisdom"], localized("One hand makes no sound", "Аз як даст садо намебарояд", "یک دست صدا ندارد", "Одной рукой не хлопнешь"),
    localized(
      "You need two hands to clap. The saying reminds people that many things are possible only with cooperation.",
      "Барои кафкӯбӣ ду даст лозим аст. Мақол ёдовар мешавад, ки бисёр корҳо танҳо бо ҳамкорӣ ба анҷом мерасанд.",
      "برای کف زدن دو دست لازم است. این مثل یادآور می‌شود که بسیاری از کارها تنها با همکاری انجام می‌شود.",
      "Чтобы хлопнуть, нужны две руки. Пословица напоминает: многие дела удаются только сообща. Близкое русское выражение — «один в поле не воин»."),
    { excerpt: { tg: "Аз як даст садо намебарояд." } }),
  record("drop-by-drop", "proverbs", "general", folk, ["badakhshanWisdom"], localized("Drop by drop, a river forms", "Қатра-қатра дарё гардад", "قطره قطره دریا گردد", "Капля по капле — будет река"),
    localized(
      "Small amounts, added patiently, become something large. In Tajik daryo usually means a river, while in Persian daryā means the sea.",
      "Чизи андак, агар бо сабр ҷамъ карда шавад, бузург мегардад. Дар тоҷикӣ «дарё» маъмулан ба маънои рӯд аст, дар форсӣ бошад, ба маънои баҳр.",
      "چیزهای کوچک با صبر جمع می‌شوند و چیزی بزرگ می‌سازند. «دریا» در تاجیکی معمولاً به معنی رود است و در فارسی ایران به معنی دریا.",
      "Малое, если терпеливо его копить, становится большим. По-таджикски «дарё» обычно означает реку, а по-персидски — море."),
    { excerpt: { tg: "Қатра-қатра дарё гардад." } }),
  record("effort-and-blessing", "proverbs", "general", folk, ["badakhshanWisdom"], localized("Effort from the person, blessing from God", "Аз банда ҳаракат, аз Худо баракат", "از بنده حرکت، از خدا برکت", "От человека — труд, от Бога — благословение"),
    localized(
      "Good results begin with a person’s own effort. In Tajik the two key words rhyme: harakat, “effort” or “movement”, and barakat, “blessing”.",
      "Натиҷаи хуб аз кӯшиши худи инсон оғоз меёбад. Дар мақол ду калимаи асосӣ ҳамқофияанд: «ҳаракат» ва «баракат».",
      "نتیجهٔ خوب از کوشش خود انسان آغاز می‌شود. در این مثل دو واژهٔ اصلی هم‌قافیه‌اند: «حرکت» و «برکت».",
      "Хороший результат начинается с собственного труда. Два главных слова рифмуются: харакат — «движение, старание» и баракат — «благословение». Близкая русская пословица — «на Бога надейся, а сам не плошай»."),
    { excerpt: { tg: "Аз банда ҳаракат, аз Худо баракат." } }),
  record("friend-in-need", "proverbs", "general", folk, ["friendProverb"], localized("A friend is known in hard times", "Дӯстро дар сахтӣ ва мусибат мешиносанд", "دوست را در سختی می‌شناسند", "Друг познаётся в беде"),
    localized(
      "It is easy to have friends when life is good. A difficult time shows who will really stay and help.",
      "Дар рӯзҳои хуш дӯст ёфтан осон аст. Рӯзи сахт нишон медиҳад, ки кӣ воқеан дар паҳлӯ мемонад ва ёрӣ мерасонад.",
      "در روزهای خوش دوست پیدا کردن آسان است. روز سخت نشان می‌دهد چه کسی واقعاً می‌ماند و یاری می‌کند.",
      "Когда всё хорошо, друзей найти легко. Трудное время показывает, кто действительно останется рядом и поможет."),
    { excerpt: { tg: "Дӯстро дар сахтӣ ва мусибат мешиносанд." } })
]

const history = [
  record("tajik-scripts", "history", "ayni", note, ["scripts", "scriptsAyni"], localized("Three scripts of the Tajik language", "Се хати забони тоҷикӣ", "سه خط زبان تاجیکی", "Три письменности таджикского языка"),
    localized(
      "Tajik was written in the Perso-Arabic script until 1928, in a Latin alphabet from 1928 to 1940, and in Cyrillic since 1940. Some accounts give slightly different years. Because the scripts differ, one couplet can look completely different in Tajikistan and in Iran.",
      "Забони тоҷикӣ то соли 1928 бо хати арабиасоси форсӣ, солҳои 1928–1940 бо алифбои лотинӣ навишта мешуд ва аз соли 1940 бо кириллӣ навишта мешавад. Дар баъзе манбаъҳо солҳо каме фарқ мекунанд. Азбаски хатҳо гуногунанд, ҳамон як байт дар Тоҷикистон ва дар Эрон тамоман дигаргуна менамояд.",
      "زبان تاجیکی تا سال ۱۹۲۸ با خط فارسی-عربی و از ۱۹۲۸ تا ۱۹۴۰ با الفبای لاتین نوشته می‌شد و از ۱۹۴۰ با الفبای سیریلیک نوشته می‌شود. برخی منابع سال‌ها را کمی متفاوت آورده‌اند. چون خط‌ها متفاوت است، یک بیت واحد در تاجیکستان و در ایران کاملاً متفاوت به نظر می‌رسد.",
      "До 1928 года для таджикского языка использовалось арабо-персидское письмо, в 1928–1940 годах — латиница, а с 1940 года — кириллица. В некоторых источниках годы немного отличаются. Из-за разницы в письме один и тот же бейт в Таджикистане и в Иране выглядит совершенно по-разному."),
    { covers: ["count"] })
]

const glossary = [
  record("word-donish", "glossary", "ferdowsi", note, ["donish", "shahnamaOpening"], localized("dānish · knowledge", "дониш", "دانش", "dānish · знание"),
    localized("Dānish means knowledge or learning. Ferdowsi and Nasir Khusraw both build a couplet around this word.", "«Дониш» маънои илму маърифатро дорад. Ҳам Фирдавсӣ ва ҳам Носири Хусрав байти худро бар ин калима бунёд кардаанд.",
      "«دانش» یعنی علم و معرفت. فردوسی و ناصر خسرو هر دو بیتی را بر این واژه بنا کرده‌اند.", "Dānish — знание, учёность. И Фирдоуси, и Насир Хосров построили на этом слове свои бейты.")),
  record("word-nay", "glossary", "rumi", note, ["nay", "masnaviOpening"], localized("nay · reed, reed flute", "най", "نی", "nay · тростник, най"),
    localized("Nay is a reed plant and also the flute made from it. In Rumi’s opening couplet the flute speaks like a living being.", "«Най» ҳам растанӣ аст ва ҳам созе, ки аз он месозанд. Дар байти аввали Румӣ най мисли мавҷуди зинда сухан мегӯяд.",
      "«نی» هم نام گیاه است و هم سازی که از آن می‌سازند. در بیت نخست مولوی، نی مانند موجودی زنده سخن می‌گوید.", "Nay — это и растение тростник, и сделанная из него флейта. В первом бейте Руми най говорит как живое существо.")),
  record("word-qofila", "glossary", "khayyam", note, ["qofila", "khayyamPoem"], localized("qāfila · caravan", "қофила", "قافله", "qāfila · караван"),
    localized("Qāfila means a caravan. In the quatrain it stands for life, which moves on without stopping.", "«Қофила» маънои корвонро дорад. Дар рубоӣ он рамзи умри гузарон аст.",
      "«قافله» یعنی کاروان. در این رباعی نماد عمر گذران است.", "Qāfila означает «караван». В четверостишии это образ жизни, которая идёт не останавливаясь."))
]

const books = [
  record("masnavi", "books", "rumi", facts, ["rumi", "rumiLife", "masnaviOpening"], localized("Masnavi", "Маснавии маънавӣ", "مثنوی معنوی", "Маснави"),
    localized("Rumi’s long poem has six books and more than 25,000 couplets. It opens with the song of the reed.",
      "«Маснавӣ»-и Румӣ аз шаш дафтар ва беш аз 25 000 байт иборат аст. Он бо суруди най оғоз мешавад.",
      "مثنوی مولوی شش دفتر و بیش از ۲۵٬۰۰۰ بیت دارد. این کتاب با نغمهٔ نی آغاز می‌شود.",
      "Большая поэма Руми состоит из шести книг и содержит более 25 000 бейтов. Она открывается песнью тростника."),
    { covers: ["count"], related: ["reed-song"] }),
  record("safarnama", "books", "nosir", facts, ["nosir", "nosirPortrait"], localized("Safarnama · Book of Travels", "Сафарнома", "سفرنامه", "Сафарнаме · Книга путешествий"),
    localized("Nasir Khusraw describes the seven-year journey he made from 1045 to 1052. He spent about three of those years in Cairo and made the pilgrimage to Mecca four times.",
      "Носири Хусрав дар ин китоб сафари ҳафтсолаи худро, ки солҳои 1045–1052 анҷом дода буд, тасвир мекунад. Ӯ тақрибан се сол дар Қоҳира зист ва чор бор ҳаҷ кард.",
      "ناصر خسرو در این کتاب سفر هفت‌سالهٔ خود را از ۱۰۴۵ تا ۱۰۵۲ میلادی شرح می‌دهد. او حدود سه سال در قاهره ماند و چهار بار به حج رفت.",
      "Насир Хосров описывает семилетнее путешествие 1045–1052 годов. Около трёх лет он провёл в Каире и четыре раза совершил паломничество в Мекку."),
    { covers: ["duration", "count", "times"] }),
  record("baharestan", "books", "jomi", facts, ["baharestanLesson", "baharestan"], localized("Baharestan", "Баҳористон", "بهارستان", "Бахаристан"),
    localized("Jami wrote the Baharestan in 1487, following the example of Saʿdi’s Golestan.",
      "Ҷомӣ «Баҳористон»-ро соли 1487 ба пайравии «Гулистон»-и Саъдӣ навиштааст.",
      "جامی بهارستان را در سال ۱۴۸۷ میلادی به پیروی از گلستان سعدی نوشت.",
      "Джами написал «Бахаристан» в 1487 году по образцу «Гулистана» Саади."),
    { covers: ["written"], related: ["golestan"] }),
  record("yoddoshtho", "books", "ayni", facts, ["ayni"], localized("Yoddoshtho · Reminiscences", "Ёддоштҳо", "یادداشت‌ها", "Ёддоштхо · Воспоминания"),
    localized("Ayni’s autobiographical work in four volumes was published between 1949 and 1954. It reflects Tajik life in the late nineteenth and early twentieth centuries.",
      "Асари тарҷумаиҳолии Айнӣ, ки аз чор ҷилд иборат аст, солҳои 1949–1954 чоп шудааст. Он зиндагии тоҷиконро дар охири асри XIX ва аввали асри XX инъикос мекунад.",
      "اثر خودزندگی‌نامه‌ای عینی در چهار جلد میان سال‌های ۱۹۴۹ و ۱۹۵۴ منتشر شد. این کتاب زندگی تاجیکان را در پایان سدهٔ نوزدهم و آغاز سدهٔ بیستم بازتاب می‌دهد.",
      "Автобиографическое произведение Айни в четырёх томах вышло в 1949–1954 годах. Оно отражает жизнь таджиков в конце XIX и начале XX века."),
    { covers: ["count", "written"] })
]

export const classicRecords = { poets, poems, proverbs, history, glossary, books }
