import styles from './WebGLFallback.module.css';

/** Ejemplo de secciones. En la versión final, la navegación real saldrá de ContentSystem. */
const PLACEHOLDER_SECTIONS = [
  'Presentación personal',
  'Conocimientos y herramientas',
  'Proyectos profesionales',
  'Experiencia laboral',
  'Formación y contacto',
];

interface WebGLFallbackProps {
  reason?: string;
}

/**
 * Alternativa cuando WebGL no está disponible o falla al inicializarse.
 * Muestra una navegación convencional (placeholder en esta tarea).
 */
export function WebGLFallback({ reason }: WebGLFallbackProps) {
  return (
    <section className={styles.fallback} aria-labelledby="fallback-title">
      <h1 id="fallback-title" className={styles.title}>Portfolio World</h1>
      <p className={styles.text}>
        Tu navegador no pudo iniciar la experiencia 3D{reason ? ` (${reason})` : ''}. Puedes consultar las secciones
        de forma convencional:
      </p>
      <nav aria-label="Navegación alternativa">
        <ul className={styles.list}>
          {PLACEHOLDER_SECTIONS.map((section) => (
            <li key={section}>
              <span className={styles.item}>{section}</span>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
