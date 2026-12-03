// ============================================
// PAGES — Renderizado de páginas de contenido
// ============================================
//
// Cada función renderiza una celda/página específica:
// Tools, Welcome, Statement, Metodología, Footer, Contacto.

import { currentLang } from "./data.js";
import { escapeHTML, emojiHTML, pintarLista, capturaAlPasar } from "./utils.js";
import { emojiAlCentro } from "./pegatinas.js";
import { rutaProyectos, rutaCelda, slugify } from "./rutas.js";
import { escConEnlaces, llamadaDe, pickLang as pick } from "./easy-template.js";
import { filaHTML, montarFila } from "./fila.js";

/** true si el viewport es táctil / móvil (mismo criterio que portfolio usa para hover/pointer). */
export const esMovil = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

/**
 * Encabezado de sección de una celda: un <h2> real, oculto visualmente.
 *
 * El texto ya se ve en pantalla — es el zone label gigante del fondo — pero ese
 * vive en un <div> decorativo FUERA de la celda, así que ni un lector de
 * pantalla ni un buscador tenían forma de saber dónde empieza cada sección.
 * De las ocho celdas del lienzo, cinco no tenían ningún encabezado: links,
 * condiciones, portfolio y buscaminas. Esto se lo pone sin tocar el
 * diseño (ver `.celda-h` en style.css).
 *
 * El texto sale de `data.zoneLabels`, la misma fuente que el zone label y el
 * minimapa, así que no puede desincronizarse. Las celdas cuyo nombre es igual
 * en los tres idiomas no están listadas ahí y se devuelven tal cual.
 */
export const tituloCelda = (data, nombre, lang) => {
  const t = data?.zoneLabels?.[nombre];
  return t ? (t[lang] ?? t.es ?? nombre) : nombre;
};

export const celdaHeadingHTML = (data, nombre, lang, clase = "celda-h") =>
  `<h2 class="${clase}">${escapeHTML(tituloCelda(data, nombre, lang))}</h2>`;


// --- Links ---

const COLS_LINKS = {
  es:  ["nombre", "descripción", "grupo"],
  en:  ["name", "description", "group"],
  cat: ["nom", "descripció", "grup"],
};

/**
 * Los links, en la misma lista que el portfolio: una fila por enlace con su
 * descripción (si la tiene) y su grupo, y se ordena al pulsar una columna.
 *
 * El orden de entrada es por PARA QUÉ SIRVE cada cosa: primero las
 * herramientas que le sirven a alguien hoy, luego lo demás.
 */
export function renderTools(data) {
  const el = document.querySelector(".celda.tools");
  if (!el || !data?.links) return;

  const l = data.links;
  const labels = l.labels || {};
  const grupo = (label, items = []) => items.map(i => ({ ...i, grupo: label }));
  // Las webs terminadas salen del portfolio, con su `sector` de descripción;
  // la que tiene dos direcciones (mokakopaTwins) da dos filas. Su captura es
  // la del portfolio; la de los demás enlaces, img/links/<slug>.webp.
  const webs = (data.portfolio?.proyectos || []).flatMap(p =>
    (p.urls || [{ nombre: p.nombre, url: p.url }]).map(u => ({ ...u, desc: p.sector, imagen: p.imagen })));
  const items = [
    ...grupo(labels.herramientas, l.herramientas),
    ...grupo(labels.experimentos, l.experimentos),
    ...grupo("wip", l.wip),   // se dice igual en los tres idiomas
    ...grupo(labels.formateadores, data.welcome?.formateadores),
    ...grupo(labels.webs, webs),
    ...grupo(labels.varios, l.varios),
  ];

  el.innerHTML = `
    <div class="scroll-wrapper tools-scroll-wrapper">
      <article class="scroll-content tools-content">
        ${celdaHeadingHTML(data, "links", currentLang, "about-pregunta")}
        <table class="plista plista-links"></table>
        <img class="plista-captura" alt="" decoding="async">
      </article>
    </div>
  `;

  const lista = el.querySelector(".plista");
  const pintar = pintarLista(lista, items, {
    campos: ["nombre", "desc", "grupo"],
    cols: (lang) => COLS_LINKS[lang] || COLS_LINKS.es,
    // Sin los asteriscos de énfasis de data.json: la fila entera es un enlace.
    texto: (i, campo, lang) => (typeof i[campo] === "string" ? i[campo] : pick(i[campo], lang)).replace(/\*/g, ""),
    href: (i) => i.url,
  });
  lista.querySelectorAll(".plista-fila a").forEach(a => {
    a.rel = "noopener";
    if (!esMovil) a.target = "_blank";
  });
  capturaAlPasar(lista, el.querySelector(".plista-captura"), items,
    (i) => `/${i.imagen || `img/links/${slugify(i.nombre)}.webp`}`);
  pintar(currentLang);
}

