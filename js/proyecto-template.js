// ============================================
// PROYECTO TEMPLATE — plantillas de las fichas /portfolio/<slug> (sin DOM).
// ============================================
//
// Funciones puras que devuelven strings de HTML. Igual que easy-template.js, no
// tocan el DOM ni dependen del navegador; de momento solo las usa build-seo.js,
// pero se mantienen puras para poder reutilizarlas desde el cliente si algún día
// estas páginas dejan de ser estáticas.
//
// Contenido: todo sale del bloque del proyecto en proyectos.json: la copia
// (title, description, texto), la imagen y los enlaces.
//
// OJO con las rutas: estas páginas se sirven en /portfolio/<slug>, un nivel por
// debajo de la raíz, así que TODAS las rutas a assets van absolutas (/style.css,
// /img/…). Con rutas relativas el navegador las buscaría en /portfolio/.

import { esc, pickLang } from "./easy-template.js";
import { emojiHTML, llamadaHTML } from "./utils.js";
import { filaHTML } from "./fila.js";
// `slugify` se mudó a rutas.js (lo necesita también easy-template.js, y tenerlo
// aquí montaba un import circular). Se re-exporta para no romper a quien lo pida.
export { slugify } from "./rutas.js";

/**
 * Textos de interfaz de estas páginas, por idioma. Van aquí y no en data.json
 * porque solo los usan estas plantillas; data.json es el contenido del sitio.
 */
export const UI = {
  es:  { eyebrow: "proyecto", visitar: "visitar", indiceTitulo: "portfolio", indiceEyebrow: "estudio de diseño web · barcelona",
         ctaBoton: "¿quieres una web así?",
         asunto: "quiero una web!", detalle: "detalle", disenada: "web diseñada por meowrhino studio, Barcelona",
         anterior: "anterior", siguiente: "siguiente", idiomas: "idioma",
         volverRejilla: "← volver al portfolio",
         intro: (n) => `${n} webs hechas a medida, desde cero y sin plantillas, para artistas, fotógrafos, músicos y pequeños negocios. cada una cuenta cómo se hizo y por qué acabó siendo así.`,
         navegar: "seguir navegando" },
  en:  { eyebrow: "project", visitar: "visit", indiceTitulo: "portfolio", indiceEyebrow: "web design studio · barcelona",
         ctaBoton: "want a website like this?",
         asunto: "i want a website!", detalle: "detail", disenada: "website designed by meowrhino studio, Barcelona",
         anterior: "previous", siguiente: "next", idiomas: "language",
         volverRejilla: "← back to the portfolio",
         intro: (n) => `${n} websites built from scratch, custom-made and without templates, for artists, photographers, musicians and small businesses. each one tells how it was made and why it ended up like this.`,
         navegar: "keep browsing" },
  cat: { eyebrow: "projecte", visitar: "visitar", indiceTitulo: "portfolio", indiceEyebrow: "estudi de disseny web · barcelona",
         ctaBoton: "vols una web així?",
         asunto: "vull una web!", detalle: "detall", disenada: "web dissenyada per meowrhino studio, Barcelona",
         anterior: "anterior", siguiente: "següent", idiomas: "idioma",
         volverRejilla: "← tornar al portfolio",
         intro: (n) => `${n} webs fetes a mida, des de zero i sense plantilles, per a artistes, fotògrafs, músics i petits negocis. cadascuna explica com es va fer i per què va acabar sent així.`,
         navegar: "seguir navegant" },
};

/** Carpeta de imágenes del proyecto, deducida de `imagen`. */
const carpetaDe = (proyecto) => proyecto.imagen?.replace(/\/[^/]+$/, "") ?? "";

/**
 * Todas las imágenes de un proyecto: la principal más las secundarias, que
 * llegan como un CONTADOR (`imagenesSecundarias`, lo cuenta el build) y en disco son
 * 2.webp, 3.webp… correlativas a partir de la principal (1.webp).
 */
export function imagenesDe(proyecto) {
  const carpeta = carpetaDe(proyecto);
  const extra = Number(proyecto.imagenesSecundarias) || 0;
  const secundarias = Array.from({ length: extra }, (_, i) => `${carpeta}/${i + 2}.webp`);
  return [proyecto.imagen, ...secundarias].filter(Boolean);
}

