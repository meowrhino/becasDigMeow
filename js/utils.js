// ============================================
// UTILS — Helpers compartidos
// ============================================

/**
 * Escapa los caracteres con significado en HTML para que un string de texto
 * plano se pinte tal cual (sin interpretarse como markup) al interpolarlo en
 * un template de innerHTML o en el HTML del build (easy-template.js lo usa
 * como `esc`). Cubre también el contexto de atributo entre comillas dobles: al
 * escapar `"` no se puede romper un `href="…"`/`src="…"`. Los atributos van
 * siempre entre comillas dobles: el apóstrofo no se escapa.
 *
 * Uso: SOLO sobre valores de data.json que sean texto plano (títulos, nombres,
 * urls, labels…). NO usarlo sobre campos que llevan markup a propósito, como
 * `footer.*.secciones[].parrafos` (traen <strong>/<a>/<em>): escaparlos los
 * rompería. La meta es defensiva: que un futuro editor de data.json no pueda
 * inyectar un <script> por accidente en un campo de texto plano.
 *
 * @param {*} str
 * @returns {string}
 */
export function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * El atributo que apunta el emoji (o los emojis) de un bloque de texto; las
 * pegatinas las pone js/pegatinas.js. `e` es un emoji o una lista.
 */
export const emojiHTML = (e) => e?.length ? ` data-emoji="${escapeHTML([e].flat().join(" "))}"` : "";

/**
 * La llamada que cierra una página: la pregunta en pequeño y debajo el correo
 * en grande, como en el about (.about-contacto, .contacto-email). Es la misma
 * en fichas, landings, metodología y statement (manu, 30 nov 2026): antes cada
 * una pedía que le escribieras a su manera, o no lo pedía.
 * La pregunta va en <span>: las páginas de texto dan letra y márgenes a sus <p>.
 * Es un <address>: los datos para escribirnos (style.css le quita la cursiva).
 */
export const llamadaHTML = (pregunta, asunto, email = "hola@meowrhino.studio") => `
      <address class="about-contacto">${pregunta ? `
        <span class="llamada-pregunta">${escapeHTML(pregunta)}</span>` : ""}
        <a class="contacto-email" href="mailto:${escapeHTML(email)}?subject=${encodeURIComponent(asunto || "")}">${escapeHTML(email)}</a>
      </address>`;

/**
 * Fetch JSON con captura de error y log. Devuelve null si falla.
 *
 * El chequeo de `res.ok` es importante: sin él, un 404 intenta parsear la
 * página de error como JSON y el fallo llega como un SyntaxError críptico
 * en vez de decir claramente qué pasó.
 *
 * @param {string} url
 * @returns {Promise<Object|null>}
 */
export async function fetchJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`Error cargando ${url}:`, err);
    return null;
  }
}

/** Si el punto (x, y) cae dentro del rectángulo `r` (uno de getBoundingClientRect), con `margen` px de más por cada lado. */
export const dentroDe = (r, x, y, margen = 0) =>
  x >= r.left - margen && x <= r.right + margen && y >= r.top - margen && y <= r.bottom + margen;

/**
 * Lo que sale en vez del lienzo si no llega su JSON (main.js, archive-main.js):
 * el nombre de la página y cómo escribirnos.
 */
export function errorDeCarga(titulo) {
  const cont = document.getElementById("content");
  if (!cont) return;
  cont.innerHTML = `
        <div style="max-width:38rem;margin:12vh auto;padding:0 1.5rem;text-align:center;line-height:1.6;">
          <h1>${titulo}</h1>
          <p>No se ha podido cargar el contenido. Recarga la página o escríbeme a
             <a href="mailto:hola@meowrhino.studio">hola@meowrhino.studio</a>.</p>
        </div>`;
}

