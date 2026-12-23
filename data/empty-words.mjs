// Words that carry no topic: question words, pronouns, helpers and polite phrases in four languages.
// They are written as src/words.mjs normalizes them (ӣ → и, ҷ → ч and so on).
// English, and Tajik or Persian in Latin letters
const latin = `
  a about according across actually after again age ages ago aint all almost along already also although always am among amongst an and another answer answers any anybody anyone
  anything anywhere app appear appears are around article articles as ask asked asking asks assignment ast at away az ba back bad baroi based basically be became because become
  becomes becoming been before being believe believed believes belong belongs beside besides best better between big bit blog bo bora borai both brief briefly bring brings brought bud
  by call called calling calls came can cant certainly chaguna chand check checked checking checks chera chi chie chist chiye cite class come comes coming compare compared compares
  comparing comparison comparisons connect connected connection contain contains could couldnt crossword curious currently d dad dar darborai day days describe described describes
  describing despite did didnt differ difference different difficult digar do does doesnt doing done dont down dozen during e each earlier either else english enough entire era essay
  even event events every everyone everything everywhere exactly exam example examples except explain explaining false famous far farsi few fifty find fine first fit fits for forty
  from full gave get gets getting give given gives giving go goes going gone gonna good google got grade grandfather grandma grandmother grandpa granny great guess guide had hadnt
  happen happened happens hard has hasnt hast hastand have havent having he hear heard hello help helped helps hence her here hers herself hes hey hi him himself his homework honestly
  hope hopes hoping how however hub hundred i id idea ideas if im importance important in include included includes including indeed instead interested interesting internet into is
  isnt it its itself ive just kadom kard karda kardast karde keep keeping keeps kept ki kid kids kie kind kist kiye knew know knowing known knows kojast kojost kudom kuja kujo kujost
  lately later learn learning least lesson let lets like line lines link linked links literally little ll long look looked looking looks lot lots m ma maano made main make makes man
  mani manish mano manoi many materials may maybe me mean meaning means meant mekard mekunad mention mentioned mentions message might mikard mine mo modeled modelled mom more most
  much mum must my myself name named near nearly need needed needs neither never new nice no nobody not nothing now occurred of off often ok okay on once one ones online only onto or
  original other our ours ourselves out over own part parts people per perhaps period persian person piece please pls plz possibly post posts presentation pretty probably project
  pronounce pronounced pronunciation pupil put puts quick quickly quite quiz quote quoted quotes quoting ra rather re read really recently recommend refer refers related relation
  relationship report right ro russian s said salaam salam salom same saw say says school seeing seem seemed seems seen sees serve served serves serving set several shall she sher
  shes shode shoma short should shouldnt show shown shows shud shudaast shumo side similar simple simply since sit site sits sixty slide slides slideshow so some somebody somehow
  someone something sometimes somewhat somewhere soon sort spell spelled spelling start started starts stay stayed stays still stop student students such suggest suitable suppose
  supposed sure surely t tajik take takes talk talking talks taught teach teacher teaches tell telling tells test tests than thank thanks that thats the their theirs them themselves
  then there therefore theres these they theyre thing things think thinking thinks thirty this those though thought thousand thousands through thus thx till time times title to today
  told tomorrow too total totally tour toward towards translate translated translation translations tried tries true try trying tu turn turned tuye twenty twice two type un understand
  understanding unless until up upon us use used uses usually va ve versus very via video wanna want wanted wanting wants was wasnt way ways we website went were werent weve what
  whatever whats when whenever where wheres wherever whether which whichever while who whoever whole whom whos whose why wikipedia will with within without wonder wondered wondering
  wonders wont would wouldnt wrong yane yani ye yeah yes yesterday yet you your youre yours yourself yourselves`
