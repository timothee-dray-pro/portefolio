import { useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import styles from "../../styles/Portfolio.module.css";
import { ProjectImage } from "../../Data/portfolioData";

// ============================================================
// Liseuse d'images : affiche une capture en grand, à l'intérieur
// de la fenêtre du Portfolio. Flèches / Échap au clavier.
// ============================================================
function Lightbox({
  images,
  index,
  onChange,
  onClose,
}: {
  images: ProjectImage[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const image = images[index];
  const hasMany = images.length > 1;

  const previous = () => onChange((index - 1 + images.length) % images.length);
  const next = () => onChange((index + 1) % images.length);

  // Focus pour recevoir les touches du clavier dès l'ouverture
  useEffect(() => {
    rootRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowLeft" && hasMany) previous();
    if (e.key === "ArrowRight" && hasMany) next();
  };

  return (
    <motion.div
      ref={rootRef}
      className={styles.lightbox}
      tabIndex={-1}
      role="dialog"
      aria-label="Visionneuse d'images"
      onKeyDown={handleKeyDown}
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button
        className={styles.lightboxClose}
        onClick={onClose}
        aria-label="Fermer"
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>

      {hasMany && (
        <button
          className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
          onClick={(e) => {
            e.stopPropagation();
            previous();
          }}
          aria-label="Image précédente"
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
      )}

      <figure
        className={styles.lightboxFigure}
        onClick={(e) => e.stopPropagation()}
      >
        <motion.img
          key={image.src}
          src={image.src}
          alt={image.alt}
          className={styles.lightboxImage}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18 }}
          draggable={false}
        />
        <figcaption className={styles.lightboxCaption}>
          {image.alt}
          {hasMany && (
            <span className={styles.lightboxCounter}>
              {index + 1} / {images.length}
            </span>
          )}
        </figcaption>
      </figure>

      {hasMany && (
        <button
          className={`${styles.lightboxNav} ${styles.lightboxNext}`}
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          aria-label="Image suivante"
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
      )}
    </motion.div>
  );
}

export default Lightbox;
