import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { usePortfolioContent } from '../data/profileData';
import { SHARED_PROFILE } from '../data/profileShared';
import { useI18n } from '../i18n/useI18n';
import { useAppViewStore } from '../state/appViewStore';
import hidden from '../shared/visuallyHidden.module.css';
import { LanguageButton } from './LanguageButton';
import styles from './TechnicalPortfolioView.module.css';

const SECTION_IDS = ['experiencia', 'proyectos', 'educacion', 'stack', 'contacto'] as const;
type SectionId = (typeof SECTION_IDS)[number];

const PROJECT_ORGS = ['innovus', 'neps', 'independent'] as const;
type ProjectOrg = (typeof PROJECT_ORGS)[number];

const PROJECT_GROUP_KEYS = {
  innovus: 'pro.projects.group.innovus',
  neps: 'pro.projects.group.neps',
  independent: 'pro.projects.group.independent',
} as const;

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
  const [flashId, setFlashId] = useState<SectionId | null>(null);
  const [openProjectGroups, setOpenProjectGroups] = useState<Record<ProjectOrg, boolean>>({
    innovus: false,
    neps: false,
    independent: false,
  });
  const pageRef = useRef<HTMLDivElement>(null);
  const flashTimerRef = useRef(0);
  const unlockTimerRef = useRef(0);
  const activeSectionRef = useRef<SectionId | null>(null);
  const scrollReadyRef = useRef(false);
  /** Mientras hay scroll por click en la nav, el observer no debe iluminar secciones intermedias. */
  const navLockRef = useRef<SectionId | null>(null);

  const flashSection = (id: SectionId) => {
    setFlashId(id);
    window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlashId(null), 3000);
  };

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    event.preventDefault();
    const root = pageRef.current;
    const section = root?.querySelector<HTMLElement>(`#${id}`);

    navLockRef.current = id;
    activeSectionRef.current = id;
    flashSection(id);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Liberar el lock al terminar el scroll (o por timeout si el navegador no soporta scrollend).
    window.clearTimeout(unlockTimerRef.current);
    const unlock = () => {
      navLockRef.current = null;
      if (root) root.removeEventListener('scrollend', unlock);
    };
    root?.addEventListener('scrollend', unlock, { once: true });
    unlockTimerRef.current = window.setTimeout(unlock, 1400);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(contact.email).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // Clipboard no disponible en contexto no seguro.
    });
  };

  // Flash verde cuando una sección queda centrada al scrollear (sin disparar al montar).
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const readyTimer = window.setTimeout(() => {
      scrollReadyRef.current = true;
    }, 500);

    const observer = new IntersectionObserver(
      (entries) => {
        if (!scrollReadyRef.current) return;
        // Click en nav: solo se ilumina el destino; se ignoran las secciones que pasan de largo.
        if (navLockRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (!top?.target.id) return;
        const id = top.target.id as SectionId;
        if (!SECTION_IDS.includes(id)) return;
        if (activeSectionRef.current === id) return;
        activeSectionRef.current = id;
        flashSection(id);
      },
      {
        root,
        // Banda superior del viewport: la sección "activa" es la que queda centrada abajo de la barra.
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    for (const id of SECTION_IDS) {
      const el = root.querySelector(`#${id}`);
      if (el) observer.observe(el);
    }

    return () => {
      window.clearTimeout(readyTimer);
      window.clearTimeout(flashTimerRef.current);
      window.clearTimeout(unlockTimerRef.current);
      observer.disconnect();
    };
  }, []);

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

  const sectionClass = (id: SectionId) =>
    `${styles.section}${flashId === id ? ` ${styles.sectionFlash}` : ''}`;

  return (
    <div ref={pageRef} className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <button
            type="button"
            className={styles.brand}
            onClick={() => setView('welcome')}
          >
            {t('pro.nav.home')}
          </button>
          <nav className={styles.nav} aria-label={t('pro.nav.aria')}>
            <a href="#experiencia" onClick={(e) => handleNavClick(e, 'experiencia')}>
              {t('pro.nav.experience')}
            </a>
            <a href="#proyectos" onClick={(e) => handleNavClick(e, 'proyectos')}>
              {t('pro.nav.projects')}
            </a>
            <a href="#educacion" onClick={(e) => handleNavClick(e, 'educacion')}>
              {t('pro.nav.education')}
            </a>
            <a href="#stack" onClick={(e) => handleNavClick(e, 'stack')}>
              {t('pro.nav.stack')}
            </a>
            <a href="#contacto" onClick={(e) => handleNavClick(e, 'contacto')}>
              {t('pro.nav.contact')}
            </a>
            <LanguageButton placement="inline" className={styles.langBtn} />
          </nav>
        </div>
      </header>

      <main className={styles.container}>
        <section className={styles.hero}>
          <div className={styles.heroIntro}>
            <img
              className={styles.heroPhoto}
              src={SHARED_PROFILE.photoUrl}
              alt={info.fullName}
              width={168}
              height={168}
              decoding="async"
            />
            <div className={styles.heroCopy}>
              <p className={styles.role}>&gt; {info.role}</p>
              <h1 className={styles.name}>
                <span className={hidden.visuallyHidden}>{info.fullName}</span>
                <span aria-hidden="true">{typedName}</span>
                {typingName && <span className={styles.cursor} aria-hidden="true" />}
              </h1>
              <p className={styles.bio}>
                <span className={hidden.visuallyHidden}>{info.bio}</span>
                {/* Reserva el alto final de la bio para que el subtítulo no baje mientras se tipean los renglones. */}
                <span className={styles.bioMeasure} aria-hidden="true">
                  {info.bio}
                </span>
                <span className={styles.bioTyped} aria-hidden="true">
                  {typedBio}
                  {!typingName && <span className={styles.cursor} />}
                </span>
              </p>
              <p className={styles.meta}>{info.metaLine}</p>
            </div>
          </div>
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

        <section id="experiencia" className={sectionClass('experiencia')}>
          <h2 className={styles.sectionTitle}>{t('pro.section.experience')}</h2>
          <div className={styles.list}>
            {experience.map((item) => (
              <article key={item.role + item.period} className={styles.row}>
                <span className={styles.period}>{item.period}</span>
                <div className={styles.rowBody}>
                  <h3 className={styles.itemTitle}>
                    <span className={styles.roleName}>{item.role}</span>
                    <span className={styles.companyName}>{item.company}</span>
                  </h3>
                  <p className={styles.paragraph}>{item.summary}</p>
                  <p className={styles.mono}>{item.stack}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="proyectos" className={sectionClass('proyectos')}>
          <h2 className={styles.sectionTitle}>{t('pro.section.projects')}</h2>
          <div className={styles.projectGroups}>
            {PROJECT_ORGS.map((org) => {
              const items = projects.filter((proj) => proj.org === org);
              if (items.length === 0) return null;
              const expanded = openProjectGroups[org];
              return (
                <div key={org} className={styles.projectGroup}>
                  <div className={styles.projectGroupHeader}>
                    <div className={styles.projectGroupHeading}>
                      <span className={styles.projectGroupTitle}>{t(PROJECT_GROUP_KEYS[org])}</span>
                      <span className={styles.projectGroupMeta}>{items.length}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.projectGroupToggle}
                      aria-expanded={expanded}
                      onClick={() =>
                        setOpenProjectGroups((prev) => ({ ...prev, [org]: !prev[org] }))
                      }
                    >
                      {expanded ? t('pro.projects.toggleCollapse') : t('pro.projects.toggleExpand')}
                      <span aria-hidden="true">{expanded ? '▾' : '▸'}</span>
                    </button>
                  </div>

                  {expanded ? (
                    <div className={styles.list}>
                      {items.map((proj) => (
                        <article key={proj.name} className={styles.projectItem}>
                          <div className={styles.projectHead}>
                            <h3 className={styles.itemTitle}>{proj.name}</h3>
                            <span className={styles.mono}>{proj.stack}</span>
                          </div>
                          <p className={styles.paragraph}>{proj.description}</p>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <ul className={styles.projectTitleList}>
                      {items.map((proj) => (
                        <li key={proj.name}>{proj.name}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section id="educacion" className={sectionClass('educacion')}>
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

        <section id="stack" className={sectionClass('stack')}>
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

        <section id="contacto" className={sectionClass('contacto')}>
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
