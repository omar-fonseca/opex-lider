import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

import {
  TOTAL_WEEKLY_ORDERS,
  TARGET_OTIF_PERCENT,
  INITIAL_COMPLIANT_ORDERS,
  TARGET_COMPLIANT_ORDERS,
  calculateOtif,
  formatDecimalEs,
} from '../src/lib/otifEngine.ts';

import {
  BOOK_PAGES,
  TOTAL_BOOK_PAGES,
  BOOK_SEARCH_ITEMS,
  getPageNavigation,
} from '../src/lib/bookManifest.ts';

import {
  DEFAULT_GEAR_SYSTEM_CONFIG,
  GEAR_CONCEPT_DEFINITIONS,
  GearTransmissionClock,
  buildSevenGearSpecs,
  calculateCenterDistance,
  calculateInitialToothPhase,
  calculatePitchRadius,
  calculateSecondaryAngularVelocity,
  computeGearAnglesAtTime,
  validateGearSystemMechanics,
} from '../src/lib/gears3d/GearTransmission.ts';

import {
  DEFAULT_CAMERA_POSE,
  computeCameraFocusPose,
  computeGearHighlightMap,
  isGenuinePointerClick,
} from '../src/lib/gears3d/GearInteraction.ts';

import { SystemAppStateController } from '../src/lib/system3d/SystemAppState.ts';

import { resolveGearVisualPalette } from '../src/lib/gears3d/GearThemeBridge.ts';

const ROOT_DIR = process.cwd();
const OPEX_STUDIO_FRAME = path.join(ROOT_DIR, 'src/components/book/OpexStudioFrame.astro');

function assertOpexStudioFrameContract() {
  const frame = fs.readFileSync(OPEX_STUDIO_FRAME, 'utf8');
  assert.match(frame, /<picture>/);
  assert.match(frame, /type="image\/avif"/);
  assert.match(frame, /studio-frame-tilt/);
}
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const EXPECTED_ROUTES = [
  '/',
  '/introduccion',
  '/sistema',
  '/lider-proceso',
  '/anatomia-proceso',
  '/gestion-visual',
  '/kanban-concepto',
  '/kanban-flujo',
  '/kpi-concepto',
  '/kpi-gestion-diaria',
];

describe('1. Motor matemático OTIF (src/lib/otifEngine.ts)', () => {
  test('Constantes operacionales base corresponden al modelo de 200 pedidos semanales', () => {
    assert.equal(TOTAL_WEEKLY_ORDERS, 200);
    assert.equal(TARGET_OTIF_PERCENT, 96.0);
    assert.equal(INITIAL_COMPLIANT_ORDERS, 183);
    assert.equal(TARGET_COMPLIANT_ORDERS, 192);
    assert.equal(formatDecimalEs(91.5, 1), '91,5');
  });

  test('Caso base (183 pedidos): 91,5 %, brecha -4,5 pp, faltan 9 pedidos (nivel near)', () => {
    const res = calculateOtif(183);
    assert.equal(res.compliantOrders, 183);
    assert.equal(res.nonCompliantOrders, 17);
    assert.equal(res.otifPercent, 91.5);
    assert.equal(res.additionalOrdersNeeded, 9);
    assert.equal(res.gapPercentagePoints, -4.5);
    assert.equal(res.isTargetMet, false);
    assert.equal(res.statusLevel, 'near');
    assert.equal(res.formattedOtif, '91,5 %');
    assert.equal(res.formattedGap, '−4,5 pp');
  });

  test('Caso meta exacta (192 pedidos): 96,0 %, brecha 0,0 pp, 0 faltantes (nivel met)', () => {
    const res = calculateOtif(192);
    assert.equal(res.compliantOrders, 192);
    assert.equal(res.otifPercent, 96.0);
    assert.equal(res.additionalOrdersNeeded, 0);
    assert.equal(res.gapPercentagePoints, 0);
    assert.equal(res.isTargetMet, true);
    assert.equal(res.statusLevel, 'met');
    assert.equal(res.formattedOtif, '96,0 %');
    assert.equal(res.formattedGap, '0,0 pp');
  });

  test('Caso óptimo (200 pedidos): 100,0 %, brecha +4,0 pp (nivel met)', () => {
    const res = calculateOtif(200);
    assert.equal(res.compliantOrders, 200);
    assert.equal(res.nonCompliantOrders, 0);
    assert.equal(res.otifPercent, 100.0);
    assert.equal(res.gapPercentagePoints, 4.0);
    assert.equal(res.isTargetMet, true);
    assert.equal(res.formattedGap, '+4,0 pp');
  });

  test('Casos límite: desvío crítico (< 90 %) y acotamiento de valores fuera de rango', () => {
    const critical = calculateOtif(170);
    assert.equal(critical.otifPercent, 85.0);
    assert.equal(critical.statusLevel, 'critical');
    assert.equal(critical.isTargetMet, false);

    const negative = calculateOtif(-25);
    assert.equal(negative.compliantOrders, 0);
    assert.equal(negative.otifPercent, 0);

    const overflow = calculateOtif(350);
    assert.equal(overflow.compliantOrders, 200);
    assert.equal(overflow.otifPercent, 100.0);

    const decimal = calculateOtif(183.4);
    assert.equal(decimal.compliantOrders, 183);
  });
});

describe('2. Manifiesto del libro y navegación (src/lib/bookManifest.ts)', () => {
  test('Contiene exactamente las 10 páginas (00 a 09) con rutas únicas y buscador', () => {
    assert.equal(TOTAL_BOOK_PAGES, 10);
    assert.equal(BOOK_PAGES.length, 10);
    assert.deepEqual(
      BOOK_PAGES.map((p) => p.href),
      EXPECTED_ROUTES
    );
    assert.ok(BOOK_SEARCH_ITEMS.length >= 10);
  });

  test('getPageNavigation resuelve correctamente cubierta, página intermedia y cierre', () => {
    const first = getPageNavigation('/');
    assert.equal(first.currentPage, 1);
    assert.equal(first.prevHref, null);
    assert.equal(first.nextHref, '/introduccion');

    const kanban = getPageNavigation('/kanban-flujo/');
    assert.equal(kanban.currentPage, 8);
    assert.equal(kanban.prevHref, '/kanban-concepto');
    assert.equal(kanban.nextHref, '/kpi-concepto');

    const last = getPageNavigation('/kpi-gestion-diaria');
    assert.equal(last.currentPage, 10);
    assert.equal(last.prevHref, '/kpi-concepto');
    assert.equal(last.nextHref, null);
    assert.equal(last.progressPercent, 100);
  });
});

describe('3. Invariantes de componentes interactivos (Kanban 2.8D, KPI y BaseLayout)', () => {
  test('KanbanWipSimulator.astro preserva modelo de 1.000 barras (20 lotes de 50, WIP=2) y 3 colores físicos', () => {
    const kanbanSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/KanbanWipSimulator.astro'),
      'utf8'
    );
    assert.match(kanbanSrc, /const TOTAL_LOTS = 20;/);
    assert.match(kanbanSrc, /const BARS_PER_LOT = 50;/);
    assert.match(kanbanSrc, /const WIP_LIMIT = 2;/);
    assert.match(kanbanSrc, /kb-note-yellow/);
    assert.match(kanbanSrc, /kb-note-pink/);
    assert.match(kanbanSrc, /kb-note-cyan/);
    assert.match(kanbanSrc, /<style is:global>/);
    assert.match(kanbanSrc, /data-kb-initialized/);
  });

  test('KpiAlignmentTree.astro y BaseLayout.astro incluyen guardas de inicialización y protección de flechas', () => {
    const kpiSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/KpiAlignmentTree.astro'),
      'utf8'
    );
    assert.match(kpiSrc, /root\.hasAttribute\('data-initialized'\)/);
    assert.doesNotMatch(kpiSrc, /svgResultKicker/);

    const layoutSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/layouts/BaseLayout.astro'),
      'utf8'
    );
    assert.match(layoutSrc, /#kb-note-inspector:not\(\[hidden\]\)/);
    assert.match(layoutSrc, /#kb-tray-drawer:not\(\[hidden\]\)/);
  });
});

