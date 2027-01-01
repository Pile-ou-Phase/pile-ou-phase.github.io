/* RÉGLAGES DU SITE : nom, textes communs, matières, outils et types de documents.
   Utilisés par l'accueil, les fiches et les outils. */
window.SITE = {
  nom: "Pile ou Phase",
  sousTitre: "génie électrique",
  compteur: "https://pile-ou-phase.goatcounter.com/count",   // visites du site (GoatCounter, sans cookies) ; vide : rien n'est compté
  pied: "Consultation libre. Reproduction interdite sans mon accord.",
  titreAccueil: "Apprendre le génie électrique",
  texteAccueil: "Des cours rangés par matière, avec des schémas à manipuler, de la loi des mailles à la commande des moteurs.",

  // Une matière = un dossier du même nom sur GitHub, suivi du nom de son icône (liste dans accueil.js).
  // Pour en ajouter une : copie une ligne, ou crée simplement le dossier (il apparaîtra dans « Autres »).
  matieres: [
    { groupe: "Les bases", liste: [
      ["Électrocinétique", "circuit"],
      ["Physique et électromagnétisme", "aimant"],
      ["Chimie", "fiole"],
      ["Mathématiques", "maths"],
      ["Électronique analogique et signaux", "ampli"],
      ["Instrumentation physique", "cadran"],
      ["Informatique et programmation", "code"],
      ["Simulation", "maillage"]
    ]},
    { groupe: "Électrotechnique et commande", liste: [
      ["Machines électriques", "machine"],
      ["Électronique de puissance", "thyristor"],
      ["Dimensionnement motorisation", "moteur"],
      ["Automatique et régulation", "boucle"],
      ["Automatismes industriels", "automate"],
      ["Électronique embarquée", "puce"],
      ["Mobilité électrique", "train"],
      ["CEM", "cem"]
    ]},
    { groupe: "Énergie et réseaux", liste: [
      ["Distribution électrique", "tableau"],
      ["Réseaux électriques", "pylone"],
      ["Haute tension et postes", "transfo"],
      ["Smart Grids", "reseau"],
      ["Énergies renouvelables et stockage", "solaire"],
      ["Production et conversion de l'énergie", "eolienne"],
      ["Enjeux des transitions écologiques", "feuille"]
    ]},
    { groupe: "Sciences de l'ingénieur", liste: [
      ["Bâtiment", "maison"],
      ["Thermique", "thermo"],
      ["RDM", "poutre"],
      ["Matériaux", "cristal"],
      ["Fiabilité et sûreté de fonctionnement", "baignoire"],
      ["Sciences humaines et sociales", "personnes"],
      ["Bibliographie et thèses", "livre"]
    ]}
  ],

  // Le type se lit au début du nom du fichier : « Cours - Intégrales.pdf », « Datasheet - IRF540.pdf ».
  // Entre crochets : les autres mots acceptés. Sans type reconnu, le document va dans « Autres documents ».
  types: [
    ["Cours", ["cours", "poly", "polys"]],
    ["Documents constructeurs", ["constructeur", "constructeurs", "datasheet", "datasheets", "doc constructeur", "document constructeur", "notice"]],
    ["Dossiers techniques", ["dossier", "dossiers", "dossier technique"]],
    ["Outils", ["outil", "outils", "atelier"]]
  ],

  // Parcours conseillé, sur l'accueil
  parcours: ["Électrocinétique", "Physique et électromagnétisme", "Machines électriques", "Électronique de puissance", "Distribution électrique"],

  // Outils interactifs : chacun est glissé dans un cours, à la fin de la section où la notion est expliquée.
  // fichier : page du dossier « outils ». cours : « Matière/début du nom du fichier ». apres : titre de la section (h2 ou h3).
  // En option : nom et texte (sinon ceux de l'outil), fixe : réglages imposés et cachés, depart : réglages de départ.
  outils: [
    { fichier: "regime-sinusoidal.html", cours: "Électrocinétique/Cours - 3", apres: "Résonance du circuit RLC série" },
    { fichier: "fourier.html", cours: "Mathématiques/Cours - 4", apres: "Séries de Fourier" },

    { fichier: "pertes.html", cours: "Électronique de puissance/Cours - 1", apres: "Les composants" },
    { fichier: "redresseurs.html", cours: "Électronique de puissance/Cours - 1", apres: "Redresseurs commandés à thyristors" },
    { fichier: "hacheurs.html", cours: "Électronique de puissance/Cours - 2", apres: "Le hacheur série (Buck)", fixe: { montage: "buck" },
      nom: "Hacheur abaisseur", texte: "Règle le rapport cyclique et les composants. Le curseur sur les courbes montre qui conduit, et la courbe de gain indique si la conduction est continue." },
    { fichier: "hacheurs.html", cours: "Électronique de puissance/Cours - 2", apres: "Les hacheurs élévateur et inverseur", depart: { montage: "boost" },
      nom: "Hacheurs élévateur et inverseur", texte: "Change de montage et compare : la tension de sortie peut dépasser l’entrée, ou changer de signe." },
    { fichier: "onduleur-mli.html", cours: "Électronique de puissance/Cours - 3", apres: "Onduleur triphasé" },
    { fichier: "vecteur-espace.html", cours: "Électronique de puissance/Cours - 3", apres: "Onduleur triphasé", fixe: { vue: "mli" },
      nom: "MLI vectorielle", texte: "Déplace le vecteur de tension demandé dans l’hexagone et regarde combien de temps chaque état de l’onduleur est appliqué." },

    { fichier: "moteurs-en-coupe.html", cours: "Machines électriques/Cours - 2", apres: "Constitution et principe", fixe: { type: "cc" },
      nom: "Machine à courant continu en coupe", texte: "Regarde tourner la machine de l’intérieur et change le nombre de paires de pôles : le collecteur inverse le courant de chaque conducteur quand il change de pôle." },
    { fichier: "moteur-continu.html", cours: "Machines électriques/Cours - 2", apres: "Variation de vitesse et quadrants" },
    { fichier: "regulation.html", cours: "Machines électriques/Cours - 2", apres: "Boucle de vitesse" },
    { fichier: "champ-tournant.html", cours: "Machines électriques/Cours - 3", apres: "Le champ tournant" },
    { fichier: "moteurs-en-coupe.html", cours: "Machines électriques/Cours - 3", apres: "La machine asynchrone : constitution et glissement", fixe: { type: "as" },
      nom: "Machine asynchrone en coupe", texte: "Change le nombre de paires de pôles et le glissement : le champ avance, le rotor le suit avec un peu de retard." },
    { fichier: "moteur-asynchrone.html", cours: "Machines électriques/Cours - 3", apres: "Schéma équivalent, puissances et couple", fixe: { mode: "res" },
      nom: "Couple du moteur asynchrone sur le réseau", texte: "Change la tension et la résistance du rotor : le couple maximal suit le carré de la tension, et la résistance le déplace sans changer sa valeur." },
    { fichier: "moteurs-en-coupe.html", cours: "Machines électriques/Cours - 4", apres: "Constitution et force électromotrice", fixe: { type: "sy" },
      nom: "Machine synchrone en coupe", texte: "Change le nombre de paires de pôles et la charge : le rotor tourne exactement à la vitesse du champ, décalé d’un angle qui grandit avec le couple." },
    { fichier: "moteur-synchrone.html", cours: "Machines électriques/Cours - 4", apres: "Puissance active, puissance réactive et stabilité", fixe: { vue: "res" },
      nom: "Machine synchrone sur le réseau", texte: "L’angle interne fixe le couple et peut décrocher, l’excitation règle la puissance réactive." },
    { fichier: "moteur-asynchrone.html", cours: "Machines électriques/Cours - 5", apres: "Les zones de fonctionnement", fixe: { mode: "uf" },
      nom: "Moteur asynchrone et loi U/f" },
    { fichier: "vecteur-espace.html", cours: "Machines électriques/Cours - 5", apres: "Du triphasé au continu : Clarke et Park", fixe: { vue: "park" },
      nom: "Clarke et Park" },
    { fichier: "moteur-synchrone.html", cours: "Machines électriques/Cours - 5", apres: "Choisir $i_d$ et $i_q$", fixe: { vue: "auto" },
      nom: "Moteur synchrone autopiloté", texte: "Règle directement les deux courants utiles, i<sub>d</sub> et i<sub>q</sub>, et regarde le couple, la tension et la limite de vitesse." },

    { fichier: "bess-chaine.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "La chaîne complète" },
    { fichier: "bess-tension.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "L’état de charge" },
    { fichier: "bess-conteneur.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "La fenêtre de tension" },
    { fichier: "bess-pq.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Puissance active et réactive" },
    { fichier: "bess-rendement.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Le rendement aller-retour" },
    { fichier: "bess-vieillissement.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Surdimensionner ou augmenter" },
    { fichier: "bess-dimensionnement.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Dimensionner une centrale" },
    { fichier: "bess-couplage.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Avec du solaire : couplage AC ou DC" },
    { fichier: "bess-cables.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Les câbles" },
    { fichier: "bess-plan.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Le plan de masse" },
    { fichier: "bess-fcr.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Tenir la fréquence" },
    { fichier: "bess-arbitrage.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Déplacer l’énergie" },
    { fichier: "bess-ecretage.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Écrêter une pointe" },
    { fichier: "bess-rentabilite.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Chiffrer un projet" },
    { fichier: "bess-predesign.html", cours: "Énergies renouvelables et stockage/Dossier - Batteries raccordees", apres: "Du besoin au prédesign" }
  ],

  // Recherche : mots équivalents. Chercher l'un trouve aussi les autres. Pour en ajouter : une ligne par notion.
  synonymes: [
    ["MLI", "PWM", "modulation de largeur d'impulsion"],
    ["MCC", "machine à courant continu", "moteur à courant continu"],
    ["MAS", "machine asynchrone", "moteur asynchrone"],
    ["MSAP", "PMSM", "machine synchrone à aimants permanents", "synchrone à aimants"],
    ["AOP", "ALI", "ampli op", "amplificateur opérationnel", "amplificateur linéaire intégré"],
    ["THD", "taux de distorsion harmonique", "distorsion harmonique"],
    ["hacheur série", "buck", "hacheur abaisseur", "abaisseur"],
    ["hacheur parallèle", "boost", "hacheur élévateur", "élévateur"],
    ["fém", "f.é.m.", "force électromotrice"],
    ["PV", "photovoltaïque", "panneau solaire"],
    ["FOC", "commande vectorielle"],
    ["DDR", "différentiel", "disjoncteur différentiel"],
    ["CEM", "compatibilité électromagnétique"],
    ["RDM", "résistance des matériaux"],
    ["SOC", "état de charge"],
    ["SOH", "état de santé"],
    ["ESR", "résistance série équivalente"],
    ["BESS", "stockage par batteries"],
    ["cos phi", "cos φ", "facteur de puissance"],
    ["AMDEC", "FMEA"],
    ["Clarke", "Concordia"],
    ["SF6", "SF₆", "hexafluorure de soufre"],
    ["HTA", "moyenne tension"],
    ["wattmétrique homopolaire", "PWH", "67N"],
    ["protection de découplage", "H.4", "H.5"],
    ["API", "PLC", "automate programmable"],
    ["éléments finis", "FEM", "MEF"],
    ["Grafcet", "SFC"],
    ["ladder", "langage à contacts"],
    ["RTOS", "noyau temps réel"],
    ["PCB", "circuit imprimé"],
    ["véhicule électrique", "voiture électrique", "BEV"],
    ["SLT", "schéma des liaisons à la terre", "régime de neutre"],
    ["AGCP", "disjoncteur de branchement"],
    ["IRVE", "borne de recharge", "recharge des véhicules électriques"],
    ["GTB", "GTC", "gestion technique du bâtiment"],
    ["CTA", "centrale de traitement d'air"],
    ["VMC", "ventilation mécanique", "simple flux"],
    ["ACV", "analyse de cycle de vie"],
    ["relais thermique", "protection thermique du moteur"],
    ["SF6", "SF₆", "hexafluorure de soufre"],
    ["ASI", "UPS", "alimentation sans interruption"],
    ["TGBT", "tableau général basse tension"],
    ["habilitation", "NF C 18-510", "consignation"]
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
