import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faArrowUpRightFromSquare,
  faCircleCheck,
  faUser,
  faExpand,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import styles from "../../styles/Portfolio.module.css";
import {
  CATEGORY_LABELS,
  Project,
  ProjectCategory,
  ProjectImage,
  PROJECTS,
} from "../../Data/portfolioData";
import { portfolioIcon } from "./portfolioIcons";

// ------------------------------------------------------------
// Visuel d'un projet : capture si disponible, sinon dégradé + icône.
// Les captures de téléphone sont posées sur le dégradé, en entier.
// ------------------------------------------------------------
export function ProjectCover({
  project,
  large = false,
}: {
  project: Project;
  large?: boolean;
}) {
  const image = project.images[0];
  const gradient = `linear-gradient(135deg, ${project.cover.from}, ${project.cover.to})`;

  if (image && image.format !== "phone") {
    return (
      <div className={styles.cover}>
        <img src={image.src} alt={image.alt} loading="lazy" draggable={false} />
      </div>
    );
  }

  return (
    <div
      className={`${styles.cover} ${styles.coverArt}`}
      style={{ background: gradient }}
    >
      {image ? (
        <img
          src={image.src}
          alt={image.alt}
          className={styles.coverPhone}
          loading="lazy"
          draggable={false}
        />
      ) : (
        <>
          <FontAwesomeIcon
            icon={portfolioIcon(project.cover.icon)}
            className={styles.coverIcon}
          />
          {large && <span className={styles.coverName}>{project.name}</span>}
        </>
      )}
    </div>
  );
}

export function TechChips({ items, max }: { items: string[]; max?: number }) {
  const shown = max ? items.slice(0, max) : items;
  const rest = items.length - shown.length;

  return (
    <div className={styles.chips}>
      {shown.map((item) => (
        <span key={item} className={styles.chip}>
          {item}
        </span>
      ))}
      {rest > 0 && <span className={styles.chipMuted}>+{rest}</span>}
    </div>
  );
}

// ------------------------------------------------------------
// Carte d'un projet dans la grille
// ------------------------------------------------------------
export function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: (id: string) => void;
}) {
  return (
    <button className={styles.projectCard} onClick={() => onOpen(project.id)}>
      <ProjectCover project={project} />
      <div className={styles.projectCardBody}>
        <div className={styles.projectCardHead}>
          <h3 className={styles.projectCardTitle}>{project.name}</h3>
          <span className={styles.statusBadge}>{project.status}</span>
        </div>
        <p className={styles.projectCardTagline}>{project.tagline}</p>
        <p className={styles.projectCardMeta}>
          {project.period} · {project.context}
        </p>
        <TechChips items={project.stack} max={4} />
      </div>
    </button>
  );
}

// ------------------------------------------------------------
// Liste filtrable des projets
// ------------------------------------------------------------
type Filter = "all" | ProjectCategory;

