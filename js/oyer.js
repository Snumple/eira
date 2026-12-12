/*
  ØYENE PÅ STARTSIDEN
  -------------------
  Her kan du endre, legge til eller fjerne øyer.
  Hver øy er en { ... }-blokk. Kopier en blokk for å lage en ny.

  navn   – teksten hun ser
  ikon   – en emoji
  farge  – bakgrunnsfarge (velg en lys, myk farge)
  start  – det appen sier til Claude når hun trykker på øya
  valg   – (valgfritt) en liste med undervalg som vises i et eget vindu.
           Da brukes ikke "start", men hvert valg har sin egen.
*/
const OYER = [
  { id: "fantasi", navn: "Skap og fantasi",  ikon: "🪄", farge: "#e9d5ff",
    start: "Jeg vil lage en historie eller finne på noe!" },
  { id: "teater",  navn: "Teaterlek",        ikon: "🎭", farge: "#fecdd3",
    valg: TEATER_VALG },
  { id: "natur",   navn: "Natur og dyr",     ikon: "🦔", farge: "#bbf7d0",
    start: "Jeg vil lære noe om natur og dyr!" },
  { id: "rommet",  navn: "Verdensrommet",    ikon: "🚀", farge: "#c7d2fe",
    start: "Jeg vil utforske verdensrommet! Fortell meg noe rart om planeter eller stjerner." },
  { id: "tall",    navn: "Tall og gåter",    ikon: "🧩", farge: "#bfdbfe",
    start: "Gi meg en morsom gåte eller tallnøtt!" },
  { id: "lag",     navn: "Lag noe selv",     ikon: "✂️", farge: "#fed7aa",
    start: "Jeg vil lage noe med hendene. Hva kan jeg lage?" },
  { id: "skole",   navn: "Det vi har på skolen nå", ikon: "🎒", farge: "#fef08a",
    start: "Kan vi leke med det vi har på skolen denne uka?" },
];
