// ============================================
// FILA — las webs en fila de lado, sin fin, con la ola
// ============================================
//
// La de la portada (pages.js, renderWelcome) y la galería de cada ficha
// (proyecto-template.js + ficha.js). `filaHTML` es pura (la usa también el
// build); `montarFila` le da vida en el navegador.

import { enCalma, quieto, esMovil } from "./controles.js";

/**
 * El HTML de la fila: tres copias iguales de las piezas; la buena es la del
 * medio, las otras son decorado para el bucle. `pieza(i, copia, primera)`
 * devuelve una pieza con la clase `wp` (y `visible` si es `primera`).
 */
export function filaHTML(n, pieza) {
  const piezas = [0, 1, 2].map(c =>
    Array.from({ length: n }, (_, i) => pieza(i, c, c === 1 && !i)).join("")).join("");
  return `
    <div class="welcome-proyectos">
      <div class="wp-escena">${piezas}
      </div>
    </div>`;
}

/**
 * Mueve la fila: arriba o abajo a suertes, la del centro entera, el bucle, la
 * ola bajo el ratón y, si nadie la toca en tres segundos, avanza sola.
 *
 * @param {HTMLElement} pista  — el .welcome-proyectos
 * @param {Object} o
 * @param {() => boolean} [o.activa] — si se está viendo (la portada es una celda;
 *   en una ficha, si la galería está en pantalla). Si no, la fila se para del todo
 * @param {boolean} [o.rueda] — la rueda vertical mueve la fila; no en una página
 *   con scroll, donde atraparía la rueda al pasar por encima
 * @returns {() => void} — para volver a arrancarla cuando se vuelva a ver (la
 *   portada ya lo hace sola, con `vista:cambia`)
 */
