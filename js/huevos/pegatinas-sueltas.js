// HUEVO — las pegatinas se escapan.
// Si nadie toca la página, las del hueco de la derecha (js/pegatinas.js) salen
// de su sitio y andan por toda la pantalla, cada una a lo suyo (MODOS): una
// pasea, otra embiste contra el texto, otra le cae encima a saltos. Miran hacia
// donde van. En móvil, donde solo se ve una, salen todas (style.css). En cuanto
// vuelves, corren a su sitio.
//
// Cuando una le da a algo lo avisa con un evento, `huevo:golpe` ({ x, y, radio,
// fuerza }), por si alguien quiere apartarse (empujar-palabras.js).

import { alAusentarse, quieto } from "./ausencia.js";

const PASO = 45;      // px por segundo cuando van de paseo
const CARGA = 620;    // px por segundo cuando embisten
const MARGEN = 40;    // px que dejan con el borde de la pantalla
const VUELTA = 450;   // ms que tardan en volver a su sitio
// El pasito del gato y el rinoceronte (style.css, rino-paso), sumado al paseo.
const PASITO = [{ transform: "translateY(0) rotate(0deg)" }, { transform: "translateY(-0.08em) rotate(-3deg)" }];

let sueltas = [];     // { el, casa: [x, y], giro, mira, tam, brio, modo, paseo, paso, descanso }

const azar = (a, b) => a + Math.random() * (b - a);
const lejos = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** El punto que queda a `px` de `a` yendo hacia `b` (o alejándose, si es negativo). */
const camino = (a, b, px) => { const d = lejos(a, b) || 1; return [a[0] + (b[0] - a[0]) * px / d, a[1] + (b[1] - a[1]) * px / d]; };
/** Un sitio cualquiera de la pantalla, contado desde la casa de la pegatina. */
const porAhi = (p) => [azar(MARGEN, innerWidth - MARGEN) - p.casa[0], azar(MARGEN, innerHeight - MARGEN) - p.casa[1]];

/** Un punto encima de algún texto de los que se ven (contado desde su casa), o nada si no hay. */
function enElTexto(p) {
  const cajas = [...document.querySelectorAll(".celda.activa .scroll-content :is(p, h2)")]
    .map(el => el.getBoundingClientRect()).filter(r => r.width && r.bottom > 0 && r.top < innerHeight);
  const r = cajas[Math.floor(Math.random() * cajas.length)];
  return r && [azar(r.left, r.right) - p.casa[0], azar(r.top, r.bottom) - p.casa[1]];
}

/** Un desplazamiento de pantalla, en el sistema de la pegatina (girada con `rotate` y, si mira a la derecha, vuelta con `scale`). */
function hacia(p, [dx, dy]) {
  const cos = Math.cos(-p.giro), sen = Math.sin(-p.giro);
  return `translate(${((dx * cos - dy * sen) * p.mira).toFixed(1)}px, ${(dx * sen + dy * cos).toFixed(1)}px)`;
}

/**
 * Un tramo: de `desde` a `hasta` y, al llegar, `luego(p, hasta)`. `espera` son
 * los ms que se queda donde estaba antes de salir, ya mirando a `cara` (por
 * defecto, a donde va); `arco`, los px que sube por el camino (un salto).
 */
function tramo(p, desde, hasta, { ms, easing = "ease-in-out", espera = 0, arco = 0, cara = hasta }, luego) {
  // Los emojis miran a la izquierda: para ir a la derecha se les da la vuelta.
  if (Math.abs(cara[0] - desde[0]) > 4) {
    p.mira = cara[0] > desde[0] ? -1 : 1;
    p.el.style.scale = p.mira < 0 ? "-1 1" : "";
  }
  const cuadros = arco
    ? [{ transform: hacia(p, desde), easing: "ease-out" },
       { transform: hacia(p, [(desde[0] + hasta[0]) / 2, (desde[1] + hasta[1]) / 2 - arco]), easing: "ease-in" },
       { transform: hacia(p, hasta) }]
    : [{ transform: hacia(p, desde), easing }, { transform: hacia(p, hasta) }];
  // Siempre la misma animación, con otro tramo: una nueva quedaría por encima del pasito y lo taparía.
  if (p.paseo) {
    p.paseo.effect.setKeyframes(cuadros);
    p.paseo.effect.updateTiming({ duration: ms, delay: espera });
    p.paseo.currentTime = 0;
    p.paseo.play();
  } else {
    p.paseo = p.el.animate(cuadros, { duration: ms, delay: espera, fill: "both" });   // `both`: durante la espera se queda donde llegó
  }
  p.paseo.onfinish = () => luego(p, hasta);
}

/** El golpe: una explosión donde ha dado y el aviso para quien quiera apartarse. */
function golpe(p, sitio, fuerza) {
  const x = p.casa[0] + sitio[0], y = p.casa[1] + sitio[1];
  if (fuerza === 1) {
    const pum = document.createElement("span");
    pum.className = "huevo-pum";
    pum.setAttribute("aria-hidden", "true");
    pum.textContent = "💥";
    pum.style.cssText = `left:${x}px;top:${y}px;font-size:${Math.max(26, p.tam)}px`;
    pum.onanimationend = () => pum.remove();
    document.body.append(pum);
  }
  document.dispatchEvent(new CustomEvent("huevo:golpe", { detail: { x, y, radio: Math.max(45, 20 + p.tam * 0.5), fuerza } }));
}

