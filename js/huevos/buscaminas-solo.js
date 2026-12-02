// HUEVO — el gato y el rinoceronte juegan al buscaminas, y se les ve pensar.
// Si lo dejas abierto, entran los dos de rinoceronte.js (que aquí no hacen el
// cafre) y van por turnos de casilla en casilla diciendo lo que piensan. Lo
// seguro lo hace quien toque; arriesgar, siempre el rinoceronte. Juegan como
// jugaría alguien: lee solo lo que se ve (casillas
// abiertas, números, banderas) y no sabe dónde están las minas. Cuando no puede
// deducir nada, arriesga en la casilla menos peligrosa y lo dice: a veces pierde.
// Cada partida, un nivel más (fácil, medio, difícil y vuelta a empezar). Si
// pisan una mina, la explosión (buscaminas-boom.js) los manda contra las
// paredes y se quedan mareados un rato.
// Una partida a medias es de quien la dejó y no se toca. Al volver, el tablero
// limpio y en el nivel que había.
// Sus clics son `isTrusted: false`: no cuentan para el modo secreto (modo-secreto.js).

import { alAusentarse, quieto, calma, lento } from "./ausencia.js";

const MIRAR = 2500;   // ms que deja el cartel del final antes de repartir otra
const MAREO = 4500;   // ms que se quedan contra la pared después de una explosión
const NIVELES = ["easy", "medium", "hard"];

const FRASES = {
  es: {
    esquina: "empiezo por una esquina",
    mina: (n, k) => k === 1 ? `un ${n} con una sola tapada: mina` : `un ${n} con ${k} tapadas: todas minas`,
    abrir: (n) => n === 1 ? "ya tiene su bandera: abro las demás" : `ya tiene sus ${n} banderas: abro las demás`,
    par: (a, b) => `el ${a} y el ${b} juntos: lo tengo`,
    nada: "no quedan minas: abro lo que queda",
    arriesgo: (p) => `ni idea… ${p}% de mina: ¡embisto!`,
    gano: "hecho", pierdo: "¿qué ha pasado…?",
  },
  en: {
    esquina: "starting in a corner",
    mina: (n, k) => k === 1 ? `a ${n} with one covered: mine` : `a ${n} with ${k} covered: all mines`,
    abrir: (n) => n === 1 ? "it has its flag: opening the rest" : `it has its ${n} flags: opening the rest`,
    par: (a, b) => `the ${a} and the ${b} together: got it`,
    nada: "no mines left: opening the rest",
    arriesgo: (p) => `no idea… ${p}% mine: charge!`,
    gano: "done", pierdo: "what just happened…?",
  },
  ca: {
    esquina: "començo per una cantonada",
    mina: (n, k) => k === 1 ? `un ${n} amb una sola tapada: mina` : `un ${n} amb ${k} tapades: totes mines`,
    abrir: (n) => n === 1 ? "ja té la seva bandera: obro les altres" : `ja té les seves ${n} banderes: obro les altres`,
    par: (a, b) => `el ${a} i el ${b} junts: ja ho tinc`,
    nada: "no queden mines: obro la resta",
    arriesgo: (p) => `ni idea… ${p}% de mina: envesteixo!`,
    gano: "fet", pierdo: "què ha passat…?",
  },
};
const frases = () => FRASES[document.documentElement.lang] || FRASES.es;

// --- La cabeza: qué jugar, a partir de lo que se ve ---

/** El tablero tal como se ve: una lista de casillas en orden de filas. */
function leer(c) {
  const els = [...c.querySelectorAll(".bm-casilla")];
  const w = Math.max(...els.map(el => +el.dataset.x)) + 1;
  const casillas = els.map(el => ({
    el, x: +el.dataset.x, y: +el.dataset.y,
    abierta: el.classList.contains("abierta"),
    bandera: el.classList.contains("bandera"),
    n: +(el.dataset.n || 0),
  }));
  const minas = +c.querySelector(".bm-minas").textContent + casillas.filter(k => k.bandera).length;
  return { w, h: casillas.length / w, minas, casillas };
}

