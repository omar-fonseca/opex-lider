import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
];

test.describe('Página 09 — KPI en la gestión diaria', () => {
  test.describe.configure({ timeout: 120_000 });

  for (const viewport of VIEWPORTS) {
    test(`el ciclo y los dos planos caben en ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/kpi-gestion-diaria/', { waitUntil: 'domcontentloaded' });
      await page.locator('#dk-tablero-img').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const img = document.getElementById('dk-tablero-img') as HTMLImageElement | null;
        return Boolean(img && img.naturalWidth > 0);
      });

      const frame = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const svg = document.querySelector('#daily-kpi-workbench svg')!.getBoundingClientRect();
        const planes = document.getElementById('dk-planes')!.getBoundingClientRect();
        const tablero = document.getElementById('dk-card-tablero')!.getBoundingClientRect();
        const gemba = document.getElementById('dk-card-gemba')!.getBoundingClientRect();
        const well = document.querySelector('.dk-plane-well')!.getBoundingClientRect();
        const img = document.getElementById('dk-tablero-img') as HTMLImageElement;
        const onRoute = [...document.querySelectorAll('.svg-node-group.is-on-route')].map((node) => node.getAttribute('data-dk-node'));
        return {
          overflow: document.documentElement.scrollWidth > width + 1,
          cycleBefore: svg.bottom <= planes.top + 1,
          stacked: gemba.top >= tablero.bottom - 1,
          sideBySide: gemba.left >= tablero.right - 2,
          margin: Math.min(tablero.left, width - gemba.right),
          wellHeight: well.height,
          stages: document.querySelectorAll('[data-dk-stage]').length,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          onRoute,
        };
      });
      expect(frame.overflow).toBe(false);
      expect(frame.cycleBefore).toBe(true);
      expect(frame.stages).toBe(5);
      expect(frame.naturalWidth).toBe(1200);
      expect(frame.naturalHeight).toBe(900);
      expect(frame.wellHeight).toBeLessThanOrEqual(390.5);
      expect(frame.onRoute).toEqual(['detectar', 'verificar', 'coordinar', 'seguimiento']);
      if (viewport.width <= 800) expect(frame.stacked).toBe(true);
      if (viewport.width <= 480) expect(frame.margin).toBeGreaterThanOrEqual(10);
      if (viewport.width >= 1200) expect(frame.sideBySide).toBe(true);

      await expect(page.locator('#daily-kpi-workbench')).toHaveAttribute('data-dk-zone', 'critica');
      await expect(page.locator('.interactive-svg')).toHaveAttribute('viewBox', '0 0 820 385');
      await page.locator('[data-dk-zone="meta"]').click();
      await expect(page.locator('#daily-kpi-workbench')).toHaveAttribute('data-dk-zone', 'meta');
      await expect(page.locator('#dk-zone-status')).toContainText('Zona meta');
      await expect(page.locator('#dk-zone-actions')).toContainText('96 %');
      const metaRoute = await page.locator('.svg-node-group.is-on-route').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('data-dk-node')),
      );
      expect(metaRoute).toEqual(['observar', 'seguimiento']);
      await page.locator('[data-dk-zone="alerta"]').click();
      await expect(page.locator('#dk-zone-status')).toContainText('Zona de alerta');
      await expect(page.locator('#dk-gemba-img')).toHaveAttribute('src', /kpi-plano-gemba\.webp/);
      await page.locator('[data-dk-stage="verificar"]').click();
      await expect(page.locator('#dk-inspector')).toBeVisible();
    });
  }
});