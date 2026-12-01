# OPEX-P04 — modo presentación

Informe factual. La aprobación visual es de Omar. Sin archivos ajenos al repositorio.

## Cómo lo conecta la página 03

Leído en `LeaderProcessMap.astro` y `src/lib/presentationEngine.ts`. El motor no se modificó.

- El botón `#lp-present-btn` («Presentar») llama a `createPresentationController(...).enter(índice actual)`.
- Al entrar, el motor pone `data-presentation-mode="true"` en el banco y `data-presentation-active="true"` en `html`. El CSS compartido de `pages-03-09.css` oculta la barra, las píldoras, el velo y el inspector, y muestra la cabecera, el teleprompter lateral y el HUD inferior.
- El teleprompter copia título, resumen, relación y aplicación de la escena. El HUD tiene anterior, autoplay, siguiente, cinco píldoras y vista general.
- Pantalla completa: botón y tecla F, con el texto del botón actualizado en `fullscreenchange`.
- Cada escena aplica `cameraTransform` si no hay `prefers-reduced-motion`, y `onSceneChange` actualiza el nodo activo.
- Atajos, en fase de captura dentro del motor: Escape sale; Espacio, flecha derecha y PageDown avanzan; flecha izquierda y PageUp retroceden; O y Home abren la vista general; P pausa; F pantalla completa.
- `BaseLayout` no navega el libro con flechas si existe `[data-presentation-mode="true"]`.
- Al salir, el motor quita esos atributos, restaura scroll y foco, y `onExit` devuelve la cámara y la selección.
- `data-initialized` evita una segunda instanciación. El script es un módulo de Astro, no `is:inline`.

## Qué se replicó en la página 04

El mismo controlador, sobre `#process-anatomy-workbench`, con las etapas en orden de flujo: Entrada, Actividades, Transformación, Salida, Retroalimentación. Cada escena usa el `cameraTransform` ya guardado, enciende el conector de esa etapa y cambia la foto AVIF/WebP del teleprompter (`#pa-pres-hero`) además de la del inspector. La vista general deja el mapa completo, con el bucle visible y la cámara en identidad. Entrar cierra el inspector si estaba abierto. Las clases visuales son las que ya usa la página 03 (`lp-presentation-header`, `lp-presentation-teleprompter`, `lp-presentation-hud`, `lp-present-btn`); no se añadieron colores de paleta.

## Textos para revisión de Omar

Los textos de las cinco escenas son los títulos, resúmenes, conexiones y necesidades que ya están en las fichas. No hay cifras nuevas.

Estas frases de la vista general se copiaron de la página, no se redactaron de nuevo:

- Título: «Todo trabajo repetible tiene una anatomía visible.»
- Resumen: el párrafo de entrada de `/anatomia-proceso` («Ya sea en una planta industrial…»).
- Relación: el propósito de aprendizaje («Distinguir las cinco etapas esenciales…»).
- Aplicación: la cláusula ya incluida en ese párrafo de entrada («Recibe entradas, ejecuta una secuencia…»).

Etiquetas de interfaz, a revisar como rótulos y no como contenido de lección: «Flujo completo» y «Vista del flujo». El resto de la cromática («Modo Presentación», «Presentar», «Anterior», «Siguiente», «Auto») repite la página 03.
