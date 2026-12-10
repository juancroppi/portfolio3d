import { useEffect, useRef } from 'react';
import { getInteractionContent } from '../interactions/interactionContent';
import { useInteractionStore } from '../state/interactionStore';
import styles from './ContentModal.module.css';

/**
 * Ventana HTML superpuesta al mundo 3D para mostrar el contenido de un objeto interactivo.
 * Adaptada a PC y móviles, con scroll interno, animación sutil y cierre por botón, fondo o Esc.
 */
export function ContentModal() {
  const openContentId = useInteractionStore((s) => s.openContentId);
  const closeModal = useInteractionStore((s) => s.closeModal);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (openContentId) {
      closeBtnRef.current?.focus();
    }
  }, [openContentId]);

  if (!openContentId) return null;

  const content = getInteractionContent(openContentId);
  if (!content) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="content-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <article className={styles.modal}>
        <header className={styles.header}>
          <div className={styles.badges}>
            <span className={styles.category}>{content.categoryLabel}</span>
            <span className={styles.sector}>{content.sectorLabel}</span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeIcon}
            onClick={closeModal}
            aria-label="Cerrar ventana"
          >
            ✕
          </button>
        </header>

        <div className={styles.body}>
          <h2 id="content-modal-title" className={styles.title}>
            {content.title}
          </h2>
          <p className={styles.subtitle}>{content.subtitle}</p>
          <p className={styles.summary}>{content.summary}</p>

          <div className={styles.sections}>
            {content.sections.map((section, idx) => (
              <section key={idx} className={styles.sectionCard}>
                <h3>{section.heading}</h3>
                <p>{section.body}</p>
              </section>
            ))}
          </div>

          <p className={styles.stageNote}>{content.stageNote}</p>
        </div>

        <footer className={styles.footer}>
          <span className={styles.escHint}>Presioná Esc para volver al mundo</span>
          <button type="button" className={styles.closeButton} onClick={closeModal}>
            Cerrar
          </button>
        </footer>
      </article>
    </div>
  );
}
