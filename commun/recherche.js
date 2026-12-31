/* Recherche dans le contenu des cours. Chaque page du site est lue toute seule, découpée par titres (h2, h3) et gardée
   dans ce navigateur ; une page ajoutée ou modifiée sur GitHub est relue automatiquement. Rien à remplir à la main.
   Seul réglage : les mots équivalents (« MLI » et « PWM »), dans reglages.js. */
(function () {
  const FORME = 1;   // à augmenter si le découpage change : toutes les pages sont alors relues
  const GREC = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω" };
  const SIGNES = { cdot: "·", times: "×", le: "≤", leq: "≤", ge: "≥", geq: "≥", simeq: "≃", approx: "≈", infty: "∞", pm: "±", partial: "∂", nabla: "∇", int: "∫", sum: "Σ", to: "→", neq: "≠", ne: "≠", ll: "≪", gg: "≫", equiv: "≡", ell: "ℓ", dots: "…", cdots: "…", in: "∈", wedge: "∧" };
  const net = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/_/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  /* ---------- Lecture d'une page ---------- */
  // Formule écrite en LaTeX : version lisible en simple texte (« \tension{V_1} » devient « V1 »)
  function clair(f) {
    if (/\\begin/.test(f)) return "…";
    f = f.replace(/\\(?:left|right|big|Big|displaystyle|quad|qquad|[,;:! ])/g, " ");
    for (let avant; avant !== f;) {
      avant = f;
      f = f.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "$1/$2").replace(/\\sqrt\s*\{([^{}]*)\}/g, "√$1").replace(/\\[dt]?frac\s*(\d)\s*(\d)/g, "$1/$2").replace(/\\sqrt\s*(\w)/g, "√$1")
        .replace(/\\(?:tension|courant|chute|text|mathrm|mathbf|mathcal|vec|underline|overline|overrightarrow|bar|hat|dot|ddot)\s*\{([^{}]*)\}/g, "$1").replace(/[_^]\{([^{}]*)\}/g, "$1");
    }
    f = f.replace(/\\([A-Za-z]+)/g, (m, c) => GREC[c] || SIGNES[c] || (/^(cos|sin|tan|ln|log|exp|det|max|min)$/.test(c) ? c + " " : "")).replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/[\\{}_^&]/g, "").replace(/\s+/g, " ").trim();
    return f.length > 45 ? "…" : f;
  }
  const lisible = s => s.replace(/\$\$[\s\S]*?\$\$/g, " ").replace(/\$([^$]*)\$/g, (m, f) => clair(f)).normalize("NFC").replace(/\s+/g, " ").replace(/ ([,.])/g, "$1").trim();
  const BLOC = "h1,h2,h3,h4,h5,h6,p,li,tr,figcaption,summary,dt,dd,blockquote,pre,caption,div,section,article,main,body";
  function decouper(d) {
    const zone = d.querySelector("main") || d.body, titres = [...zone.querySelectorAll("h2,h3")];
    if (window.ancres) ancres(titres);
    const sections = [], h1 = zone.querySelector("h1");
    let s = { titre: "", ancre: "", blocs: [], grandeurs: [], gras: [] }, parent = "", bloc = null, cellule = null, texte = "";
    const finir = () => {
      const t = lisible(texte); texte = "";
      if (!t || !bloc) return;
      if (/^H[23]$/.test(bloc.nodeName)) {
        sections.push(s);
        if (bloc.nodeName === "H2") parent = "";
        s = { titre: t, sous: parent, ancre: bloc.id, blocs: [], grandeurs: [], gras: [] };
        if (bloc.nodeName === "H2") parent = t;
      } else if (bloc !== h1) (bloc.closest(".ou") ? s.grandeurs : s.blocs).push(t);
    };
    const pas = d.createTreeWalker(zone, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeType === 1 && n.matches("svg,script,style,nav,template,canvas,math,.lb,.suite,.sommaire") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n; (n = pas.nextNode());) {
      if (n.nodeType === 1) continue;
      const b = n.parentElement.closest(BLOC), c = n.parentElement.closest("td,th");
      if (b !== bloc) { finir(); bloc = b; } else if (c !== cellule && texte.trim()) texte = texte.trimEnd() + ", ";
      cellule = c;
      texte += n.data;
      if (n.parentElement.closest("b,strong,em")) s.gras.push(lisible(n.data));
    }
    finir(); sections.push(s);
    return { titre: d.title.trim() || (h1 ? lisible(h1.textContent) : ""), modele: !!d.querySelector('script[src*="commun/fiche.js"]'),
      sections: sections.filter(x => x.titre || x.blocs.length).map(x => ({ ...x, gras: x.gras.filter(Boolean).join(" | ") })) };
  }

  /* ---------- Mémoire du navigateur ---------- */
  const ouvrir = () => new Promise(ok => {
    try {
      const r = indexedDB.open("pile-ou-phase", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("pages");
      r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null);
      setTimeout(ok, 3000, null);
    } catch { ok(null); }
  });
  const attendre = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
  // Empreinte GitHub du fichier reçu : juste après une mise en ligne, l'ancienne version peut encore être servie, on ne la garde pas
  async function empreinte(octets) {
    const tete = new TextEncoder().encode("blob " + octets.byteLength + "\0"), tout = new Uint8Array(tete.length + octets.byteLength);
    tout.set(tete); tout.set(new Uint8Array(octets), tete.length);
    return [...new Uint8Array(await crypto.subtle.digest("SHA-1", tout))].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  let mots = null;
  const etat = { lus: 0, total: 0, pret: false };
  async function indexer(docs, suite) {
    const pages = docs.filter(d => d.page), base = await ouvrir(), connues = new Map();
    etat.total = pages.length;
    if (base) try {
      const m = base.transaction("pages").objectStore("pages"), [cles, valeurs] = await Promise.all([attendre(m.getAllKeys()), attendre(m.getAll())]);
      cles.forEach((c, i) => connues.set(c, valeurs[i]));
    } catch {}
    const cle = d => FORME + ":" + d.sha, poser = (d, p) => { if (!d.contenu) etat.lus++; d.contenu = p; if (p.titre) d.titre = p.titre; mots = null; };
    etat.lus = 0; etat.pret = false;
    const aLire = pages.filter(d => { const p = d.sha && connues.get(cle(d)), vieux = p || connues.get(FORME + ":" + d.avant); if (vieux) poser(d, vieux); return !p; });   // en attendant la nouvelle version, l'ancienne sert encore
    suite();
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let d; (d = aLire.shift());) {
        try {
          const r = await fetch(d.source, { cache: "no-cache" });
          if (!r.ok) continue;
          const octets = await r.arrayBuffer(), p = decouper(new DOMParser().parseFromString(new TextDecoder().decode(octets), "text/html"));
          poser(d, p); suite();
          const e = await empreinte(octets);
          if (!d.sha) d.sha = e;   // GitHub n'a pas donné l'empreinte : celle du fichier reçu
          if (base && e === d.sha) base.transaction("pages", "readwrite").objectStore("pages").put(p, cle(d));
        } catch (e) { console.warn("Page non lue : " + d.source, e); }
      }
    }));
    if (base) try {
      const utiles = new Set(pages.flatMap(d => [cle(d), d.sha ? "" : FORME + ":" + d.avant])), m = base.transaction("pages", "readwrite").objectStore("pages");
      for (const c of connues.keys()) if (!utiles.has(c)) m.delete(c);
    } catch {}
    etat.pret = true; suite();
  }

  /* ---------- Compréhension de la demande ---------- */
  const VIDES = new Set("a au aux ce ces cet cette comment d dans de des du en est et l la le les ou par pour quel quelle qu que quoi s sa ses son sur un une c".split(" "));
  const LETTRES = { a: "[aàâä]", c: "[cç]", e: "[eéèêë]", i: "[iîï]", o: "[oôö]", u: "[uùûü]", y: "[yÿ]", n: "[nñ]" };
  const LIEN = "[^\\p{L}\\p{N}]{1,3}";   // entre deux mots : espace, apostrophe, tiret, barre
  const motif = (t, lien = LIEN) => t.split(" ").map(m => m.replace(/oe|[a-z]/g, x => x === "oe" ? "(?:oe|œ)" : LETTRES[x] || x)).join(lien);
  const FIN = "(?![\\p{L}\\p{N}])", grec = Object.fromEntries(Object.entries(GREC).filter(([k]) => /^[a-z]/.test(k)));
  // Singulier et pluriel : « réseaux » trouve « réseau », « signal » trouve « signaux »
  function variantes(m) {
    if (m.length < 4) return [m];
    if (/eaux$/.test(m)) return [m.slice(0, -1)];
    if (/aux$/.test(m)) return [m, m.slice(0, -2) + "l"];
    if (/al$/.test(m)) return [m, m.slice(0, -1) + "ux"];
    return [m.replace(/[sx]$/, "")];
  }
  // debut : le mot trouvé doit commencer comme le mot tapé ; sinon il suffit qu'il le contienne
  function terme(formes, { exact = false, debut = true, lien } = {}) {
    const alt = formes.map(f => motif(f, lien) + (exact ? "s?" + FIN : f.split(" ").pop().length < 3 ? FIN : "[\\p{L}\\p{N}]*"));
    for (const f of formes) if (grec[f]) alt.push(grec[f] + "[\\p{L}\\p{N}]*");
    const source = (debut ? "(^|[^\\p{L}\\p{N}])" : "()") + "(" + alt.join("|") + ")";
    return { formes, un: new RegExp(source, "iu"), tous: new RegExp(source, "giu") };
  }
  function comprendre(q) {
    const termes = [], groupes = (window.SITE?.synonymes || []).map(g => g.map(net));
    // Mots liés par un tiret ou une barre (« N-1 », « U/f », « micro-réseau ») : cherchés d'un bloc
    let reste = " " + net(q.replace(/[\p{L}\p{N}]+(?:[-−–/][\p{L}\p{N}]+)+/gu, x => {
      const m = net(x); if (groupes.some(g => g.includes(m)) || m.length > 40) return x;
      const mots = m.split(" "); termes.push({ ...terme([[...mots.slice(0, -1), variantes(mots.at(-1))[0]].join(" ")], { lien: "[ \\-−–/]?" }), separe: mots }); return " ";
    })) + " ";
    for (const [mot, g] of groupes.flatMap(g => g.map(m => [m, g])).sort((a, b) => b[0].length - a[0].length))
      for (const x of [mot, mot + "s"]) if (reste.includes(" " + x + " ")) { reste = reste.replace(" " + x + " ", "  "); termes.push(terme(g, { exact: true })); break; }
    const liste = reste.split(" ").filter(Boolean), utiles = liste.filter(m => !VIDES.has(m));
    for (const m of utiles.length || termes.length ? utiles : liste) termes.push(terme(variantes(m)));
    return termes;
  }

  /* ---------- Recherche ---------- */
  const textes = s => s.toutTexte ??= s.blocs.join("\n") + "\n" + s.grandeurs.join("\n");
  function vocabulaire(docs) {
    if (mots) return mots;
    mots = new Map();
    for (const d of docs) for (const s of d.contenu?.sections || []) for (const m of net(s.titre + " " + textes(s)).split(" ")) if (m.length > 3 && !/\d/.test(m)) mots.set(m, (mots.get(m) || 0) + 1);
    return mots;
  }
  function ecart(a, b, max) {   // nombre de fautes de frappe entre deux mots
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const l = [i];
      for (let j = 1; j <= b.length; j++) {
        l[j] = Math.min(p[j] + 1, l[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) l[j] = Math.min(l[j], p2[j - 2] + 1);
      }
      if (Math.min(...l) > max) return max + 1;
      p2 = p; p = l;
    }
    return p[b.length];
  }
  function chercher(docs, q) {
    let termes = comprendre(q), corrige = null;
    if (!termes.length) return { docs: [], termes, passages: 0 };
    const entete = d => [d.titre, d.matiere.nom, d.type.nom, d.chapitre || ""].join(" | ");
    const present = t => docs.some(d => t.un.test(entete(d)) || d.contenu?.sections.some(s => t.un.test(s.titre) || t.un.test(textes(s))));
    termes = termes.flatMap(t => t.separe && !present(t) ? t.separe.filter(m => !VIDES.has(m)).map(m => terme(variantes(m))) : [t]).map(t => {
      const m = t.formes[0];
      if (m.length < 4 || present(t)) return t;
      const dedans = terme(t.formes, { debut: false });
      if (present(dedans)) return dedans;
      if (!etat.pret) return t;
      const max = m.length > 6 ? 2 : 1;
      let mieux = null;
      for (const [v, n] of vocabulaire(docs)) { const e = ecart(m, v, max); if (e <= max && (!mieux || e < mieux.e || (e === mieux.e && n > mieux.n))) mieux = { v, e, n }; }
      if (!mieux) return t;
      (corrige ||= []).push(mieux.v);
      return terme(variantes(mieux.v));
    });
    const phrase = net(q).includes(" ") && !corrige ? terme([net(q)]) : null, trouves = [];
    let passages = 0;
    for (const d of docs) {
      const haut = entete(d), bons = [];
      let partiels = [];
      const vus = new Set();
      for (const s of d.contenu?.sections || []) {
        const corps = textes(s);
        let note = 0, manque = 0, propre = false;
        termes.forEach((t, i) => {
          let n = 0;
          if (t.un.test(s.titre)) n += 12 + (net(s.titre).startsWith(t.formes[0]) ? 4 : 0);
          if (t.un.test(s.gras)) n += 6;
          if (s.grandeurs.some(g => t.un.test(g))) n += 2;
          n += Math.min(6, (corps.match(t.tous) || []).length);
          if (n) { propre = true; vus.add(i); }
          if (t.un.test(d.titre)) n += 4; else if (!n && (t.un.test(s.sous || "") || t.un.test(haut))) n = 1;
          if (n) note += n; else manque++;
        });
        if (!propre) continue;
        if (phrase) note += (phrase.un.test(s.titre) ? 14 : 0) + (phrase.un.test(corps) ? 8 : 0);
        (manque ? partiels : bons).push({ s, note });
      }
      const titre = termes.every(t => t.un.test(haut));
      termes.forEach((t, i) => { if (t.un.test(haut)) vus.add(i); });
      // Tous les mots sont dans le cours, mais pas dans la même section : on montre les meilleures, plus bas dans la liste
      if (!bons.length && !titre) { if (vus.size < termes.length) continue; partiels = partiels.sort((a, b) => b.note - a.note).slice(0, 2).map(p => ({ s: p.s, note: p.note / 4 })); } else partiels = [];
      const liste = [...bons, ...partiels].sort((a, b) => b.note - a.note);
      passages += liste.length;
      trouves.push({ d, liste, note: (liste[0]?.note || 0) + Math.min(6, liste.length / 2) + (termes.every(t => t.un.test(d.titre)) ? 14 : titre ? 3 : 0) + (net(d.titre).startsWith(termes[0].formes[0]) ? 8 : 0) });
    }
    return { docs: trouves.sort((a, b) => b.note - a.note), termes, corrige, passages, mot: corrige ? termes.map(t => t.formes[0]).join(" ") : q };
  }

  /* ---------- Affichage des mots trouvés ---------- */
  function marquer(texte, termes) {   // texte avec les mots trouvés entourés de <mark>
    const zones = [], f = document.createDocumentFragment();
    for (const t of termes) for (const m of texte.matchAll(t.tous)) zones.push([m.index + m[1].length, m.index + m[0].length]);
    let i = 0;
    for (const [a, b] of zones.sort((x, y) => x[0] - y[0])) {
      if (a < i || b === a) continue;
      const e = document.createElement("mark"); e.textContent = texte.slice(a, b);
      f.append(texte.slice(i, a), e); i = b;
    }
    f.append(texte.slice(i));
    return f;
  }
  function extrait(s, termes) {   // la phrase de la section qui répond le mieux
    let mieux = null;
    for (const [liste, plus] of [[s.blocs, 0], [s.grandeurs, .2]]) for (const b of liste) {
      const n = termes.filter(t => t.un.test(b)).length;
      const p = n + plus + (b.length > 80 ? .3 : 0);   // à égalité, une vraie phrase plutôt qu'une légende
      if (n && (!mieux || p > mieux.p)) mieux = { b, p };
    }
    const b = mieux ? mieux.b : s.blocs[0] || "";
    if (b.length <= 190) return b;
    const pos = mieux ? Math.min(...termes.map(t => t.un.exec(b)?.index ?? Infinity)) : 0;
    let a = pos < 110 ? 0 : b.lastIndexOf(" ", pos - 60) + 1, z = a + 185 >= b.length ? b.length : b.lastIndexOf(" ", a + 185);
    const point = b.lastIndexOf(". ", pos);
    if (a && point >= 0 && pos - point < 110) { a = point + 2; z = a + 185 >= b.length ? b.length : b.lastIndexOf(" ", a + 185); }
    return (a ? "… " : "") + b.slice(a, z) + (z < b.length ? " …" : "");
  }
  // Dans un cours ouvert depuis la recherche : surligne les mots de la section demandée et rend le premier trouvé
  function surligner(debut, q, main) {
    const termes = comprendre(q), noeuds = [], pas = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    const fin = [...main.querySelectorAll("h2,h3")].find(h => !debut || debut.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING);
    for (let n; (n = pas.nextNode());) {
      if (debut && !debut.contains(n) && !(debut.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      if (fin && (fin.contains(n) || fin.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
      if (n.data.trim() && !n.parentElement.closest(".katex,svg,script,style,.outil-ici,.suite")) noeuds.push(n);
    }
    let premier = null;
    for (const n of noeuds) {
      const f = marquer(n.data, termes), m = f.querySelector("mark");
      if (m) { n.replaceWith(f); premier ||= m; }
    }
    return premier;
  }
  window.Recherche = { indexer, chercher, marquer, extrait, surligner, comprendre, etat };
})();
