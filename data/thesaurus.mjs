// A small four-language subject list, like the “see also” cards of a library catalog.
// Each line is one idea. A word ending in * also matches its inflected forms.
// The list only connects words that mean the same thing. It never adds facts to a record.
const lines = `
poet: poet poets bard bards wordsmith | шоир* сухансаро* суханвар* байтсоз* назмсоз* | شاعر* سراینده سخنور* سخن‌سرا سخن‌سرای شعرسرا* | поэт поэта поэту поэтом поэте поэты поэтов поэтам поэтесс* стихотворц* стихотворец
writer: writer* author* prose novelist* essayist* | нависанда* муаллиф* насрнавис* наср адиб* қаламкаш* | نویسنده* مؤلف نثر ادیب* قلم* | писател* автор* прозаик* проз* литератор* романист*
poem: poem* poetry verse* lyric* ode odes stanza* rhyme* | шеър* назм* ашъор* манзума* сурудаҳо маснавии маснавиҳо | شعر* منظومه* نظم اشعار سروده* مثنوی‌ها | стих* поэзи* поэм* вирш* строф* рифм*
couplet: couplet* line lines beit beyt bayt distich* | байт* мисраъ* сатр* | بیت* مصراع* مصرع* سطر* | бейт* строк* двустиш* стишк*
quatrain: quatrain* rubai* rubaiyat | рубоӣ* рубоиёт* | رباعی* رباعیات | рубаи четверостиш*
ghazal: ghazal* | ғазал* | غزل* | газел*
book: book* volume* tome tomes treatise* anthology collection manuscript* novel* publication | китоб* ҷилд* асар* маҷмӯа* рисола* дастнавис* роман* девон* | کتاب* جلد* اثر آثار رساله* مجموعه* نسخه* دیوان رمان* | книг* том тома томах томов томе произведени* сборник* трактат* рукопис* роман* диван*
story: stor* tale* narrat* anecdote* fable* parable* legend* myth* plot fairy | ҳикоя* достон* қисса* ривоят* нақл афсона* саргузашт* масал* | داستان* حکایت* روایت* قصه* افسانه* سرگذشت* تمثیل* | рассказ* истори* повест* сказан* притч* басн* легенд* миф* предани* сюжет*
epic: epic* heroic hero* knight* warrior* champion* brave rustam rostam | ҳамоса* достони қаҳрамон* паҳлавон* диловар* рустам* | حماس* پهلوان* دلاور* قهرمان* رستم | эпос* эпическ* геро* богатыр* витяз* подвиг* рустам*
proverb: proverb* saying* adage* maxim* aphorism* | мақол* зарбулмасал* ҳикматҳо | مثل ضرب ضرب‌المثل* حکمت‌ها عامیانه | пословиц* поговорк* присказк* афоризм* изречени*
word: word* term* vocabulary phrase* expression* | калима* вожа* луғат* ибора* истилоҳ* таъбир* | واژه* کلمه* کلمات* لغت* لفظ عبارت* اصطلاح* | слов* термин* выражени* лексик*
edition: edition* publish* print* edited editor* scholarly issued compiled compiler released | нашр* чоп* мураттиб* мунташир* баромад* | چاپ* نشر* منتشر* انتشار ویراست* گردآوری* مصحح | издан* издал* опублик* напечат* вышл* издател* составител* выпуск* выпущ* тираж*
memoir: memoir* reminiscence* recollection* autobiograph* diary diaries childhood boyhood bygone notes | ёддошт* хотираҳо кӯдакӣ* кӯдакии бачагӣ* бачагии бачагию ҷавонии | یادداشت* خاطرات خاطره‌نویسی کودکی* نوجوانی | воспоминани* мемуар* дневник* детств* детские юност* автобиограф* записки записок записках записка
script: alphabet* script* letter* writing spelling handwriting orthograph* characters | алифбо* хат хати хатти ҳарф* имло навиштаҷот | الفبا* خط حروف نوشتار املا | алфавит* письменност* график* букв* азбук* орфограф* правописан* шрифт*
language: language* tongue linguist* bilingual* dialect* | забон* лаҳҷа* гӯиш* | زبان* گویش* لهجه* | язык* лингвист* наречи*
literature: literat* literary letters fiction | адабиёт* адабӣ* адаб сухан | ادبیات* ادبی* ادب | литератур* словесност*
moral: moral* ethic* lesson* wisdom advice virtue* didactic teaching* preach* admonit* | ахлоқ* панд* насиҳат* ҳикмат* андарз* ибрат* тарбия* одоб | اخلاق* پند* نصیحت* حکمت اندرز* عبرت* تربیت* آموزنده | нравствен* морал* мораль наставлен* поучен* назидат* нравоуч* добродетел* воспитат*
king: king* ruler* shah* monarch* emperor* sultan* sovereign* prince* queen* throne reign* ruled governor* crown rule rules | шоҳ шоҳи шоҳон* подшоҳ* амир* ҳоким* султон* хон хони шаҳриёр* тахт* малик* фармонраво* ҳукмрон* | شاه شاهان* پادشاه* حاکم* امیر* سلطان* شهریار* خسرو تخت فرمانروا* حکمران* | цар* корол* правител* шах шаха эмир* султан* государ* монарх* престол* трон* князь князя повелител*
dynasty: dynast* lineage ruling | сулола* хонадон* авлод* | سلسله* خاندان* دودمان* حکومت | династи* правящ* родов*
court: court* palace* | дарбор* қаср* кох* | دربار دربارش درباری درباریان کاخ* قصر | двор двора дворе дворец дворца дворце придвор*
capital: capital* metropol* | пойтахт* марказ | پایتخت* مرکز | столиц* столичн*
city: city cities town* urban hometown | шаҳр* | شهر* | город*
village: village* hamlet* countryside rural | деҳа* қишлоқ* рустоӣ | روستا* ده دهکده* آبادی | деревн* село селе кишлак* сельск* посёл* посел* аул*
music: music* harp* instrument* song* singer* sing sung lute* fiddle* drum* orchestra* melod* tune tunes composer* concert* vocal* ensemble* | мусиқ* соз навозанда* танбӯр* ғиҷҷак* доира дутор* рубоб* оҳанг* суруд* савт* наво навои хонанда* сароянда* ҳофизон рақс* | موسیقی* نوازنده* آهنگ* ساز نغمه* نوا ترانه* خواننده* آواز* رقص | музык* музыкант* инструмент* песн* мелоди* напев* певец певц* певиц* композитор* концерт* пение
scholar: scholar* scholarship science* scientist* learn* learned professor* researcher* theologian* polymath* astronomer* expert* | олим* илм* дониш* донишманд* муҳаққиқ* пажӯҳишгар* муаррих* аллома* фозил* | دانشمند* علم* دانش* دانشوری عالم محقق* پژوهشگر* علامه فاضل | учён* учен* наук* научн* исследовател* профессор* богослов* энциклопедист*
academy: academ* | академия* | آکادمی* اکادمی* فرهنگستان* | академи*
knowledge: knowledge* know wise wisdom educat* learning intellect clever smart intelligen* study studying reason | дониш* доно* илм* маърифат хирад* ақл* бохирад* омӯзиш* таҳсил* | دانش* دانا* علم معرفت خرد خردمند* عقل عاقل* آموختن تحصیل* | знани* знает мудр* разум* ум умн* образован* обучен* учёб* учеб*
power: power* strong* strength mighty might capable | тавоно* қувва* қудрат* неру* зӯр зӯри пурзӯр* тавон | توانا* قدرت* نیرو* قوی زور توان | сила силы силу сильн* силён могуч* могуществ* мощ* власт*
math: math maths mathemat* algebra* geometr* equation* cubic* arithmetic | риёзӣ* риёзидон* ҷабр* ҳандаса* ҳисоб муодила* | ریاضی* جبر هندسه معادله* حساب | математик* алгебр* геометр* уравнен* арифметик*
astronomy: astronom* star* observatory heavens constellation* | ситорашинос* ситора* нуҷум* расадхона* | ستاره* نجوم اخترشناس* منجم رصدخانه رصد | астроном* звёзд* звезд* обсерватор* созвезди*
calendar: calendar* solar leap | тақвим* солшумор* | تقویم* گاه‌شماری | календар* летосчислен* летоисчислен*
philosophy: philosoph* thinker* metaphysic* contemplat* | файласуф* фалсафа* мутафаккир* андеша* ҳикмат фикрӣ | فیلسوف* فلسفه* متفکر اندیشه* اندیشمند* | философ* мыслител* мудрствован* размышлен*
religion: religio* ismaili* preacher* missionar* mystic* sufi* spiritual* islam* muslim* faith dervish* saint* devout theolog* | исмоилӣ исмоилия* исмоилиён* мубаллиғ* доӣ доиён* даъватгар* дин* сӯфӣ* тасаввуф* ирфон* маънавӣ* ислом* мусулмон* орифон* дарвеш* зоҳид* худошинос* | اسماعیلی* داعی دین* صوفی* تصوف عرفان عارف معنوی* اسلام* مسلمان* درویش* عارفان* ایمان | исмаил* проповедник* религи* суфи* мисти* духовн* ислам* мусульман* дервиш* веры вера верующ* богослови*
friend: friend* companion* pal pals buddy buddies mate mates acquaintance* ally | дӯст* рафиқ* ёр ёри ҳамдам* ҷӯра* ошно* рафоқат* | دوست* رفیق* یار همدم آشنا* رفاقت* | дружб* дружить друг друга друзей другом подруг* товарищ* близк* приятел* дружок знаком* дружеск*
beloved: beloved* love* lover* sweetheart* darling romance romantic passion* adore* crush | маҳбуб* ишқ* ошиқ* маъшуқ* дилдор* дилбар* нигор* ёрам муҳаббат* | محبوب* عشق* عاشق* معشوق* دلبر* دلدار* نگار یارم | возлюбл* любов* любим* влюбл* романтическ* страст* милая милый
kind: kind affection* dear gentle gently tender hospitable polite politely respectful | меҳрубон* азиз* боадаб* хушмуомила* навозиш* меҳр меҳри | مهربان* عزیز* نوازش* مؤدب* | дорог* нежн* добр* вежлив* любезн* приветлив* ласк*
people: human* people* mankind humanity humankind person* man men society | одам* инсон* мардум* башар* ҷомеа* | انسان* آدم* مردم* بشر* جامعه | люди людей людям человек* человеч* обществ* гуманн* гуманизм*
children: children child kids son sons daughter* | фарзанд* писар* духтар* бача* кӯдак* | فرزند* کودک* پسر* دختر* بچه* | дети детей детям ребенк* ребёнк* малыш* сынов*
fear: fear* frighten* coward* scared scary afraid danger* timid terrified panic anxious worry worries worried nervous fright phobia | тарс* хатар* ҷабун буздил* ҳарос* ваҳм* бим хавф* метарс* | ترس* خطر* هراس بزدل می‌ترس* بیم وحشت نگران* | страх* трус* бои* боят* пуглив* опасност* испуг* боязлив* тревог* робк* ужас* паник* мерещ* пуган* пугает
forget: forget* forgot* oblivion neglect* | фаромӯш* | فراموش* از‌یاد | забы* забвен* позабы*
memory: memor* remember* remind* recall* remembrance | ёд ёди хотира* ёдоварӣ* | یاد یادآوری* خاطره* به‌یاد یادگار* یادبود* | памят* вспомин* воспомин* помнит* вспомн* напомин* запомнил*
absence: absen* separat* distance distant far apart part parted leave away gone faraway parting partings vanish* disappear* | дур* ҷудо* ҳиҷрон* фироқ* ғоиб* ғайб* айрил* нопадид* | دور دوری* جدایی* فراق هجران غایب* غیبت* ناپدید* | разлук* расста* отсутств* далек* разлучен* отлуч* вдали вдалеке уехал* исчез* пропал* пропад* оторван* сорван*
sight: sight eye* see look gaze glance view | чашм* дида дидан назар* нигоҳ* | چشم* دیده دید نگاه* نظر دیدن | глаз* взгляд* очи очей зрени* взор* видеть
heart: heart* mind soul souls | дил* қалб* ҷон ҷони рӯҳ* | دل قلب* جان روح* | сердц* душа души душе душу сердечн* душевн*
scent: scent* smell* fragran* aroma* perfume* odour odor breeze incense | бӯй* бӯи атр* хушбӯй* насим* | بو بوی عطر* رایحه خوشبو نسیم | запах* аромат* благоухан* пахн* дух благовони*
stream: stream* water* river* channel* brook* canal* creek* watercourse* ditch* | ҷӯй* ҷӯи ҷӯйбор* об оби дарё* маҷро* рӯд рӯди рӯдхона* наҳр* чашма* | جوی* نهر* آب رود جویبار چشمه* رودخانه* کانال | руче* река вод* канал* арык* речк* родник* протока
suffer: suffer* pain pains painful hurt* ache* ill sorrow sorrows grief grieve* misery tragic sick illness wound* | дард* ранҷ* азоб* ғам* андӯҳ* алам* бемор* захм* мусибат* | درد* رنج* عذاب غم* اندوه* بیمار* زخم* | боль боли болит страда* мука муки мучен* горе горя скорб* печал* болезн* ран раны несчаст*
rest: rest calm peace restless peaceful tranquil* sleep* | ором* осоиш* қарор роҳат* | آرام* آسایش قرار بی‌قرار راحت* | поко* спокой* отдых* безмятежн* сон сна
together: member* limb* part parts body unity one another equal* organism organs joined | узв* аъзо* бадан* якдигар* ваҳдат пайкар* андом* | عضو* اعضا* بدن* یکدیگر* اندام* پیکر* | част* тел* член* един* организм* конечност* человечества
create: creat* origin* common root roots | офариниш* офарид* сиришт* асл* реша* | آفرینش* آفرید* سرشت منشأ خلقت* خالق ریشه* | сотвор* создан* происхожд* общ* творц* творени* корни корень корней
jewel: jewel* gem* pearl* diamond* treasure* precious | гавҳар* ҷавоҳир* дурр лаъл* ганҷ* қиматбаҳо | گوهر* جواهر* مروارید لعل* گنج* قیمتی گرانبها | драгоцен* жемчуж* самоцвет* сокровищ* алмаз* бриллиант* ювелир*
essence: essence* nature substance core innate | моҳият* сиришт* асл* гавҳар* зот* ботин* | ذات سرشت* ماهیت نهاد جوهر* | сущност* природ* суть сути нутр* первооснов*
finish: finish* complet* end ended conclud* ending ends last final | анҷом* тамом* поён* хатм охири охирин | پایان* تمام* اتمام آخر آخرین به‌پایان | заверш* законч* окончан* окончи* конец конца финал* последн*
begin: open* begin* begins start* first origin | оғоз* аввал* сар нахуст* ибтидо* саршуда* сарсатр* | آغاز* اول* نخست* شروع سرآغاز* ابتدا مطلع | начал* начина* перв* открыва* вступлени* зачин*
born: born birth* birthplace native cradle | таваллуд* зодгоҳ* зода* зодрӯз* мавлид* | زاده* تولد* زادگاه* میلاد* متولد* | роди* рожд* уроженец* родом
die: die died death* dead dying passed perished deceased | вафот* даргузашт* марг* мурд* фавт* реҳлат* | درگذشت* مرگ* وفات* فوت رحلت* جان‌باخت | умер* смерт* сконча* кончин* погиб* умирал*
live: live lived lives living life settl* lifetime lifespan biography dwell* resid* inhabitant* | зиндагӣ* зист* умр* ҳаёт* рӯзгор* зиндагонӣ* сукунат* иқомат* тарҷумаиҳол* | زندگی* زیست* عمر* حیات سکونت* اقامت* | жил жила жизн* прожи* живёт поселил* биограф* житель жители
write: wrote write* written compos* penned authored drafted dictated | навишт* навис* менавис* эҷод* суруд* иншо таълиф* назмкард* иншокард* | نوشت* نوشته* سرود* سروده* تألیف* نگاشت* نگارش* به‌نظم | написа* писал* сочин* созда* сложил* перу
travel: travel* journey* trip* voyage* pilgrim* visit* explor* wander* trek* roam* adventur* route road roads crossing abroad | сафар* саёҳат* зиёрат* ҳаҷ сайёҳ* роҳ роҳи саргардон* кӯчманчӣ ҷаҳонгард* | سفر* سفرنامه* زیارت حج جهانگرد* سیاح* راه مسافر* گردش* | путешеств* поездк* странств* паломнич* хадж* странник* скитал* дорог* поход* путник* маршрут* экспедиц* переех* перебра* туриз* путев* побыва* посеща* посети*
help: help* support* patron* sponsor* encourag* contribut* protect* foster* assist* aid aids rescue* save* volunteer* charity | кӯмак* ёрӣ* пуштибон* ҳимоя* мусоидат* дастгир* мадад* наҷот* ҳамдастӣ* дастёр* саховат* | کمک* حمایت* حامی* پشتیبان* یاری مدد* یاری‌رسان* نجات* | помо* поддерж* покровител* содейств* способств* выруч* спас* взаимопомощ* взаимовыруч* подмог* меценат*
develop: develop* grow* growth rise flourish* advanc* heyday hub blossom* boom* golden | рушд* инкишоф* тараққ* пешрафт* шукуфо* гулгулшукуф* равнақ* | رشد* پیشرفت* شکوفا* توسعه رونق* بالندگی | развит* развива* рост расцвет* процвет* подъём* подъем* становлени*
important: important* matter mattered significan* famous* well-known role center centre | муҳим* аҳамият* машҳур* маъруф* маркази* марказ нақш* | مهم* اهمیت* مشهور* معروف* مرکز* نقش جایگاه* | важн* значени* знаменит* извест* центр* рол*
founder: found founder* father pioneer* establish* earliest early creator originator forefather ancestor* | асосгузор* поягузор* бунёдгузор* нахустин* бунёдкор* гузошт* саромад* падар | بنیان‌گذار* بنیانگذار* پایه‌گذار* پدر آغازین* مؤسس* نیاکان سرآغازگر* | основател* основополож* основал* родоначальник* ранн* создател* отец отца отцом зачинател* первооткрыват*
modern: modern contemporary twentieth soviet recent ussr communist* | муосир* навин* шӯравӣ* имрӯз* ҳозира* навтарин совет* | معاصر* مدرن شوروی* امروزین* نو | современн* советск* нынешн* советов сср ссср новейш* сегодняшн*
year: year* date* century centuries when decade* era epoch | сол соли солҳо* аср* сана* қарн* кай даҳсола* | سال* قرن* سده* تاریخ دهه* هجری میلادی | год года году годы лет век века веке столет* дат* когда десятилети* эпох*
exaggerate: exaggerat* imagin* bigger hyperbol* overstate* overreact* magnif* | муболиға* бузургнамо* | اغراق* مبالغه بزرگ‌نمایی* گزافه* | преувелич* гипербол* раздува*
tree: tree* trunk branch branches leaf leaves | дарахт* шоха* барг* ниҳол* | درخت* شاخه* برگ* نهال* | дерев* ствол* ветв* ветк* листь* саженц*
fruit: fruit* bear bears harvest yield apple* | мева* бор бори самар* ҳосил* себ анор* | میوه* بار ثمر* محصول* سیب | плод* урожай* яблок* фрукт*
sky: sky heaven* wheel skies firmament cosmos | осмон* фалак* чарх* само* афлок* | آسمان* فلک* چرخ* سپهر* گردون* افلاک | неб* небосвод*
caravan: caravan* camel* convoy | қофила* корвон* уштур* | قافله* کاروان* شتر* | караван* верблюд*
moment: moment* time pass* fleeting instant ephemeral seize enjoy | дам даме лаҳза* вақт* гузар* бебақо* ғанимат* | دم دمی لحظه* وقت* گذر* غنیمت* ناپایدار* | миг мига миги мгновен* врем* проход* мимолёт* быстротеч* скоротеч* преходящ* лови ловить наслажда*
joy: joy* happy happiness happily merr* pleasure cheerful enjoy* delight* fun laughter gladness celebrate | шодӣ* тараб* хурсанд* хушӣ шод хушҳол* хушбахт* хушнуд* | شادی* طرب* خوشی* شاد شادمان* خوشحال* خوشبخت* خندان | радост* счаст* весел* радуй* радоват* наслажден* ликова*
wine: wine cup* cupbearer drink* goblet* tavern* | маю пиёла* соқӣ* шароб* майхона* қадаҳ* | می باده پیاله* ساقی* شراب* میخانه* جام قدح | вино вина вину чаш* кравч* бокал* кубок* винн* виночерп*
night: night* midnight evening* moonlit | шаб шаби шабҳо шабона* нисфишаб* | شب* نیمه‌شب | ночь ночи ночью ночн* полноч* вечер*
reed: reed* flute* pipe pipes cane marsh | най найи найро найзор* найистон* | نی نای نیستان* نی‌زار* فلوت* نی‌نواز* | тростник* най ная флейт* свирел* дудк* дудочк* камыш*
complain: complain* lament* complaint* cry cries crying weep* wept tears sob* moan* mourn* wail* grumbl* howl* | шикоят* нола* гиря* фарёд* фиғон* оҳу зорӣ* гила* | شکایت* ناله* گریه* گلایه* فریاد* فغان* زاری* اشک* | жалоб* жалу* сетова* плач* плака* рыда* стон* стенан* слёзы слезы
listen: listen* hear* ear ears heed | бишнав* гӯш шунид* шунав* гӯшкун* гӯшандоз* | بشنو* شنید* شنونده* گوش* | слуша* послуш* слыш* прислуш* вслуш* внима* внемл* слух выслуш*
old: old aged elder* ancient antique veteran* aging | пир* куҳансол* қадим* бостон* солхӯрда* | پیر* سالخورده قدیم* باستان* کهن* | стар* древн* пожил* престарел*
young: young youth* teen* adolescent* younger rejuvenat* | ҷавон* барно* навҷавон* наврас* | جوان* برنا* نوجوان* | молод* юн* подросток* подростк* помолод*
fortune: fortune* divinat* omen* future oracle predict* prophec* tarot augur* | фол фоли фолгирӣ* толеъ оянда* пешгӯӣ* фолбин* бахт* истихора* | فال* فالگیری آینده* پیشگویی* طالع* استخاره* تفأل* بخت | гада* предсказ* будущ* ворож* судьбоносн* оракул*
master: master* great greatest maestro outstanding celebrated distinguished prominent | устод* бузург* бузургтарин* барҷаста* номдор* номвар* шинохта* | استاد* بزرگ* برجسته* نامدار* نامور* | мастер* велик* великий мэтр* маэстро выдающ* прославлен* величайш* именит*
tajikistan: tajikistan tajikistani | тоҷикистон* | تاجیکستان* | таджикистан*
dushanbe: dushanbe | душанбе* | دوشنبه | душанбе*
tajik: tajik tajiks | тоҷик тоҷикӣ тоҷикон* | تاجیک تاجیکی تاجیکان | таджик таджики таджикск*
iran: iran iranian* persia | эрон* | ایران* | иран* перси*
persian: persian* farsi | форс* | فارسی* پارسی | персид* фарси
khorasan: khorasan khurasan | хуросон* | خراسان* | хорасан*
transoxiana: transoxiana | мовароуннаҳр* | فرارود ماوراءالنهر | мавераннахр*
tehran: tehran teheran | теҳрон* | تهران* | тегеран*
shiraz: shiraz | шероз* | شیراز | шираз*
samarkand: samarkand samarqand | самарқанд* | سمرقند* | самарканд*
khujand: khujand khojand khodjent | хуҷанд* | خجند* | худжанд* ходжент*
bukhara: bukhara bukhoro bokhara | бухоро* | بخارا* | бухар*
herat: herat | ҳирот* | هرات* | герат*
tabriz: tabriz | табрез* | تبریز* | тебриз* табриз*
balkh: balkh | балх* | بلخ* | балх*
vakhsh: vakhsh wakhsh | вахш* | وخش* | вахш*
konya: konya | қуния* кӯния* | قونیه* | конье конья коньи конью
nishapur: nishapur neyshabur | нишопур* нишобур* | نیشابور* | нишапур*
tus: tus toos | тӯс* | توس طوس | тус тусе туса
cairo: cairo egypt* | қоҳира* миср* | قاهره* مصر* | каир* егип*
mecca: mecca makkah | макка* | مکه* | мекк*
badakhshan: badakhshan yumgan pamir* | бадахшон* юмгон* помир* | بدخشان* یمگان* پامیر | бадахшан* юмган* памир*
qubodiyon: qubodiyon qobadian qubadiyan kubodiyon | қубодиён* | قبادیان* | кубодиён* кабадиан*
cyrillic: cyrillic | кириллӣ* | سیریلیک* کریل* | кирилли*
latin: latin | лотинӣ* | لاتین* | латин*
arabic: arabic arab* | арабӣ* араб* ниёгон* | عربی* عرب* | араб*
hand: hand hands clap* alone handed palm palms fist fingers | даст дасти якдаста даступо каф панҷа* | دست یک‌دست کف دستی پنجه | рука руки руке рукой руками ладон* руку ладош* кулак* одноруч*
sound: sound* voice* noise clapping applause ring audible | садо* овоз* қарсак* занг* | صدا* آواز کف‌زدن دست‌زدن | звук* голос* хлоп* аплодисмент* шум
drop: drop drops little small droplet* tiny gradually cent cents penny pennies | қатра* андак* майда* танга* зарра* | قطره* اندک کم‌کم ریز ذره* سکه* کوچک | чуть капл* капель* малое малого крох* копейк* мелоч* помаленьку понемногу
sea: sea ocean* large huge vast seas lake* | баҳр* дарё* уқёнус кӯл* азим* | دریا* اقیانوس عظیم | море моря морю морем океан* морск* огромн* озеро озера
effort: effort* work* diligen* labour labor hardwork* move action lazy laziness strive* striving job jobs toil* idle* sweat industrious* procrastinat* | ҳаракат* меҳнат* кор кори танбал* кӯшиш* заҳмат* коҳил* ғайрат* ҷидду* талош* саъй* бекор* | حرکت* تلاش* کوشش* زحمت کار تنبل* پرکار* کارگر* کوشا* همت* سعی پشتکار | труд труда труды трудом трудиться трудится трудился трудолюб* усили* лень ленив* работ* стара* лентя* безделье бездельник* бездейств* трудяг* рабоч* прилежн* действ* лежебок*
god: god bless* heaven prayer* pray praying lord divine allah miracle* providence | худо* баракат* дуо* илоҳ* аллоҳ* парвардигор* ризқ* рӯзӣ насибa | خدا* برکت* الهی* دعا* پروردگار* الله روزی رزق | бог бога богу божь* благослов* молит* господ* аллах* божеств* чудо чуда
hardship: hardship* trouble* difficult need adversity misfortune* crisis tough difficulties struggle* poverty | сахтӣ* душвор* мушкил* танг* бало* мусибат* ғаму* кулфат* | سختی* دشوار* مشکل* تنگدستی بلا* مصیبت* گرفتاری* تنگنا* | беда беды беде бедой трудност* тяж* неприятност* несчасть* невзгод* горест* проблем* бедстви*
century9: ninth 9th 800s | ix | نهم | ix 9-го 9-м
century10: tenth 10th 900s | x | دهم | x 10-го 10-м
century11: eleventh 11th 1000s | xi | یازدهم | xi 11-го 11-м
century12: twelfth 12th 1100s | xii | دوازدهم | xii 12-го 12-м
century13: thirteenth 13th 1200s | xiii | سیزدهم | xiii 13-го 13-м
century14: fourteenth 14th 1300s | xiv | چهاردهم | xiv 14-го 14-м
century16: sixteenth 16th 1500s | xvi | شانزدهم | xvi 16-го 16-м
century17: seventeenth 17th 1600s | xvii | هفدهم | xvii 17-го 17-м
century18: eighteenth 18th 1700s | xviii | هجدهم هژدهم | xviii 18-го 18-м
century15: fifteenth 15th 1400s | xv | پانزدهم | xv 15-го 15-м
century19: nineteenth 19th 1800s | xix | نوزدهم | xix 19-го 19-м
century20: twentieth 20th 1900s | xx | بیستم | xx 20-го 20-м
survive: surviv* lost remain* extant fraction preserved scattered existing | боқӣ монда* мондааст нарасида* расидааст гум маҳфуз* ҳифз* | باقی مانده* رسیده بازمانده* محفوظ* حفظ* | сохран* утрач* утерян* дошл* дошёл уцеле* осталось остались
history: history histories historical historian* chronicle* past | таърих* муаррих* гузашта* | تاریخ مورخ* گذشته* | истори* летопис* прошл*
unity: unity cooperat* cooperation collaborat* teamwork together united solidarity partnership jointly mutual | ваҳдат* иттиҳод* ҳамкор* иттифоқ якҷо* якҷоя* муттаҳид* ҳамдастӣ* ҳамбастагӣ* ҳамраъй* якдилӣ* муттафиқ* | وحدت* اتحاد* همکاری* همبستگی* متحد* همدلی* همیاری* هماهنگی* تعاون* یکپارچ* مشارکت* | единств* сотруднич* совместн* вместе сообща объедин* сплочен* сплочён* взаимодейств* единени* дружно коллективн* сплот* содружеств*
group: group* team* collective* community squad crew colleague* coworker* classmates | гурӯҳ* даста дастаи дастҷамъ* ҷамоа* ҳамкасб* ҳамсинф* бригада* | گروه* جمعی دسته‌جمعی* تیم* همکاران همکلاس* | групп* коллектив* команд* общин* бригад* коллег* одноклассник* артел*
alone: alone lonely loneliness-handed* solitary solo single lonesome | танҳо* якка* ягона | تنها* یکه تک یک‌نفره به‌تنهایی | одному одино*
true: true real genuine faithful* loyal* sincere* devoted trustworthy trusty honest* fake | ҳақиқӣ* вафо* содиқ* самимӣ* воқеӣ* бовафо* ростин* софдил* бовариноки | واقعی حقیقی* وفا* صادق صمیمی* راستین* باوفا* راستگو* قابل‌اعتماد | настоящ* истинн* верн верны верен верност* преданн* искренн* верный верная верного честн* надежн* надёжн* подлинн* проверен*
family: famil* relative* brother* sister* sibling* parent* kin kinship ancestor* | оила* хонавода* хеш* бародар* хоҳар* падару* | خانواده* خانوادگی خویشاوند* برادر* خواهر* والدین قوم | семь* семей* родств* брат* братств* сестр* родител* родня родни
equality: equal* racis* toleran* discriminat* prejudice nationality nationalities brotherhood | баробар* таҳаммул* бародарӣ* табъиз* миллатгароӣ | برابر* برابری مدارا* تبعیض* نژادپرست* برادری* | равенств* равн* терпимост* расизм* расист* братств* предрассудк* национальност* дискриминаци*
compassion: compassion* sympath* empath* caring mercy merciful indifferen* unfeeling heartless humane kindness sensitive callous solidarity | ҳамдард* раҳм* шафқат* бераҳм* бепарво* бетафовут* инсондӯст* дилсӯз* ғамхор* | همدردی* دلسوز* شفقت* رحم بی‌تفاوت* بی‌رحم* نوع‌دوست* غمخوار* انسان‌دوست* | сочувств* милосерд* сопережива* равнодуш* безразлич* жестокосерд* бессердечн* чутк* человечн* человеколюб* сострад*
homeland: homeland* motherland* fatherland* homesick* home patriot* exile* return* nation | ватан* меҳан* ғурбат* бозгашт* зодбум* диёр* кишвар* баргашт* бозгардон* | وطن* میهن* غربت* بازگشت* دیار* زادبوم* برگشت* بازگردان* کشور | родина родины родине родину родиной родная родную родной родного родному родные родных отечеств* отчизн* чужбин* возвращ* вернул* вернет* вернёт* возврат* страна страны край края
longing: longing* yearn* nostalg* miss missing missed homesick pining pine | муштоқ* ҳасрат* дилтанг* орзу* пазмон* ҳаҷр* ёдкард* | دلتنگ* اشتیاق* آرزو* حسرت* مشتاق* | тоск* тосковать тоскует томлен* скуча* ностальг* грусть* груст* истосков*
patience: patien* impatien* hurry quit* persever* persist* gradual* step steps slowly endure* endurance consistent consistency discipline tortoise | сабр* тоқат* пойдор* оҳиста* тадриҷ* босабр* пуртоқат* субот* пайваста* истодагар* | صبر* شکیبا* پشتکار* استقامت* پایدار* تدریج* گام بردبار* مداوم* پیوسته* استمرار* | терпен* терпели* настойчив* упорств* упорн* постепенн* выдержк* стойк* усидчив* регулярн*
saving: saving* savings econom* thrift* accumulat* collect* gather* frugal* stingy coins budget | сарфакор* сарфа* ҷамъ* пасандоз* захира* каммасраф* тежамкор* | پس‌انداز* صرفه* جمع اندوخت* ذخیره* قناعت* | эконом* сбереж* бережлив* накоп* копить копит откладыв* скопи* запас*
fate: fate destiny blame destined predestin* fatal | тақдир* қисмат* сарнавишт* пешонӣ* насиб* бахту* | سرنوشت* تقدیر* قسمت نصیب بخت* | судьб* предначертан* участ* рок доля
beauty: beaut* handsome pretty mole gorgeous lovely cheek cheeks birthmark spot freckle | зебо* ҳусн* ҷамол* хол холи рухсор* хушрӯй* хушрӯ наргис* абрӯ* | زیبا* خال جمال رخسار* رخ گونه خوشگل* | красот* красив* родинк* щека щеке щеки щёки прекрасн* красавиц* прелест* миловидн*
obey: obey* obedien* gladly willing* consent agree agreed request requests favor favour compl* servant | итоат* фармонбардор* хоҳиш* розӣ* хидмат* | اطاعت* فرمان* درخواست* خواهش* چشم‌گفتن خدمت* | послуш* повинов* покорн* просьб* согласи* услуж* готовность
war: war wars battle* soldier* fighting fight fights conflict* invade* invasion* victory conquer* | ҷанг* набард* муҳориба* ҳуҷум* ғалаба* муборизa | جنگ* نبرد* حمله* پیروزی* لشکر* | война войны войне войну войной сражен* битв* войск* завоев* победа победы нашестви* армия армии
spring: spring springtime blossom bloom equinox march | баҳор баҳори баҳорон баҳорӣ гулгашт* эътидол* | بهار بهاری بهاران شکوفه* اعتدال نوبهار | весн* весенн* март марта расцвета равноденств*
holiday: holiday* festival* celebrat* feast* festive festivity festivities party rituals ritual custom* tradition* | ид иди идҳо идона ҷашн* маросим* солинав анъана* расму* урфу* | عید* جشن* مراسم* آیین* رسم رسوم سنت* سال‌نو | праздник* праздну* праздничн* торжеств* гулянь* обряд* ритуал* обыча* традици*
heritage: heritage unesco legacy intangible treasures culture cultural | мерос* юнеско фарҳанг* осори | میراث* یونسکو فرهنگ* آثار | наследи* юнеско культур* достояни*
currency: currency money coin* banknote* cash bill bills cheque wealth* rich poor salary | пул пули сармоя* асъор* сарват* бой камбағал* сомонӣ маблағ* | پول* اسکناس* ثروت* فقیر* سامانی‌پول | валют* деньг* денежн* купюр* монет* банкнот* богат* бедн* рубль зарплат*
state: state states statehood country government* nation national republic* | давлат* ҳукумат* кишвар* ҷумҳурӣ* миллат* миллӣ | دولت* کشور* حکومت* جمهوری* ملت* ملی | государств* стран* правительств* республик* нация нации национальн*
peace: peace peaceful* disarmament antiwar pacifis* | сулҳ* осоишта* | صلح* آشتی* | мир мира миру мире миром мирн* миротвор* примирен*
anthem: anthem* lyrics | гимн* | سرود سرود‌ملی | гимн*
leader: leader* head chief president* chair chairman led | раис* сарвар* роҳбар* президент* | رئیس* رهبر* ریاست | глава главы главой председател* президент* возглав* руковод*
union: union unions | иттифоқи | اتحادیه* | союз*
india: india* delhi mughal* | ҳинд* ҳиндустон* деҳлӣ* | هند هندوستان* دهلی* هندی* مغول | дели инд* могол*
moscow: moscow | москва* | مسکو* | москв*
panjakent: panjakent panjikent penjikent panjrud | панҷакент* панҷрӯд* | پنجکنت* پنجرود* | пенджикент* панджруд*
hisor: hisor hissar qaratogh | ҳисор* қаратоғ* | حصار* قره‌تاغ* | гиссар* каратаг*
turkey: turkey | туркия* | ترکیه* | турци*
afghanistan: afghanistan | афғонистон* | افغانستان* | афганистан*
uzbekistan: uzbek* | ӯзбек* | ازبک* | узбек*
garden: garden* park orchard* rosegarden rose roses gulistan | боғ боғи боғе боғаш гулзор* гулбоғ* бӯстон | باغ باغی باغش پارک* گلزار* گلستان‌ها بوستان | сад саду садом парк* садов* розарий розов* цветник*
tomb: tomb* grave* mausoleum* shrine* buried burial cemeter* memorial bury | мақбара* оромгоҳ* қабр* зиёратгоҳ* дафн хок турбат* гӯр* мадфун* | آرامگاه* مقبره* مزار* زیارتگاه* قبر* گور گورستان* خاک‌جا مدفون* دفن | мавзоле* могил* гробниц* похорон* кладбищ* захорон* усыпальниц* покоит* погреб*
architecture: architect* monument* | меъмор* ёдгор* | معماری* | архитектур* зодч*
model: model imitat* inspired inspiration emulat* copy copied | пайрав* тақлид* намуна* илҳом* сабк* | پیروی تقلید* الگو* الهام* سبک | образц* образец подража* вдохнов* подобие навеян*
change: switch* chang* convert* replac* trade traded exchange* swap* reform* transition | гузашт иваз* табдил* табодул* ислоҳ* ҳадя* мебахш* бахшид* гузариш* | تغییر* تبدیل* معاوضه* اصلاح* می‌بخش* بخشید* گذار | переш* переход* перевел* смен* замен* обмен* отда* поменя* реформ* подар* менял*
short: short brevity shortness transien* shorten* limited | кӯтоҳ* | کوتاه* | коротк* быстротечн* мимолётн* мимолетн* скоротечн* кратк* недолг*
`

