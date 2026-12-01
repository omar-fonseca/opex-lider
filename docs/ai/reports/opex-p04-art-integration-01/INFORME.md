# OPEX-P04-ART-INTEGRATION-01

Informe factual. La aprobación visual final es de Omar.

El archivo `/workspace/opex/spec/LAUNCH-P04-FINAL.md` no estaba en el disco de esta sesión. La integración sigue el Carril A de `.agents/skills/opex-3d-flow-production/SKILL.md` (preparado en `2850d3e`) y el doble encuadre ya usado en la página 03.

## 1. Objetivo

Sí, con matices. Las cinco ilustraciones estáticas quedan en la página 04: recorte `-card.webp` (420×274) en las tarjetas del flujo e inspector `<picture>` AVIF + WebP 960×720 en las cinco etapas. El halo usa `--accent-glow` y `--accent-subtle`. No se abrió PR, no se tocó `main` ni `feature/opex-dev-unified`, y no se publicaron `*-card.avif` (el zip tampoco los traía).

Matices:

- La geometría exterior de las cinco tarjetas y los conectores no se movieron. El still de 104×68 cabe en la franja superior de las tarjetas de 108 de alto. Las dos líneas grises de cada tarjeta superior («Material, datos…», «Tareas, método…», «Cambio físico…», «Entrega al cliente…») salen de la cara de la tarjeta y siguen en el inspector.
- En Retroalimentación el still queda a la izquierda (88×58). El rótulo completo «05 · APRENDIZAJE Y CONTROL ↺ ↗» cabe a 6.6. La frase «Verificación de calidad, tiempo y ajuste en la fuente» no cabe al lado del still y sigue solo en el inspector.
- En tema claro, el rótulo de la tarjeta activa (salvo Retroalimentación, que sigue sobre placa oscura) usa `var(--text-primary)`.
- `npx playwright test` no queda en verde por el timeout preexistente de la página 02. Ver punto 5.

## 2. Archivos tocados

- `public/images/page-04/` — 15 archivos.
- `src/components/diagrams/ProcessAnatomyFlow.astro`
- `tests/release-verification.test.mjs` — bloque 10, nuevo. Las aserciones anteriores no se reescribieron.
- `docs/ai/PAGE_STATUS_00_19.md` — nota factual. La página 04 no queda congelada ni publicada.
- Este informe.

No se modificaron `src/pages/anatomia-proceso.astro`, `global.css`, `pages-03-09.css`, `.gitignore`, `public/_headers`, `package.json` ni el script inline de CSP. El `<style>` nuevo va en el componente (`is:global`, no `is:inline`).

## 3. Resultado visual

Las cinco tarjetas muestran la ilustración isométrica estática. El inspector, en las cinco etapas, muestra la composición completa y conserva el microdiagrama. El borde activo y el halo cambian con la paleta. Las fotos no llevan `filter` de color. Entrada sigue activa al abrir la página.

Procedencia: stills del zip adjunto el 30 nov 2026, con alfa, sin GLB. Los binarios no se retocaron.

Medidas SVG (`getBBox`, sin desborde ni solape texto/foto):

| Etapa | Tarjeta | Foto | Rótulo (right, bottom) |
| --- | --- | --- | --- |
| Entrada | 48,74 146×108 | 69,78 104×68 | kicker 118.86 / 162.7; «Entrada» 112.55 / 177.6 |
| Actividades | 232,74 156×108 | 258,78 104×68 | kicker 329.54 / 162.7; título 315.44 / 177.6 |
| Transformación | 426,74 156×108 | 452,78 104×68 | kicker 502.26 / 162.7; título 533.71 / 176.7 (borde 582) |
| Salida | 620,74 146×108 | 641,78 104×68 | kicker 703.15 / 162.7; «Salida» 671.97 / 177.6 |
| Retroalimentación | 284,256 252×90 | 298,272 88×58 | kicker 511.1 / 289.8; título 501.2 / 310.7 (borde 536) |

## 4. Evidencia

`sha256sum -c SHA256SUMS.txt` en `/tmp/opex-p04-assets`: 15/15 OK.

SHA-256 de los 15 archivos en `public/images/page-04/` (idénticos al manifiesto):

