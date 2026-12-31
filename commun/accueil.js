/* Page d'accueil : lit les dossiers du dépôt GitHub et construit le site. Rien à modifier ici pour changer le design ou les matières. */
(async () => {
await Promise.all(["entete.js", "banc.js", "recherche.js"].map(f => new Promise(ok => { const s = document.createElement("script"); s.async = false; s.src = "commun/" + f; s.onload = s.onerror = ok; document.head.append(s); })));
const { nom: NOM, matieres: MATIERES, types: TYPES, parcours: PARCOURS } = SITE;

document.body.innerHTML = `<div class="bandeau"><nav class="large types" id="types" aria-label="Types de documents"></nav></div>
<main id="vue"></main>
<footer class="pied"><div class="large pied-ligne">
  <span>${SITE.pied}</span>
  <a id="erreur" href="#/">Signaler une erreur</a>
</div></footer>`;
document.body.prepend(enTete(SITE, new URL("./", location.href.split(/[?#]/)[0])));

const ICONES = {
  circuit: "M8 14H16M32 14H41V36H29M23 36H8V14M16 8H32V20H16ZM29 28V44M23 32V40",
  aimant: "M10 7V23A14 14 0 0 0 38 23V7H29V23A5 5 0 0 1 19 23V7ZM10 14H19M29 14H38M24 42V45M14 40L12 43M34 40L36 43",
  maths: "M23 7C16 4 16 13 16 24S16 44 9 41M27 26L41 41M41 26L27 41",
  ampli: "M13 8V40L39 24ZM4 16H13M4 32H13M39 24H45M17 17H22M17 31H22M19.500 28.500V33.500",
  cadran: "M7 37A19 19 0 1 1 41 37ZM24 31L33 17M12 27L15 28M16 18L18 20.500M24 14V17M36 27L33.500 28",
  code: "M5 9H43V35H5ZM17 43H31M24 35V43M17 16L11 22L17 28M31 16L37 22L31 28M26 15L22 29",
  machine: "M24 7A17 17 0 1 1 24 41A17 17 0 1 1 24 7M16 28V15L24 23L32 15V28M18 34Q21 30 24 34T30 34",
  thyristor: "M4 24H15M15 12V36L32 24ZM32 12V36M32 24H44M32 28L41 38V43",
  moteur: "M5 13H31V35H5ZM11 13V35M18 13V35M25 13V35M31 20H43V28H31M9 35V41H27V35",
  boucle: "M3 17H9M9 17A5 5 0 1 0 19 17A5 5 0 1 0 9 17M19 17H25M25 10H38V24H25ZM38 17H45M42 17V38H14V22",
  cem: "M24 4L41 10V23C41 33 33 40 24 44C15 40 7 33 7 23V10ZM13 25Q16 15 19 25T25 25T31 25T36 22",
  tableau: "M8 5H40V43H8ZM8 17H40M8 30H40M16 9V13M24 9V13M32 9V13M16 21.500V25.500M24 21.500V25.500M32 21.500V25.500M20 36.500H28",
  pylone: "M24 4L14 44M24 4L34 44M8 14H40M11 24H37M8 14V18M40 14V18M11 24V28M37 24V28M19 24L32 36M29 24L16 36",
  reseau: "M24 18A6 6 0 1 1 24 30A6 6 0 1 1 24 18M20 20L12 12M28 20L36 12M20 28L12 36M28 28L36 36M9 5A4 4 0 1 1 9 13A4 4 0 1 1 9 5M39 5A4 4 0 1 1 39 13A4 4 0 1 1 39 5M9 35A4 4 0 1 1 9 43A4 4 0 1 1 9 35M39 35A4 4 0 1 1 39 43A4 4 0 1 1 39 35",
  solaire: "M11 25H37L43 42H5ZM24 25V42M8 33.500H40M24 8A5 5 0 1 1 24 18A5 5 0 1 1 24 8M24 2V4M14 13H12M36 13H34M17 6L15.500 4.500M31 6L32.500 4.500",
  eolienne: "M24 20V44M17 44H31M24 14A3 3 0 1 1 24 20A3 3 0 1 1 24 14M24 14V3M26.600 18.500L36 24M21.400 18.500L12 24",
  feuille: "M41 7C20 7 9 16 9 29C9 36 14 40 20 40C34 40 41 27 41 7ZM5 44C12 32 20 24 31 17",
  thermo: "M19 28V10A5 5 0 0 1 29 10V28A9 9 0 1 1 19 28ZM24 17V34M35 11H42M35 18H40M35 25H42",
  poutre: "M5 25H43M10 25L5 36H15ZM38 25L33 36H43ZM24 5V20M19 15L24 20L29 15M3 41H17M31 41H45",
  cristal: "M24 4L41 14V34L24 44L7 34V14ZM7 14L24 24L41 14M24 24V44",
  baignoire: "M7 5V41H44M12 9C14 26 18 29 27 29S38 26 41 9M27 34V41",
  personnes: "M17 8A6 6 0 1 1 17 20A6 6 0 1 1 17 8M5 40V34A8 8 0 0 1 13 26H21A8 8 0 0 1 29 34V40M32 10A5.500 5.500 0 1 1 32 21M35 27A8 8 0 0 1 43 34V40",
  livre: "M24 12C19 8 12 7 5 8V38C12 37 19 38 24 42C29 38 36 37 43 38V8C36 7 29 8 24 12ZM24 12V42",
  maillage: "M6 40L14 8L42 14L36 41ZM14 8L24 25L6 40M24 25L42 14M24 25L36 41",
  transfo: "M24 3V9M24 9A9 9 0 1 1 24 27A9 9 0 1 1 24 9M24 21A9 9 0 1 1 24 39A9 9 0 1 1 24 21M24 39V45M12 3H36",
  automate: "M5 9H43V39H5ZM5 17H43M15 17V39M9 23H11M9 28H11M9 33H11M20 23H38M20 28H38M20 33H38",
  fiole: "M19 5H29M21 5V18L9 39Q7 43 12 43H36Q41 43 39 39L27 18V5M14 31H34M21 37H21.1M28 35H28.1",
  puce: "M13 13H35V35H13ZM19 13V6M24 13V6M29 13V6M19 42V35M24 42V35M29 42V35M13 19H6M13 24H6M13 29H6M42 19H35M42 24H35M42 29H35",
  train: "M12 12H36V36H12ZM12 24H36M17 36L12 43M31 36L36 43M24 12V5M15 5H33M17 30H19M29 30H31",
  maison: "M4 23L24 6L44 23M10 18V42H38V18M20 42V29H28V42M14 24H18M30 24H34",
  dossier: "M5 11H19L23 17H43V39H5Z"
};
// Extensions affichées sur le site, avec leur nom lisible
const FORMATS = { html: "Page web", htm: "Page web", pdf: "PDF", doc: "Word", docx: "Word", odt: "Texte", ppt: "PowerPoint", pptx: "PowerPoint", xls: "Excel", xlsx: "Excel", ods: "Tableur", csv: "Tableau CSV", zip: "Archive ZIP", m: "MATLAB", mlx: "MATLAB", slx: "Simulink", sce: "Scilab", py: "Python", ipynb: "Notebook", dwg: "AutoCAD", dxf: "Plan DXF", psimsch: "PSIM", png: "Image", jpg: "Image", jpeg: "Image", svg: "Image" };

const $ = id => document.getElementById(id);
const net = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’'_-]+/g, " ").replace(/\s+/g, " ").trim();
const code = s => net(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const joli = s => { s = s.normalize("NFC").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
const url = chemin => chemin.split("/").map(encodeURIComponent).join("/");
const compare = new Intl.Collator("fr", { numeric: true }).compare;
const garde = {
  lire(c) { try { return JSON.parse(localStorage.getItem(c)); } catch { return null; } },
  ecrire(c, v) { try { localStorage.setItem(c, JSON.stringify(v)); } catch {} }
};
function el(balise, options = {}, ...enfants) {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(options)) if (v != null) e.setAttribute(k, v);
  e.append(...enfants.filter(x => x != null));
  return e;
}
function icone(nom) {
  const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  s.setAttribute("viewBox", "0 0 48 48"); s.setAttribute("class", "icone"); s.setAttribute("aria-hidden", "true");
  p.setAttribute("d", ICONES[nom] || ICONES.dossier); s.append(p);
  return s;
}

const groupes = MATIERES.map(g => ({ nom: g.groupe, liste: g.liste.map(([nom, ic]) => ({ nom, ic, code: code(nom) })) }));
const toutes = () => groupes.flatMap(g => g.liste);
const types = TYPES.map(([nom, autres]) => ({ nom, code: code(nom), noms: [net(nom), ...autres] }));
let docs = [], etat = "chargement";

/* ---------- Lecture du dépôt GitHub ---------- */
function depot() {
  const h = location.hostname.toLowerCase();
  if (!h.endsWith(".github.io")) return null;
  const p = location.pathname.split("/")[1];
  return { compte: h.split(".")[0], nom: p && !/\.html?$/i.test(p) ? p : h };
}
// Liste des fichiers en ligne : [chemin, empreinte, titre]. Elle vient de commun/liste.json, que GitHub refait à chaque mise en ligne.
// L'API de GitHub n'ajoute que les empreintes (pour ne relire que les pages modifiées), une fois par mise en ligne : sans elle, tout marche.
async function json(adresse) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
  try { const r = await fetch(adresse, { cache: "no-cache", signal: stop.signal }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(t); }
}
async function lireListe(d, ancien) {
  const locale = await json("commun/liste.json");
  if (locale && ancien?.version === locale.version) return ancien;
  const avant = new Map((ancien?.f || []).map(x => [x[0], x]));
  const api = d && await json(`https://api.github.com/repos/${d.compte}/${d.nom}/git/trees/HEAD?recursive=1`);
  const shas = new Map((api?.tree || []).filter(x => x.type === "blob").map(x => [x.path, x.sha]));
  const chemins = locale ? locale.fichiers.map(p => p.replace(/^\//, "")) : [...shas.keys()];
  if (!chemins.length) return ancien;
  return { version: locale?.version, f: chemins.map(p => [p, shas.get(p) || null, avant.get(p)?.[2], avant.get(p)?.[1]]) };
}
function trouverMatiere(dossier) {
  const c = code(dossier);
  let m = toutes().find(x => x.code === c);
  if (!m) {
    let g = groupes.find(x => x.nom === "Autres");
    if (!g) groupes.push(g = { nom: "Autres", liste: [] });
    g.liste.push(m = { nom: joli(dossier + ".x"), ic: "dossier", code: c });
  }
  return m;
}
// Type lu au début du nom du fichier : « Cours - Fourier.pdf », « Cours_chap1.pdf », « Datasheet - IRF540.pdf »
const mots = types.flatMap(t => t.noms.map(mot => ({ t, mot }))).sort((a, b) => b.mot.length - a.mot.length);
function typeDuNom(nom) {
  const n = net(nom.replace(/\.[^.]+$/, ""));
  return mots.find(({ mot }) => n === mot || (n.startsWith(mot) && /[^a-z]/.test(n[mot.length])));
}
// Titre sans le type : « Cours - Fourier.pdf » devient « Fourier »
function titreDuNom(nom) {
  const m = nom.normalize("NFC").match(/^(.+?)(?:\s+[-–—]\s*|\s*[_:]\s*)(.+\.[^.]+)$/);
  return joli(m && types.some(t => t.noms.includes(net(m[1]))) ? m[2] : nom);
}
function trouverType(dossier, nom) {
  const d = net(dossier), connu = types.find(t => t.noms.includes(d)) || typeDuNom(nom)?.t;
  if (connu) return connu;
  return dossier ? { nom: joli(dossier + ".x"), code: code(dossier) } : { nom: "Autres documents", code: "autres-documents" };
}
async function classer(fichiers) {
  docs = [];
  const liens = [], nfc = x => x.normalize("NFC"), presents = new Set(fichiers.map(f => nfc(f[0])));
  const caches = new Set((SITE.masquer || []).filter(m => typeof m === "string" || presents.has(nfc(m[1]))).map(m => nfc(typeof m === "string" ? m : m[0])));
  for (const [chemin, sha, titre, avant] of fichiers) {
    const s = chemin.split("/"), nom = s[s.length - 1], ext = nom.split(".").pop().toLowerCase();
    if (caches.has(nfc(chemin))) continue;
    if (s.some(x => /^[._]/.test(x)) || ["commun", "outils"].includes(net(s[0]))) continue;
    if (s.slice(1, -1).some(x => /^(images?|img|assets|fonts|css|js)$|_(files|fichiers)$/i.test(x))) continue;
    if (s.length === 1 && /^(index|404)\.html?$/i.test(nom)) continue;
    const base = { matiere: s.length > 1 ? s[0] : "À classer", type: s.length > 2 ? s[1] : "", nom,
      chapitre: s.slice(2, -1).map(x => joli(x + ".x")).join(", ") };
    // Sous-dossier libre (« Algèbre ») et type dans le nom du fichier : le sous-dossier devient le chapitre
    if (base.type && !types.some(t => t.noms.includes(net(base.type))) && typeDuNom(nom)) { base.chapitre = joli(base.type + ".x"); base.type = ""; }
    if (/^liens?\.txt$/i.test(nom)) { liens.push([chemin, base]); continue; }
    if (!FORMATS[ext]) continue;
    const page = /^html?$/.test(ext);
    ajouter(base, { titre: titre || titreDuNom(nom), chemin, avant, source: url(chemin), lien: page ? "commun/lecteur.html?page=" + encodeURIComponent(chemin) : url(chemin), format: FORMATS[ext], sha, page, fichier: nom, direct: s.length === 2 });
  }
  // Une fiche sortie de son ancien sous-dossier n'apparaît qu'une fois, même si l'ancienne copie est encore sur GitHub
  const cle = d => d.matiere.code + "|" + d.type.code + "|" + net(titreDuNom(d.fichier)), directs = new Set(docs.filter(d => d.direct).map(cle));
  docs = docs.filter(d => d.direct || !d.page || !directs.has(cle(d)));
  await Promise.all(liens.map(async ([chemin, base]) => {
    try {
      const r = await fetch(url(chemin), { cache: "no-cache" });
      if (!r.ok) return;
      for (const ligne of (await r.text()).split(/\r?\n/)) {
        const m = ligne.match(/^\s*(.*?)\s*[|:]?\s*(https?:\/\/\S+)\s*$/);
        if (m) ajouter(base, { titre: m[1] || m[2].replace(/^https?:\/\//, ""), lien: m[2], format: /(drive|docs)\.google\./.test(m[2]) ? "Google Drive" : "Lien externe" });
      }
    } catch {}
  }));
}
function ajouter(base, d) {
  docs.push({ ...d, chapitre: base.chapitre, matiere: trouverMatiere(base.matiere), type: trouverType(base.type, base.nom) });
}
/* ---------- Affichage ---------- */
const nb = n => n + (n > 1 ? " documents" : " document");
const messageVide = texte => el("p", { class: "vide" }, etat === "chargement" ? "Chargement des documents…" : etat === "erreur" ? "La liste des documents ne répond pas pour le moment. Recharge la page dans quelques minutes." : texte);

const adresse = (d, s, mot) => { const x = mot ? "mot=" + encodeURIComponent(mot) : ""; return (d.contenu.modele ? d.source + (x && "?" + x) : d.lien + (x && "&" + x)) + (s.ancre ? "#" + encodeURIComponent(s.ancre) : ""); };
const sections = d => { const l = (d.contenu?.sections || []).filter(s => s.ancre && !s.sous); return l.length ? el("ul", { class: "sections", "aria-label": "Sections" }, ...l.map(s => el("li", {}, el("a", { href: adresse(d, s) }, s.titre)))) : null; };
function liste(ds, info, detail) {
  const ul = el("ul", { class: "docs" });
  for (const d of [...ds].sort((a, b) => compare(a.chapitre + (a.fichier || a.titre), b.chapitre + (b.fichier || b.titre))))
    ul.append(el("li", {}, el("a", { href: d.lien }, el("span", { class: "doc-titre" }, d.titre), el("span", { class: "doc-info" }, [info && info(d), d.chapitre, d.page ? "" : d.format].filter(Boolean).join(", "))), detail ? sections(d) : null));
  return ul;
}
function vueAccueil() {
  const f = document.createDocumentFragment();
  const lu = garde.lire("reprendre"), cle = l => { try { return decodeURIComponent(new URL(l, location.href).pathname).normalize("NFC"); } catch { return ""; } };
  // Un cours retiré du site depuis la dernière visite n'est plus proposé
  const reprendre = lu && lu.titre && /^\/(?!\/)/.test(lu.lien || "") && (etat !== "pret" || !docs.length || docs.some(d => d.source && cle(d.source) === cle(lu.lien))) ? lu : null;
  f.append(el("section", { class: "intro" }, el("div", { class: "large intro-ligne" },
    el("div", { class: "intro-texte" }, el("h1", {}, SITE.titreAccueil),
      el("p", { class: "chapeau" }, SITE.texteAccueil),
      el("p", { class: "actions" }, el("a", { class: "bouton", href: "#/matieres" }, "Choisir une matière")),
      reprendre ? el("p", { class: "reprendre" }, "Reprendre : ", el("a", { href: reprendre.lien }, reprendre.titre), reprendre.part > 2 ? `, lu à ${reprendre.part} %` : "") : null),
    banc())));
  const ol = el("ol");
  PARCOURS.forEach((nom, i) => ol.append(el("li", {}, el("a", { href: "#/matiere/" + code(nom) }, el("span", { class: "rang" }, String(i + 1)), el("span", {}, nom)))));
  f.append(el("nav", { class: "large parcours", "aria-label": "Parcours conseillé" }, el("h2", {}, "Parcours conseillé"), ol));
  const mat = el("div", { id: "matieres", tabindex: "-1" });
  for (const g of groupes) {
    const t = el("div", { class: "tuiles" });
    for (const m of g.liste) {
      const n = docs.filter(d => d.matiere.code === m.code).length;
      t.append(el("a", { class: "tuile", href: "#/matiere/" + m.code }, icone(m.ic), el("span", { class: "tuile-texte" }, m.nom, n ? el("span", { class: "compte" }, nb(n)) : null)));
    }
    mat.append(el("section", { class: "large groupe rangee" }, el("h2", {}, g.nom), t));
  }
  f.append(mat);
  return f;
}
function cadre(cote, fil, titre, ic, corps) {
  return el("div", { class: "large page" },
    el("nav", { class: "cote", "aria-label": "Matières" }, ...cote),
    el("div", { class: "contenu" }, el("p", { class: "fil" }, el("a", { href: "#/" }, "Accueil"), " / " + fil), el("div", { class: "titre" }, ic ? icone(ic) : null, el("h1", {}, titre)), ...corps));
}
function menu(actif) {
  return groupes.flatMap(g => [el("b", {}, g.nom), ...g.liste.map(m => el("a", { href: "#/matiere/" + m.code, "aria-current": m.code === actif ? "page" : null }, m.nom))]);
}
function vueMatiere(c) {
  const m = toutes().find(x => x.code === c);
  if (!m) return etat === "chargement" ? cadre(menu(), "Matière", "Matière", null, [messageVide("")]) : vueAccueil();
  const ds = docs.filter(d => d.matiere.code === c), ordre = [...types];
  for (const d of ds) if (!ordre.some(t => t.code === d.type.code)) ordre.push(d.type);
  const blocs = ordre.map(t => [t, ds.filter(d => d.type.code === t.code)]).filter(x => x[1].length)
    .map(([t, x]) => el("section", { class: "bloc" }, el("h2", {}, t.nom), liste(x, null, true)));
  return cadre(menu(c), m.nom, m.nom, m.ic, blocs.length ? blocs : [messageVide("Pas encore de document dans cette matière.")]);
}
function vueType(c) {
  const t = types.find(x => x.code === c);
  if (!t) return vueAccueil();
  const ds = docs.filter(d => d.type.code === c);
  const blocs = toutes().map(m => [m, ds.filter(d => d.matiere.code === m.code)]).filter(x => x[1].length)
    .map(([m, x]) => el("section", { class: "bloc" }, el("h2", {}, m.nom), liste(x)));
  return cadre(menu(), t.nom, t.nom, null, blocs.length ? blocs : [messageVide("Pas encore de document de ce type.")]);
}
// Index alphabétique : les titres de sections de tous les cours, classés sans leur article
function vueIndex() {
  const par = new Map(), nu = t => t.replace(/^(les?|la|un|une|des|du|de la|ce que|ce qu)\s+|^(l|d|qu)[’']/i, "");
  for (const d of docs) for (const s of d.contenu?.sections || []) if (s.ancre && s.titre) {
    const cle = net(nu(s.titre)), l = /^[a-z]/.test(cle) ? cle[0].toUpperCase() : "#";
    if (!par.has(l)) par.set(l, []);
    par.get(l).push({ d, s, cle });
  }
  const lettres = [...par.keys()].sort(compare), maj = t => t.charAt(0).toUpperCase() + t.slice(1);
  if (!lettres.length) return cadre(menu(), "Index", "Index des notions", null, [messageVide("L'index se remplit pendant la lecture des cours.")]);
  const barre = el("nav", { class: "lettres", "aria-label": "Lettres" }, ...lettres.map(l => {
    const a = el("a", { href: "#/index" }, l);
    a.addEventListener("click", e => { e.preventDefault(); $("lettre-" + l).scrollIntoView(); });
    return a;
  }));
  return cadre(menu(), "Index", "Index des notions", null, [barre, ...lettres.map(l => el("section", { class: "bloc index", id: "lettre-" + l }, el("h2", {}, l),
    el("ul", {}, ...par.get(l).sort((a, b) => compare(a.cle, b.cle)).map(({ d, s }) => el("li", {}, el("a", { href: adresse(d, s) }, maj(nu(s.titre))), el("span", {}, d.titre))))))]);
}
let filtre = { q: "", code: "" };
function vueRecherche(q) {
  if (!window.Recherche) return cadre(menu(), "Recherche", "Recherche", null, [messageVide("La recherche ne s'est pas chargée. Recharge la page.")]);
  const r = Recherche.chercher(docs, q), lecture = Recherche.etat, corps = [], gras = x => Recherche.marquer(x, r.termes);
  const ms = r.termes.length ? toutes().filter(m => r.termes.every(t => t.un.test(m.nom))) : [];
  const nombre = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
  const enCours = etat === "pret" && docs.length && !lecture.pret ? ` Lecture des cours en cours (${lecture.lus} sur ${lecture.total}).` : "";
  if (r.docs.length || enCours) corps.push(el("p", { class: "bilan", role: "status" }, r.corrige ? `Aucun résultat pour « ${q} ». Résultats pour « ${r.mot} » : ` : "",
    r.docs.length ? (r.passages ? nombre(r.passages, "passage") + " dans " : "") + nombre(r.docs.length, "document") + "." : "", enCours));
  if (ms.length) corps.push(el("p", { class: "raccourcis" }, ms.length > 1 ? "Matières : " : "Matière : ", ...ms.flatMap((m, i) => [i ? ", " : "", el("a", { href: "#/matiere/" + m.code }, m.nom)])));
  const passage = (d, s) => el("li", {}, el("a", { href: adresse(d, s, r.mot) }, el("span", { class: "passage-titre" }, gras(s.titre || "Introduction")), el("span", { class: "passage-texte" }, gras(Recherche.extrait(s, r.termes)))));
  const cours = ({ d, liste }) => {
    const ul = el("ul", { class: "passages" }, ...liste.slice(0, 3).map(x => passage(d, x.s))), reste = liste.slice(3);
    const bloc = el("section", { class: "trouve" }, el("h2", {}, el("a", { href: d.lien }, gras(d.titre))), el("p", { class: "doc-info" }, [d.matiere.nom, d.chapitre, d.page ? "" : d.format].filter(Boolean).join(", ")), liste.length ? ul : null);
    if (reste.length) {
      const b = el("button", { type: "button", class: "plus" }, reste.length > 1 ? `Voir les ${reste.length} autres passages` : "Voir l'autre passage");
      b.addEventListener("click", () => { const l = reste.map(x => passage(d, x.s)); ul.append(...l); b.remove(); l[0].firstChild.focus(); });
      bloc.append(b);
    }
    return bloc;
  };
  // Résultats nombreux : on peut ne garder qu'une matière
  if (filtre.q !== q) filtre = { q, code: "" };
  const parMatiere = new Map();
  for (const x of r.docs) parMatiere.set(x.d.matiere, (parMatiere.get(x.d.matiere) || 0) + 1);
  if (r.docs.length > 5 && parMatiere.size > 1) corps.push(el("div", { class: "filtre", role: "group", "aria-label": "Filtrer par matière" },
    ...[[{ nom: "Tout", code: "" }, r.docs.length], ...[...parMatiere].sort((a, b) => b[1] - a[1])].map(([m, n]) => {
      const b = el("button", { type: "button", "aria-pressed": String(filtre.code === m.code) }, `${m.nom} (${n})`);
      b.addEventListener("click", () => { filtre.code = m.code; afficher(false); $("vue").querySelector(".filtre [aria-pressed=true]").focus(); });
      return b;
    })));
  const gardes = r.docs.filter(x => !filtre.code || x.d.matiere.code === filtre.code), suite = gardes.slice(12);
  corps.push(...gardes.slice(0, 12).map(cours));
  if (suite.length) {
    const b = el("button", { type: "button", class: "plus" }, suite.length > 1 ? `Voir les ${suite.length} autres documents` : "Voir l'autre document");
    b.addEventListener("click", () => { const l = suite.map(cours); b.replaceWith(...l); l[0].querySelector("a").focus(); });
    corps.push(b);
  }
  if (!r.docs.length && !ms.length && !enCours) corps.push(messageVide("Rien trouvé dans les cours. Essaie un mot plus court ou un autre nom de la même notion."));
  return cadre(menu(), "Recherche", "Recherche : " + q, null, corps);
}
function afficher(haut) {
  let [, vue, arg = ""] = location.hash.split("/").map(x => { try { return decodeURIComponent(x); } catch { return x; } });
  const c = vue === "matiere" ? vueMatiere(arg) : vue === "type" ? vueType(arg) : vue === "recherche" && arg ? vueRecherche(arg) : vue === "index" ? vueIndex() : vueAccueil();
  $("vue").replaceChildren(c);
  $("types").replaceChildren(...types.map(t => el("a", { href: "#/type/" + t.code, "aria-current": vue === "type" && arg === t.code ? "page" : null }, t.nom)));
  const h = $("vue").querySelector("h1").textContent;
  document.title = vue && vue !== "matieres" ? h + ", " + NOM : NOM + ", " + SITE.sousTitre;
  if (vue !== "recherche") $("q").value = "";
  else if (document.activeElement !== $("q")) $("q").value = arg;
  if (haut) scrollTo({ top: 0, behavior: "instant" });
  if (haut && vue === "matieres") $("matieres").scrollIntoView();
}
let attente;
$("q").addEventListener("input", e => {
  const v = e.target.value.trim();
  history.replaceState(null, "", v ? "#/recherche/" + encodeURIComponent(v) : "#/");
  clearTimeout(attente); attente = setTimeout(afficher, 120, false);
});
addEventListener("hashchange", () => afficher(true));
$("vue").addEventListener("click", e => { if (e.target.closest('a[href="#/matieres"]') && location.hash === "#/matieres") $("matieres").scrollIntoView(); });

(async function () {
  const d = depot(), ancien = garde.lire("liste");
  if (ancien) { await classer(ancien.f); etat = "pret"; }
  afficher(true);
  if (d) $("erreur").href = `https://github.com/${d.compte}/${d.nom}/issues`; else $("erreur").remove();
  const l = await lireListe(d, ancien);
  if (l && l !== ancien) await classer(l.f);
  etat = l || !d ? "pret" : "erreur";
  afficher(false);
  if (!l || !window.Recherche) return;
  // La page n'est refaite que pour montrer du nouveau : titres au départ, puis résultats pendant la lecture des cours
  let prevu = 0;
  await Recherche.indexer(docs, () => { prevu = prevu || setTimeout(() => { prevu = 0; afficher(false); }, 250); });
  const lus = new Map(docs.map(x => [x.chemin, x]));
  garde.ecrire("liste", { version: l.version, f: l.f.map(([p, sha]) => [p, sha || lus.get(p)?.sha || null, lus.get(p)?.contenu ? lus.get(p).titre : undefined]) });
  const garder = await navigator.serviceWorker?.ready;
  garder?.active?.postMessage({ version: l.version, fichiers: l.f.map(x => x[0]) });
})();
})();