export function montarFila(pista, { activa = () => true, rueda = true } = {}) {
  const webs = [...pista.querySelectorAll(".wp")];
  const n = webs.length / 3;
  if (!n) return;

  // El orden es el de la lista; arriba o abajo, a suertes en cada visita: zigzag
  // que empieza por un lado cualquiera, cada una a una distancia distinta.
  const lado0 = Math.random() < 0.5 ? -1 : 1;
  const lados = Array.from({ length: n }, (_, i) => ((i % 2 ? -lado0 : lado0) * (0.15 + Math.random() * 0.85)).toFixed(2));
  webs.forEach((a, k) => a.style.setProperty("--dx", lados[k % n]));

  // Se empieza en la copia del medio y, al pasar media copia hacia un lado, se
  // salta una copia entera al otro; como son iguales, no se ve.
  let copia = 0, paso = 0, pos = 0;   // `pos` guarda los decimales que scrollLeft redondea
  const centrar = (a) => { pista.scrollLeft = pos = a.offsetLeft + a.offsetWidth / 2 - pista.clientWidth / 2; };
  // Las medidas, al tener tamaño (la celda puede estar oculta al pintarse) y a cada cambio.
  new ResizeObserver(() => {
    copia = webs[n].offsetLeft - webs[0].offsetLeft;
    paso = n > 1 ? webs[1].offsetLeft - webs[0].offsetLeft : 0;
    if (copia) centrar(pista.querySelector(".wp.visible") || webs[n]);
  }).observe(pista);
  // La web que está en el centro es la que se ve entera.
  pista.addEventListener("scroll", () => {
    if (!copia || !paso) return;
    if (pista.scrollLeft < copia / 2) pista.scrollLeft += copia;
    else if (pista.scrollLeft > copia * 1.5) pista.scrollLeft -= copia;
    const centro = pista.scrollLeft + pista.clientWidth / 2 - webs[0].offsetLeft - webs[0].offsetWidth / 2;
    const i = Math.min(webs.length - 1, Math.max(0, Math.round(centro / paso)));
    webs.forEach((a, k) => a.classList.toggle("visible", k === i));
  }, { passive: true });
  // Con ratón la rueda baja: aquí mueve la fila (el trackpad ya la mueve de lado).
  if (rueda) {
    pista.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      pista.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
    }, { passive: false });
  }
  // Si nadie la toca en tres segundos, la fila avanza sola, despacio. Pasar el
  // ratón no cuenta: así las webs pasan por debajo de él haciendo la ola.
  let tocada = 0, antes = 0;
  ["wheel", "pointerdown", "touchstart", "keydown"].forEach(t =>
    pista.addEventListener(t, () => { tocada = performance.now(); }, { passive: true }));
  // La ola: las webs que pasan bajo el ratón (o el dedo) se levantan un poco,
  // crecen y se encienden, y al irte vuelven a su sitio. Un muelle por web,
  // frenado del todo (FRENO 1: llega y se queda, sin pasarse ni bailar) y con
  // poca subida, para que la web no se escape de debajo del ratón: con poco
  // freno y subiendo un 16 % rebotaba y costaba acertarle (manu, 1 dic 2026).
  // La del centro no pasa de su 1,15; las demás crecen hasta ahí.
  const SUBE = 0.06;    // cuánto se levanta la que está bajo el ratón, en altos de la fila
  const FRENO = 1;      // 1 = sin rebote; menos de 1, rebota
  let hx = null;   // dónde está el ratón, en px de la pantalla
  pista.addEventListener("pointermove", (e) => { hx = e.clientX; }, { passive: true });
  pista.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hx = null; });
  pista.addEventListener("touchmove", (e) => { hx = e.touches[0].clientX; }, { passive: true });
  pista.addEventListener("touchend", () => { hx = null; }, { passive: true });
  const ola = webs.map(() => ({ y: 0, vy: 0, s: 1, vs: 0 }));
  const muelle = (x, v, meta, k, z, dt) => {
    v += (k * (meta - x) - 2 * z * Math.sqrt(k) * v) * dt;
    return [x + v * dt, v];
  };
  const mecer = (dt) => {
    const izq = pista.scrollLeft, ancho = webs[0]?.offsetWidth || 0, alto = pista.clientHeight;
    // Todas las x de una vez, la primera vez que hacen falta y antes de escribir
    // nada: leer una entre escrituras obliga a recalcular la página.
    let xs;
    webs.forEach((a, i) => {
      const o = ola[i];
      const quieta = !o.y && !o.vy && o.s === 1 && !o.vs;
      if (quieta && hx == null) return;   // sin ratón y en su sitio: ni se mide
      const cx = (xs ||= webs.map(w => w.offsetLeft))[i] + ancho / 2 - izq;
      if (quieta && Math.abs(cx - hx) > ancho * 1.5) return;
      const g = hx == null ? 0 : Math.exp(-(((cx - hx) / (ancho * 0.55)) ** 2));
      const base = a.classList.contains("visible") ? 1.15 : 0.78;
      [o.y, o.vy] = muelle(o.y, o.vy, -g * alto * SUBE, 140, FRENO, dt);
      [o.s, o.vs] = muelle(o.s, o.vs, Math.max(base, 0.78 + g * 0.37) / base, 220, FRENO, dt);
      if (!g && Math.abs(o.y) < 0.2 && Math.abs(o.vy) < 0.2 && Math.abs(o.s - 1) < 0.002 && Math.abs(o.vs) < 0.002) {
        o.y = o.vy = o.vs = 0; o.s = 1;
      }
      a.style.transform = o.y || o.s !== 1 ? `translateY(${o.y.toFixed(1)}px) scale(${o.s.toFixed(3)})` : "";
      a.style.opacity = g > 0.05 && base < 1 ? (0.25 + 0.75 * g).toFixed(2) : "";
      // La que está bajo el ratón pasa delante de sus vecinas (y de la del centro).
      a.style.zIndex = g > 0.05 ? String(1 + Math.round(g * 10)) : "";
    });
  };
  // El vídeo de una web (si lo tiene) solo suena en la del centro y con la fila a la vista; las
  // demás enseñan su captura (el póster) sin bajarlo. Con ahorro de datos o conexión lenta, ni ese:
  // navigator.connection solo existe en Chrome y Android; en Safari, mientras carga, se ve la captura.
  // En móvil, una cosa cada vez: el vídeo suena solo con su web parada en el centro, y la fila
  // espera a que dé una vuelta (o 8 s, si no llega a cargar: al abrir la página aún bajan las capturas) antes de seguir.
  const movil = esMovil();
  const videos = webs.map(a => a.querySelector("video"));
  const red = navigator.connection;
  // El vídeo aparece (fundido, en el CSS) cuando ya pinta su primer fotograma, no antes.
  videos.forEach(v => v && (v.requestVideoFrameCallback
    ? v.requestVideoFrameCallback(() => v.classList.add("sonando"))
    : v.addEventListener("playing", () => v.classList.add("sonando"), { once: true })));
  videos.forEach(v => v?.addEventListener("playing", () => { v.desde ||= performance.now(); }));
  // Cuánto le falta a la web k para llegar al centro (px; positivo: aún viene por la derecha).
  const alCentro = (k) => webs[k].offsetLeft + webs[k].offsetWidth / 2 - pista.scrollLeft - pista.clientWidth / 2;
  let esperar = false;   // la fila se queda quieta (móvil, mientras suena su primera vuelta)
  const sonar = (t) => {
    const lenta = !!red && (red.saveData || /2g|3g/.test(red.effectiveType));
    esperar = false;
    videos.forEach((v, k) => {
      if (!v || v.dataset.bloqueado) return;
      const toca = !lenta && activa() && webs[k].classList.contains("visible") && (!movil || Math.abs(alCentro(k)) < 12);
      if (toca && !v.toca) { v.desde = 0; v.centrada = t; }   // acaba de llegar
      v.toca = toca;
      // Si no deja o no puede, se reintenta cada 1,5 s (Safari dice que no si llega nada más cargar la
      // página) y a los 3 fallos se queda la captura. AbortError es solo un pause() a media carga.
      if (toca && v.paused && !(t < v.reintento)) v.play().catch(e => {
        if (e.name === "AbortError") return;
        v.fallos = (v.fallos || 0) + 1;
        if (v.fallos >= 3) v.dataset.bloqueado = "1"; else v.reintento = performance.now() + 1500;
      });
      else if (!toca && !v.paused) v.pause();
      if (movil && toca && alCentro(k) <= 0.5) esperar = v.desde ? t - v.desde < v.duration * 1000 : t - v.centrada < 8000;
    });
  };
  // Un solo bucle por fila (`bucle`, el fotograma pedido; 0 si está parada). Sin
  // verse se para del todo: antes seguía en todas las páginas del lienzo.
  let bucle = 0;
  const avanzar = (t) => {
    const dt = Math.min(100, t - (antes || t));   // al arrancar, 0: no salta lo que estuvo parada
    antes = t;
    sonar(t);   // sin verse, aquí se pausan los vídeos
    if (!activa()) { bucle = antes = 0; return; }
    if (copia && t - tocada > 3000 && !esperar) {
      if (Math.abs(pista.scrollLeft - pos) > 2) pos = pista.scrollLeft;   // la movió alguien, o el salto del bucle
      // El modo «calma» no la para (quieta parecía rota y no se veía que se puede desplazar): va a cámara lenta (manu, 2 dic 2026).
      pos += dt * (enCalma() ? 0.01 : 0.03);   // 30 px por segundo; en calma, 10
      pista.scrollLeft = pos;
    }
    if (copia) mecer(Math.min(0.033, dt / 1000));
    bucle = requestAnimationFrame(avanzar);
  };
  const sinMovimiento = quieto();
  const arrancar = () => { if (!bucle && !sinMovimiento) bucle = requestAnimationFrame(avanzar); };
  // La portada vuelve a verse al volver a su celda (js/navigation.js).
  document.addEventListener("vista:cambia", arrancar);
  arrancar();
  return arrancar;
}
