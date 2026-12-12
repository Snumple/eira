/*
  FIGURENE HUN KAN VELGE
  ----------------------
  Bella og Lillebamse er tegnet med samme kode som i spillene «Bella og Lillebamses spill».
  Resten er emoji. Legg gjerne til flere emoji i lista.
*/
const FIGURER = ["bella", "lillebamse", "🦊", "🐢", "🦄", "🐉", "🐱", "🦉", "🐙", "🐰"];
const FIGUR_NAVN = { bella: "Bella", lillebamse: "Lillebamse" };

const TegneFigur = (() => {
  const TAU = Math.PI * 2;
  let X;
  function E(x, y, rx, ry, fill, st, rot) { X.beginPath(); X.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, TAU); if (fill) { X.fillStyle = fill; X.fill(); } if (st) X.stroke(); }
  function RR(x, y, w, h, r, fill, st) { r = Math.min(r, w / 2, h / 2); X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); if (fill) { X.fillStyle = fill; X.fill(); } if (st) X.stroke(); }
  function fluff(cx, cy, rx, ry, n, k, fill, st) { X.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry; if (i === 0) X.moveTo(px, py); else { const m = (i - .5) / n * TAU; X.quadraticCurveTo(cx + Math.cos(m) * rx * k, cy + Math.sin(m) * ry * k, px, py); } } X.closePath(); if (fill) { X.fillStyle = fill; X.fill(); } if (st) X.stroke(); }
  function blush(x, y, rx, ry) { const a = X.globalAlpha; X.globalAlpha = a * .55; E(x, y, rx, ry, '#ff8fab', false); X.globalAlpha = a; }
  function happyEye(x, y, w) { X.beginPath(); X.moveTo(x - w, y + .5); X.quadraticCurveTo(x, y - w, x + w, y + .5); X.stroke(); }

  function bella(x, y, dir) {
    X.save(); X.translate(x, y); X.scale(dir, 1); X.lineWidth = 1.3; X.strokeStyle = '#2b211c'; X.lineJoin = 'round'; X.lineCap = 'round';
    const fur = '#7d6d61', dk = '#5e5048', lt = '#b4a28c', cream = '#d8c6a6';
    fluff(-9.5, -12.5, 3.2, 2.8, 6, 1.25, fur, true);
    RR(-7, -8, 6, 8, 3, cream, true); RR(2, -8, 6, 8, 3, cream, true);
    fluff(0, -12, 10, 7.5, 10, 1.12, fur, true); E(3, -10, 5.5, 4.5, cream, false);
    for (const [ex, ey, rot] of [[-5, -33, -.28], [7, -34, .2]]) {
      X.save(); X.translate(ex, ey); X.rotate(rot);
      X.beginPath(); X.moveTo(-5, 5); X.quadraticCurveTo(-3, -7, 0, -9); X.quadraticCurveTo(3, -7, 5, 5); X.closePath(); X.fillStyle = dk; X.fill(); X.stroke();
      X.beginPath(); X.moveTo(-2.5, 4); X.quadraticCurveTo(-1.5, -4, 0, -5.5); X.quadraticCurveTo(1.5, -4, 2.5, 4); X.closePath(); X.fillStyle = cream; X.fill(); X.restore();
    }
    fluff(2, -24, 12.5, 10.5, 14, 1.1, fur, true);
    X.beginPath(); X.moveTo(-4, -31.5); X.lineTo(-1, -36); X.lineTo(1, -31.8); X.lineTo(4, -36.5); X.lineTo(6.5, -31); X.quadraticCurveTo(1, -28, -4, -31.5); X.closePath(); X.fillStyle = dk; X.fill();
    E(-4, -20, 5.5, 4.2, lt, false); E(8, -20.5, 7.2, 5, cream, true); E(13.6, -22.6, 2.9, 2.2, '#14100e', false);
    X.beginPath(); X.moveTo(8.5, -18.6); X.quadraticCurveTo(10.5, -16.6, 12.6, -18.4); X.stroke();
    happyEye(0, -26, 2.8); happyEye(8.4, -26.6, 2.8); blush(-2, -20.6, 2.8, 1.7);
    X.restore();
  }

  function lillebamse(x, y, dir, wave) {
    X.save(); X.translate(x, y); X.scale(dir * .92, .92); X.lineWidth = 1.4; X.strokeStyle = '#4a2e1a'; X.lineJoin = 'round'; X.lineCap = 'round';
    const fur = '#c08a58', dk = '#9a6a40', lt = '#d9a979', cream = '#efe4d2', sole = '#d8c3a5';
    E(-4, -3.4, 4.4, 3.6, fur, true); E(5, -3.4, 4.4, 3.6, fur, true); E(-2.4, -3.4, 2, 2.5, sole, false); E(6.6, -3.4, 2, 2.5, sole, false);
    E(-7, -12, 3.1, 4.6, dk, true, .4); fluff(0, -11.5, 9.8, 8.2, 12, 1.1, fur, true); E(1.5, -10.5, 5.6, 5.6, lt, false);
    E(9, -18 + Math.sin(wave) * 2, 3.1, 4.8, fur, true, -1.2 + Math.sin(wave) * .4);
    E(-7, -31, 4.8, 4.8, fur, true); E(-7, -31, 2.5, 2.5, dk, false); E(9, -31.5, 4.8, 4.8, fur, true); E(9, -31.5, 2.5, 2.5, dk, false);
    fluff(1, -23, 12, 10.2, 16, 1.09, fur, true); E(-4.5, -26, 3.4, 2.4, lt, false); E(6, -19, 6, 4.4, cream, true); E(7.6, -20.8, 2.6, 2, '#3a2418', false);
    X.beginPath(); X.moveTo(4.6, -17.8); X.quadraticCurveTo(7.2, -15.4, 9.6, -17.6); X.stroke();
    happyEye(-.5, -24.5, 2.3); happyEye(8.6, -25, 2.3); blush(-3.4, -19.6, 2.6, 1.6);
    X.restore();
  }

  // Tegner figuren midt i et kvadratisk lerret
  function tegn(canvas, id, wave = 0) {
    const d = Math.min(window.devicePixelRatio || 1, 3);
    const px = canvas.clientWidth || 64;
    canvas.width = Math.round(px * d); canvas.height = Math.round(px * d);
    X = canvas.getContext("2d");
    X.setTransform(canvas.width / 100, 0, 0, canvas.width / 100, 0, 0);
    X.clearRect(0, 0, 100, 100);
    X.save(); X.translate(id === "bella" ? 46 : 48, 92); X.scale(1.9, 1.9);
    if (id === "bella") bella(0, 0, 1); else lillebamse(0, 0, 1, wave);
    X.restore();
  }
  return { tegn, bella, lillebamse, sett: (ctx) => { X = ctx; } };
})();

// Setter figuren inn i et element: tegnet (Bella/Lillebamse) eller emoji
function visFigur(el, id) {
  el.innerHTML = "";
  if (FIGUR_NAVN[id]) {
    const c = document.createElement("canvas");
    c.className = "figur-tegning";
    c.setAttribute("aria-label", FIGUR_NAVN[id]);
    el.appendChild(c);
    requestAnimationFrame(() => TegneFigur.tegn(c, id, 1));
  } else {
    el.textContent = id;
  }
}
