// ============================================================
// Contenu du portfolio (source unique de vérité)
// ------------------------------------------------------------
// Utilisé par :
//  - l'app Portfolio (affichage complet)
//  - le terminal (commandes whoami / projects / skills)
//  - le seed IndexedDB (fiches texte dans documents/projets/)
// Pour mettre à jour le portfolio, il suffit de modifier ce fichier.
// Données pures : aucune dépendance React / FontAwesome ici.
// ============================================================

export const PROFILE = {
  firstName: "Timothée",
  lastName: "Dray",
  fullName: "Timothée Dray",
  role: "Étudiant en cybersécurité · Développeur full-stack",
  headline: "Je conçois des applications web, puis je les attaque pour mieux les défendre.",
  availability: "Recherche une alternance en cybersécurité · disponible dès maintenant",
  availabilityDetail:
    "Mastère Expert Cybersécurité à Guardia (Lyon), Bac+5 en alternance jusqu'en juillet 2028 : 3 semaines en entreprise, 1 semaine à l'école.",
  location: "Lyon, France",
  avatar: "/portfolio/avatar.png",
  email: "dray.timothee@gmail.com",
  phone: "07 82 46 82 31",
  phoneHref: "tel:+33782468231",
  github: "https://github.com/timothee-dray-pro",
  githubHandle: "timothee-dray-pro",
  // Laisser null masque le lien / bouton correspondant.
  linkedin: "https://www.linkedin.com/in/timoth%C3%A9e-dray-45869a226/" as string | null,
  cvUrl: "/portfolio/cv-timothee-dray.pdf" as string | null,
  // L'alternance recherchée, en un coup d'œil (section Contact, terminal)
  alternance: [
    { label: "Formation", value: "Mastère Expert Cybersécurité, titre RNCP niveau 7" },
    { label: "Rythme", value: "3 semaines en entreprise, 1 semaine à l'école" },
    { label: "Contrat", value: "Apprentissage, jusqu'en juillet 2028" },
    { label: "Disponibilité", value: "Dès maintenant" },
    { label: "Mobilité", value: "Lyon en priorité, toute la France, télétravail possible" },
  ],
  about: [
    "Après une classe préparatoire intégrée à l'EPITA, j'ai suivi la formation de concepteur développeur d'applications de La Capsule (titre RNCP niveau 6, obtenu en avril 2026). J'y ai appris à livrer des applications complètes, du back-end Node.js / Express au front-end React / Next.js, seul comme en équipe.",
    "Je me spécialise aujourd'hui en cybersécurité avec le Mastère Expert Cybersécurité de Guardia. Mes projets récents mêlent les deux : Sentinelle, un système de détection d'intrusion qui repère les attaques dans les journaux et prévient en direct, un laboratoire OWASP Top 10 où chaque faille est exploitée, corrigée puis détectée, des agents IA qui travaillent pour moi au quotidien, et des applications où la sécurité est pensée dès la conception.",
    "Je développe aussi Perpendo, une micro-entreprise montée avec Gabriel Favre : nous créons des sites, des applications et des assistants IA pour les TPE et PME lyonnaises.",
    "En parallèle de mes études, j'ai été responsable de salle en restauration pendant deux ans : gestion du stress en plein rush, coordination d'équipe et sens du service sont devenus des réflexes.",
  ],
  interests: [
    { label: "Escalade, tennis de table, basket", icon: "sport" },
    { label: "Piano", icon: "music" },
    { label: "Échecs (Chess Bar, chess.com)", icon: "chess" },
    { label: "Deux mois de voyage au Chili", icon: "travel" },
    { label: "Nouvelles technologies, jeux vidéo", icon: "tech" },
  ],
  languages: [
    { label: "Français", level: "Langue maternelle" },
    { label: "Anglais", level: "B2" },
  ],
};

// ------------------------------------------------------------
// Projets
// ------------------------------------------------------------

export type ProjectCategory = "cyber" | "ia" | "fullstack" | "mobile" | "formation";

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  cyber: "Cybersécurité",
  ia: "IA & agents",
  fullstack: "Full-stack",
  mobile: "Mobile",
  formation: "Formation",
};

export interface ProjectImage {
  src: string;
  alt: string;
  format?: "wide" | "phone"; // "phone" : capture verticale de téléphone
}

export interface ProjectLink {
  label: string;
  url: string;
  kind: "github" | "demo";
}

export interface Project {
  id: string; // sert aussi de nom de fichier dans documents/projets/
  name: string;
  tagline: string;
  categories: ProjectCategory[];
  period: string;
  status: string;
  context: string;
  description: string[];
  role?: string; // ma part, pour les projets d'équipe
  highlights: string[];
  metrics?: { value: string; label: string }[];
  stack: string[];
  images: ProjectImage[];
  cover: { icon: string; from: string; to: string }; // visuel si pas d'image
  links: ProjectLink[];
  featured?: boolean;
}

const GH = "https://github.com/timothee-dray-pro";

