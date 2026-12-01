# Estado de páginas 00–19

**Fecha:** 2026-11-30
**Estado:** fuente única de freeze, verificada en `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c`
**Motivo:** Una sola taxonomía para la Edición 01 (`00–09`) y para el bloque `10–19`.
**Evidencia:** base aprobada `cc5b168` (00–01); `main` @ `0c189ddc5989007dcec583509c37bd5daec6172b`; unified @ `3c4a595`. Esta actualización no aprueba la Página 02, no congela la Página 03 y no publica en `main`.
**Alcance:** registro de estado. No modifica páginas.

## Taxonomía

- **BLOQUEADA.** No iniciada o vedada. No se crea ni se edita sin autorización explícita por página. Ejemplo: `10–19`.
- **EXPERIMENTAL.** Existe, sin aprobación visual.
- **INTEGRADA.** Entregada en la Edición 01 sobre `feature/opex-dev-unified`. Aún puede evolucionar dentro del alcance autorizado. No equivale a congelada.
- **CONGELADA.** El usuario cerró la página.
- **EN PRODUCCIÓN** no es un quinto estado de freeze. Es la columna de publicación: «en `main` @ SHA» o «sucesor en unified @ SHA». Así no se solapan 00/01 (congeladas y publicadas) con 03 (integrada en unified, con snapshot anterior en `main`).

## Tabla

| Página | Ruta | Estado | Publicación | Notas |
| --- | --- | --- | --- | --- |
| 00 Cubierta | `/` | CONGELADA | en `main` @ `0c189dd`; sucesor en unified @ `3c4a595` | Base aprobada `cc5b168`. |
| 01 Excelencia operacional | `/introduccion` | CONGELADA | en `main` @ `0c189dd`; sucesor en unified @ `3c4a595` | Base aprobada `cc5b168`. |
| 02 Sistema | `/sistema` | EXPERIMENTAL | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | Sin aprobación visual. Test Playwright 7 (`labelsFramed`) en backlog aparte. |
| 03 El líder en el proceso | `/lider-proceso` | INTEGRADA | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | Arte isométrico estático en `3c4a595`. **No congelada.** Backlog aparte: microdiagrama de Líder en oscuro; opacidad / etiqueta del inspector de Decisiones en claro. |
| 04 Anatomía de un proceso | `/anatomia-proceso` | INTEGRADA | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | `makeCardDraggable` ya activo (`opex-drag-page-04`). `createPresentationController` activo en la rama de entrega. Ilustraciones isométricas estáticas en `82c09d7`. **No congelada.** Sin aprobación visual. |
| 05 Gestión visual | `/gestion-visual` | INTEGRADA | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | Sin `presentationEngine`. |
| 06 Kanban: concepto y señal | `/kanban-concepto` | INTEGRADA | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | `makeCardDraggable` ya activo (`opex-drag-page-06`). |
| 07 Tablero Kanban y flujo | `/kanban-flujo` | INTEGRADA | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | No usa `makeCardDraggable` ni `presentationEngine` hoy. |
| 08 KPI: medir lo importante | `/kpi-concepto` | INTEGRADA | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | `makeCardDraggable` **aún no** está en `KpiAlignmentTree.astro`. |
| 09 KPI en la gestión diaria | `/kpi-gestion-diaria` | INTEGRADA | sucesor en unified @ `3c4a595`; snapshot anterior en `main` @ `0c189dd` | `makeCardDraggable` ya activo (`opex-drag-page-09`). |
| 10–19 | no creadas en esta edición | BLOQUEADA | sin publicar | Fuera de la Edición 01. |

## Regla

El estado de freeze de cada página es el que figura en esta tabla. Una página CONGELADA o BLOQUEADA no se edita (ni se crea) sin autorización explícita por página. Una página EXPERIMENTAL o INTEGRADA solo se edita dentro del alcance autorizado por el usuario. Nunca se declara aprobada, congelada o publicada una página que esta tabla no marque así. Los cambios de CSP/Cloudflare siguen exigiendo autorización aparte.

La Edición 01 tiene diez páginas, `00–09`. La cifra «50–100» no es el número oficial.
