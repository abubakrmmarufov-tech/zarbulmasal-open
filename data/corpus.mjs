import { classicRecords, classicSources } from "./classics.mjs"

export const kinds = ["poets", "poems", "proverbs", "history", "glossary", "books"]
export const languages = ["en", "tg", "fa", "ru"]

const localized = (en, tg, fa, ru) => ({ en, tg, fa, ru })
export const sources = {
  rudaki: { label: "Encyclopaedia Iranica · Rudaki", url: "https://www.iranicaonline.org/articles/rudaki/" },
  muliyan: { label: "Ganjoor · Rudaki, poem 121", url: "https://ganjoor.net/roodaki/baghimande/sh121" },
  muliyanTajik: { label: "Rudaki Institute of Language and Literature · Askar Hakim on the Muliyan couplet", url: "https://izar.tj/ru/node/1088" },
  saadi: { label: "Encyclopaedia Iranica · Golestān-e Saʿdi", url: "https://www.iranicaonline.org/articles/golestan-e-sadi/" },
  saadiLibrary: { label: "Library of Congress · Saʿdi’s Gulistan manuscript", url: "https://www.loc.gov/item/2019714510/" },
  saadiWorks: { label: "Ganjoor · Saʿdi’s biography and works", url: "https://ganjoor.net/saadi" },
  bani: { label: "Ganjoor · Golestan, chapter 1, story 10", url: "https://ganjoor.net/saadi/golestan/gbab1/sh10" },
  baniTajik: { label: "Omuzgor · Tajik spelling and edition discussion", url: "https://omuzgor-gazeta.tj/ban-durust-jo-bani/" },
  gawhar: { label: "Moʿin Persian Dictionary · gawhar", url: "https://vajehyab.com/moein/%DA%AF%D9%88%D9%87%D8%B1" },
  proverbs: { label: "Moscow State University, Dushanbe · Bulletin (2019), PDF p. 48", url: "https://www.msu.tj/file/vestnik/vestnik_%282%2C_4%29_2019_gn.pdf#page=48" },
  samanids: { label: "Encyclopaedia Iranica · Khorasan in the Taherid and Samanid Periods", url: "https://www.iranicaonline.org/articles/khorasan-vi-history-in-the-taherid-and-samanid-periods/" },
  bukhara: { label: "Encyclopaedia Iranica · Bukhara from the Arab Invasions to the Mongols", url: "https://www.iranicaonline.org/articles/bukhara-ii/" },
  bukharaUnesco: { label: "UNESCO · Historic Centre of Bukhara", url: "https://whc.unesco.org/en/list/602/" },
  nafisiCatalog: { label: "CiNii Books · University library holding of Nafisi’s Rudaki edition", url: "https://ci.nii.ac.jp/ncid/BC18563930?l=en" },
  reading: { label: "Persian Language Online · Rudaki, Persian text and reading notes", url: "https://persianlanguageonline.com/persian-poetry/rudaki/" },
  classical: { label: "Encyclopaedia Iranica · Classical Persian Literature", url: "https://www.iranicaonline.org/articles/iran-viii2-classical-persian-literature/" },
  shahnamaLibrary: { label: "Library of Congress · Shah-nameh manuscript and description", url: "https://www.loc.gov/item/2012498868/" },
  shahnamaSmithsonian: { label: "Smithsonian National Museum of Asian Art · Shahnama overview", url: "https://asia-archive.si.edu/learn/shahnama/" },
  ...classicSources
}

const note = "new-editorial"
const facts = "bibliographic-facts"
const text = "public-domain-original"
const folk = "traditional-short-expression"

const record = (id, kind, scope, rights, refs, title, description, extra = {}) => ({
  id, kind, scope, rights, refs, title, description, ...extra
})
const excerpt = (fa, tg, en, ru) => localized(en, tg, fa, ru)

