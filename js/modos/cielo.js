// ============================================
// CIELO — la luz del modo cielo y el día que pasa
// ============================================
//
// El modo cielo (clave `hora`; style.css, MODOS DE COLOR) es el cielo de la
// hora de quien mira. Aquí va lo suyo (manu, 2 dic 2026):
//
//  - La luz: el cielo es más claro por donde está el sol, o la luna de noche.
//    Sale por la izquierda, a medio camino está arriba y se pone por la
//    derecha. Son dos variables, `--cielo-x` y `--cielo-y`, que usa el
//    resplandor del CSS; sin ellas, la luz viene de arriba.
//  - El día que pasa: al elegir el modo a mano, la página se funde a la noche
//    y el día corre desde medianoche hasta ahora, y ahí se para. Antes de
//    amanecer no hay día que pasar. Va detrás del fundido de modo
//    (`fundirModo`, js/controles.js) y solo si lo hay: con menos
//    movimiento o sin View Transitions, el cielo se pone en seco.
//
// Las horas del sol las da `franjaHora` (js/controles.js). Se probaron y se
// descartaron un sol y una luna dibujados, sombras según la hora y la hora
// escrita en el control. Se arranca solo al importarlo (index.js) y
// lo deshace al salir del modo.
// shortcut: la luz se coloca al cargar y al elegir el modo, como el tramo; no
// se mueve con la pestaña abierta.

import { franjaHora } from "../controles.js";

const raiz = document.documentElement;
const PASANDO = "cielo-pasando";   // la duración de cada paso, en style.css

/** La hora de ahora (con decimales), su tramo y a qué hora sale y se pone el sol. */
function ahora() {
  const d = new Date(), sol = [], tramo = franjaHora(d, sol);
  return { h: d.getHours() + d.getMinutes() / 60, tramo, sol };
}

/** Pone la luz donde está el sol a la hora `h`; en el tramo de noche, la luna. */
function ponerLuz(h, tramo, [sale, sePone]) {
  const t = tramo === "noche" ? ((h - sePone + 24) % 24) / (24 - sePone + sale) : (h - sale) / (sePone - sale);
  raiz.style.setProperty("--cielo-x", `${(8 + 84 * t).toFixed(1)}%`);
  raiz.style.setProperty("--cielo-y", `${(80 - 68 * Math.sin(Math.PI * t)).toFixed(1)}%`);
}

let turno = 0;   // cada cambio de modo anula el día que estuviera pasando
async function pasarElDia() {
  const mio = ++turno, { h, tramo, sol } = ahora(), [sale, sePone] = sol;
  // Cada tramo, con la hora a la que se pinta su luz; el último es ahora.
  const dia = [["alba", sale + 0.3], ["dia", (sale + sePone) / 2], ["tarde", sePone - 0.4], ["noche", h]];
  const pasos = dia.slice(0, dia.findIndex(([t]) => t === tramo) + 1);
  pasos[pasos.length - 1][1] = h;
  raiz.classList.add(PASANDO);
  for (const [t, cuando] of pasos) {
    if (mio !== turno) return;   // otro cambio de modo: él recoge
    await document.startViewTransition(() => { if (mio !== turno) return; raiz.dataset.hora = t; ponerLuz(cuando, t, sol); }).finished.catch(() => {});
  }
  if (mio === turno) raiz.classList.remove(PASANDO);
}

let espera = false;   // el fundido de modo está en marcha y después toca pasar el día
function repasar(cambios) {
  if (raiz.dataset.tinte !== "hora") {
    turno++;
    espera = false;
    // Solo si está: quitar una clase que no está también cuenta como cambio de
    // `class`, y este mismo observador se llamaría sin fin.
    if (raiz.classList.contains(PASANDO)) raiz.classList.remove(PASANDO);
    raiz.style.removeProperty("--cielo-x");
    raiz.style.removeProperty("--cielo-y");
    return;
  }
  if (!cambios || cambios.some(c => c.attributeName === "data-tinte")) {
    turno++;
    const { h, tramo, sol } = ahora();
    // Elegido a mano y con fundido: se funde a la noche (medianoche) y de ahí
    // pasa el día. `ponerModo` ya ha puesto el tramo de ahora; aquí se cambia
    // antes de que el fundido haga la foto de después.
    espera = raiz.classList.contains("fundiendo-modo") && !(tramo === "noche" && h < sol[0]);
    if (espera) raiz.dataset.hora = "noche";
    ponerLuz(espera ? 0 : h, espera ? "noche" : tramo, sol);
  }
  if (espera && !raiz.classList.contains("fundiendo-modo")) { espera = false; pasarElDia(); }
}

new MutationObserver(repasar).observe(raiz, { attributes: true, attributeFilter: ["data-tinte", "class"] });
repasar();
