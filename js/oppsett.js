/*
  ADRESSEN TIL WORKEREN
  ---------------------
  Når du har publisert Workeren, får du en adresse som ligner på
  https://eira-app.ditt-navn.workers.dev
  Lim den inn under (uten / på slutten). Se OPPSETT.md, steg 5.
*/
const WORKER_URL = "https://eira-app.simulv.workers.dev";

// Når du tester på PC-en (localhost), brukes den lokale test-Workeren automatisk.
const API_URL = location.hostname === "localhost" ? "http://localhost:8787" : WORKER_URL;