export const PROJECTS: Project[] = [
  {
    id: "sentinelle",
    name: "Sentinelle",
    tagline:
      "Un système de détection d'intrusion léger : il lit les journaux, repère les attaques connues et prévient l'analyste en direct, en moins d'une seconde.",
    categories: ["cyber", "fullstack"],
    period: "Déc. 2026",
    status: "v1.0 terminée",
    context: "Projet personnel · cybersécurité défensive (blue team)",
    description: [
      "Sentinelle collecte les journaux d'un serveur web, de l'authentification et d'une application, les normalise, applique des règles de détection reliées à MITRE ATT&CK, regroupe les alertes en incidents et les affiche en temps réel dans un tableau de bord.",
      "Un agent Python suit les fichiers (rotation comprise) et les envoie par lots à un serveur Express + TypeScript. Le moteur de règles YAML gère seuils, séquences et cooldown, puis donne à chaque alerte un score de 0 à 100 que l'analyste peut décomposer.",
      "Pour le prouver, un simulateur Flask joue sept attaques sur des données 100 % synthétiques, et un script d'évaluation mesure le taux de détection et de fausses alertes à chaque modification du code : la CI échoue si les seuils ne sont plus atteints.",
    ],
    highlights: [
      "Agent Python : suivi des fichiers avec gestion de la rotation, normalisation de trois formats de journaux, envoi par lots avec reprise ; aucune capture réseau",
      "7 règles de détection YAML validées par zod et reliées à MITRE ATT&CK : force brute, password spraying, scan de répertoires, injection SQL, traversée de chemin, connexion suspecte, SSRF",
      "Corrélation des alertes en incidents par adresse IP, score détaillé (sévérité, volume, réputation de l'IP) et cooldown pour limiter le bruit",
      "Tableau de bord React + Tailwind en temps réel (Socket.IO avec rejeu après reconnexion), éditeur de règles validé pendant la frappe, mode sombre, accessibilité WCAG AA vérifiée par axe",
      "Sécurité : rôles lecteur, analyste et administrateur, mots de passe argon2id, clés d'agent hachées et affichées une seule fois, protection CSRF, journal d'audit",
      "Simulateur Flask de 7 scénarios avec vérité terrain séparée ; évaluation sur plus de 8 000 événements étiquetés, avec seuils bloquants en CI",
      "MongoDB pour les événements et les alertes, PostgreSQL pour les comptes, les règles et l'audit ; les six services se lancent avec docker compose up",
      "CI GitHub Actions : ruff, mypy strict, eslint, tests, évaluation, build Docker, test de bout en bout Playwright, pip-audit, npm audit et gitleaks",
    ],
    metrics: [
      { value: "97,1 %", label: "des attaques simulées détectées" },
      { value: "0,7 %", label: "de fausses alertes" },
      { value: "0,74 s", label: "du journal à l'alerte (p95)" },
      { value: "275", label: "tests automatisés" },
    ],
    stack: [
      "Python",
      "Flask",
      "Node.js",
      "Express",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "MongoDB",
      "PostgreSQL",
      "Socket.IO",
      "Docker Compose",
      "GitHub Actions",
      "Playwright",
    ],
    images: [
      {
        src: "/portfolio/sentinelle-dashboard.png",
        alt: "Vue d'ensemble : compteurs, événements par minute, flux d'alertes en direct et incidents à traiter",
      },
      {
        src: "/portfolio/sentinelle-demo.gif",
        alt: "Démonstration : un scénario de force brute lancé depuis le simulateur apparaît en direct, puis l'incident et le détail de l'alerte",
      },
      {
        src: "/portfolio/sentinelle-alerte.png",
        alt: "Détail d'une alerte : technique MITRE ATT&CK, score détaillé et lignes de journal à l'origine de l'alerte",
      },
      {
        src: "/portfolio/sentinelle-regles.png",
        alt: "Éditeur de règles YAML : la validation en temps réel signale une erreur à la ligne 7",
      },
      {
        src: "/portfolio/sentinelle-sombre.png",
        alt: "Le tableau de bord en mode sombre",
      },
    ],
    cover: { icon: "watchtower", from: "#042f2e", to: "#0f766e" },
    links: [{ label: "Code source", url: `${GH}/sentinelle`, kind: "github" }],
    featured: true,
  },
  {
    id: "owasp-lab",
    name: "OWASP Lab",
    tagline:
      "Attaquer, détecter, corriger : les 10 failles web les plus critiques, en version vulnérable et en version corrigée.",
    categories: ["cyber"],
    period: "Oct. – déc. 2026",
    status: "v1.0 terminée",
    context: "Projet personnel · cybersécurité offensive et défensive",
    description: [
      "Un laboratoire qui reproduit l'OWASP Top 10 (2021). Chaque faille existe en version vulnérable et en version corrigée, avec un exploit reproductible et un rapport de pentest simplifié.",
      "Côté défense, les applications envoient leurs événements de sécurité à un collecteur qui applique des règles de détection (force brute, scan, injection, SSRF) et pousse les alertes en direct sur un tableau de bord.",
      "L'objectif : montrer les deux côtés du métier, trouver une faille, la corriger et la détecter, avec des preuves vérifiées automatiquement à chaque modification du code.",
    ],
    highlights: [
      "10 modules OWASP (A01 à A10) reliés à leurs CWE, chacun avec exploit, correctif et write-up",
      "Outils offensifs maison en ligne de commande : scanner, force brute, sondes d'injection SQL et SSRF, limités à une liste blanche de cibles locales",
      "Collecteur Express + TypeScript : 4 règles de détection et alertes temps réel via Socket.IO",
      "Tableau de bord React (Vite, Tailwind, Recharts) : flux d'alertes en direct et détail des preuves",
      "20 tests d'exploitation : l'exploit réussit sur la version vulnérable et échoue sur la version corrigée",
      "CI GitHub Actions : ruff, mypy strict, pytest, pip-audit, npm audit, gitleaks et test de bout en bout Playwright",
      "Stack complète lancée en une commande avec Docker Compose, tous les ports liés à 127.0.0.1",
      "Documentation : 15 décisions d'architecture (ADR), 10 rapports de pentest, correspondance OWASP / CWE",
    ],
    metrics: [
      { value: "20", label: "tests d'exploitation" },
      { value: "< 3 s", label: "de l'attaque à l'alerte" },
      { value: "< 6 ms", label: "API d'alertes (p95, 10 000 événements)" },
      { value: "> 90 %", label: "de couverture (outils, collecteur)" },
    ],
    stack: [
      "Python",
      "Flask",
      "PostgreSQL",
      "Node.js",
      "Express",
      "TypeScript",
      "MongoDB",
      "Socket.IO",
      "React",
      "Tailwind CSS",
      "Docker Compose",
      "GitHub Actions",
      "Playwright",
    ],
    images: [
      {
        src: "/portfolio/owasp-dashboard.png",
        alt: "Tableau de bord : vue d'ensemble des alertes et des événements par minute",
      },
      {
        src: "/portfolio/owasp-demo.gif",
        alt: "Démonstration : une attaque par force brute déclenche une alerte en direct",
      },
      {
        src: "/portfolio/owasp-alerte.png",
        alt: "Détail d'une alerte de force brute avec ses preuves",
      },
    ],
    cover: { icon: "shield", from: "#0f172a", to: "#1e3a8a" },
    links: [{ label: "Code source", url: `${GH}/owasp-lab`, kind: "github" }],
  },
  {
    id: "equipe-alternance",
    name: "Équipe alternance",
    tagline:
      "Une équipe d'agents IA qui repère les offres d'alternance, prépare chaque candidature et me la soumet sur Telegram avant de l'envoyer.",
    categories: ["ia", "fullstack"],
    period: "Nov. – déc. 2026",
    status: "En service",
    context: "Projet personnel · agents IA (Claude)",
    description: [
      "Le marché de l'alternance est saturé : une offre reçoit des centaines de candidatures en deux jours. J'ai donc construit une équipe d'agents qui travaille pour moi, pour qu'une candidature soit prête à valider quelques minutes après la parution de l'offre.",
      "La veille collecte les offres toutes les 10 à 15 minutes, un superviseur garde celles qui touchent à l'informatique, la rédaction adapte le titre du CV et la lettre de motivation, puis l'agent de candidature lit le formulaire de l'employeur et prépare chaque valeur.",
      "Rien ne part sans moi : je reçois la candidature complète sur Telegram (les deux PDF, le résumé et tout ce qui sera saisi) et je valide ou refuse d'un bouton, depuis le bot ou depuis un tableau de bord protégé par mot de passe.",
    ],
    highlights: [
      "Cinq blocs : veille, superviseur, rédaction, candidature et relances ; chaque offre suit des statuts tracés dans PostgreSQL avec un journal d'événements",
      "Quatre sources : HelloWork, La bonne alternance (API de l'État), Indeed et les alertes e-mail Welcome to the Jungle",
      "Bot Telegram avec boutons Valider / Refuser, qui n'obéit qu'à ma propre conversation",
      "Rédaction avec Claude : titre du CV et lettre adaptés à chaque offre, sans jamais inventer une compétence ; les PDF sont régénérés si je retouche un texte",
      "Envoi prouvé : l'agent vérifie la page ou l'e-mail de confirmation et le garde ; sinon, l'offre passe en « à vérifier »",
      "Sécurité : verrou par offre (jamais deux envois), dédoublonnage, annonces traitées comme du contenu non fiable (aucune consigne qu'elles contiennent n'est suivie), secrets hors du dépôt",
      "Tableau de bord FastAPI installable sur téléphone : mot de passe haché en PBKDF2 (600 000 itérations), tentatives limitées, CSP stricte",
      "Relance proposée après 10 jours sans réponse ; Charles, mon assistant, met à jour le statut quand un recruteur répond",
    ],
    metrics: [
      { value: "10–15 min", label: "entre deux passages de la veille" },
      { value: "4", label: "sources d'offres" },
      { value: "46", label: "tests automatisés" },
      { value: "0", label: "envoi sans ma validation" },
    ],
    stack: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Claude API",
      "Telegram Bot API",
      "Jinja2",
      "PWA",
      "Electron",
      "Neon",
      "Vercel",
    ],
    images: [
      {
        src: "/portfolio/alternance-accueil.jpg",
        alt: "Tableau de bord : les offres à valider et l'état du robot (données de démonstration)",
      },
      {
        src: "/portfolio/alternance-offre.jpg",
        alt: "Fiche d'une offre : tout ce que l'agent saisira dans le formulaire, modifiable avant l'envoi (données de démonstration)",
      },
      {
        src: "/portfolio/alternance-suivi.jpg",
        alt: "Suivi des candidatures envoyées, relancées et des entretiens (données de démonstration)",
      },
      {
        src: "/portfolio/alternance-mobile.jpg",
        alt: "Le même tableau de bord sur téléphone (données de démonstration)",
        format: "phone",
      },
    ],
    cover: { icon: "robot", from: "#052e16", to: "#15803d" },
    links: [],
  },
  {
    id: "charles",
    name: "Charles",
    tagline:
      "Mon assistant personnel IA : il trie mes mails, tient mon agenda et me répond à voix haute.",
    categories: ["ia"],
    period: "Nov. – déc. 2026",
    status: "Utilisé au quotidien",
    context: "Projet personnel · assistant vocal (Claude)",
    description: [
      "Charles est un secrétaire personnel construit sur Claude. Chaque matin à 8 h, il trie mes boîtes mail, met mon agenda à jour et me rédige un compte rendu : urgences, journée, mails importants, échéances de la semaine.",
      "Il a sa propre application Mac : je lui parle, il écoute, réfléchit, agit puis répond à voix haute. Une orbe animée montre en direct ce qu'il est en train de faire.",
      "Sa personnalité est écrite à la main (sarcastique, façon Donna dans Suits, avec un léger accent lyonnais), mais les mails qu'il rédige pour moi restent toujours professionnels.",
    ],
    highlights: [
      "23 outils mis à la disposition de Claude (tool use) : Gmail, Google Agenda, fichiers, terminal, recherche web, mémoire",
      "Reconnaissance vocale native macOS écrite en Swift, synthèse vocale ElevenLabs",
      "Connexion Google par OAuth 2.0, clés rangées dans le trousseau macOS : aucun secret dans les fichiers",
      "Garde-fous écrits dans sa fiche de poste : aucune suppression définitive, aucun envoi sensible sans mon accord, aucune consigne suivie depuis un mail ou une page web",
      "Mémoire persistante (préférences, choses à retenir) et compte rendu de chaque action",
      "Relié à l'équipe alternance : il met à jour une candidature quand un recruteur répond",
    ],
    stack: [
      "Electron",
      "Node.js",
      "Claude API",
      "Tool use",
      "Swift",
      "ElevenLabs",
      "Gmail API",
      "Google Calendar API",
      "OAuth 2.0",
      "Canvas",
    ],
    images: [
      {
        src: "/portfolio/charles-conversation.jpg",
        alt: "Une conversation avec Charles et son orbe animée (données d'exemple)",
      },
      {
        src: "/portfolio/charles-ecoute.jpg",
        alt: "Charles vous écoute : l'orbe réagit à la voix (données d'exemple)",
      },
      {
        src: "/portfolio/charles-action.jpg",
        alt: "Charles agit : il consulte l'agenda et les mails avant de répondre (données d'exemple)",
      },
    ],
    cover: { icon: "assistant", from: "#1e1b4b", to: "#6d28d9" },
    links: [],
  },
  {
    id: "perpendo",
    name: "Perpendo",
    tagline:
      "Ma micro-entreprise : sites, applications et assistants IA pour les TPE et PME lyonnaises.",
    categories: ["fullstack", "ia"],
    period: "Depuis juil. 2026",
    status: "En ligne",
    context: "Micro-entreprise · en duo avec Gabriel Favre",
    description: [
      "Perpendo accompagne les TPE et PME de Lyon et des alentours : sites et applications, assistants IA, répondeurs téléphoniques et automatisations, en six offres pensées pour la façon dont les clients travaillent déjà.",
      "Nous sommes deux : Gabriel Favre, fondateur, s'occupe de la relation client ; je conçois et développe les sites, les applications et les agents IA.",
      "Pour trouver nos premiers clients, j'ai aussi construit un agent de prospection qui rédige des e-mails personnalisés à partir des informations publiques de chaque entreprise.",
    ],
    role: "Conception et développement : le site, le formulaire de devis, les maquettes d'exemples et l'agent de prospection.",
    highlights: [
      "Site Next.js en TypeScript strict, pensé d'abord pour le téléphone",
      "Demande de devis en ligne reliée à Google Sheets par Google Apps Script : chaque demande arrive directement dans notre tableau de suivi",
      "Référencement soigné : données structurées JSON-LD et métadonnées propres à chaque page",
      "Page d'exemples : maquettes d'applications métier (planning de chantier, rapport d'intervention sur mobile)",
      "Agent de prospection avec Claude : 180 e-mails personnalisés préparés à partir d'une recherche d'entreprises",
    ],
    stack: ["Next.js", "React", "TypeScript", "CSS Modules", "Google Apps Script", "Google Sheets", "JSON-LD", "Claude API"],
    images: [
      {
        src: "/portfolio/perpendo-accueil.jpg",
        alt: "Page d'accueil de perpendo.fr",
      },
      {
        src: "/portfolio/perpendo-offres.jpg",
        alt: "Les six offres de Perpendo",
      },
      {
        src: "/portfolio/perpendo-exemples.jpg",
        alt: "Exemples d'applications métier : planning de chantier et rapport d'intervention",
      },
      {
        src: "/portfolio/perpendo-devis.jpg",
        alt: "Le formulaire de demande de devis",
      },
      {
        src: "/portfolio/perpendo-mobile.jpg",
        alt: "Le site sur téléphone",
        format: "phone",
      },
    ],
    cover: { icon: "briefcase", from: "#0b1220", to: "#1d4ed8" },
    links: [{ label: "Voir le site", url: "https://www.perpendo.fr", kind: "demo" }],
  },
  {
    id: "budget-a-deux",
    name: "Budget à deux",
    tagline: "Application web installable pour gérer à deux un budget hebdomadaire commun.",
    categories: ["fullstack"],
    period: "Nov. 2026",
    status: "Terminé",
    context: "Projet personnel · PWA",
    description: [
      "Chacun ajoute ses dépenses depuis son téléphone et voit immédiatement ce qu'il reste dans chaque catégorie. L'écran principal est un diagramme de Venn : un budget personnel de chaque côté, les courses communes au centre.",
      "Volontairement sans bibliothèque d'interface, d'authentification ni d'ORM : le CSS, les sessions et le SQL sont écrits à la main, avec une attention particulière à la sécurité.",
    ],
    highlights: [
      "Mots de passe hachés avec scrypt (sel unique, paramètres OWASP), comparés en temps constant",
      "Sessions aléatoires de 256 bits dont seule l'empreinte est stockée ; cookie __Host-, HttpOnly, Secure, SameSite",
      "Tentatives de connexion limitées par IP et par compte, requêtes SQL toujours paramétrées",
      "Content Security Policy stricte avec nonce, HSTS, protection contre l'intégration en iframe",
      "Montants en centimes entiers et dates en jours calendaires à Paris : aucune erreur d'arrondi ni de fuseau",
      "Interface optimiste et idempotente : une requête renvoyée n'est enregistrée qu'une fois",
      "Installable sur iPhone et Android, thème sombre, couleurs vérifiées pour le daltonisme",
    ],
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Neon", "PGlite", "Vercel", "PWA"],
    images: [
      {
        src: "/portfolio/budget-semaine.jpg",
        alt: "La semaine : deux cercles qui se vident et les budgets par catégorie",
        format: "phone",
      },
      {
        src: "/portfolio/budget-ajout.jpg",
        alt: "Ajout d'une dépense, avec le reste calculé en direct",
        format: "phone",
      },
      {
        src: "/portfolio/budget-historique.jpg",
        alt: "Historique des semaines passées",
        format: "phone",
      },
      {
        src: "/portfolio/budget-sombre.jpg",
        alt: "Le thème sombre",
        format: "phone",
      },
    ],
    cover: { icon: "wallet", from: "#3b0764", to: "#7c3aed" },
    links: [{ label: "Code source", url: `${GH}/budget-a-deux`, kind: "github" }],
  },
  {
    id: "myteacher",
    name: "MyTeacher",
    tagline:
      "Plateforme pour professeurs particuliers : cours, emploi du temps, élèves, facturation et messagerie.",
    categories: ["fullstack", "formation"],
    period: "Fév. – mars 2026",
    status: "Soutenu devant jury",
    context: "Projet de fin de formation La Capsule · équipe de 4",
    description: [
      "Une application qui centralise l'activité d'un professeur particulier : planning des cours, fiches élèves, ressources pédagogiques, paiements et factures, messagerie avec les élèves.",
      "Deux espaces distincts : le professeur invite ses élèves par un lien sécurisé, l'élève retrouve ensuite son planning, ses ressources et ses échanges.",
    ],
    role: "Développement front-end de l'espace élève et des écrans d'authentification : tableau de bord élève, fiche élève, connexion, inscription professeur, calendrier en vue semaine et carte d'alertes.",
    highlights: [
      "Authentification JWT en cookie httpOnly, inscription élève uniquement sur invitation, réinitialisation du mot de passe par e-mail",
      "Messagerie en temps réel avec Socket.IO et contrôle d'accès aux conversations",
      "Génération de factures PDF (PDFKit) stockées sur Cloudinary",
      "Calendrier des cours côté professeur et côté élève",
      "Travail d'équipe sur Git : branches, fusions et résolution de conflits (plus de 370 commits)",
    ],
    stack: [
      "Next.js",
      "React",
      "Redux",
      "Ant Design",
      "Node.js",
      "Express",
      "MongoDB",
      "Socket.IO",
      "JWT",
      "PDFKit",
      "Cloudinary",
    ],
    images: [
      {
        src: "/portfolio/myteacher-dashboard.jpg",
        alt: "Tableau de bord du professeur : élèves, suivi des paiements et planning de la semaine (données de démonstration)",
      },
      {
        src: "/portfolio/myteacher-paiements.jpg",
        alt: "Paiements et factures, avec filtres et export (données de démonstration)",
      },
      {
        src: "/portfolio/myteacher-connexion.jpg",
        alt: "Page de connexion : les élèves ne s'inscrivent que sur invitation",
      },
    ],
    cover: { icon: "teacher", from: "#7c2d12", to: "#ea580c" },
    links: [{ label: "Code source", url: `${GH}/MVP-MyTeacher`, kind: "github" }],
  },
  {
    id: "cooknote",
    name: "CookNote",
    tagline: "Application web pour créer, organiser et retrouver ses recettes de cuisine.",
    categories: ["fullstack"],
    period: "Mars 2026",
    status: "En ligne",
    context: "Projet personnel",
    description: [
      "CookNote permet de créer ses propres recettes, d'y ajouter des ingrédients (quantités, unités) et des étapes de préparation, puis de les retrouver grâce à la recherche et aux tags.",
      "Un projet full-stack conçu de A à Z : API REST avec Express, base MongoDB Atlas, gestion d'état Redux côté client et interface responsive.",
    ],
    highlights: [
      "Authentification des utilisateurs par token",
      "Création, modification et suppression de recettes ; ingrédients et étapes gérés dynamiquement",
      "Réorganisation des étapes par glisser-déposer",
      "Recherche en temps réel et filtrage par tags",
      "Images des recettes hébergées sur Cloudinary, application déployée sur Vercel",
    ],
    stack: ["Next.js", "React", "Redux", "CSS Modules", "Node.js", "Express", "MongoDB Atlas", "Cloudinary"],
    images: [
      {
        src: "/portfolio/cooknote-accueil.jpg",
        alt: "Page d'accueil de CookNote",
      },
      {
        src: "/portfolio/cooknote-ajout.jpg",
        alt: "Création d'une recette : photo, temps, difficulté, tags, ingrédients, étapes et dressage",
      },
    ],
    cover: { icon: "cook", from: "#9a3412", to: "#f97316" },
    links: [
      { label: "Voir le site", url: "https://cook-note-xi.vercel.app", kind: "demo" },
      { label: "Code source", url: `${GH}/CookNote`, kind: "github" },
    ],
  },
  {
    id: "duolist",
    name: "DuoList",
    tagline: "Application mobile de liste de tâches à deux, avec points et récompenses.",
    categories: ["mobile"],
    period: "Mai – juil. 2026",
    status: "Application mobile",
    context: "Projet personnel · React Native",
    description: [
      "Une liste de tâches partagée à deux : chaque tâche accomplie rapporte des points, que l'on dépense ensuite dans des récompenses choisies par son ou sa partenaire.",
      "Une app native construite avec Expo, reliée à une API Express / MongoDB pour synchroniser les tâches et les récompenses des deux comptes.",
    ],
    highlights: [
      "Planning de la journée heure par heure, tâches avec horaires et points",
      "Récompenses personnalisables (emoji, titre, coût) ; à l'achat, l'autre personne est prévenue par un SMS pré-rempli",
      "Comptes liés par e-mail pour former un duo",
      "Kit d'interface maison, écrans de chargement squelettes et messages d'erreur",
      "Navigation par onglets et par piles (React Navigation), état global avec Redux Toolkit",
      "API Express / MongoDB : utilisateurs, tâches, récompenses ; build Expo EAS pour Android et iOS",
    ],
    stack: ["React Native", "Expo", "Redux Toolkit", "React Navigation", "Node.js", "Express", "MongoDB"],
    images: [
      {
        src: "/portfolio/duolist-taches.jpg",
        alt: "La journée heure par heure et les tâches à faire (données de démonstration)",
        format: "phone",
      },
      {
        src: "/portfolio/duolist-recompenses.jpg",
        alt: "Les récompenses à échanger contre ses points (données de démonstration)",
        format: "phone",
      },
      {
        src: "/portfolio/duolist-accueil.jpg",
        alt: "L'écran d'accueil de DuoList",
        format: "phone",
      },
    ],
    cover: { icon: "duolist", from: "#4338ca", to: "#7f77dd" },
    links: [{ label: "Code source", url: `${GH}/ToDoList-Partner`, kind: "github" }],
  },
  {
    id: "prof-ia",
    name: "Prof IA & dashboards de révision",
    tagline:
      "Claude en professeur particulier : cours, exercices et tableaux de bord de révision pour mon mastère en cybersécurité.",
    categories: ["ia", "cyber"],
    period: "Sept. – déc. 2026",
    status: "Utilisé pour mes cours",
    context: "Projet personnel · Mastère Expert Cybersécurité (Guardia)",
    description: [
      "Pour préparer mon mastère, j'utilise Claude comme professeur particulier : à partir du cahier des charges de chaque module, il produit un cours complet, des QCM, des flashcards et des exercices pratiques avec leurs corrections.",
      "Chaque module a son tableau de bord : un planning jour par jour, la progression globale, le programme du jour (cours, flashcards, exercices) et des notes, dans une seule page HTML qui retient ma progression.",
      "Avant la rentrée, j'ai suivi la même méthode pour une remise à niveau en sept matières : réseau, ISR, Linux et Windows, Java, langage C, reverse engineering et DevSecOps.",
    ],
    highlights: [
      "Dashboard du module UE1-1 : planning sur 43 jours, progression, programme quotidien, notes et thème sombre",
      "Modules couverts : Advanced Active Directory Exploitation, Offensive Development & contournement d'AV / EDR",
      "Application de flashcards pour réviser les notions clés",
      "Lab Active Directory monté avec des scripts PowerShell : Windows Server 2022 promu contrôleur de domaine, puis peuplé d'objets AD",
      "Sept polys de remise à niveau, chacun avec ses exercices et ses corrections",
    ],
    stack: ["Claude", "HTML", "CSS", "JavaScript", "localStorage", "PowerShell", "Windows Server", "Active Directory"],
    images: [
      {
        src: "/portfolio/revision-dashboard.jpg",
        alt: "Le dashboard de formation du module UE1-1 : planning, progression et programme du jour",
      },
    ],
    cover: { icon: "graduation", from: "#172554", to: "#0369a1" },
    links: [],
  },
  {
    id: "portfolio-os",
    name: "Portfolio OS",
    tagline: "Ce site : un portfolio interactif sous forme de bureau Windows, codé de zéro.",
    categories: ["fullstack"],
    period: "Depuis juil. 2026",
    status: "Vous êtes dedans",
    context: "Projet personnel",
    description: [
      "Un environnement de bureau complet dans le navigateur : fenêtres déplaçables et redimensionnables avec gestion du focus, barre des tâches, menu Démarrer, explorateur de fichiers, terminal, bloc-notes et jeux.",
      "Le système de fichiers est stocké dans IndexedDB : ce que vous créez dans l'explorateur ou le terminal est toujours là après un rechargement.",
    ],
    highlights: [
      "Gestionnaire de fenêtres maison : déplacement, redimensionnement dans 8 directions, réduction, plein écran, z-index",
      "Système de fichiers virtuel sur IndexedDB : création, déplacement récursif, renommage, suppression, migrations",
      "Terminal (ls, cd, cat, mkdir, touch, rm, mv, whoami, projects, skills…) branché sur le même système de fichiers",
      "Calculatrice fondée sur l'algorithme Shunting-yard de Dijkstra",
      "Puissance 4 avec IA minimax et mode en ligne via un serveur WebSocket Python",
      "Morpion contre une IA minimax imbattable ou à deux sur le même écran, Démineur avec records",
      "Thème clair / sombre, fond d'écran et couleur des fenêtres personnalisables",
    ],
    stack: ["Next.js", "React", "TypeScript", "Zustand", "IndexedDB", "Framer Motion", "dnd-kit", "Python", "WebSocket"],
    images: [
      {
        src: "/portfolio/portfolio-os.jpg",
        alt: "Le bureau de Portfolio OS en thème sombre : la fenêtre Portfolio et une partie de Morpion contre l'IA",
      },
    ],
    cover: { icon: "desktop", from: "#1e293b", to: "#2f6fdb" },
    links: [{ label: "Code source", url: `${GH}/portefolio`, kind: "github" }],
  },
  {
    id: "hackatweet",
    name: "Hackatweet",
    tagline: "Réseau social façon Twitter, réalisé en équipe lors d'un hackathon.",
    categories: ["formation"],
    period: "Fév. 2026",
    status: "Hackathon",
    context: "La Capsule · hackathon en équipe",
    description: [
      "Un clone de Twitter : inscription et connexion, publication et suppression de tweets, likes, hashtags et tendances.",
    ],
    role: "Routes back-end des tweets (création, récupération de l'utilisateur par son token) et fil d'actualité côté front-end.",
    highlights: [
      "API REST Express : utilisateurs, tweets, likes et tendances",
      "Authentification par token",
      "Fil d'actualité et tendances côté Next.js, état partagé avec Redux",
    ],
    stack: ["Next.js", "React", "Redux", "Node.js", "Express", "MongoDB"],
    images: [],
    cover: { icon: "tweet", from: "#0c4a6e", to: "#0ea5e9" },
    links: [{ label: "Code source", url: `${GH}/hackatweet`, kind: "github" }],
  },
];

