import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
];

test.describe('Página 07 — Tablero Kanban y flujo', () => {
  test.describe.configure({ timeout: 120_000 });

  for (const viewport of VIEWPORTS) {
    test(`el simulador y las dos escenas caben en ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/kanban-flujo/', { waitUntil: 'domcontentloaded' });
      await page.locator('#kb-flow-nivelado-img').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const img = document.getElementById('kb-flow-nivelado-img') as HTMLImageElement | null;
        return Boolean(img && img.naturalWidth > 0);
      });

      const frame = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const board = document.getElementById('kb-board-surface')!.getBoundingClientRect();
        const compare = document.getElementById('kb-flow-compare')!.getBoundingClientRect();
        const nivelado = document.getElementById('kb-card-nivelado')!.getBoundingClientRect();
        const cuello = document.getElementById('kb-card-cuello')!.getBoundingClientRect();
        const img = document.getElementById('kb-flow-nivelado-img') as HTMLImageElement;
        return {
          overflow: document.documentElement.scrollWidth > width + 1,
          boardBefore: board.bottom <= compare.top + 1,
          stacked: cuello.top >= nivelado.bottom - 1,
          sideBySide: cuello.left >= nivelado.right - 2,
          margin: Math.min(nivelado.left, width - cuello.right),
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        };
      });
      expect(frame.overflow).toBe(false);
      expect(frame.boardBefore).toBe(true);
      expect(frame.naturalWidth).toBe(1200);
      expect(frame.naturalHeight).toBe(900);
      if (viewport.width <= 480) {
        expect(frame.stacked).toBe(true);
        expect(frame.margin).toBeGreaterThanOrEqual(10);
      }
      if (viewport.width >= 1200) {
        expect(frame.sideBySide).toBe(true);
      }

      await expect(page.locator('#kb-card-nivelado')).toHaveClass(/is-active/);
      await page.locator('[data-kb-limit="1"]').click();
      await expect(page.locator('[data-kb-limit="1"]')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#telemetry-wip-badge')).toContainText('/ 1');
      await page.locator('#btn-start-lot').click();
      await expect(page.locator('#kb-card-cuello')).toHaveClass(/is-active/);
      await expect(page.locator('#kb-flow-status')).toContainText('cuello de botella');
      await page.locator('#btn-finish-lot').click();
      await expect(page.locator('#kb-card-nivelado')).toHaveClass(/is-active/);
      await page.locator('[data-kb-limit="2"]').click();
      await expect(page.locator('#col-wip-tag')).toContainText('/ 2');
    });
  }
});