export function ProjectList({ onOpen }: { onOpen: (id: string) => void }) {
  const [filter, setFilter] = useState<Filter>("all");

  const filters: { id: Filter; label: string; count: number }[] = useMemo(
    () => [
      { id: "all", label: "Tous", count: PROJECTS.length },
      ...(Object.keys(CATEGORY_LABELS) as ProjectCategory[]).map((id) => ({
        id,
        label: CATEGORY_LABELS[id],
        count: PROJECTS.filter((p) => p.categories.includes(id)).length,
      })),
    ],
    [],
  );

  const visible =
    filter === "all"
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(filter));

  return (
    <section>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Réalisations</p>
        <h1 className={styles.sectionTitle}>Projets</h1>
        <p className={styles.sectionLead}>
          Une sélection de ce que j'ai construit, de la sécurité offensive et
          défensive aux applications web et mobiles complètes.
        </p>
      </header>

      <div className={styles.filters} role="tablist" aria-label="Filtrer les projets">
        {filters.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            className={`${styles.filter} ${filter === f.id ? styles.filterActive : ""}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
            <span className={styles.filterCount}>{f.count}</span>
          </button>
        ))}
      </div>

      <div className={styles.projectGrid}>
        {visible.map((project) => (
          <ProjectCard key={project.id} project={project} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

// ------------------------------------------------------------
// Galerie d'un projet (ouvre la liseuse au clic)
// ------------------------------------------------------------
function Gallery({
  images,
  onView,
}: {
  images: ProjectImage[];
  onView: (index: number) => void;
}) {
  const phones = images.every((img) => img.format === "phone");

  if (phones) {
    return (
      <div className={styles.phoneGallery}>
        {images.map((img, i) => (
          <button
            key={img.src}
            className={styles.phoneShot}
            onClick={() => onView(i)}
            aria-label={`Agrandir : ${img.alt}`}
          >
            <img src={img.src} alt={img.alt} loading="lazy" draggable={false} />
          </button>
        ))}
      </div>
    );
  }

  const [main, ...others] = images;

  return (
    <div className={styles.gallery}>
      <button
        className={styles.galleryMain}
        onClick={() => onView(0)}
        aria-label={`Agrandir : ${main.alt}`}
      >
        <img src={main.src} alt={main.alt} draggable={false} />
        <span className={styles.galleryHint}>
          <FontAwesomeIcon icon={faExpand} /> Agrandir
        </span>
      </button>
      {others.length > 0 && (
        <div className={styles.galleryThumbs}>
          {others.map((img, i) => (
            <button
              key={img.src}
              className={styles.galleryThumb}
              onClick={() => onView(i + 1)}
              aria-label={`Agrandir : ${img.alt}`}
            >
              <img src={img.src} alt={img.alt} loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function LinkButtons({ project }: { project: Project }) {
  if (project.links.length === 0) return null;

  return (
    <div className={styles.actions}>
      {project.links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={link.kind === "demo" ? styles.primaryButton : styles.secondaryButton}
        >
          <FontAwesomeIcon
            icon={link.kind === "github" ? faGithub : faArrowUpRightFromSquare}
          />
          {link.label}
        </a>
      ))}
    </div>
  );
}

// ------------------------------------------------------------
// Fiche détaillée d'un projet
// ------------------------------------------------------------
export function ProjectDetail({
  project,
  onBack,
  onOpen,
  onViewImage,
}: {
  project: Project;
  onBack: () => void;
  onOpen: (id: string) => void;
  onViewImage: (images: ProjectImage[], index: number) => void;
}) {
  const index = PROJECTS.findIndex((p) => p.id === project.id);
  const previous = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  return (
    <article className={styles.detail}>
      <button className={styles.backLink} onClick={onBack}>
        <FontAwesomeIcon icon={faArrowLeft} /> Tous les projets
      </button>

      <header className={styles.detailHeader}>
        <div className={styles.detailCategories}>
          {project.categories.map((c) => (
            <span key={c} className={styles.categoryTag}>
              {CATEGORY_LABELS[c]}
            </span>
          ))}
          <span className={styles.statusBadge}>{project.status}</span>
        </div>
        <h1 className={styles.detailTitle}>{project.name}</h1>
        <p className={styles.detailTagline}>{project.tagline}</p>
        <p className={styles.detailMeta}>
          {project.period} · {project.context}
        </p>
        <LinkButtons project={project} />
      </header>

      {project.images.length > 0 ? (
        <Gallery
          images={project.images}
          onView={(i) => onViewImage(project.images, i)}
        />
      ) : (
        <div className={styles.detailCover}>
          <ProjectCover project={project} large />
        </div>
      )}

      {project.metrics && (
        <div className={styles.metrics}>
          {project.metrics.map((m) => (
            <div key={m.label} className={styles.metric}>
              <span className={styles.metricValue}>{m.value}</span>
              <span className={styles.metricLabel}>{m.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className={styles.detailColumns}>
        <div className={styles.detailMain}>
          <h2 className={styles.blockTitle}>Le projet</h2>
          {project.description.map((p) => (
            <p key={p} className={styles.paragraph}>
              {p}
            </p>
          ))}

          {project.role && (
            <div className={styles.roleCallout}>
              <FontAwesomeIcon icon={faUser} className={styles.roleIcon} />
              <div>
                <p className={styles.roleTitle}>Ma contribution</p>
                <p className={styles.roleText}>{project.role}</p>
              </div>
            </div>
          )}

          <h2 className={styles.blockTitle}>Points clés</h2>
          <ul className={styles.checkList}>
            {project.highlights.map((h) => (
              <li key={h}>
                <FontAwesomeIcon icon={faCircleCheck} className={styles.checkIcon} />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        <aside className={styles.detailAside}>
          <div className={styles.asideCard}>
            <h3 className={styles.asideTitle}>Technologies</h3>
            <TechChips items={project.stack} />
          </div>
          <div className={styles.asideCard}>
            <h3 className={styles.asideTitle}>En bref</h3>
            <dl className={styles.facts}>
              <dt>Période</dt>
              <dd>{project.period}</dd>
              <dt>Statut</dt>
              <dd>{project.status}</dd>
              <dt>Cadre</dt>
              <dd>{project.context}</dd>
            </dl>
          </div>
        </aside>
      </div>

      <nav className={styles.pager} aria-label="Autres projets">
        <button className={styles.pagerButton} onClick={() => onOpen(previous.id)}>
          <FontAwesomeIcon icon={faArrowLeft} />
          <span>
            <small>Précédent</small>
            {previous.name}
          </span>
        </button>
        <button
          className={`${styles.pagerButton} ${styles.pagerNext}`}
          onClick={() => onOpen(next.id)}
        >
          <span>
            <small>Suivant</small>
            {next.name}
          </span>
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </nav>
    </article>
  );
}
