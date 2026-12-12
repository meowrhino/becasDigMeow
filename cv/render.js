// Pinta la versión de data.js que pide ?v= (ca por defecto).

(() => {
  const clave = new URLSearchParams(location.search).get("v") || "ca";
  const cv = window.CV[clave] || window.CV.ca;
  document.documentElement.lang = cv.lang;
  document.title = `manu latour — cv (${clave})`;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const enlace = (text, url, cls) => {
    const a = el(url ? "a" : "span", cls, text);
    if (url) a.href = url;
    return a;
  };

  document.getElementById("role").textContent = cv.role.join(" · ");

  // izquierda
  const side = document.getElementById("side");
  for (const b of cv.side) {
    const block = el("div", "side-block");
    block.append(el("h2", null, b.title));
    if (b.lines) {
      const p = el("p", "lines");
      b.lines.forEach((l, i) => {
        if (i) p.append(el("br"));
        if (Array.isArray(l)) p.append(enlace(l[0], l[1]));
        else if (l.startsWith("@")) p.append(enlace(l, "https://instagram.com/" + l.slice(1)));
        else p.append(document.createTextNode(l));
      });
      block.append(p);
    }
    if (b.text) block.append(el("p", null, b.text));
    if (b.rows) {
      const g = el("div", "rows");
      for (const [k, v] of b.rows) g.append(el("span", null, k), el("span", null, v));
      block.append(g);
    }
    if (b.list) {
      const ul = el("ul", "arrows");
      for (const li of b.list) ul.append(el("li", null, li));
      block.append(ul);
    }
    side.append(block);
  }

  // derecha
  const main = document.getElementById("main");
  for (const s of cv.main) {
    const sec = el("section");
    sec.append(el("h2", null, s.title));
    for (const it of s.items) {
      if (it.group) { sec.append(el("p", "group", it.group)); continue; }
      if (it.name) {
        const p = el("div", "proj");
        p.append(enlace(it.name, it.url, "proj-name" + (it.url ? "" : " nolink")));
        if (it.desc) p.append(el("div", null, it.desc));
        sec.append(p);
        continue;
      }
      const e = el("div", "entry");
      const head = el("div", "entry-head");
      const t = el("div", "entry-title", it.title);
      if (it.org) t.append(el("span", "sep", "—"), enlace(it.org, it.url, "org"));
      head.append(t);
      if (it.dates) head.append(el("span", "dates", it.dates));
      e.append(head);
      if (it.desc) e.append(el("div", "entry-desc", it.desc));
      if (it.links) {
        const l = el("div", "links");
        for (const [txt, url] of it.links) l.append(enlace(txt, url));
        e.append(l);
      }
      sec.append(e);
    }
    main.append(sec);
  }
})();
