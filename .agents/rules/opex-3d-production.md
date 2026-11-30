---
description: Producción visual OPEX LÍDER — skill opex-3d-flow-production, Carril A (ilustración estática) y Carril B (Three.js solo con ADR), diagramas, assets e interacción.
trigger: glob
globs: "**/src/lib/gears3d/**, **/src/lib/system3d/**, **/src/components/diagrams/**, **/src/styles/*3d*.css, **/public/images/page-*/**, **/public/**/*.glb, **/public/**/*.gltf, **/public/**/*.bin"
---

# Producción 3D

Procedimiento: `.agents/skills/opex-3d-flow-production/SKILL.md`.

Referencias: `docs/ai/3D_PRODUCTION_STANDARD.md`, `docs/ai/3D_ASSETS_POLICY.md`, `docs/UX_PRESENTATION_STANDARD.md`, `docs/ai/PAGE_STATUS_00_19.md`.

## Carriles

- **Carril A (estándar en P03–P09).** Ilustración isométrica estática y microinteracciones de UI. Sin filtros CSS sobre el arte, sin animar el still y sin sustituir un 3D aprobado por un SVG genérico.
- **Carril B (solo con ADR).** Three.js y GSAP si hace falta cámara 3D rotable real. Reutilizar `gears3d/` o `system3d/`. No crear un tercer motor. ADR-0003 sigue pendiente.

## Reglas operativas

- El freeze de cada página es el de `docs/ai/PAGE_STATUS_00_19.md`. CONGELADA o BLOQUEADA no se edita ni se crea sin autorización por página.
- Reutilizar `expandableCardEngine` y `presentationEngine`. No crear motores paralelos.
- Integridad de assets: `SHA256SUMS.txt` se verifica fuera del repo. No commitear `.zip`, `SHA256SUMS.txt` ni `-card.avif` sin uso.
- Halo, borde y elevación siguen `--accent` y `--accent-glow` en `blue`, `orange`, `red` y `green`, claro y oscuro. No inventar `data-accent="coral"`.
- Ciclo de vida WebGL, cuando el carril lo use: selección, cámara, animación, restauración, `dispose`.
- Controles HTML accesibles; `prefers-reduced-motion`.
- Prohibido descargar assets o instalar paquetes en tareas no autorizadas.
- Checklist de cierre: C1–C5 de la skill.
