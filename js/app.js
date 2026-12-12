/*
  STARTSIDEN OG STYRINGEN AV APPEN
  --------------------------------
  - Innlogging med koden (huskes på iPaden).
  - Startsiden henter «Fortsett der du slapp», repetisjon og skattkisten fra Workeren.
  - Valgene hennes (navn, farger, figur) lagres både på iPaden og i hukommelsen.
*/

const TEMAER = [
  { id: "solnedgang", vis: "🌅" },
  { id: "hav",        vis: "🌊" },
  { id: "skog",       vis: "🌳" },
  { id: "galakse",    vis: "🌌" },
  { id: "godteri",    vis: "🍭" },
];
const TOMME_PLASSER = 4; // tomme «?»-plasser i skattkisten som venter på nye klistremerker

// ---------- Små hjelpere ----------
const $ = (id) => document.getElementById(id);

function sprett(el) {
  el.classList.remove("sprett");
  void el.offsetWidth; // starter animasjonen på nytt
  el.classList.add("sprett");
}

let meldingTimer;
function visMelding(tekst, ms = 2600) {
  const m = $("melding");
  m.textContent = tekst;
  m.classList.add("vis");
  clearTimeout(meldingTimer);
  meldingTimer = setTimeout(() => m.classList.remove("vis"), ms);
}

// ---------- Valgene hennes ----------
const lagret = JSON.parse(localStorage.getItem("utseende") || "{}");
const valg = { navn: lagret.navn || "", tema: lagret.tema || "solnedgang", figur: lagret.figur || "bella" };

let lagreTimer;
function lagreValg() {
  localStorage.setItem("utseende", JSON.stringify(valg));
  clearTimeout(lagreTimer);
  lagreTimer = setTimeout(() => Api.lagreInnstillinger(valg).catch(() => {}), 1200);
}

function brukValg() {
  document.body.dataset.tema = valg.tema;
  const navnEl = $("appNavn");
  navnEl.textContent = valg.navn;
  navnEl.hidden = !valg.navn;
  visFigur($("figur"), valg.figur);
  document.title = valg.navn || NAVN;
}

// ---------- Hilsenen øverst (ny hver gang, og når hun trykker på den) ----------
let forrigeHilsen = "";
function visHilsen() {
  const time = new Date().getHours();
  let utvalg = [...HILSENER];
  if (time >= 5 && time < 10) utvalg = utvalg.concat(HILSENER_MORGEN, HILSENER_MORGEN);
  if (time >= 19 || time < 5) utvalg = utvalg.concat(HILSENER_KVELD, HILSENER_KVELD);
  utvalg = utvalg.filter((h) => h !== forrigeHilsen);
  forrigeHilsen = utvalg[Math.floor(Math.random() * utvalg.length)];
  const el = $("hilsen");
  el.textContent = forrigeHilsen.replaceAll("{navn}", NAVN);
  sprett(el);
}

// ---------- Øyene ----------
function tegnOyer() {
  const boks = $("oyer");
  boks.innerHTML = "";
  for (const oy of OYER) {
    const knapp = document.createElement("button");
    knapp.className = "oy trykk";
    knapp.style.background = oy.farge;
    knapp.innerHTML = `<span class="oy-ikon">${oy.ikon}</span><span>${oy.navn}</span>`;
    knapp.addEventListener("click", () => {
      sprett(knapp);
      if (oy.valg) apneOy(oy);
      else Samtale.apne({ oy: oy.id, tittel: `${oy.ikon} ${oy.navn}`, tekst: oy.start });
    });
    boks.appendChild(knapp);
  }
}

// Vinduet for øyer med flere valg
function apneOy(oy) {
  $("oyVinduIkon").textContent = oy.ikon;
  $("oyVinduTittel").textContent = oy.navn;
  $("lekKort").hidden = true;
  const boks = $("oyValg");
  boks.innerHTML = "";
  for (const v of oy.valg) {
    const b = document.createElement("button");
    b.className = "oy-valg-knapp trykk";
    b.style.background = oy.farge;
    b.innerHTML = `<span>${v.ikon}</span><span>${v.navn}</span>`;
    b.onclick = () => {
      sprett(b);
      if (v.type === "impro") trekkImpro();
      else {
        $("oyVindu").close();
        Samtale.apne({ oy: oy.id, tittel: `${v.ikon} ${v.navn}`, tekst: v.start });
      }
    };
    boks.appendChild(b);
  }
  $("oyVindu").showModal();
}
$("lukkOy").onclick = () => $("oyVindu").close();