describe('4. Integridad del build estático (dist/) y seguridad Cloudflare (_headers / CSP)', () => {
  test('Existen los 10 archivos HTML estáticos generados en dist/ sin enlaces internos rotos', () => {
    assert.ok(fs.existsSync(DIST_DIR), 'El directorio dist/ debe existir (ejecutar npm run build antes)');

    for (const route of EXPECTED_ROUTES) {
      const htmlPath =
        route === '/'
          ? path.join(DIST_DIR, 'index.html')
          : path.join(DIST_DIR, route.slice(1), 'index.html');
      assert.ok(fs.existsSync(htmlPath), `Falta el archivo compilado para la ruta ${route}`);

      const html = fs.readFileSync(htmlPath, 'utf8');
      const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      for (const h of hrefs) {
        if (h.startsWith('http://') || h.startsWith('https://') || h.startsWith('#') || h.startsWith('/_astro/')) {
          continue;
        }
        const isKnownRoute =
          EXPECTED_ROUTES.includes(h) || h === '/favicon.svg' || h === '/favicon.ico';
        const isExistingStaticAsset =
          h.startsWith('/images/') && fs.existsSync(path.join(DIST_DIR, h.slice(1)));
        assert.ok(
          isKnownRoute || isExistingStaticAsset,
          `Enlace interno desconocido "${h}" en ${route}`
        );
      }
    }
  });

  test('dist/_headers contiene cabeceras de seguridad y CSP con hash SHA-256 exacto sin unsafe-inline en script-src', () => {
    const headersPath = path.join(DIST_DIR, '_headers');
    assert.ok(fs.existsSync(headersPath), 'Falta dist/_headers');
    const headersContent = fs.readFileSync(headersPath, 'utf8');

    assert.match(headersContent, /X-Content-Type-Options:\s*nosniff/);
    assert.match(headersContent, /X-Frame-Options:\s*DENY/);
    assert.match(headersContent, /Referrer-Policy:\s*strict-origin-when-cross-origin/);

    const cspMatch = headersContent.match(/Content-Security-Policy:\s*([^\r\n]+)/);
    assert.ok(cspMatch, 'Falta cabecera Content-Security-Policy en _headers');
    const csp = cspMatch[1];

    const scriptSrcMatch = csp.match(/script-src\s+([^;]+)/);
    assert.ok(scriptSrcMatch, 'Falta directiva script-src en CSP');
    const scriptSrc = scriptSrcMatch[1];

    assert.doesNotMatch(
      scriptSrc,
      /'unsafe-inline'/,
      'script-src no debe usar unsafe-inline indiscriminadamente'
    );

    // Verificar que cada script inline ejecutable en los 10 HTML coincida con un hash SHA-256 autorizado en script-src
    for (const route of EXPECTED_ROUTES) {
      const htmlPath =
        route === '/'
          ? path.join(DIST_DIR, 'index.html')
          : path.join(DIST_DIR, route.slice(1), 'index.html');
      const html = fs.readFileSync(htmlPath, 'utf8');
      const scriptRegex = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
      let m;
      while ((m = scriptRegex.exec(html)) !== null) {
        const attrs = m[1];
        const body = m[2];
        if (/\bsrc=/.test(attrs) || /\btype=["']application\/json["']/i.test(attrs)) {
          continue;
        }
        const hash = 'sha256-' + crypto.createHash('sha256').update(body, 'utf8').digest('base64');
        assert.ok(
          scriptSrc.includes(`'${hash}'`),
          `El script inline en ${route} con hash '${hash}' no está autorizado en script-src (${scriptSrc})`
        );
      }
    }
  });
});

describe('5. Sistema mecánico de 7 engranajes 3D sincronizados en Cubierta (GEAR-3D-01)', () => {
  test('Relación de dientes y sentidos opuestos: central horario (omega < 0) y 6 secundarios antihorarios', () => {
    const specs = buildSevenGearSpecs();
    assert.equal(specs.all.length, 7);
    assert.equal(specs.central.teeth, 18);
    assert.equal(specs.secondaries.length, 6);
    assert.ok(specs.central.angularVelocityRadPerSec < 0, 'El engranaje central debe girar en sentido horario (< 0)');

    const expectedSecondaryOmega = calculateSecondaryAngularVelocity(
      specs.central.teeth,
      specs.secondaries[0].teeth,
      specs.central.angularVelocityRadPerSec
    );
    assert.ok(expectedSecondaryOmega > 0, 'Los 6 engranajes secundarios deben girar en sentido antihorario (> 0)');
    assert.ok(
      Math.abs(expectedSecondaryOmega - -1.5 * specs.central.angularVelocityRadPerSec) < 1e-9,
      'La relación de velocidad debe ser exactamente -(Z_central / Z_secundario) = -1.5'
    );

    for (const sec of specs.secondaries) {
      assert.equal(sec.teeth, 12);
      assert.equal(sec.angularVelocityRadPerSec, expectedSecondaryOmega);
    }
  });

  test('Distancias centro a centro, engrane diente-valle y ausencia de colisión entre secundarios adyacentes', () => {
    const rCentral = calculatePitchRadius(DEFAULT_GEAR_SYSTEM_CONFIG.module, 18);
    const rSec = calculatePitchRadius(DEFAULT_GEAR_SYSTEM_CONFIG.module, 12);
    const dist = calculateCenterDistance(rCentral, rSec, DEFAULT_GEAR_SYSTEM_CONFIG.radialClearance);
    assert.ok(Math.abs(rCentral - 1.44) < 1e-9);
    assert.ok(Math.abs(rSec - 0.96) < 1e-9);
    assert.ok(Math.abs(dist - 2.415) < 1e-9);

    for (const sampleTime of [0, 1.25, 4.8, 19.4]) {
      const check = validateGearSystemMechanics(DEFAULT_GEAR_SYSTEM_CONFIG, sampleTime);
      assert.equal(check.valid, true, `Fallo mecánico en t=${sampleTime}s`);
      assert.ok(check.toothEngagementDepth > 0.2, 'Los dientes central-secundario deben engranar con profundidad real');
      assert.ok(
        check.adjacentSecondaryClearance > 0.2,
        'Los engranajes secundarios adyacentes no deben tocarse ni bloquearse entre sí'
      );
      assert.ok(
        check.maxPhaseAlignmentErrorRad < 1e-9,
        `Desfase diente-valle detectado en t=${sampleTime}s: ${check.maxPhaseAlignmentErrorRad}`
      );
    }
  });

  test('Fases iniciales mecánicas y evolución temporal determinista', () => {
    const t0 = computeGearAnglesAtTime(0);
    const t2 = computeGearAnglesAtTime(2.0);
    const deltaCentral = t2.centralAngleRad - t0.centralAngleRad;
    assert.ok(Math.abs(deltaCentral - DEFAULT_GEAR_SYSTEM_CONFIG.centralAngularVelocity * 2.0) < 1e-9);

    for (let i = 0; i < 6; i++) {
      const deltaSec = t2.secondaryAnglesRad[i] - t0.secondaryAnglesRad[i];
      assert.ok(Math.abs(deltaSec / deltaCentral - -1.5) < 1e-9);
      const expectedPhase0 = calculateInitialToothPhase(
        (GEAR_CONCEPT_DEFINITIONS[i].polarAngleDeg * Math.PI) / 180,
        18,
        12,
        0
      );
      assert.ok(Math.abs(t0.secondaryAnglesRad[i] - expectedPhase0) < 1e-9);
    }
  });

  test('Controlador de pausa y reanudación preserva la fase mecánica exacta sin saltos', () => {
    const clock = new GearTransmissionClock();
    assert.equal(clock.isRunning(), true);

    const step1 = clock.step(0.05);
    assert.ok(Math.abs(step1.elapsedSeconds - 0.05) < 1e-9);

    // Pausar por usuario
    const paused = clock.toggleUserPaused();
    assert.equal(paused, true);
    assert.equal(clock.isRunning(), false);

    const stepWhilePaused = clock.step(0.5);
    assert.ok(Math.abs(stepWhilePaused.elapsedSeconds - 0.05) < 1e-9);
    assert.equal(stepWhilePaused.centralAngleRad, step1.centralAngleRad);

    // Reanudar por usuario
    clock.toggleUserPaused();
    assert.equal(clock.isRunning(), true);
    const stepAfterResume = clock.step(0.05);
    assert.ok(Math.abs(stepAfterResume.elapsedSeconds - 0.1) < 1e-9);

    // Pausa por prefers-reduced-motion
    clock.setReducedMotion(true);
    assert.equal(clock.isRunning(), false);
    clock.setReducedMotion(false);
    assert.equal(clock.isRunning(), true);
  });

  test('Selección de los 6 conceptos, mapa de relaciones, cámara acotada y puente de 4 paletas x 2 temas', () => {
    const expectedLabels = ['PERSONAS', 'PROCESOS', 'ESTRATEGIA', 'RESULTADOS', 'MEJORA', 'LIDERAZGO'];
    assert.deepEqual(
      GEAR_CONCEPT_DEFINITIONS.map((d) => d.label),
      expectedLabels
    );

    for (let idx = 0; idx < 6; idx++) {
      const map = computeGearHighlightMap(idx);
      assert.equal(map.activeIndex, idx);
      assert.equal(map.secondaryStates[idx], 'active');
      assert.equal(map.connectedIndices.length, 3);
      for (const connIdx of map.connectedIndices) {
        assert.equal(map.secondaryStates[connIdx], 'connected');
      }
      const dimmedCount = map.secondaryStates.filter((s) => s === 'dimmed').length;
      assert.equal(dimmedCount, 2);

      const camPose = computeCameraFocusPose(idx);
      assert.ok(Math.abs(camPose.positionX - DEFAULT_CAMERA_POSE.positionX) < 0.5);
      assert.ok(Math.abs(camPose.positionY - DEFAULT_CAMERA_POSE.positionY) < 0.5);
    }

    assert.equal(isGenuinePointerClick(100, 100, 103, 104), true);
    assert.equal(isGenuinePointerClick(100, 100, 130, 140), false);

    for (const theme of ['dark', 'light']) {
      for (const accent of ['blue', 'orange', 'red', 'green']) {
        const pal = resolveGearVisualPalette(theme, accent);
        assert.equal(pal.theme, theme);
        assert.equal(pal.accent, accent);
        assert.ok(pal.accentHex > 0);
      }
    }
  });
});


describe('6. Refinamiento editorial y responsive de Cubierta (COVER-UX-02)', () => {
  test('index.astro ubica Omar Yesid Fonseca debajo del subtítulo sin duplicados y preserva textos originales', () => {
    const indexSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/pages/index.astro'), 'utf8');

    // Exactamente una firma visible en el cuerpo de la cubierta
    const authorMatches = [...indexSrc.matchAll(/<em class="credit-author">Omar Yesid Fonseca<\/em>/g)];
    assert.equal(authorMatches.length, 1, 'No debe duplicarse la firma en el pie de página');

    // Ubicada después del subtítulo dentro de .cover-header-block
    const headerBlockMatch = indexSrc.match(/<div class="cover-header-block">([\s\S]*?)<\/div>\s*<\/div>/);
    assert.ok(headerBlockMatch, 'El bloque .cover-header-block debe contener el crédito de autoría');
    assert.match(headerBlockMatch[0], /Interactive Digital Book de liderazgo y excelencia operacional\./);
    assert.match(headerBlockMatch[0], /Omar Yesid Fonseca/);

    // Guía de lectura con texto intacto
    assert.match(indexSrc, /<span>CÓMO LEER ESTE LIBRO<\/span>/);
    assert.match(
      indexSrc,
      /Avanza en orden o utiliza el índice para volver a una pregunta concreta\. Toca los conceptos, observa qué conexiones aparecen y contrasta cada modelo con tu propio contexto operacional\. No busques recetas: busca relaciones causales y comportamientos sostenibles\./
    );
  });
});

describe('7. Evolución editorial 3D de las cuatro tarjetas de Página 01 (PAGE-01-UX-3D-01)', () => {
  test('Preserva íntegramente los 4 conceptos y párrafos originales, ilustraciones contextuales sin audio y modo auditorio reutilizando presentationEngine.ts', () => {
    const introPageSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/pages/introduccion.astro'),
      'utf8'
    );
    const cardsCompSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/IntroOperationalCards3D.astro'),
      'utf8'
    );

    // 1. Conservación exacta de los 4 títulos y párrafos originales
    assert.match(cardsCompSrc, /El espejismo de las herramientas/);
    assert.match(
      cardsCompSrc,
      /Implementar 5S, tableros Kanban o rutinas de supervisión sin clarificar su propósito genera fatiga y burocracia\. Las herramientas solo cobran sentido cuando responden a un problema real de la operación y cuando el equipo entiende qué brecha busca cerrar\./
    );

    assert.match(cardsCompSrc, /El sistema como totalidad viva/);
    assert.match(
      cardsCompSrc,
      /Una desviación en calidad o un retraso en entrega rara vez es un fallo individual\. Con frecuencia involucra el diseño del flujo, la claridad del estándar, el ritmo de los insumos y la forma en que el líder reacciona frente al error\. Quien solo mira la pieza pierde de vista el engranaje\./
    );

    assert.match(cardsCompSrc, /Seguridad para cuestionar/);
    assert.match(
      cardsCompSrc,
      /Ningún estándar se mantiene vivo sin personas dispuestas a levantar la mano ante una anomalía\. Cuando un entorno castiga el error, los problemas no desaparecen: se ocultan hasta convertirse en crisis\. La excelencia exige confianza técnica y psicológica en la línea de trabajo\./
    );

    assert.match(cardsCompSrc, /De la intuición a la evidencia/);
    assert.match(
      cardsCompSrc,
      /Aprender en las operaciones significa sustituir las opiniones jerárquicas por datos contrastados en el Gemba \(el lugar real\)\. Cada desviación deja de ser una molestia y pasa a ser información privilegiada para ajustar el proceso con rigor y disciplina\./
    );

    // 2. Reutilización de createPresentationController y ausencia de elementos de audio/voz
    assert.match(cardsCompSrc, /createPresentationController/);
    assert.doesNotMatch(cardsCompSrc, /<audio|speechSynthesis|AudioContext/i);

    // 3. Conservación del encabezado, caso breve, principio clave y CTA en introduccion.astro
    assert.match(introPageSrc, /Antes de hablar de herramientas/);
    assert.match(introPageSrc, /CASO BREVE · DESVIACIÓN EN ENTREGA/);
    assert.match(introPageSrc, /Dos respuestas frente al mismo incidente/);
    assert.match(introPageSrc, /PRINCIPIO CLAVE/);
    assert.match(introPageSrc, /Explora la anatomía del sistema/);
  });

  test('Cumple el estándar PAGE-01-UX-3D-02: presupuesto vertical sin zoom artificial y docs/UX_PRESENTATION_STANDARD.md', () => {
    const cssSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/styles/page-01-cards-3d.css'),
      'utf8'
    );
    const stdDocPath = path.join(ROOT_DIR, 'docs/UX_PRESENTATION_STANDARD.md');
    assert.ok(fs.existsSync(stdDocPath), 'Falta el documento estándar docs/UX_PRESENTATION_STANDARD.md');

    const stdDoc = fs.readFileSync(stdDocPath, 'utf8');
    assert.match(stdDoc, /100 % de zoom/);
    assert.match(stdDoc, /presentationEngine\.ts/);
    assert.match(stdDoc, /16:9/);
    assert.match(stdDoc, /4:3/);

    // Prohibido usar zoom: 0.9 o transform: scale(0.9) global para enmascarar problemas de proporción
    assert.doesNotMatch(cssSrc, /\bzoom\s*:\s*0\.\d+/i);
    assert.match(cssSrc, /100dvh/);
    assert.match(cssSrc, /grid-template-rows:\s*auto\s+auto\s+minmax\(0,\s*1fr\)\s+auto/);
  });
});

