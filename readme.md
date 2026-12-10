# PORTFOLIO WORLD
## Especificación funcional y técnica — Versión 1.0

## 1. Descripción general

Desarrollar una aplicación web que funcione como un portfolio profesional interactivo presentado mediante una experiencia de videojuego 3D en tercera persona.

El visitante podrá controlar un personaje caricaturesco que explora un pequeño mundo natural estilizado. A medida que se acerca a determinados objetos distribuidos por el escenario, podrá interactuar con ellos para consultar información profesional.

El objetivo es construir una experiencia visualmente atractiva, original, intuitiva y memorable, manteniendo excelente rendimiento y compatibilidad con computadoras y dispositivos móviles.

No se pretende desarrollar un videojuego comercial, sino una experiencia interactiva que funcione como interfaz de presentación profesional.

## 2. Dirección artística

Estilo visual: Low Poly estilizado.

Características:
- Mundo natural.
- Vegetación geométrica.
- Montañas de formas simplificadas.
- Praderas y senderos.
- Lagos y pequeños cursos de agua.
- Puentes de madera.
- Rocas, arbustos y flores.
- Pequeñas construcciones integradas al paisaje.
- Colores vivos y agradables.
- Iluminación cálida y ambiental.

Evitar:
- Realismo gráfico.
- Texturas de alta resolución innecesarias.
- Escenarios excesivamente complejos.
- Iluminación dinámica costosa.
- Elementos decorativos que perjudiquen el rendimiento.

La estética debe transmitir exploración, creatividad y aventura.

## 3. Tecnologías obligatorias

Frontend:
- React.
- TypeScript.
- Vite.

Motor 3D:
- Three.js.
- React Three Fiber.
- Drei.

Estado global:
- Zustand.

Modelado:
- Blender.
- Formato GLB/glTF.

Física:
- Preferir colisiones simples.
- Evaluar Rapier únicamente si resulta necesario.

Estilos:
- CSS modular o una solución equivalente bien organizada.
- Interfaces HTML tradicionales superpuestas al escenario 3D.

No implementar backend en esta primera versión.

La aplicación deberá poder compilarse como sitio estático y alojarse en un hosting convencional.

## 4. Arquitectura modular

Separar claramente las siguientes responsabilidades:

### World
Responsable de:
- Terreno.
- Vegetación.
- Caminos.
- Montañas.
- Lagos.
- Puentes.
- Elementos decorativos.
- Distribución de las zonas.

### AvatarController
Responsable de:
- Movimiento del personaje.
- Aceleración y desaceleración.
- Rotación.
- Caminar y correr.
- Colisiones.
- Animaciones.
- Límites transitables.

### FollowCamera
Responsable de:
- Cámara en tercera persona.
- Seguimiento suave del personaje.
- Distancia y altura configurables.
- Evitar atravesar objetos.
- Ajustes para dispositivos móviles.

### InteractionSystem
Responsable de:
- Registrar objetos interactivos.
- Detectar proximidad del personaje.
- Identificar el objeto más cercano.
- Mostrar indicaciones de interacción.
- Ejecutar la acción correspondiente.
- Evitar interacciones simultáneas.

### ContentSystem
Responsable de:
- Obtener contenido profesional.
- Administrar proyectos.
- Administrar experiencia laboral.
- Administrar conocimientos.
- Administrar formación.
- Administrar información de contacto.

### InputSystem
Responsable de:
- Teclado.
- Mouse cuando corresponda.
- Joystick táctil.
- Botones móviles.
- Unificar las entradas de los diferentes dispositivos.

### UI
Responsable de:
- Pantalla de bienvenida.
- Pantalla de carga.
- HUD.
- Indicadores de interacción.
- Ventanas informativas.
- Navegación rápida.
- Menú de pausa.

## 5. Diseño del mundo

Crear un único escenario continuo de aproximadamente 100 x 100 unidades del motor 3D.

Distribuir cinco sectores:

1. Pradera central:
   Presentación personal y punto inicial.

2. Bosque:
   Conocimientos, herramientas y tecnologías.

3. Lago:
   Proyectos profesionales.