// ------------------------------------------------------------
// Compétences
// ------------------------------------------------------------

export interface SkillGroup {
  id: string;
  title: string;
  icon: string;
  items: string[];
}

export const SKILLS: SkillGroup[] = [
  {
    id: "cyber",
    title: "Cybersécurité",
    icon: "shield",
    items: [
      "OWASP Top 10",
      "Tests d'intrusion web",
      "Détection d'intrusion et journalisation",
      "MITRE ATT&CK",
      "Authentification / autorisation",
      "Chiffrement, hachage",
      "Sécurité réseau et systèmes",
    ],
  },
  {
    id: "pentest",
    title: "Pentest & outils",
    icon: "bug",
    items: ["Nmap", "Wireshark", "Burp Suite", "Metasploit", "gitleaks", "pip-audit / npm audit"],
  },
  {
    id: "network",
    title: "Réseau & systèmes",
    icon: "network",
    items: [
      "TCP/IP, UDP",
      "HTTP/HTTPS",
      "LAN/WAN, VLAN, VPN",
      "Routage, adressage et sous-réseaux",
      "DNS, DHCP, NTP",
      "Pare-feu",
      "Active Directory",
      "Linux",
      "Windows",
      "Virtualisation",
      "Supervision (Centreon)",
    ],
  },
  {
    id: "dev",
    title: "Développement",
    icon: "code",
    items: [
      "Python",
      "TypeScript",
      "JavaScript",
      "C",
      "C#",
      "Bash",
      "PowerShell",
      "React",
      "Next.js",
      "React Native",
      "Node.js",
      "Express",
      "Flask",
      "FastAPI",
      "Electron",
      "HTML/CSS",
      "Tailwind CSS",
    ],
  },
  {
    id: "ia",
    title: "IA & automatisation",
    icon: "robot",
    items: [
      "Claude API (tool use)",
      "Agents IA multi-étapes",
      "Prompt engineering",
      "Protection contre l'injection de prompt",
      "Bots Telegram",
      "Google Apps Script",
      "API Google (Gmail, Agenda, OAuth 2.0)",
    ],
  },
  {
    id: "data",
    title: "Bases de données & API",
    icon: "database",
    items: ["SQL", "PostgreSQL", "MongoDB / Mongoose", "API REST", "WebSocket", "IndexedDB"],
  },
  {
    id: "devsecops",
    title: "DevSecOps & outils",
    icon: "tools",
    items: [
      "Git / GitHub",
      "GitHub Actions",
      "Docker / Compose",
      "Tests (pytest, Jest, Vitest, Playwright)",
      "VS Code",
      "Suite JetBrains",
    ],
  },
];