describe('8. Estado funcional único de la página 02', () => {
  test('La pausa persiste al cambiar de fuerza; restaurar reanuda y borra selección/ficha/relaciones', () => {
    const state = new SystemAppStateController();
    state.selectForce('personas');
    state.setPaused(true);
    state.setRelationsVisible(true);
    state.openCard();
    state.selectForce('procesos');
    assert.equal(state.getSnapshot().isPaused, true);
    assert.equal(state.getSnapshot().activeForce, 'procesos');
    assert.equal(state.getSnapshot().cardOpen, false);
    state.restore();
    const restored = state.getSnapshot();
    assert.equal(restored.activeForce, null);
    assert.equal(restored.isPaused, false);
    assert.equal(restored.cardOpen, false);
    assert.equal(restored.relationsVisible, false);
    assert.equal(restored.briefOpen, false);
    assert.equal(restored.currentBeatLabel, null);
  });

  test('Beats y ficha no reproducen una selección; la misma fuerza puede volver a seleccionarse', () => {
    const state = new SystemAppStateController();
    state.selectForce('personas');
    const revision = state.getSnapshot().selectionRevision;
    state.setBeatLabel('Observa la solicitud');
    state.openCard();
    state.setPaused(true);
    assert.equal(state.getSnapshot().selectionRevision, revision);
    state.selectForce('personas', { keepCard: true });
    assert.equal(state.getSnapshot().selectionRevision, revision + 1);
    assert.equal(state.getSnapshot().cardOpen, true);
    assert.equal(state.getSnapshot().currentBeatLabel, null);
  });

  test('El recorrido reanuda, normaliza índices inválidos y mantiene la selección educativa', () => {
    const state = new SystemAppStateController();
    for (const index of [NaN, Infinity, -Infinity, -1, 0.8]) {
      state.setPaused(true);
      state.startTour(index);
      assert.equal(state.getSnapshot().tourStepIndex, 0);
      assert.equal(state.getSnapshot().isPaused, false);
    }
    state.nextTourStep();
    assert.equal(state.getSnapshot().activeForce, 'personas');
    state.startTour(999);
    assert.equal(state.getSnapshot().tourStep.id, 'integration');
    assert.equal(state.getSnapshot().activeForce, null);
    assert.equal(state.getSnapshot().relationsVisible, true);
    state.selectForce('mejora', { keepTour: true });
    assert.equal(state.getSnapshot().tourStepIndex, 4);
    assert.equal(state.getSnapshot().tourStep.forceId, 'mejora');
    assert.equal(state.getSnapshot().viewMode, 'tour');
    state.nextTourStep();
    assert.equal(state.getSnapshot().tourStep.id, 'integration');
  });

  test('Cerrar la explicación breve no cambia selección; unsubscribe deja de recibir cambios', () => {
    const state = new SystemAppStateController();
    const seen = [];
    const unsubscribe = state.subscribe((snapshot) => seen.push(snapshot));
    state.selectForce('mejora');
    state.closeBrief();
    assert.equal(state.getSnapshot().activeForce, 'mejora');
    assert.equal(state.getSnapshot().briefOpen, false);
    const before = seen.length;
    unsubscribe();
    state.restore();
    assert.equal(seen.length, before);
  });
});

