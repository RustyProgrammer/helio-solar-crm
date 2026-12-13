import { test, expect, type Page } from '@playwright/test';
import { createWorkflows } from '../src/features/walkthrough/catalog';

test.use({ reducedMotion: 'reduce' });
const key = 'helio-demo-v1';
async function openTour(page: Page, id: string) {
  await page.getByRole('button', { name: 'Demo', exact: true }).click();
  await page.locator(`[data-workflow="${id}"]`).click();
  await expect(page.getByRole('region', { name: 'Demonstrație ghidată' })).toBeVisible();
}
async function advanceTime(page: Page) {
  await page.clock.runFor(13000);
  await expect(page.locator('.tour-layer')).not.toHaveAttribute('data-phase', 'error');
}
for (const workflow of createWorkflows()) {
  test(`guided workflow: ${workflow.id}`, async ({ page }, info) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.clock.install();
    await page.goto(workflow.route);
    const before = await page.evaluate((k) => localStorage.getItem(k), key);
    await openTour(page, workflow.id);
    for (let index = 0; index < workflow.steps.length; index++) {
      await advanceTime(page);
      const phase = await page.locator('.tour-layer').getAttribute('data-phase');
      expect(phase, `${workflow.id} step ${index + 1}: ${workflow.steps[index].title}`).toBe(
        index === workflow.steps.length - 1 ? 'complete' : 'result',
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      const panel = await page.locator('[data-tour-panel]').boundingBox();
      expect(panel).not.toBeNull();
      expect(panel!.y).toBeGreaterThanOrEqual(0);
      expect(panel!.y + panel!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
      expect(
        await page.evaluate((k) => localStorage.getItem(k), key),
        'script must not write persisted data',
      ).toBe(before);
      if (index < workflow.steps.length - 1)
        await page.getByRole('button', { name: 'Pasul următor', exact: true }).click();
    }
    if (workflow.id === 'full-workflow')
      await page.screenshot({ path: `reports/${info.project.name}-guided-complete.png` });
    await page.getByRole('button', { name: 'Înapoi la explorare' }).click();
    await expect(page.locator('.tour-layer')).toHaveCount(0);
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(before);
    expect(errors).toEqual([]);
  });
}
test('pause, cancel during typing, restart and reload keep visitor data', async ({ page }) => {
  await page.clock.install();
  await page.goto('/admin/cms');
  await page.getByLabel('Titlu principal').fill('Titlul meu păstrat');
  const before = await page.evaluate((k) => localStorage.getItem(k), key);
  await openTour(page, 'cms-home');
  await page.getByRole('button', { name: 'Pune demonstrația pe pauză' }).click();
  await page.clock.runFor(15000);
  await expect(page.locator('.tour-layer')).not.toHaveAttribute('data-phase', 'result');
  await page.getByRole('button', { name: 'Continuă demonstrația' }).click();
  await advanceTime(page);
  await page.getByRole('button', { name: 'Pasul următor', exact: true }).click();
  await page.clock.runFor(2900);
  await page.getByRole('button', { name: 'Oprește demonstrația' }).click();
  await page.clock.runFor(20000);
  await expect(page.getByLabel('Titlu principal')).toHaveValue('Titlul meu păstrat');
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(before);
  await openTour(page, 'cms-home');
  await advanceTime(page);
  await page.getByRole('button', { name: 'Reia demonstrația', exact: true }).click();
  await advanceTime(page);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  await page.reload();
  await expect(page.locator('.tour-layer')).toHaveCount(0);
  await expect(page.getByLabel('Titlu principal')).toHaveValue('Titlul meu păstrat');
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(before);
});
test('automatic playback completes and Escape exits a native dialog', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await openTour(page, 'cms-discard');
  await page.getByLabel('Redare automată').check();
  await page.clock.runFor(70000);
  await expect(page.locator('.tour-layer')).toHaveAttribute('data-phase', 'complete');
  await page.getByRole('button', { name: 'Înapoi la explorare' }).click();
  await openTour(page, 'offer-document');
  await advanceTime(page);
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.tour-layer')).toHaveCount(0);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('keyboard controls remain reachable after visible typing in a dialog', async ({
  page,
}, info) => {
  await page.clock.install();
  await page.goto('/admin/leads');
  await openTour(page, 'lead-management');
  await advanceTime(page);
  await page.getByRole('button', { name: 'Pasul următor', exact: true }).click();
  await advanceTime(page);
  await expect(page.getByLabel('Nume', { exact: true })).toHaveValue('Roxana Demo');
  await page.screenshot({ path: `reports/${info.project.name}-guided-typing.png` });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Oprește demonstrația' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Reia demonstrația' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Oprește demonstrația' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.tour-layer')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Demo', exact: true })).toBeFocused();
});