| Archivo | Bytes | SHA-256 |
| --- | --- | --- |
| pa-actividades-card.webp | 16574 | `9c5fd201cce6cc31b5f5ea0a197245445149cc934cd2c74af392ca28cadee0b1` |
| pa-actividades.avif | 20991 | `68887f37a0f590e5357d73cdeca6cf8067c44920baa633dd45774c08887038ac` |
| pa-actividades.webp | 44168 | `ffe66136714d9ec747aa423804f016fb34b0ac4916b8211347bbf04c2540b209` |
| pa-entrada-card.webp | 15994 | `e7ba25f5efecbfe8caeaf2540353074255fdcc5932f0105be092947f8987184f` |
| pa-entrada.avif | 20151 | `d967a11ffe28e2da4e0d1bef7c13165f2102f92948037eb201ad4ef5f750beb3` |
| pa-entrada.webp | 42290 | `26dd025cd607933f427e5c78bc627be9b150c682877867e6a868b46379e644ee` |
| pa-retroalimentacion-card.webp | 17328 | `b1afbb0372437fca59ea8280710dd64b95be30e0f28580d505101b566934649c` |
| pa-retroalimentacion.avif | 22049 | `a4f7deefe0a9a13323c3b18138de63a7da6e6063a47432ef8ca857c8a3d45db0` |
| pa-retroalimentacion.webp | 47062 | `10a5d36aadd720614d0685158cc99c5f5a63aaa2faa5b77c0f39e15c92787f6a` |
| pa-salida-card.webp | 17610 | `88716234f0e93fd4ab3af921ed0e5c0eb5bb4723219bb8101e6635a5467bc370` |
| pa-salida.avif | 23673 | `f6cca4a18dd4a5af0808df8519e72ad32fd49a312c4c2052deb843b31c0c0802` |
| pa-salida.webp | 48320 | `bb8f14d2a82402554316fdc2cb671d998c634af1ce1e14fd6084cbd7c02c76c0` |
| pa-transformacion-card.webp | 16346 | `d79908479f2c5e4019f64e56ce9b37965c330fbc668624c4b4f652cadb591b95` |
| pa-transformacion.avif | 19923 | `3b35ef7f94906d961c1967b848f23f48e301baf1b86840fcedc45208e7f071a2` |
| pa-transformacion.webp | 41992 | `1b56decda0a7c309c55e36bd2b96e2a815bed4f59c154bc3d3da0a5626ddb597` |

`dist/images/page-04/` contiene esos mismos 15 archivos. El test de release compara SHA y tamaño.

Zip del adjunto: `b28e6d79839ac5a9f147d8f4e51191b2bfe822652a10a6abbc37125119ba4f8f`, 417 672 bytes.

En el navegador, las cinco etapas cargan AVIF `currentSrc` a 960×720, `filter: none` y `object-fit: contain`. Las cinco fotos de tarjeta también quedan en `filter: none`.

## 5. Comandos

| Comando | Resultado |
| --- | --- |
| `sha256sum -c SHA256SUMS.txt` | PASS — 15/15 OK |
| `npm ci` | PASS — 210 paquetes. Aviso: 1 vulnerabilidad moderate en `astro` (preexistente). |
| `npm audit --audit-level=high` | PASS — exit 0. La moderate de Astro no alcanza el umbral high. No se actualizaron dependencias. |
| `npm run build` | PASS — 10 páginas, incluido `/anatomia-proceso/index.html`. |
| `npm test` | PASS — 29 tests, 0 fallos. Incluye el bloque 10 de la página 04 y el CSP. |
| `npx playwright install --with-deps chromium` | PASS — Chromium for Testing 158.0.8127.18. |
| `npx playwright test` | FAIL — 24 passed, 1 failed. |

Fallo de Playwright, ajeno a este cambio:

`tests/page-02-system-3d.spec.ts` › «7. Pausa, cambio de fuerza, reanudación y restauración coherentes». `page.waitForFunction` agota 5000 ms en `expectSceneValue(..., 'labelsFramed', true)` (línea 275). No se modificó la página 02 ni su spec. La skill de producción 3D pide documentarlo y no corregirlo fuera de alcance.

Controles de la página 04, ejecutados en el navegador contra el preview: las cinco etapas con AVIF 960×720, secuencia (desde Retroalimentación avanza a Entrada, `(4+1) % 5`), siguiente (Entrada → Actividades), Escape, cerrar, Modo Enfoque (entrar y salir) y `filter: none` en las cinco fotos.

## 6. Controles

- **C1.** Solo la página 04. `src/pages/anatomia-proceso.astro` no se editó. Sigue INTEGRADA, no congelada.
- **C2.** Protegidos intactos, incluido `.gitignore` y `public/_headers`. El hash CSP `sha256-OVS9EAB2fi9FtxMonMCSGT7ug0W44cpKWm1ZfnNKEU0=` sigue vigente: el test de `_headers` pasó. El `<script>` de `ProcessAnatomyFlow.astro` no es `is:inline`.
- **C3.** Píldoras, secuencia, enfoque, inspector (FLIP, cerrar, anterior/siguiente, ESC, textos y microdiagrama) y `makeCardDraggable` (`opex-drag-page-04`) siguen operativos. No se añadió `presentationEngine`. `prefers-reduced-motion` cubre el halo y la foto.
- **C4.** Arte estático del zip. Sin filtro de color y sin animación de las figuras. Halo y borde de la tarjeta activa siguen la paleta.
- **C5.** Tarjetas `-card.webp` dentro del SVG. Inspector `<picture>` AVIF + WebP, 960×720. `*-card.avif` no está en `public/` ni en `dist/`.

