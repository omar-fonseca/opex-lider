# OPEX LÍDER — Arquitectura técnica

**Versión:** 0.2
**Estado:** vigente, verificado en `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c` (2026-11-30).
**Evidencia:** `package.json`, `package-lock.json` (Astro resuelto `7.4.2`), `astro.config.mjs`.

## 1. Objetivo

Sostener el libro web interactivo de la Edición 01: diez páginas, `00–09`, rápidas, accesibles y mantenibles.

Las páginas `10–19` están planificadas fuera de esta edición y permanecen BLOQUEADAS hasta una instrucción por página. La cifra «50–100» deja de ser el número oficial; si aparece, es una aspiración histórica.

El estado de freeze de cada página está solo en `docs/ai/PAGE_STATUS_00_19.md`.

## 2. Stack verificado

| Pieza | Versión en este SHA |
| --- | --- |
| Astro | `7.4.2` (rango `^7.4.2`). `astro.config.mjs` exporta `defineConfig({})`. Sitio estático, sin adaptador. |
| Node.js | `>=22.23.4` (`engines`). La CI pinnea Node `24`; este documento no la modifica. |
| Lenguaje y marcado | TypeScript, HTML, CSS y SVG |
| Three.js | `0.187.0` |
| `@types/three` | `0.187.0` |
| GSAP | `3.15.1` |
| `@playwright/test` | `1.65.0` |
| Pruebas de Node | `node --test` (`npm test`) |

React, Tailwind CSS y Motion no están instalados y no son tecnologías propuestas ni pendientes. No reintroducirlos sin una aprobación que actualice este documento.

No instalar dependencias sin revisar su necesidad y sin aprobación explícita.

## 3. Carriles de producción visual

El procedimiento está en `.agents/skills/opex-3d-flow-production/SKILL.md`. Hay dos carriles:

- **Carril A (por defecto en P03–P09).** Ilustraciones 3D isométricas estáticas, más microinteracciones de UI (cámara SVG, FLIP, GSAP o Web Animations API ya instalados). No aplica filtros CSS sobre el arte, no anima el still y no sustituye un 3D aprobado por un SVG genérico.
- **Carril B (solo con ADR).** Three.js y GSAP cuando hace falta una cámara 3D rotable real. Reutiliza `src/lib/gears3d/` o `src/lib/system3d/`. No crea un tercer motor. ADR-0003 sigue pendiente.

`gears3d` (Página 00) y `system3d` (Página 02) son los dos motores ya existentes. Un flujo nuevo de P03–P09 no abre otro runtime.

## 4. Organización real

```text
src/
  pages/                  rutas de la Edición 01 (00–09)
  layouts/                BaseLayout.astro
  components/book/        navegación, barra, pie y búsqueda
  components/diagrams/    diagramas y escenas por página
  lib/                    bookManifest, expandableCardEngine,
                          presentationEngine, otifEngine,
                          gears3d/, system3d/
  styles/                 global, páginas 03–09 y hojas 3D
public/                   estáticos, imágenes de página y _headers
docs/                     visión, arquitectura, estado y docs/ai
.agents/                  rules, agents y skills
tests/                    node --test y Playwright
```

No existen, y no deben crearse como árbol ficticio, `src/content/`, `src/features/`, `src/components/interactions/` ni `src/components/ui/`.

## 5. Experiencias educativas

Cada interacción define:

1. Objetivo de aprendizaje.
2. Elementos visuales.
3. Acciones del lector.
4. Estados y transiciones.
5. Resultados y explicaciones.
6. Criterios de accesibilidad.
7. Condiciones de verificación.

Priorizar HTML, CSS y SVG. El 3D entra por el Carril A o, con ADR, por el Carril B.

## 6. Navegación del libro

En este SHA el libro ya ofrece:

- Diez páginas `00–09` en `src/lib/bookManifest.ts`, con anterior y siguiente.
- Índice lateral y búsqueda (`Ctrl+K`) sobre el corpus del manifiesto.
- Tema, paleta, índice, marcadores y páginas visitadas en `localStorage`.

No hay backend de progreso. La búsqueda y los marcadores son locales al navegador.

## 7. Datos y almacenamiento

V1 no tiene servidor backend, autenticación ni base de datos.

`localStorage` guarda, en este navegador, `opex-theme`, `opex-accent`, `opex-nav-collapsed`, `opex-bookmarks`, `opex-visited-pages` y las posiciones de arrastre que cada página ya registre. Esos datos pueden borrarse con el navegador.

## 8. Calidad

- Código legible y modular.
- TypeScript sin `any` injustificado.
- Diseño responsive.
- Teclado, ARIA y `prefers-reduced-motion`.
- Cuatro paletas (`blue`, `orange`, `red`, `green`) y dos temas (`dark`, `light`).
- `npm test` y Playwright. La CI no corre en ramas `cursor/**`; esas pruebas son locales.
- Contenido fundamentado. Prohibido inventar resultados de build o de tests.

## 9. Despliegue

El objetivo sigue siendo generar el sitio estático y publicarlo en Cloudflare. GitHub es el repositorio central.

Este documento no declara que ese despliegue se haya ejecutado. Publicar en `main` exige autorización aparte.

## 10. Control de cambios

No introducir backend, bases de datos, autenticación, frameworks nuevos ni dependencias significativas sin aprobación.

No crear un motor 3D paralelo a `gears3d` y `system3d`. Carril B solo con ADR.

Toda decisión arquitectónica importante se documenta antes de implementarse. El freeze se lee en `PAGE_STATUS`, no se reescribe aquí.
