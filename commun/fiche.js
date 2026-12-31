/* Commun à toutes les fiches : en-tête du site, fil d'Ariane, sommaire et formules. */
(function () {
  const importee = "importee" in document.currentScript.dataset;   // page faite sans le modèle, ouverte par lecteur.html
  const racine = new URL("../", document.currentScript.src);   // adresse de l'accueil du site
  const KATEX = racine + "commun/katex/";   // moteur des formules, version 0.16.11
  const code = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const el = (b, o, ...x) => { const e = Object.assign(document.createElement(b), o); e.append(...x); return e; };
  try { if (localStorage.getItem("theme") === "sombre") document.documentElement.dataset.theme = "sombre"; } catch {}
  if (!importee) document.head.append(el("link", { rel: "stylesheet", href: KATEX + "katex.min.css" }));

  if (![...document.querySelectorAll("link[rel=stylesheet]")].some(l => l.href === racine + "commun/fiche.css"))
    document.head.append(el("link", { rel: "stylesheet", href: racine + "commun/fiche.css" }));

  // Tout est demandé en même temps, et exécuté dans l'ordre
  const charger = src => new Promise((ok, non) => document.head.append(el("script", { src, async: false, onload: ok, onerror: non })));
  const socle = [window.SITE ? null : charger(racine + "commun/reglages.js"), window.enTete ? null : charger(racine + "commun/entete.js")];
  const katex = importee ? null : Promise.all([charger(KATEX + "katex.min.js"), charger(KATEX + "auto-render.min.js")]);
  if (katex) katex.catch(() => {});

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
      if (matiere && matiere !== "commun" && matiere !== "outils") fil.append(" / ", el("a", { href: racine + "#/matiere/" + code(matiere) }, matiere));
      if (matiere && type && matiere !== "outils") fil.append(" / " + type);
    }
    const outil = document.documentElement.classList.contains("outil");
    document.body.prepend(
      enTete(SITE, racine),
      el("div", { className: "site-fil", role: "navigation", ariaLabel: "Fil d'Ariane" }, fil));
    for (const t of document.querySelectorAll("table.stack")) for (const l of t.tBodies[0].rows) [...l.cells].forEach((c, i) => { c.dataset.l = t.rows[0].cells[i].textContent; });
    // Sommaire : construit avec les titres <h2>
    const cadre = el("div", { className: "cadre" });
    main.before(cadre);
    const titres = [...main.querySelectorAll("h2")];
    if (window.ancres) ancres([...main.querySelectorAll("h2,h3")]);
    if (titres.length > 1 && !(importee && main.querySelector("nav"))) {
      const s = el("div", { className: "sommaire", role: "navigation", ariaLabel: "Sommaire" }, el("b", {}, "Sommaire"));
      for (const h of titres) { h.id = h.id || code(h.textContent); s.append(el("a", { href: "#" + h.id }, h.textContent)); }
      if (!outil) cadre.append(s);
      if (!importee && !outil) suivre(s, titres);
    }
    cadre.append(main);
    if (!importee && !outil) placer(SITE, main, decodeURIComponent(page.pathname.slice(racine.pathname.length)));
    document.body.append(el("div", { className: "site-pied", role: "contentinfo" }, el("div", {}, SITE.pied)));
  }
  // Outils interactifs : une place vide à la fin de la section choisie dans reglages.js, remplie par outils()
  const places = [];
  function placer(SITE, main, chemin) {
    const c = code(chemin), titres = [...main.querySelectorAll(":scope > h2, :scope > h3")];
    for (const o of SITE.outils || []) {
      if (!o.apres || !(c + "-").startsWith(code(o.cours) + "-")) continue;
      const i = titres.findIndex(h => code(h.textContent) === code(o.apres));
      if (i < 0) console.warn("Outil sans section : " + o.fichier + ", « " + o.apres + " »");
      const s = el("section", { className: "outil-ici" }), suite = (i >= 0 && titres[i + 1]) || main.querySelector(":scope > .suite");
      suite ? suite.before(s) : main.append(s);
      places.push([o, s]);
    }
  }
  async function outils(pret) {
    if (!places.length) return;
    document.head.append(el("link", { rel: "stylesheet", href: racine + "commun/outils.css" }));
    await charger(racine + "commun/outils.js");
    await Promise.all(places.map(async ([o, s]) => {
      try {
        const r = await fetch(racine + "outils/" + o.fichier);
        if (!r.ok) throw r.status;
        const d = new DOMParser().parseFromString(await r.text(), "text/html"), t = (nom, x, html) => { const e = el(nom, x || {}); e.innerHTML = html; return e; };
        const hote = el("div"), modele = d.querySelector(".modele"), titre = modele.querySelector("h2");
        s.append(t("h3", {}, "À manipuler : " + (o.nom || d.querySelector("h1").innerHTML)), t("p", {}, o.texte || d.querySelector(".chapeau").innerHTML), hote);
        titre.remove();
        s.append(t("details", {}, "<summary>" + titre.innerHTML + "</summary>" + modele.innerHTML));
        new Function("Outil", d.querySelector("body script:not([src])").textContent)(Outil.dans({ hote, fixe: o.fixe, depart: o.depart }));
        pret.then(() => window.renderMathInElement && rendre(s));
      } catch (e) { console.warn("Outil non chargé : " + o.fichier, e); s.remove(); }
    }));
  }
  // Avancement dans la page, section en cours, et dernier cours ouvert (gardé dans ce navigateur, pour « Reprendre »)
  function suivre(s, titres) {
    const barre = el("div", { className: "site-avance", ariaHidden: "true" }), liens = [...s.querySelectorAll(":scope > a")];
    document.body.append(barre);
    let attente = 0;
    const maj = () => {
      attente = 0;
      const total = document.documentElement.scrollHeight - innerHeight, part = total > 0 ? Math.min(1, scrollY / total) : 0;
      barre.style.transform = `scaleX(${part})`;
      let n = -1;
      titres.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .3) n = i; });
      liens.forEach((a, i) => i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
      try { localStorage.setItem("reprendre", JSON.stringify({ titre: document.title, lien: location.pathname, part: Math.round(part * 100) })); } catch {}
    };
    addEventListener("scroll", () => { attente = attente || requestAnimationFrame(maj); }, { passive: true });
    maj();
  }
  async function formules() {
    await katex;
    rendre(document.body);
  }
  function rendre(e) {
    renderMathInElement(e, {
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
  // Arrivée sur une section : on s'y remet quand les formules et les outils ont décalé la page, sauf si la lecture a commencé.
  // Depuis la recherche (« ?mot=… »), les mots cherchés sont surlignés.
  let lecture = false;
  for (const e of ["wheel", "touchstart", "keydown", "mousedown"]) addEventListener(e, () => { lecture = true; }, { once: true, passive: true });
  let premier = null;
  function viser() {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch {}
    const section = id && document.getElementById(id);
    if (lecture || !(section || premier)) return;
    if (section) section.scrollIntoView({ behavior: "instant" });
    if (premier && (!section || premier.getBoundingClientRect().bottom > innerHeight * .8)) premier.scrollIntoView({ behavior: "instant", block: "center" });
  }
  async function motsCherches() {
    const adresse = new URL(location.href), mot = adresse.searchParams.get("mot");
    if (!mot) return;
    try {
      if (!window.Recherche) await charger(racine + "commun/recherche.js");
      const id = decodeURIComponent(location.hash.slice(1));
      premier = Recherche.surligner(id && document.getElementById(id), mot, document.querySelector("main"));
      for (let d = premier && premier.closest("details:not([open])"); d; d = d.parentElement.closest("details:not([open])")) d.open = true;
    } catch (e) { console.warn("Mots non surlignés", e); }
    adresse.searchParams.delete("mot");
    history.replaceState(history.state, "", adresse);
  }
  // Bas de page : document précédent et suivant de la même matière, d'après les fichiers réellement en ligne
  async function voisins() {
    const page = new URL(location.href), main = document.querySelector("main");
    if (page.origin !== racine.origin || !page.pathname.startsWith(racine.pathname)) return;
    const chemin = decodeURIComponent(page.pathname.slice(racine.pathname.length)).normalize("NFC"), dossier = chemin.slice(0, chemin.lastIndexOf("/") + 1);
    if (!dossier || /^(commun|outils)\//.test(dossier)) return;
    const r = await fetch(racine + "commun/liste.json", { cache: "no-cache" });
    if (!r.ok) return;
    const genre = p => p.slice(dossier.length).split(" - ")[0], titres = new Map();
    try { for (const [p, , t] of JSON.parse(localStorage.getItem("liste")).f) titres.set(p.normalize("NFC"), t); } catch {}
    const ancien = main.querySelector(".suite"), nom = a => decodeURIComponent(new URL(a.href).pathname.slice(racine.pathname.length)).normalize("NFC");
    if (ancien) for (const a of ancien.querySelectorAll("a[href]")) titres.set(nom(a), titres.get(nom(a)) || a.textContent.replace(/[←→]/g, "").trim());
    const caches = (window.SITE.masquer || []).map(m => typeof m === "string" ? m : m[0]);
    const freres = (await r.json()).fichiers.map(p => p.replace(/^\//, "").normalize("NFC"))
      .filter(p => p.startsWith(dossier) && !p.slice(dossier.length).includes("/") && /\.html?$/i.test(p) && genre(p) === genre(chemin) && !caches.includes(p))
      .sort(new Intl.Collator("fr", { numeric: true }).compare);
    const i = freres.indexOf(chemin);
    if (i < 0) return;
    const lien = (p, avant, apres) => el("a", { href: racine + p.split("/").map(encodeURIComponent).join("/") }, avant + (titres.get(p) || p.slice(dossier.length).replace(/\.[^.]+$/, "").replace(/^.*? - (\d+ )?/, "")) + apres);
    const bas = el("div", { className: "suite" });
    if (freres[i - 1]) bas.append(lien(freres[i - 1], "← ", ""));
    if (freres[i + 1]) { const a = lien(freres[i + 1], "", " →"); a.style.marginLeft = "auto"; bas.append(a); }
    if (ancien) ancien.remove();
    if (bas.childNodes.length) main.append(bas);
  }
  async function demarrer() {
    await Promise.all(socle);
    habiller();
    if (!importee) voisins().catch(() => {});
    viser();
    const pret = importee ? Promise.resolve(adapter()) : formules().catch(() => {});
    const poses = importee ? null : outils(pret);
    await pret; await motsCherches(); viser();
    await poses; viser();
    if (document.fonts) document.fonts.ready.then(viser);
  }
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", demarrer) : demarrer();
  // À l'impression, les corrections s'ouvrent
  addEventListener("beforeprint", () => document.querySelectorAll("details").forEach(d => { d.open = true; }));
})();
