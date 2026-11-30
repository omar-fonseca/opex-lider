# OPEX LÍDER — Estado Oficial del Proyecto (`PROJECT_STATE.md`)

**Última actualización:** 2026-11-30 — `OPEX-GOV-3D-STUDIO-UPGRADE-01`
**Estado:** desarrollo en `feature/opex-dev-unified` @ `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c`. Esta actualización no aprueba visualmente la página 02, no congela la página 03 y no autoriza publicar en `main`.

La Edición 01 son las diez páginas `00–09`. Las páginas `10–19` quedan fuera de esta edición y BLOQUEADAS. El freeze de cada página está solo en `docs/ai/PAGE_STATUS_00_19.md`. La cifra «50–100» es una aspiración histórica, no el número oficial.

---

## 1. Fuente de verdad y continuidad

- **Repositorio:** `https://github.com/omar-fonseca/opex-lider.git` (OPEX LÍDER — Interactive Digital Book).
- **Única carpeta habitual de desarrollo:** `E:\opexLider`.
- **Rama de desarrollo:** `feature/opex-dev-unified`. Tip vigente, verificado con `git ls-remote` el 2026-11-30: `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c`.
- **Consolidación histórica de HARDENING-02:** `54922d6acf63f6593cd891f41eee0e3823bd75cc`. Es ancestro del tip, no el tip. También es el objeto del tag `archive/2026-11-17/environment-consolidation-01`.
- **Producción estable:** `main` en `0c189ddc5989007dcec583509c37bd5daec6172b`. `origin/main` coincide. No se modifica ni se fusiona automáticamente.
- **Entrega de arte de la página 03:** `cursor/opex-p03-art-integration-03` apunta al mismo `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c` y ya está en fast-forward dentro de unified. Esta nota no opera sobre esa rama.
- **Estado Git vigente:** ejecutar `git status -sb`, `git rev-parse HEAD` y `git worktree list` desde la carpeta oficial. El HEAD puede avanzar con commits locales pequeños; no volver a una rama histórica por seguir un documento antiguo.
- **Respaldo remoto:** el 2026-11-30, `git ls-remote --heads --tags origin` muestra tres heads: `main` @ `0c189ddc5989007dcec583509c37bd5daec6172b`, `feature/opex-dev-unified` @ `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c` y `cursor/opex-p03-art-integration-03` en el mismo SHA. Unified está 21 commits por delante de `main` e incluye `54922d6`. El párrafo de entrada de HARDENING-02 —faltaban nueve commits y los históricos `032a31c` / `47337f5` no estaban en referencias remotas— no describe este remoto. Hoy esos SHA se recuperan como tags `archive/2026-11-17/page-02-wip` y `archive/2026-11-17/page-04-3d-poc`, y no son ancestros de unified. Esta verificación no declara un despliegue en Cloudflare ni autoriza publicar en `main`.

`integration/v1-interactive-book` conserva la primera edición integrada y documentación histórica; en el remoto del 2026-11-30 sobrevive como tag `archive/2026-11-17/integration-v1` (`ad478aaaa1aed03dcc3f9afb2b72be4aaa4288ce`), no como head. Ya no es el punto de arranque del desarrollo visual.

## 2. Worktrees y recuperación

Al inicio de HARDENING-02 Git registraba:

- `E:\opexLider`: desarrollo consolidado.
- `C:\Users\ASUS\.gemini\antigravity\worktrees\opexLider\integration`: referencia histórica limpia en `ad478aa`.
- `C:\Users\ASUS\.gemini\antigravity\worktrees\opexLider\visual_3d_04_poc`: PoC aislado limpio en `47337f5`.

Ese inventario es el del 2026-11-17. No es una observación de la sesión del 2026-11-30 y no afirma que esos worktrees sigan abiertos o que ya se hayan retirado. No abrirlos como workspace habitual ni crear otros. `032a31c` mantiene la identidad histórica del WIP; sus cuatro archivos ya estaban incluidos en la consolidación `54922d6`. La recuperación remota de `54922d6`, `032a31c` y `47337f5` está en los tags del apartado 1; eso no retira copias locales ni declara un despliegue.

---

## 3. Arquitectura Técnica Verificada

