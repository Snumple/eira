// Snakker med Workeren. Koden hennes huskes på iPaden etter første innlogging.
const Api = {
  kode: () => localStorage.getItem("appKode") || "",

  async kall(sti, { metode = "GET", data, holdIgang = false } = {}) {
    let svar;
    try {
      svar = await fetch(API_URL + sti, {
        method: metode,
        headers: { "Content-Type": "application/json", "X-App-Kode": Api.kode() },
        body: data ? JSON.stringify(data) : undefined,
        keepalive: holdIgang,
      });
    } catch {
      throw Object.assign(new Error("Fikk ikke kontakt. Er iPaden koblet til nettet?"), { status: 0 });
    }
    const json = await svar.json().catch(() => ({}));
    if (!svar.ok) throw Object.assign(new Error(json.feil || "Noe gikk galt"), { status: svar.status });
    return json;
  },

  start: () => Api.kall("/api/start"),
  chat: (meldinger, oy) => Api.kall("/api/chat", { metode: "POST", data: { meldinger, oy } }),
  avslutt: (meldinger) => Api.kall("/api/avslutt", { metode: "POST", data: { meldinger } }),
  lagreInnstillinger: (inn) => Api.kall("/api/innstillinger", { metode: "POST", data: inn }),
};
