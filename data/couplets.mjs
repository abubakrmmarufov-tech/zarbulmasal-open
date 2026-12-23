// The couplets of the collection, word by word: Tajik Cyrillic | Persian script | English | Russian.
// Tajik and Persian write the same verse in two alphabets, so every word has a twin in the other script.
// The short meanings are the project's own reading aids; “(…)” marks grammar rather than a word.
// test/couplets.test.mjs checks that the words rebuild the excerpts in the records exactly.
const verses = `
muliyan-poem
Бӯи|بوی|scent of|аромат; ҷӯи|جوی|stream of|ручья; Мӯлиён|مولیان|Muliyan|Мулиян; ояд|آید|comes|доносится; ҳаме,|همی|again and again|вновь и вновь
Ёди|یاد|memory of|память о; ёри|یار|dear companion|друге; меҳрубон|مهربان|kind|добром; ояд|آید|comes|приходит; ҳаме.|همی|again and again|вновь и вновь
bani-adam
Банӣ|بنی|children of|дети; Одам|آدم|Adam|Адама; аъзои|اعضای|limbs of|части; якдигаранд,|یکدیگرند|one another (they are)|друг друга
Ки|که|for|ведь; дар|در|in|в; офариниш|آفرینش|creation|сотворении; зи|ز|from|из; як|یک|one|одной; гавҳаранд.|گوهرند|essence (they are)|сущности (они)
knowledge-couplet
Тавоно|توانا|strong|силён; бувад,|بود|is|(есть); ҳар|هر|every|всякий; кӣ|که|who|кто; доно|دانا|wise|мудр; бувад,|بود|is|(есть)
Зи|ز|from|от; дониш|دانش|knowledge|знания; дили|دل|heart of|сердце; пир|پیر|an old person|старика; барно|برنا|young|молодо; бувад.|بود|is|(есть)
caravan-of-life
Ин|این|this|этот; қофилаи|قافلهٔ|caravan of|караван; умр|عمر|life|жизни; аҷаб|عجب|strangely|удивительно; мегузарад,|می‌گذرد|goes by|проходит
Дарёб|دریاب|catch, value|лови, цени; даме,|دمی|a moment|миг; ки|که|that|который; бо|با|with|с; тараб|طرب|joy|радостью; мегузарад.|می‌گذرد|goes by|проходит
tree-of-knowledge
Дарахти|درخت|tree of|дерево; ту|تو|you|твоё; гар|گر|if|если; бори|بار|fruit of|плод; дониш|دانش|knowledge|знания; бигирад,|بگیرد|takes on|обретёт
Ба|به|to|(в); зер|زیر|below|низ; оварӣ|آوری|you bring|приведёшь; чархи|چرخ|wheel (sky)|колесо (небо); нилуфариро.|نیلوفری را|azure (object)|лазурное
reed-song
Бишнав|بشنو|listen to|послушай; ин|این|this|этот; най|نی|reed flute|най; чун|چون|how|как; шикоят|شکایت|complaint|жалобу; мекунад,|می‌کند|makes|произносит
Аз|از|of|о; ҷудоиҳо|جدایی‌ها|separations|разлуках; ҳикоят|حکایت|a tale|рассказ; мекунад.|می‌کند|makes|ведёт
shirazi-turk
Агар|اگر|if|если; он|آن|that|тот; турки|ترک|Turk of|тюрк; шерозӣ|شیرازی|Shiraz|ширазский; ба|به|into|в; даст|دست|hand|руки; орад|آرد|brings|возьмёт; дили|دل|heart of|сердце; моро,|ما را|us (object)|наше
Ба|به|in return for|за; холи|خال|beauty mark|родинку; ҳиндуяш|هندویش|dark (their)|тёмную; бахшам|بخشم|I give|отдам; Самарқанду|سمرقند و|Samarkand and|Самарканд и; Бухороро.|بخارا را|Bukhara (object)|Бухару
by-my-eyes
Гуфт|گفت|said|сказала; ёр:|یار|the beloved|любимая; «Аз|از|from|от; ғайри|غیر|all but|всех, кроме; мо|ما|us (me)|меня; пӯшон|پوشان|cover|укрой; назар»,|نظر|the gaze|взор; гуфтам:|گفتم:|I said|я сказал; «Ба|به|on, by|на; чашм!»|چشم!|(my) eye: “gladly”|глаз: «слушаюсь»
«В-он гаҳе|وآنگهی|and then|а потом; дуздида|دزدیده|by stealth|украдкой; дар|در|at|на; мо|ما|us (me)|меня; менигар»,|می‌نگر|keep looking|поглядывай; гуфтам:|گفتم:|I said|я сказал; «Ба|به|on, by|на; чашм!»|چشم!|(my) eye: “gladly”|глаз: «слушаюсь»
`

const readWord = text => {
  const [tg, fa, en, ru] = text.trim().split("|")
  return { tg, fa, en, ru }
}

export const couplets = Object.fromEntries(verses.trim().split(/\n(?=[a-z-]+\n)/u).map(block => {
  const [id, ...lines] = block.split("\n")
  return [id, lines.map(line => line.split(";").map(readWord))]
}))
