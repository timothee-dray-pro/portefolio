import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faEnvelope,
  faHouse,
  faLayerGroup,
  faRoute,
  faScrewdriverWrench,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { AnimatePresence, motion } from "framer-motion";
import styles from "../../styles/Portfolio.module.css";
import { PROFILE, PROJECTS, ProjectImage } from "../../Data/portfolioData";
import { ProjectDetail, ProjectList } from "./PortfolioProjects";
import {
  ContactSection,
  HomeSection,
  JourneySection,
  SkillsSection,
} from "./PortfolioSections";
import Lightbox from "./Lightbox";

// ============================================================
// App Portfolio
// ------------------------------------------------------------
// Barre latérale de navigation + contenu défilant. Peut être
// ouverte directement sur une section ou un projet (props
// fournies par le menu Démarrer / le terminal ; `nonce` change à
// chaque demande pour renaviguer même vers la même destination).
// ============================================================

export type PortfolioSection =
  "home" | "projects" | "skills" | "journey" | "contact";

const NAV: { id: PortfolioSection; label: string; icon: IconDefinition }[] = [
  { id: "home", label: "Accueil", icon: faHouse },
  { id: "projects", label: "Projets", icon: faLayerGroup },
  { id: "skills", label: "Compétences", icon: faScrewdriverWrench },
  { id: "journey", label: "Parcours", icon: faRoute },
  { id: "contact", label: "Contact", icon: faEnvelope },
];

function isSection(value: unknown): value is PortfolioSection {
  return NAV.some((n) => n.id === value);
}

function Portfolio({
  section: requestedSection,
  projectId: requestedProject,
  nonce,
  standalone = false,
}: {
  section?: string;
  projectId?: string;
  nonce?: number;
  standalone?: boolean; // affichage plein écran (mobile), hors fenêtre
}) {
  const [section, setSection] = useState<PortfolioSection>("home");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{
    images: ProjectImage[];
    index: number;
  } | null>(null);

  const contentRef = useRef<HTMLDivElement>(null);

  // Navigation demandée de l'extérieur (menu Démarrer, terminal…)
  useEffect(() => {
    if (requestedProject && PROJECTS.some((p) => p.id === requestedProject)) {
      setSection("projects");
      setProjectId(requestedProject);
    } else if (isSection(requestedSection)) {
      setSection(requestedSection);
      setProjectId(null);
    }
  }, [requestedSection, requestedProject, nonce]);

  // Chaque changement de page repart du haut
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [section, projectId]);

  const navigate = (target: string, id?: string) => {
    if (!isSection(target)) return;
    setSection(target);
    setProjectId(id ?? null);
    setViewer(null);
  };

  const project = projectId
    ? (PROJECTS.find((p) => p.id === projectId) ?? null)
    : null;

  // Clé d'animation : une page = une section (+ un projet éventuel)
  const pageKey = `${section}-${projectId ?? ""}`;

  return (
    <div
      className={`${styles.portfolio} ${standalone ? styles.standalone : ""}`}
    >
      {/* Le conteneur (.portfolio) porte la requête @container : la mise en
          page flex est sur un enfant, seul à pouvoir réagir à sa largeur. */}
      <div className={styles.layout}>
        {/* ---------- Barre latérale ---------- */}
        <aside className={styles.sidebar}>
          <div className={styles.identity}>
            <img
              src={PROFILE.avatar}
              alt=""
              className={styles.avatar}
              draggable={false}
            />
            <div className={styles.identityText}>
              <p className={styles.identityName}>{PROFILE.fullName}</p>
              <p className={styles.identityRole}>Cybersécurité · Full-stack</p>
            </div>
          </div>

          <span className={styles.openBadge}>
            <span className={styles.pulseDot} aria-hidden />
            Ouvert à l'alternance
          </span>

          <nav className={styles.nav} aria-label="Sections du portfolio">
            {NAV.map((item) => (
              <button
                key={item.id}
                className={`${styles.navItem} ${
                  section === item.id ? styles.navItemActive : ""
                }`}
                aria-current={section === item.id ? "page" : undefined}
                onClick={() => navigate(item.id)}
              >
                <FontAwesomeIcon icon={item.icon} className={styles.navIcon} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className={styles.sidebarFooter}>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialButton}
              aria-label="GitHub"
              title="GitHub"
            >
              <FontAwesomeIcon icon={faGithub} />
            </a>
            {PROFILE.linkedin && (
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialButton}
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <FontAwesomeIcon icon={faLinkedin} />
              </a>
            )}
            <a
              href={`mailto:${PROFILE.email}`}
              className={styles.socialButton}
              aria-label="E-mail"
              title={PROFILE.email}
            >
              <FontAwesomeIcon icon={faEnvelope} />
            </a>
          </div>
        </aside>

        {/* ---------- Contenu ---------- */}
        <div className={styles.content} ref={contentRef}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pageKey}
              className={styles.page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              {section === "home" && <HomeSection onNavigate={navigate} />}

              {section === "projects" &&
                (project ? (
                  <ProjectDetail
                    project={project}
                    onBack={() => setProjectId(null)}
                    onOpen={(id) => setProjectId(id)}
                    onViewImage={(images, index) =>
                      setViewer({ images, index })
                    }
                  />
                ) : (
                  <ProjectList onOpen={(id) => setProjectId(id)} />
                ))}

              {section === "skills" && <SkillsSection />}
              {section === "journey" && <JourneySection />}
              {section === "contact" && <ContactSection />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ---------- Liseuse d'images ---------- */}
      <AnimatePresence>
        {viewer && (
          <Lightbox
            images={viewer.images}
            index={viewer.index}
            onChange={(index) => setViewer({ ...viewer, index })}
            onClose={() => setViewer(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default Portfolio;
