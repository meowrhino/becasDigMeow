// HUEVO — las pegatinas se escapan.
// Si nadie toca la página, las del hueco de la derecha (js/pegatinas.js) salen
// de su sitio y se pasean por toda la pantalla, también por encima del texto.
// En cuanto vuelves, corren a su sitio.

import { alAusentarse, quieto } from "./ausencia.js";

const PASO = 45;      // px por segundo: van de paseo, no con prisa
const MARGEN = 40;    // px que dejan con el borde de la pantalla

let sueltas = [];     // { el, casa: [x, y], giro, paseo }

/** Un desplazamiento de pantalla, en el sistema de la pegatina (que va girada con `rotate`). */
function hacia(p, [dx, dy]) {
  const cos = Math.cos(-p.giro), sen = Math.sin(-p.giro);
  return `translate(${(dx * cos - dy * sen).toFixed(1)}px, ${(dx * sen + dy * cos).toFixed(1)}px)`;
}

function pasear(p, desde = [0, 0]) {
  const destino = [
    MARGEN + Math.random() * (innerWidth - 2 * MARGEN) - p.casa[0],
    MARGEN + Math.random() * (innerHeight - 2 * MARGEN) - p.casa[1],
  ];
  const lejos = Math.hypot(destino[0] - desde[0], destino[1] - desde[1]);
  p.paseo?.cancel();   // el tramo anterior se queda puesto al acabar (`fill`): fuera antes del siguiente
  p.paseo = p.el.animate(
    [{ transform: hacia(p, desde) }, { transform: hacia(p, destino) }],
    { duration: Math.max(600, lejos / PASO * 1000), easing: "ease-in-out", fill: "forwards" });
  p.paseo.onfinish = () => pasear(p, destino);
}

function soltar() {
  if (quieto.matches || sueltas.length) return;
  document.querySelectorAll(".bloque-emoji.visible").forEach(caja => {
    if (caja.closest(".celda:not(.activa)")) return;   // la de otra página del lienzo
    caja.dataset.quieta = "1";                           // js/pegatinas.js deja de cambiarlas mientras tanto
    [...caja.children].forEach(el => {
      if (!el.offsetWidth) return;                       // la que no se ve (en móvil, todas menos una)
      el.classList.remove("fuera");                      // la que se estaba yendo también sale de paseo
      const r = el.getBoundingClientRect();
      const p = { el, casa: [r.left + r.width / 2, r.top + r.height / 2], giro: (parseFloat(getComputedStyle(el).rotate) || 0) * Math.PI / 180 };
      sueltas.push(p);
      pasear(p);
    });
  });
}

function recoger() {
  sueltas.forEach(p => {
    const donde = getComputedStyle(p.el).transform;   // por dónde iba
    p.paseo.onfinish = null;
    p.paseo.cancel();
    p.el.animate([{ transform: donde }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
  });
  sueltas = [];
  document.querySelectorAll(".bloque-emoji[data-quieta]").forEach(caja => delete caja.dataset.quieta);
}

alAusentarse(1, soltar, recoger);
