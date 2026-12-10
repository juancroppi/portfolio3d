import { useEffect, useState } from 'react';
import { useAppViewStore } from '../state/appViewStore';
import styles from './TechnicalPortfolioView.module.css';

interface TechnicalPortfolioViewProps {
  webglSupported: boolean;
}

const HERO_NAME = 'Juan Ignacio Croppi';
const HERO_BIO =
  'Desarrollador Full-Stack (Backend Heavy) con experiencia en aplicaciones empresariales utilizando .NET, Node.js, React, Angular, PHP, MySQL y SQL Server. Enfocado en migraciones de sistemas, integraciones de APIs, bases de datos, agentes de IA e infraestructura.';

const EXPERIENCE = [
  {
    period: '02/2025 — 11/2026',
    role: 'Desarrollador Fullstack SSR',
    company: 'Innovus · Córdoba, Argentina',
    summary:
      'Desarrollo y mantenimiento de plataformas empresariales: gestión de nóminas bajo normativa de Costa Rica (Kuanta Payroll 360), coaching con agentes de IA (Reinventate), migración de Visual Fox a .NET Core 8 y Angular (Aipem SecCloud y Servicio Técnico), comercio exterior (Silchron), laboratorio veterinario (AcVet), e-commerce con facturación electrónica (DDI / CSR Repuestos) y flujos de WhatsApp con API de Meta (Omini - Bipi).',
    stack: '.NET Core 8 · Node.js · React · Angular · PHP · SQL Server · MySQL',
  },
  {
    period: '11/2022 — 02/2025',
    role: 'Desarrollador Fullstack Jr – Analista de Programación',
    company: 'Neps · Córdoba, Argentina',
    summary:
      'Diseño y desarrollo de sistemas de alto impacto: Turnero Web desde cero para +75.000 pacientes (SEP), sistema médico y administrativo conectado con Apross para 29 delegaciones (Monte Albán - SEP), gestión académica y facturación docente (IUCBC) y sistema de inventario y tareas municipales (Evolt).',
    stack: '.NET Core 8 · .NET Framework · Blazor · Entity Framework · JavaScript · MySQL',
  },
];

const PROJECTS = [
  {
    name: 'Turnero WEB — SEP (+75.000 usuarios)',
    stack: '.NET Core 8 · JavaScript · Bootstrap · MySQL',
    description:
      'Sistema de turnos médicos online diseñado y programado desde cero siguiendo patrones de diseño para los afiliados del Sindicato de Empleados Públicos de Córdoba.',
  },
  {
    name: 'Aipem — SecCloud & Servicio Técnico',
    stack: '.NET Core 8 · Angular · SQL Server',
    description:
      'Migración integral desde Visual Fox a .NET Core 8 y Angular para gestión de puestos de vigilancia, objetivos, asistencia, programación y módulo de solicitudes de servicio técnico.',
  },
  {
    name: 'Reinventate (Plataforma de Agentes de IA)',
    stack: 'Node.js · React · Agentes de IA',
    description:
      'Plataforma web de coaching impulsada por agentes de IA que permite crear, configurar y comercializar agentes propios o contratar agentes de terceros.',
  },
  {
    name: 'Kuanta — Payroll 360',
    stack: 'Node.js · React',
    description:
      'Plataforma empresarial para la gestión de nóminas, liquidaciones y pagos mensuales a empleados bajo la normativa laboral de Costa Rica.',
  },
  {
    name: 'Monte Albán — SEP (29 delegaciones)',
    stack: '.NET Framework · Entity Framework · JavaScript · MySQL',
    description:
      'Sistema administrativo, de turnos, gestión médica, liquidaciones y atención al paciente integrado con Apross para 29 delegaciones provinciales.',
  },
  {
    name: 'Portfolio World (este sitio)',
    stack: 'React · TypeScript · Three.js · Vite',
    description:
      'Escenario 3D interactivo Low Poly con arquitectura modular, controles PC/táctiles y vista técnica alternativa.',
  },
];

const EDUCATION = [
  {
    period: '2022 — Actualidad',
    degree: 'Ingeniería en Sistemas de la Información',
    institution: 'Universidad Tecnológica Nacional (UTN) · Córdoba, Argentina',
  },
  {
    period: '2015 — 2021',
    degree: 'Tecnicatura en Informática Profesional y Personal',
    institution: 'Instituto Privado El Obraje · Córdoba, Argentina',
  },
];

const STACK_GROUPS = [
  {
    label: 'Backend',
    items: '.NET Core 8, .NET Framework, Node.js, PHP, Laravel, Entity Framework, APIs REST',
  },
  {
    label: 'Frontend',
    items: 'React, Angular, Blazor, JavaScript, TypeScript, Bootstrap, Blade',
  },
  {
    label: 'Bases de datos',
    items: 'SQL Server, MySQL, modelado relacional, migraciones de sistemas legacy',
  },
  {
    label: 'Equipos & Otros',
    items: 'Git, GitHub, BitBucket, Jira, Trello, Slack, Agentes de IA, Infraestructura',
  },
  {
    label: 'Idiomas',
    items: 'Español (Nativo) · Inglés (Intermedio)',
  },
];

/**
 * Vista clásica y sobria del portfolio de Juan Ignacio Croppi (perfil Full-Stack Backend Heavy).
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
        timerId = window.setTimeout(() => typeBio(idx + 1), 14);
      }
    };

    const typeName = (idx: number) => {
      if (cancelled) return;
      setNameLen(idx);
      if (idx < HERO_NAME.length) {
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
          <p className={styles.role}>&gt; Full-Stack Software Engineer (Backend Heavy)</p>
          <h1 className={styles.name} aria-label={HERO_NAME}>
            {typedName}
            {typingName && <span className={styles.cursor} aria-hidden="true" />}
          </h1>
          <p className={styles.bio} aria-label={HERO_BIO}>
            {typedBio}
            {!typingName && <span className={styles.cursor} aria-hidden="true" />}
          </p>
          <p className={styles.meta}>
            Alta Gracia, Córdoba, Argentina · Ingeniería en Sistemas (UTN)
          </p>
        </section>

        <section id="experiencia" className={styles.section}>
          <h2 className={styles.sectionTitle}>Experiencia</h2>
          <div className={styles.list}>
            {EXPERIENCE.map((item) => (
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
            {PROJECTS.map((proj) => (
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
            {EDUCATION.map((edu) => (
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
            Disponible para consultas técnicas, proyectos y oportunidades laborales. Referencias
            laborales disponibles a solicitud.
          </p>
          <ul className={styles.contactList}>
            <li>
              <span className={styles.contactLabel}>Email</span>
              <a className={styles.contactLink} href="mailto:juancroppi@hotmail.com">
                juancroppi@hotmail.com
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>Teléfono</span>
              <span className={styles.mono}>+54 9 (3547) 57-1068</span>
            </li>
            <li>
              <span className={styles.contactLabel}>LinkedIn</span>
              <a
                className={styles.contactLink}
                href="https://www.linkedin.com/in/juan-croppi"
                target="_blank"
                rel="noreferrer"
              >
                linkedin.com/in/juan-croppi
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>Ubicación</span>
              <span className={styles.mono}>Alta Gracia, Córdoba, Argentina</span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
