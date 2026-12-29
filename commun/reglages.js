/* RÉGLAGES DU SITE : nom, textes communs, matières et types de documents.
   Utilisés par l'accueil et par toutes les fiches. */
window.SITE = {
  nom: "Pile ou Phase",
  sousTitre: "génie électrique",
  pied: "Consultation libre. Reproduction interdite sans mon accord.",
  titreAccueil: "Apprendre le génie électrique",
  texteAccueil: "Des cours, des fiches de révision, des exercices et des TP, rangés par matière. Choisis une matière ci-dessous, ou un type de document dans le menu jaune.",

  // Une matière = un dossier du même nom sur GitHub, suivi du nom de son icône (liste dans accueil.js).
  // Pour en ajouter une : copie une ligne, ou crée simplement le dossier (il apparaîtra dans « Autres »).
  matieres: [
    { groupe: "Les bases", liste: [
      ["Électrocinétique", "circuit"],
      ["Physique et électromagnétisme", "aimant"],
      ["Mathématiques", "maths"],
      ["Électronique analogique et signaux", "ampli"],
      ["Instrumentation physique", "cadran"],
      ["Informatique et programmation", "code"]
    ]},
    { groupe: "Électrotechnique et commande", liste: [
      ["Machines électriques", "machine"],
      ["Électronique de puissance", "thyristor"],
      ["Dimensionnement motorisation", "moteur"],
      ["Automatique et régulation", "boucle"],
      ["CEM", "cem"]
    ]},
    { groupe: "Énergie et réseaux", liste: [
      ["Distribution électrique", "tableau"],
      ["Réseaux électriques", "pylone"],
      ["Smart Grids", "reseau"],
      ["Énergies renouvelables et stockage", "solaire"],
      ["Production et conversion de l'énergie", "eolienne"],
      ["Enjeux des transitions écologiques", "feuille"]
    ]},
    { groupe: "Sciences de l'ingénieur", liste: [
      ["Thermique", "thermo"],
      ["RDM", "poutre"],
      ["Matériaux", "cristal"],
      ["Fiabilité et sûreté de fonctionnement", "baignoire"],
      ["Sciences humaines et sociales", "personnes"],
      ["Bibliographie et thèses", "livre"]
    ]}
  ],

  // Le type se lit au début du nom du fichier : « TP - Fourier.pdf », « Cours - Intégrales.pdf ».
  // Entre crochets : les autres mots acceptés. Sans type reconnu, le document va dans « Autres documents ».
  types: [
    ["Fiches de révision", ["fiche", "fiches", "recap", "recaps", "fiche de revision", "fiches de revisions", "resume", "formulaire"]],
    ["Cours", ["cours", "poly", "polys"]],
    ["Exercices et annales", ["exercices", "exercice", "td", "annales", "annale", "examens", "examen", "partiel", "corrige"]],
    ["TP", ["tp", "tps", "travaux pratiques"]],
    ["Documents constructeurs", ["constructeur", "constructeurs", "datasheet", "datasheets", "doc constructeur", "document constructeur", "notice"]],
    ["Projets et exposés", ["projet", "projets", "expose", "exposes", "livrables", "livrable", "rapport"]]
  ],

  // Ordre conseillé aux débutants, sur l'accueil
  parcours: ["Électrocinétique", "Physique et électromagnétisme", "Machines électriques", "Électronique de puissance", "Distribution électrique"]
};
