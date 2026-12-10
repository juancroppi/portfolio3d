import { useEffect, useState } from 'react';
import {
  PROFILE_CONTACT,
  PROFILE_EDUCATION,
  PROFILE_EXPERIENCE,
  PROFILE_INFO,
  PROFILE_PROJECTS,
  PROFILE_STACK,
} from '../data/profileData';
import { useAppViewStore } from '../state/appViewStore';
import styles from './TechnicalPortfolioView.module.css';

interface TechnicalPortfolioViewProps {
  webglSupported: boolean;
}

/**
 * Vista clásica y sobria del portfolio (perfil Full-Stack Backend Heavy).
 * Todos los textos se editan desde `src/data/profileData.ts`.
 */
export function TechnicalPortfolioView({ webglSupported }: TechnicalPortfolioViewProps) {
  const setView = useAppViewStore((s) => s.setView);
  const [nameLen, setNameLen] = useState(0);
  const [bioLen, setBioLen] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setNameLen(PROFILE_INFO.fullName.length);
      setBioLen(PROFILE_INFO.bio.length);
      return;
    }

    let cancelled = false;
    let timerId = 0;

    const typeBio = (idx: number) => {
      if (cancelled) return;
      setBioLen(idx);
      if (idx < PROFILE_INFO.bio.length) {
        timerId = window.setTimeout(() => typeBio(idx + 1), 14);
      }
    };

    const typeName = (idx: number) => {
      if (cancelled) return;
      setNameLen(idx);
      if (idx < PROFILE_INFO.fullName.length) {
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
  }, []);

  const typingName = nameLen < PROFILE_INFO.fullName.length;
  const typedName = PROFILE_INFO.fullName.slice(0, nameLen);
  const typedBio = PROFILE_INFO.bio.slice(0, bioLen);

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <span className={styles.brand}>{PROFILE_INFO.brandHandle}</span>
          <nav className={styles.nav} aria-label="Navegación">
            <a href="#experiencia">Experiencia</a>
            <a href="#proyectos">Proyectos</a>
            <a href="#educacion">Educación</a>
            <a href="#stack">Stack</a>
            <a href="#contacto">Contacto</a>
            <button type="button" className={styles.navBtn} onClick={() => setView('welcome')}>
              Inicio
            </button>
            {webglSupported && (
              <button
                type="button"
                className={styles.mode3dBtn}
                onClick={() => setView('playing')}
              >
                Modo 3D
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className={styles.container}>
        <section className={styles.hero}>
          <p className={styles.role}>&gt; {PROFILE_INFO.role}</p>
          <h1 className={styles.name} aria-label={PROFILE_INFO.fullName}>
            {typedName}
            {typingName && <span className={styles.cursor} aria-hidden="true" />}
          </h1>
          <p className={styles.bio} aria-label={PROFILE_INFO.bio}>
            {typedBio}
            {!typingName && <span className={styles.cursor} aria-hidden="true" />}
          </p>
          <p className={styles.meta}>{PROFILE_INFO.metaLine}</p>
        </section>

        <section id="experiencia" className={styles.section}>
          <h2 className={styles.sectionTitle}>Experiencia</h2>
          <div className={styles.list}>
            {PROFILE_EXPERIENCE.map((item) => (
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
          <h2 className={styles.sectionTitle}>Proyectos seleccionados</h2>
          <div className={styles.list}>
            {PROFILE_PROJECTS.map((proj) => (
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
          <h2 className={styles.sectionTitle}>Educación</h2>
          <div className={styles.list}>
            {PROFILE_EDUCATION.map((edu) => (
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
          <h2 className={styles.sectionTitle}>Stack técnico</h2>
          <dl className={styles.stackTable}>
            {PROFILE_STACK.map((group) => (
              <div key={group.label} className={styles.stackRow}>
                <dt>{group.label}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contacto" className={styles.section}>
          <h2 className={styles.sectionTitle}>Contacto</h2>
          <p className={styles.paragraph}>{PROFILE_CONTACT.intro}</p>
          <ul className={styles.contactList}>
            <li>
              <span className={styles.contactLabel}>Email</span>
              <a className={styles.contactLink} href={`mailto:${PROFILE_CONTACT.email}`}>
                {PROFILE_CONTACT.email}
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>Teléfono</span>
              <span className={styles.mono}>{PROFILE_CONTACT.phone}</span>
            </li>
            <li>
              <span className={styles.contactLabel}>LinkedIn</span>
              <a
                className={styles.contactLink}
                href={PROFILE_CONTACT.linkedinUrl}
                target="_blank"
                rel="noreferrer"
              >
                {PROFILE_CONTACT.linkedinLabel}
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>Ubicación</span>
              <span className={styles.mono}>{PROFILE_INFO.location}</span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
