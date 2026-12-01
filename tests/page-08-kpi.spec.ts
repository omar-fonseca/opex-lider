import { expect, test, type Page } from '@playwright/test';

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
];

async function setOrders(page: Page, value: number) {
  await page.locator('#otif-compliant-slider').evaluate((el, next) => {
    const input = el as HTMLInputElement;
    input.value = String(next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

test.describe('Página 08 — KPI y zonas del Gemba', () => {
  test.describe.configure({ timeout: 120_000 });

  for (const viewport of VIEWPORTS) {
    test(`el simulador, el árbol y la tarjeta caben en ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/kpi-concepto/', { waitUntil: 'domcontentloaded' });
      await page.locator('#kpi-gemba-img').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const img = document.getElementById('kpi-gemba-img') as HTMLImageElement | null;
        return Boolean(img && img.naturalWidth > 0);
      });

      const frame = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const slider = document.getElementById('kpi-slider-rail')!.getBoundingClientRect();
        const gemba = document.getElementById('kpi-gemba')!.getBoundingClientRect();
        const card = document.getElementById('kpi-gemba-card')!.getBoundingClientRect();
        const well = document.querySelector('.kpi-gemba-well')!.getBoundingClientRect();
        const copy = document.querySelector('.kpi-gemba-copy')!.getBoundingClientRect();
        const tree = document.getElementById('kpi-canvas-wrap')!.getBoundingClientRect();
        const img = document.getElementById('kpi-gemba-img') as HTMLImageElement;
        const rail = getComputedStyle(document.getElementById('kpi-slider-rail')!);
        return {
          overflow: document.documentElement.scrollWidth > width + 1,
          sliderBefore: slider.bottom <= gemba.top + 1,
          treeAfter: tree.top >= gemba.bottom - 1,
          stacked: copy.top >= well.bottom - 1,
          sideBySide: copy.left >= well.right - 2,
          margin: Math.min(card.left, width - card.right),
          nodes: document.querySelectorAll('[data-kpi-node]').length,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          redEnd: rail.getPropertyValue('--kpi-red-end').trim(),
          amberEnd: rail.getPropertyValue('--kpi-amber-end').trim(),
        };
      });
      expect(frame.overflow).toBe(false);
      expect(frame.sliderBefore).toBe(true);
      expect(frame.treeAfter).toBe(true);
      expect(frame.nodes).toBe(5);
      expect(frame.naturalWidth).toBe(1200);
      expect(frame.naturalHeight).toBe(900);
      expect(frame.redEnd).toBe('73.3333%');
      expect(frame.amberEnd).toBe('86.6667%');
      if (viewport.width <= 800) expect(frame.stacked).toBe(true);
      if (viewport.width <= 480) expect(frame.margin).toBeGreaterThanOrEqual(10);
      if (viewport.width >= 1200) expect(frame.sideBySide).toBe(true);

      await expect(page.locator('#kpi-gemba-card')).toHaveAttribute('data-zone', 'critica');
      await expect(page.locator('#otif-percent-display')).toHaveText('91,5 %');
      await page.locator('#preset-target').click();
      await expect(page.locator('#kpi-gemba-card')).toHaveAttribute('data-zone', 'meta');
      await expect(page.locator('#otif-percent-display')).toHaveText('96,0 %');
      await expect(page.locator('#kpi-gemba-status')).toContainText('Zona meta');
      await expect(page.locator('#kpi-gemba-img')).toHaveAttribute('src', /kpi-zona-meta\.webp/);
      await page.locator('#preset-optimum').click();
      await expect(page.locator('#slider-counter-display')).toHaveText('200 / 200');
      await setOrders(page, 184);
      await expect(page.locator('#kpi-gemba-card')).toHaveAttribute('data-zone', 'alerta');
      await expect(page.locator('#kpi-gemba-img')).toHaveAttribute('src', /kpi-zona-alerta\.webp/);
      await setOrders(page, 191);
      await expect(page.locator('#kpi-gemba-card')).toHaveAttribute('data-zone', 'alerta');
      await page.locator('#preset-initial').click();
      await expect(page.locator('#kpi-gemba-card')).toHaveAttribute('data-zone', 'critica');
      await expect(page.locator('#kpi-gemba-img')).toHaveAttribute('src', /kpi-zona-critica\.webp/);
      await expect(page.locator('.kpi-hero-svg')).toHaveAttribute('viewBox', '0 0 920 410');
    });
  }
});