export const concepts = new Map(lines.trim().split("\n").map(line => {
  const at = line.indexOf(":")
  return [line.slice(0, at), line.slice(at + 1).split(/[\s|]+/u).filter(Boolean)]
}))

// Well-known names and works that people are likely to ask for and that the collection does not hold yet.
// They let the guide say “not in the collection yet” instead of offering somebody else's record.
export const outsideNames = `
Gulrukhsor: gulrukhsor | гулрухсор | گلرخسار | гулрухсор
Attar: attar | аттор | عطار | аттар
Nizami: nizami nezami | низомӣ | نظامی | низами
Navoi: navoi navai | навоӣ | نوایی | навои
Ibn Sina: avicenna sina | сино | سینا | авиценна сина сины
Biruni: biruni | берунӣ | بیرونی | бируни
Khosrow Dehlavi: dehlavi | деҳлавӣ | دهلوی | дехлави
Sayf Farghani: farghani | фарғонӣ | فرغانی | фергани
Satim Ulughzoda: ulughzoda | улуғзода | الغ‌زاده | улугзода улуг-зода
Rahim Jalil: jalil | ҷалил | جلیل | джалил
Bozor Sobir: sobir | собир | صابر | собир
Mu'min Qanoat: qanoat | қаноат | قناعت | каноат
Hiloli: hiloli | ҳилолӣ | هلالی | хилоли
Zebunniso: zebunniso zebunnisa | зебуннисо | زیب‌النسا | зебуннисо
Spitamen: spitamen | спитамен | اسپیتامن | спитамен
Timur: timur tamerlane | темур темури | تیمور | тимур тамерлан
Alexander: alexander | искандар искандари | اسکندر | александр македонск
Parvin Etesami: etesami | эътисомӣ | اعتصامی | этесами
Forugh Farrokhzad: farrokhzad forugh | фаррухзод | فرخزاد | фаррохзад
Asadi Tusi: asadi | асадӣ | اسدی | асади
Kisai: kisai | кисоӣ | کسایی | кисаи
Daqiqi: daqiqi | дақиқӣ | دقیقی | дакики
Rabia Balkhi: rabia | робиа | رابعه | рабиа
Sanai: sanai | саноӣ | سنایی | санаи
Ahmad Donish: ahmad | аҳмад | احمد | ахмад
Tughral: tughral | туғрал | طغرل | туграл
Shohin: shohin | шоҳин | شاهین | шохин
Ubayd Zakani: zakani zokoni | зоконӣ | زاکانی | закани
Balami: bal'ami balami | балъамӣ | بلعمی | балъами балами
Narshakhi: narshakhi | наршахӣ | نرشخی | наршахи
Ghazali: ghazali al-ghazali | ғаззолӣ ғазолӣ | غزالی | газали
Farrukhi: farrukhi | фаррухӣ | فرخی | фаррухи
Manuchehri: manuchehri | манучеҳрӣ | منوچهری | манучехри
Anvari: anvari | анварӣ | انوری | анвари
Khaqani: khaqani | хоқонӣ | خاقانی | хакани
Shams of Tabriz: shams | шамс | شمس | шамс
Sayyido Nasafi: nasafi | насафӣ | نسفی | насафи
Mirsaid Mirshakar: mirshakar | миршакар | میرشکر | миршакар
Boqi Rahimzoda: rahimzoda | раҳимзода | رحیم‌زاده | рахимзода
Jalol Ikromi: ikromi | икромӣ | اکرامی | икрами
Farzona: farzona | фарзона | فرزانه | фарзона
Iqbal: iqbal | иқбол | اقبال | икбал
Barbad: barbad borbad | борбад | باربد | барбад борбад
Vosifi: vosifi | восифӣ | واصفی | васифи
Unsuri: unsuri onsori | унсурӣ | عنصری | унсури
independence: independence independent | истиқлол истиқлолият истиқлолияти мустақил | استقلال مستقل | независимость независимости независимым
the Mongol invasion: mongol mongols | муғул муғулон | مغول مغولان | монгол монголы монголов
`.trim().split("\n").map(line => {
  const at = line.indexOf(":")
  return { name: line.slice(0, at), forms: line.slice(at + 1).split(/[\s|]+/u).filter(Boolean) }
})

