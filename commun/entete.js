/* En-tête commun (accueil, cours, outils) : logo, liens, thème clair ou sombre, et choix des outils liés à un cours. */
(function () {
  const PIECE = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#1f8ae5"/><path d="M24 2v44M6 24h6M12 15v18M18 20v8M18 24h6" fill="none" stroke="#0a0f2c" stroke-width="2.6" stroke-linecap="round"/><path d="M25.500 24c2.500-12 7-12 9 0s6.500 12 9 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
  const LUNE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 1 1 9.500 4A7 7 0 0 0 20 14.500Z"/></svg>`;
  const SOLEIL = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.500"/><path d="M12 1.500v2.500M12 20v2.500M1.500 12h2.500M20 12h2.500M4.600 4.600l1.800 1.800M17.600 17.600l1.800 1.800M4.600 19.400l1.800-1.800M17.600 6.400l1.800-1.800"/></svg>`;
  const html = document.documentElement;
  try { if (localStorage.getItem("theme") === "sombre") html.dataset.theme = "sombre"; } catch {}
  if (!document.querySelector("link[rel~=icon]")) {
    const l = document.createElement("link");
    l.rel = "icon"; l.href = "data:image/svg+xml," + encodeURIComponent(PIECE.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
    document.head.append(l);
  }
  window.enTete = (SITE, racine, milieu = "") => {
    const h = document.createElement("div");
    h.className = "site-haut"; h.setAttribute("role", "banner");
    h.innerHTML = `<a class="site-marque" href="${racine}">${PIECE}<span>${SITE.nom}</span></a>${milieu}<div class="site-liens"><a href="${racine}#/matieres">Cours</a><a href="${racine}#/outils">Outils</a><button type="button" class="site-theme"></button></div>`;
    const b = h.querySelector("button"), maj = () => {
      const s = html.dataset.theme === "sombre";
      b.innerHTML = s ? SOLEIL : LUNE;
      b.setAttribute("aria-label", s ? "Passer au thème clair" : "Passer au thème sombre"); b.title = b.getAttribute("aria-label");
    };
    b.addEventListener("click", () => {
      if (html.dataset.theme === "sombre") delete html.dataset.theme; else html.dataset.theme = "sombre";
      try { localStorage.setItem("theme", html.dataset.theme || "clair"); } catch {}
      maj();
    });
    maj();
    return h;
  };
  // Outils proposés pour une matière (et un fichier de cours, s'il est donné)
  const net = s => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  window.outilsDuCours = (SITE, matiere, fichier) => (SITE.outils || []).filter(o => o.cours.some(c => {
    const [m, ...mots] = c.split("|").map(net);
    return m === net(matiere) && (!fichier || !mots.length || mots.some(x => new RegExp("(^|[^a-z])" + x).test(net(fichier))));
  }));
})();
