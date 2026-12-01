import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
];

test.describe('Página 06 — Kanban concepto', () => {
  test.describe.configure({ timeout: 90_000 });

  for (const viewport of VIEWPORTS) {
    test(`el circuito, el selector y la escena caben en ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/kanban-concepto/', { waitUntil: 'domcontentloaded' });
      await page.locator('#kb-hero-img').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => (document.getElementById('kb-hero-img') as HTMLImageElement).naturalWidth > 0);

      const frame = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const svg = document.querySelector('#kanban-pull-workbench .interactive-svg')!.getBoundingClientRect();
        const well = document.getElementById('kb-hero-well')!.getBoundingClientRect();
        const note = document.getElementById('kb-pull-note')!.textContent || '';
        const img = document.getElementById('kb-hero-img') as HTMLImageElement;
        const card = document.querySelector('.kb-trigger-btn img') as HTMLImageElement;
        return {
          overflow: document.documentElement.scrollWidth > width + 1,
          wellBelow: well.top >= svg.bottom - 1,
          wellWidth: well.width,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          cardWidth: card.naturalWidth,
          cardHeight: card.naturalHeight,
          note,
        };
      });
      expect(frame.overflow).toBe(false);
      expect(frame.wellBelow).toBe(true);
      expect(frame.wellWidth).toBeLessThanOrEqual(900.5);
      expect(frame.naturalWidth).toBe(1200);
      expect(frame.naturalHeight).toBe(900);
      expect(frame.cardWidth).toBe(416);
      expect(frame.cardHeight).toBe(272);

      const pullOn = page.locator('#kb-pull-on');
      const pullOff = page.locator('#kb-pull-off');
      await expect(pullOn).toHaveAttribute('aria-pressed', 'true');
      const box = await pullOn.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await pullOff.click();
      await expect(pullOff).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#kb-pull-note')).not.toHaveText(frame.note);
      await pullOn.click();
      await expect(page.locator('#kb-pull-note')).toHaveText(frame.note);

      const trigger = page.locator('.kb-trigger-btn').first();
      const panel = page.locator('#kb-trigger-panel-consumo');
      await expect(panel).toBeHidden();
      await trigger.click();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(panel).toBeVisible();
      await trigger.click();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
    });
  }
});
