// Textos del cv. Una versión por clave: ca, es, en (el cv de siempre) y
// 3cat (en catalán, para el concurso de Operador/a Gràfic/a de 3Cat).
// index.html?v=<clave> pinta la que se pida; build-pdf.mjs las saca todas.
//
// Columna izquierda (`side`): bloques con `rows` (dos columnas: idiomas),
// `lines` (contacto) o `list` (flechas).
// Columna derecha (`main`): secciones con `items` de tres tipos:
//   { title, org, url, dates, desc, links }  entrada con título y fechas
//   { group }                                rótulo gris en cursiva
//   { name, url, desc }                      proyecto propio

const PERACAMPS = "Peracamps 9, 08001 Barcelona";
const MAIL = "manuellatourf@gmail.com";

// Webs de clientes que salen debajo de meowrhino.studio (de proyectos.json).
const WEBS = [
  ["tatara.cat", "https://tatara.cat"],
  ["quiennocorrevuela.com", "https://quiennocorrevuela.com"],
  ["lasadcum.com", "https://lasadcum.com"],
  ["polroigvalldosera.com", "https://polroigvalldosera.com"],
  ["andreacarilla.work", "https://andreacarilla.work"],
  ["mirandaperezhita.com", "https://mirandaperezhita.com"],
];

const MASSANA = "https://www.escolamassana.cat/ca/grau-universitari-en-arts-i-disseny_21621";

