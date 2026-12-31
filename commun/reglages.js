/* RÉGLAGES DU SITE : nom, textes communs, matières, outils et types de documents.
   Utilisés par l'accueil, les fiches et les outils. */
window.SITE = {
  nom: "Pile ou Phase",
  sousTitre: "génie électrique",
  pied: "Consultation libre. Reproduction interdite sans mon accord.",
  titreAccueil: "Apprendre le génie électrique",
  texteAccueil: "Des cours rangés par matière et des bancs d’essai à manipuler, de la loi des mailles à la commande des moteurs.",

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

  // Parcours conseillé, sur l'accueil
  parcours: ["Électrocinétique", "Physique et électromagnétisme", "Machines électriques", "Électronique de puissance", "Distribution électrique"],

  // Outils interactifs (dossier « outils »). « cours » : matières où l'outil est proposé, avec si besoin
  // des mots du nom de fichier (« Matière|mot|mot ») pour ne le proposer que dans certains cours.
  outils: [
    { fichier: "moteurs-en-coupe.html", nom: "Moteurs en coupe", texte: "Asynchrone, synchrone ou continu : pôles, bobinages, champ et rotor en mouvement, avec 1 à 4 paires de pôles.", vedette: true, trace: "M39 30A30 30 0 1 1 99 30A30 30 0 1 1 39 30M52 30A17 17 0 1 1 86 30A17 17 0 1 1 52 30M69 30L79 20M69 0V7M69 53V60M39 30H46M92 30H99M48 9L53 14M85 46L90 51M90 9L85 14M53 46L48 51",
      cours: ["Machines électriques|continu|tournant|asynchrone|synchrone"] },
    { fichier: "redresseurs.html", nom: "Redresseurs", texte: "Diodes ou thyristors, monophasé ou triphasé : règle l’angle de retard et regarde la tension redressée.", trace: "M4 40Q17 -18 30 40Q43 -18 56 40Q69 -18 82 40Q95 -18 108 40Q121 -18 134 40",
      cours: ["Électronique de puissance|redresseur"] },
    { fichier: "hacheurs.html", nom: "Hacheurs", texte: "Abaisseur, élévateur, inverseur : rapport cyclique, ondulation et conduction discontinue.", trace: "M4 48L30 12L56 48L82 12L108 48L134 12",
      cours: ["Électronique de puissance|hacheur"] },
    { fichier: "pertes.html", nom: "Pertes et échauffement", texte: "Conduction, commutation et dissipateur : jusqu’où monter en fréquence sans griller la puce.", trace: "M4 54H34L52 8L70 54H92L108 14L122 44Q128 53 134 54",
      cours: ["Électronique de puissance|composant|hacheur", "Thermique"] },
    { fichier: "onduleur-mli.html", nom: "Onduleur MLI", texte: "Porteuse, références, tension découpée, courant et spectre, du pont en H au triphasé.", trace: "M4 48V12H12V48H20V12H36V48H42V12H66V48H72V12H86V48H98V12H102V48H124V12H128V48H134",
      cours: ["Électronique de puissance|onduleur", "Machines électriques|commande"] },
    { fichier: "vecteur-espace.html", nom: "Vecteur d’espace, Clarke et Park", texte: "Trois grandeurs alternatives deviennent un seul vecteur, puis deux constantes.", trace: "M69 6L93 18V42L69 54L45 42V18ZM69 30L88 21M69 30H112M69 30V2",
      cours: ["Électronique de puissance|onduleur", "Machines électriques|commande"] },
    { fichier: "champ-tournant.html", nom: "Champ tournant", texte: "Trois bobines fixes, trois courants décalés, un champ qui tourne.", trace: "M43 30A26 26 0 1 1 69 56M69 30L87 12M62 50L69 56L62 62M69 30V34",
      cours: ["Machines électriques|tournant|asynchrone|synchrone"] },
    { fichier: "moteur-continu.html", nom: "Moteur à courant continu", texte: "Hacheur quatre quadrants, couple, vitesse, freinage et inversion du sens de marche.", trace: "M69 4V56M8 30H130M20 10L118 50M20 20L118 60",
      cours: ["Machines électriques|continu", "Dimensionnement motorisation"] },
    { fichier: "moteur-asynchrone.html", nom: "Moteur asynchrone et loi U/f", texte: "La caractéristique de couple se déplace avec la fréquence, et la charge suit.", trace: "M8 44C40 40 78 18 92 8C100 4 104 20 108 54M8 52C60 42 96 30 132 14",
      cours: ["Machines électriques|asynchrone|commande|tournant", "Dimensionnement motorisation"] },
    { fichier: "moteur-synchrone.html", nom: "Moteur synchrone", texte: "Diagramme de Fresnel, angle interne, décrochage, puis pilotage en courants d et q.", trace: "M14 50H120M14 50L96 14L120 50M112 45L120 50L112 55M86 14L96 14L90 22",
      cours: ["Machines électriques|synchrone|commande|tournant"] },
    { fichier: "regulation.html", nom: "Régulation de vitesse", texte: "Boucles de courant et de vitesse : règle le correcteur, limite le courant, charge le moteur.", trace: "M4 54H16C28 54 30 6 46 8C60 10 58 24 72 22C84 20 86 18 134 18M4 18H134",
      cours: ["Automatique et régulation|asservissement|correcteur", "Machines électriques|commande|continu", "Dimensionnement motorisation"] },
    { fichier: "regime-sinusoidal.html", nom: "Circuit RLC en sinusoïdal", texte: "Impédance, déphasage, résonance et diagramme de Fresnel d’un même coup d’œil.", trace: "M4 30Q20 -22 36 30T68 30T100 30T132 30M12 30Q28 2 44 30T76 30T108 30T134 38",
      cours: ["Électrocinétique|sinusoidal"] },
    { fichier: "fourier.html", nom: "Harmoniques de Fourier", texte: "Ajoute les harmoniques un par un, puis filtre pour ne garder que l’utile.", trace: "M4 30L10 10Q16 18 22 11T34 11T46 11T58 11L70 30L76 50Q82 42 88 49T100 49T112 49T124 49L134 30",
      cours: ["Mathématiques|fourier", "Électronique analogique et signaux|signaux"] }
  ],

  // Fichiers encore sur GitHub mais à ne plus afficher (anciennes versions).
  // [ancien, nouveau] : l'ancien n'est caché que si le nouveau est bien en ligne.
  masquer: [
    ["Énergies renouvelables et stockage/Cours - 1 Solaire eolien et stockage.html", "Énergies renouvelables et stockage/Cours - 1 Solaire photovoltaique.html"],
    ["Machines électriques/Cours - 3 Machines a champ tournant.html", "Machines électriques/Cours - 3 Champ tournant et machine asynchrone.html"],
    "Smart Grids/Cours - 01 Transit de puissance AC.html",
    "Smart Grids/Cours - 02 Liaisons HVDC.html",
    "Smart Grids/Cours - 03 Congestion et N-1.html",
    "Smart Grids/Cours - 04 Courant continu et recharge.html",
    "Smart Grids/Cours - 05 FACTS.html",
    "Smart Grids/Cours - 06 Compensation shunt STATCOM.html",
    "Smart Grids/Cours - 07 Compensation serie TCSC.html",
    "Smart Grids/Cours - 08 Shunt ou serie.html",
    "Smart Grids/Cours - 09 Inertie AC et DC.html",
    "Smart Grids/Cours - 10 Modele pour la commande.html"
  ]
};