describe('9. Ilustraciones estáticas de la página 03 (OPEX-P03-ART-INTEGRATION-03)', () => {
  const PAGE03_DIR = 'images/page-03';
  const PAGE03_COMMIT = [
    ['lp-actividades-card.webp', 'f256fb586ded0622b43304baf9cf8539da6b5901fd39057a948d8db6f63d92ec', 14170],
    ['lp-actividades.avif', '59a66654bc39b0a600de0a6008b56df5ae6dbb53266b26150fc7101cdbaa4748', 93029],
    ['lp-actividades.webp', '95efd46ddf6010c30915486ae7ea4e1d1e426d48377423b9e4b56cefa281b6e4', 58626],
    ['lp-decisiones-card.webp', 'c4dce72b83b92256dc89e428d7be617606807e94fdfac302d7f38f760a7593a2', 13970],
    ['lp-decisiones.avif', 'd39e8a82e88c93434ae3fa603d97d00e550f2f3d113b1a44f4477ed43874c895', 88579],
    ['lp-decisiones.webp', '41f06396edde603640388a2df613e57c0dd18312bd9387f74152c9908dd19118', 56170],
    ['lp-lider-card.webp', '8586adfdbb32ebaa4432640f5522f0af23fd71ac1d42fbf64532305e41fb5e8d', 13670],
    ['lp-lider.avif', '063defb03eb982e9f0f87d11545afea9f3880b0d491833623d2472dd89823aa4', 85506],
    ['lp-lider.webp', '53acaec28ea839c49e5b6fa7091d3387ae9fe7638709b4c5ad7e1b8c6e639f04', 55938],
    ['lp-personas-card.webp', 'f6e82a443682cd73083af4e29e1590c59bea8c13a7ad0dd5c6ee5b6eeda1d205', 13274],
    ['lp-personas.avif', '1c46e6780097fe2f10b445b7b6e5a04e0b63839a983364b0805e8fc3bb84eeaa', 88545],
    ['lp-personas.webp', '31b82ac0e2ea105b720e2385465ca7c1b72d97a120d67d912d6133cf64d3a46b', 55502],
    ['lp-resultados-card.webp', 'e661eae88bf72e91fbd779ca5f8f916fc4b8d0261490b48f45f9dab6e606eb5e', 13102],
    ['lp-resultados.avif', 'cd3c40dfe97814c74f1fc1efd366c8a2b5c34c8cf01405cea4b101425382e194', 85467],
    ['lp-resultados.webp', '8eb672ab8da036b724357a43f9f4d56de35df19e6bbd97a8c9f454d973154c8b', 54084],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage03Tree(dir) {
    const names = listFiles(dir);
    const expected = PAGE03_COMMIT.map(([name]) => name).sort();
    assert.deepEqual(names, expected, `${dir} debe contener exactamente los 15 archivos Commit`);
    for (const name of names) {
      assert.equal(name.endsWith('-card.avif'), false, `No debe publicarse ${name}`);
    }
    for (const [name, sha, bytes] of PAGE03_COMMIT) {
      const filePath = path.join(dir, name);
      const buf = fs.readFileSync(filePath);
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      const digest = crypto.createHash('sha256').update(buf).digest('hex');
      assert.equal(digest, sha, `SHA-256 inesperado de ${name}`);
    }
  }

  test('public/images/page-03 contiene exactamente los 15 archivos Commit, con SHA y tamaño', () => {
    assertPage03Tree(path.join(ROOT_DIR, 'public', PAGE03_DIR));
  });

  test('dist/images/page-03 repite esos 15 archivos y no publica *-card.avif', () => {
    assert.ok(fs.existsSync(DIST_DIR), 'El directorio dist/ debe existir (ejecutar npm run build antes)');
    assertPage03Tree(path.join(DIST_DIR, PAGE03_DIR));
  });

  test('El mapa usa *-card.webp y el inspector declara picture AVIF + WebP 960×720', () => {
    const src = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/LeaderProcessMap.astro'),
      'utf8'
    );
    for (const node of ['lider', 'personas', 'actividades', 'decisiones', 'resultados']) {
      assert.match(src, new RegExp(`href="/images/page-03/lp-${node}-card\\.webp"`));
      assert.match(src, new RegExp(`lp-\\$\\{key\\}\\.avif`));
      assert.match(src, new RegExp(`lp-\\$\\{key\\}\\.webp`));
    }
    assert.match(src, /OpexStudioFrame/);
    assertOpexStudioFrameContract();
    assert.match(src, /base="\/images\/page-03\/lp-lider"/);
    assert.match(src, /width=\{960\}/);
    assert.match(src, /height=\{720\}/);
    assert.match(src, /sourceId="lp-hero-source"/);
    assert.match(src, /imgId="lp-hero-img"/);
    assert.doesNotMatch(src, /-card\.avif/);
    assert.doesNotMatch(src, /loading="lazy"/);
    assert.doesNotMatch(src, /is:inline/);
    assert.doesNotMatch(src, /data-viz-node="personas"\] \.lp-hero-art-panel/);
  });
});