/** El enlace para escribirnos, con el asunto en su idioma (data.json → contacto). */
function mailtoDe({ email, asunto } = {}, lang) {
  // encodeURIComponent y no URLSearchParams: en un mailto el «+» no es un
  // espacio, y el asunto llegaba como «quiero+una+web!».
  const subject = pick(asunto, lang);
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}

// --- Welcome ---

export function renderWelcome(data) {
  const el = document.querySelector(".celda.welcome");
  if (!el || !data?.welcome) return;

  const w = data.welcome;

  // Solo wordmark, tagline y la fila de webs. Aquí estuvieron el cupón y las
  // tarjetas que rebotaban (quitados el 22 nov 2026; siguen en el historial de git).
  //
  // El nombre y la tagline enlazan los dos al about: «estudio de diseño web en
  // barcelona» es la frase que alguien que acaba de llegar quiere ampliar, y
  // el nombre del estudio es lo primero que se pulsa buscando quién hay detrás.
  const hrefAbout = (lang) => escapeHTML(rutaCelda("about", lang));
  // PRUEBA (21 nov 2026): la portada son las webs, grandes y en fila, en el
  // orden de proyectos.json, pasando de lado. La del centro se ve entera y la
  // de antes y la de después asoman, apagadas, así se ven venir. La fila no se
  // acaba (tras la última vuelve la primera), si nadie la toca avanza sola y,
  // al pasar el ratón, las webs se levantan como una ola.
  // El nombre y la frase pasan por encima en marquee.
  const proyectos = (data.portfolio?.proyectos || []).filter(p => p?.imagen && p?.nombre);
  // La fila (js/fila.js): tres copias; las de los lados son decorado para el
  // bucle (fuera del tabulador y del lector de pantalla).
  const web = (i, copia, primera) => {
    const p = proyectos[i];
    const slug = escapeHTML(slugify(p.nombre));
    const img = escapeHTML(p.imagen);
    // Con vídeo, va encima de la captura y aparece con un fundido cuando ya se mueve (fila.js decide
    // cuándo suena): Safari enseñaba un momento el vídeo sin pintar al pasar de la captura al vídeo.
    // El .mov (HEVC con transparencia) es para Safari, que pinta negro el fondo del webm; Chrome no lo entiende y salta al webm.
    const vid = (ext) => `/${img.replace(/[^/]+$/, `video.${ext}`)}`;
    const video = p.video ? `
            <video muted loop playsinline preload="none" aria-hidden="true">
              <source src="${vid("mov")}" type='video/quicktime; codecs="hvc1"'>
              <source src="${vid("webm")}" type="video/webm">
            </video>` : "";
    return `
          <a class="wp${primera ? " visible" : ""}" data-slug="${slug}" href="${escapeHTML(`${rutaProyectos(currentLang)}/${slugify(p.nombre)}`)}"${copia === 1 ? "" : ' aria-hidden="true" tabindex="-1"'}>
            <img src="/${img}" alt="${copia === 1 ? escapeHTML(p.nombre) : ""}"${primera ? "" : ' loading="lazy"'} decoding="async">${video}
          </a>`;
  };
  // Copias pares: la pista se desplaza justo la mitad y el bucle no se nota.
  const marquee = (texto, copias) => `<span class="marquee-pista">${
    Array.from({ length: copias }, (_, i) =>
      `<span${i ? ' aria-hidden="true"' : ""}>${escapeHTML(texto)}</span>`).join("")
  }</span>`;
  el.innerHTML = `
    <div class="welcome-content">
      <a class="welcome-title" href="${hrefAbout(currentLang)}">${marquee(w.titulo, 4)}</a>
      <a class="welcome-tagline" href="${hrefAbout(currentLang)}">${marquee(pick(w.tagline, currentLang), 8)}</a>
    </div>
    ${filaHTML(proyectos.length, web)}
  `;

  montarFila(el.querySelector(".welcome-proyectos"), { activa: () => el.classList.contains("activa") });

  // El marquee sale de la celda y se cuelga del body, como la barra: lleva
  // `mix-blend-mode: difference`, que solo mezcla con lo que hay dentro de su
  // contexto de apilamiento, y la celda es uno. Dentro de ella no vería el
  // fondo de la página y saldría blanco sobre blanco.
  document.querySelector("body > .welcome-content")?.remove();
  const nombre = el.querySelector(".welcome-content");
  document.body.appendChild(nombre);

  // Para escribirnos sin pasar por el about: abajo a la izquierda, frente a los
  // controles y colgado del body por lo mismo que el marquee. En un ordenador,
  // el correo entero, que se puede copiar (desde Gmail en la web el mailto no
  // abre nada); en un móvil no cabe al lado de los controles y va la palabra,
  // que abre la app de correo (manu, 1 dic 2026).
  const email = data.contacto?.email;
  document.querySelector("body > .contacto-portada")?.remove();
  if (email) {
    const contacto = document.createElement("div");
    contacto.className = "contacto-portada";
    contacto.innerHTML = `<a class="menu-btn control-btn" href="${escapeHTML(mailtoDe(data.contacto, currentLang))}">` +
      `<span class="contacto-correo">${escapeHTML(email)}</span>` +
      `<span class="contacto-palabra">${{ es: "contacto", en: "contact", cat: "contacte" }[currentLang] || "contacto"}</span></a>`;
    document.body.appendChild(contacto);
  }
}