window.CV = {
  ca: {
    lang: "ca",
    role: ["disseny web", "pedagogia digital"],
    side: [
      { title: "contacte", lines: [PERACAMPS, MAIL, "644 471 997", ["meowrhino.studio", "https://meowrhino.studio/ca"], "@meowrhino"] },
      { title: "sobre mi", text: "Dissenyador·a web amb una mirada crítica cap a la tecnologia. Construeixo amb el client i per al client: entenent les seves necessitats, respectant la seva autonomia i pensant en la seva relació a llarg termini amb allò que gestiona digitalment." },
      { title: "idiomes", rows: [["Català", "natiu"], ["Castellà", "natiu"], ["Anglès", "avançat"], ["Francès", "intermedi"]] },
      { title: "interessos", list: ["recuperació de l'agència tecnològica", "creació d'eines obertes i lliures", "pedagogia digital crítica", "reapropiació tecnològica", "espais digitals encara per imaginar"] },
    ],
    main: [
      { title: "experiència", items: [
        { title: "Disseny web freelance", org: "meowrhino.studio", url: "https://meowrhino.studio/ca", dates: "2020 — ara",
          desc: "Webs fetes des de zero, entenent les necessitats del client i pensant en ell com qui les haurà de mantenir. Codi lliure, obert i personalitzat, sense subscripcions innecessàries. 30 webs per a artistes, col·lectius i professionals creatives, com ara:",
          links: [...WEBS, ["totes a meowrhino.studio/ca/portfolio", "https://meowrhino.studio/ca/portfolio"]] },
        { title: "Disseny UX/UI i Direcció Creativa", org: "Grup MAYO", url: "https://grupomayo.com/", dates: "2021 — 2024",
          desc: "Maquetació de revistes i publicacions, disseny de landings per a esdeveniments i cursos formatius. Redacció de brífings, butlletins i comunicació visual digital." },
        { title: "Comunicació gràfica", org: "CC Can Felipa", dates: "2021 — 2024", desc: "Disseny gràfic per a 3 exposicions i publicació de tancament." },
        { title: "Disseny i comunicació", org: "Fundació Esplai", url: "https://fundacionesplai.org/", dates: "2024 — 2025", desc: "Disseny gràfic, gestió de blogs interns i copywriting." },
        { title: "Tècnic·a digital", org: "Escola Massana", url: "https://www.escolamassana.cat/ca/", dates: "2019 — 2020", desc: "Assessorament en programació, suport tècnic i ús d'eines al taller de fabricació digital." },
        { title: "Integrant i dissenyadore web", org: "Estructuras3000", url: "https://estructuras3000.com/", dates: "2023 — ara", desc: "Col·lectiu de creació i experimentació artística digital." },
      ]},
      { title: "formació", items: [
        { title: "Grau en Art i Disseny", org: "Escola Massana (UAB)", url: MASSANA, dates: "2016 — 2021", desc: "Estètica, pràctica artística, disseny i pensament crític contemporani." },
        { title: "Certificació de producció musical", org: "Microfusa", desc: "Producció musical amb Ableton Live." },
        { title: "HTML, CSS, JS, UX/UI", org: "The Odin Project · UDEMY" },
      ]},
      { title: "projectes propis", items: [
        { group: "eines de suport per al manteniment web" },
        { name: "imgToWeb", url: "https://meowrhino.github.io/imgToWeb/", desc: "Compressió d'imatges al navegador, sense pujar res a cap servidor." },
        { name: "videoToWeb", url: "https://meowrhino.github.io/videoToWeb/", desc: "Compressió de vídeo al navegador, sense pujar res a cap servidor." },
        { name: "colorFun", url: "https://meowrhino.github.io/colorFun/", desc: "Eina visual per a l'elecció i experimentació de paletes de color." },
        { group: "eines de gestió per a autònom·es" },
        { name: "generadorFactures", url: "https://meowrhino.github.io/generadorFactures/", desc: "Generació de factures. Sense registre ni subscripció." },
        { name: "calculadoraInversa", url: "https://meowrhino.github.io/calculadoraInversa/", desc: "Càlcul d'imports nets/bruts per a autònom·es." },
        { name: "trackr", url: "https://meowrhino.github.io/trackr/", desc: "Gestor de projectes lleuger. Les dades es guarden en local — zero extracció de dades." },
        { group: "experiments de comunicació digital" },
        { name: "piuler", url: "https://meowrhino.github.io/piuler/", desc: "Twitter/4chan sense comptes ni usuaris. Missatgeria oberta, anònima i sense traça." },
        { name: "gridchat", url: "https://meowrhino.github.io/gridchat/", desc: "Experiment de comunicació digital." },
      ]},
    ],
  },

  es: {
    lang: "es",
    role: ["diseño web", "pedagogía digital"],
    side: [
      { title: "contacto", lines: [PERACAMPS, MAIL, "644 471 997", ["meowrhino.studio", "https://meowrhino.studio"], "@meowrhino"] },
      { title: "sobre mí", text: "Diseñador·a web con una mirada crítica hacia la tecnología. Construyo con el cliente y para el cliente: entendiendo sus necesidades, respetando su autonomía y pensando en su relación a largo plazo con aquello que gestiona digitalmente." },
      { title: "idiomas", rows: [["Catalán", "nativo"], ["Castellano", "nativo"], ["Inglés", "avanzado"], ["Francés", "intermedio"]] },
      { title: "intereses", list: ["recuperación de la agencia tecnológica", "creación de herramientas abiertas y libres", "pedagogía digital crítica", "reapropiación tecnológica", "espacios digitales aún por imaginar"] },
    ],
    main: [
      { title: "experiencia", items: [
        { title: "Diseño web freelance", org: "meowrhino.studio", url: "https://meowrhino.studio", dates: "2020 — act.",
          desc: "Webs hechas desde cero, entendiendo las necesidades del cliente y pensando en él como quien las tendrá que mantener. Código libre, abierto y personalizado, sin suscripciones innecesarias. 30 webs para artistas, colectivos y profesionales creativas, como:",
          links: [...WEBS, ["todas en meowrhino.studio/portfolio", "https://meowrhino.studio/portfolio"]] },
        { title: "Diseño UX/UI y Dirección Creativa", org: "Grupo MAYO", url: "https://grupomayo.com/", dates: "2021 — 2024",
          desc: "Maquetación de revistas y publicaciones, diseño de landings para eventos y cursos formativos. Redacción de briefings, boletines y comunicación visual digital." },
        { title: "Comunicación gráfica", org: "CC Can Felipa", dates: "2021 — 2024", desc: "Diseño gráfico para 3 exposiciones y publicación de cierre." },
        { title: "Diseño y comunicación", org: "Fundación Esplai", url: "https://fundacionesplai.org/", dates: "2024 — 2025", desc: "Diseño gráfico, gestión de blogs internos y copywriting." },
        { title: "Técnic·a digital", org: "Escola Massana", url: "https://www.escolamassana.cat/ca/", dates: "2019 — 2020", desc: "Asesoramiento en programación, soporte técnico y uso de herramientas en el taller de fabricación digital." },
        { title: "Integrante y diseñadore web", org: "Estructuras3000", url: "https://estructuras3000.com/", dates: "2023 — act.", desc: "Colectivo de creación y experimentación artística digital." },
      ]},
      { title: "formación", items: [
        { title: "Grado en Arte y Diseño", org: "Escola Massana (UAB)", url: MASSANA, dates: "2016 — 2021", desc: "Estética, práctica artística, diseño y pensamiento crítico contemporáneo." },
        { title: "Certificación de producción musical", org: "Microfusa", desc: "Producción musical con Ableton Live." },
        { title: "HTML, CSS, JS, UX/UI", org: "The Odin Project · UDEMY" },
      ]},
      { title: "proyectos propios", items: [
        { group: "herramientas de apoyo para el mantenimiento web" },
        { name: "imgToWeb", url: "https://meowrhino.github.io/imgToWeb/", desc: "Compresión de imágenes en el navegador, sin subir nada a ningún servidor." },
        { name: "videoToWeb", url: "https://meowrhino.github.io/videoToWeb/", desc: "Compresión de vídeo en el navegador, sin subir nada a ningún servidor." },
        { name: "colorFun", url: "https://meowrhino.github.io/colorFun/", desc: "Herramienta visual para la elección y experimentación de paletas de color." },
        { group: "herramientas de gestión para autónom·as" },
        { name: "generadorFactures", url: "https://meowrhino.github.io/generadorFactures/", desc: "Generación de facturas. Sin registro ni suscripción." },
        { name: "calculadoraInversa", url: "https://meowrhino.github.io/calculadoraInversa/", desc: "Cálculo de importes netos/brutos para autónom·as." },
        { name: "trackr", url: "https://meowrhino.github.io/trackr/", desc: "Gestor de proyectos ligero. Los datos se guardan en local — cero extracción de datos." },
        { group: "experimentos de comunicación digital" },
        { name: "piuler", url: "https://meowrhino.github.io/piuler/", desc: "Twitter/4chan sin cuentas ni usuarios. Mensajería abierta, anónima y sin rastro." },
        { name: "gridchat", url: "https://meowrhino.github.io/gridchat/", desc: "Experimento de comunicación digital." },
      ]},
    ],
  },

  en: {
    lang: "en",
    role: ["web design", "digital pedagogy"],
    side: [
      { title: "contact", lines: [PERACAMPS, MAIL, "+34 644 471 997", ["meowrhino.studio", "https://meowrhino.studio/en"], "@meowrhino"] },
      { title: "about", text: "Web designer with a critical eye on technology. I build with the client and for the client: understanding their needs, respecting their autonomy and thinking about their long-term relationship with whatever they manage digitally." },
      { title: "languages", rows: [["Catalan", "native"], ["Spanish", "native"], ["English", "advanced"], ["French", "intermediate"]] },
      { title: "interests", list: ["reclaiming technological agency", "building open and free tools", "critical digital pedagogy", "technological reappropriation", "digital spaces yet to be imagined"] },
    ],
    main: [
      { title: "experience", items: [
        { title: "Freelance web design", org: "meowrhino.studio", url: "https://meowrhino.studio/en", dates: "2020 — present",
          desc: "Websites built from scratch, understanding the client's needs and thinking of them as the person who'll have to maintain it. Free, open, custom code. No unnecessary subscriptions. 30 websites for artists, collectives and creative professionals, such as:",
          links: [...WEBS, ["all at meowrhino.studio/en/portfolio", "https://meowrhino.studio/en/portfolio"]] },
        { title: "UX/UI Design & Creative Direction", org: "Grupo MAYO", url: "https://grupomayo.com/", dates: "2021 — 2024",
          desc: "Layout of magazines and publications, landing-page design for events and training courses. Writing briefs, newsletters and digital visual communication." },
        { title: "Graphic communication", org: "CC Can Felipa", dates: "2021 — 2024", desc: "Graphic design for 3 exhibitions and the closing publication." },
        { title: "Design & communication", org: "Fundación Esplai", url: "https://fundacionesplai.org/", dates: "2024 — 2025", desc: "Graphic design, internal blog management and copywriting." },
        { title: "Digital technician", org: "Escola Massana", url: "https://www.escolamassana.cat/ca/", dates: "2019 — 2020", desc: "Programming advice, tech support and tool use at the digital fabrication workshop." },
        { title: "Member & web designer", org: "Estructuras3000", url: "https://estructuras3000.com/", dates: "2023 — present", desc: "Collective for digital artistic creation and experimentation." },
      ]},
      { title: "education", items: [
        { title: "BA in Art and Design", org: "Escola Massana (UAB)", url: MASSANA, dates: "2016 — 2021", desc: "Aesthetics, artistic practice, design and contemporary critical thought." },
        { title: "Music Production Certificate", org: "Microfusa", desc: "Music production with Ableton Live." },
        { title: "HTML, CSS, JS, UX/UI", org: "The Odin Project · UDEMY" },
      ]},
      { title: "personal projects", items: [
        { group: "support tools for web maintenance" },
        { name: "imgToWeb", url: "https://meowrhino.github.io/imgToWeb/", desc: "Image compression in the browser, nothing uploaded to any server." },
        { name: "videoToWeb", url: "https://meowrhino.github.io/videoToWeb/", desc: "Video compression in the browser, nothing uploaded to any server." },
        { name: "colorFun", url: "https://meowrhino.github.io/colorFun/", desc: "Visual tool for picking and experimenting with colour palettes." },
        { group: "management tools for freelancers" },
        { name: "generadorFactures", url: "https://meowrhino.github.io/generadorFactures/", desc: "Invoice generator. No sign-up, no subscription." },
        { name: "calculadoraInversa", url: "https://meowrhino.github.io/calculadoraInversa/", desc: "Net/gross amount calculator for freelancers." },
        { name: "trackr", url: "https://meowrhino.github.io/trackr/", desc: "Lightweight project manager. Data stored locally — zero data extraction." },
        { group: "digital communication experiments" },
        { name: "piuler", url: "https://meowrhino.github.io/piuler/", desc: "Twitter/4chan with no accounts or users. Open, anonymous, trace-free messaging." },
        { name: "gridchat", url: "https://meowrhino.github.io/gridchat/", desc: "A digital communication experiment." },
      ]},
    ],
  },

  // Para el concurso de Operador/a Gràfic/a de 3Cat (diciembre de 2026): lo
  // mismo, contado desde lo que pide el puesto (plantillas con llibre d'estil,
  // automatización, color, imagen y vídeo, 3D, ortotipografía).
  "3cat": {
    lang: "ca",
    role: ["disseny gràfic", "web", "automatització"],
    side: [
      { title: "contacte", lines: [PERACAMPS, MAIL, "644 471 997", ["meowrhino.studio", "https://meowrhino.studio/ca"], "@meowrhino"] },
      { title: "sobre mi", text: "Dissenyador·a gràfic·a i web. Creo sistemes gràfics coherents amb un llibre d'estil i n'automatitzo la producció amb codi, perquè cada peça nova surti d'una plantilla i no de zero. Cuido el detall tipogràfic i la correcció dels textos en català, castellà i anglès." },
      { title: "competències", list: ["plantilles i sistemes gràfics", "llibre d'estil i coherència visual", "automatització amb HTML, CSS i JavaScript", "teoria del color i composició", "formats i còdecs d'imatge i vídeo", "3D bàsic", "ortotipografia i correcció de textos"] },
      { title: "idiomes", rows: [["Català", "natiu"], ["Castellà", "natiu"], ["Anglès", "avançat"], ["Francès", "intermedi"]] },
    ],
    main: [
      { title: "experiència", items: [
        { title: "Disseny gràfic i web", org: "meowrhino.studio", url: "https://meowrhino.studio/ca", dates: "2020 — ara",
          desc: "Estudi propi. 30 webs a mida per a artistes, col·lectius i petites marques. Cada projecte parteix d'un sistema visual propi (color, tipografia, composició) que es tradueix en plantilles reutilitzables, perquè la clientela n'actualitzi el contingut sense tocar el disseny. Codi lliure, sense subscripcions.",
          links: [...WEBS, ["totes a meowrhino.studio/ca/portfolio", "https://meowrhino.studio/ca/portfolio"]] },
        { title: "Disseny UX/UI i Direcció Creativa", org: "Grup MAYO", url: "https://grupomayo.com/", dates: "2021 — 2024",
          desc: "Maquetació de revistes i publicacions, disseny de landings per a esdeveniments i cursos formatius. Redacció de brífings, butlletins i comunicació visual digital." },
        { title: "Comunicació gràfica", org: "CC Can Felipa", dates: "2021 — 2024", desc: "Disseny gràfic per a 3 exposicions i publicació de tancament." },
        { title: "Disseny i comunicació", org: "Fundació Esplai", url: "https://fundacionesplai.org/", dates: "2024 — 2025", desc: "Disseny gràfic, gestió de blogs interns i copywriting." },
        { title: "Tècnic·a digital", org: "Escola Massana", url: "https://www.escolamassana.cat/ca/", dates: "2019 — 2020", desc: "Assessorament en programació, suport tècnic i ús d'eines al taller de fabricació digital." },
        { title: "Integrant i dissenyadore web", org: "Estructuras3000", url: "https://estructuras3000.com/", dates: "2023 — ara", desc: "Col·lectiu de creació i experimentació artística digital." },
      ]},
      { title: "formació", items: [
        { title: "Grau en Art i Disseny", org: "Escola Massana (UAB)", url: MASSANA, dates: "2016 — 2021", desc: "Estètica, pràctica artística, disseny i pensament crític contemporani." },
        { title: "HTML, CSS, JS, UX/UI", org: "The Odin Project · UDEMY" },
        { title: "Certificació de producció musical", org: "Microfusa", desc: "Producció musical amb Ableton Live." },
      ]},
      { title: "eines pròpies", items: [
        { group: "producció gràfica automatitzada" },
        { name: "og-generator", desc: "Genera les imatges de xarxes de l'estudi (1200×630) en canvas, amb la tipografia i els colors de la marca: es tria el tema i en surt la peça." },
        { name: "posts", url: "https://github.com/meowrhino/posts", desc: "Plantilla per compondre posts de xarxes amb gravacions de pantalla sobre un fons de marca." },
        { group: "imatge, vídeo i color" },
        { name: "imgToWeb / videoToWeb", url: "https://meowrhino.github.io/imgToWeb/", desc: "Compressió d'imatge i vídeo al navegador, sense pujar res a cap servidor." },
        { name: "colorFun", url: "https://meowrhino.github.io/colorFun/", desc: "Eina visual per triar i provar paletes de color." },
        { name: "3d.meowrhino.studio", url: "https://3d.meowrhino.studio", desc: "Editor 3D al navegador per modelar i compondre escenes (en desenvolupament)." },
      ]},
    ],
  },
};