describe('10. Ilustraciones estáticas de la página 04 (OPEX-P04-ART-INTEGRATION-01)', () => {
  const PAGE04_DIR = 'images/page-04';
  const PAGE04_COMMIT = [
    ['pa-actividades-card.webp', 'f9044c813e77abccf03cc27ee32d7f533ddb6cc57ae25caebf600f93775a7891', 15158],
    ['pa-actividades.avif', 'd1648f602fd8de0f8d35a97e501f355427b24f71b49cc49c84620cdc6ec985fb', 94529],
    ['pa-actividades.webp', '1d8ee9c1b85297998490dc8cd735160a138379388324efaaba44f8cfc200ac62', 60006],
    ['pa-entrada-card.webp', 'd22ce7eb352ebbdeef98aef76e000744221667c5b5bab68c010107a620d6d85c', 11458],
    ['pa-entrada.avif', 'f7a3516ba8144111d98e6cea3c1ee3f20acef77c1eeef56a93a93cb14d3c7c58', 81741],
    ['pa-entrada.webp', '23721c42b5ed86b6e1c00277fe065d9d0549dae426b46703c2a4b6ef94ee467e', 49600],
    ['pa-retroalimentacion-card.webp', 'd8a2345e14a9a5661a2fa18c877267dc29ba8a76a81be32439391719a5e1f3fb', 12950],
    ['pa-retroalimentacion.avif', 'a36b7d16955ea9d45ce001dccb6b5d02b6dc2b63dfae90705c6b0d3d6bbde947', 89589],
    ['pa-retroalimentacion.webp', 'd0a002d56b432dcfb46e8dc0c2aa0cb356a0c7e6557919bcf433b921e86bbb41', 55352],
    ['pa-salida-card.webp', '6f5022a1d36aa410ffc482d0272894a4337380b66b87535730d41e3f26175513', 13046],
    ['pa-salida.avif', '57516753e6302f42adf614d49bac611da1d05c9d3046eb107f3374c5fc2be6d2', 92042],
    ['pa-salida.webp', '018b2fdede66b8433a3cb23b7e98c4ef9381ad7efcafdc82584919cd39b381e8', 56748],
    ['pa-transformacion-card.webp', '7f849a04ff7b88aa6398201aac351d0372afb7dd735b0ff66e9eb79086be28c0', 12970],
    ['pa-transformacion.avif', '4abc6a29b011356a9e0f2f09cdc4b33bd0992690dbc1ffb4905ba0a8db4ea8b8', 91908],
    ['pa-transformacion.webp', 'ff4201992a101fb6a5c750d81abea08c0f12d8a1521cef722b3959ba756d4ad7', 56494],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage04Tree(dir) {
    const names = listFiles(dir);
    const expected = PAGE04_COMMIT.map(([name]) => name).sort();
    assert.deepEqual(names, expected, `${dir} debe contener exactamente los 15 archivos Commit`);
    for (const name of names) {
      assert.equal(name.endsWith('-card.avif'), false, `No debe publicarse ${name}`);
    }
    for (const [name, sha, bytes] of PAGE04_COMMIT) {
      const filePath = path.join(dir, name);
      const buf = fs.readFileSync(filePath);
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      const digest = crypto.createHash('sha256').update(buf).digest('hex');
      assert.equal(digest, sha, `SHA-256 inesperado de ${name}`);
    }
  }

  test('public/images/page-04 contiene exactamente los 15 archivos Commit, con SHA y tamaño', () => {
    assertPage04Tree(path.join(ROOT_DIR, 'public', PAGE04_DIR));
  });

  test('dist/images/page-04 repite esos 15 archivos y no publica *-card.avif', () => {
    assert.ok(fs.existsSync(DIST_DIR), 'El directorio dist/ debe existir (ejecutar npm run build antes)');
    assertPage04Tree(path.join(DIST_DIR, PAGE04_DIR));
  });

  test('El flujo usa *-card.webp y el inspector declara picture AVIF + WebP 960×720', () => {
    const src = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/ProcessAnatomyFlow.astro'),
      'utf8'
    );
    for (const node of ['entrada', 'actividades', 'transformacion', 'salida', 'retroalimentacion']) {
      assert.match(src, new RegExp(`href="/images/page-04/pa-${node}-card\\.webp"`));
      assert.match(src, new RegExp(`pa-\\$\\{key\\}\\.avif`));
      assert.match(src, new RegExp(`pa-\\$\\{key\\}\\.webp`));
    }
    assert.match(src, /OpexStudioFrame/);
    assertOpexStudioFrameContract();
    assert.match(src, /base="\/images\/page-04\/pa-entrada"/);
    assert.match(src, /width=\{960\}/);
    assert.match(src, /height=\{720\}/);
    assert.match(src, /sourceId="pa-hero-source"/);
    assert.match(src, /imgId="pa-hero-img"/);
    assert.match(src, /id="paArtHalo"/);
    assert.doesNotMatch(src, /-card\.avif/);
    assert.doesNotMatch(src, /loading="lazy"/);
    assert.doesNotMatch(src, /is:inline/);
    assert.doesNotMatch(src, /hue-rotate|sepia/);
  });
});