// Trekker en tilfeldig impro-lek (ikke den samme to ganger på rad)
let forrigeLek = null;
function trekkImpro() {
  const utvalg = IMPRO_LEKER.filter((l) => l !== forrigeLek);
  const lek = utvalg[Math.floor(Math.random() * utvalg.length)];
  forrigeLek = lek;
  const forslag = lek.forslag ? lek.forslag[Math.floor(Math.random() * lek.forslag.length)] : null;
  const kort = $("lekKort");
  kort.innerHTML = `
    <p class="lek-ikon">${lek.ikon}</p>
    <h3>${lek.navn}</h3>
    <p class="liten">👥 ${lek.spillere} spillere</p>
    <p>${lek.slik}</p>
    ${forslag ? `<p class="lek-forslag">Prøv denne: <b>${forslag}</b></p>` : ""}
    <button class="knapp-myk trykk" id="nyLek">Trekk en ny 🎲</button>`;
  kort.hidden = false;
  sprett(kort);
  $("nyLek").onclick = trekkImpro;
  kort.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------- Dagens utfordring (samme utfordring hele dagen) ----------
function tegnUtfordring() {
  const dag = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const u = UTFORDRINGER[dag % UTFORDRINGER.length];
  $("utfordringType").textContent = u.type;
  $("utfordringTekst").textContent = u.tekst;
  const svar = $("utfordringSvar");
  svar.hidden = true;
  $("hintKnapp").onclick = (e) => { sprett(e.currentTarget); svar.hidden = false; svar.textContent = "💡 " + u.hint; };
  $("svarKnapp").onclick = (e) => { sprett(e.currentTarget); svar.hidden = false; svar.textContent = u.svar; sprett(svar); };
}

// ---------- Data fra hukommelsen: fortsett, repetisjon og skattkisten ----------
function tegnSamling(samling = []) {
  const boks = $("klistremerker");
  boks.innerHTML = "";
  for (const k of samling) {
    const m = document.createElement("button");
    m.className = "merke fylt trykk";
    m.textContent = k.ikon;
    m.title = k.tekst;
    m.onclick = () => { sprett(m); visMelding(`${k.ikon} ${k.tekst}`); };
    boks.appendChild(m);
  }
  for (let i = 0; i < TOMME_PLASSER; i++) {
    const m = document.createElement("div");
    m.className = "merke tom";
    m.textContent = "?";
    boks.appendChild(m);
  }
  $("samlingTekst").textContent = samling.length
    ? `Du har samlet ${samling.length} klistremerke${samling.length === 1 ? "" : "r"}! Hver gang du utforsker noe, får du et nytt.`
    : "Her samler du det du har laget og lært. Hver gang du utforsker noe, får du et klistremerke.";
}

function tegnStartData(data) {
  const f = data.fortsett;
  $("fortsettKort").hidden = !f;
  if (f) {
    $("fortsettIkon").textContent = f.ikon;
    $("fortsettTekst").textContent = f.tekst;
    $("fortsettKort").onclick = (e) => {
      sprett(e.currentTarget);
      Samtale.apne({ tittel: `${f.ikon} ${f.tekst}`, tekst: f.start });
    };
  }
  const r = data.repetisjon?.[0];
  $("repetisjonKort").hidden = !r;
  if (r) {
    $("repetisjonTekst").textContent = r.navn.charAt(0).toUpperCase() + r.navn.slice(1);
    $("repetisjonKort").onclick = (e) => {
      sprett(e.currentTarget);
      Samtale.apne({ oy: "repetisjon", tittel: "🧠 Husker du?", tekst: `Kan vi ta en liten lek om ${r.navn}? Jeg vil prøve å huske selv!` });
    };
  }
  tegnSamling(data.samling);
}

async function hentStartData() {
  try {
    const data = await Api.start();
    // Valg lagret i hukommelsen brukes hvis iPaden ikke har egne (f.eks. etter ny innlogging)
    if (!localStorage.getItem("utseende") && data.innstillinger?.tema) {
      Object.assign(valg, data.innstillinger);
      localStorage.setItem("utseende", JSON.stringify(valg));
      brukValg();
    }
    tegnStartData(data);
    return true;
  } catch (e) {
    if (e.status === 401) { loggUt(); return false; }
    tegnSamling([]);
    visMelding(e.message || "Fikk ikke kontakt med hukommelsen", 4000);
    return true;
  }
}

// ---------- Utseende-vinduet ----------
function tegnUtseendeValg() {
  const temaBoks = $("temaValg");
  temaBoks.innerHTML = "";
  for (const t of TEMAER) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "trykk" + (t.id === valg.tema ? " valgt" : "");
    b.textContent = t.vis;
    b.onclick = () => { valg.tema = t.id; brukValg(); lagreValg(); tegnUtseendeValg(); };
    temaBoks.appendChild(b);
  }
  const figurBoks = $("figurValg");
  figurBoks.innerHTML = "";
  for (const f of FIGURER) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "trykk" + (f === valg.figur ? " valgt" : "");
    b.setAttribute("aria-label", FIGUR_NAVN[f] || f);
    visFigur(b, f);
    b.onclick = () => { valg.figur = f; brukValg(); lagreValg(); tegnUtseendeValg(); };
    figurBoks.appendChild(b);
  }
}

function apneUtseende() {
  $("navnFelt").value = valg.navn;
  $("utseendeVindu").showModal();
  tegnUtseendeValg();
}

