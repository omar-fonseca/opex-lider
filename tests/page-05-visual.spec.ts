import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
];

const ZONES = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'];

test.describe('Página 05 — Gestión visual', () => {
  test.describe.configure({ timeout: 90_000 });

  for (const viewport of VIEWPORTS) {
    test(`la pizarra y la lectura de 5 segundos caben en ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/gestion-visual/', { waitUntil: 'domcontentloaded' });
      await page.locator('#gv-standup-img').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => (document.getElementById('gv-standup-img') as HTMLImageElement).naturalWidth > 0);

      const frame = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const board = document.getElementById('vm-board-frame')!.getBoundingClientRect();
        const standup = document.getElementById('gv-standup')!.getBoundingClientRect();
        const img = document.getElementById('gv-standup-img') as HTMLImageElement;
        const zones = [...document.querySelectorAll('[data-vm-zone]')].map((el) => el.textContent || '');
        return {
          overflow: document.documentElement.scrollWidth > width + 1,
          boardBefore: board.bottom <= standup.top + 1,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          objectFit: getComputedStyle(img).objectFit,
          zones,
        };
      });
      expect(frame.overflow).toBe(false);
      expect(frame.boardBefore).toBe(true);
      expect(frame.naturalWidth).toBe(1200);
      expect(frame.naturalHeight).toBe(900);
      expect(frame.objectFit).toBe('contain');
      for (const zone of ZONES) {
        expect(frame.zones.some((label) => label.includes(zone))).toBe(true);
      }

      const normal = page.locator('#gv-state-normal');
      const desvio = page.locator('#gv-state-desvio');
      const anomalia = page.locator('#gv-state-anomalia');
      const says = page.locator('#gv-says');
      await expect(normal).toHaveAttribute('aria-pressed', 'true');
      const box = await normal.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      const initial = await says.innerText();
      await desvio.click();
      await expect(desvio).toHaveAttribute('aria-pressed', 'true');
      await expect(says).not.toHaveText(initial);
      await expect(page.locator('#gv-look')).toContainText('ámbar');
      await anomalia.click();
      await expect(anomalia).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#gv-do')).toContainText('Z4');
      await normal.click();
      await expect(says).toHaveText(initial);
    });
  }
});