// Lo que hace cada una. Todas reciben dónde está y acaban llamando a la siguiente.
const MODOS = {
  // De paseo: la mitad de las veces se acerca al texto y se queda un rato encima.
  pasea(p, desde) {
    const texto = Math.random() < 0.5 && enElTexto(p);
    const hasta = texto || porAhi(p);
    tramo(p, desde, hasta, { ms: Math.max(600, lejos(desde, hasta) / (PASO * p.brio) * 1000), espera: p.descanso }, MODOS.pasea);
    p.descanso = texto ? azar(800, 2200) : 0;
  },

  // Embiste: mira una palabra, coge carrerilla hacia atrás, se lanza, rebota y se va a otro sitio a repetirlo.
  embiste(p, desde) {
    const blanco = enElTexto(p);
    if (!blanco) return MODOS.pasea(p, desde);
    const atras = camino(desde, blanco, -18);
    tramo(p, desde, atras, { ms: 450, easing: "ease-out", espera: azar(700, 2600), cara: blanco }, () =>
      tramo(p, atras, blanco, { ms: Math.max(180, lejos(atras, blanco) / (CARGA * p.brio) * 1000), easing: "cubic-bezier(0.6, 0, 1, 0.7)" }, () => {
        golpe(p, blanco, 1);
        const rebote = camino(blanco, atras, 34);
        tramo(p, blanco, rebote, { ms: 320, easing: "ease-out", cara: blanco }, () => {
          const otro = porAhi(p);
          tramo(p, rebote, otro, { ms: lejos(rebote, otro) / (PASO * 1.6 * p.brio) * 1000, espera: azar(500, 1400) }, MODOS.embiste);
        });
      }));
  },

  // A saltos hacia una palabra; al caerle encima la aparta, descansa y busca otra.
  salta(p, desde, blanco = enElTexto(p) || porAhi(p)) {
    const queda = lejos(desde, blanco), salto = Math.min(queda, azar(60, 110));
    const hasta = camino(desde, blanco, salto);
    tramo(p, desde, hasta, { ms: 300 + salto * 1.2, arco: 14 + salto * 0.4, espera: p.descanso || azar(150, 650), cara: blanco }, () => {
      p.descanso = 0;
      if (salto < queda) return MODOS.salta(p, hasta, blanco);
      golpe(p, hasta, 0.5);
      p.descanso = azar(1200, 3200);
      MODOS.salta(p, hasta);
    });
  },
};
const REPARTO = Object.keys(MODOS);

function soltar() {
  if (quieto.matches || sueltas.length) return;
  document.querySelectorAll(".bloque-emoji.visible").forEach(caja => {
    if (caja.closest(".celda:not(.activa)")) return;   // la de otra página del lienzo
    caja.dataset.quieta = "1";                           // js/pegatinas.js deja de cambiarlas mientras tanto
    [...caja.children].forEach(el => {
      if (!el.offsetWidth) return;                       // la que no se ve (en móvil, todas menos una)
      el.classList.remove("fuera");                      // la que se estaba yendo también sale de paseo
      el.style.transition = "none";                      // la vuelta para mirar al otro lado, de golpe (style.css la haría encogiéndose)
      const r = el.getBoundingClientRect();
      const p = {
        el, casa: [r.left + r.width / 2, r.top + r.height / 2], tam: r.height, mira: 1,
        giro: (parseFloat(getComputedStyle(el).rotate) || 0) * Math.PI / 180,
        brio: azar(0.75, 1.35),                          // cada una con su genio: unas más lentas, otras más vivas
        modo: REPARTO[sueltas.length % REPARTO.length],  // por turnos, que haya de todo
      };
      sueltas.push(p);
      MODOS[p.modo](p, [0, 0]);
      // Cada una a su ritmo y con el pie cambiado, que no desfilen.
      const ritmo = (350 + Math.random() * 200) / p.brio;
      p.paso = el.animate(PASITO, { duration: ritmo, delay: -Math.random() * ritmo, iterations: Infinity, direction: "alternate", easing: "ease-in-out", composite: "add" });
    });
  });
}

function recoger() {
  sueltas.forEach(p => {
    // Por dónde iba, en la pantalla: al dejar de mirar a la derecha, su propio `transform` ya no vale.
    const r = p.el.getBoundingClientRect();
    const donde = [r.left + r.width / 2 - p.casa[0], r.top + r.height / 2 - p.casa[1]];
    p.paseo.onfinish = null;
    p.paseo.cancel();
    p.paso.cancel();
    p.mira = 1;
    p.el.style.scale = "";
    p.el.animate([{ transform: hacia(p, donde) }, { transform: "none" }], { duration: VUELTA, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
  });
  const llegan = sueltas;
  sueltas = [];
  // Cuando ya han llegado: en móvil, al quitar `data-quieta` vuelve a verse solo la primera.
  setTimeout(() => {
    llegan.forEach(p => { p.el.style.transition = ""; });
    if (!sueltas.length) document.querySelectorAll(".bloque-emoji[data-quieta]").forEach(caja => delete caja.dataset.quieta);
  }, VUELTA);
}

alAusentarse(1, soltar, recoger);
