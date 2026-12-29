/* Commun à toutes les fiches : en-tête du site, fil d'Ariane, sommaire et formules. */
(function () {
  const NOM = "Pile ou Phase";
  const racine = new URL("../", document.currentScript.src);   // adresse de l'accueil du site
  const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const code = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const el = (b, o, ...x) => { const e = Object.assign(document.createElement(b), o); e.append(...x); return e; };
  const css = document.head.appendChild(el("link", { rel: "stylesheet", href: KATEX + "katex.min.css" }));

  function habiller() {
    const main = document.querySelector("main");
    if (!main) return;
    // Matière et type : lus dans l'adresse de la page (Matière/Type/fichier.html)
    const fil = el("div", {}, el("a", { href: racine }, "Accueil"));
    if (location.origin === racine.origin && location.pathname.startsWith(racine.pathname)) {
      const [matiere, type] = decodeURIComponent(location.pathname.slice(racine.pathname.length)).split("/").slice(0, -1);
      if (matiere && matiere !== "commun") fil.append(" / ", el("a", { href: racine + "#/matiere/" + code(matiere) }, matiere));
      if (matiere && type) fil.append(" / " + type);
    }
    document.body.prepend(
      el("header", { className: "site-haut" }, el("a", { className: "site-marque", href: racine }, NOM), el("span", { className: "site-sous" }, "génie électrique")),
      el("nav", { className: "site-fil", ariaLabel: "Fil d'Ariane" }, fil));
    // Sommaire : construit avec les titres <h2>
    const cadre = el("div", { className: "cadre" });
    main.before(cadre);
    const titres = [...main.querySelectorAll("h2")];
    if (titres.length > 1) {
      const s = el("nav", { className: "sommaire", ariaLabel: "Sommaire" }, el("b", {}, "Sommaire"));
      for (const h of titres) { h.id = h.id || code(h.textContent); s.append(el("a", { href: "#" + h.id }, h.textContent)); }
      cadre.append(s);
    }
    cadre.append(main);
    document.body.append(el("footer", { className: "site-pied" }, el("div", {}, "Consultation libre. Reproduction interdite sans mon accord.")));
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
  function demarrer() { habiller(); formules().catch(() => {}); }
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", demarrer) : demarrer();
  // À l'impression, les corrections s'ouvrent
  addEventListener("beforeprint", () => document.querySelectorAll("details").forEach(d => { d.open = true; }));
})();
