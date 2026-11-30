# Límites de arquitectura real (OPEX LÍDER)

**Fecha:** 2026-11-14; nota de carriles 2026-11-30 en `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c`
**Estado:** contratos de capa vigentes. El stack detallado está en `docs/TECH_ARCHITECTURE.md`, verificado en ese SHA.
**Motivo:** fijar límites entre contenido, motores e infraestructura. El stack ya no es una propuesta con React, Tailwind CSS o Motion.
**Evidencia:** `package.json`, `src/lib/**`, `src/components/**`  
**Alcance:** contratos entre capas; no autoriza refactors.  
**Commit relacionado:** pendiente en rama `chore/opex-ai-agents-v1`

## Stack verificado
- Astro `7.4.2` (`defineConfig({})`, sitio estático) + TypeScript, HTML, CSS y SVG
- Three.js `0.187.0` + GSAP `3.15.1` + `@types/three` `0.187.0`
- Playwright `1.65.0` + `node --test`
- Node `>=22.23.4`

## Carriles (2026-11-30)

Carril A es el estándar de ilustración estática en P03–P09. Carril B (Three.js + GSAP) solo con ADR, reutilizando `gears3d` o `system3d`. No hay un tercer motor. Procedimiento: `.agents/skills/opex-3d-flow-production/SKILL.md`.

## Capas y contratos

| Capa | Ubicación | Responsabilidad | No debe |
| --- | --- | --- | --- |
| Contenido editorial | `src/pages/*.astro`, datos educativos en lib | Textos, estructura de capítulo | Lógica Three.js / GPU |
| Shell del libro | `src/layouts/`, `src/components/book/`, `bookManifest.ts` | Navegación, tema, paletas, búsqueda | Escenas 3D de página |
| Motores de interacción 2D/FLIP | `expandableCardEngine.ts`, diagramas SVG | Tarjetas, FLIP, pointer | Duplicar presentación |
| Presentación | `presentationEngine.ts` | Fullscreen, HUD, teclado, restore | Motores fullscreen paralelos |
| Dominio KPI | `otifEngine.ts` | Cálculo OTIF puro | DOM |
| 3D cubierta | `src/lib/gears3d/*` | Engranajes página 00 | Geometría de sistema 02 |
| 3D sistema | `src/lib/system3d/*` | Escena 4 fuerzas página 02 | Cambiar textos sin pedagogía |
| Estilos de página | `src/styles/page-*.css` | Aislamiento visual por página | Contaminar `global.css` sin necesidad |
| Infra / CSP | `public/_headers`, CI | Seguridad y release | Editar sin autorización |

## Dependencias entre motores 3D
- `InteractiveSystem.astro` (u homólogo) orquesta UI + `system3d`.
- `SystemEducationalData` / `SystemForceStories` = contrato pedagógico → escena.
- `SystemGeometry` = meshes procedurales actuales (humanoides por primitivas).
- `SystemScene3D` + `SystemCameraFraming` + `SystemAppState` + `SystemInteraction` = runtime.
- `GearScene3D` es dominio separado (página 00); no fusionar con `system3d` sin ADR.

## Extensión a páginas 10–19
Hoy ese bloque está BLOQUEADO en `PAGE_STATUS_00_19.md`. Solo una instrucción por página lo abre. Si se abre:
- Nueva experiencia compleja: `src/components/diagrams/` + `src/lib/<feature>/` + `src/styles/page-XX-*.css`.
- Reutilizar `presentationEngine` y tokens de paleta/tema.
- Registrar ADR si se introduce loader GLB compartido o un runtime 3D común.

## Estado funcional de página 02 — HARDENING-02

`SystemAppStateController` es la autoridad de selección, pausa, relaciones, recorrido y ficha. La vista envía intenciones al controlador; `SystemScene3D` se suscribe al snapshot incluso si se inicializa después de aplicar una URL. Su caché de revisión solo evita repetir efectos, no mantiene otra selección funcional. El director GSAP ejecuta o pausa la timeline según el estado aplicado y la visibilidad. Cámara/hover/medidas GPU son estado de presentación; no deben modificar la selección educativa.

La pausa persiste al cambiar de fuerza; restaurar o iniciar un recorrido reanuda. El encuadre mantiene las poses y geometría existentes, cancela interpolaciones incompatibles al recalcular layout y expone finalización real para las pruebas. No implica aprobación visual de los personajes.
