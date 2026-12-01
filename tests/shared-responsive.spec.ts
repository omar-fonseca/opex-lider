import { expect, test } from '@playwright/test';

const PAGES = ['/', '/introduccion/', '/sistema/', '/lider-proceso/', '/anatomia-proceso/', '/gestion-visual/', '/kanban-concepto/', '/kanban-flujo/', '/kpi-concepto/', '/kpi-gestion-diaria/'];

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
];

async function expectFrameIntact(page: import('@playwright/test').Page, label: string) {
  const report = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const offenders: string[] = [];
    if (document.documentElement.scrollWidth > width + 1) {
      offenders.push(`documento ${document.documentElement.scrollWidth}>${width}`);
    }
    const nodes = document.querySelectorAll('h1, h2, h3, p, button, a, li, label');
    for (const el of nodes) {
      if (!(el instanceof HTMLElement)) continue;
      if (el.closest('[aria-hidden="true"], [hidden]')) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) continue;
      if (box.right > width + 2 || box.left < -2) {
        offenders.push(`${el.tagName.toLowerCase()} fuera del marco`);
      }
      const clips = style.overflowX === 'hidden' || style.overflowX === 'clip';
      if (clips && el.childElementCount === 0 && el.scrollWidth > el.clientWidth + 4) {
        offenders.push(`texto cortado: ${(el.textContent || '').trim().slice(0, 42)}`);
      }
      if (offenders.length > 6) break;
    }
    return offenders;
  });
  expect(report, `${label}: ${report.join(' | ')}`).toEqual([]);
}

test.describe('Base responsive compartida', () => {
  test.describe.configure({ timeout: 120_000 });

  for (const viewport of VIEWPORTS) {
    test(`el marco aguanta ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      for (const path of PAGES) {
        await page.goto(path, { waitUntil: 'networkidle' });
        await expectFrameIntact(page, `${path} ${viewport.width}`);
      }
    });
  }

  test('la presentación de P04 cabe, se lee y responde al control remoto', async ({ page }) => {
    test.setTimeout(120_000);
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      await page.goto('/anatomia-proceso/', { waitUntil: 'networkidle' });
      await page.locator('#pa-present-btn').click();
      await expect(page.locator('#process-anatomy-workbench')).toHaveAttribute('data-presentation-mode', 'true');
      await expect(page.locator('html')).toHaveAttribute('data-presentation-active', 'true');
      const stageTransform = await page.locator('.page-stage').evaluate((el) => getComputedStyle(el).transform);
      expect(stageTransform === 'none' || stageTransform === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
      await expectFrameIntact(page, `presentación ${viewport.width}`);

      const type = await page.locator('#pa-pres-summary').evaluate((el) => {
        const fontSize = parseFloat(getComputedStyle(el).fontSize);
        const hero = document.querySelector('#pa-pres-hero');
        const heroWidth = hero ? hero.getBoundingClientRect().width : 0;
        return { fontSize, heroWidth };
      });
      expect(type.heroWidth).toBeLessThanOrEqual(900.5);
      if (viewport.width >= 1920 && viewport.height >= 1080) {
        expect(type.fontSize).toBeGreaterThanOrEqual(24);
      }

      if (viewport.width <= 480) {
        const target = await page.locator('#pa-pres-next-btn').evaluate((el) => {
          const box = el.getBoundingClientRect();
          return { width: box.width, height: box.height };
        });
        expect(target.width).toBeGreaterThanOrEqual(44);
        expect(target.height).toBeGreaterThanOrEqual(44);
      }

      const before = await page.locator('#pa-pres-title').innerText();
      await page.keyboard.press('PageDown');
      await expect(page.locator('#pa-pres-title')).not.toHaveText(before);
      await page.keyboard.press('PageUp');
      await expect(page.locator('#pa-pres-title')).toHaveText(before);
      await page.keyboard.press('Escape');
      await expect(page.locator('html')).not.toHaveAttribute('data-presentation-active');
    }
  });

  test('P01 separa el título, deja el pozo bajo las cartas y no lo inclina sin puntero fino', async ({ page, browser }) => {
    test.setTimeout(120_000);
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      await page.goto('/introduccion/', { waitUntil: 'domcontentloaded' });
      await page.locator('#intro-hero-img').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => (document.getElementById('intro-hero-img') as HTMLImageElement).naturalWidth > 0);
      await expectFrameIntact(page, `P01 ${viewport.width}`);
      const place = await page.evaluate(() => {
        const heading = document.querySelector('.editorial-heading')!.getBoundingClientRect();
        const tabs = document.querySelector('.intro-deck-header-bar')!.getBoundingClientRect();
        const deck = document.getElementById('intro-cards-workbench')!.getBoundingClientRect();
        const well = document.getElementById('intro-hero-stage')!.getBoundingClientRect();
        const caso = document.querySelector('.practical-example')!.getBoundingClientRect();
        const img = document.getElementById('intro-hero-img') as HTMLImageElement;
        return {
          gap: tabs.top - heading.bottom,
          wellTop: well.top,
          deckBottom: deck.bottom,
          casoTop: caso.top,
          wellBottom: well.bottom,
          wellWidth: well.width,
          deckWidth: deck.width,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          objectFit: getComputedStyle(img).objectFit,
          viewport: window.innerWidth,
        };
      });
      expect(place.gap).toBeGreaterThanOrEqual(8);
      expect(place.wellTop).toBeGreaterThanOrEqual(place.deckBottom - 1);
      expect(place.casoTop).toBeGreaterThanOrEqual(place.wellBottom - 1);
      expect(place.wellWidth).toBeLessThanOrEqual(900.5);
      expect(Math.abs(place.wellWidth - Math.min(place.deckWidth, 900))).toBeLessThan(28);
      expect(place.objectFit).toBe('contain');
      if (place.naturalWidth > 0) {
        expect(place.naturalWidth).toBe(1200);
        expect(place.naturalHeight).toBe(900);
      }
    }

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/introduccion/', { waitUntil: 'domcontentloaded' });
    const still = await page.locator('#intro-hero-tilt').evaluate((el) => getComputedStyle(el).transform);
    expect(still === 'none' || still === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);

    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    const coarse = await context.newPage();
    await coarse.goto('http://127.0.0.1:4321/introduccion/', { waitUntil: 'domcontentloaded' });
    const coarseTilt = await coarse.locator('#intro-hero-tilt').evaluate((el) => {
      const style = getComputedStyle(el);
      return { transform: style.transform, coarse: window.matchMedia('(pointer: coarse)').matches };
    });
    expect(coarseTilt.coarse).toBe(true);
    expect(coarseTilt.transform === 'none' || coarseTilt.transform === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
    await context.close();
  });
});
