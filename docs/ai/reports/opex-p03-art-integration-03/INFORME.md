# OPEX-P03-ART-INTEGRATION-03

Informe factual. La aprobación visual final es de Omar.

## 1. Objetivo

Sí, con matices. Las cinco ilustraciones estáticas aprobadas quedan en la página 03: recorte `-card.webp` en las tarjetas del mapa e inspector `<picture>` AVIF + WebP 960×720 en los cinco nodos. El halo usa `--accent-glow` y `--accent-subtle`. No se abrió PR, no se tocó `main` ni `feature/opex-dev-unified`, y no se publicaron `*-card.avif`.

Matices:

- El pozo de Líder queda en 92×60 (proporción 420:274). El techo de ~120×78 no cabe en la franja superior: el primer título empieza en y≈197 y la imagen termina en y=196.
- En Actividades, Decisiones y Resultados el rótulo largo no cabe en la misma línea que ⤢. El icono queda arriba y el rótulo en la columna derecha (x=184 / x=694).
- En tema claro, los títulos de tarjeta usan `var(--text-primary)`. El fondo de la tarjeta ya era blanco y el `fill` claro del SVG no se leía.
- `npx playwright test` no queda en verde por un timeout preexistente de la página 02. Ver punto 5.

## 2. Archivos tocados

- `public/images/page-03/` — 15 archivos Commit. El piloto `lp-personas.webp` pasa de 40 304 a 66 084 bytes.
- `src/components/diagrams/LeaderProcessMap.astro`
- `src/styles/page-03-lider-proceso.css`
- `tests/release-verification.test.mjs` — bloque nuevo. Las aserciones anteriores no se reescribieron.
- `docs/ai/PAGE_STATUS_00_19.md` — nota factual. La página 03 no queda congelada ni publicada.
- Este informe.

No se modificaron `src/pages/lider-proceso.astro`, `global.css`, `.gitignore`, `public/_headers`, `package.json` ni el script inline de CSP.

## 3. Resultado visual

Las cinco tarjetas muestran la ilustración isométrica estática, sin primitivas humanas debajo. El inspector, en los cinco nodos, muestra la composición completa y conserva el microdiagrama. El halo del inspector cambia con la paleta (azul, naranja, rojo, verde; claro y oscuro). Las fotos no llevan `filter` de color. Líder sigue activo al abrir el mapa; sus títulos quedan debajo de la imagen.

Procedencia: stills aprobados por Omar el 30 nov 2026, sin GLB. No se retocaron el LED irregular de la tarjeta de Líder, la ficha gris vacía de Decisiones ni la ficha única de Resultados.

## 4. Evidencia

`sha256sum -c SHA256SUMS.txt` en `/tmp/opex-p03-assets`: 20/20 OK.

SHA-256 de los 15 archivos en `public/images/page-03/` (idénticos al manifiesto):

| Archivo | SHA-256 |
| --- | --- |
| lp-actividades-card.webp | `0b36dacbfd3a112814ffbc0e4b0aa9b7ce83b91133d675a5fcdaec22fff0dade` |
| lp-actividades.avif | `7fcf215a4bab2845d542d016c08c1f397b2b50fa2c0f5c34073682ab2e8818e8` |
| lp-actividades.webp | `c394d5096df4efe2ccdb14747d47e975e42fb91693aaf5b074fcbd55d1cc29a2` |
| lp-decisiones-card.webp | `c76d221182e8fe998f31281fb0d57a687d21b83b49d8c6b782fa66c920b0d271` |
| lp-decisiones.avif | `3688df48ee5657e0fe48eb3ff804bcf2c1d0ef11f9c7d90467fd2f156f3019e9` |
| lp-decisiones.webp | `b7d3e6ebcc5339827e58500872e6602f5d2ca905e9bd06d7a95c178793b56dfd` |
| lp-lider-card.webp | `43c10595511332273f4fc7f2e9f6951e6f665807f0a6a06b21a057604f31e4af` |
| lp-lider.avif | `ea4261b0f9629b4a9bf1ebf200ffdbb2ce54f21cd5900388b4ea9d71b6ad343d` |
| lp-lider.webp | `7572c105e4de5cdd21209f9cf63cb0536c04df18772e70e98160838cc495ab6b` |
| lp-personas-card.webp | `2998f5790ab15c13c65fa7633c3e278fde3f900aa4b62d7184ba031a0886c7d8` |
| lp-personas.avif | `91c08d0e5eda129298c4664da5c011c12fe6c9e7655639078a570315bef2f4a6` |
| lp-personas.webp | `4911f740356eb7ee497547877cb495b7e16181184b88e6a913e0d3701196e04e` |
| lp-resultados-card.webp | `f073691da8172baa5f0bbd0908ac04a9c8195f1c41f3a3d63e0132e0e91d4a5e` |
| lp-resultados.avif | `63635b52876134e605ae2c1aa819f7207881351440c192c21929d803db80cb91` |
| lp-resultados.webp | `e0d7c63f3176a18c88e74b777b0a23113cc1a8a0a95dfd1ca1234fb13f1a04b6` |

`dist/images/page-03/` contiene esos mismos 15 archivos. El test de release compara SHA y tamaño.

Zip del adjunto: `32a42bb980ea13a7764fdc05e963ffd12be5e0f72592b9f273f2dd854eb2e116`, 841 027 bytes.