// --- Metodología ---

export function renderMetodologia(data) {
  const el = document.querySelector(".celda.metodologia");
  if (!el || !data?.metodologia) return;

  // Cada paso es un titular con lo que pasa y debajo el detalle. Antes era un
  // párrafo por paso, y los seis se leían como un muro: lo importante de cada
  // uno quedaba enterrado en mitad de la frase.
  const buildContent = (lang) => {
    const pasos = (data.metodologia[lang] || data.metodologia.es)?.pasos || [];
    const lista = `<ol class="metodologia-pasos" role="list">${pasos.map((paso, i) => `
      <li class="metodologia-paso"${emojiHTML(paso.emoji)}>
        <span class="metodologia-num">${String(i + 1).padStart(2, "0")}</span>
        <p class="metodologia-titular">${escapeHTML(paso.titular)}</p>
        ${(paso.parrafos || []).map(t => `<p>${escapeHTML(t)}</p>`).join("")}
      </li>`).join("")}</ol>`;

    // Los plazos, el dinero y lo que pasa si algo se para. Iba repartido entre
    // los pasos y convertía el segundo en una advertencia; aquí abajo es lo que
    // es: la información que necesitas para decidir, junta y sin tono de aviso.
    const imp = (data.metodologia[lang] || data.metodologia.es)?.importante;
    const importante = imp ? `
      <section class="metodologia-importante"${emojiHTML(imp.emoji)}>
        <h2 class="metodologia-importante-titular">${escapeHTML(imp.titular)}</h2>
        ${(imp.parrafos || []).map(t => `<p>${escapeHTML(t)}</p>`).join("")}
        ${imp.enlace ? `<a class="metodologia-enlace" href="${escapeHTML(rutaCelda("condiciones", lang))}">${escapeHTML(imp.enlace)}</a>` : ""}
      </section>` : "";

    // El nombre de la página, grande, como el título del about (manu, 21 nov 2026).
    return `<h2 class="about-pregunta">${escapeHTML(tituloCelda(data, "metodología", lang))}</h2>` + lista + importante + llamadaDe(data, lang);
  };

  el.innerHTML = `
    <div class="scroll-wrapper metodologia-scroll-wrapper">
      <article class="scroll-content metodologia-content">${buildContent(currentLang)}</article>
    </div>
  `;

  emojiAlCentro(el, el.querySelector(".metodologia-content"));

}

// --- Footer ---
//
// Una sección a la vez (data.footer[lang].secciones[]), con pestañas abajo.
// Rotaba sola cada pocos segundos; se quitó en octubre de 2026: con diez
// apartados en «trabajo» nadie acababa de leerlos, y privacidad y financiación
// están ahí a propósito sin llamar la atención.

/**
 * La celda de la letra pequeña: condiciones, privacidad y financiación.
 *
 * Se llamaba `footer` y ahora se llama `condiciones`, que es lo que contiene:
 * un pie de página es lo que va al final de TODAS las páginas, y esto era una
 * pantalla más del lienzo. Conserva la clase css `.celda.footer` para no mover
 * su hoja de estilos, que es larga y no ha cambiado.
 */