describe('11. Modo presentación de la página 04', () => {
  const src = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/diagrams/ProcessAnatomyFlow.astro'),
    'utf8'
  );

  test('Reutiliza createPresentationController sin script inline y conserva el viewBox', () => {
    assert.match(src, /createPresentationController/);
    assert.match(src, /from '\.\.\/\.\.\/lib\/presentationEngine'/);
    assert.match(src, /id="pa-present-btn"/);
    assert.match(src, /id="pa-pres-teleprompter"/);
    assert.match(src, /id="pa-pres-hud"/);
    assert.match(src, /figureId="pa-pres-hero"/);
    assert.match(src, /viewBox="0 0 820 452"/);
    assert.match(src, /data-initialized/);
    assert.match(src, /id: key/);
    assert.doesNotMatch(src, /is:inline/);
    assert.match(
      src,
      /const order = \['entrada', 'actividades', 'transformacion', 'salida', 'retroalimentacion'\]/
    );
  });
});

describe('12. Ilustración hero de la página 01', () => {
  const PAGE01_DIR = 'images/page-01';
  const PAGE01_COMMIT = [
    ['opex-hero.avif', '30a2da07c221d35d247dc9e230d50593a1486b231c0f9ac4f3cdc2fe4aa42388', 40360],
    ['opex-hero.webp', '20a20505862b683cf918d7bf78dc2d48a41d28dab1786eebcb8395630d506560', 53134],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage01Tree(dir) {
    const names = listFiles(dir);
    const expected = PAGE01_COMMIT.map(([name]) => name).sort();
    assert.deepEqual(names, expected, `${dir} debe contener exactamente los 2 archivos del hero`);
    for (const [name, sha, bytes] of PAGE01_COMMIT) {
      const buf = fs.readFileSync(path.join(dir, name));
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      const digest = crypto.createHash('sha256').update(buf).digest('hex');
      assert.equal(digest, sha, `SHA-256 inesperado de ${name}`);
    }
  }

  test('public/images/page-01 contiene el WebP y el AVIF con SHA y tamaño únicos', () => {
    assertPage01Tree(path.join(ROOT_DIR, 'public', PAGE01_DIR));
    const own = new Set(PAGE01_COMMIT.map(([, sha]) => sha));
    assert.equal(own.size, PAGE01_COMMIT.length);
    const imagesRoot = path.join(ROOT_DIR, 'public', 'images');
    const seen = new Set();
    for (const dir of fs.readdirSync(imagesRoot)) {
      const abs = path.join(imagesRoot, dir);
      if (!fs.statSync(abs).isDirectory() || dir === 'page-01') continue;
      for (const name of fs.readdirSync(abs)) {
        const filePath = path.join(abs, name);
        if (!fs.statSync(filePath).isFile()) continue;
        const digest = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
        seen.add(digest);
      }
    }
    for (const sha of own) {
      assert.equal(seen.has(sha), false, `El SHA ${sha} ya existe en otro asset`);
    }
  });

  test('dist/images/page-01 repite esos 2 archivos', () => {
    assert.ok(fs.existsSync(DIST_DIR), 'El directorio dist/ debe existir (ejecutar npm run build antes)');
    assertPage01Tree(path.join(DIST_DIR, PAGE01_DIR));
  });

  test('La página declara picture AVIF + WebP 1200×900 sin alfa ni animación', () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, 'src/pages/introduccion.astro'), 'utf8');
    assert.match(src, /OpexStudioFrame/);
    assertOpexStudioFrameContract();
    assert.match(src, /base="\/images\/page-01\/opex-hero"/);
    assert.match(src, /width=\{1200\}/);
    assert.match(src, /height=\{900\}/);
    assert.match(src, /imgId="intro-hero-img"/);
    assert.match(src, /loading="lazy"/);
    assert.doesNotMatch(src, /is:inline/);
  });
});

describe('13. Ilustraciones estáticas de la página 06 (OL-14)', () => {
  const PAGE06_DIR = 'images/page-06';
  const PAGE06_COMMIT = [
    ['kb-fisico-vs-flujo-card.webp', '037f5b40116d34f78e4fc005abc457eb6dd4d938c76ba43d5978375b4215a018', 14552],
    ['kb-fisico-vs-flujo.avif', 'b18c84999d741a22c5de1b1b0e9e2287c25b5b5e09fe9eaeb04f8acdc1abf043', 50650],
    ['kb-fisico-vs-flujo.webp', '4eacd0538cdb94467023fc9eea8810f421e0c991558c59284eb8359907a052a1', 66882],
    ['kb-necesidad-real-card.webp', '6c2904ad1cf83767401c127c72777c1e3ccb290848e9269bb74d3827fda3fa29', 12388],
    ['kb-necesidad-real.avif', '96ac250612b62df8979fce423e6853b29d415bced069f6e98ac2beb1831e1b97', 40967],
    ['kb-necesidad-real.webp', '18418668303e9240348ef71da7cd03a4a40f00813d7083652b47f65eba45e726', 52612],
    ['kb-reposicion-card.webp', '378eb2b762a58a06422557cbb7902f92f2302d189d7a10cf16f3e9218c8adb33', 10948],
    ['kb-reposicion.avif', '48a325b936002e37d261a121c45b1c0067aa82a083544553c1dc48523f963724', 35933],
    ['kb-reposicion.webp', '48dc2d52b02dfb870baf5dd1c6fb9ba99613485beed0b029698f66023db706f0', 47422],
    ['kb-senal-kanban-card.webp', '00ddf26cb8285fce029e7f298444a73043f52d09bed6ee0dbfaf0b35a7fc5fd5', 8428],
    ['kb-senal-kanban.avif', '72effeebdc3b3fefe790e58eeb4257f8ebe55f85a75211bf2cb05482b52b8fc1', 26782],
    ['kb-senal-kanban.webp', 'a0fe9e75b7fa110d21d1f05a59f278549df1917503bb9e474abd0183bc09b5a3', 37852],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage06Tree(dir) {
    const names = listFiles(dir);
    const expected = PAGE06_COMMIT.map(([name]) => name).sort();
    assert.deepEqual(names, expected, `${dir} debe contener exactamente los 12 archivos`);
    const digests = PAGE06_COMMIT.map(([, sha]) => sha);
    assert.equal(new Set(digests).size, digests.length, 'Los 12 SHA de P06 deben ser únicos entre sí');
    for (const [name, sha, bytes] of PAGE06_COMMIT) {
      const buf = fs.readFileSync(path.join(dir, name));
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      const digest = crypto.createHash('sha256').update(buf).digest('hex');
      assert.equal(digest, sha, `SHA-256 inesperado de ${name}`);
    }
  }

  test('public/images/page-06 contiene los 12 archivos con SHA y tamaño únicos', () => {
    assertPage06Tree(path.join(ROOT_DIR, 'public', PAGE06_DIR));
    const own = new Set(PAGE06_COMMIT.map(([, sha]) => sha));
    const imagesRoot = path.join(ROOT_DIR, 'public', 'images');
    for (const dir of fs.readdirSync(imagesRoot)) {
      const abs = path.join(imagesRoot, dir);
      if (!fs.statSync(abs).isDirectory() || dir === 'page-06') continue;
      for (const name of fs.readdirSync(abs)) {
        const filePath = path.join(abs, name);
        if (!fs.statSync(filePath).isFile()) continue;
        const digest = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
        assert.equal(own.has(digest), false, `El SHA de ${dir}/${name} choca con un asset de P06`);
      }
    }
  });

  test('dist/images/page-06 repite esos 12 archivos', () => {
    assert.ok(fs.existsSync(DIST_DIR), 'El directorio dist/ debe existir (ejecutar npm run build antes)');
    assertPage06Tree(path.join(DIST_DIR, PAGE06_DIR));
  });

  test('El circuito declara picture AVIF + WebP y las tarjetas 416×272', () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, 'src/components/diagrams/KanbanPullSystem.astro'), 'utf8');
    assert.match(src, /base="\/images\/page-06\/kb-necesidad-real"/);
    for (const name of ['kb-necesidad-real', 'kb-senal-kanban', 'kb-reposicion', 'kb-fisico-vs-flujo']) {
      assert.match(src, new RegExp(`/images/page-06/${name}\\.avif`));
      assert.match(src, new RegExp(`/images/page-06/${name}\\.webp`));
      assert.match(src, new RegExp(`/images/page-06/${name}-card\\.webp`));
    }
    assert.match(src, /OpexStudioFrame/);
    assertOpexStudioFrameContract();
    assert.match(src, /width=\{1200\}/);
    assert.match(src, /height=\{900\}/);
    assert.match(src, /loading="lazy"/);
    assert.match(src, /decoding="async"/);
    assert.match(src, /width="416"/);
    assert.match(src, /height="272"/);
    assert.match(src, /id="kb-pull-on"/);
    assert.match(src, /id="kb-pull-off"/);
    assert.doesNotMatch(src, /is:inline/);
  });
});