- **Stack base:** Astro `7.4.2` (rango `^7.4.2`; resuelto `7.4.2` en el lockfile) con `defineConfig({})` en `astro.config.mjs`. Sitio estático, sin adaptador. TypeScript, HTML/CSS/SVG. Three.js `0.187.0`, `@types/three` `0.187.0`, GSAP `3.15.1`. Pruebas: `@playwright/test` `1.65.0` y `node --test`. Node `>=22.23.4`. No hay React, Tailwind CSS ni Motion.
- **Motores modulares en `src/lib/`:**
  - `src/lib/bookManifest.ts`: Manifiesto de las 10 páginas de la Edición 01 (`00–09`), metadatos de bloques, rutas y corpus de búsqueda (`Ctrl + K`).
  - `src/lib/expandableCardEngine.ts`: Motor de transiciones espaciales FLIP con Web Animations API, iluminación escalonada de trazos SVG, arrastre por Pointer Events y `makeCardDraggable`.
  - `src/lib/presentationEngine.ts`: Motor de Modo Presentación. En este SHA lo instancian las páginas 01, 02 y 03.
  - `src/lib/otifEngine.ts`: Cálculo OTIF sobre 200 pedidos semanales, desacoplado del DOM.
  - `src/lib/gears3d/` y `src/lib/system3d/`: únicos motores Three.js. Carril B de la skill; no crear un tercero.
- **Layout y componentes globales (`src/layouts/` y `src/components/book/`):**
  - `BaseLayout.astro`: tema (`dark` / `light`), paleta (`blue` / `orange` / `red` / `green`), índice, progreso de visita y marcadores en `localStorage`.
  - `ReaderTopbar.astro`, `BookNav.astro`, `ReaderFooter.astro`, `SearchModal.astro`.
- **Sistema de estilos (`src/styles/`):** `global.css` y `pages-03-09.css`, más las hojas de página que ya existen.
- **Producción visual:** `.agents/skills/opex-3d-flow-production/SKILL.md`. Carril A por defecto en P03–P09. Carril B solo con ADR.

---

## 4. Funcionalidades Existentes por Página (Edición 01, `00–09`)

El estado de freeze no se duplica aquí. La columna siguiente describe la función; la madurez vigente está en `docs/ai/PAGE_STATUS_00_19.md`.

| Página | Ruta | Componente principal | Función en `3c4a595`; freeze en `PAGE_STATUS` |
| :--- | :--- | :--- | :--- |
| **00 · Cubierta** | `/` | `Constellation.astro` | Siete engranajes 3D, seis conceptos, tarjetas FLIP y fallback. |
| **01 · Excelencia operacional** | `/introduccion` | `IntroOperationalCards3D.astro` | Cuatro tarjetas editoriales 3D, ilustraciones y modo auditorio. |
| **02 · Sistema interactivo** | `/sistema` | `InteractiveSystem.astro` | Escena 3D de cuatro fuerzas y nexo central, relatos GSAP, modo presentación y fallback 2D. Sin aprobación visual. |
| **03 · El líder en el proceso** | `/lider-proceso` | `LeaderProcessMap.astro` | Mapa del Gemba con cinco ilustraciones isométricas estáticas (`lp-*-card.webp` en las tarjetas; inspector `<picture>` AVIF + WebP a 960×720). Conserva presentación y tarjeta FLIP. **INTEGRADA, no congelada.** |
| **04 · Anatomía de un proceso** | `/anatomia-proceso` | `ProcessAnatomyFlow.astro` | Flujo de 5 etapas con cámara SVG, pulso y tarjeta FLIP. `makeCardDraggable` activo (`opex-drag-page-04`). Sin `presentationEngine`. |
| **05 · Gestión visual** | `/gestion-visual` | `VisualManagementBoard.astro` | Tablero de piso con zonas `Z1–Z5` y tarjeta FLIP. Sin `presentationEngine`. |
| **06 · Kanban: concepto y señal** | `/kanban-concepto` | `KanbanPullSystem.astro` | Circuito Pull de 4 momentos y tarjeta FLIP. `makeCardDraggable` activo (`opex-drag-page-06`). |
| **07 · Tablero Kanban y flujo** | `/kanban-flujo` | `KanbanWipSimulator.astro` | Tablero 2.8D, WIP `2 / 2` e inspector FLIP de lote. No usa `makeCardDraggable` ni `presentationEngine`. |
| **08 · KPI: medir lo importante** | `/kpi-concepto` | `KpiAlignmentTree.astro` | Simulador OTIF y árbol SVG de 5 niveles. `makeCardDraggable` aún no está en este componente. |
| **09 · KPI en la gestión diaria** | `/kpi-gestion-diaria` | `DailyKpiRoutineFlow.astro` | Rutina de 5 pasos y tarjeta FLIP. `makeCardDraggable` activo (`opex-drag-page-09`). |

---

## 5. Defectos Conocidos y Mejoras Pendientes (Backlog Priorizado)

### 5.1 Mejoras visuales y de interacción en cartas gráficas (Páginas `04, 06 y 09`)