export function renderCondiciones(data) {
  const el = document.querySelector(".celda.footer");
  if (!el || !data?.footer) return;

  // Trabajo, privacidad y financiación van seguidas, cada una con su título.
  // Antes eran tres pestañas en el borde de abajo y había que saber que estaban.
  const buildSeccion = (s) => {

    let body = "";
    if (s.tipo === "texto") {
      // `parrafos` lleva markup a propósito (la sección de privacidad trae
      // <strong>/<a>/<em>); NO se escapa. El resto de campos es texto plano.
      // `apartados` es la de trabajo: diez condiciones, cada una con su título,
      // en vez de once párrafos seguidos.
      const parrafos = (ps) => (ps || []).map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
      body = s.apartados
        ? s.apartados.map(a => `<div class="footer-apartado"${emojiHTML(a.emoji)}><h3 class="footer-apartado-titular">${escapeHTML(a.titulo)}</h3>${parrafos(a.parrafos)}</div>`).join("")
        : parrafos(s.parrafos);
      if (s.nota) body += `<p class="footer-nota">${escapeHTML(s.nota)}</p>`;
    } else if (s.tipo === "subvencion") {
      const intro = s.intro ? `<p>${escapeHTML(s.intro)}</p>` : "";
      const logoAttrs = `loading="lazy" decoding="async"`;
      const tone = document.documentElement.getAttribute("data-theme") === "dark" ? "BLANCO" : "NEGRO";
      const logos = (s.logos || []).length
        ? `<div class="footer-logos">${s.logos.map(l =>
            `<img src="/img/LOGOS/${tone}/${escapeHTML(l.name)}.webp" alt="${escapeHTML(l.alt || '')}" class="footer-logo" data-logo-name="${escapeHTML(l.name)}" ${logoAttrs}>`
          ).join("")}</div>`
        : "";
      const frase = s.frase ? `<p class="footer-frase">${escapeHTML(s.frase)}</p>` : "";
      body = intro + logos + frase;
    }
    // La página se titula «condiciones», como dice el menú: antes lo primero
    // que se leía era «trabajo», el nombre de su primera parte, a tamaño de
    // título de página (manu, 30 nov 2026). Ahora cada parte es un apartado
    // más; la de trabajo no lleva rótulo porque sus apartados ya lo son.
    const titular = s.apartados ? "" : `<h3 class="footer-apartado-titular">${escapeHTML(s.label)}</h3>`;
    return `<section class="footer-seccion"${emojiHTML(s.emoji)}>${titular}${body}</section>`;
  };
  const buildContent = (lang) =>
    `<h2 class="about-pregunta">${escapeHTML(tituloCelda(data, "condiciones", lang))}</h2>` +
    ((data.footer[lang] || data.footer.es)?.secciones || []).map(buildSeccion).join("");

  el.innerHTML = `
    ${celdaHeadingHTML(data, "condiciones", currentLang)}
    <div class="scroll-wrapper footer-scroll-wrapper">
      <article class="scroll-content footer-content">${buildContent(currentLang)}</article>
    </div>
  `;

  emojiAlCentro(el, el.querySelector(".footer-content"));
}

// --- About y statement ---

/**
 * La caja de texto con scroll que comparten about, statement y reseña: pinta
 * el contenido y engancha el emoji. Es el mismo montaje que lleva
 * metodología.
 */
function montarCeldaTexto(el, prefijo, buildContent) {
  el.innerHTML = `
    <div class="scroll-wrapper ${prefijo}-scroll-wrapper">
      <article class="scroll-content ${prefijo}-content">${buildContent(currentLang)}</article>
    </div>
  `;
  const content = el.querySelector(`.${prefijo}-content`);
  if (content.querySelector("[data-emoji]")) emojiAlCentro(el, content);
}

// `escConEnlaces` y no `escapeHTML`: algunos párrafos citan su fuente con un
// enlace en markdown (`[texto](url)`). El pre-render ya los pintaba; aquí
// salían literales, con los corchetes y el paréntesis a la vista.
const parrafo = (t) => `<p>${escConEnlaces(t)}</p>`;

/**
 * La celda `about`: quién somos en tres párrafos, una foto y cómo escribirnos.
 *
 * Fue la celda `contacto` (cuatro datos que no sostenían una página) y luego
 * el about largo, con el manifiesto dentro. En octubre de 2026 se partió: lo
 * que pensamos se fue a `statement` y aquí queda lo que necesita alguien que
 * está decidiendo si escribirnos. El contacto sigue al final, que es donde se
 * busca cuando ya has leído a quién estás escribiendo.
 */