describe('14. Ilustración de la página 05 (OL-15)', () => {
  const PAGE05_DIR = 'images/page-05';
  const PAGE05_COMMIT = [
    ['gv-standup-5s.avif', '911c30a1522e45cbe84c5759d2ec0c535270eae057bde4936c90369ac530530d', 46989],
    ['gv-standup-5s.webp', 'de67cacbbe8def9ccccba349bfcf0f4642ab2377d8780e873ffb4f8d1e7424f7', 61744],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage05Tree(dir) {
    const names = listFiles(dir);
    assert.deepEqual(names, PAGE05_COMMIT.map(([name]) => name).sort());
    const digests = PAGE05_COMMIT.map(([, sha]) => sha);
    assert.equal(new Set(digests).size, digests.length);
    for (const [name, sha, bytes] of PAGE05_COMMIT) {
      const buf = fs.readFileSync(path.join(dir, name));
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      assert.equal(crypto.createHash('sha256').update(buf).digest('hex'), sha, `SHA-256 inesperado de ${name}`);
    }
  }

  test('public/images/page-05 contiene WebP y AVIF con SHA único frente al resto', () => {
    assertPage05Tree(path.join(ROOT_DIR, 'public', PAGE05_DIR));
    const own = new Set(PAGE05_COMMIT.map(([, sha]) => sha));
    const imagesRoot = path.join(ROOT_DIR, 'public', 'images');
    for (const dir of fs.readdirSync(imagesRoot)) {
      const abs = path.join(imagesRoot, dir);
      if (!fs.statSync(abs).isDirectory() || dir === 'page-05') continue;
      for (const name of fs.readdirSync(abs)) {
        const filePath = path.join(abs, name);
        if (!fs.statSync(filePath).isFile()) continue;
        const digest = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
        assert.equal(own.has(digest), false, `El SHA de ${dir}/${name} choca con P05`);
      }
    }
  });

  test('dist/images/page-05 repite esos 2 archivos', () => {
    assert.ok(fs.existsSync(DIST_DIR), 'El directorio dist/ debe existir (ejecutar npm run build antes)');
    assertPage05Tree(path.join(DIST_DIR, PAGE05_DIR));
  });

  test('La página declara picture AVIF + WebP 1200×900 y el selector de condición', () => {
    const src = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/VisualManagementBoard.astro'),
      'utf8'
    );
    assert.match(src, /base="\/images\/page-05\/gv-standup-5s"/);
    assert.match(src, /OpexStudioFrame/);
    assert.match(src, /width=\{1200\}/);
    assert.match(src, /height=\{900\}/);
    assert.match(src, /loading="lazy"/);
    assert.match(src, /id="gv-state-normal"/);
    assert.match(src, /id="gv-state-desvio"/);
    assert.match(src, /id="gv-state-anomalia"/);
    assert.match(src, /data-vm-zone="objetivos"/);
    assert.match(src, /data-vm-zone="seguimiento"/);
    assert.doesNotMatch(src, /is:inline/);
  });
});

describe('15. Ilustraciones de la página 07 (OL-16)', () => {
  const PAGE07_DIR = 'images/page-07';
  const PAGE07_COMMIT = [
    ['kb-cuello-botella.avif', 'c628b2db00a85e0e7d372aba6808f0d3b4080d86ac1726487fb6df763391fe37', 49269],
    ['kb-cuello-botella.webp', '876ebdc6067b03b6b94f1b56a8e1176d85f63ba0a80ad87212fbe1b4ebfe4a00', 61010],
    ['kb-flujo-nivelado.avif', 'b97ac358920894d9583d6e5d3d85ea6fa55795d2da2c2d6858ce15447874f4a9', 41031],
    ['kb-flujo-nivelado.webp', '929f5ee8d673d36d0bf5afd3c74fd1462df9b041eb72a84ae8ceda043c4383fe', 52886],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage07Tree(dir) {
    const names = listFiles(dir);
    assert.deepEqual(names, PAGE07_COMMIT.map(([name]) => name).sort());
    const digests = PAGE07_COMMIT.map(([, sha]) => sha);
    assert.equal(new Set(digests).size, digests.length, 'Los SHA de P07 deben ser únicos entre sí');
    for (const [name, sha, bytes] of PAGE07_COMMIT) {
      const buf = fs.readFileSync(path.join(dir, name));
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      assert.equal(crypto.createHash('sha256').update(buf).digest('hex'), sha);
    }
  }

  test('public/images/page-07 contiene 4 archivos con SHA único frente al resto', () => {
    assertPage07Tree(path.join(ROOT_DIR, 'public', PAGE07_DIR));
    const own = new Set(PAGE07_COMMIT.map(([, sha]) => sha));
    const imagesRoot = path.join(ROOT_DIR, 'public', 'images');
    for (const dir of fs.readdirSync(imagesRoot)) {
      const abs = path.join(imagesRoot, dir);
      if (!fs.statSync(abs).isDirectory() || dir === 'page-07') continue;
      for (const name of fs.readdirSync(abs)) {
        const filePath = path.join(abs, name);
        if (!fs.statSync(filePath).isFile()) continue;
        const digest = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
        assert.equal(own.has(digest), false, `El SHA de ${dir}/${name} choca con P07`);
      }
    }
  });

  test('dist/images/page-07 repite esos 4 archivos', () => {
    assert.ok(fs.existsSync(DIST_DIR));
    assertPage07Tree(path.join(DIST_DIR, PAGE07_DIR));
  });

  test('El simulador declara las dos escenas y conserva WIP = 2 como política base', () => {
    const src = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/KanbanWipSimulator.astro'),
      'utf8'
    );
    assert.match(src, /const WIP_LIMIT = 2;/);
    assert.match(src, /base="\/images\/page-07\/kb-flujo-nivelado"/);
    assert.match(src, /base="\/images\/page-07\/kb-cuello-botella"/);
    assert.match(src, /OpexStudioFrame/);
    assert.match(src, /data-kb-limit="4"/);
    assert.doesNotMatch(src, /is:inline/);
  });
});

