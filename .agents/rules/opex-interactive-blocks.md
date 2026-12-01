---
description: Bloques interactivos 100 % frontend. Estado simple, imágenes quietas, tokens fijos y acceso por teclado.
trigger: glob
globs: "**/src/components/**/*.astro, **/src/lib/**/*.ts, **/src/styles/**/*.css"
---

# Bloques interactivos en el navegador

Cada bloque se resuelve en el cliente. No añade servidor, red ni dependencias.

## Estado

- Un atributo `data-*` o una variable local describe el modo activo.
- La misma fuente alimenta el mapa, la ficha y la presentación.
- Reutiliza `presentationEngine` y el motor de tarjetas. No crees otro.

## Imagen

- La fotografía permanece quieta: sin animación, sin recorte de color.
- `prefers-reduced-motion: reduce` deja las transiciones en cero.
- El halo, si hace falta, usa el token de paleta y no altera el píxel.

## Tokens

- Texto con `var(--type-body)`, `var(--type-lead)` y `var(--type-pres-*)`.
- El toque usa `var(--touch-min)`. El pozo de imagen, `var(--pres-hero-max)`.
- No redefinas `--accent`, `--accent-glow` ni el resto de la paleta.

## Acceso y encuadre

- Teclado, control remoto y puntero llegan al mismo control. Nada depende solo de `:hover`.
- El área táctil mínima es 44 px y el foco visible se conserva.
- `Escape` cierra la presentación. Flechas, AvPág y RePág cambian de escena.
- En 390 px el bloque es una columna y el mapa ocupa el ancho útil.
- `html[data-presentation-active]` anula el `transform` que `pageReveal` deja en `.page-stage`.
