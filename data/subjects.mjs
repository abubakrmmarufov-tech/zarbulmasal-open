// Subject headings, as on a library card: what each record is about, in the terms of data/thesaurus.mjs.
// They only help to find a record. They are never shown and state no facts.
export const subjects = Object.fromEntries(`
saadi: moral story
ferdowsi: epic king
khayyam: math astronomy calendar quatrain
nosir-khusrav: travel religion
rumi: religion
hafez: ghazal fortune beloved
kamol: ghazal
jomi: scholar
ayni: founder modern literature
muliyan-poem: homeland longing memory scent stream friend
bani-adam: people together unity equality compassion family suffer
knowledge-couplet: knowledge power young
caravan-of-life: moment joy short live
tree-of-knowledge: knowledge fate fruit
reed-song: longing absence reed music complain
shirazi-turk: beloved beauty exaggerate
by-my-eyes: beloved obey sight
out-of-sight: absence forget memory
four-eyes: fear exaggerate
one-hand: unity group alone help
drop-by-drop: patience saving drop
effort-and-blessing: effort god
friend-in-need: friend true hardship help
bedil: philosophy ghazal india
lohuti: anthem iran union
tursunzoda: peace union
loiq: language homeland modern
samanids: dynasty court help literature
bukhara: city capital literature
ismoil-somoni: king dynasty state founder currency
navruz: spring holiday heritage
shashmaqom: music heritage
tajik-scripts: script cyrillic latin arabic change
golestan: story moral
shahnama: epic king story
masnavi: religion reed
safarnama: travel
yoddoshtho: memoir live
tojikon: history people scholar
`.trim().split("\n").map(line => {
  const [id, list] = line.split(": ")
  return [id, list.split(" ")]
}))