/**
 * La próxima jugada: { casilla, accion: "abrir" | "marcar", frase, duda }.
 * Primero lo seguro (las dos reglas de siempre y, si no, dos números juntos);
 * si no hay nada seguro, la casilla con menos pinta de mina. `cerca` elige,
 * entre las seguras, la más próxima al cursor, como haría una mano.
 */
export function decidir({ w, h, minas, casillas }, cerca = { x: 0, y: 0 }, f = FRASES.es) {
  const vecinas = (k) => casillas.filter(v => Math.abs(v.x - k.x) <= 1 && Math.abs(v.y - k.y) <= 1 && v !== k);
  const tapadas = casillas.filter(k => !k.abierta && !k.bandera);
  if (casillas.every(k => !k.abierta)) {
    const esquinas = tapadas.filter(k => (k.x === 0 || k.x === w - 1) && (k.y === 0 || k.y === h - 1));
    return { casilla: esquinas[Math.floor(Math.random() * esquinas.length)] || tapadas[0], accion: "abrir", frase: f.esquina, duda: true };
  }

  // Cada número abierto que toca tapadas: cuántas minas le faltan y entre cuáles.
  const numeros = casillas.filter(k => k.abierta && k.n).map(k => {
    const vs = vecinas(k);
    return { n: k.n, falta: k.n - vs.filter(v => v.bandera).length, sitio: vs.filter(v => !v.abierta && !v.bandera) };
  }).filter(r => r.sitio.length);

  const seguras = [];
  for (const r of numeros) {
    if (r.falta === 0) r.sitio.forEach(k => seguras.push({ casilla: k, accion: "abrir", frase: f.abrir(r.n) }));
    else if (r.falta === r.sitio.length) r.sitio.forEach(k => seguras.push({ casilla: k, accion: "marcar", frase: f.mina(r.n, r.sitio.length) }));
  }
  // Si las tapadas de un número están todas entre las de otro, lo que sobra se sabe.
  if (!seguras.length) for (const a of numeros) for (const b of numeros) {
    if (a === b || a.sitio.length >= b.sitio.length || !a.sitio.every(k => b.sitio.includes(k))) continue;
    const resto = b.sitio.filter(k => !a.sitio.includes(k)), faltan = b.falta - a.falta;
    if (faltan === 0) resto.forEach(k => seguras.push({ casilla: k, accion: "abrir", frase: f.par(a.n, b.n) }));
    else if (faltan === resto.length) resto.forEach(k => seguras.push({ casilla: k, accion: "marcar", frase: f.par(a.n, b.n) }));
  }
  const quedan = minas - casillas.filter(k => k.bandera).length;
  if (!seguras.length && quedan <= 0) tapadas.forEach(k => seguras.push({ casilla: k, accion: "abrir", frase: f.nada }));
  if (seguras.length) {
    const d = (k) => Math.hypot(k.x - cerca.x, k.y - cerca.y);
    return seguras.reduce((a, b) => d(b.casilla) < d(a.casilla) ? b : a);
  }

  // Arriesgar: en el borde, la peor cuenta de sus números; dentro, lo que toca de media.
  // shortcut: la media de dentro no descuenta las minas del borde; basta para el fácil.
  const media = quedan / tapadas.length;
  const riesgo = (k) => {
    const suyos = numeros.filter(r => r.sitio.includes(k));
    return suyos.length ? Math.max(...suyos.map(r => r.falta / r.sitio.length)) : media;
  };
  const puntos = tapadas.map(k => ({ k, p: riesgo(k), v: vecinas(k).length, azar: Math.random() }));
  puntos.sort((a, b) => a.p - b.p || a.v - b.v || a.azar - b.azar);   // menos riesgo; a igual, una esquina
  const { k, p } = puntos[0];
  return { casilla: k, accion: "abrir", frase: f.arriesgo(Math.round(p * 100)), duda: true };
}