// Tajik and Russian
const cyrillic = `
  а ага агар агарчи аз акнун албатта алеикум аллакаи алока алокаманд аммо аслан асли асоси асосии ассалому аст ахир ба бабушка бад бади баен базан базе балки бар барои бароям бароямон
  барояш барояшон бе бехтар бехтарин бештар бибиям бигу бигуед биеваред биер биеред бисер бист благодаря бо бобоям боз более болшая болше болшои бораи бошад бояд буд будаанд будааст
  будам будан буданд будед будем будет будто будут бурда бы бывает бывал бывала бывают был была были было быстро быт в ва важен важна важно ваи ваиро вакт вакте вале вами вас ваш ваша
  ваше вашего ваши вдол вдруг вед везде вес взялос викторина викторины вкратце вместо вне внутри во вовсе возле вокеа вокеан вокруг вообще вопрос восмого вот времена времени время
  вроде все всегда всего всем всеми всему всех вспомнит встречается всюду вся входит вчера вы выходит гап гардидаанд гарчанде гаштаанд где гиред гирифт гирифта гирифтан главныи
  говорил говорила говорили говорим говорит говорится говорю говоря говорят готовим готовлю гох гохе гу гуед гуи гуна гуногун гуфт гуфта гуфтааст гуфтам гуфтан гуфтанд гуфтед гуянд да
  давр давра даврони даи даите дар дарвоке даркор дарс дарси дахум два двадцат две двух девятого девятыи дедушка делает делат делаю ден дескат десятого дех дигар дигаре дируз дихам
  дихед для дня до дод додан доир доклад долго должен дома донам донед донист донистан донишчу дорад дорам доранд дорем дори доч дочери дошт доштам доштан доштанд друг другие другое
  другои другую ду думаю дуруст духтарам душвор е ебам ебед ебем его едва ее еи екзамен епоха епохи епоху если ест ета ети етими етих ето етого етои етом етому етот ету ефта еще ж же
  за завтра задали замон замони замонхо затем зато зачем звучит здравствуите зеро зикр знаменит значение значит и из известен известна известно известныи изо или илтимос им имеет
  имеется именем имени именно имруз имтихон ин иногда иностранец инро интересно интересует интернет инхо инхоро инчо инчунин исползует исползуется истифода их ищем ищу к кадом кадомаш
  кадоме каждыи кажется каи как какая какие каким какими каких каково какого какое какои каком какому какую калон камтар кани кард карда кардаанд кардааст кардам кардан кардани кардед
  кардем кариб кас касе касеро каси касон касоне кем ки кист кихо класс ко когда кого комментарии кому кор корбурд коротко которая которое которои которому которую которые которым
  которыми которых кофта кратко кроме кроссворд кто куда кун кунам кунанд кунед кунем кутох кучо кучост кучохо лекин ли либо лиш лозим лутфан лучше лучшии мавод магар мактаб маленкии
  мало малум малумот малумоти ман мани мано манои манояш манро маро маруза маруф мархамат маслихат материал материала материалов материалы махз машхур мебошад мегирад мегуед мегуи
  мегуфт мегуфтанд мегуяд мегуям мегуянд медихад медихам медиханд медихем медонад медонанд медонед медони меебам мекард мекобам мекунад мекунам мекунанд мекунед мекунем мемонад менее
  менше меня меомузад меомузонад меояд мепурсад мепурсанд меравад мераванд метавон метавонам метавонанд метавонед метавонист мефахмонад мехост мехохад мехохам мехоханд мехохем мечуем
  мечуям мешавад мешаванд мешуд мисол мне много мо могу модарам модарон моего моеи моему может можете можно моим моих мол монанд монанди монд моро мою муаллим муаллимаам муаллимаамон
  муаллимам муаррифи мувофик мувофиктар мукоиса мумкин муносиб муфассал мухим мухтасар мушкил мы на набуд нав наверное нависед навишта навиштан над надо надорад надоранд назват назови
  называется называлас называли назывался называют называются наидите наити накард накл накунад нам намедонам намо намоед насколко наш наша наше нашего нашеи наши не него нее неи
  некоторые некоторых нем нему непонятные неправда несколко несмотря нест нестам нестанд нет неужели ни нибуд нигде низ никогда них нишон но новыи нодуруст ном номаш номашон номи ну
  нужен нужна нужно нухум о об обо обясни обясните оварда овардаанд овардааст один одна однако одни одно одного однои одну ое означает означают оид около омада омадаанд омадааст
  омадан омузгор он она они оно онро онхо онхоро ончо опиши основнои от ответ откуда отличается отличие отношение отношения отсюда оттуда очен ояд падарам падарон паем паеми панч
  панчох панчум пас переведи переведите перевод перевода переводится перед период пеш пеши писарам пишется пишут по повторяет повторял повторяла под подберите подоидет подошла подошло
  подробнее подробно подскажи подскажите подходит поетому пожалуиста пока покажи покажите полностю полныи получается получится помню помогает помоги помогите понимат понят пора
  посоветуи посоветуите потом потому похож похожи почему почитат почти правда презентация при приведи приведите привести привет пример принадлежало принадлежат принадлежит пришло про
  произносится произношение произошло просила просили просит прославилас прославилос прославился прославлен просто просят против прочитат пурра пурсам пурсед пурсид пурсида пуст
  пятдесят пятого ради раз разве различие разница расонед расскажи расскажите рафт рафта рафтааст рафтан рахмат ребенку ребенок реферат ро робита рост роче руз рузе руи с савол сад
  саит саите салом сам сама самая сами само самое самые самыи свое своего своеи своем свои своим своими своих свою связ связан связана связано связаны се себе себя сегодня седмого
  сеичас си синф синфи скажи скажите сказал сказала сказали сказат сколко славилас славился славится сложные сложных случилос снова со собираюс собои событие события совсем согласно
  сода содержит сорок спасибо спросил спросила спросит сравнение сравни сравнит сравните сразу среди срочно стал стала стали стало становится старыи стати статю статя сто стоит столко
  строка строки строку студент сухан сын сыну сюда та тааллук тавонам тавонед тавонист тавр тавсия так такая также такие таким таких таков такого такое такои такому там тарафи тарз
  тарчума тарчумааш тарчумаи тарчумаро тасвир ташаккур твои твоя те тем теми тепер тест тех типа то тоже толко том тому тот тридцат трудные трудных туда турист туристка туро тут ты
  тысяч тысячи у уж уже узнат упоминается упомянут уро урок урока уроку учат ученик учит учител факат фардо фарк фарки фаркият фахмидан фахмонда хазор хазорон хам хама хамааш хамаи
  хамеша хамин хамон хамчунин хануз хар харчанд хаст хастам хастанд хастед хастем хатман хатто хафтум хаштум хел хеле хеч хечкас ходиса хонам хонанда хонандагон хонандаи хонда хондан
  хонед хорошая хорошии хостам хотел хотела хотели хотелос хотим хотя хотят хохам хочу хуб худ худи хурд целая целиком целое целыи чавоб чанд чандин чандто чандум чаро часто че чего
  чеи чем чему через чи чигуна чизе чист чистанд читается читат читают чихо чо чои чоии что чтоб чтобы чуем чунин чунки чунон чустан чуям чя шавад шавам шаванд шарх шашум шестдесят
  шестого школа школник школники школница шояд шуд шуда шудаанд шудааст шудам шудан шуданд шумо шуморо я является ягон як яке якобы якчанд яне`
