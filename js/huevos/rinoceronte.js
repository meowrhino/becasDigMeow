// HUEVO — un gato negro y un rinoceronte se cuelan en la pantalla: «meow rhino».
// Entran por la derecha y, mientras no estás, ya no se van. El rinoceronte
// embiste a la altura de algún texto, se estampa contra el borde de la
// ventana, se queda mareado, da media vuelta y vuelve a embestir. El gato hace
// de gato: se acerca andando a algo, lo acecha, le salta encima, le da unos
// toques con la pata y se sienta encima. Lo que tocan lo dicen en golpe.js:
// las palabras saltan, las webs de la fila se tuercen. Cuando vuelves, salen
// corriendo. En el modo «calma» nadie embiste: el rinoceronte cruza andando y
// da la vuelta sin estamparse, y el gato se sube a las cosas sin tirarlas.

import { alAusentarse, quieto, calma, lento } from "./ausencia.js";
import { golpe, algunTexto } from "./golpe.js";

const PASO = 110;      // px por segundo: el rinoceronte, cuando solo anda
const CARGA = 560;     // px por segundo cuando embiste
const RESUELLO = 900;  // ms que se para antes de embestir: medio quieto, medio cogiendo carrerilla
const MAREO = [900, 1700];   // ms que se queda mareado después de estamparse
const CADA = 160;      // ms entre golpe y golpe mientras embiste
const ANDA = 140;      // px por segundo: el gato, cuando va hacia algo
const SALTO = 130;     // px desde los que le salta encima
const HUIDA = 350;     // ms que tardan en salir corriendo

let aqui = null;       // { caja, gato, rino, relojes }, mientras están. De cada uno: { el, x, y, giro, mira, anda }

const azar = (a, b) => a + Math.random() * (b - a);

/** Dónde y cómo está pintado: la esquina de arriba a la izquierda, lo que ha rodado, hacia dónde mira y lo aplastado que está. */
const postura = (b, { x = b.x, y = b.y, giro = b.giro, aplasta = 1 } = {}) =>
  `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${giro.toFixed(1)}deg) scaleX(${(b.mira * aplasta).toFixed(2)})`;

/**
 * Lleva a uno de los dos de como está a `hasta` ({ x, y, giro }) y luego llama
 * a `luego`. `espera` son los ms que se queda quieto antes de salir; `curva`,
 * los px que se desvía por el camino; `aplasta`, lo chafado que sale (un rebote).
 */
function mover(b, hasta, { ms, easing = "linear", espera = 0, curva = 0, aplasta = 1 }, luego) {
  const fin = { x: b.x, y: b.y, giro: b.giro, ...hasta };
  const cuadros = [{ transform: postura(b, { aplasta }), easing: curva ? "ease-out" : easing }];
  if (curva) {
    const largo = Math.hypot(fin.x - b.x, fin.y - b.y) || 1;
    const dentro = (v, tope) => Math.max(0, Math.min(tope, v));   // la curva no se sale de la ventana
    cuadros.push({
      transform: postura(b, {
        x: dentro((b.x + fin.x) / 2 - (fin.y - b.y) / largo * curva, innerWidth - b.el.offsetWidth),
        y: dentro((b.y + fin.y) / 2 + (fin.x - b.x) / largo * curva, innerHeight - b.el.offsetHeight),
        giro: (b.giro + fin.giro) / 2,
      }),
      easing: "ease-in",
    });
  }
  cuadros.push({ transform: postura(b, fin) });
  b.anda = b.el.animate(cuadros, { duration: Math.max(1, ms * lento()), delay: espera * lento(), fill: "both" });   // en calma, a cámara lenta
  b.anda.onfinish = () => {
    Object.assign(b, fin);
    b.el.style.transform = postura(b);   // se queda donde ha llegado, ya sin la animación
    b.anda.cancel();
    luego?.();
  };
}

/** El rinoceronte: se coloca a la altura de algún texto, coge carrerilla, embiste y se estampa contra el borde. */
function embestir(r) {
  const ancho = r.el.offsetWidth, alto = r.el.offsetHeight;
  const caja = algunTexto();
  const y = caja ? Math.max(0, Math.min(innerHeight - alto, (caja.top + caja.bottom - alto) / 2)) : r.y;
  const manso = calma();   // de paseo: andando, apartando las palabras con el hocico y sin llegar a la pared
  const pared = manso ? (r.mira > 0 ? 24 : innerWidth - ancho - 24)
    : r.mira > 0 ? -ancho * 0.12 : innerWidth - ancho * 0.88;   // un poco más allá del borde: se da de morros
  const hocico = r.mira > 0 ? 0.2 : 0.8;                                    // por dónde pega: por delante
  mover(r, { y }, { ms: Math.abs(y - r.y) / PASO * 1000, easing: "ease-in-out" }, () =>
    mover(r, { x: r.x + (manso ? 0 : 22 * r.mira) }, { ms: RESUELLO / 2, espera: RESUELLO / 2, easing: "ease-out" }, () => {
      const reloj = setInterval(() => {
        const c = r.el.getBoundingClientRect();
        golpe(c.left + c.width * hocico, c.top + c.height / 2, c.height, manso ? 0.35 : 1);
      }, CADA * lento());
      aqui.relojes.push(reloj);
      mover(r, { x: pared }, { ms: Math.abs(pared - r.x) / (manso ? PASO : CARGA) * 1000, easing: manso ? "ease-in-out" : "cubic-bezier(0.5, 0, 1, 0.8)" }, () => {
        clearInterval(reloj);
        if (manso) return mover(r, {}, { ms: 1, espera: azar(...MAREO) }, () => {
          r.mira = -r.mira;   // se lo piensa, media vuelta y a pasear hacia el otro lado
          r.el.style.transform = postura(r);
          embestir(r);
        });
        // Contra la ventana: la explosión sale siempre, haya palabras o no.
        golpe(r.mira > 0 ? 0 : innerWidth, r.y + alto / 2, alto, 1, true);
        r.el.classList.add("mareado");
        mover(r, { x: pared + 46 * r.mira }, { ms: 380, easing: "ease-out", aplasta: 0.72 }, () =>
          mover(r, {}, { ms: 1, espera: azar(...MAREO) }, () => {
            r.el.classList.remove("mareado");
            r.mira = -r.mira;   // media vuelta, y a por la otra pared
            r.el.style.transform = postura(r);
            embestir(r);
          }));
      });
    }));
}