export function renderAbout(data) {
  const el = document.querySelector(".celda.about");
  if (!el || !data?.about) return;

  const { email, redes } = data.contacto || {};

  const buildMailto = (lang) => mailtoDe(data.contacto, lang);

  const enlaces = (lang) => {
    const cta = (data.about[lang] || data.about.es)?.cta || {};
    const enlace = (celda, texto) => `<a href="${escapeHTML(rutaCelda(celda, lang))}">${escapeHTML(texto)}</a>`;
    return enlace("portfolio", cta.portfolio || "portfolio") + (cta.statement ? enlace("statement", cta.statement) : "");
  };

  const buildContent = (lang) => {
    const d = data.about[lang] || data.about.es;
    if (!d) return "";

    return `
      <h2 class="about-pregunta">${escapeHTML(d.pregunta)}</h2>
      <section class="about-entrada"${emojiHTML(d.emoji)}>${(d.entrada || []).map(parrafo).join("")}</section>
      <address class="about-contacto">
        <a class="contacto-email" href="${escapeHTML(buildMailto(lang))}">${escapeHTML(email)}</a>
        <p class="contacto-row">
          ${(redes || []).map(a => {
            // /archive es nuestro y se abre en la misma pestaña; el resto es
            // de fuera y se va a la suya (en móvil, a la misma: ver esMovil).
            const externo = !a.url.startsWith("/");
            const blank = externo && !esMovil ? ' target="_blank"' : "";
            return `<a class="contacto-link${externo ? "" : " contacto-archive"}" href="${escapeHTML(a.url)}"${blank} rel="noopener">${escapeHTML(a.nombre)}</a>`;
          }).join("")}
        </p>
      </address>
      <nav class="about-enlaces">${enlaces(lang)}</nav>`;
  };

  montarCeldaTexto(el, "about", buildContent);

  // El archivo se siente oscuro por defecto: fija el tema destino en vez de
  // invertir el actual, como hacía el enlace que vivía en el borde del
  // portfolio. Delegado en la celda porque el contenido se repinta al cambiar
  // de idioma y un listener sobre el propio enlace se perdería.
  el.addEventListener("click", (e) => {
    if (e.target.closest(".contacto-archive")) {
      localStorage.setItem("meowrhino-theme", "dark");
      localStorage.removeItem("meowrhino-tinte");
    }
  });
}

/**
 * La celda `statement`: lo que pensamos. Un titular, una entrada y apartados
 * con titular (tu web es tuya, por qué lo hacemos, jardines digitales). Es el
 * texto que vivía dentro del about y lo hacía una página de treinta párrafos.
 * Comparte la caja y las clases del about: es el mismo tipo de página.
 */
export function renderStatement(data) {
  const el = document.querySelector(".celda.statement");
  if (!el || !data?.statement) return;

  const buildContent = (lang) => {
    const d = data.statement[lang] || data.statement.es;
    if (!d) return "";
    const secciones = (d.secciones || []).map(sec => `
      <section class="about-seccion"${emojiHTML(sec.emoji)}>
        <h2 class="about-seccion-titular">${escapeHTML(sec.titular)}</h2>
        ${(sec.parrafos || []).map(parrafo).join("")}
      </section>`).join("");
    return `
      <h2 class="about-pregunta">${escapeHTML(d.titulo)}</h2>
      <section class="about-entrada"${emojiHTML(d.emoji)}>${(d.entrada || []).map(parrafo).join("")}</section>
      <div class="about-texto">${secciones}</div>${llamadaDe(data, lang)}`;
  };

  montarCeldaTexto(el, "about", buildContent);
}

/**
 * La celda `reseña`: la página que se manda por whatsapp a un cliente para
 * pedirle una reseña en google. Dos párrafos (por qué, y qué contar) y el enlace al
 * formulario, sin nada a cambio (las normas de google lo prohíben). Comparte
 * la caja y las clases del about; el enlace va con el estilo del email grande.
 */
export function renderResena(data) {
  const el = document.querySelector(".celda.resena");
  const r = data?.["reseña"];
  if (!el || !r) return;

  const buildContent = (lang) => {
    const d = r[lang] || r.es;
    if (!d) return "";
    return `
      <h2 class="about-pregunta">${escapeHTML(d.titulo)}</h2>
      <section class="about-entrada"${emojiHTML(d.emoji)}>${(d.entrada || []).map(parrafo).join("")}</section>
      <div class="about-contacto">
        <a class="contacto-email" href="${escapeHTML(r.url)}" target="_blank" rel="noopener">${escapeHTML(d.boton)}</a>
      </div>
      ${d.nota ? `<p class="about-enlaces">${escConEnlaces(d.nota)}</p>` : ""}`;
  };

  montarCeldaTexto(el, "about", buildContent);
}
