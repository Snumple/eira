/*
  SAMTALEN MED CLAUDE
  -------------------
  - Meldingene ligger i minnet mens hun prater. En kopi UTEN bilder lagres på iPaden,
    så samtalen ikke forsvinner hvis appen lukkes. Bilder lagres aldri.
  - Når hun trykker «Hjem» eller «Ny samtale», lager Claude en kort oppsummering
    som lagres i hukommelsen (Cloudflare KV), og hun får et klistremerke.
*/
const BILDE_MAKS_PX = 1024;     // lengste side på bilder som sendes
const BILDE_KVALITET = 0.8;     // JPEG-kvalitet (0–1)
const GAMMEL_SAMTALE_MIN = 30;  // en lagret samtale eldre enn dette oppsummeres når appen åpnes

const Samtale = {
  oy: null,
  tittel: "Samtale",
  meldinger: [],        // i formatet Claude forstår: { role, content }
  venter: false,
  ventendeBilde: null,  // { media_type, data, url }

  // ----- Lagring på iPaden (uten bilder) -----
  lagre() {
    const utenBilder = this.meldinger.map((m) => ({
      role: m.role,
      content: typeof m.content === "string" ? m.content
        : m.content.map((b) => (b.type === "image" ? { type: "text", text: "[Her viste hun et bilde]" } : b)),
    }));
    localStorage.setItem("samtale", JSON.stringify({ oy: this.oy, tittel: this.tittel, meldinger: utenBilder, sist: Date.now() }));
  },
  hentLagret() {
    try { return JSON.parse(localStorage.getItem("samtale") || "null"); } catch { return null; }
  },
  glem() {
    localStorage.removeItem("samtale");
    this.meldinger = [];
    this.oy = null;
    $("meldinger").innerHTML = "";
  },

  // ----- Åpne samtalevisningen -----
  apne({ oy = null, tittel = "Samtale", tekst = "", bilde = null, fortsettLagret = false } = {}) {
    if (!fortsettLagret) {
      // Ny økt: gammel samtale oppsummeres først (i bakgrunnen)
      if (this.meldinger.length) this.avslutt();
      this.glem();
      this.oy = oy;
      this.tittel = tittel;
    }
    $("samtaleTittel").textContent = this.tittel;
    visFigur($("samtaleFigur"), valg.figur);
    $("startVisning").hidden = true;
    $("samtaleVisning").hidden = false;
    window.scrollTo(0, 0);
    if (!this.meldinger.length && !tekst && !bilde) this.velkommen();
    if (bilde) this.settBilde(bilde);
    if (tekst) this.send(tekst);
  },

  velkommen() {
    const boble = this.lagBoble("assistant");
    boble.querySelector(".boble").innerHTML = formaterTekst(
      `Hei ${NAVN}! Spør meg om hva som helst, eller ta et bilde av noe du lurer på 📷`);
  },

  // ----- Sende en melding -----
  async send(tekst) {
    if (this.venter) return;
    stoppLytting();
    tekst = (tekst || "").trim();
    const bilde = this.ventendeBilde;
    if (!tekst && !bilde) { visMelding("Skriv eller si noe først 😊"); return; }
    if (!tekst && bilde) tekst = "Hva er dette? Fortell meg noe spennende!";

    const innhold = [];
    if (bilde) innhold.push({ type: "image", source: { type: "base64", media_type: bilde.media_type, data: bilde.data } });
    innhold.push({ type: "text", text: tekst });
    this.meldinger.push({ role: "user", content: innhold });
    this.visMelding("user", tekst, bilde?.url);
    this.fjernBilde();
    this.lagre();

    this.venter = true;
    $("sendKnapp").disabled = true;
    const tenker = this.lagBoble("assistant");
    tenker.querySelector(".boble").innerHTML = '<span class="tenker"><i></i><i></i><i></i></span>';
    this.rullNed();

    try {
      const { svar } = await Api.chat(this.meldinger, this.oy);
      tenker.remove();
      this.meldinger.push({ role: "assistant", content: svar });
      this.visMelding("assistant", svar);
      this.lagre();
    } catch (e) {
      tenker.remove();
      this.meldinger.pop(); // fjern meldingen hennes, så hun kan prøve igjen
      this.lagre();
      const feil = this.lagBoble("assistant");
      feil.querySelector(".boble").innerHTML = formaterTekst(
        (e.status === 401 ? "Koden stemmer ikke lenger. Spør en voksen 🔑" : e.message || "Oi, noe gikk galt.") +
        "\n\nTrykk på Send for å prøve igjen.");
      feil.classList.add("feil-boble");
      $("samtaleFelt").value = tekst;
      if (e.status === 401) loggUt();
    } finally {
      this.venter = false;
      $("sendKnapp").disabled = false;
      this.rullNed();
    }
  },

  // ----- Vise meldinger -----
  lagBoble(rolle) {
    const rad = document.createElement("div");
    rad.className = "rad " + (rolle === "user" ? "fra-henne" : "fra-claude");
    if (rolle !== "user") {
      const fig = document.createElement("span");
      fig.className = "figur liten-figur";
      visFigur(fig, valg.figur);
      rad.appendChild(fig);
    }
    const boble = document.createElement("div");
    boble.className = "boble";
    rad.appendChild(boble);
    $("meldinger").appendChild(rad);
    return rad;
  },

  visMelding(rolle, tekst, bildeUrl) {
    const rad = this.lagBoble(rolle);
    const boble = rad.querySelector(".boble");
    if (rolle === "user") {
      if (bildeUrl) {
        const img = document.createElement("img");
        img.src = bildeUrl;
        img.className = "chat-bilde";
        img.alt = "Bildet ditt";
        boble.appendChild(img);
      }
      const p = document.createElement("p");
      p.textContent = tekst;
      boble.appendChild(p);
    } else {
      visClaudeSvar(boble, tekst);
    }
    sprett(boble);
    this.rullNed();
  },

  visHele() {
    $("meldinger").innerHTML = "";
    for (const m of this.meldinger) {
      const tekst = typeof m.content === "string" ? m.content : m.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
      this.visMelding(m.role, tekst);
    }
  },

  rullNed() {
    requestAnimationFrame(() => { const el = $("meldinger"); el.scrollTop = el.scrollHeight; });
  },

  // ----- Bilder -----
  async velgBilde(fil) {
    if (!fil) return;
    try {
      this.settBilde(await krympBilde(fil));
      $("samtaleFelt").focus();
    } catch {
      visMelding("Jeg klarte ikke å åpne bildet. Prøv et annet!");
    }
  },
  settBilde(bilde) {
    this.ventendeBilde = bilde;
    $("bildeForhand").src = bilde.url;
    $("bildeKlar").hidden = false;
  },
  fjernBilde() {
    this.ventendeBilde = null;
    $("bildeKlar").hidden = true;
    $("bildeForhand").removeAttribute("src");
  },

  // ----- Avslutte økten: oppsummering til hukommelsen + klistremerke -----
  async avslutt() {
    const meldinger = this.meldinger.map((m) => ({
      role: m.role,
      content: typeof m.content === "string" ? m.content.replace(/<lek[\s\S]*?(<\/lek>|$)/g, "[interaktiv lek]")
        : m.content.map((b) => (b.type === "image" ? { type: "text", text: "[Bilde]" } : b)),
    }));
    localStorage.removeItem("samtale");
    if (meldinger.filter((m) => m.role === "assistant").length < 1) return null;
    try {
      const svar = await Api.avslutt(meldinger);
      if (svar.klistremerke) visMelding(`Nytt klistremerke i skattkisten: ${svar.klistremerke.ikon} ${svar.klistremerke.tekst}`, 4000);
      return svar;
    } catch {
      return null; // ikke så farlig om en oppsummering går tapt
    }
  },
};

