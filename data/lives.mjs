// When and where the people of the collection lived, in the terms of data/thesaurus.mjs.
// Every entry repeats what the person's own record says, so a list such as “poets born in Tajikistan”
// shows records that prove it. Approximate years are rounded as in the record.
const life = (born, died, places) => ({ born, died, ...places })

export const lives = {
  rudaki: life(858, 941, { bornIn: ["panjakent"], buriedIn: ["panjakent"], livedIn: ["bukhara"] }),
  saadi: life(undefined, 1292, { from: ["shiraz"], diedIn: ["shiraz"], buriedIn: ["shiraz"] }),
  ferdowsi: life(940, 1020, { bornIn: ["tus"], buriedIn: ["tus"] }),
  khayyam: life(1048, 1131, { bornIn: ["nishapur"], diedIn: ["nishapur"], buriedIn: ["nishapur"] }),
  "nosir-khusrav": life(1004, 1072, { bornIn: ["qubodiyon"], diedIn: ["badakhshan"], buriedIn: ["badakhshan"], livedIn: ["badakhshan"] }),
  rumi: life(1207, 1273, { bornIn: ["vakhsh"], diedIn: ["konya"], buriedIn: ["konya"], livedIn: ["konya"] }),
  hafez: life(1315, 1390, { bornIn: ["shiraz"], diedIn: ["shiraz"], buriedIn: ["shiraz"] }),
  kamol: life(1320, 1400, { bornIn: ["khujand"], diedIn: ["tabriz"], buriedIn: ["tabriz"], livedIn: ["tabriz"] }),
  jomi: life(1414, 1492, { bornIn: ["khorasan"], diedIn: ["herat"], buriedIn: ["herat"], livedIn: ["herat"] }),
  ayni: life(1878, 1954, { bornIn: ["bukhara"], diedIn: ["dushanbe"], buriedIn: ["dushanbe"] }),
  bedil: life(1644, 1721, { diedIn: ["india"], livedIn: ["india"] }),
  lohuti: life(1887, 1957, { bornIn: ["iran"], diedIn: ["moscow"], livedIn: ["dushanbe"] }),
  tursunzoda: life(1911, 1977, { bornIn: ["hisor"], diedIn: ["dushanbe"], buriedIn: ["dushanbe"] }),
  loiq: life(1941, 2000, { bornIn: ["panjakent"], diedIn: ["dushanbe"] }),
  "ismoil-somoni": life(849, 907, { buriedIn: ["bukhara"] })
}

// The present-day country of each place.
export const countryOf = {
  panjakent: "tajikistan", khujand: "tajikistan", vakhsh: "tajikistan", qubodiyon: "tajikistan", hisor: "tajikistan", dushanbe: "tajikistan",
  shiraz: "iran", nishapur: "iran", tus: "iran", tabriz: "iran", tehran: "iran",
  bukhara: "uzbekistan", samarkand: "uzbekistan", herat: "afghanistan", konya: "turkey"
}