describe('16. Ilustraciones de la página 08 (OL-17)', () => {
  const PAGE08_DIR = 'images/page-08';
  const PAGE08_COMMIT = [
    ['kpi-zona-alerta.avif', '04799300d15f9d84d1cee53363c8e5c5a4f11dfc2ab155747dd357c0fe97fe27', 37476],
    ['kpi-zona-alerta.webp', 'a2f451542c5b10cb1e1d4252c64f7666c4a5ef30b9e11d8c47b2caab980ea15c', 47440],
    ['kpi-zona-critica.avif', '0c68fb045a35791783df289e2d3989c8b20c246f40ce959399b39d6770a5746a', 37800],
    ['kpi-zona-critica.webp', 'defe75bb79b02f487ebd9d49973087d487b51cc8b3aa119de04a32c79ca3ba93', 48470],
    ['kpi-zona-meta.avif', '3270f853b8dcf71fb9a59ea941b8ef5e1bd0c7601be80550bd424678fde6b323', 39056],
    ['kpi-zona-meta.webp', 'f4473ff93e158aa876a179bee755f2fca3a2cd4d9ac8c1225437fe0d27fe439e', 52330],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage08Tree(dir) {
    const names = listFiles(dir);
    assert.deepEqual(names, PAGE08_COMMIT.map(([name]) => name).sort());
    const digests = PAGE08_COMMIT.map(([, sha]) => sha);
    assert.equal(new Set(digests).size, digests.length, 'Los SHA de P08 deben ser únicos entre sí');
    for (const [name, sha, bytes] of PAGE08_COMMIT) {
      const buf = fs.readFileSync(path.join(dir, name));
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      assert.equal(crypto.createHash('sha256').update(buf).digest('hex'), sha);
    }
  }

  test('public/images/page-08 contiene 6 archivos con SHA único frente al resto', () => {
    assertPage08Tree(path.join(ROOT_DIR, 'public', PAGE08_DIR));
    const own = new Set(PAGE08_COMMIT.map(([, sha]) => sha));
    const imagesRoot = path.join(ROOT_DIR, 'public', 'images');
    for (const dir of fs.readdirSync(imagesRoot)) {
      const abs = path.join(imagesRoot, dir);
      if (!fs.statSync(abs).isDirectory() || dir === 'page-08') continue;
      for (const name of fs.readdirSync(abs)) {
        const filePath = path.join(abs, name);
        if (!fs.statSync(filePath).isFile()) continue;
        const digest = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
        assert.equal(own.has(digest), false, `El SHA de ${dir}/${name} choca con P08`);
      }
    }
  });

  test('dist/images/page-08 repite esos 6 archivos', () => {
    assert.ok(fs.existsSync(DIST_DIR));
    assertPage08Tree(path.join(DIST_DIR, PAGE08_DIR));
  });

  test('El árbol conserva la base 200/183/192 y declara las tres escenas', () => {
    const src = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/KpiAlignmentTree.astro'),
      'utf8'
    );
    assert.match(src, /min="140"/);
    assert.match(src, /max="200"/);
    assert.match(src, /value="183"/);
    assert.match(src, /id="preset-initial"/);
    assert.match(src, /id="preset-target"/);
    assert.match(src, /id="preset-optimum"/);
    assert.match(src, /viewBox="0 0 920 410"/);
    assert.match(src, /base="\/images\/page-08\/kpi-zona-critica"/);
    assert.match(src, /OpexStudioFrame/);
    assert.match(src, /getKpiZone/);
    assert.doesNotMatch(src, /is:inline/);
    const zones = fs.readFileSync(path.join(ROOT_DIR, 'src/lib/kpiZones.ts'), 'utf8');
    assert.match(zones, /\/images\/page-08\/kpi-zona-alerta\.avif/);
    assert.match(zones, /\/images\/page-08\/kpi-zona-meta\.webp/);
    assert.match(zones, /--status-red/);
    assert.match(zones, /--status-amber/);
    assert.match(zones, /--status-green/);
  });
});

describe('17. Ilustraciones de la página 09', () => {
  const PAGE09_DIR = 'images/page-09';
  const PAGE09_COMMIT = [
    ['kpi-plano-gemba.avif', '7a1569e7ef89c9b77e7fe448164d79262b81051dcff13dbb9739e31b1593559e', 31583],
    ['kpi-plano-gemba.webp', 'eba5f38dbeaae00451a3dae1248861e0820847d5911116d8bfc4e86669a392a6', 41662],
    ['kpi-plano-tablero.avif', '14f3915aed4065e01c706ff73bca1a6583f1412d5b75c54b414697ad7c42b025', 30354],
    ['kpi-plano-tablero.webp', 'f5ad2e7161e83733724eacf4d589f428dfae4ce763ac7979305068fbecfe642d', 41088],
  ];

  function listFiles(dir) {
    assert.ok(fs.existsSync(dir), `Falta el directorio ${dir}`);
    return fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()).sort();
  }

  function assertPage09Tree(dir) {
    const names = listFiles(dir);
    assert.deepEqual(names, PAGE09_COMMIT.map(([name]) => name).sort());
    const digests = PAGE09_COMMIT.map(([, sha]) => sha);
    assert.equal(new Set(digests).size, digests.length, 'Los SHA de P09 deben ser únicos entre sí');
    for (const [name, sha, bytes] of PAGE09_COMMIT) {
      const buf = fs.readFileSync(path.join(dir, name));
      assert.equal(buf.length, bytes, `Tamaño inesperado de ${name}`);
      assert.equal(crypto.createHash('sha256').update(buf).digest('hex'), sha);
    }
  }

  test('public/images/page-09 contiene 4 archivos con SHA único frente al resto', () => {
    assertPage09Tree(path.join(ROOT_DIR, 'public', PAGE09_DIR));
    const own = new Set(PAGE09_COMMIT.map(([, sha]) => sha));
    const imagesRoot = path.join(ROOT_DIR, 'public', 'images');
    for (const dir of fs.readdirSync(imagesRoot)) {
      const abs = path.join(imagesRoot, dir);
      if (!fs.statSync(abs).isDirectory() || dir === 'page-09') continue;
      for (const name of fs.readdirSync(abs)) {
        const filePath = path.join(abs, name);
        if (!fs.statSync(filePath).isFile()) continue;
        const digest = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
        assert.equal(own.has(digest), false, `El SHA de ${dir}/${name} choca con P09`);
      }
    }
  });

  test('dist/images/page-09 repite esos 4 archivos', () => {
    assert.ok(fs.existsSync(DIST_DIR));
    assertPage09Tree(path.join(DIST_DIR, PAGE09_DIR));
  });

  test('El ciclo de cinco etapas sigue intacto y declara los dos planos', () => {
    const src = fs.readFileSync(
      path.join(ROOT_DIR, 'src/components/diagrams/DailyKpiRoutineFlow.astro'),
      'utf8'
    );
    assert.match(src, /viewBox="0 0 820 385"/);
    assert.match(src, /data-dk-stage="observar"/);
    assert.match(src, /data-dk-stage="seguimiento"/);
    assert.match(src, /makeCardDraggable/);
    assert.match(src, /KPI_ZONES/);
    assert.match(src, /base="\/images\/page-09\/kpi-plano-tablero"/);
    assert.match(src, /base="\/images\/page-09\/kpi-plano-gemba"/);
    assert.match(src, /OpexStudioFrame/);
    assert.match(src, /data-dk-zone="critica"/);
    assert.doesNotMatch(src, /is:inline/);
  });
});
