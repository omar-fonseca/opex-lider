import { expect, test } from '@playwright/test';

const TITLES = [
  'Entrada: condiciones para iniciar bien',
  'Actividades: secuencia organizada de trabajo',
  'Transformación: el momento donde nace el valor',
  'Salida: entrega verificable para quien sigue',
  'Retroalimentación: el circuito que evita repetir errores',
];

async function waitForPresentationSettled(page: import('@playwright/test').Page) {
  await page.waitForFunction(() => {
    const overlay = document.getElementById('process-anatomy-workbench');
    if (!overlay || overlay.getAttribute('data-presentation-mode') !== 'true') return false;
    const opacity = Number.parseFloat(getComputedStyle(overlay).opacity);
    if (opacity < 1) return false;
    return overlay.getAnimations().every((animation) => {
      return animation.playState === 'finished' || animation.playState === 'idle';
    });
  });
}

async function expectOverlayOwns(page: import('@playwright/test').Page, selector: string) {
  const box = await page.locator(selector).boundingBox();
  expect(box).toBeTruthy();
  const point = { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
  const owner = await page.evaluate(({ x, y }) => {
    const hit = document.elementFromPoint(x, y);
    const overlay = document.getElementById('process-anatomy-workbench');
    const blocked = hit?.closest('.reader-topbar, .book-nav, .editorial-heading, .editorial-copy-grid, #p04-heading');
    return {
      inside: Boolean(hit && overlay?.contains(hit)),
      blocked: Boolean(blocked),
    };
  }, point);
  expect(owner.inside).toBe(true);
  expect(owner.blocked).toBe(false);
}

async function expectFullTeleprompterPhoto(page: import('@playwright/test').Page) {
  const viewport = page.viewportSize();
  expect(viewport).toBeTruthy();
  const photo = page.locator('#pa-pres-img');
  await expect(photo).toBeVisible();
  const metrics = await photo.evaluate((img: HTMLImageElement) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    clientWidth: img.clientWidth,
    clientHeight: img.clientHeight,
    objectFit: getComputedStyle(img).objectFit,
  }));
  expect(metrics.complete).toBe(true);
  expect(metrics.naturalWidth).toBeGreaterThan(0);
  expect(metrics.objectFit).toBe('contain');
  const naturalRatio = metrics.naturalWidth / metrics.naturalHeight;
  const shownRatio = metrics.clientWidth / metrics.clientHeight;
  expect(naturalRatio).toBeGreaterThan(1.3);
  expect(naturalRatio).toBeLessThan(1.38);
  expect(Math.abs(shownRatio - naturalRatio)).toBeLessThan(0.04);
  const box = await photo.boundingBox();
  expect(box).toBeTruthy();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual((viewport?.width ?? 0) + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual((viewport?.height ?? 0) + 1);
}

test.describe('Página 04 — modo presentación', () => {
  test('entra, recorre las 5 etapas, Escape sale y el mapa sigue usable', async ({ page }) => {
    await page.goto('/anatomia-proceso/');
    const workbench = page.locator('#process-anatomy-workbench');
    await expect(workbench).toHaveAttribute('data-initialized', 'true');
    await expect(page.locator('#pa-main-svg')).toHaveAttribute('viewBox', '0 0 820 452');
    await expect(page.locator('#pa-inspector')).toBeHidden();

    await page.locator('#pa-present-btn').click();
    await waitForPresentationSettled(page);
    await expect(workbench).toHaveAttribute('data-presentation-mode', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-presentation-active', 'true');
    await expect(page.locator('#pa-pres-teleprompter')).toBeVisible();
    await expect(page.locator('#pa-pres-title')).toHaveText(TITLES[0]);
    await expect(page.locator('#pa-pres-img')).toHaveAttribute('src', /pa-entrada\.webp/);

    for (let step = 1; step < TITLES.length; step += 1) {
      await page.locator('#pa-pres-next-btn').click();
      await expect(page.locator('#pa-pres-title')).toHaveText(TITLES[step]);
    }

    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/anatomia-proceso/);
    await expect(page.locator('#pa-pres-title')).toHaveText(TITLES[0]);

    await page.keyboard.press('Escape');
    await expect(workbench).not.toHaveAttribute('data-presentation-mode');
    await expect(page.locator('html')).not.toHaveAttribute('data-presentation-active');
    await expect(page.locator('#pa-pres-teleprompter')).toBeHidden();

    await page.locator('#pa-sequence-btn').click();
    await expect(workbench).toHaveAttribute('data-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(workbench).toHaveAttribute('data-expanded', 'false');
    await expect(workbench).toHaveAttribute('data-initialized', 'true');
  });

  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 390, height: 844 },
  ]) {
    test(`el overlay tapa la página y la foto cabe en ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/anatomia-proceso/');
      await page.locator('#pa-present-btn').click();
      await waitForPresentationSettled(page);
      await expectOverlayOwns(page, '#pa-main-svg');
      await expectOverlayOwns(page, '#pa-pres-img');
      await expectOverlayOwns(page, '#pa-pres-header');
      await expectFullTeleprompterPhoto(page);
      const shellHit = await page.evaluate(() => {
        const shell = document.getElementById('app-shell');
        return shell?.getAttribute('aria-hidden') === 'true' && shell.hasAttribute('inert');
      });
      expect(shellHit).toBe(true);
    });
  }
});