$("utseendeKnapp").onclick = apneUtseende;
$("appNavn").onclick = apneUtseende;
$("hilsen").onclick = visHilsen;
$("navnFelt").oninput = (e) => {
  valg.navn = e.target.value.trim();
  brukValg();
  lagreValg();
};
$("figurKnapp").onclick = (e) => {
  sprett(e.currentTarget);
  const hvem = FIGUR_NAVN[valg.figur] ? FIGUR_NAVN[valg.figur] + " sier: " : valg.figur + " ";
  visMelding(`${hvem}Hei! Hva skal vi finne ut av i dag?`);
};

// ---------- Spørsmål og kamera på startsiden ----------
$("sporsmalSkjema").onsubmit = (e) => {
  e.preventDefault();
  stoppLytting();
  const tekst = $("sporsmalFelt").value.trim();
  if (!tekst) { visMelding("Skriv eller si noe først 😊"); return; }
  $("sporsmalFelt").value = "";
  Samtale.apne({ tittel: "💭 Lurespørsmål", tekst });
};
koblMikrofon($("mikrofonKnapp"), $("sporsmalFelt"));

$("kameraInput").onchange = async (e) => {
  const fil = e.target.files[0];
  e.target.value = "";
  if (!fil) return;
  try {
    const bilde = await krympBilde(fil);
    Samtale.apne({ tittel: "📷 Hva er dette?", bilde });
  } catch {
    visMelding("Jeg klarte ikke å åpne bildet. Prøv et annet!");
  }
};

// ---------- Samtalevisningen ----------
$("samtaleSkjema").onsubmit = (e) => {
  e.preventDefault();
  const felt = $("samtaleFelt");
  const tekst = felt.value;
  felt.value = "";
  felt.style.height = "";
  Samtale.send(tekst);
};
$("samtaleFelt").addEventListener("input", (e) => {
  // Feltet vokser når hun skriver mye
  e.target.style.height = "";
  e.target.style.height = Math.min(e.target.scrollHeight, 200) + "px";
});
$("samtaleFelt").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("samtaleSkjema").requestSubmit(); }
});
koblMikrofon($("samtaleMikrofon"), $("samtaleFelt"));
$("samtaleKamera").onchange = (e) => { Samtale.velgBilde(e.target.files[0]); e.target.value = ""; };
$("fjernBilde").onclick = () => Samtale.fjernBilde();

$("hjemKnapp").onclick = async () => {
  stoppLytting();
  $("samtaleVisning").hidden = true;
  $("startVisning").hidden = false;
  visHilsen();
  const ferdig = Samtale.avslutt();
  Samtale.glem();
  await ferdig;
  hentStartData();
};
$("nySamtaleKnapp").onclick = () => {
  stoppLytting();
  Samtale.apne({ tittel: "✨ Ny samtale" });
};

// ---------- Innlogging ----------
function loggUt() {
  localStorage.removeItem("appKode");
  visInnlogging();
}

function visInnlogging() {
  $("innlogging").hidden = false;
  $("startVisning").hidden = true;
  $("samtaleVisning").hidden = true;
  for (const [id, fig] of [["innloggingBella", "bella"], ["innloggingBamse", "lillebamse"]]) TegneFigur.tegn($(id), fig, 1);
  setTimeout(() => $("kodeFelt").focus(), 100);
}

$("innloggingSkjema").onsubmit = async (e) => {
  e.preventDefault();
  const kode = $("kodeFelt").value.trim();
  if (!kode) return;
  localStorage.setItem("appKode", kode);
  $("innloggingFeil").textContent = "";
  try {
    const data = await Api.start();
    $("innlogging").hidden = true;
    $("startVisning").hidden = false;
    $("kodeFelt").value = "";
    if (data.innstillinger?.tema && !localStorage.getItem("utseende")) {
      Object.assign(valg, data.innstillinger);
      localStorage.setItem("utseende", JSON.stringify(valg));
    }
    brukValg();
    tegnStartData(data);
    visHilsen();
  } catch (err) {
    localStorage.removeItem("appKode");
    $("innloggingFeil").textContent = err.status === 401 ? "Feil kode. Prøv igjen! 🔒" : err.message;
  }
};

// ---------- Start ----------
async function start() {
  brukValg();
  visHilsen();
  tegnOyer();
  tegnUtfordring();
  if (!Api.kode()) { visInnlogging(); return; }

  // Er det en lagret samtale fra sist? Ny nok → fortsett den. Gammel → oppsummer den.
  const lagretSamtale = Samtale.hentLagret();
  if (lagretSamtale?.meldinger?.length) {
    if (Date.now() - lagretSamtale.sist < GAMMEL_SAMTALE_MIN * 60000) {
      Object.assign(Samtale, { oy: lagretSamtale.oy, tittel: lagretSamtale.tittel, meldinger: lagretSamtale.meldinger });
      Samtale.apne({ fortsettLagret: true });
      Samtale.visHele();
    } else {
      Samtale.meldinger = lagretSamtale.meldinger;
      await Samtale.avslutt();
      Samtale.glem();
    }
  }
  hentStartData();
}
start();
