import { expect, test } from '@playwright/test';

const TITLES = [
  'Entrada: condiciones para iniciar bien',
  'Actividades: secuencia organizada de trabajo',
  'Transformación: el momento donde nace el valor',
  'Salida: entrega verificable para quien sigue',
  'Retroalimentación: el circuito que evita repetir errores',
];

test.describe('Página 04 — modo presentación', () => {
  test('entra, recorre las 5 etapas, Escape sale y el mapa sigue usable', async ({ page }) => {
    await page.goto('/anatomia-proceso/');
    const workbench = page.locator('#process-anatomy-workbench');
    await expect(workbench).toHaveAttribute('data-initialized', 'true');
    await expect(page.locator('#pa-main-svg')).toHaveAttribute('viewBox', '0 0 820 452');
    await expect(page.locator('#pa-inspector')).toBeHidden();

    await page.locator('#pa-present-btn').click();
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
});
