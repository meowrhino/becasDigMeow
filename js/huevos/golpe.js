// ============================================
// GOLPE — lo que comparten los huevos que pegan
// ============================================
//
// Quien le da a algo (pegatinas-sueltas.js, rinoceronte.js) lo dice aquí. El
// golpe se avisa con un evento, `huevo:golpe` ({ x, y, radio, fuerza, tocadas }),
// por si alguien quiere apartarse: empujar-palabras.js lo oye y apunta en
// `tocadas` a cuántas palabras ha dado. Si es fuerte y ha dado a alguna (o a
// la ventana), sale una 💥 (style.css, .huevo-pum). Sin nadie que escuche no pasa nada.
// También dice a qué se le puede pegar: `algunTexto`.

const TEXTO = ".celda.activa .scroll-content :is(p, h2, h3, li, a)";   // el contenido: párrafos, títulos y enlaces sueltos (el correo, las redes)
const BARRAS = ".header-topright .menu-btn, .controles summary";       // el menú y los controles

/**
 * La caja de algún texto de los que se ven, para ir a por él: al azar, más
 * veces las grandes (un párrafo antes que un enlace), y una de cada cuatro
 * veces de las barras. Solo el trozo que cae en la pantalla. Nada si no hay texto.
 */
export function algunTexto() {
  const de = (donde) => [...document.querySelectorAll(donde)].map(el => el.getBoundingClientRect())
    .filter(r => r.width && r.bottom > 0 && r.top < innerHeight)
    .map(r => ({ left: r.left, right: r.right, top: Math.max(r.top, 0), bottom: Math.min(r.bottom, innerHeight) }));
  let cajas = de(Math.random() < 0.25 ? BARRAS : TEXTO);
  if (!cajas.length) cajas = de(TEXTO);
  const area = (r) => (r.right - r.left) * (r.bottom - r.top);
  let dado = Math.random() * cajas.reduce((suma, r) => suma + area(r), 0);
  return cajas.find(r => (dado -= area(r)) < 0) ?? cajas[0];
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
