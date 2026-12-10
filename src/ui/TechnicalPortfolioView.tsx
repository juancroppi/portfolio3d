import { useEffect, useState } from 'react';
import { useAppViewStore } from '../state/appViewStore';
import styles from './TechnicalPortfolioView.module.css';

interface TechnicalPortfolioViewProps {
  webglSupported: boolean;
}

const HERO_NAME = 'Juan Croppi';
const HERO_BIO =
  'Desarrollador enfocado en arquitectura backend, APIs confiables, modelado de datos y sistemas mantenibles. Texto de ejemplo provisorio mientras se prepara el contenido definitivo.';

const EXPERIENCE_EXAMPLES = [
  {
    period: '2024 — Actualidad',
    role: 'Backend Software Engineer',
    company: 'Empresa Ejemplo S.A.',
    summary:
      'Diseño y mantenimiento de servicios REST y procesos asíncronos de alto volumen. Optimización de consultas SQL, colas de mensajería y observabilidad en producción.',
    stack: 'TypeScript · Node.js · PostgreSQL · Redis · Docker',
  },
  {
    period: '2022 — 2024',
    role: 'Desarrollador Backend',
    company: 'Estudio Técnico Ejemplo',
    summary:
      'Desarrollo de APIs internas, integraciones con pasarelas de pago y migración de monolito a servicios modulares con pruebas automatizadas.',
    stack: 'Node.js · Express · MySQL · RabbitMQ · Linux',
  },
];

const PROJECT_EXAMPLES = [
  {
    name: 'API de procesamiento de eventos',
    stack: 'Node.js · PostgreSQL · Redis · Workers',
    description:
      'Servicio de ejemplo para ingesta y procesamiento idempotente de webhooks con reintentos exponenciales y métricas de latencia.',
  },
  {
    name: 'Motor de autenticación y permisos (RBAC)',
    stack: 'TypeScript · JWT · PostgreSQL · Vitest',
    description:
      'Módulo de ejemplo para gestión de sesiones, rotación de refresh tokens, roles granulares y auditoría de accesos.',
  },
  {
    name: 'Portfolio World (este sitio)',
    stack: 'React · TypeScript · Three.js · Vite',
    description:
      'Escenario 3D interactivo Low Poly con arquitectura modular, controles PC/táctiles y vista técnica alternativa.',
  },
];

const STACK_GROUPS = [
  { label: 'Lenguajes', items: 'TypeScript, JavaScript, SQL, Python (ejemplo)' },
  { label: 'Backend', items: 'Node.js, Express, NestJS, APIs REST, WebSockets' },
  { label: 'Datos', items: 'PostgreSQL, MySQL, Redis, modelado relacional, índices' },
  { label: 'Infra & Calidad', items: 'Docker, Linux, Git, CI/CD, pruebas unitarias y de integración' },
];

/**
 * Vista clásica y sobria del portfolio de Juan Croppi (perfil Backend Developer).
 * Todos los textos actuales son de ejemplo y se reemplazarán por datos reales en la Etapa 004.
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
      setNameLen(HERO_NAME.length);
      setBioLen(HERO_BIO.length);
      return;
    }

    let cancelled = false;
    let timerId = 0;

    const typeBio = (idx: number) => {
      if (cancelled) return;
      setBioLen(idx);
      if (idx < HERO_BIO.length) {
        timerId = window.setTimeout(() => typeBio(idx + 1), 16);
      }
    };

    const typeName = (idx: number) => {
      if (cancelled) return;
      setNameLen(idx);
      if (idx < HERO_NAME.length) {
        timerId = window.setTimeout(() => typeName(idx + 1), 55);
      } else {
        timerId = window.setTimeout(() => typeBio(1), 160);
      }
    };

    timerId = window.setTimeout(() => typeName(1), 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  const typingName = nameLen < HERO_NAME.length;
  const typedName = HERO_NAME.slice(0, nameLen);
  const typedBio = HERO_BIO.slice(0, bioLen);

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <span className={styles.brand}>juan.croppi</span>
          <nav className={styles.nav} aria-label="Navegación">
            <a href="#experiencia">Experiencia</a>
            <a href="#proyectos">Proyectos</a>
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
          <p className={styles.role}>&gt; Backend Software Engineer</p>
          <h1 className={styles.name} aria-label={HERO_NAME}>
            {typedName}
            {typingName && <span className={styles.cursor} aria-hidden="true" />}
          </h1>
          <p className={styles.bio} aria-label={HERO_BIO}>
            {typedBio}
            {!typingName && <span className={styles.cursor} aria-hidden="true" />}
          </p>
          <p className={styles.meta}>Argentina · Contenido de ejemplo</p>
        </section>

        <section id="experiencia" className={styles.section}>
          <h2 className={styles.sectionTitle}>Experiencia</h2>
          <div className={styles.list}>
            {EXPERIENCE_EXAMPLES.map((item) => (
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
            {PROJECT_EXAMPLES.map((proj) => (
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

        <section id="stack" className={styles.section}>
          <h2 className={styles.sectionTitle}>Stack técnico</h2>
          <dl className={styles.stackTable}>
            {STACK_GROUPS.map((group) => (
              <div key={group.label} className={styles.stackRow}>
                <dt>{group.label}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contacto" className={styles.section}>
          <h2 className={styles.sectionTitle}>Contacto</h2>
          <p className={styles.paragraph}>
            Para consultas técnicas o propuestas laborales (enlaces de ejemplo):
          </p>
          <ul className={styles.contactList}>
            <li>
              <span className={styles.contactLabel}>Email</span>
              <span className={styles.mono}>juan.croppi@ejemplo.dev</span>
            </li>
            <li>
              <span className={styles.contactLabel}>GitHub</span>
              <span className={styles.mono}>github.com/juancroppi-ejemplo</span>
            </li>
            <li>
              <span className={styles.contactLabel}>LinkedIn</span>
              <span className={styles.mono}>linkedin.com/in/juancroppi-ejemplo</span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