4. Montañas:
   Experiencia laboral y trayectoria.

5. Mirador:
   Formación académica y contacto.

Las zonas deben estar conectadas mediante senderos naturales, puentes y caminos.

El visitante debe poder recorrer libremente el mundo.

No implementar cambios de escenario ni pantallas de carga entre zonas.

Las dimensiones y coordenadas definitivas deberán ajustarse durante el diseño del mapa.

## 6. Personaje

Utilizar un avatar humanoide caricaturesco.

Características:
- Proporciones cartoon.
- Cabeza ligeramente grande.
- Cuerpo estilizado.
- Ropa de explorador.
- Mochila.
- Modelo 3D optimizado.

Utilizar preferentemente un modelo GLB con esqueleto y animaciones compatibles.

Animaciones mínimas:
- Idle.
- Walk.
- Run.
- Turn.
- Interact.

El personaje deberá orientarse progresivamente hacia la dirección del movimiento.

El movimiento debe ser independiente de la tasa de refresco mediante delta time.

## 7. Controles

PC:
- W / flecha arriba: avanzar.
- S / flecha abajo: retroceder.
- A / flecha izquierda: desplazamiento hacia la izquierda.
- D / flecha derecha: desplazamiento hacia la derecha.
- Shift: correr.
- E: interactuar.
- Escape: cerrar ventanas o abrir menú.

La dirección del movimiento deberá calcularse respecto de la orientación de la cámara.

Móviles:
- Joystick virtual para desplazamiento.
- Botón de correr.
- Botón contextual de interacción.
- Botón de menú.

Los controles táctiles deberán ser suficientemente grandes y no interferir con las ventanas informativas.

Implementar controles mediante Pointer Events o una solución equivalente compatible con navegadores móviles.

## 8. Cámara

Utilizar cámara Perspective en tercera persona.

Características:
- Seguimiento amortiguado.
- Distancia configurable.
- Altura configurable.
- Seguimiento del avatar.
- Transiciones suaves.
- Evitar atravesar obstáculos.
- Configuración adaptable a móviles.

No utilizar una cámara rígida que genere movimientos bruscos.

## 9. Sistema de interacciones

Los objetos interactivos deben definirse mediante datos.

Cada objeto tendrá:
- ID único.
- Tipo.
- Posición.
- Radio de interacción.
- Título.
- Identificador del contenido asociado.
- Estado habilitado/deshabilitado.

Ejemplo conceptual:

{
  id: "projects_laptop",
  type: "projects",
  position: [12, 0, -8],
  interactionRadius: 3,
  title: "Mis proyectos",
  enabled: true
}

El sistema deberá:
1. Detectar objetos cercanos.
2. Identificar el más próximo.
3. Mostrar una indicación contextual.
4. Permitir interactuar.
5. Abrir la ventana correspondiente.
6. Pausar el movimiento mientras la ventana esté abierta.
7. Restaurar la experiencia al cerrar la ventana.

Los objetos decorativos no deben generar interacciones.

## 10. Contenido profesional

Separar completamente los datos del contenido y la lógica del videojuego.

Utilizar inicialmente archivos TypeScript o JSON.

Estructuras previstas:

- profile.
- experience.
- skills.
- projects.
- education.
- contact.
- locations.

Los proyectos deberán permitir:
- Nombre.
- Descripción.
- Imagen principal.
- Galería opcional.
- Tecnologías.
- Enlace al repositorio.
- Enlace a una demostración.

La experiencia laboral deberá permitir:
- Organización.
- Puesto.
- Fecha de inicio.
- Fecha de finalización.
- Descripción.
- Responsabilidades.

Las tecnologías deberán poder agruparse por categorías.

No inventar contenido profesional: utilizar datos de ejemplo claramente identificados hasta incorporar la información definitiva.

## 11. Interfaces

Implementar:
- Pantalla inicial.
- Pantalla de carga.
- HUD.
- Indicadores de interacción.
- Ventanas informativas.
- Menú de navegación rápida.

Las interfaces informativas deben ser componentes web convencionales y no elementos de texto dibujados dentro del mundo 3D.

