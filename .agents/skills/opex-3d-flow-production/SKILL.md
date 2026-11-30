---
name: opex-3d-flow-production
description: Produce flujos interactivos e ilustraciones 3D de OPEX LÍDER. Carril A (estándar en P03–P09), Carril B solo con ADR, integridad de assets y checklist C1–C5.
---

# Producción de flujos e ilustraciones 3D

## Propósito

Dejar listo, de la Página 04 en adelante, un flujo interactivo o una ilustración 3D de alto nivel sin abrir un tercer motor ni declarar freeze que `docs/ai/PAGE_STATUS_00_19.md` no registre.

Hay dos carriles y solo dos:

- **Carril A** es el estándar en P03–P09.
- **Carril B** existe solo con un ADR explícito y reutiliza `gears3d` o `system3d`.

## Cuándo usarla

Usarla al producir, revisar o auditar un flujo o una ilustración 3D de la Edición 01 a partir de la Página 04, y al evolucionar P03–P09 dentro de un alcance autorizado.

No usarla para declarar una página aprobada, congelada o publicada. No usarla para abrir las páginas 10–19. No usarla para instalar dependencias ni para sustituir el estado de `PAGE_STATUS`.

## Lecturas previas

- `AGENTS.md`
- `docs/ai/PAGE_STATUS_00_19.md` (fuente única de freeze)
- `docs/ai/APPROVAL_AND_FREEZE_POLICY.md`
- `docs/TECH_ARCHITECTURE.md`
- `docs/ai/3D_PRODUCTION_STANDARD.md`
- `docs/ai/3D_ASSETS_POLICY.md`
- `docs/UX_PRESENTATION_STANDARD.md`
- `docs/ai/ARCHITECTURE_BOUNDARIES.md`
- `package.json` (no asumir una dependencia que no esté declarada)
- `docs/ai/adr/ADR-0003.md` si el trabajo toca personajes o propone Carril B. ADR-0003 sigue pendiente.

## Stack real

Verificado en `package.json` y en el lockfile en `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c`:

- Astro `7.4.2` (rango `^7.4.2`), `defineConfig({})`, sitio estático
- Node `>=22.23.4`
- TypeScript, HTML, CSS y SVG
- Three.js `0.187.0`, `@types/three` `0.187.0`, GSAP `3.15.1`
- `@playwright/test` `1.65.0` y `node --test`

React, Tailwind CSS y Motion no forman parte del stack. No instalar paquetes para esta skill.

## Separación de roles

- **Lectura.** `opex-architect`, `opex-pedagogy` y `opex-3d-art-director` analizan. No editan código ni assets.
- **Único escritor entre los especialistas.** `opex-3d-engineer`. El Agent principal puede escribir solo si es el único escritor del alcance y el usuario ya lo autorizó. Prohibido un segundo escritor sobre los mismos paths.
- **Auditoría independiente.** `opex-quality-security` verifica y no implementa. Su veredicto es **APROBAR / CORREGIR / RECHAZAR**. RECHAZAR equivale al BLOQUEAR anterior. No declara PASS sin evidencia.

## Carril A — estándar P03–P09

Ilustraciones 3D isométricas estáticas.

- No aplicar filtros CSS sobre el arte.
- No animar los personajes del still.
- No sustituir un 3D aprobado por un SVG genérico.
- Tarjetas: `-card.webp` dentro de `<image>` SVG. El SVG no admite `<picture>`.
- Inspector: `<picture>` con AVIF y WebP a 960×720.
- Verificar `SHA256SUMS.txt` **fuera** del repositorio antes de copiar.
- No commitear `.zip`, `SHA256SUMS.txt` ni un `-card.avif` sin uso.
- Halo, borde y elevación sincronizados con `--accent` y `--accent-glow` en las cuatro paletas y los dos temas: `blue`, `orange`, `red` (rótulo visible «Rojo»; coral no es otro acento) y `green`, en claro y en oscuro. No inventar `data-accent="coral"`. El valor real del DOM es `red`.

