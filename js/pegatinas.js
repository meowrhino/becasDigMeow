// ============================================
// PEGATINAS — los emojis del hueco de la derecha
// ============================================
//
// Lo usan las páginas de texto del lienzo (js/pages.js) y las fichas de
// proyecto (js/ficha.js). Aparte de pages.js a propósito: la ficha no puede
// traer data.js (le cambiaría el <html lang>). Solo toca el DOM: el atributo
// `data-emoji` lo escribe emojiHTML (js/utils.js), que también corre en node.

import { escapeHTML } from "./utils.js";

/**
 * El emoji de un bloque de texto (about, metodología, statement, condiciones). El
 * bloque solo lo lleva apuntado (`data-emoji`); en la página hay uno solo, el
 * del bloque que pasa por el centro, y entra y sale con un fundido (manu,
 * 22 nov 2026). Sale repetido y pequeño, como pegatinas sueltas por el hueco
 * de la derecha que van saliendo y escondiéndose: en grande el emoji del
 * sistema se veía borroso. En móvil sale uno solo, arriba a la izquierda en la
 * barra, y va cambiando (style.css, `.bloque-emoji`).
 *
 * En una ficha `el` y `content` son la misma caja (la cabecera, que no tiene
 * scroll propio): hay un solo bloque y sus pegatinas se van con el texto al bajar.
 */
// Una pegatina puede ser una imagen en vez de un emoji: el navicon de una web
// del portfolio cuando es un dibujo suyo (proyectos.json, `emoji`).
const ES_IMAGEN = /\.(svg|webp|png)$/;
// Quien pide menos movimiento al sistema no las ve cambiar. En el modo «calma» cambian, pero más
// despacio (manu, 2 dic 2026; lo mismo que js/huevos/ausencia.js).
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const calma = () => document.documentElement.dataset.tinte === "calma";
export const enMovil = matchMedia("(max-width: 1024px)");   // ahí solo se ve la primera, en la barra (style.css)

/**
 * Una pegatina en el hueco de la derecha (`caja`): sitio, tamaño y giro al
 * azar, sin pisar a las que ya hay (`otras`, círculos en px; manu, 22 nov
 * 2026). Si no encuentra hueco, prueba más pequeña; si aun así no cabe, no
 * sale. Se apunta en `otras` para la siguiente.
 */
const pegatina = (emoji, caja, otras, retraso = 0) => {
  for (let intento = 0; intento < 60; intento++) {
    // de 36 a 110 px (más grande, el emoji del sistema se emborrona); cada intento fallido, un poco menos
    const tam = Math.round(36 + Math.random() * 74 * (1 - intento / 60));
    const x = caja.width * (0.05 + Math.random() * 0.9);   // del 5 al 95 %: el hueco ya deja sitio para media pegatina
    const y = caja.height * (0.05 + Math.random() * 0.9);
    const r = tam * 0.6;   // el radio de una pegatina girada
    if (!enMovil.matches && !otras.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r)) continue;
    otras.push({ x, y, r });
    const giro = Math.round(Math.random() * 44 - 22);
    return `<i data-x="${x}" data-y="${y}" data-r="${r}" style="left:${x / caja.width * 100}%;top:${y / caja.height * 100}%;font-size:${tam}px;rotate:${giro}deg;animation-delay:${retraso}ms">${emoji}</i>`;
  }
  return "";
};
/** Los círculos de las pegatinas que hay en `span`, menos `salvo`. */
const ocupadas = (span, salvo) => [...span.children].filter(i => i !== salvo)
  .map(i => ({ x: +i.dataset.x, y: +i.dataset.y, r: +i.dataset.r }));

/** Pone el emoji de la celda y devuelve su caja (el .bloque-emoji). */
export function emojiAlCentro(el, content) {
  const span = document.createElement("span");
  span.className = "bloque-emoji";
  span.setAttribute("aria-hidden", "true");
  el.appendChild(span);
  let actual = null, espera, emojis = [], tic = 0;
  // Mientras se lee un bloque, cada poco una pegatina se va y sale en otro sitio.
  setInterval(() => {
    // En el lienzo, solo en la celda que se ve; en una ficha `el` no es una celda.
    if (calma() && ++tic % 3) return;   // en calma, una de cada tres veces
    if (!actual || quieto.matches || el.matches(".celda:not(.activa)") || span.dataset.quieta) return;   // `data-quieta` en la caja: nadie las cambia (js/huevos/pegatinas-sueltas.js)
    const vieja = enMovil.matches ? span.children[0] : span.children[Math.floor(Math.random() * span.children.length)];
    if (!vieja || vieja.classList.contains("fuera")) return;
    vieja.classList.add("fuera");
    const otro = emojis[Math.floor(Math.random() * emojis.length)];
    setTimeout(() => {
      // Si en estos 300 ms le han puesto `data-quieta`, se queda la que había.
      const nueva = span.dataset.quieta ? "" : pegatina(otro, span.getBoundingClientRect(), ocupadas(span, vieja));
      if (nueva) vieja.outerHTML = nueva;
      else vieja.classList.remove("fuera");   // sin hueco para otra (o quietas): vuelve la misma
    }, 300);
  }, 900);
  const mirar = () => {
    const r = content.getBoundingClientRect();
    const y = r.top + r.height / 2;
    // El último que ha empezado antes del centro (en condiciones, el apartado
    // antes que su sección): aunque ya se haya pasado, para que no queden
    // huecos sin emoji entre bloques ni en páginas que no llegan al centro (la reseña).
    const bloque = [...content.querySelectorAll("[data-emoji]")]
      .findLast(b => b.getBoundingClientRect().top <= y) ?? null;
    if (bloque === actual) return;
    actual = bloque;
    const fundido = span.classList.contains("visible") ? 350 : 0;
    span.classList.remove("visible");
    clearTimeout(espera);
    if (!bloque) return;
    espera = setTimeout(() => {
      emojis = bloque.dataset.emoji.split(" ").map(e => ES_IMAGEN.test(e) ? `<img src="/${escapeHTML(e)}" alt="">` : escapeHTML(e));
      // Salen de una en una, y los emojis del bloque por turnos: salen todos.
      const caja = span.getBoundingClientRect(), otras = [];
      span.innerHTML = Array.from({ length: 9 }, (_, n) => pegatina(emojis[n % emojis.length], caja, otras, n * 70)).join("");
      span.classList.add("visible");
    }, fundido);
  };
  content.addEventListener("scroll", mirar, { passive: true });
  window.addEventListener("resize", mirar);
  requestAnimationFrame(mirar);
  return span;
}
