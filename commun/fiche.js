/* Commun à toutes les fiches : en-tête du site, fil d'Ariane, sommaire et formules. */
(function () {
  const importee = "importee" in document.currentScript.dataset;   // page faite sans le modèle, ouverte par lecteur.html
  const racine = new URL("../", document.currentScript.src);   // adresse de l'accueil du site
  const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const code = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const el = (b, o, ...x) => { const e = Object.assign(document.createElement(b), o); e.append(...x); return e; };
  if (!importee) document.head.append(el("link", { rel: "stylesheet", href: KATEX + "katex.min.css" }));

  if (![...document.querySelectorAll("link[rel=stylesheet]")].some(l => l.href === racine + "commun/fiche.css"))
    document.head.append(el("link", { rel: "stylesheet", href: racine + "commun/fiche.css" }));

  function habiller() {
    const SITE = window.SITE;
    let main = document.querySelector("main");
    if (importee || !main) {   // toute la page devient le contenu
      if (main) { const d = el("div", { className: main.className, id: main.id }); d.append(...main.childNodes); main.replaceWith(d); }
      main = el("main"); main.append(...document.body.childNodes); document.body.append(main);
    }
    if (importee) document.documentElement.classList.add("importee");
    const page = new URL(document.baseURI);
    // Matière et type : lus dans l'adresse de la page (Matière/Type/fichier.html)
    const fil = el("div", {}, el("a", { href: racine }, "Accueil"));
    if (page.origin === racine.origin && page.pathname.startsWith(racine.pathname)) {
      const [matiere, type] = decodeURIComponent(page.pathname.slice(racine.pathname.length)).split("/").slice(0, -1);
      if (matiere && matiere !== "commun") fil.append(" / ", el("a", { href: racine + "#/matiere/" + code(matiere) }, matiere));
      if (matiere && type) fil.append(" / " + type);
    }
    document.body.prepend(
      el("div", { className: "site-haut", role: "banner" }, el("a", { className: "site-marque", href: racine }, SITE.nom), el("span", { className: "site-sous" }, SITE.sousTitre)),
      el("div", { className: "site-fil", role: "navigation", ariaLabel: "Fil d'Ariane" }, fil));
    // Sommaire : construit avec les titres <h2>
    const cadre = el("div", { className: "cadre" });
    main.before(cadre);
    const titres = [...main.querySelectorAll("h2")];
    if (titres.length > 1 && !(importee && main.querySelector("nav"))) {
      const s = el("div", { className: "sommaire", role: "navigation", ariaLabel: "Sommaire" }, el("b", {}, "Sommaire"));
      for (const h of titres) { h.id = h.id || code(h.textContent); s.append(el("a", { href: "#" + h.id }, h.textContent)); }
      cadre.append(s);
    }
    cadre.append(main);
    document.body.append(el("div", { className: "site-pied", role: "contentinfo" }, el("div", {}, SITE.pied)));
  }
  const charger = src => new Promise((ok, non) => document.head.append(el("script", { src, onload: ok, onerror: non })));
  async function formules() {
    await charger(KATEX + "katex.min.js");
    await charger(KATEX + "contrib/auto-render.min.js");
    renderMathInElement(document.body, {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
      macros: { "\\tension": "\\htmlClass{tension}{#1}", "\\courant": "\\htmlClass{courant}{#1}", "\\chute": "\\htmlClass{chute}{#1}" },
      trust: true, strict: false, throwOnError: false
    });
  }
  // Page importée : les liens internes restent dans la page, et un texte devenu illisible reprend une couleur lisible
  function adapter() {
    document.addEventListener("click", e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      e.preventDefault();
      const id = decodeURIComponent(a.getAttribute("href").slice(1)), c = document.getElementById(id);
      c ? c.scrollIntoView() : scrollTo(0, 0);
    });
    const lire = c => { const m = c.match(/^rgba?\(([^)]+)\)$/); return m && m[1].split(/[ ,/]+/).map(Number); };
    const lum = c => { const [r, v, b] = c.map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * v + .0722 * b; };
    const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const fond = e => { for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== "none") return null; const c = lire(s.backgroundColor); if (!c) return null; if (c[3] === undefined || c[3] > .5) return c; } return [255, 255, 255]; };
    for (const e of document.querySelectorAll("main *")) {
      if (e.closest("svg,canvas") || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
      const c = lire(getComputedStyle(e).color), f = c && fond(e);
      if (f && contraste(c, f) < 3) e.style.setProperty("color", lum(f) > .3 ? "var(--encre)" : "#fff", "important");
    }
  }
  async function demarrer() {
    if (!window.SITE) await charger(racine + "commun/reglages.js");
    habiller();
    if (importee) adapter(); else formules().catch(() => {});
  }
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", demarrer) : demarrer();
  // À l'impression, les corrections s'ouvrent
  addEventListener("beforeprint", () => document.querySelectorAll("details").forEach(d => { d.open = true; }));
})();