Microinteracciones de UI, distintas del still:

- Cámara SVG, pulsos y partículas con Web Animations API o con GSAP ya instalado.
- Elevación 2.5D.
- Inspector FLIP mediante `expandableCardEngine` (`makeCardDraggable` incluido cuando el alcance lo pida).
- `presentationEngine` cuando el alcance lo pida. No crear otro motor de presentación.
- Teclado, ARIA y `prefers-reduced-motion`.

## Carril B — solo con ADR

Three.js y GSAP únicamente con un ADR explícito del usuario.

- Reutilizar `src/lib/gears3d/` o `src/lib/system3d/` solo si hace falta una cámara 3D rotable real.
- No crear un tercer motor.
- Respetar `docs/ai/3D_PRODUCTION_STANDARD.md` y `docs/ai/3D_ASSETS_POLICY.md`.
- ADR-0003 sigue pendiente: no dar por decidido el reemplazo de los humanoides de la Página 02.

## Freeze

El estado de cada página es el de `docs/ai/PAGE_STATUS_00_19.md`.

- CONGELADA o BLOQUEADA: no se edita ni se crea sin autorización explícita por página.
- EXPERIMENTAL o INTEGRADA: solo dentro del alcance autorizado.
- Nunca se declara aprobada, congelada o publicada una página que esa tabla no marque así.
- Los cambios de CSP o Cloudflare exigen autorización aparte.

La Edición 01 son las páginas 00–09. Las 10–19 están BLOQUEADAS.

## Checklist de cierre (C1–C5)

Una sola taxonomía. `opex-quality-security` mapea sus cinco controles así: Requisitos → C1, Lógica → C3, Seguridad → C2 y la parte de residuos de C5, Pruebas → C5, Calidad → C4.

1. **C1 Alcance.** Solo lo autorizado. Freeze según `PAGE_STATUS`. Un solo escritor.
2. **C2 Protegidos.** Intactos `package.json`, el lockfile, la CI, `public/_headers` y cualquier ruta fuera del alcance. Cero dependencias nuevas. Sin push, merge o deploy no autorizados.
3. **C3 Motores e interacción.** Se reutilizan `expandableCardEngine` y `presentationEngine`. Carril B reutiliza `gears3d` o `system3d`. No hay un tercer motor. Teclado, ARIA y `prefers-reduced-motion` cubren la interacción nueva. Si hay WebGL, el ciclo de vida incluye `dispose`.
4. **C4 Arte y paletas.** Se cumplen las reglas del carril activo, incluidas las prohibiciones de Carril A. Halo, borde y elevación siguen `--accent` y `--accent-glow`. Capturas estables a 1280 px y 390 px en las 4 paletas × claro/oscuro.
5. **C5 Integridad y pruebas.** `SHA256SUMS.txt` se comprobó fuera del repo antes de copiar. `git ls-files`, `git show --stat` y el diff del rango no contienen `uploads/`, `.zip`, `SHA256SUMS.txt` ni `-card.avif` sin uso. Comandos locales: `npm ci`, `npm audit --audit-level=high`, `npm run build`, `npm test`, `npx playwright test`. La CI no corre en ramas `cursor/**`. Si Playwright falla por el test 7 preexistente de la Página 02 (`labelsFramed` en `tests/page-02-system-3d.spec.ts`), se documenta y no se corrige fuera de alcance.

Prohibido inventar resultados. Lo no ejecutado se marca **NO DISPONIBLE** con el motivo.

## Formato de entrega

1. Objetivo
2. Archivos tocados (`git diff --stat`)
3. Resultado (rutas, stack, páginas, freeze, skill, globs)
4. Evidencia (SHA, búsqueda de rutas históricas de agentes, rutas)
5. Comandos (tabla real)
6. Controles C1–C5
7. Pendientes
8. Git (rama, SHA base, commits, sin PR/merge/force)
9. Dictamen: **APROBAR**, **CORREGIR** o **RECHAZAR**
