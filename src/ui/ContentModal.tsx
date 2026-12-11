import { useEffect, useRef, useState } from 'react';
import { SHARED_PROFILE } from '../data/profileShared';
import { getInteractionContent } from '../interactions/interactionContent';
import { useI18n } from '../i18n/useI18n';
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
  const { language, t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(SHARED_PROFILE.email).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // Clipboard no disponible en contexto no seguro.
    });
  };

  useEffect(() => {
    if (openContentId) {
      closeBtnRef.current?.focus();
    }
  }, [openContentId]);

  if (!openContentId) return null;

  const content = getInteractionContent(openContentId, language);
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
            aria-label={t('modal.closeAria')}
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

          {openContentId === 'content-contact' && (
            <div className={styles.directActions}>
              <a className={styles.actionPrimary} href={`mailto:${SHARED_PROFILE.email}`}>
                {t('pro.contact.sendEmail')}
              </a>
              <button type="button" className={styles.actionSecondary} onClick={handleCopyEmail}>
                {copied ? t('pro.contact.emailCopied') : t('pro.contact.copyEmail')}
              </button>
              <a
                className={styles.actionSecondary}
                href={SHARED_PROFILE.whatsappUrl}
                target="_blank"
                rel="noreferrer"
              >
                {t('pro.contact.whatsapp')}
              </a>
              <a
                className={styles.actionSecondary}
                href={SHARED_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
              >
                {t('pro.contact.linkedin')}
              </a>
              <a
                className={styles.actionSecondary}
                href={SHARED_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                {t('pro.contact.github')}
              </a>
              <a
                className={styles.actionSecondary}
                href={SHARED_PROFILE.cvUrl}
                download={SHARED_PROFILE.cvFilename}
              >
                {t('pro.cv.download')}
              </a>
            </div>
          )}

          <p className={styles.stageNote}>{content.stageNote}</p>
        </div>

        <footer className={styles.footer}>
          <span className={styles.escHint}>{t('modal.escHint')}</span>
          <button type="button" className={styles.closeButton} onClick={closeModal}>
            {t('modal.close')}
          </button>
        </footer>
      </article>
    </div>
  );
}