const firstRecords = [
  record("rudaki", "poets", "rudaki", note, ["rudaki", "reading"], localized("Rudaki", "Рӯдакӣ", "رودکی", "Рудаки"),
    localized(
      "Abu Abdallah Jaʿfar Rudaki was an early New Persian poet and musician at the Samanid court of Nasr II in Bukhara. He died around 941. Only a fraction of his work survives.",
      "Абӯабдуллоҳи Ҷаъфари Рӯдакӣ аз нахустин шоирони форсии нав буд. Ӯ дар дарбори Насри II дар Бухоро шеър мегуфт ва соз менавохт. Ӯ тақрибан соли 941 даргузашт. Аз осораш танҳо бахше боқӣ мондааст.",
      "ابوعبدالله جعفر رودکی، شاعر آغازین فارسی نو و موسیقی‌دان دربار نصر دوم سامانی در بخارا بود. او حدود سال ۹۴۱ میلادی درگذشت و تنها بخشی از آثارش باقی مانده است.",
      "Абу Абдаллах Джафар Рудаки — один из ранних поэтов новоперсидского языка и музыкант при дворе Насра II в Бухаре. Он умер около 941 года. Сохранилась лишь часть его произведений."),
    { covers: ["death", "place"], related: ["muliyan-poem", "samanids", "rudaki-edition"] }),
  record("saadi", "poets", "saadi", note, ["saadi", "saadiLibrary", "saadiWorks"], localized("Saʿdi of Shiraz", "Саъдии Шерозӣ", "سعدی شیرازی", "Саади Ширази"),
    localized(
      "Saʿdi of Shiraz was a thirteenth-century Persian poet and prose writer. His Golestan brings brief stories and verse together, often to draw out a moral observation.",
      "Саъдии Шерозӣ шоир ва нависандаи форсизабони асри XIII буд. Дар «Гулистон» ҳикояҳои кӯтоҳ ва шеърро ба ҳам меорад ва аз онҳо натиҷаи ахлоқӣ мегирад.",
      "سعدی شیرازی شاعر و نویسندهٔ فارسی‌زبان سدهٔ سیزدهم میلادی بود. او در گلستان حکایت‌های کوتاه و شعر را در کنار هم قرار می‌دهد و از آن‌ها نکته‌ای اخلاقی بیرون می‌کشد.",
      "Саади Ширази — персидский поэт и прозаик XIII века. В «Гулистане» короткие рассказы соседствуют со стихами и часто подводят читателя к нравственному выводу."),
    { related: ["bani-adam", "golestan"] }),
  record("muliyan-poem", "poems", "rudaki", text, ["muliyan", "muliyanTajik", "rudaki"], localized("The scent of the Muliyan stream", "Бӯи ҷӯи Мӯлиён", "بوی جوی مولیان", "Аромат ручья Мулиян"),
    localized(
      "In the opening couplet, the scent of the stream brings a dear companion to mind. Both lines end with āyad hamī (“keeps coming”). The account linking the poem to Nasr II’s return to Bukhara was written down later.",
      "Дар байти аввал бӯи ҷӯй ёди ёрро зинда мекунад. Ҳар ду мисраъ бо «ояд ҳаме» поён меёбанд. Ҳикояти бозгашти Насри II ба Бухоро дертар сабт шудааст.",
      "در بیت آغازین، بوی جوی یاد یار را زنده می‌کند. هر دو مصراع با «آید همی» پایان می‌یابند. روایت پیوند این شعر با بازگشت نصر دوم به بخارا بعدها ثبت شده است.",
      "В первом бейте запах ручья пробуждает воспоминание о близком человеке. Обе строки заканчиваются словами «āyad hamī» («всё приходит»). Рассказ о связи стихотворения с возвращением Насра II в Бухару был записан позднее."),
    { excerpt: excerpt("بوی جوی مولیان آید همی\nیاد یار مهربان آید همی", "Бӯи ҷӯи Мӯлиён ояд ҳаме,\nЁди ёри меҳрубон ояд ҳаме.", "The scent of the Muliyan stream drifts back to me.\nThe memory of a dear companion comes back to me.", "До меня доносится аромат ручья Мулиян.\nЯ снова вспоминаю дорогого друга."),
      related: ["word-buy", "word-juy", "word-yor", "word-yod", "out-of-sight"] }),
  record("bani-adam", "poems", "saadi", text, ["bani", "baniTajik", "saadi"], localized("The children of Adam", "Банӣ Одам", "بنی آدم", "Дети Адама"),
    localized(
      "Saʿdi pictures people as parts of one another because they share a common origin. In the next couplet, when one part suffers, the others cannot rest. Other editions give a different wording for the first line.",
      "Саъдӣ одамонро узвҳои якдигар медонад, зеро онҳо аз як гавҳаранд. Дар байти баъдӣ, агар як узв ба дард ояд, дигар узвҳо ором намемонанд. Дар баъзе нашрҳо мисраи аввал дигар хел омадааст.",
      "سعدی انسان‌ها را اعضای یکدیگر می‌خواند، زیرا از یک گوهرند. در بیت بعد، درد یک عضو دیگران را نیز بی‌قرار می‌کند. در برخی چاپ‌ها مصراع نخست به گونه‌ای دیگر آمده است.",
      "Саади сравнивает людей с частями единого целого: у них общее происхождение. В следующем бейте боль одной части лишает покоя остальные. В некоторых изданиях первая строка звучит иначе."),
    { excerpt: excerpt("بنی آدم اعضای یکدیگرند\nکه در آفرینش ز یک گوهرند", "Банӣ Одам аъзои якдигаранд,\nКи дар офариниш зи як гавҳаранд.", "The children of Adam are parts of one another,\nfor they were created from the same essence.", "Дети Адама — части друг друга,\nведь они сотворены из одной сущности."),
      related: ["word-gawhar", "golestan"] }),
  record("out-of-sight", "proverbs", "rudaki", folk, ["proverbs"], localized("Out of sight, out of mind", "Аз чашм дур, аз дил дур", "دور از چشم، دور از دل", "С глаз долой — из сердца вон"),
    localized(
      "The saying suggests that absence can make someone fade from memory. In Rudaki’s couplet, the scent of the stream brings the absent companion back to mind. This comparison is the project’s editorial reading.",
      "Ин мақол дуриро ба фаромӯшӣ мепайвандад. Дар байти Мӯлиён бошад, бӯй ёди ёри дурро зинда мекунад. Ин муқоиса шарҳи таҳририст.",
      "این مثل دوری را با فراموشی پیوند می‌دهد. در بیت مولیان، بو یاد یار دور را زنده می‌کند. این مقایسه خوانشی تفسیری است.",
      "Пословица связывает разлуку с забвением. В бейте о Мулияне запах, наоборот, возвращает память о близком. Это редакторское сопоставление."),
    { excerpt: { tg: "Аз чашм дур, аз дил дур." }, related: ["muliyan-poem"] }),
  record("four-eyes", "proverbs", "general", folk, ["proverbs"], localized("The fearful person has four eyes", "Тарсончак чор чашм дорад", "آدم ترسو چهار چشم دارد", "У труса четыре глаза"),
    localized(
      "The saying suggests that frightened people see more danger than is really there. The four eyes are an exaggeration.",
      "Ин тасвир муболиға аст: каси тарсида хатарро аз будаш бештар мебинад.",
      "این تصویر اغراق‌آمیز است: آدم ترسیده خطر را بیشتر از اندازهٔ واقعی آن می‌بیند.",
      "Образ преувеличивает то, сколько опасностей замечает испуганный человек. Близкое русское выражение — «у страха глаза велики»."),
    { excerpt: { tg: "Тарсончак чор чашм дорад." }, covers: ["count"] }),
  record("samanids", "history", "rudaki", note, ["samanids", "bukhara", "reading"], localized("The Samanid court", "Дарбори Сомониён", "دربار سامانیان", "Двор Саманидов"),
    localized("Samanid patronage helped early New Persian literature develop in Transoxiana and Khorasan. Rudaki’s court career is one example of that patronage.",
      "Пуштибонии Сомониён ба рушди адабиёти форсии нав дар Мовароуннаҳр ва Хуросон ёрӣ расонд. Фаъолияти Рӯдакӣ дар дарбор як намунаи он аст.",
      "حمایت سامانیان به رشد ادبیات فارسی نو در فرارود و خراسان کمک کرد. فعالیت درباری رودکی نمونه‌ای از این حمایت است.",
      "Покровительство Саманидов способствовало развитию ранней новоперсидской литературы в Мавераннахре и Хорасане. Один из примеров — деятельность Рудаки при дворе.")),
  record("bukhara", "history", "rudaki", note, ["bukhara", "rudaki", "bukharaUnesco"], localized("Bukhara as a literary capital", "Бухоро, пойтахти адабӣ", "بخارا، پایتخت ادبی", "Бухара как литературная столица"),
    localized("Bukhara became the Samanids’ administrative capital and a center of Arabic-language scholarship and New Persian literature. Rudaki’s poem recalls the Muliyan stream and estate associated with Bukhara.",
      "Бухоро пойтахти Сомониён ва маркази дониш ба забони арабӣ ва адабиёти форсии нав гардид. Рӯдакӣ дар шеър аз ҷӯй ва мавзеи Мӯлиён, ки ба Бухоро вобаста буд, ёд мекунад.",
      "بخارا پایتخت اداری سامانیان و مرکز دانشوری به زبان عربی و ادبیات فارسی نو شد. رودکی در شعرش جوی و ناحیهٔ مولیان را که با بخارا پیوند داشت، به یاد می‌آورد.",
      "Бухара стала административной столицей Саманидов и центром арабоязычной науки и новоперсидской литературы. В стихотворении Рудаки вспоминает ручей и местность Мулиян, связанные с Бухарой.")),
  record("word-buy", "glossary", "rudaki", note, ["muliyan", "reading"], localized("būy · scent", "бӯй", "بو", "būy · запах"),
    localized("Būy means scent. In the first line it is the scent of the stream.", "«Бӯй» дар мисраи аввал бӯи ҷӯй аст.", "«بو» در مصراع نخست بوی جوی است.", "Būy означает «запах». В первой строке речь об аромате ручья.")),
  record("word-juy", "glossary", "rudaki", note, ["muliyan", "reading"], localized("jūy · stream", "ҷӯй", "جوی", "jūy · ручей"),
    localized("Jūy is a small stream or water channel. In this line Muliyan is its name.", "«Ҷӯй» ҷараёни хурди об ё маҷрои об аст. Дар ин мисраъ номи ҷӯй Мӯлиён аст.", "«جوی» به آبراه یا نهر کوچک گفته می‌شود. اینجا نام آن مولیان است.", "Jūy — ручей или канал. Мулиян — название этого ручья.")),
  record("word-yor", "glossary", "rudaki", note, ["muliyan", "reading"], localized("yār · dear companion", "ёр", "یار", "yār · близкий человек"),
    localized("Yār can be a friend, companion, or beloved. In this line the adjective mehrabān gives it an affectionate tone.", "«Ёр» метавонад дӯст ё маҳбуб бошад. Сифати «меҳрубон» дар ин мисраъ самимият мебахшад.",
      "«یار» می‌تواند دوست، همراه یا محبوب باشد. «مهربان» در این مصراع به واژه لحنی صمیمی می‌دهد.", "Yār может означать друга, близкого или возлюбленного. Прилагательное mehrabān придаёт слову тёплый оттенок.")),
  record("word-yod", "glossary", "rudaki", note, ["muliyan", "reading"], localized("yād · memory", "ёд", "یاد", "yād · память"),
    localized("Yād means memory or remembrance. The poem sets it beside būy, the physical scent.", "«Ёд» маънои хотираро дорад. Шоир онро бо «бӯй» ҳамнишин кардааст.",
      "«یاد» یعنی خاطره یا یادآوری. شاعر آن را در کنار «بو» قرار می‌دهد.", "Yād — память или воспоминание. Поэт ставит его рядом со словом būy — «запах».")),
  record("word-gawhar", "glossary", "saadi", note, ["bani", "gawhar"], localized("gawhar · essence", "гавҳар", "گوهر", "gawhar · сущность"),
    localized("Gawhar can mean a jewel. In Saʿdi’s line it points to the essence or origin people share.", "«Гавҳар» метавонад ҷавоҳир бошад. Дар ин байт маънои аслу сиришти муштаракро дорад.",
      "«گوهر» می‌تواند به معنی جواهر باشد. در این بیت به سرشت یا منشأ مشترک اشاره دارد.", "Gawhar может означать драгоценный камень. Здесь слово обозначает общую природу или происхождение людей.")),
  record("rudaki-edition", "books", "rudaki", facts, ["rudaki", "nafisiCatalog"], localized("Saʿid Nafisi’s edition of Rudaki", "Нашри ашъори Рӯдакӣ, Саид Нафисӣ", "چاپ اشعار رودکی به کوشش سعید نفیسی", "Издание стихов Рудаки Саида Нафиси"),
    localized("Saʿid Nafisi’s scholarly edition of Rudaki’s life and poetry appeared in three volumes in Tehran between 1931 and 1940. See the Iranica bibliography under Nafisi for the edition details.",
      "Маҷмӯаи илмӣ дар бораи рӯзгор ва ашъори Рӯдакӣ, ки солҳои 1931–1940 дар се ҷилд дар Теҳрон чоп шуд. Маълумоти нашр дар китобномаи манбаъ омадааст.",
      "مجموعه‌ای پژوهشی دربارهٔ زندگی و شعر رودکی که در سه جلد در تهران، بین ۱۹۳۱ تا ۱۹۴۰، منتشر شد. جزئیات چاپ در کتاب‌شناسی منبع آمده است.",
      "Научное издание о жизни и поэзии Рудаки вышло в трёх томах в Тегеране в 1931–1940 годах. Библиографические сведения приведены в источнике."),
    { covers: ["count", "written"] }),
  record("golestan", "books", "saadi", facts, ["saadi", "saadiLibrary", "bani"], localized("Golestan", "Гулистон", "گلستان", "Гулистан"),
    localized("The Golestan, or “Rose Garden”, is Saʿdi’s book of short stories in prose mixed with verse. He completed it in 1258. The verse “The children of Adam” stands in the tenth story of the first chapter.",
      "«Гулистон» китоби Саъдӣ аст, ки дар он ҳикояҳои кӯтоҳи насрӣ бо шеър омехтаанд. Саъдӣ онро соли 1258 ба анҷом расонд. Шеъри «Банӣ Одам» дар ҳикояти даҳуми боби аввал омадааст.",
      "گلستان کتاب سعدی است که در آن حکایت‌های کوتاه به نثر با شعر آمیخته‌اند. سعدی آن را در ۱۲۵۸ میلادی به پایان رساند. شعر «بنی آدم» در حکایت دهم باب اول آمده است.",
      "«Гулистан», то есть «Розовый сад», — книга Саади, в которой короткие рассказы в прозе чередуются со стихами. Он завершил её в 1258 году. Стихи «Дети Адама» стоят в десятом рассказе первой главы."),
    { covers: ["written"] }),
  record("shahnama", "books", "ferdowsi", facts, ["agaKhan", "classical", "shahnamaLibrary", "shahnamaSmithsonian"], localized("Shahnama · Book of Kings", "Шоҳнома", "شاهنامه", "Шахнаме · Книга царей"),
    localized("Ferdowsi’s verse epic tells the stories of Iran’s legendary and historical rulers. He completed it in 1010. It has about 50,000 couplets.",
      "«Шоҳнома»-и Фирдавсӣ достони назмии шоҳони асотирию таърихии Эрон аст. Шоир онро соли 1010 ба анҷом расонд. Асар тақрибан 50 000 байт дорад.",
      "شاهنامهٔ فردوسی منظومه‌ای حماسی دربارهٔ شاهان افسانه‌ای و تاریخی ایران است. شاعر آن را در سال ۱۰۱۰ میلادی به پایان رساند. این کتاب حدود ۵۰٬۰۰۰ بیت دارد.",
      "«Шахнаме» Фирдоуси — стихотворный эпос о легендарных и исторических правителях Ирана. Поэт завершил его в 1010 году. В поэме около 50 000 бейтов."),
    { covers: ["count", "written"], related: ["knowledge-couplet"] })
]

// Records stay grouped by kind, first release first.
export const records = kinds.flatMap(kind => [...firstRecords.filter(item => item.kind === kind), ...classicRecords[kind]])
