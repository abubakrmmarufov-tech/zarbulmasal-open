// A small four-language subject list, like the “see also” cards of a library catalog.
// Each line is one idea. A word ending in * also matches its inflected forms.
// The list only connects words that mean the same thing. It never adds facts to a record.
const lines = `
poet: poet poets | шоир* сухансаро* | شاعر* سراینده سخنور* | поэт поэта поэту поэтом поэте поэты поэтов поэтам поэтесс*
writer: writer* author* prose | нависанда* муаллиф* насрнавис* наср | نویسنده* مؤلف نثر | писател* автор* прозаик* проз*
poem: poem* poetry verse* lyric* | шеър* назм* ашъор* манзума* | شعر* منظومه* نظم اشعار | стих* поэзи* поэм*
couplet: couplet* line lines beit beyt bayt | байт* мисраъ* сатр* | بیت* مصراع* مصرع* | бейт* строк* двустиш*
quatrain: quatrain* rubai* rubaiyat | рубоӣ* рубоиёт* | رباعی* رباعیات | рубаи четверостиш*
ghazal: ghazal* | ғазал* | غزل* | газел*
book: book* volume* | китоб* ҷилд* | کتاب* جلد* | книг* том тома томах томов томе
story: stor* tale* narrat* anecdote* | ҳикоя* достон* қисса* ривоят* нақл | داستان* حکایت* روایت* قصه* | рассказ* истори* повест* сказан*
epic: epic* heroic hero* | ҳамоса* достони қаҳрамон* | حماس* پهلوان* | эпос* эпическ* геро*
proverb: proverb* saying* | мақол* зарбулмасал* | مثل ضرب ضرب‌المثل* | пословиц* поговорк*
word: word* term* vocabulary | калима* вожа* луғат* | واژه* کلمه* کلمات* لغت* لفظ | слов* термин*
edition: edition* publish* print* edited editor* scholarly | нашр* чоп* | چاپ* نشر* منتشر* انتشار | издан* издал* опублик* напечат* вышл*
memoir: memoir* reminiscence* recollection* autobiograph* | ёддошт* хотираҳо | یادداشت* خاطرات | воспоминани* мемуар*
script: alphabet* script* letter* writing | алифбо* хат хати хатти ҳарф* | الفبا* خط حروف | алфавит* письменност* график* букв*
language: language* | забон* | زبان* | язык*
literature: literat* literary | адабиёт* адабӣ* адаб | ادبیات* ادبی* ادب | литератур*
moral: moral* ethic* lesson* wisdom advice | ахлоқ* панд* насиҳат* ҳикмат* | اخلاق* پند* نصیحت* حکمت | нравствен* морал* мораль наставлен* поучен*
king: king* ruler* shah* monarch* emperor* | шоҳ шоҳи шоҳон* подшоҳ* амир* ҳоким* | شاه شاهان* پادشاه* حاکم* امیر* | цар* корол* правител* шах шаха эмир*
dynasty: dynast* | сулола* хонадон* | سلسله* خاندان* دودمان | династи*
court: court* | дарбор* | دربار دربارش درباری | двор двора дворе придворн*
capital: capital* | пойтахт* | پایتخت* | столиц*
city: city cities town* | шаҳр* | شهر* | город*
village: village* | деҳа* қишлоқ* | روستا* ده | деревн* село селе кишлак*
music: music* harp* instrument* song* singer* | мусиқ* соз навозанда* оҳанг* суруд* | موسیقی* نوازنده* آهنگ* ساز | музык* музыкант* инструмент* песн*
scholar: scholar* scholarship science* scientist* learn* learned academ* | олим* илм* дониш* донишманд* академия* | دانشمند* علم* دانش* دانشوری عالم | учён* учен* наук* научн* академи*
knowledge: knowledge* know wise wisdom educat* | дониш* доно* илм* маърифат | دانش* دانا* علم معرفت | знани* знает мудр*
power: power* strong* strength | тавоно* қувва* қудрат* неру* | توانا* قدرت* نیرو* قوی | сила силы силу сильн* силён могуч* могуществ*
math: math maths mathemat* algebra* geometr* equation* | риёзӣ* риёзидон* ҷабр* ҳандаса* | ریاضی* جبر هندسه | математик* алгебр* геометр*
astronomy: astronom* star* | ситорашинос* ситора* нуҷум* | ستاره* نجوم اخترشناس* منجم | астроном* звёзд* звезд*
calendar: calendar* | тақвим* | تقویم* | календар*
philosophy: philosoph* thinker* | файласуф* фалсафа* мутафаккир* | فیلسوف* فلسفه* متفکر | философ* мыслител*
religion: religio* ismaili* preacher* missionar* mystic* sufi* | исмоил* даъватгар* дин* сӯфӣ* тасаввуф* ирфон* | اسماعیلی* داعی دین* صوفی* تصوف عرفان عارف | исмаил* проповедник* религи* суфи* мисти*
friend: friend* companion* | дӯст* рафиқ* ёр ёри ҳамдам* | دوست* رفیق* یار همدم | дружб* дружить друг друга друзей другом подруг* товарищ* близк*
beloved: beloved* love* lover* sweetheart* | маҳбуб* ишқ* ошиқ* маъшуқ* | محبوب* عشق* عاشق* معشوق* | возлюбл* любов* любим* влюбл*
kind: kind affection* dear | меҳрубон* азиз* | مهربان* عزیز* | дорог* ласков* нежн* добр*
people: human* people* mankind humanity humankind person* man men | одам* инсон* мардум* башар* | انسان* آدم* مردم* بشر* | люди людей людям человек* человеч*
children: children child | фарзанд* | فرزند* | дети детей детям
fear: fear* frighten* coward* scared scary afraid danger* timid | тарс* хатар* ҷабун | ترس* خطر* هراس بزدل | страх* трус* бои* боят* пуглив* опасност* испуг*
forget: forget* forgot* oblivion | фаромӯш* | فراموش* | забы* забвен*
memory: memor* remember* remind* recall* remembrance | ёд ёди хотира* | یاد یادآوری* خاطره* | памят* вспомин* воспомин* помнит*
absence: absen* separat* distance distant far apart part parted leave away | дур* ҷудо* ҳиҷрон* фироқ* | دور دوری* جدایی* فراق هجران | разлук* расста* отсутств* далек* разлучен*
sight: sight eye* see | чашм* дида | چشم* دیده | глаз* взгляд*
heart: heart* mind | дил* қалб* | دل قلب* | сердц* душа души душе душу
scent: scent* smell* fragran* aroma* perfume* odour odor | бӯй* бӯи атр* | بو بوی عطر* رایحه | запах* аромат* благоухан*
stream: stream* water* river* channel* brook* canal* creek* watercourse* | ҷӯй* ҷӯи ҷӯйбор* об оби дарё* маҷро* | جوی* نهر* آب رود رودخانه جویبار | руче* река вод* канал*
suffer: suffer* pain pains painful hurt* ache* ill | дард* ранҷ* азоб* | درد* رنج* عذاب | боль боли болит страда* мука муки мучен*
rest: rest calm peace restless | ором* осоиш* қарор | آرام* آسایش قرار بی‌قرار | поко* спокой* отдых*
together: member* limb* part parts body unity one another equal* | узв* аъзо* бадан* якдигар* ваҳдат | عضو* اعضا* بدن* یکدیگر* | част* тел* член* един*
create: creat* origin* common | офариниш* офарид* сиришт* асл* | آفرینش* آفرید* سرشت منشأ | сотвор* создан* происхожд* общ*
jewel: jewel* gem* pearl* diamond* | гавҳар* ҷавоҳир* дурр | گوهر* جواهر* مروارید | драгоцен* жемчуж* самоцвет*
essence: essence* nature substance | моҳият* сиришт* асл* гавҳар* | ذات سرشت* ماهیت | сущност* природ* суть
finish: finish* complet* end ended conclud* | анҷом* тамом* поён* хатм | پایان* تمام* اتمام | заверш* законч* окончан*
begin: open* begin* begins start* first | оғоз* аввал* сар нахуст* ибтидо* | آغاز* اول* نخست* شروع | начал* начина* перв* открыва*
born: born birth* birthplace native | таваллуд* зодгоҳ* зода* зодрӯз* | زاده* متولد تولد* زادگاه* | роди* рожд* уроженец*
die: die died death* dead | вафот* даргузашт* марг* мурд* фавт* | درگذشت* مرگ* وفات* فوت | умер* смерт* сконча*
live: live lived lives living life settl* | зиндагӣ* зист* умр* ҳаёт* рӯзгор* | زندگی* زیست* عمر* حیات | жил жила жизн* прожи* живёт
write: wrote write* written compos* | навишт* навис* менавис* эҷод* суруд* иншо | نوشت* نوشته* سرود* سروده* تألیف* | написа* писал* сочин* созда*
travel: travel* journey* trip* voyage* pilgrim* visit* | сафар* саёҳат* зиёрат* ҳаҷ | سفر* سفرنامه* سیاحت زیارت حج | путешеств* поездк* странств* паломнич* хадж*
help: help* support* patron* sponsor* encourag* contribut* protect* foster* | кӯмак* ёрӣ* пуштибон* ҳимоя* мусоидат* дастгир* | کمک* حمایت* حامی* پشتیبان* یاری | помо* поддерж* покровител* содейств* способств*
develop: develop* grow* growth rise flourish* advanc* | рушд* инкишоф* тараққ* пешрафт* | رشد* پیشرفت* شکوفا* توسعه | развит* развива* рост расцвет*
important: important* matter mattered significan* famous* well-known role center centre | муҳим* аҳамият* машҳур* маъруф* маркази* марказ нақш* | مهم* اهمیت* مشهور* معروف* مرکز* نقش جایگاه* | важн* значени* знаменит* извест* центр* рол*
founder: found founder* father pioneer* establish* earliest early | асосгузор* поягузор* бунёдгузор* нахустин* | بنیان‌گذار* بنیانگذار* پایه‌گذار* پدر آغازین* | основател* основополож* основал* родоначальник* ранн*
modern: modern contemporary twentieth soviet | муосир* навин* шӯравӣ* | معاصر* مدرن شوروی* | современн* советск*
year: year* date* century centuries when | сол соли солҳо* аср* сана* қарн* кай | سال* قرن* سده* تاریخ | год года году годы лет век века веке столет* дат* когда
exaggerate: exaggerat* imagin* bigger | муболиға* | اغراق* مبالغه | преувелич*
tree: tree* | дарахт* | درخت* | дерев*
fruit: fruit* bear bears | мева* бор бори самар* | میوه* بار ثمر* | плод*
sky: sky heaven* wheel | осмон* фалак* чарх* | آسمان* فلک* چرخ* | неб* небосвод*
caravan: caravan* | қофила* корвон* | قافله* کاروان* | караван*
moment: moment* time pass* fleeting | дам даме лаҳза* вақт* гузар* | دم دمی لحظه* وقت* گذر* | миг мига миги мгновен* врем* проход*
joy: joy* happy happiness happily merr* pleasure | шодӣ* тараб* хурсанд* хушӣ | شادی* طرب* خوشی* | радост* веселье* счаст*
wine: wine cup* cupbearer drink* | маю пиёла* соқӣ* шароб* | می باده پیاله* ساقی* شراب* | вино вина вину чаш* кравч*
night: night* | шаб шаби шабҳо | شب* | ночь ночи ночью ночн*
reed: reed* flute* | най найи найро | نی نای | тростник* най ная флейт* свирел*
complain: complain* lament* complaint* cry cries crying weep* wept | шикоят* нола* гиря* | شکایت* ناله* گریه* | жалоб* жалу* сетова* плач* плака*
listen: listen* hear* | бишнав* гӯш шунид* шунав* | بشنو* گوش شنید* | слуша* послуш* слыш*
old: old aged elder* | пир* куҳансол* | پیر* سالخورده | стар*
young: young youth* | ҷавон* барно* | جوان* برنا* | молод* юн*
fortune: fortune* divinat* omen* future | фол фоли фолгирӣ* толеъ оянда* | فال* فالگیری آینده* | гада* предсказ* будущ*
master: master* great greatest | устод* бузург* бузургтарин* | استاد* بزرگ* | мастер* велик* великий
tajikistan: tajikistan | тоҷикистон* | تاجیکستان* | таджикистан*
dushanbe: dushanbe | душанбе* | دوشنبه | душанбе*
tajik: tajik tajiks | тоҷик тоҷикӣ тоҷикон* | تاجیک تاجیکی تاجیکان | таджик таджики таджикск*
iran: iran iranian* | эрон* | ایران* | иран*
persian: persian* farsi | форс* | فارسی* پارسی | персид* фарси
khorasan: khorasan khurasan | хуросон* | خراسان* | хорасан*
transoxiana: transoxiana | мовароуннаҳр* | فرارود ماوراءالنهر | мавераннахр*
tehran: tehran teheran | теҳрон* | تهران* | тегеран*
shiraz: shiraz | шероз* | شیراز | шираз*
samarkand: samarkand samarqand | самарқанд* | سمرقند* | самарканд*
khujand: khujand khojand khodjent | хуҷанд* | خجند* | худжанд* ходжент*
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
hand: hand hands clap* alone | даст дасти якдаста | دست یک‌دست | рука руки руке рукой руками ладон*
sound: sound* voice* noise | садо* овоз* | صدا* آواز | звук* голос* хлоп*
drop: drop drops little small | қатра* андак* | قطره* اندک کم‌کم | чуть капл* капель* малое малого
sea: sea ocean* large | баҳр* дарё* уқёнус | دریا* اقیانوس | море моря морю морем океан*
effort: effort* work* diligen* labour labor hardwork* move action lazy laziness | ҳаракат* меҳнат* кор кори танбал* кӯшиш* заҳмат* | حرکت* تلاش* کوشش* زحمت کار تنبل* | труд труда труды трудом трудиться трудится трудился трудолюб* усили* старание стараться лень ленив* работ*
god: god bless* heaven | худо* баракат* | خدا* برکت* | бог бога богу божь* благослов*
hardship: hardship* trouble* difficult need | сахтӣ* душвор* мушкил* танг* | سختی* دشوار* مشکل* تنگدستی | беда беды беде бедой трудност* тяж*
century9: ninth 9th 800s | ix | نهم | ix 9-го 9-м
century10: tenth 10th 900s | x | دهم | x 10-го 10-м
century11: eleventh 11th 1000s | xi | یازدهم | xi 11-го 11-м
century12: twelfth 12th 1100s | xii | دوازدهم | xii 12-го 12-м
century13: thirteenth 13th 1200s | xiii | سیزدهم | xiii 13-го 13-м
century14: fourteenth 14th 1300s | xiv | چهاردهم | xiv 14-го 14-м
century15: fifteenth 15th 1400s | xv | پانزدهم | xv 15-го 15-м
century19: nineteenth 19th 1800s | xix | نوزدهم | xix 19-го 19-м
century20: twentieth 20th 1900s | xx | بیستم | xx 20-го 20-м
survive: surviv* lost remain* extant fraction | боқӣ монда* мондааст нарасида* расидааст гум | باقی مانده* رسیده بازمانده* | сохран* утрач* утерян* дошл* дошёл
history: history histories historical | таърих* | تاریخ | истори*
unity: unity cooperat* cooperation collaborat* teamwork together united solidarity | ваҳдат* иттиҳод* ҳамкор* иттифоқ* якҷо* якҷоя* муттаҳид* | وحدت* اتحاد* همکاری* همبستگی* متحد* | единств* сотруднич* совместн* вместе сообща объедин*
group: group* team* collective* community | гурӯҳ* даста дастаи дастҷамъ* ҷамоа* | گروه* جمعی دسته‌جمعی* تیم* | групп* коллектив* команд* общин*
alone: alone lonely loneliness single-handed* solitary | танҳо* | تنها* | одиноч* одинок* одному
true: true real genuine faithful* loyal* sincere* devoted | ҳақиқӣ* вафо* содиқ* самимӣ* воқеӣ* | واقعی حقیقی* وفا* صادق صمیمی* راستین* | настоящ* истинн* верн* верност* преданн* искренн*
family: famil* relative* brother* sister* sibling* | оила* хонавода* хеш* бародар* хоҳар* | خانواده* خانوادگی خویشاوند* برادر* خواهر* | семь* семей* родств* брат* братств* сестр*
equality: equal* racis* toleran* discriminat* | баробар* таҳаммул* | برابر* برابری مدارا* تبعیض* | равенств* равн* терпимост*
compassion: compassion* sympath* empath* caring mercy merciful | ҳамдард* раҳм* шафқат* | همدردی* دلسوز* شفقت* رحم | сострадан* сочувств* милосерд* сопережива*
homeland: homeland* motherland* fatherland* homesick* home patriot* exile* return* | ватан* меҳан* ғурбат* бозгашт* | وطن* میهن* غربت* بازگشت* | родина родины родине родину родиной родная родную родной родного родному родные родных отечеств* отчизн* чужбин* возвращ*
longing: longing* yearn* nostalg* miss missing missed | муштоқ* ҳасрат* дилтанг* орзу* пазмон* | دلتنگ* اشتیاق* آرزو* حسرت* | тоск* тосковать тоскует томлен* скуча* ностальг* грусть* груст*
patience: patien* impatien* hurry quit* persever* persist* gradual* step steps slowly | сабр* тоқат* пойдор* суботкор* оҳиста* тадриҷ* | صبر* شکیبا* پشتکار* استقامت* پایدار* تدریج* گام | терпен* терпели* настойчив* упорств* упорн* постепенн*
saving: saving* savings econom* thrift* accumulat* collect* gather* | сарфакор* сарфа* ҷамъ* пасандоз* | پس‌انداز* صرفه* جمع اندوخت* | эконом* сбереж* бережлив* накоп* копить копит
fate: fate destiny blame | тақдир* қисмат* сарнавишт* | سرنوشت* تقدیر* قسمت | судьб*
beauty: beaut* handsome pretty mole | зебо* ҳусн* ҷамол* хол холи | زیبا* خال جمال | красот* красив* родинк*
obey: obey* obedien* gladly willing* | итоат* фармонбардор* | اطاعت* فرمان* | послуш* повинов* покорн*
war: war wars battle* soldier* | ҷанг* набард* | جنگ* نبرد* | война войны войне войну войной сражен* битв*
change: switch* chang* convert* replac* | гузашт иваз* табдил* | تغییر* تبدیل* | переш* переход* перевел* смен*
short: short brevity shortness transien* | кӯтоҳ* | کوتاه* | коротк* быстротечн* мимолётн* мимолетн* скоротечн*
`