/**
 * El gato: va andando hasta algo, se agazapa, le salta encima, le da unos
 * toques con la pata, como quien tira un vaso de la mesa, y se queda un rato
 * sentado encima. Luego se fija en otra cosa.
 */
function acechar(g) {
  const lado = g.el.offsetWidth;
  const dentro = (x, y) => ({ x: Math.max(0, Math.min(innerWidth - lado, x)), y: Math.max(0, Math.min(innerHeight - lado, y)) });
  const caja = algunTexto();
  const presa = caja
    ? dentro(azar(caja.left, caja.right) - lado / 2, azar(caja.top, caja.bottom) - lado * 0.8)   // encima: con las patas en ella
    : dentro(azar(0, innerWidth), azar(0, innerHeight));
  // Se acerca por el lado en el que está y se para a un salto de distancia.
  const va = presa.x < g.x ? 1 : -1;   // 1: hacia la izquierda, que es hacia donde mira el emoji
  const cerca = dentro(presa.x + va * SALTO, presa.y + azar(-10, 30));
  g.mira = va;
  g.el.style.transform = postura(g);
  mover(g, cerca, { ms: Math.hypot(cerca.x - g.x, cerca.y - g.y) / ANDA * 1000, easing: "ease-in-out" }, () => {
    g.mira = presa.x < g.x ? 1 : -1;
    g.el.classList.add("sentado");   // agazapado, sin mover un pelo
    const manso = calma();   // se sube despacio y sin tirar nada
    mover(g, presa, { ms: manso ? 700 : 300, espera: azar(700, 1600), curva: g.mira * 46, aplasta: 0.86 }, () => {
      g.el.classList.remove("sentado");
      golpe(g.x + lado / 2, g.y + lado * 0.8, lado, manso ? 0.4 : 1);
      toques(g, 2 + Math.floor(Math.random() * 3));
    });
  });
}

/** `quedan` toques con la pata de delante, cada uno tras pensárselo; luego se sienta un rato y a por otra cosa. */
function toques(g, quedan) {
  const lado = g.el.offsetWidth;
  if (!quedan) {
    g.el.classList.add("sentado");
    return mover(g, {}, { ms: 1, espera: azar(1500, 3800) }, () => { g.el.classList.remove("sentado"); acechar(g); });
  }
  const sitio = g.x;
  mover(g, { x: sitio - 9 * g.mira }, { ms: 110, espera: azar(350, 1100), easing: "ease-out" }, () => {
    golpe(g.x + lado * (g.mira > 0 ? 0.1 : 0.9), g.y + lado * 0.75, lado, 0.4);
    mover(g, { x: sitio }, { ms: 160, easing: "ease-in-out" }, () => toques(g, quedan - 1));
  });
}

function entrar() {
  // En el buscaminas no hacen el cafre: juegan (buscaminas-solo.js).
  if (quieto.matches || aqui || document.querySelector(".celda.buscaminas.activa")) return;
  const caja = document.createElement("div");
  caja.className = "huevo-rino";
  caja.setAttribute("aria-hidden", "true");
  caja.innerHTML = "<span><i>🐈‍⬛</i></span><span><i>🦏</i></span>";
  document.body.append(caja);
  const [gatoEl, rinoEl] = caja.children;
  // Los dos empiezan fuera, a la derecha, cada uno a una altura.
  const gato = { el: gatoEl, x: innerWidth + 20, y: azar(0.1, 0.7) * innerHeight, giro: 0, mira: 1 };
  const rino = { el: rinoEl, x: innerWidth + gatoEl.offsetWidth, y: azar(0.2, 0.6) * innerHeight, giro: 0, mira: 1 };
  [gato, rino].forEach(b => { b.el.style.transform = postura(b); });
  aqui = { caja, gato, rino, relojes: [] };
  acechar(gato);
  // El rinoceronte entra andando hasta verse entero y empieza.
  const dentro = innerWidth - rinoEl.offsetWidth - 30;
  mover(rino, { x: dentro }, { ms: (rino.x - dentro) / PASO * 1000 }, () => embestir(rino));
}

/** Quien ha vuelto no ve más golpes: los ve salir corriendo, cada uno por el lado que le pilla más cerca. */
function huir() {
  if (!aqui) return;
  const { caja, gato, rino, relojes } = aqui;
  aqui = null;
  relojes.forEach(clearInterval);
  [gato, rino].forEach(b => {
    const ahora = new DOMMatrix(getComputedStyle(b.el).transform), ancho = b.el.offsetWidth;   // por dónde iba
    b.anda.onfinish = null;
    b.anda.cancel();
    b.el.classList.remove("mareado", "sentado");
    const fuera = new DOMMatrix(ahora);
    fuera.e = ahora.e + ancho / 2 < innerWidth / 2 ? -ancho * 1.5 : innerWidth + ancho;
    b.el.animate([{ transform: ahora.toString() }, { transform: fuera.toString() }], { duration: HUIDA, easing: "ease-in", fill: "forwards" });
  });
  setTimeout(() => caja.remove(), HUIDA);
}

alAusentarse(2, entrar, huir);
