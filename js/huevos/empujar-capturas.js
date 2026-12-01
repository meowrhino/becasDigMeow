// HUEVO — las capturas también reciben.
// En la portada y en la galería de una ficha casi no hay palabras que apartar:
// lo que hay son piezas enteras (PIEZAS, golpe.js): las webs de la fila
// (js/fila.js) y el nombre y la frase que pasan por la portada. Cuando el gato
// o el rinoceronte le dan a una (`huevo:golpe`) sale despedida y se queda
// torcida donde cae: cuanto más rato faltas, más revuelto está todo. En cuanto
// vuelves, cada una a su sitio.
//
// Aquí solo se apunta cuánto está apartada cada pieza (--gx, --gy, --gr); quien
// la mueve es el CSS (style.css), con `translate` y `rotate`, que ni js/fila.js
// (la ola va con `transform`) ni el marquee usan.

import { alAusentarse } from "./ausencia.js";
import { PIEZAS } from "./golpe.js";

const EMPUJON = 38;    // px que la aparta una embestida (fuerza 1)
const LEJOS = 80;      // px que puede acabar lejos de su sitio
const GIRO = 11;       // grados que puede acabar torcida
const RESPIRO = 1500;  // ms sin volver a recibir una embestida: una por pasada, no una por cada paso del rinoceronte
const LARGAS = 0.35;   // el nombre y la frase son muy largos: se apartan y se tuercen esto de lo que una web
const VUELTA = 450;    // ms que tarda en volver (lo mismo que dice style.css)

const apartadas = new Map();   // la primera copia de cada pieza → { dx, dy, giro, respiro }
let ausente = false;

/**
 * Todo va repetido para no tener fin (la fila, tres veces cada web; el marquee,
 * dos cada copia): las repeticiones se mueven a la vez, o el salto del bucle se vería.
 */
function copias(el) {
  if (!el.parentElement) return [];   // la página se ha repintado (otro idioma) y ya no está
  const todas = [...el.parentElement.children], veces = el.matches(".wp") ? 3 : 2, n = todas.length / veces, i = todas.indexOf(el) % n;
  return Array.from({ length: veces }, (_, v) => todas[i + v * n]);
}

function pintar(primera, { dx, dy, giro }) {
  copias(primera).forEach(el => {
    el.dataset.golpeada = "";
    el.style.setProperty("--gx", `${dx.toFixed(1)}px`);
    el.style.setProperty("--gy", `${dy.toFixed(1)}px`);
    el.style.setProperty("--gr", `${giro.toFixed(1)}deg`);
  });
}

document.addEventListener("huevo:golpe", ({ detail: g }) => {
  if (!ausente) return;
  const ahora = performance.now();
  document.querySelectorAll(PIEZAS).forEach(el => {
    const r = el.getBoundingClientRect();
    if (g.x < r.left || g.x > r.right || g.y < r.top || g.y > r.bottom) return;
    const [primera] = copias(el);
    const a = apartadas.get(primera) ?? { dx: 0, dy: 0, giro: 0, respiro: 0 };
    // Los toques flojos (la pata del gato) entran todos; las embestidas, de una en una.
    if (g.fuerza >= 1) {
      if (ahora < a.respiro) return;
      a.respiro = ahora + RESPIRO;
    }
    apartadas.set(primera, a);
    g.tocadas++;
    // Hacia el lado contrario al del golpe; si le dan por arriba, vuelca hacia donde la empujan.
    const hx = (r.left + r.right) / 2 - g.x, hy = (r.top + r.bottom) / 2 - g.y, lejos = Math.hypot(hx, hy) || 1;
    a.dx += hx / lejos * EMPUJON * g.fuerza;
    a.dy += (hy / lejos + Math.random() - 0.5) * EMPUJON * g.fuerza;
    a.giro += Math.sign(hx || 1) * (hy > 0 ? 1 : -1) * (3 + Math.random() * 4) * g.fuerza;
    const peso = el.matches(".wp") ? 1 : LARGAS, ida = Math.hypot(a.dx, a.dy);
    if (ida > LEJOS * peso) { a.dx *= LEJOS * peso / ida; a.dy *= LEJOS * peso / ida; }
    a.giro = Math.max(-GIRO * peso, Math.min(GIRO * peso, a.giro));
    pintar(primera, a);
  });
});

function recoger() {
  ausente = false;
  const vuelven = [...apartadas.keys()];
  apartadas.clear();
  vuelven.forEach(primera => pintar(primera, { dx: 0, dy: 0, giro: 0 }));   // el CSS las lleva de vuelta
  setTimeout(() => vuelven.forEach(primera => {
    if (apartadas.has(primera)) return;   // ya se ha vuelto a ir y le han dado otra vez
    copias(primera).forEach(el => {
      delete el.dataset.golpeada;
      ["--gx", "--gy", "--gr"].forEach(v => el.style.removeProperty(v));
    });
  }), VUELTA);
}

alAusentarse(1, () => { ausente = true; }, recoger);