Mientras una ventana informativa esté abierta:
- El personaje debe permanecer inmóvil.
- Los controles de movimiento deben quedar deshabilitados.
- La cámara debe dejar de seguir cambios de movimiento.
- El visitante debe poder cerrar la ventana fácilmente.

Incluir una navegación alternativa que permita consultar las secciones sin recorrer el escenario.

## 12. Rendimiento y compatibilidad

Prioridad absoluta: rendimiento y estabilidad.

Objetivos:
- 60 FPS en computadoras compatibles.
- 30 FPS estables como mínimo deseable en móviles de gama media.
- Resolución de renderizado adaptable.
- Uso de instancing para elementos repetidos.
- Texturas optimizadas.
- Modelos GLB comprimidos.
- LOD cuando aporte beneficios.
- Sombras limitadas.
- Iluminación preferentemente precalculada.
- Evitar renderizados innecesarios.
- Control de memoria.
- Carga progresiva de recursos.

Presupuestos iniciales orientativos:
- Descarga inicial objetivo: 5-8 MB.
- Recursos 3D totales: 10-20 MB.
- Draw calls: intentar mantenerse por debajo de 100-150.
- Resolución de renderizado adaptable, con límite de pixel ratio en móviles.

Estos valores deberán medirse y ajustarse durante las pruebas.

Compatibilidad:
- Chrome.
- Edge.
- Firefox.
- Safari.
- Android moderno.
- iOS moderno.

Contemplar equipos de aproximadamente 4-5 años de antigüedad.

Si WebGL no está disponible o falla la inicialización, mostrar una alternativa de navegación convencional.

## 13. Calidad del código

Requisitos obligatorios:
- TypeScript correctamente tipado.
- Componentes pequeños y reutilizables.
- Separación de responsabilidades.
- Evitar componentes monolíticos.
- Evitar lógica de negocio dentro de componentes visuales.
- Centralizar configuraciones.
- Documentar las decisiones técnicas relevantes.
- Manejar errores de carga de modelos.
- Evitar dependencias innecesarias.
- No introducir funcionalidades que no formen parte del alcance acordado.

Incluir pruebas para la lógica que pueda probarse independientemente del renderizado 3D.

## 14. Fuera del alcance de la primera versión

No desarrollar:
- Multijugador.
- Backend.
- Editor de personajes.
- Inventario.
- Sistema de misiones.
- Generación procedural.
- Mundo abierto de grandes dimensiones.
- Física avanzada.
- Guardado de progreso.
- Tienda.
- Sistema de usuarios.

## 15. Criterios de aceptación

La primera versión funcional deberá cumplir:

1. La aplicación se inicia correctamente.
2. El escenario se renderiza sin errores.
3. El personaje puede caminar y correr.
4. La cámara sigue al personaje correctamente.
5. Las colisiones impiden atravesar elementos sólidos.
6. Los controles funcionan en PC.
7. Los controles funcionan en móviles.
8. Se detectan correctamente los objetos interactivos.
9. Las ventanas informativas muestran el contenido correcto.
10. El juego se pausa al abrir una ventana.
11. El escenario no necesita recargarse al cambiar de sección.
12. Existe navegación alternativa.
13. La aplicación contempla fallos de WebGL.
14. Se verifican FPS y consumo de recursos en dispositivos reales.

## 16. Metodología de desarrollo

Desarrollar mediante entregas incrementales.

No implementar todas las funcionalidades simultáneamente.

Cada etapa debe:
- Tener un objetivo definido.
- Tener criterios de aceptación.
- Incluir pruebas.
- Mantener funcionales las etapas anteriores.
- Documentar los cambios.
- Evitar modificaciones innecesarias de arquitectura.

La primera entrega debe ser exclusivamente una prueba técnica del motor 3D.

No construir el mundo definitivo hasta validar el personaje, el movimiento, la cámara y el rendimiento en PC y móvil.

**Objetivo final:** obtener un portfolio web 3D original, atractivo, estable, optimizado y accesible desde diferentes dispositivos, donde la exploración del mundo sea una forma intuitiva de descubrir la trayectoria y los proyectos profesionales del propietario.