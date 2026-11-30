# Política de aprobación y congelación

**Fecha:** 2026-11-14; enmienda de freeze 2026-11-30
**Estado:** activo. La fuente única del estado de cada página es `PAGE_STATUS_00_19.md`.
**Motivo:** Separar diseño, implementación y cierre.  
**Evidencia:** DoD en `docs/UX_PRESENTATION_STANDARD.md` §E; GOV-01 flujo de entrega.  
**Alcance:** proceso de agentes y humanos.  
**Commit relacionado:** `chore/opex-ai-agents-v1`

## Niveles
1. **Diseño** — informes readonly (architect / pedagogy / art-director).
2. **Implementación autorizada** — alcance escrito por el usuario; un escritor (`opex-3d-engineer` u Agent principal).
3. **Verificación** — `opex-quality-security` con tabla PASS/FAIL/NO DISPONIBLE y veredicto APROBAR / CORREGIR / RECHAZAR. No implementa.
4. **Congelación** — el usuario cierra la página y `PAGE_STATUS_00_19.md` la marca CONGELADA. BLOQUEADA significa no iniciada o vedada, no un cierre.
5. **Publicación** — push / merge / deploy solo con OK explícito.

## Freeze

El estado de freeze de cada página es el que figura en `docs/ai/PAGE_STATUS_00_19.md`. Una página CONGELADA o BLOQUEADA no se edita (ni se crea) sin autorización explícita por página. Una página EXPERIMENTAL o INTEGRADA solo se edita dentro del alcance autorizado por el usuario. Nunca se declara aprobada, congelada o publicada una página que `PAGE_STATUS` no marque así. Los cambios de CSP/Cloudflare siguen exigiendo autorización aparte.

La taxonomía (BLOQUEADA, EXPERIMENTAL, INTEGRADA, CONGELADA, y la columna de publicación) vive en esa tabla. Esta política no mantiene una lista paralela.

## Definition of Done (resumen)
Cumplir los 8 puntos de `UX_PRESENTATION_STANDARD.md` §E antes de pedir cierre.
