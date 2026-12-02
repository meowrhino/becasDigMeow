// HUEVO — perder al buscaminas explota.
// La mina que has pisado revienta, y luego, una tras otra, unas cuantas de las
// que quedaban. Pasa juegue quien juegue: una persona o el gato y el
// rinoceronte (buscaminas-solo.js, que además salen volando). La 💥 es la de
// golpe.js. Sin explosiones para quien pide menos movimiento ni en calma.

import { quieto, calma } from "./ausencia.js";
import { golpe } from "./golpe.js";

const CADENA = 20;   // como mucho, cuántas minas más revientan después de la primera

let pisada = null;   // la última casilla pulsada: la de la mina, si se ha perdido
document.addEventListener("click", (e) => { pisada = e.target.closest?.(".bm-casilla") || pisada; }, true);

const centro = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };

document.addEventListener("buscaminas:fin", (e) => {
  if (e.detail.gano || quieto.matches || calma()) return;
  const minas = [...e.target.querySelectorAll(".bm-casilla.mina")];
  const primera = minas.includes(pisada) ? pisada : minas[0];
  if (!primera) return;
  const [x, y, lado] = centro(primera);
  golpe(x, y, lado * 4, 1, true);
  minas.filter(m => m !== primera).sort(() => Math.random() - 0.5).slice(0, CADENA).forEach((m, i) =>
    setTimeout(() => {
      if (!m.isConnected || !m.classList.contains("mina")) return;   // ya han empezado otra
      const [x, y, lado] = centro(m);
      golpe(x, y, lado * 1.6, 1, true);
    }, 250 + i * 80));
});
