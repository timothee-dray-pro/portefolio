import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBriefcase,
  faCheck,
  faCopy,
  faDownload,
  faEnvelope,
  faGraduationCap,
  faLanguage,
  faLocationDot,
  faPhone,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import styles from "../../styles/Portfolio.module.css";
import {
  PROFILE,
  PROJECTS,
  SKILLS,
  SOFT_SKILLS,
  TIMELINE,
} from "../../Data/portfolioData";
import { portfolioIcon } from "./portfolioIcons";
import { ProjectCard, ProjectCover, TechChips } from "./PortfolioProjects";

type Navigate = (section: string, projectId?: string) => void;

// ============================================================
// Accueil
// ============================================================
export function HomeSection({ onNavigate }: { onNavigate: Navigate }) {
  const featured = PROJECTS.find((p) => p.featured) ?? PROJECTS[0];
  const others = PROJECTS.filter((p) => p.id !== featured.id).slice(0, 3);

  const stats = [
    { value: String(PROJECTS.length), label: "projets présentés" },
    { value: "10 / 10", label: "failles OWASP Top 10 exploitées et corrigées" },
    { value: "RNCP 6", label: "Concepteur développeur d'applications, obtenu" },
    { value: "Bac+5", label: "Mastère Expert Cybersécurité en cours" },
  ];

  return (
    <div className={styles.home}>
      {/* --- Présentation --- */}
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>Bonjour, je suis</p>
          <h1 className={styles.heroName}>{PROFILE.fullName}</h1>
          <p className={styles.heroRole}>{PROFILE.role}</p>
          <p className={styles.heroHeadline}>{PROFILE.headline}</p>

          <div className={styles.availability}>
            <span className={styles.pulseDot} aria-hidden />
            <div>
              <p className={styles.availabilityTitle}>{PROFILE.availability}</p>
              <p className={styles.availabilityText}>
                {PROFILE.availabilityDetail}
              </p>
            </div>
          </div>

          <div className={styles.actions}>
            <button
              className={styles.primaryButton}
              onClick={() => onNavigate("projects")}
            >
              Voir mes projets <FontAwesomeIcon icon={faArrowRight} />
            </button>
            <button
              className={styles.secondaryButton}
              onClick={() => onNavigate("contact")}
            >
              <FontAwesomeIcon icon={faEnvelope} /> Me contacter
            </button>
            {PROFILE.cvUrl && (
              <a
                className={styles.secondaryButton}
                href={PROFILE.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FontAwesomeIcon icon={faDownload} /> Mon CV
              </a>
            )}
          </div>
        </div>

        <div className={styles.heroPortrait}>
          <img src={PROFILE.avatar} alt={`Portrait de ${PROFILE.fullName}`} />
        </div>
      </section>

      {/* --- Chiffres clés --- */}
      <section className={styles.stats}>
        {stats.map((s) => (
          <div key={s.label} className={styles.stat}>
            <span className={styles.statValue}>{s.value}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </section>

      {/* --- Projet phare --- */}
      <section>
        <h2 className={styles.blockTitle}>
          <FontAwesomeIcon icon={faStar} className={styles.blockIcon} /> Projet
          phare
        </h2>
        <button
          className={styles.featured}
          onClick={() => onNavigate("projects", featured.id)}
        >
          <div className={styles.featuredVisual}>
            <ProjectCover project={featured} />
          </div>
          <div className={styles.featuredBody}>
            <h3 className={styles.featuredTitle}>{featured.name}</h3>
            <p className={styles.featuredTagline}>{featured.tagline}</p>
            <TechChips items={featured.stack} max={6} />
            <span className={styles.textLink}>
              Découvrir le projet <FontAwesomeIcon icon={faArrowRight} />
            </span>
          </div>
        </button>
      </section>

      {/* --- À propos --- */}
      <section className={styles.about}>
        <h2 className={styles.blockTitle}>À propos</h2>
        <div className={styles.aboutGrid}>
          <div data-selectable="true">
            {PROFILE.about.map((p) => (
              <p key={p} className={styles.paragraph}>
                {p}
              </p>
            ))}
          </div>
          <div className={styles.asideCard}>
            <h3 className={styles.asideTitle}>En dehors du code</h3>
            <ul className={styles.interestList}>
              {PROFILE.interests.map((interest) => (
                <li key={interest.label}>
                  <FontAwesomeIcon
                    icon={portfolioIcon(interest.icon)}
                    className={styles.interestIcon}
                  />
                  {interest.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* --- Autres projets --- */}
      <section>
        <div className={styles.blockHeaderRow}>
          <h2 className={styles.blockTitle}>D'autres projets</h2>
          <button
            className={styles.textLinkButton}
            onClick={() => onNavigate("projects")}
          >
            Tous les projets <FontAwesomeIcon icon={faArrowRight} />
          </button>
        </div>
        <div className={styles.projectGrid}>
          {others.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={(id) => onNavigate("projects", id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

// ============================================================
// Compétences
// ============================================================
export function SkillsSection() {
  return (
    <section>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Boîte à outils</p>
        <h1 className={styles.sectionTitle}>Compétences</h1>
        <p className={styles.sectionLead}>
          Un socle de développeur full-stack, mis au service de la sécurité :
          comprendre comment une application est construite pour savoir où
          elle casse.
        </p>
      </header>

      <div className={styles.skillGrid}>
        {SKILLS.map((group) => (
          <div key={group.id} className={styles.skillCard}>
            <div className={styles.skillHead}>
              <span className={styles.skillIcon}>
                <FontAwesomeIcon icon={portfolioIcon(group.icon)} />
              </span>
              <h2 className={styles.skillTitle}>{group.title}</h2>
            </div>
            <TechChips items={group.items} />
          </div>
        ))}
      </div>

      <div className={styles.twoCols}>
        <div className={styles.asideCard}>
          <h3 className={styles.asideTitle}>Savoir-être</h3>
          <TechChips items={SOFT_SKILLS} />
        </div>
        <div className={styles.asideCard}>
          <h3 className={styles.asideTitle}>
            <FontAwesomeIcon icon={faLanguage} /> Langues
          </h3>
          <dl className={styles.facts}>
            {PROFILE.languages.map((l) => (
              <div key={l.label} className={styles.factRow}>
                <dt>{l.label}</dt>
                <dd>{l.level}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// Parcours
// ============================================================
export function JourneySection() {
  return (
    <section>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Formation et expériences</p>
        <h1 className={styles.sectionTitle}>Parcours</h1>
        <p className={styles.sectionLead}>
          De la prépa ingénieur à la cybersécurité, en passant par un bootcamp
          full-stack, avec deux années de responsabilités en restauration en
          parallèle.
        </p>
      </header>

      <div className={styles.legend}>
        <span>
          <FontAwesomeIcon icon={faGraduationCap} className={styles.legendEducation} />
          Formation
        </span>
        <span>
          <FontAwesomeIcon icon={faBriefcase} className={styles.legendWork} />
          Expérience
        </span>
      </div>

      <ol className={styles.timeline}>
        {TIMELINE.map((entry) => (
          <li key={entry.id} className={styles.timelineItem}>
            <span
              className={`${styles.timelineDot} ${
                entry.kind === "education" ? styles.dotEducation : styles.dotWork
              }`}
            >
              <FontAwesomeIcon
                icon={entry.kind === "education" ? faGraduationCap : faBriefcase}
              />
            </span>
            <div className={styles.timelineCard}>
              <div className={styles.timelineHead}>
                <span className={styles.timelinePeriod}>{entry.period}</span>
                {entry.current && <span className={styles.currentBadge}>En cours</span>}
              </div>
              <h3 className={styles.timelineTitle}>{entry.title}</h3>
              <p className={styles.timelinePlace}>{entry.place}</p>
              <p className={styles.timelineText}>{entry.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ============================================================
// Contact
// ============================================================
export function ContactSection() {
  const [copied, setCopied] = useState<boolean>(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Presse-papiers indisponible (contexte non sécurisé) : le lien mailto reste là
    }
  };

  return (
    <section>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Contact</p>
        <h1 className={styles.sectionTitle}>Travaillons ensemble</h1>
        <p className={styles.sectionLead}>
          Je recherche une alternance en cybersécurité dans le cadre de mon
          Mastère Expert Cybersécurité à Guardia. Une question, une offre, un
          projet ? Écrivez-moi, je réponds rapidement.
        </p>
      </header>

      <div className={styles.contactCard}>
        <div className={styles.contactMain}>
          <span className={styles.contactIcon}>
            <FontAwesomeIcon icon={faEnvelope} />
          </span>
          <div className={styles.contactText}>
            <p className={styles.contactLabel}>E-mail</p>
            <a href={`mailto:${PROFILE.email}`} className={styles.contactValue}>
              {PROFILE.email}
            </a>
          </div>
          <div className={styles.contactButtons}>
            <button className={styles.secondaryButton} onClick={copyEmail}>
              <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
              {copied ? "Copié" : "Copier"}
            </button>
            <a className={styles.primaryButton} href={`mailto:${PROFILE.email}`}>
              Écrire un e-mail
            </a>
          </div>
        </div>
      </div>

      <div className={styles.contactGrid}>
        <a className={styles.contactTile} href={PROFILE.phoneHref}>
          <FontAwesomeIcon icon={faPhone} className={styles.contactTileIcon} />
          <span className={styles.contactLabel}>Téléphone</span>
          <span className={styles.contactTileValue}>{PROFILE.phone}</span>
        </a>

        <a
          className={styles.contactTile}
          href={PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <FontAwesomeIcon icon={faGithub} className={styles.contactTileIcon} />
          <span className={styles.contactLabel}>GitHub</span>
          <span className={styles.contactTileValue}>{PROFILE.githubHandle}</span>
        </a>

        {PROFILE.linkedin && (
          <a
            className={styles.contactTile}
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FontAwesomeIcon icon={faLinkedin} className={styles.contactTileIcon} />
            <span className={styles.contactLabel}>LinkedIn</span>
            <span className={styles.contactTileValue}>Voir mon profil</span>
          </a>
        )}

        <div className={styles.contactTile}>
          <FontAwesomeIcon icon={faLocationDot} className={styles.contactTileIcon} />
          <span className={styles.contactLabel}>Localisation</span>
          <span className={styles.contactTileValue}>{PROFILE.location}</span>
        </div>

        {PROFILE.cvUrl && (
          <a
            className={styles.contactTile}
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FontAwesomeIcon icon={faDownload} className={styles.contactTileIcon} />
            <span className={styles.contactLabel}>CV</span>
            <span className={styles.contactTileValue}>Télécharger (PDF)</span>
          </a>
        )}
      </div>

      <div className={`${styles.contactCard} ${styles.alternanceCard}`}>
        <h2 className={styles.alternanceTitle}>
          <FontAwesomeIcon icon={faBriefcase} className={styles.alternanceIcon} />
          L'alternance que je recherche
        </h2>
        <dl className={styles.alternanceList}>
          {PROFILE.alternance.map((item) => (
            <div key={item.label} className={styles.alternanceRow}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