export const SOFT_SKILLS = [
  "Autonomie",
  "Capacité d'apprentissage",
  "Rigueur",
  "Résolution de problèmes",
  "Travail en équipe",
  "Communication",
  "Organisation",
  "Gestion du stress",
];

// ------------------------------------------------------------
// Parcours
// ------------------------------------------------------------

export interface TimelineEntry {
  id: string;
  kind: "education" | "work";
  period: string;
  title: string;
  place: string;
  description: string;
  current?: boolean;
}

export const TIMELINE: TimelineEntry[] = [
  {
    id: "guardia",
    kind: "education",
    period: "2026 – 2028",
    title: "Mastère Expert Cybersécurité",
    place: "Guardia Cybersecurity School · Lyon",
    description:
      "Formation Bac+5 en alternance préparant le titre RNCP niveau 7 « Expert en cybersécurité des données, systèmes et réseaux ». 1re année en cours.",
    current: true,
  },
  {
    id: "perpendo",
    kind: "work",
    period: "Depuis juil. 2026",
    title: "Conception et développement",
    place: "Perpendo (micro-entreprise) · Lyon",
    description:
      "En duo avec Gabriel Favre : sites, applications et assistants IA pour les TPE et PME lyonnaises. Je conçois et développe le site perpendo.fr, le formulaire de devis et un agent de prospection.",
    current: true,
  },
  {
    id: "brasserie",
    kind: "work",
    period: "Avr. – juin 2026",
    title: "Employé polyvalent en restauration",
    place: "Brasserie Le République · Lyon",
    description:
      "Adaptation rapide à une nouvelle équipe et à une organisation de travail différente.",
  },
  {
    id: "lacapsule",
    kind: "education",
    period: "Janv. – avr. 2026",
    title: "Concepteur développeur d'applications",
    place: "La Capsule · à distance",
    description:
      "Bootcamp full-stack JavaScript intensif. Titre RNCP niveau 6 « Concepteur développeur d'applications web et mobiles » obtenu en avril 2026. Projet final : MyTeacher, en équipe de 4, soutenu devant un jury.",
  },
  {
    id: "icc",
    kind: "work",
    period: "Avr. 2024 – avr. 2026",
    title: "Responsable de salle",
    place: "Industrie Café Comptoir · Lyon",
    description:
      "Organisation du service, encadrement de l'équipe, coordination cuisine / salle et prise de décision en plein service ; accueil, prise de commande et encaissement en tant que chef de rang.",
  },
  {
    id: "epita",
    kind: "education",
    period: "Sept. 2023 – juin 2025",
    title: "Classe préparatoire intégrée",
    place: "EPITA · Lyon",
    description: "Deux années de prépa intégrée en école d'ingénieurs en informatique : mathématiques, physique, algorithmique et programmation.",
  },
  {
    id: "bac",
    kind: "education",
    period: "Juin 2023",
    title: "Baccalauréat général",
    place: "Lycée Colbert · Lyon",
    description: "Spécialités mathématiques et physique-chimie.",
  },
];

// ------------------------------------------------------------
// Fiche texte d'un projet (seed de documents/projets/*.txt)
// ------------------------------------------------------------

export function projectToText(project: Project): string {
  const lines: string[] = [];

  lines.push(project.name.toUpperCase());
  lines.push("=".repeat(project.name.length));
  lines.push(project.tagline);
  lines.push("");
  lines.push(`Période  : ${project.period}`);
  lines.push(`Statut   : ${project.status}`);
  lines.push(`Contexte : ${project.context}`);
  lines.push("");
  lines.push(...project.description.flatMap((p) => [p, ""]));

  if (project.role) {
    lines.push("Mon rôle");
    lines.push(`  ${project.role}`);
    lines.push("");
  }

  lines.push("Points clés");
  lines.push(...project.highlights.map((h) => `  - ${h}`));
  lines.push("");
  lines.push(`Stack : ${project.stack.join(", ")}`);

  if (project.links.length > 0) {
    lines.push("");
    lines.push(...project.links.map((l) => `${l.label} : ${l.url}`));
  }

  return lines.join("\n");
}