export const concepts = new Map(lines.trim().split("\n").map(line => {
  const at = line.indexOf(":")
  return [line.slice(0, at), line.slice(at + 1).split(/[\s|]+/u).filter(Boolean)]
}))

// Well-known names and works that people are likely to ask for and that the collection does not hold yet.
// They let the guide say “not in the collection yet” instead of offering somebody else's record.
export const outsideNames = `
Lohuti: lohuti lahuti | лоҳутӣ | لاهوتی | лахути
Mirzo Tursunzoda: tursunzoda tursunzade tursunzoda's | турсунзода | تورسون‌زاده تورسونزاده | турсунзаде турсунзода
Loiq Sherali: loiq loik sherali | лоиқ шералӣ | لایق | лоик шерали
Gulrukhsor: gulrukhsor | гулрухсор | گلرخسار | гулрухсор
Bedil: bedil bidel | бедил | بیدل | бедиль
Attar: attar | аттор | عطار | аттар
Nizami: nizami nezami | низомӣ | نظامی | низами
Navoi: navoi navai | навоӣ | نوایی | навои
Ibn Sina: avicenna sina | сино | سینا | авиценна сина сины
Biruni: biruni | берунӣ | بیرونی | бируни
Khosrow Dehlavi: dehlavi | деҳлавӣ | دهلوی | дехлави
Sayf Farghani: farghani | фарғонӣ | فرغانی | фергани
Bobojon Ghafurov: ghafurov gafurov | ғафуров | غفوراف | гафуров гафурова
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
`.trim().split("\n").map(line => {
  const at = line.indexOf(":")
  return { name: line.slice(0, at), forms: line.slice(at + 1).split(/[\s|]+/u).filter(Boolean) }
})

// Everyday expressions that say one simple thing in several words.
export const idioms = [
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
  [/به (?:دنیا|جهان) آمد\p{L}*/gu, "زاده شد"],
  [/\bpassed away\b/giu, "died"],
  [/\bcame into the world\b/giu, "was born"],
  [/(?:ушёл|ушел) из жизни/giu, "умер"],
  [/появил\p{L}* на свет/giu, "родился"],
  [/\b(?:be|ba) d[ou]n[iy]?[yi]?[oa] [ou]mad\p{L}*/giu, "таваллуд шуд"],
  [/\baz (?:donya|dunyo|olam) (?:raft|guzasht)\p{L}*/giu, "вафот кард"]
]
