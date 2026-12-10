# Licencias y fuentes de recursos (ASSETS_LICENSES)

Este documento registra todos los recursos 3D externos y elementos procedurales utilizados en **Portfolio World**.

---

## 1. Recursos 3D externos

### 1.1 Kenney — Nature Kit (29 modelos GLB)

- **Ubicación en el proyecto**: `public/models/nature/*.glb`
- **Autor**: Kenney
- **Fuente oficial**: [https://kenney.nl/assets/nature-kit](https://kenney.nl/assets/nature-kit)
- **Repositorio de descarga (mirror público de los archivos GLB originales)**: `mPhpMaster/wavebreak-godot-game` (`assets/kenney/nature-kit/`)
- **Licencia**: **CC0 1.0 Universal (Public Domain Dedication)** — [https://creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/)
- **Condiciones**: Uso personal, educativo y comercial permitido sin restricción ni obligación de atribución (se incluye atribución por buena práctica).
- **Personalización aplicada**: Los materiales de cada GLB se unifican en tiempo de ejecución mediante `src/world/palette.ts` (`MeshStandardMaterial` con `flatShading: true`) para garantizar coherencia artística con el terreno, las estructuras de madera y las montañas, y para compartir instancias de material en GPU.
- **Archivos utilizados (29 modelos, ~290 KB en total)**:
  - **Árboles (7)**: `tree_oak.glb`, `tree_detailed.glb`, `tree_fat.glb`, `tree_oak_fall.glb`, `tree_pineDefaultA.glb`, `tree_pineTallA.glb`, `tree_pineRoundA.glb`
  - **Arbustos (3)**: `plant_bush.glb`, `plant_bushLarge.glb`, `plant_bushDetailed.glb`
  - **Flores (3)**: `flower_redA.glb`, `flower_yellowA.glb`, `flower_purpleA.glb`
  - **Pasto (2)**: `grass.glb`, `grass_large.glb`
  - **Rocas y piedras (7)**: `rock_largeA.glb`, `rock_largeB.glb`, `rock_smallA.glb`, `rock_smallC.glb`, `rock_tallA.glb`, `stone_largeA.glb`, `stone_smallA.glb`
  - **Decoración natural e hitos (7)**: `mushroom_redGroup.glb`, `log.glb`, `stump_round.glb`, `stump_old.glb`, `campfire_stones.glb`, `statue_obelisk.glb`, `statue_column.glb`

### 1.2 Personaje principal — KayKit Character Pack: Adventurers (`Rogue_Hooded.glb`)

- **Ubicación en el proyecto**: `public/models/character.glb`
- **Autor**: Kay Lousberg ([KayKit](https://kaylousberg.itch.io/))
- **Fuente oficial**: [GitHub — KayKit-Character-Pack-Adventures-1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0)
- **Licencia**: **CC0 1.0 Universal (Public Domain Dedication)** — [https://creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/)
- **Condiciones**: Uso personal, educativo y comercial permitido sin restricción ni obligación de atribución (se incluye atribución por buena práctica).
- **Personalización aplicada**: Se ocultan las sub-mallas de armas (`Knife_Offhand`, `1H_Crossbow`, `2H_Crossbow`, `Knife`, `Throwable`) en `src/character/Avatar.tsx` para mantener una estética de explorador/aventurero pacífico coherente con el mundo. Se utilizan los clips `Idle`, `Walking_A` y `Running_A` incluidos en el GLB.

---

## 2. Recursos creados proceduralmente en el proyecto

Los siguientes elementos se generan mediante geometría y colores por vértice en TypeScript/Three.js (sin texturas externas, sin dependencias de licencia):

- **Terreno Low Poly** (`src/world/terrain.ts`, `src/world/terrainGeometry.ts`, `src/world/TerrainMesh.tsx`): malla de 100 × 100 unidades con relieve continuo (pradera, colinas del bosque, cuencas del lago y arroyo, ladera de montañas y meseta del mirador) y coloreado por bioma, altura, orilla arenosa y senderos de tierra.
- **Lajas de senderos** (`src/world/Paths.tsx`): piedras planas instanciadas a lo largo de la red de senderos.
- **Agua del lago y arroyo** (`src/world/Water.tsx`): superficie facetada semitransparente con gradiente de profundidad turquesa/azul por vértice y vaivén vertical liviano.
- **Picos montañosos** (`src/world/Mountains.tsx`): conos Low Poly deformados con cumbres nevadas por vértice en el horizonte norte y noreste.
- **Puente de madera y muelle del lago** (`src/world/Bridges.tsx`): tablones, vigas, pilotes y barandas de madera construidos con materiales compartidos de `src/world/palette.ts`.
- **Mirador elevado** (`src/world/Mirador.tsx`): plataforma panorámica con pilotes y barandas de madera.
- **Pedestal del Obelisco y brasas de fogata** (`src/world/Decoration.tsx`): geometría Low Poly auxiliar.
