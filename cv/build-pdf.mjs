// Saca los PDF del cv a la raíz del repo (de donde build-seo.js los publica):
//   cv_manu_ca.pdf, cv_manu_es.pdf, cv_manu_en.pdf y cv_manu_3cat_ca.pdf.
// Uso: node cv/build-pdf.mjs   (necesita playwright: npx playwright install chromium)
// Sin playwright, lo mismo a mano: abrir cv/index.html?v=<clave> y Cmd+P.

import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, "..");
const SALIDAS = { ca: "cv_manu_ca.pdf", es: "cv_manu_es.pdf", en: "cv_manu_en.pdf", "3cat": "cv_manu_3cat_ca.pdf" };

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
for (const [clave, archivo] of Object.entries(SALIDAS)) {
  await pagina.goto(pathToFileURL(join(AQUI, "index.html")).href + "?v=" + clave);
  // Si el contenido no cabe en la hoja, se corta: avisa en vez de callarlo.
  const sobra = await pagina.evaluate(() =>
    [...document.querySelectorAll(".side, .main")].some(c => c.scrollHeight > c.clientHeight + 1));
  if (sobra) console.warn(`⚠ ${clave}: el contenido no cabe en una página`);
  await pagina.pdf({ path: join(RAIZ, archivo), format: "A4", printBackground: true, preferCSSPageSize: true });
  console.log("✓", archivo);
}
await navegador.close();