/** Los enlaces externos del proyecto, normalizados: `url` suelta o `urls[]`. */
export function enlacesDe(proyecto) {
  if (Array.isArray(proyecto.urls) && proyecto.urls.length) {
    return proyecto.urls.map(u => ({ nombre: u.nombre, url: u.url }));
  }
  if (proyecto.url) {
    return [{ nombre: proyecto.urlLabel || dominioDe(proyecto.url), url: proyecto.url }];
  }
  return [];
}

/** El dominio de una URL, para usarlo como etiqueta legible del enlace. */
export function dominioDe(url) {
  return String(url ?? "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

/**
 * Cuerpo de una página de proyecto.
 *
 * `seo.texto` es un párrafo único a propósito: son 400-800 caracteres y partirlo
 * en secciones con subtítulos inventados solo añadiría ruido. El h1 lleva el
 * nombre del proyecto porque es lo que la gente busca; la keyword va en el
 * <title> y en el primer párrafo, no forzada en el titular.
 */
export function renderProyectoHTML(proyecto, seo, lang = "es", rutas = {}, medirImagen = null) {
  const t = UI[lang] || UI.es;
  const imagenes = imagenesDe(proyecto);
  const enlaces = enlacesDe(proyecto);

  // width/height reales para que el navegador reserve el hueco antes de
  // descargar la captura y el texto no pegue el salto. Quien llama decide de
  // dónde salen (build-seo.js las lee del .webp); sin `medirImagen` la <img>
  // sale como antes, sin atributos, y esta función sigue siendo pura.
  const img = (src, i, alt = altDe(proyecto, i, t), lazy = i > 0) => {
    const m = medirImagen?.(src);
    const tamano = m ? ` width="${m.ancho}" height="${m.alto}"` : "";
    return `<img class="proy-img" src="/${esc(src)}" alt="${esc(alt)}"${tamano}
             loading="${lazy ? "lazy" : "eager"}" decoding="async">`;
  };

  // Con tres capturas o más, en la fila de la portada (js/fila.js, la mueve
  // ficha.js). Con una o dos, una debajo de otra: una fila sin fin de dos
  // capturas se veía como un tartamudeo.
  const enFila = imagenes.length >= 3;
  const galeria = enFila
    ? filaHTML(imagenes.length, (i, copia, primera) => `
          <div class="wp${primera ? " visible" : ""}"${copia === 1 ? "" : ' aria-hidden="true"'}>${
            img(imagenes[i], i, copia === 1 ? undefined : "", !primera)}</div>`)
    : imagenes.map((src, i) => `
        ${img(src, i)}`).join("");

  // El pie va DESPUÉS de la galería: antes, «visitar» salía encima de las
  // capturas (te echaba de la página antes de enseñártela). Todo con la misma
  // forma, una etiqueta gris pequeña y el enlace debajo (manu, 30 nov 2026:
  // tres filas grises, cada una a su manera, «no terminan de funcionar»):
  // ver esa web, pedir la tuya (la llamada, el más grande) y, al final, la
  // anterior y la siguiente, que iban en la barra de arriba hasta que pasó a
  // ser la misma en toda la web (BARRA, js/controles.js).
  const par = (etiqueta, enlacesHTML) => `
        <div class="pie-par"><span class="llamada-pregunta">${esc(etiqueta)}</span>${enlacesHTML}</div>`;
  const visitar = enlaces.length ? par(t.visitar, enlaces.map(e => `
          <a class="pie-enlace pie-fuera" href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.nombre)}</a>`).join("")) : "";
  const vecinos = [["prev", t.anterior, rutas.anterior], ["next", t.siguiente, rutas.siguiente]]
    .filter(([, , r]) => r)
    .map(([rel, texto, r]) => par(texto, `
          <a class="pie-enlace" href="${esc(r.href)}" rel="${rel}">${esc(r.nombre)}</a>`)).join("");
  const acciones = `
      <div class="proy-pie">${visitar}${llamadaHTML(t.ctaBoton, t.asunto)}${vecinos ? `
        <div class="pie-vecinos">${vecinos}
        </div>` : ""}
      </div>`;

  // Dos datos encima del nombre, el año y qué tipo de web es (manu, 30 nov
  // 2026: «un poquito más de info»). El sector no: ya lo dice el resumen.
  const datos = [proyecto["año"], pickLang(proyecto.tipo, lang)].filter(Boolean).join(" · ");

  // La misma maqueta que el about (about-content): el nombre grande desde el
  // margen, el resumen y el texto debajo, en una sola columna. La barra (la de toda la web, modo e
  // idioma) la pone el esqueleto de la página, en build-seo.js.
  return `
    <article class="proy proy-ficha about-content">
      <div class="proy-cabecera">${datos ? `
        <p class="proy-datos">${esc(datos)}</p>` : ""}
        <h1 class="proy-title about-pregunta">${esc(proyecto.nombre)}</h1>
        <p class="proy-resumen">${esc(pickLang(seo.resumen, lang))}</p>
        <div class="about-entrada"${emojiHTML(seo.emoji)}><p class="proy-texto">${esc(pickLang(seo.texto, lang))}</p></div>
      </div>
      <div class="proy-galeria${enFila ? " proy-fila" : ""}">${galeria}
      </div>${acciones}
    </article>`;
}

/** Una tarjeta del portfolio (captura, nombre y resumen) enlazada a su ficha. */
export function tarjetaProyectoHTML({ proyecto, seo }, lang = "es", base = "/portfolio", medirImagen = null) {
  // Las capturas van `lazy` y sin medidas no reservaban sitio: al entrar, la
  // página saltaba entera cada vez que llegaba una. Las fichas ya medían sus
  // imágenes (medidasDe, en build-seo.js); el índice no, y era justo la página
  // donde más se notaba porque hay veintiuna a la vez.
  const m = medirImagen?.(proyecto.imagen);
  const tamano = m ? ` width="${m.ancho}" height="${m.alto}"` : "";
  return `
        <li class="proy-card">
          <a href="${esc(base)}/${esc(seo.slug)}">
            <img src="/${esc(proyecto.imagen)}" alt=""${tamano} loading="lazy" decoding="async">
            <span class="proy-card-nombre">${esc(proyecto.nombre)}</span>
            <span class="proy-card-kw">${esc(pickLang(seo.resumen, lang))}</span>
          </a>
        </li>`;
}

/** Alt de cada imagen: descriptivo y distinto entre sí, sin repetir keyword. */
function altDe(proyecto, i, t) {
  return i === 0
    ? `${proyecto.nombre} — ${t.disenada}`
    : `${proyecto.nombre} — ${t.detalle} ${i + 1}`;
}

/**
 * Índice del portfolio: la rejilla con las 21, cada una a su ficha. Es el
 * pre-render de la celda portfolio (lo que ve un buscador en /portfolio). No
 * lleva pie propio: el de navegación entre celdas lo pone la página.
 *
 * Bajo el nombre va `resumen`, no `keyword`: la keyword está escrita en plural
 * y en genérico («web para músicos barcelona») porque su sitio es el <title> y
 * la etiqueta <meta>, donde compite en una búsqueda. En una rejilla de veinte
 * suena a catálogo repetido; el resumen habla de ESE proyecto en concreto
 * («un portfolio que es una disquetera»).
 */
export function renderIndiceHTML(fichas, lang = "es", rutas = {}, medirImagen = null) {
  const t = UI[lang] || UI.es;
  const base = rutas.base || "/portfolio";
  const items = fichas.map(f => tarjetaProyectoHTML(f, lang, base, medirImagen)).join("");
  const landings = (rutas.landings || []).map(l => `<a href="${esc(l.href)}">${esc(l.texto)}</a>`).join(" · ");

  return `
    <section class="proy-indice">
      <p class="easy-eyebrow">${esc(t.indiceEyebrow)}</p>
      <h1 class="proy-title">${esc(t.indiceTitulo)}</h1>
      <p class="proy-texto">${esc(t.intro(fichas.length))}</p>${landings ? `
      <p class="proy-texto proy-indice-landings">${landings}</p>` : ""}
      <ul class="proy-grid">${items}
      </ul>
    </section>`;
}