1. **Asimetría de madurez visual en las cartas gráficas de las Páginas `04`, `06` y `09`:**
   - Mientras las páginas `03, 05, 07 y 08` cuentan con tableros 2.5D, telemetría en vivo o modo presentación, las páginas `04` (`ProcessAnatomyFlow.astro`), `06` (`KanbanPullSystem.astro`) y `09` (`DailyKpiRoutineFlow.astro`) aún utilizan lienzos SVG de cajas rectangulares de primera generación y cartas con tiras de texto (`.expanded-flow-strip`).
   - **Acción recomendada:** Enriquecer las cartas gráficas de `06` y `09` con esquemas visuales propios y elevar la riqueza visual de sus diagramas principales. Este ítem no afirma que `makeCardDraggable` siga desconectado.
2. **Arrastre (`makeCardDraggable`) — cerrado en `04`, `06` y `09`; pendiente solo en `08`:**
   - En `3c4a595` la frase que agrupaba `04`, `06`, `08` y `09` como pendientes es falsa.
   - **Cerrado en P04:** `ProcessAnatomyFlow.astro`, `storageKey: 'opex-drag-page-04'`.
   - **Cerrado en P06:** `KanbanPullSystem.astro`, `storageKey: 'opex-drag-page-06'`.
   - **Cerrado en P09:** `DailyKpiRoutineFlow.astro`, `storageKey: 'opex-drag-page-09'`.
   - **Pendiente en P08:** `KpiAlignmentTree.astro` todavía no llama a `makeCardDraggable`.
3. **Extensión progresiva del Modo Presentación (`presentationEngine.ts`) — sigue abierto:**
   - Solo las páginas 01, 02 y 03 instancian `createPresentationController` (`IntroOperationalCards3D.astro`, `InteractiveSystem.astro`, `LeaderProcessMap.astro`). `system3d` importa `prefersReducedMotion`, no el controlador.
   - Sigue pendiente evaluarlo en `04`, `05`, `06`, `08` y `09`. No se cierra este ítem.
   - La Página 07 tampoco lo instancia. No se abre por eso un trabajo nuevo en este estado.

### 5.2 Estabilidad técnica y UX en transiciones

4. **Selección directa de otro nodo en el lienzo cuando una carta está abierta:**
   - En los bancos de trabajo que utilizan `.expandable-scrim` (`03, 04, 06, 08, 09`), el velo cubre el lienzo con `z-index: 10`, por lo que hacer clic sobre otro nodo del SVG mientras la carta está abierta cierra primero la carta en lugar de conmutar directamente al nodo clicado.
5. **Protección ante cierre/reapertura ultrarrápida en `expandableCardEngine.ts`:**
   - El motor ya cancela cierres pendientes mediante un registro por tarjeta. Página 02 debe además cancelar callbacks de vista obsoletos al cerrar/reabrir; esa secuencia forma parte de las regresiones de HARDENING-02. No volver a implementar un segundo motor FLIP.
6. **Atajo global de flechas (`ArrowLeft` / `ArrowRight`) en `BaseLayout.astro`:**
   - Asegurar que pulsar las flechas del teclado mientras una tarjeta modal (`[data-expanded="true"]`) está abierta o cuando el foco reside en un nodo SVG (`role="button"`) no dispare la navegación al capítulo anterior/siguiente del libro.

### 5.3 Backlog aparte, sin cambiar el freeze

7. **Página 02, test Playwright 7.** `tests/page-02-system-3d.spec.ts`, «7. Pausa, cambio de fuerza, reanudación y restauración coherentes», aserción `labelsFramed` (línea 275). Preexistente. No se corrige en `OPEX-GOV-3D-STUDIO-UPGRADE-01`. La Página 02 sigue EXPERIMENTAL y sin aprobación visual.
8. **Página 03, inspector preexistente.** Microdiagrama de Líder en oscuro; opacidad / etiqueta del inspector de Decisiones en claro. No congela la página ni cambia su estado INTEGRADA. El informe fechado de P03 no se reescribe en esta tarea.

---

## 6. Retomar desde Cursor, Antigravity o VS Code

Abrir únicamente `E:\opexLider`, verificar rama/HEAD/estado/worktrees/remotos y leer este estado, `AGENTS.md`, `.agents/rules/`, `docs/ai/README.md` y `docs/ai/PAGE_STATUS_00_19.md`. Para un flujo o una ilustración 3D, leer `.agents/skills/opex-3d-flow-production/SKILL.md`. No crear worktrees para continuar esta fase.

```powershell
Set-Location E:\opexLider
git status -sb
git rev-parse HEAD
git worktree list
npm run dev -- --background --host 127.0.0.1
```

Controlar con `npm run astro -- dev status`, `npm run astro -- dev logs` y `npm run astro -- dev stop`. Para validar: build, npm test, Playwright, npm audit y diff --check. Playwright gestiona un servidor de preview propio y no reutiliza un servidor ajeno. La CI no corre en ramas `cursor/**`.

Los informes y ADR históricos no autorizan cambiar a carpetas anteriores. Los resultados de cada fase deben identificarse mediante su SHA; no equivalen a aprobación visual ni a publicación en producción.