## 7. Pendientes

- Aprobación visual de Omar.
- El timeout de `labelsFramed` en la página 02 queda fuera de este alcance.
- Las líneas grises de apoyo salieron de la cara de la tarjeta para dejar sitio al still. El inspector conserva el texto.
- El trazo `var(--accent-strong)` de la tarjeta Entrada ya estaba en el atributo SVG y no se apaga al elegir otra etapa. No se tocó.
- Chromium, que sí entiende AVIF, usa el AVIF cuando la petición responde (`naturalWidth` 960). El `<img>` WebP queda de respaldo.

## 8. Git

- Rama: `cursor/opex-p04-art-integration-01`
- Base: `2850d3e54d8f0f5e1a23b7efade9535454250798` (`origin/feature/opex-dev-unified` coincide tras `git fetch`).
- Commit de la integración: `82c09d729f360f038e1cb56342eac53f614bc1ae`
- Push solo de esa rama. Sin PR, sin merge, sin force push.
- El zip, `SHA256SUMS.txt` y los `*-card.avif` no entran al árbol.

## 9. Dictamen

La integración de la página 04 está lista para la revisión visual de Omar.

No se marca el pliego completo como aprobado por el fallo preexistente de Playwright en la página 02. La skill pide documentarlo y no corregirlo aquí. Dictamen de este cambio: listo para revisión visual. La palabra única, con esa salvedad, es **CORREGIR** solo si el orquestador exige el suite Playwright en verde; el arte de la 04 no requiere corrección por ese fallo.

## Corrección (veredicto CORREGIR)

Sobre `ca23f55`. La spec `/workspace/opex/spec/LAUNCH-P04-FINAL.md` no estaba en el disco. Se usaron las medidas aprobadas.

- `viewBox` `0 0 820 440`. Tarjetas superiores y=74 h=162: Entrada x=46 w=158, Actividades x=228 w=168, Transformación x=420 w=172, Salida x=616 w=158. Retroalimentación x=260 y=268 w=300 h=158.
- Las cinco caras recuperan el rótulo, el título y las dos líneas grises. Retroalimentación parte «Verificación de calidad, tiempo» / «y ajuste en la fuente».
- Pozo `.pa-card-art-well` 108×64 en y=166 en las cuatro superiores, centrado. En Retro, y=358 (4 unidades bajo el subtítulo, que acaba en y=353.6). Imagen 104×68 recortada dentro del pozo. `getBBox` no reporta desborde ni solape.
- Conectores en y=155. Bucle `M 695 236 L 695 418 Q 695 430 675 430 L 145 430 Q 125 430 125 418 L 125 236`. Queda bajo Retro (la tarjeta acaba en y=426; el trazo del bucle empieza hacia y=429). Dentro del viewBox.
- «Desde: 03 · Transformación» pasa a dos líneas dentro de su caja de 132. La misma regla parte los rótulos laterales de más de 20 caracteres que contienen «·». Medido en Salida: el texto cabe (x=34.21–109.79; caja 6–138).
- Inspector en claro: fondo `var(--panel-bg)` = `rgb(234, 239, 246)`, opaco. No se editó ninguna variable `--accent` ni `--accent-glow`. En oscuro el fondo sigue `rgba(12, 24, 46, 0.97)`.
- Panel de imagen 599×449, relación 1.333, en P04 y en P03 Decisiones, a 1280. Se quitó el `max-height: 260px` que lo dejaba cerca de 2,3:1.
- Por debajo de 820 px el lienzo compartido se ocultaba al abrir la ficha. Solo en esta página el mapa permanece visible, para que la captura a 390 muestre el flujo y el inspector. El resto de páginas no cambia esa regla.
- Los 15 binarios de `public/images/page-04/` no se modificaron. `presentationEngine` no entra. Sin archivos ajenos al repositorio.

Playwright de esta corrección: 24 passed, 1 failed. El fallo sigue siendo la prueba 7 de la página 02, `labelsFramed`, línea 275. `npm test`: 29 passed.

## Pulido

- Holgura mínima medida entre el último texto y el pozo: Entrada y Actividades 8.78; Transformación y Salida 11.39. El pozo superior está en y=176 y la tarjeta acaba en y=246.
- Retroalimentación: aire sobre el pozo 8.78 (texto acaba en y=355.22, pozo en y=364) y aire bajo el pozo 8 (el pozo acaba en y=428 y la tarjeta en y=436). El bucle horizontal sigue en y=444, sin tocar la tarjeta.
- `viewBox` `0 0 820 452`. El bucle cabe: su caja acaba en y=444.
- A 390 px el SVG mide scrollWidth 314 y clientWidth 314. El documento mide 390 y 390. La tarjeta Salida acaba en x de pantalla 334.4, dentro del viewport.
- Sin archivos ajenos al repositorio.