Capturas de la entrega (no versionadas): juego de 8 paletas × mapa con Líder activo a 1280×800; inspector de los 5 nodos en esas 8 paletas; mapas a 390×844; inspectores de los 5 nodos en Azul oscuro y Azul claro a 390×844; antes en `b08ee08`.

## 5. Comandos

| Comando | Resultado |
| --- | --- |
| `sha256sum -c SHA256SUMS.txt` | PASS — 20/20 OK |
| `npm ci` | PASS — 210 paquetes. Aviso: 1 vulnerabilidad moderate en `astro` (preexistente). |
| `npm audit --audit-level=high` | PASS — exit 0. La moderate de Astro no alcanza el umbral high. No se actualizaron dependencias. |
| `npm run build` | PASS — 10 páginas, incluido `/lider-proceso/index.html`. |
| `npm test` | PASS — 26 tests, 0 fallos. Incluye el bloque 9 de la página 03 y el CSP. |
| `npx playwright install --with-deps chromium` | PASS — Chromium for Testing 158.0.8127.18. |
| `npx playwright test` | FAIL — 24 passed, 1 failed. |

Fallo de Playwright, ajeno a este cambio:

`tests/page-02-system-3d.spec.ts` › «7. Pausa, cambio de fuerza, reanudación y restauración coherentes». `page.waitForFunction` agota 5000 ms en `expectSceneValue(..., 'labelsFramed', true)` (línea 275). La misma prueba, en un worktree de `b08ee08` sin estos cambios, falla en la misma línea. No se modificó la página 02 ni su spec. Condición de parada 4: no se corrige aquí.

Controles de la página 03, ejecutados en el navegador contra el dev server: secuencia, Modo Enfoque, inspector de los 5 nodos con AVIF `currentSrc`, tira, anterior, ESC, presentación (entrar y salir) y `filter: none` en las cinco fotos. El botón siguiente desde Resultados avanza a Líder (`(4+1) % 5`).

## 6. Controles

- **C1.** Solo la página 03. `src/pages/lider-proceso.astro` no se editó.
- **C2.** Protegidos intactos, incluido `.gitignore` y `public/_headers`. El hash CSP `sha256-OVS9EAB2fi9FtxMonMCSGT7ug0W44cpKWm1ZfnNKEU0=` sigue vigente: el test de `_headers` pasó. El `<script>` de `LeaderProcessMap.astro` no es `is:inline`.
- **C3.** Píldoras, secuencia, enfoque, presentación, inspector (FLIP, cerrar, anterior/siguiente, ESC, textos y microdiagrama) siguen operativos en la comprobación local. `prefers-reduced-motion` cubre las transiciones nuevas del pozo y del hero.
- **C4.** Arte estático aprobado. Sin primitivas humanas, sin filtro de color y sin animación de las figuras.
- **C5.** Tarjetas `-card.webp` dentro del SVG. Inspector `<picture>` AVIF + WebP, 960×720. `*-card.avif` no está en `public/` ni en `dist/`.

## 7. Pendientes

- Aprobación visual de Omar.
- El timeout de `labelsFramed` en la página 02 queda fuera de este alcance.
- «Personas y» sigue ~2,8 unidades SVG fuera del borde derecho de su tarjeta. Esa posición (`x=184`) ya estaba en el piloto y se conservó.
- Chromium, que sí entiende AVIF, no sustituye el `<img>` WebP si la petición AVIF se aborta (`naturalWidth` 0). El respaldo WebP actúa cuando el navegador no admite el tipo.

## 8. Git

- Rama: `cursor/opex-p03-art-integration-03`
- Base: `b08ee08eed74c890e6c70ac60295ba5f8f93f983` (`origin/feature/opex-dev-unified` coincide).
- Commit de la integración: `f04b71d59d238b6d78c81e246103bd834326f5c3`
- Push solo de esa rama. Sin PR, sin merge, sin force push.
- El zip, `SHA256SUMS.txt` y los `*-card.avif` no entran al árbol.

## 9. Dictamen

La integración de la página 03 está lista para la revisión visual de Omar.

No se marca el pliego completo como aprobado: `npx playwright test` terminó 24/25 por una causa preexistente y ajena, y la condición de parada impide corregirla aquí. Dictamen de este cambio: listo para revisión visual. La palabra única del pliego, con esa salvedad, es **CORREGIR** solo si el orquestador exige el suite Playwright en verde; el arte de la 03 no requiere corrección por ese fallo.

## Corrección menor (tarjetas)

Personas: el icono ⤢ pasa a `x=238 y=74` (text-anchor end), encima del rótulo. «02 · EQUIPO» queda en `x=180 y=90` (termina en x=226.26). «Personas y» en `x=180 y=106`, font 11, termina en x=239.34. El borde derecho de la tarjeta es x=245. getBBox no reporta solape con el icono ni con la foto, ni desborde. «capacidades» termina en x=240.24.

Las otras tres satélites ya separan el icono del rótulo. Medidas: Actividades icono acaba en y=252.7 y «03 · EJECUCIÓN» empieza en y=258.81; Decisiones y Resultados igual, sin intersección.

Líder: el primer título empieza en y=197.01 y el último acaba en y=239.6, con el borde inferior de la tarjeta en y=240. No hay margen para bajar los títulos. El pozo máximo que no los tapa es y=132, alto 64, ancho 98 (proporción 420:274), borde inferior y=196, un píxel por encima del título. 120×78 acabaría en y=210 y cubriría el rótulo. Se deja 98×64, desde el tope de la tarjeta hasta ese límite. Los binarios no se modificaron.