/**
 * Al pasar por una fila aparece su captura, grande y cada vez en un sitio:
 * cada fila tiene el suyo, siempre el mismo, sacado de su posición en `items`
 * (--dx, --dy, --giro; style.css decide cuánto se mueve en cada página). Es
 * decorativa (alt vacío): el nombre ya está en la fila. En móvil no sale.
 *
 * @param {HTMLElement} lista    — la de `pintarLista`
 * @param {HTMLImageElement} captura
 * @param {Object[]} items
 * @param {(item) => string} src — la ruta de la captura de una fila
 */
export function capturaAlPasar(lista, captura, items, src) {
  captura.onerror = () => captura.classList.remove("visible");   // una fila sin captura
  lista.addEventListener("mouseover", (e) => {
    const fila = e.target.closest("tbody tr");
    if (!fila) return;
    const i = items.indexOf(fila.item);
    captura.style.setProperty("--dx", -((i * 7) % 19));
    captura.style.setProperty("--dy", ((i * 11) % 25) - 12);
    captura.style.setProperty("--giro", ((i * 3) % 5) - 2);
    captura.src = src(fila.item);
    captura.classList.add("visible");
  });
  lista.addEventListener("mouseleave", () => captura.classList.remove("visible"));
}

/**
 * Una lista en columnas, una fila-enlace por cosa, que se ordena al pulsar una
 * cabecera. La usan el portfolio y los links (estilos .plista en style.css).
 *
 * `lista` es un <table> (manu, 2 dic 2026: la web con las etiquetas que le
 * tocan): la cabecera en <th>, que ordena, y una <tr> por cosa. El enlace va
 * en el nombre, y pulsar en cualquier sitio de la fila lo sigue. Se ve igual
 * que cuando cada fila era un <a>: las filas siguen siendo una rejilla
 * (style.css), y por eso llevan sus `role`, que un lector de pantalla no se
 * pierda la tabla al cambiarle el `display`. Las celdas, en <td>; el número
 * lo pone el CSS.
 *
 * @param {HTMLElement} lista
 * @param {Object[]} items  — cada fila guarda el suyo en `fila.item`
 * @param {Object} o
 * @param {string[]} o.campos                 — una columna por campo
 * @param {string[]} o.cols                   — los títulos de las columnas
 * @param {(item, campo) => string} o.texto   — el texto de una casilla
 * @param {(item) => string} o.href           — a dónde lleva la fila
 */
export function pintarLista(lista, items, { campos, cols, texto, href }) {
  const celda = (item, c, k) => k
    ? `<td role="cell">${escapeHTML(texto(item, c))}</td>`
    : `<td role="cell"><a href="${escapeHTML(href(item))}">${escapeHTML(texto(item, c))}</a></td>`;
  lista.setAttribute("role", "table");
  lista.innerHTML = `
    <thead role="rowgroup"><tr class="plista-fila plista-cabecera" role="row">${campos.map((c, k) => `<th role="columnheader"><button type="button" data-campo="${c}">${escapeHTML(cols[k])}</button></th>`).join("")}</tr></thead>
    <tbody role="rowgroup">${items.map(item => `<tr class="plista-fila" role="row">${campos.map((c, k) => celda(item, c, k)).join("")}</tr>`).join("")}</tbody>`;
  const cuerpo = lista.tBodies[0];
  const filas = [...cuerpo.rows];
  filas.forEach((tr, i) => { tr.item = items[i]; });

  // Pulsar una cabecera ordena por esa columna; volver a pulsarla, al revés.
  let orden = { campo: null, dir: 1 };
  lista.querySelector(".plista-cabecera").addEventListener("click", (e) => {
    const campo = e.target.dataset.campo;
    if (!campo) return;
    orden = { campo, dir: orden.campo === campo ? -orden.dir : 1 };
    filas
      .sort((a, b) => orden.dir * texto(a.item, campo).localeCompare(texto(b.item, campo), "es"))
      .forEach(tr => cuerpo.appendChild(tr));
  });
  // La fila entera lleva a su sitio, como cuando era un <a>.
  cuerpo.addEventListener("click", (e) => {
    const tr = e.target.closest("tr");
    if (!tr || e.target.closest("a")) return;
    tr.querySelector("a").click();
  });
}