// ---------- Krymper bildet i nettleseren før det sendes ----------
function krympBilde(fil) {
  return new Promise((ok, feil) => {
    const url = URL.createObjectURL(fil);
    const img = new Image();
    img.onload = () => {
      const skala = Math.min(1, BILDE_MAKS_PX / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * skala);
      c.height = Math.round(img.naturalHeight * skala);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const dataUrl = c.toDataURL("image/jpeg", BILDE_KVALITET);
      ok({ media_type: "image/jpeg", data: dataUrl.split(",")[1], url: dataUrl });
    };
    img.onerror = () => { URL.revokeObjectURL(url); feil(new Error("ukjent bildeformat")); };
    img.src = url;
  });
}

// ---------- Gjør Claudes svar om til tekst, leker, YouTube-knapper og manus ----------
const BLOKK = /<lek(?:\s+tittel="([^"]*)")?\s*>([\s\S]*?)(?:<\/lek>|$)|<youtube>([\s\S]*?)<\/youtube>|<manus(?:\s+tittel="([^"]*)")?\s*>([\s\S]*?)(?:<\/manus>|$)/g;

function visClaudeSvar(boble, tekst) {
  boble.innerHTML = "";
  let forrige = 0;
  for (const m of tekst.matchAll(BLOKK)) {
    leggTilTekst(boble, tekst.slice(forrige, m.index));
    if (m[2] !== undefined) boble.appendChild(lagLek(m[1] || "Lek", m[2]));
    else if (m[3] !== undefined) boble.appendChild(lagYoutubeKnapp(m[3]));
    else boble.appendChild(lagManus(m[4] || "Manus", m[5]));
    forrige = m.index + m[0].length;
  }
  leggTilTekst(boble, tekst.slice(forrige));
}

function leggTilTekst(boble, tekst) {
  if (!tekst.trim()) return;
  const div = document.createElement("div");
  div.innerHTML = formaterTekst(tekst);
  boble.appendChild(div);
}

// Enkel formattering: **fet**, lister med «- » og avsnitt. Alt annet vises som ren tekst.
function formaterTekst(tekst) {
  const trygg = tekst.trim().replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return trygg.split(/\n{2,}/).map((avsnitt) => {
    const linjer = avsnitt.split("\n");
    if (linjer.every((l) => /^\s*[-•*]\s+/.test(l))) {
      return "<ul>" + linjer.map((l) => "<li>" + l.replace(/^\s*[-•*]\s+/, "") + "</li>").join("") + "</ul>";
    }
    return "<p>" + linjer.join("<br>") + "</p>";
  }).join("").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}

// Leken vises i en lukket ramme: den får kjøre kode, men ikke nå resten av appen eller nettet.
function lagLek(tittel, html) {
  const boks = document.createElement("div");
  boks.className = "lek-boks";
  const topp = document.createElement("div");
  topp.className = "lek-topp";
  topp.innerHTML = `<span>🎮 ${formaterTekst(tittel).replace(/<\/?p>/g, "")}</span>`;
  const stor = document.createElement("button");
  stor.className = "knapp-myk trykk";
  stor.textContent = "⛶ Stor";
  stor.onclick = () => {
    const full = boks.classList.toggle("fullskjerm");
    stor.textContent = full ? "✕ Lukk" : "⛶ Stor";
  };
  topp.appendChild(stor);

  const ramme = document.createElement("iframe");
  ramme.setAttribute("sandbox", "allow-scripts");
  ramme.setAttribute("title", tittel);
  ramme.setAttribute("referrerpolicy", "no-referrer");
  ramme.srcdoc = `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>html,body{margin:0}body{padding:10px;font-family:ui-rounded,"SF Pro Rounded",system-ui,sans-serif;font-size:18px;box-sizing:border-box}*,*::before,*::after{box-sizing:border-box}button{font:inherit;min-height:48px;cursor:pointer}</style>
</head><body>${html}
<script>(function(){var s=0;function r(){var h=Math.ceil(document.documentElement.scrollHeight);if(h!==s){s=h;parent.postMessage({lekHoyde:h},"*")}}if(window.ResizeObserver)new ResizeObserver(r).observe(document.documentElement);addEventListener("load",r);setTimeout(r,300);setTimeout(r,1500)})();<\/script>
</body></html>`;
  boks.append(topp, ramme);
  return boks;
}

// Høyden på lekene justeres etter innholdet
window.addEventListener("message", (e) => {
  if (typeof e.data?.lekHoyde !== "number") return;
  for (const f of document.querySelectorAll(".lek-boks iframe")) {
    if (f.contentWindow === e.source) f.style.height = Math.max(160, Math.min(e.data.lekHoyde + 4, 900)) + "px";
  }
});

function lagYoutubeKnapp(sokeord) {
  const ord = sokeord.trim().replace(/\s+/g, " ").slice(0, 100);
  const a = document.createElement("a");
  a.className = "youtube-knapp trykk";
  a.href = "https://www.youtube.com/results?search_query=" + encodeURIComponent(ord);
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.innerHTML = `<span class="yt-ikon">▶</span><span>Søk på YouTube: <b></b></span>`;
  a.querySelector("b").textContent = ord;
  return a;
}

function lagManus(tittel, tekst) {
  const boks = document.createElement("div");
  boks.className = "manus-boks";
  const h = document.createElement("h3");
  h.textContent = "🎭 " + tittel;
  const pre = document.createElement("div");
  pre.className = "manus-tekst";
  pre.textContent = tekst.trim();
  const skrivUt = document.createElement("button");
  skrivUt.className = "knapp-myk trykk";
  skrivUt.textContent = "🖨️ Skriv ut manus";
  skrivUt.onclick = () => {
    const u = $("utskrift");
    u.innerHTML = "";
    const h1 = document.createElement("h1");
    h1.textContent = tittel;
    const t = document.createElement("div");
    t.className = "manus-tekst";
    t.textContent = tekst.trim();
    u.append(h1, t);
    window.print();
  };
  boks.append(h, pre, skrivUt);
  return boks;
}
