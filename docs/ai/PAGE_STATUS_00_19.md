# Estado de páginas 00–19

**Fecha:** 2026-11-17
**Estado:** activo
**Motivo:** Evitar ediciones accidentales y aclarar madurez visual.
**Evidencia:** base congelada `cc5b168` (00–01), consolidación `54922d6` y estabilización funcional HARDENING-02 en `E:\opexLider`; consultar los commits y pruebas de la entrega.
**Alcance:** registro de estado; no modifica páginas.
**Commit relacionado:** `chore/opex-ai-agents-v1`

| Página | Ruta | Estado | Etiqueta | Notas |
| --- | --- | --- | --- | --- |
| 00 Cubierta | `/` | Base aprobada localmente (3D engranajes) | bloqueada salvo autorización | Ref. `cc5b168` / GEAR-3D / COVER-UX |
| 01 Excelencia operacional | `/introduccion` | Base aprobada localmente (cartas 3D) | bloqueada salvo autorización | Ref. `page-01-ux-3d-02` `cc5b168` |
| 02 Sistema | `/sistema` | Experimental 3D | experimental | WIP incorporado en `54922d6`; estado/pausa/URL en estabilización HARDENING-02. Personajes y calidad artística pendientes; **sin aprobación visual** |
| 03–09 | rutas en `bookManifest` | Integradas en 1ª edición / evolución desigual | consultar freeze por tarea | Ver `PROJECT_STATE.md` |
| 10–19 | no creadas como 2ª edición extendida | no iniciadas | bloqueadas | No anticipar sin instrucción por página |

## Regla
Toda tarea que toque una página **bloqueada** o **experimental** requiere autorización explícita del usuario en el mensaje de alcance.

## Nota OPEX-P03-ART-INTEGRATION-03 (2026-11-30)

La página 03 (`/lider-proceso`) incorpora en el mapa cinco ilustraciones isométricas estáticas (`lp-*-card.webp`, 420×274) y, en el inspector, la composición completa con `<picture>` AVIF + WebP (960×720). Procedencia: stills aprobados por Omar el 30 nov 2026, sin GLB. Esta nota no congela la página 03 ni la declara publicada.
