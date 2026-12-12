// ---------- Mikrofonknapper: tale blir til tekst ----------
// Bruker iPadens innebygde talegjenkjenning (den samme som tastatur-dikteringen).
// Lyden går til Apple for å bli gjort om til tekst, og lagres ikke av appen.
const Talegjenkjenning = window.SpeechRecognition || window.webkitSpeechRecognition;
let aktivLytter = null;

function stoppLytting() {
  if (aktivLytter) aktivLytter.stop();
}

function koblMikrofon(knapp, felt) {
  const tekstEl = knapp.querySelector(".mikrofon-tekst");
  const settModus = (pa) => {
    knapp.classList.toggle("lytter", pa);
    if (tekstEl) tekstEl.textContent = pa ? "Jeg hører …" : "Snakk";
  };

  knapp.addEventListener("click", () => {
    sprett(knapp);
    if (aktivLytter) { stoppLytting(); return; }

    if (!Talegjenkjenning) {
      // Reserveplan: åpne tastaturet, der mikrofonen også finnes
      felt.focus();
      visMelding("Trykk på 🎤 nederst på tastaturet og snakk!");
      return;
    }

    const forTekst = felt.value.trim() ? felt.value.trim() + " " : "";
    const lytter = new Talegjenkjenning();
    lytter.lang = "nb-NO";
    lytter.interimResults = true;   // viser ordene mens hun snakker
    lytter.continuous = false;      // stopper av seg selv når hun tier

    lytter.onresult = (ev) => {
      let tekst = "";
      for (const r of ev.results) tekst += r[0].transcript;
      felt.value = forTekst + tekst;
      felt.dispatchEvent(new Event("input"));
    };
    lytter.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        visMelding("Appen må få lov til å bruke mikrofonen. Spør en voksen 🙂");
      } else if (ev.error === "no-speech") {
        visMelding("Jeg hørte ingenting. Prøv igjen og snakk litt høyere 🙉");
      } else if (ev.error !== "aborted") {
        felt.focus();
        visMelding("Det gikk ikke nå. Prøv 🎤 på tastaturet i stedet!");
      }
    };
    lytter.onend = () => { aktivLytter = null; settModus(false); };

    try {
      lytter.start();
      aktivLytter = lytter;
      settModus(true);
    } catch {
      visMelding("Det gikk ikke nå. Prøv igjen!");
    }
  });
}
