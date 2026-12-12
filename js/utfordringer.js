/*
  DAGENS LILLE UTFORDRING
  -----------------------
  Én ny hver dag (går i ring). Legg gjerne til flere.
  type: f.eks. "🔍 Gåte", "🕵️ Finn feilen", "🧮 Tallnøtt", "🇬🇧 Engelsk", "🌿 Natur"
*/
const UTFORDRINGER = [
  { type: "🔍 Gåte", tekst: "Jeg har mange tenner, men kan ikke bite. Hva er jeg?",
    hint: "Du bruker meg på håret om morgenen.", svar: "En kam! 🪮" },
  { type: "🕵️ Finn feilen", tekst: "Edderkopper har seks bein, og de spinner nett for å fange mat.",
    hint: "Tell beina på en edderkopp … eller tenk på tallet etter sju.", svar: "Edderkopper har åtte bein, ikke seks! 🕷️" },
  { type: "🧮 Tallnøtt", tekst: "Bella har 3 poser med 4 kjøttbein i hver. Hun spiser ett. Hvor mange er igjen?",
    hint: "Hvor mange kjøttbein er det til sammen før hun spiser?", svar: "3 × 4 = 12, og 12 − 1 = 11 kjøttbein 🦴" },
  { type: "🔍 Gåte", tekst: "Hva blir våtere jo mer det tørker?",
    hint: "Du bruker det etter dusjen.", svar: "Et håndkle! 🛁" },
  { type: "🇬🇧 Engelsk", tekst: "Lillebamse sier «I am hungry». Hva vil han ha?",
    hint: "«Hungry» er når magen rumler.", svar: "Mat! Han er sulten 🍯" },
  { type: "🕵️ Finn feilen", tekst: "Vann koker ved 10 grader, og det fryser til is ved 0 grader.",
    hint: "Er det varmt eller kaldt når vann koker?", svar: "Vann koker ved 100 grader, ikke 10! 🔥" },
  { type: "🧮 Tallnøtt", tekst: "24 sjokoladebiter skal deles likt på 4 venner. Hvor mange får hver?",
    hint: "Del ut én og én bit til alle fire, om og om igjen.", svar: "24 : 4 = 6 biter hver 🍫" },
  { type: "🌿 Natur", tekst: "Hvorfor tror du noen dyr sover hele vinteren?",
    hint: "Er det mye eller lite mat ute om vinteren?", svar: "Det er lite mat, så de sparer energi ved å sove. Det heter dvale 🐻" },
  { type: "🔍 Gåte", tekst: "Jeg har hode og hale, men ingen kropp. Hva er jeg?",
    hint: "Du finner meg i lommeboka.", svar: "En mynt! 🪙" },
  { type: "🕵️ Finn feilen", tekst: "Månen lyser fordi den har en egen lyspære inni seg.",
    hint: "Hvor kommer nesten alt lyset i solsystemet fra?", svar: "Månen lyser fordi sola skinner på den! 🌙" },
  { type: "🧮 Tallnøtt", tekst: "Hvilket tall mangler? 2, 4, 6, __, 10",
    hint: "Hvor mye øker det hver gang?", svar: "8! Det går to og to 🦘" },
  { type: "🇬🇧 Engelsk", tekst: "Hva heter regnbuefargene «rød», «gul» og «blå» på engelsk?",
    hint: "Den ene høres ut som «jello».", svar: "Red, yellow og blue 🌈" },
];
