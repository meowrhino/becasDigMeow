// HUEVO — el buscaminas juega solo.
// Si lo dejas abierto, abre casillas al azar; pierde enseguida y vuelve a
// empezar. No sabe nada del juego por dentro: pulsa lo que pulsaría alguien.
// Una partida a medias es de quien la dejó y no se toca. Al volver, tablero limpio.

import { alAusentarse, quieto } from "./ausencia.js";

const RITMO = 700;        // ms entre jugadas
const MIRAR = 3;          // jugadas que deja el cartel del final antes de repartir

let reloj = 0;
let haJugado = false;
let mirando = 0;

const celda = () => document.querySelector(".celda.buscaminas.activa");
const acabada = (c) => !c.querySelector(".bm-fin").hidden;

function jugada() {
  const c = celda();
  if (!c) return parar();
  if (acabada(c)) {
    if (++mirando >= MIRAR) { mirando = 0; c.querySelector(".bm-otra").click(); }
    return;
  }
  const cerradas = c.querySelectorAll(".bm-casilla:not(.abierta):not(.bandera)");
  cerradas[Math.floor(Math.random() * cerradas.length)]?.click();
}

function empezar() {
  const c = celda();
  if (quieto.matches || !c?.querySelector(".bm-casilla") || reloj) return;
  if (c.querySelector(".bm-casilla:is(.abierta, .bandera)") && !acabada(c)) return;   // partida a medias (aunque solo haya banderas)
  if (acabada(c) && c.querySelector(".bm-fin-tiempo").textContent) return;             // una ganada se queda con su tiempo a la vista (solo las ganadas lo llevan)
  c.querySelector('.bm-modo[data-modo="abrir"]')?.click();             // en táctil, que abra y no marque
  haJugado = true;
  mirando = 0;
  reloj = setInterval(jugada, RITMO);
}

function parar() {
  clearInterval(reloj);
  reloj = 0;
  if (haJugado) celda()?.querySelector(".bm-nivel.activo")?.click();
  haJugado = false;
}

alAusentarse(1, empezar, parar);
