/*
  IMPRO-LEKER TIL TEATER-ØYA
  --------------------------
  Klassiske impro-oppgaver hun og vennene kan gjøre uten skjerm.
  Disse virker alltid, også uten nett. Legg gjerne til flere.

  navn      – navnet på leken
  spillere  – hvor mange som trengs
  slik      – kort forklaring (enkle ord, skal leses av en 9-åring)
  forslag   – ideer som trekkes tilfeldig hver gang (valgfritt)
*/
const IMPRO_LEKER = [
  { navn: "Frys!", ikon: "🧊", spillere: "3 eller flere",
    slik: "To spiller en scene. Når noen roper «Frys!», står alle helt stille. Den som ropte, tar plassen til én av dem, i akkurat samme stilling, og starter en helt ny scene.",
    forslag: ["på stranda", "i en heis", "på månen", "i et bakeri", "på tannlegen"] },
  { navn: "Ekspert-intervjuet", ikon: "🎤", spillere: "2",
    slik: "Én er programleder, den andre er verdens største ekspert på noe helt rart. Eksperten vet ingenting, men må svare veldig sikkert på alle spørsmål!",
    forslag: ["sokker som forsvinner", "hvorfor katter ikke kan sykle", "skyer som smaker jordbær", "drager som er redde for mus"] },
  { navn: "Ett ord om gangen", ikon: "🔤", spillere: "2 eller flere",
    slik: "Dere forteller en historie sammen, men hver person får bare si ETT ord før neste fortsetter. Det blir ofte veldig rart!",
    forslag: ["En dag fant prinsessa …", "Det var en gang en gris som …", "I skapet bodde det …"] },
  { navn: "Speilet", ikon: "🪞", spillere: "2",
    slik: "Stå med ansiktet mot hverandre. Én beveger seg sakte, den andre er speilet og gjør nøyaktig det samme. Bytt etter en stund. Klarer dere at ingen ser hvem som leder?" },
  { navn: "Følelses-heisen", ikon: "🛗", spillere: "2 eller flere",
    slik: "Dere er i en heis. Hver etasje har en ny følelse. Når noen roper en etasje, må alle bli akkurat så glade, redde, sinte eller fnisete som etasjen sier!",
    forslag: ["1. etasje: kjempeglad", "2. etasje: veldig redd", "3. etasje: fnisete", "4. etasje: grinete", "5. etasje: forelsket i en pølse"] },
  { navn: "Tull-språk-tolken", ikon: "🗣️", spillere: "2 eller 3",
    slik: "Én snakker bare tullespråk, som «blubbi flonk sjamme!», og viser med kroppen. Den andre er tolk og «oversetter» til norsk for publikum.",
    forslag: ["en romvesen-prinsesse på besøk", "en kokk som viser en hemmelig oppskrift", "en trollmann som selger tryllestaver"] },
  { navn: "Lydeffekter", ikon: "🔊", spillere: "3 eller flere",
    slik: "To spiller en scene uten lyd. De andre lager ALLE lydene: dører, dyr, vind og fotsteg. Skuespillerne må gjøre det lydene sier!",
    forslag: ["en natt i et spøkelseshus", "en tur i jungelen", "en storm på et skip"] },
  { navn: "Hvem er jeg?", ikon: "🎩", spillere: "2 eller flere",
    slik: "Én går ut. De andre bestemmer hvem hun er (et dyr, en jobb eller en kjent figur). Hun kommer inn, og alle behandler henne som den hun er. Klarer hun å gjette det?" },
  { navn: "Sakte film", ikon: "🐌", spillere: "2 eller flere",
    slik: "Spill en spennende scene, men alt skjer i supersakte film, til og med stemmene!",
    forslag: ["et kakekast", "et fotballmål", "noen som sklir på et bananskall"] },
  { navn: "Gjenstanden", ikon: "🥄", spillere: "1 eller flere",
    slik: "Ta en vanlig ting, som en sleiv eller et skjerf. Etter tur viser dere hva annet den kan være: en mikrofon, en tryllestav, en telefon … Ingen ord, bare vis!" },
];

// Valgene som vises når hun trykker på teater-øya.
// type "impro" trekker en lek fra lista over. Alle andre sendes til Claude (kommer i neste steg).
const TEATER_VALG = [
  { ikon: "🎲", navn: "Trekk en impro-lek", type: "impro" },
  { ikon: "📜", navn: "Lag et manus til stueteater",
    start: "Jeg vil lage et manus til et stueteater med vennene mine. Kan du hjelpe meg? Spør meg om hvor mange vi er og hva det skal handle om." },
  { ikon: "🦸", navn: "Finn på en rolle",
    start: "Hjelp meg å finne på en morsom rolle jeg kan spille. Spør meg om ting så vi lager den sammen." },
  { ikon: "👑", navn: "Kostymer og rekvisitter",
    start: "Vi skal ha teater. Hvordan kan vi lage kostymer og rekvisitter av ting vi har hjemme?" },
  { ikon: "🎟️", navn: "Plakat og billetter",
    start: "Hjelp meg å lage en plakat og billetter til teaterforestillingen vår!" },
];