// --- Los que juegan: el gato y el rinoceronte ---

const celda = () => document.querySelector(".celda.buscaminas.activa");
const acabada = (c) => !c.querySelector(".bm-fin").hidden;
const esperar = (ms) => new Promise(r => setTimeout(r, ms * lento()));   // en calma, a cámara lenta

let partida = 0;      // cambia al parar: la jugada que estaba a medias se entera y lo deja
let haJugado = false;
let bichos = null;    // [gato, rino], mientras juegan. De cada uno: { el, x, y }
let nivelDeAntes = "easy";   // el que había, para dejarlo igual al volver

function entrar(c) {
  const r = c.querySelector(".bm-tablero").getBoundingClientRect();
  bichos = [["🐈‍⬛", r.left - 60], ["🦏", r.right + 20]].map(([cara, x]) => {
    const el = document.createElement("div");
    el.className = "huevo-bm-bicho";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<i>${cara}</i><span class="huevo-bm-piensa" hidden></span>`;
    document.body.append(el);
    const b = { el, x, y: r.bottom - el.offsetHeight };
    el.style.translate = `${b.x}px ${b.y}px`;
    return b;
  });
}

/** Lo que piensa `b`, en su bocadillo; el del otro se calla. */
function pensar(b, texto) {
  bichos.forEach(o => { const s = o.el.querySelector(".huevo-bm-piensa"); s.hidden = o !== b || !texto; s.textContent = o === b ? texto : ""; });
}

/** Lleva a `b` hasta ponerle las patas en `el`, a su paso: más rato cuanto más lejos, y el rinoceronte arrancando de golpe. */
async function ir(b, el, prisa = false) {
  const r = el.getBoundingClientRect();
  b.el.classList.remove("mareado", "contra-derecha");
  b.el.firstChild.style.rotate = "";
  b.el.style.fontSize = `${Math.max(18, Math.min(29, r.width * 1.15))}px`;   // en el difícil las casillas son pequeñas
  const x = r.left + r.width / 2 - b.el.offsetWidth / 2, y = r.top + r.height / 2 - b.el.offsetHeight * 0.85;
  const ms = Math.min(1000, (prisa ? 150 : 300) + Math.hypot(x - b.x, y - b.y) * (prisa ? 0.8 : 1.8));
  if (Math.abs(x - b.x) > 2) b.el.classList.toggle("derecha", x > b.x);   // los emojis miran a la izquierda
  b.el.style.transition = `translate ${ms * lento()}ms ${prisa ? "cubic-bezier(0.5, 0, 1, 0.8)" : "ease-in-out"}`;
  b.el.style.translate = `${x}px ${y}px`;
  Object.assign(b, { x, y });
  await esperar(ms + 120);
}

/** La explosión los lanza a la pared más cercana, dando vueltas, y ahí se quedan mareados. */
function volar(desde) {
  const r = desde.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  bichos.forEach(b => {
    const w = b.el.offsetWidth, h = b.el.offsetHeight;
    const dx = b.x + w / 2 - cx || Math.random() - 0.5, dy = b.y + h / 2 - cy;
    const x = dx > 0 ? innerWidth - w - 6 : 6;
    const y = Math.max(innerHeight * 0.15, Math.min(innerHeight * 0.8 - h, b.y + dy * 2 + (Math.random() - 0.5) * 160));   // lejos de las barras
    b.el.style.transition = "translate 550ms cubic-bezier(0.15, 0.9, 0.3, 1)";
    b.el.style.translate = `${x}px ${y}px`;
    b.el.firstChild.style.rotate = `${(dx > 0 ? 1 : -1) * (380 + Math.random() * 60)}deg`;   // acaba torcido
    b.el.classList.add("mareado");
    b.el.classList.toggle("contra-derecha", dx > 0);   // el bocadillo, hacia dentro de la pantalla
    Object.assign(b, { x, y });
  });
}

function pulsar(b, el, accion) {
  b.el.classList.add("pulsa");
  setTimeout(() => b.el.classList.remove("pulsa"), 220);
  if (accion === "marcar") el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
  else el.click();
}

async function jugar(mia) {
  const [gato, rino] = bichos;
  let turno = 0, dicho = "", ultimo = rino, pisada = null, volado = false;
  const sigue = () => mia === partida && celda();
  while (sigue()) {
    const c = celda();
    if (acabada(c)) {
      const gano = !!c.querySelector(".bm-fin-tiempo").textContent;
      if (gano) pensar(gato, frases().gano);
      await esperar(gano ? MIRAR : MAREO);
      if (!sigue()) return;
      const ahora = c.querySelector(".bm-nivel.activo")?.dataset.nivel;
      const otro = c.querySelector(`.bm-nivel[data-nivel="${NIVELES[(NIVELES.indexOf(ahora) + 1) % NIVELES.length]}"]`);
      await ir(gato, otro);
      if (!sigue()) return;
      pulsar(gato, otro);
      pensar(gato, dicho = "");
      volado = false;
      await esperar(600);
      continue;
    }
    const t = leer(c);
    // Ya ha acabado (una mina abierta, o solo quedan tapadas las minas) y el cartel aún no sale.
    if (c.querySelector(".bm-casilla.mina") && !volado && pisada) {
      volado = true;
      if (!calma()) volar(pisada);   // en calma no hay explosión (buscaminas-boom.js): se quedan donde están
      pensar(ultimo, dicho = frases().pierdo);
    }
    if (c.querySelector(".bm-casilla.mina") || t.casillas.filter(k => !k.abierta).length === t.minas) { await esperar(400); continue; }
    const quien = turno++ % 2 ? rino : gato;
    const tab = c.querySelector(".bm-tablero").getBoundingClientRect(), paso = t.casillas[0].el.offsetWidth + 1;
    const j = decidir(t, { x: (quien.x - tab.left) / paso, y: (quien.y - tab.top) / paso }, frases());
    const b = j.duda ? rino : quien;   // arriesgar es cosa del rinoceronte
    if (j.frase !== dicho || b !== ultimo) pensar(b, dicho = j.frase);
    ultimo = b;
    await esperar(j.duda ? 1400 : 250 + Math.random() * 300);   // arriesgar se piensa más
    if (!sigue()) return;
    await ir(b, j.casilla.el, j.duda);
    if (!sigue()) return;
    pulsar(b, j.casilla.el, j.accion);
    pisada = j.casilla.el;
    await esperar(150 + Math.random() * 250);
  }
}

function empezar() {
  const c = celda();
  if (quieto.matches || !c?.querySelector(".bm-casilla") || bichos) return;
  if (c.querySelector(".bm-casilla:is(.abierta, .bandera)") && !acabada(c)) return;   // partida a medias (aunque solo haya banderas)
  if (acabada(c) && c.querySelector(".bm-fin-tiempo").textContent) return;             // una ganada se queda con su tiempo a la vista (solo las ganadas lo llevan)
  c.querySelector('.bm-modo[data-modo="abrir"]')?.click();             // en táctil, que abra y no marque
  if (acabada(c)) c.querySelector(".bm-otra").click();
  haJugado = true;
  nivelDeAntes = c.querySelector(".bm-nivel.activo")?.dataset.nivel || "easy";
  entrar(c);
  jugar(++partida);
}

function parar() {
  partida++;
  bichos?.forEach(b => b.el.remove());
  bichos = null;
  if (haJugado) celda()?.querySelector(`.bm-nivel[data-nivel="${nivelDeAntes}"]`)?.click();
  haJugado = false;
}

alAusentarse(1, empezar, parar);
