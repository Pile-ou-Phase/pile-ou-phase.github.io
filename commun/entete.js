/* En-tête commun (accueil, cours, outils) : logo, liens, thème clair ou sombre. */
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
  // Recherche dans l'en-tête de chaque page. Sur l'accueil, accueil.js affiche les résultats pendant la frappe ; ailleurs, Entrée y mène.
  const CHAMP = `<form class="recherche" role="search"><input id="q" type="search" aria-label="Rechercher une notion dans les cours" placeholder="Rechercher une notion" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></form>`;
  addEventListener("keydown", e => {   // touche « / » : aller à la recherche
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,textarea,select,[contenteditable]")) return;
    const q = document.getElementById("q");
    if (q) { e.preventDefault(); q.focus(); q.select(); }
  });
  window.enTete = (SITE, racine) => {
    const h = document.createElement("div");
    h.className = "site-haut"; h.setAttribute("role", "banner");
    h.innerHTML = `<a class="site-marque" href="${racine}">${PIECE}<span>${SITE.nom}</span></a>${CHAMP}<div class="site-liens"><a href="${racine}#/matieres">Cours</a><a href="${racine}#/index">Index</a><button type="button" class="site-theme"></button></div>`;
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
    h.querySelector("form").addEventListener("submit", e => {
      e.preventDefault();
      const q = h.querySelector("#q"), v = q.value.trim();
      if (window.banc) q.blur(); else if (v) location.href = racine + "#/recherche/" + encodeURIComponent(v);
    });
    // Copie du site pour le lire sans réseau (sw.js, à la racine)
    const base = new URL(racine);
    if (navigator.serviceWorker && base.origin === location.origin) navigator.serviceWorker.register(new URL("sw.js", base)).catch(() => {});
    try { compter(SITE, base); } catch {}
    return h;
  };
  // Visites : une par page. L'accueil change de vue sans changer de page, chaque vue y est donc comptée à part.
  // Les mots cherchés ne sont jamais envoyés. Si le compteur est bloqué ou en panne, le site marche pareil.
  function compter(SITE, base) {
    if (!SITE.compteur || base.origin !== location.origin) return;
    const page = new URL(document.baseURI).pathname, accueil = page === base.pathname || page === base.pathname + "index.html";
    const lire = () => {
      if (!accueil) { try { return decodeURIComponent(page); } catch { return page; } }
      const [, vue, arg] = location.hash.split("/");
      return base.pathname + (vue === "matiere" || vue === "type" ? "#/" + vue + "/" + (arg || "") : vue === "recherche" || vue === "index" ? "#/" + vue : "");
    };
    const dehors = document.referrer && !document.referrer.startsWith(location.origin + "/") ? document.referrer : "";
    let dernier;
    const envoyer = () => {
      const path = lire();
      if (path === dernier) return;
      const title = path.endsWith("#/recherche") ? "Recherche" : document.title;
      try { window.goatcounter.count({ path, title, referrer: dernier === undefined ? dehors : "" }); } catch {}
      dernier = path;
    };
    window.goatcounter = { no_onload: true, no_events: true, endpoint: SITE.compteur };
    const s = document.createElement("script");
    s.async = true; s.src = new URL("commun/compteur.js", base);
    s.onload = () => {
      const g = window.goatcounter, donnees = g.get_data;
      g.get_data = v => ({ ...donnees(v), q: "" });   // sans la fin de l'adresse, qui contient le mot cherché (?mot=…)
      const debut = () => {
        if (document.visibilityState !== "visible") return document.addEventListener("visibilitychange", debut, { once: true });
        envoyer();
        if (accueil) addEventListener("hashchange", () => setTimeout(envoyer));   // après le changement de titre
      };
      if (document.readyState === "complete") setTimeout(debut); else addEventListener("load", () => setTimeout(debut));
    };
    document.head.append(s);
  }
  // Adresse de chaque section d'un cours (Cours.html#nom-du-titre), la même pour le cours et pour la recherche
  window.ancres = titres => {
    const pris = new Set(titres.map(h => h.id).filter(Boolean));
    for (const h of titres) {
      if (h.id) continue;
      const base = h.textContent.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
      let id = base;
      for (let n = 2; pris.has(id); n++) id = base + "-" + n;
      pris.add(id); h.id = id;
    }
  };
  window.outilsDuCours = () => [];   // encore appelée par les anciennes pages gardées en mémoire par un navigateur
})();