// Persian
const arabic = `
  اتفاق ادم ارتباط از است استفاده اش اصلی افتاد اکنون اگر اگرچه الان البته اما امتحان امدند امده امروز امروزه اموز اموزد ان انان اند انشا انکه انها او اورد اورده ای ایا اید ایشان این
  اینان اینترنت ایند اینکه اینها با باز باشد باید بچه بخوانم بخوانیم بدانم بده بدهم بدهند بدهید بر برای برخی بزرگ بسنجید بسنجیم بسیار بعد بعضا بعضی بگو بگویید بلکه به بهتر بهترین بود
  بودم بودن بودند بوده بودید بودیم بی بیان بیاور بیاورید بیست بیشتر پدربزرگم پدرم پرسد پرسید پرسیدم پس پسرم پنجاه پیام پیدا پیش پیشنهاد تا تان تحقیق ترا ترجمه تصویر تفاوت تفاوتی
  تقریبا تو توانست توانم توانند توانید توصیه توضیح جا جای جایی جواب جور چرا چطور چقدر چگونه چنان چند چندم چندمین چندین چنین چه چون چونکه چی چیز چیزی چیست چیه حتما حتی خواست خواستم
  خواندن خواهد خواهم خواهند خوب خود خودت خودش خودشان خودم خودمان خیلی داد دادن دادند داده دارد دارند داری دارید داریم داشت داشتم داشتن داشتند داشته دانش دانشجو دانم دانند دانید دخترم
  در درباره درس درست درسی دشوار دهند دهید دو دوران دوره دیروز دیگر ذکر را رابطه راستی رخ رساند رسید رسیده رفت رفتند رفته رو روز روزی روند زمان زیرا ساده سایت سپس سخت سخن سلام سنجیدن
  سوال سی شان شاید شباهت شبیه شد شدن شدند شده شرح شما شود شوم شوند صد عهد فرد فردا فرق فقط فهم فهمیدن قبل قدر کار کامل کجا کجاست کجای کدام کدامند کرد کردم کردن کرده کردید کردیم کس
  کسان کسانی کسی کلاس کمتر کمک کن کند کنفرانس کنم کنند کنید کنیم که کوتاه کوچک کی کیست کیه گاه گاهی گرفت گرفتند گرفته گفت گفتم گفتن گفتند گفته گونه گوید گویند گیرد لازم لطفا ما
  مادربزرگم مادرم مان ماند متعلق مثال مختصر مدرسه مرا مرتبط مردم مشهور معرفی معروف معلم معلمم معنای معنی مقاله مقایسه ممنون من مناسب منظور مهم مورد می میتوان میتوانم میخواهم میدهد
  میزیست میشد میشود میکرد میکرده میکند میکنند میگوید میگویند نادرست نام نبود ندارد ندارند نشان نشد نکرد نمی نه نوع نیز نیست نیستند ها های هایش هایشان هایی هر هرچند هرچه هرکس هزار
  هزاران هست هستم هستند هستید هستیم هم همان همه همیشه همین هنگامی هنوز هیچ و واقعا وقت وقتی ولی وی ی یا یعنی یک`
export const emptyWords = `${latin} ${cyrillic} ${arabic}`.trim().split(/\s+/u)