// Everyday expressions that say one simple thing in several words.
export const idioms = [
  [/\bfather of (?:(?:the|new|classical|persian|tajik|and)[ -])+(?:poetry|poets|verse)\b/giu, "Rudaki"],
  [/отц\p{L}* (?:(?:персидск|таджикск|классическ)\p{L}*[ -](?:и )?)+поэзии/giu, "Рудаки"],
  [/падари (?:шеър|назм)\p{L}* (?:(?:форс|тоҷик|классик)\p{L}*(?: ва |[ -])?)+/giu, "Рӯдакӣ "],
  [/پدر شعر (?:فارسی|پارسی|تاجیکی?)/gu, "رودکی"],
  [/\blooks? (?:\w+ )?different(?:ly)?\b/giu, "in other letters"],
  [/выгляд\p{L}* (?:\p{L}+ )?(?:по-другому|по-разному|иначе)/giu, "записан другими буквами"],
  [/(?:дигар хел|гуногун|дигаргуна) менамоя\p{L}*/giu, "бо ҳарфҳои дигар навишта мешавад"],
  [/متفاوت (?:دیده|به نظر)/gu, "با حروف دیگر"],
  [/нигоҳ (?:дошт|дор|медор)\p{L}*/giu, "ҳифз"],
  [/نگا?ه\s?\u200c?(?:داشت|دار|می\s?\u200c?دار)\p{L}*/gu, "حفظ"],
  [/мақом\p{L}* (?:дошт|дорад|дорой)\p{L}*/giu, "нақш"],
  [/\bwork(?:ing|s|ed)? together\b/giu, "teamwork"],
  [/совместн\p{L}* (?:работ|труд)\p{L}*|работ\p{L}* (?:вместе|сообща)/giu, "сотрудничество"],
  [/якҷоя (?:кор|меҳнат)\p{L}*(?: кардан)?/giu, "ҳамкорӣ"],
  [/کار گروهی|با هم کار کردن/gu, "همکاری"],
  [/به (?:تقلید|پیروی|سبک|الگوی)(?: از)?/gu, "پیروی"],
  [/\b(?:two heads|many hands)\b/giu, "together"],
  [/\bfather of (?:(?:the|new|classical|persian|tajik|and)[ -])+(?:poetry|literature)\b/giu, "early poet"],
  [/отц\p{L}* (?:(?:персидск|таджикск|классическ)\p{L}*[ -](?:и )?)+(?:поэзии|литературы)/giu, "ранний поэт"],
  [/падари (?:шеър|назм|адабиёт)\p{L}* (?:(?:форс|тоҷик|классик)\p{L}*(?: ва |[ -])?)+/giu, "шоири аввалин "],
  [/о (?:своей|собственной) (?:жизни|судьбе)|о самом себе/giu, "воспоминания"],
  [/(?:his|her|their) own life|about himself|about herself/giu, "memoir"],
  [/(?:зиндагии|умри|рӯзгори) худ\p{L}*/giu, "хотираҳо"],
  [/زندگی خود(?:ش)?/gu, "خاطرات"],
  [/аз (?:олам|дунё|ҷаҳон) (?:гузашт\p{L}*|даргузашт\p{L}*|рафт\p{L}*|чашм пӯшид\p{L}*)/giu, "вафот кард"],
  [/ба дунё омад\p{L}*|чашм ба олам кушод\p{L}*/giu, "таваллуд шуд"],
  [/از (?:دنیا|جهان) رفت\p{L}*/gu, "درگذشت"],
  [/در\s?گذشت/gu, "درگذشت"],
  [/ب(?:ه )?\s?(?:دنیا|دنيا|جهان) آمد\p{L}*/gu, "زاده شد"],
  [/\bpassed away\b/giu, "died"],
  [/\bcame into the world\b/giu, "was born"],
  [/(?:ушёл|ушел) из жизни/giu, "умер"],
  [/появил\p{L}* на свет/giu, "родился"],
  [/\b(?:be|ba) d[ou]n[iy]?[yi]?[oa] [ou]mad\p{L}*/giu, "таваллуд шуд"],
  [/\baz (?:donya|dunyo|olam) (?:raft|guzasht)\p{L}*/giu, "вафот кард"]
]
