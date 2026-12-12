/*
  FORELDRESIDEN
  Foreldrekoden huskes bare til fanen lukkes (sessionStorage), så den ikke ligger igjen på iPaden.
*/
const $ = (id) => document.getElementById(id);
const kode = () => sessionStorage.getItem("foreldreKode") || "";

async function kall(sti, data) {
  const svar = await fetch(API_URL + sti, {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "X-Foreldre-Kode": kode() },
    body: data ? JSON.stringify(data) : undefined,
  }).catch(() => { throw new Error("Fikk ikke kontakt med Workeren."); });
  const json = await svar.json().catch(() => ({}));
  if (!svar.ok) throw Object.assign(new Error(json.feil || "Noe gikk galt"), { status: svar.status });
  return json;
}

const dato = (iso) => new Date(iso).toLocaleDateString("nb-NO", { weekday: "short", day: "numeric", month: "short" });
const el = (tag, klasse, tekst) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (tekst !== undefined) e.textContent = tekst; return e; };

function slettKnapp(tekst, data, bekreft) {
  const b = el("button", "liten-knapp", tekst);
  b.onclick = async () => {
    if (bekreft && !confirm(bekreft)) return;
    await kall("/api/foreldre/slett", data);
    last();
  };
  return b;
}

async function last() {
  let d;
  try { d = await kall("/api/foreldre"); }
  catch (e) {
    if (e.status === 401) { sessionStorage.removeItem("foreldreKode"); visInnlogging("Feil foreldrekode."); return; }
    alert(e.message); return;
  }
  $("innlogging").hidden = true;
  $("innhold").hidden = false;

  // Ukesoppsummering
  $("ukeDato").textContent = d.ukesoppsummering ? "Laget " + dato(d.ukesoppsummering.dato) : "";
  $("ukeTekst").textContent = d.ukesoppsummering?.tekst || "Ingen ukesoppsummering ennå. Trykk på knappen for å lage en.";

  // Notater
  for (const f of ["ukeplan", "mal", "notater", "aarsplan"]) $(f).value = d.foreldre?.[f] || "";

  // Læreplanmål
  const lm = $("laereplanmal");
  lm.innerHTML = "";
  if (!d.laereplanmal.length) lm.append(el("p", "tom", "Ingen ennå."));
  const perFag = {};
  for (const m of d.laereplanmal) (perFag[m.fag] ||= []).push(m);
  for (const [fag, mal] of Object.entries(perFag)) {
    lm.append(el("h3", "", fag));
    const ul = el("ul", "malliste");
    for (const m of mal.sort((a, b) => b.antall - a.antall)) {
      const li = el("li");
      li.append(el("span", "kode", m.kode), el("span", "", " " + m.tekst + " "), el("span", "antall", `${m.antall}×`));
      ul.append(li);
    }
    lm.append(ul);
  }

  // Tema og repetisjon
  $("repetisjonForklaring").textContent =
    `Appen foreslår en minilek om et tema etter ${d.intervaller.join(", ")} dager (avstanden øker når det går bra, og starter på nytt når det var vanskelig).`;
  const tema = $("tema");
  tema.innerHTML = "";
  const rader = Object.entries(d.tema).sort((a, b) => new Date(b[1].sist) - new Date(a[1].sist));
  if (!rader.length) tema.append(el("p", "tom", "Ingen tema ennå."));
  else {
    const tab = el("table");
    tab.innerHTML = "<thead><tr><th>Tema</th><th>Sist øvd</th><th>Ganger</th><th>Neste repetisjon</th><th></th></tr></thead>";
    const tb = el("tbody");
    for (const [navn, t] of rader) {
      const neste = new Date(new Date(t.sist).getTime() + d.intervaller[Math.min(t.nivaa, d.intervaller.length - 1)] * 86400000);
      const tr = el("tr");
      tr.append(el("td", "", navn), el("td", "", dato(t.sist)), el("td", "", String(t.antall || 1)),
        el("td", d.repetisjon.includes(navn) ? "klar" : "", d.repetisjon.includes(navn) ? "Nå" : dato(neste.toISOString())));
      const td = el("td");
      td.append(slettKnapp("Slett", { tema: navn }));
      tr.append(td);
      tb.append(tr);
    }
    tab.append(tb);
    tema.append(tab);
  }

  // Økter
  const okter = $("okter");
  okter.innerHTML = "";
  if (!d.okter.length) okter.append(el("p", "tom", "Ingen økter ennå."));
  for (const o of d.okter) {
    const kort = el("article", "okt");
    const topp = el("div", "okt-topp");
    topp.append(el("b", "", `${o.klistremerke?.ikon || "📝"} ${dato(o.dato)}`), slettKnapp("Slett", { nokkel: "okt:" + o.dato }));
    kort.append(topp, el("p", "", o.oppsummering));
    const dl = el("dl");
    for (const [n, v] of [["Mestret", o.mestret], ["Vanskelig", o.vanskelig], ["Likte", o.likte], ["Læreplanmål", (o.laereplanmal || []).join(", ")]]) {
      if (v) dl.append(el("dt", "", n), el("dd", "", v));
    }
    kort.append(dl);
    okter.append(kort);
  }

  // Skattkisten
  const s = $("samling");
  s.innerHTML = "";
  if (!d.samling.length) s.append(el("p", "tom", "Tom ennå."));
  for (const k of d.samling) {
    const m = el("div", "merke");
    m.append(el("span", "ikon", k.ikon), el("span", "", k.tekst), slettKnapp("✕", { klistremerke: k.dato }));
    s.append(m);
  }

  $("raadata").textContent = JSON.stringify(d, null, 2);
}

function visInnlogging(feil = "") {
  $("innlogging").hidden = false;
  $("innhold").hidden = true;
  $("innloggingFeil").textContent = feil;
  $("kodeFelt").focus();
}

$("innloggingSkjema").onsubmit = (e) => {
  e.preventDefault();
  sessionStorage.setItem("foreldreKode", $("kodeFelt").value.trim());
  $("kodeFelt").value = "";
  last();
};
$("loggUt").onclick = () => { sessionStorage.removeItem("foreldreKode"); visInnlogging(); };

$("notatSkjema").onsubmit = async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(["ukeplan", "mal", "notater", "aarsplan"].map((f) => [f, $(f).value]));
  await kall("/api/foreldre/notater", data);
  $("notatLagret").textContent = "Lagret ✓";
  setTimeout(() => ($("notatLagret").textContent = ""), 2500);
};

$("lagUke").onclick = async (e) => {
  const b = e.currentTarget;
  b.disabled = true;
  b.textContent = "Lager …";
  try {
    const r = await kall("/api/foreldre/ukesoppsummering", {});
    if (!r.ok) alert(r.tekst);
    await last();
  } catch (err) { alert(err.message); }
  b.disabled = false;
  b.textContent = "Lag ny ukesoppsummering";
};

$("slettAlt").onclick = async () => {
  if (!confirm("Vil du slette ALT som er lagret: oppsummeringer, tema, skattkiste, notater og innstillinger? Det kan ikke angres.")) return;
  await kall("/api/foreldre/slett", { alt: true });
  last();
};

if (kode()) last(); else visInnlogging();
