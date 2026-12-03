// ============================================
// GOLPE — lo que comparten los huevos que pegan
// ============================================
//
// Quien le da a algo (pegatinas-sueltas.js, rinoceronte.js y la explosión de
// buscaminas-boom.js) lo dice aquí. El golpe se avisa con un evento,
// `huevo:golpe` ({ x, y, radio, fuerza, tocadas }), por si alguien quiere
// apartarse: lo oyen empujar-palabras.js (las palabras), empujar-capturas.js
// (las webs de la fila y el marquee) y modos-solos.js (`modo(…)`), y cada uno
// apunta en `tocadas` a cuántas cosas ha dado. Si es fuerte y ha dado a alguna
// (o a la ventana), sale una 💥 (style.css, .huevo-pum). Sin nadie que escuche no pasa nada.
// También dice a qué se le puede pegar: `algunTexto` (texto o, donde no lo hay,
// las webs de la fila y lo que pasa por la portada).

/** Un número al azar entre `a` y `b`. */
export const azar = (a, b) => a + Math.random() * (b - a);

const TEXTO = ":is(.celda.activa .scroll-content, .proy-ficha) :is(p, h1, h2, h3, li, td, a, button, .metodologia-num)";   // el contenido de una página del lienzo o de una ficha: párrafos, títulos, enlaces sueltos (el correo, las redes, las filas de una lista), botones (las cabeceras de una lista, las casillas del buscaminas) y los números de la metodología
const EN_PORTADA = "body:has(.celda.welcome.activa) >";   // lo que cuelga del body y solo se ve en la portada (en las demás sigue ahí, invisible)
const BARRAS = `.header-topright .menu-btn, .controles summary, ${EN_PORTADA} .contacto-portada .menu-btn`;   // el menú, los controles y el contacto
/**
 * Lo que no es texto y se aparta entero (empujar-capturas.js): las webs de la
 * fila (js/fila.js), en la portada y en la galería de una ficha, y cada copia
 * del nombre y de la frase que pasan por la portada.
 */
export const PIEZAS = `:is(.celda.activa, .proy-fila) .welcome-proyectos .wp, ${EN_PORTADA} .welcome-content .marquee-pista > span`;

/**
 * La caja de algún texto (o de alguna pieza: una web de la fila, el nombre que pasa) de los que se ven, para ir a por él: al azar, más
 * veces las grandes (un párrafo antes que un enlace), y una de cada tres
 * veces de las barras. Solo el trozo que cae en la pantalla. Nada si no hay texto.
 */
export function algunTexto() {
  const de = (donde) => [...document.querySelectorAll(donde)].map(el => el.getBoundingClientRect())
    .filter(r => r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth)   // la fila de webs sigue fuera de la pantalla, a los lados
    .map(r => ({ left: Math.max(r.left, 0), right: Math.min(r.right, innerWidth), top: Math.max(r.top, 0), bottom: Math.min(r.bottom, innerHeight) }));
  const CUERPO = `${TEXTO}, ${PIEZAS}`;
  let cajas = de(Math.random() < 1 / 3 ? BARRAS : CUERPO);
  if (!cajas.length) cajas = de(CUERPO);
  // Por su lado, no por su área: con el área, una web de la fila se llevaba casi todos los golpes y la frase de debajo, ninguno.
  const peso = (r) => Math.sqrt((r.right - r.left) * (r.bottom - r.top));
  let dado = Math.random() * cajas.reduce((suma, r) => suma + peso(r), 0);
  return cajas.find(r => (dado -= peso(r)) < 0) ?? cajas[0];
}

/**
 * Un golpe en (x, y) de la pantalla, de algo de `tam` px; `fuerza` 1 es una
 * embestida, menos es un empujón. `contraAlgo`: ha chocado con algo que no es
 * texto (el borde de la ventana) y la explosión sale aunque no haya palabras.
 */
export function golpe(x, y, tam, fuerza, contraAlgo = false) {
  const g = { x, y, radio: Math.max(45, 20 + tam * 0.5), fuerza, tocadas: 0 };
  document.dispatchEvent(new CustomEvent("huevo:golpe", { detail: g }));
  if (fuerza < 1 || !(g.tocadas || contraAlgo)) return;
  const pum = document.createElement("span");
  pum.className = "huevo-pum";
  pum.setAttribute("aria-hidden", "true");
  pum.textContent = "💥";
  pum.style.cssText = `left:${x}px;top:${y}px;font-size:${Math.max(26, tam)}px`;
  pum.onanimationend = () => pum.remove();
  document.body.append(pum);
}
