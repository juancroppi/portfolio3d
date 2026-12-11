import { useEffect, useState } from 'react';
import { usePortfolioContent } from '../data/profileData';
import { SHARED_PROFILE } from '../data/profileShared';
import { useI18n } from '../i18n/useI18n';
import { useAppViewStore } from '../state/appViewStore';
import hidden from '../shared/visuallyHidden.module.css';
import { LanguageSwitch } from './LanguageSwitch';
import styles from './TechnicalPortfolioView.module.css';

/**
 * Vista clásica y sobria del portfolio (perfil Full-Stack Backend Heavy).
 * Los textos vienen de `src/data/profileData.*.ts` según el idioma activo.
 *
 * El nombre y la bio se tipean con animación, pero el texto completo queda en el DOM
 * (oculto visualmente) para buscadores y lectores de pantalla.
 */
export function TechnicalPortfolioView() {
  const setView = useAppViewStore((s) => s.setView);
  const { t } = useI18n();
  const content = usePortfolioContent();
  const { info, contact, experience, projects, education, stack } = content;
  const [nameLen, setNameLen] = useState(0);
  const [bioLen, setBioLen] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(contact.email).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // Clipboard no disponible en contexto no seguro.
    });
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setNameLen(info.fullName.length);
      setBioLen(info.bio.length);
      return;
    }

    // Reinicia el tipeo al cambiar de idioma.
    setNameLen(0);
    setBioLen(0);

    let cancelled = false;
    let timerId = 0;

    const typeBio = (idx: number) => {
      if (cancelled) return;
      setBioLen(idx);
      if (idx < info.bio.length) {
        timerId = window.setTimeout(() => typeBio(idx + 1), 14);
      }
    };

    const typeName = (idx: number) => {
      if (cancelled) return;
      setNameLen(idx);
      if (idx < info.fullName.length) {
        timerId = window.setTimeout(() => typeName(idx + 1), 48);
      } else {
        timerId = window.setTimeout(() => typeBio(1), 140);
      }
    };

    timerId = window.setTimeout(() => typeName(1), 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [info.fullName, info.bio]);

  const typingName = nameLen < info.fullName.length;
  const typedName = info.fullName.slice(0, nameLen);
  const typedBio = info.bio.slice(0, bioLen);

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <span className={styles.brand}>{info.brandHandle}</span>
          <nav className={styles.nav} aria-label={t('pro.nav.aria')}>
            <a href="#experiencia">{t('pro.nav.experience')}</a>
            <a href="#proyectos">{t('pro.nav.projects')}</a>
            <a href="#educacion">{t('pro.nav.education')}</a>
            <a href="#stack">{t('pro.nav.stack')}</a>
            <a href="#contacto">{t('pro.nav.contact')}</a>
            <button type="button" className={styles.mode3dBtn} onClick={() => setView('welcome')}>
              {t('pro.nav.home')}
            </button>
            <LanguageSwitch />
          </nav>
        </div>
      </header>

      <main className={styles.container}>
        <section className={styles.hero}>
          <p className={styles.role}>&gt; {info.role}</p>
          <h1 className={styles.name}>
            <span className={hidden.visuallyHidden}>{info.fullName}</span>
            <span aria-hidden="true">{typedName}</span>
            {typingName && <span className={styles.cursor} aria-hidden="true" />}
          </h1>
          <p className={styles.bio}>
            <span className={hidden.visuallyHidden}>{info.bio}</span>
            <span aria-hidden="true">{typedBio}</span>
            {!typingName && <span className={styles.cursor} aria-hidden="true" />}
          </p>
          <p className={styles.meta}>{info.metaLine}</p>
          <div className={styles.heroActions}>
            <a
              className={styles.cvBtn}
              href={SHARED_PROFILE.cvUrl}
              download={SHARED_PROFILE.cvFilename}
            >
              {t('pro.cv.download')}
            </a>
            <button type="button" className={styles.actionBtn} onClick={handleCopyEmail}>
              {copied ? t('pro.contact.emailCopied') : t('pro.contact.copyEmail')}
            </button>
            <a
              className={styles.actionBtn}
              href={SHARED_PROFILE.whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              {t('pro.contact.whatsapp')}
            </a>
            <a
              className={styles.actionBtn}
              href={contact.linkedinUrl}
              target="_blank"
              rel="noreferrer"
            >
              {t('pro.contact.linkedin')}
            </a>
            <a
              className={styles.actionBtn}
              href={SHARED_PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
            >
              {t('pro.contact.github')}
            </a>
          </div>
        </section>

        <section id="experiencia" className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('pro.section.experience')}</h2>
          <div className={styles.list}>
            {experience.map((item) => (
              <article key={item.role + item.period} className={styles.row}>
                <span className={styles.period}>{item.period}</span>
                <div className={styles.rowBody}>
                  <h3 className={styles.itemTitle}>
                    {item.role} <span className={styles.muted}>· {item.company}</span>
                  </h3>
                  <p className={styles.paragraph}>{item.summary}</p>
                  <p className={styles.mono}>{item.stack}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="proyectos" className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('pro.section.projects')}</h2>
          <div className={styles.list}>
            {projects.map((proj) => (
              <article key={proj.name} className={styles.projectItem}>
                <div className={styles.projectHead}>
                  <h3 className={styles.itemTitle}>{proj.name}</h3>
                  <span className={styles.mono}>{proj.stack}</span>
                </div>
                <p className={styles.paragraph}>{proj.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="educacion" className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('pro.section.education')}</h2>
          <div className={styles.list}>
            {education.map((edu) => (
              <article key={edu.degree} className={styles.row}>
                <span className={styles.period}>{edu.period}</span>
                <div className={styles.rowBody}>
                  <h3 className={styles.itemTitle}>{edu.degree}</h3>
                  <p className={styles.paragraph}>{edu.institution}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="stack" className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('pro.section.stack')}</h2>
          <dl className={styles.stackTable}>
            {stack.map((group) => (
              <div key={group.label} className={styles.stackRow}>
                <dt>{group.label}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contacto" className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('pro.section.contact')}</h2>
          <p className={styles.paragraph}>{contact.intro}</p>
          <ul className={styles.contactList}>
            <li>
              <span className={styles.contactLabel}>{t('pro.contact.email')}</span>
              <span className={styles.contactInline}>
                <a className={styles.contactLink} href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
                <button type="button" className={styles.copyInlineBtn} onClick={handleCopyEmail}>
                  {copied ? t('pro.contact.emailCopied') : t('pro.contact.copyEmail')}
                </button>
              </span>
            </li>
            <li>
              <span className={styles.contactLabel}>{t('pro.contact.phone')}</span>
              <a
                className={styles.contactLink}
                href={SHARED_PROFILE.whatsappUrl}
                target="_blank"
                rel="noreferrer"
              >
                {contact.phone} ({t('pro.contact.whatsapp')})
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>{t('pro.contact.linkedin')}</span>
              <a
                className={styles.contactLink}
                href={contact.linkedinUrl}
                target="_blank"
                rel="noreferrer"
              >
                {contact.linkedinLabel}
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>{t('pro.contact.github')}</span>
              <a
                className={styles.contactLink}
                href={SHARED_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                {SHARED_PROFILE.githubLabel}
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>{t('pro.contact.location')}</span>
              <span className={styles.mono}>{info.location}</span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
