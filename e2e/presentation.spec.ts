import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });
test('commercial presentation has an interactive product journey without changing CRM data', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page).toHaveTitle('Helio — De la primul interes, până la ultimul panou');
  await expect(page.locator('h1')).toContainText('De la primul');
  const before = await page.evaluate(() => localStorage.getItem('helio-demo-v1'));
  await page.screenshot({ path: `reports/${info.project.name}-presentation-hero.png` });
  await page.getByRole('link', { name: 'Descoperă platforma', exact: true }).click();
  await page.getByRole('button', { name: 'Simulează cererea', exact: true }).click();
  await expect(page.getByRole('button', { name: '02 Organizezi', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.pitch-client-preview')).toContainText('Ana Demo');
  await page.getByRole('button', { name: 'Continuă la ofertă', exact: true }).click();
  await expect(page.locator('.pitch-offer-preview')).toContainText('32.000');
  await page.getByRole('button', { name: 'Simulează acceptarea', exact: true }).click();
  await page.getByRole('button', { name: 'Montaj și verificări', exact: true }).click();
  await page.getByRole('button', { name: 'Documente de predare', exact: true }).click();
  await expect(page.locator('.pitch-job-result')).toContainText('Toți pașii sunt bifați');
  await page.getByRole('button', { name: 'Montaj și verificări', exact: true }).click();
  await expect(page.locator('.pitch-job-meta')).toContainText('3/4');
  await page.getByRole('button', { name: '05 Actualizezi', exact: true }).click();
  await expect(page.locator('.pitch-cms-preview')).toContainText('Ciornă salvată');
  await page.getByRole('button', { name: '03 Ofertezi', exact: true }).click();
  await page
    .locator('.pitch-journey')
    .screenshot({ path: `reports/${info.project.name}-presentation-journey.png` });
  expect(await page.evaluate(() => localStorage.getItem('helio-demo-v1'))).toBe(before);
  expect(errors).toEqual([]);
});

test('commercial CTAs launch the corresponding real tours and restore the presentation', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  const before = await page.evaluate(() => localStorage.getItem('helio-demo-v1'));
  await page.getByRole('button', { name: 'Vezi cum funcționează', exact: true }).click();
  await expect(page).toHaveURL(/\/demo/);
  await page.clock.runFor(13000);
  await expect(page.locator('.tour-layer')).toHaveAttribute('data-phase', 'result');
  await page.getByRole('button', { name: 'Oprește demonstrația' }).click();
  await expect(page.locator('.pitch-hero')).toBeVisible();
  await page.getByRole('link', { name: 'Descoperă platforma', exact: true }).click();
  await page.getByRole('button', { name: '05 Actualizezi', exact: true }).click();
  await page.getByRole('button', { name: 'Vezi demonstrația', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/cms/);
  await page.clock.runFor(13000);
  await expect(page.locator('.tour-layer')).toHaveAttribute('data-phase', 'result');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/#in-actiune$/);
  expect(await page.evaluate(() => localStorage.getItem('helio-demo-v1'))).toBe(before);
});

test('assistant presentation explains scenarios and starts the selected tour', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#asistent');
  const teaser = page.locator('.pitch-assist-widget');
  await teaser.getByRole('button', { name: 'Pregătește un follow-up.', exact: true }).click();
  await expect(teaser.locator('.pitch-assist-reply')).toContainText('Niciun email nu este trimis');
  await expect(teaser.locator('.pitch-assist-sources')).toContainText('Fișă client');
  await teaser.getByRole('button', { name: 'O idee pentru website?', exact: true }).click();
  await expect(teaser.locator('.pitch-assist-reply')).toContainText('ciorna CMS');
  await teaser.getByRole('button', { name: 'Urmărește acest scenariu', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/assistant/);
  await page.clock.runFor(13000);
  await expect(page.locator('.tour-layer')).toHaveAttribute('data-phase', 'result');
  await page.getByRole('button', { name: 'Oprește demonstrația' }).click();
  await expect(page).toHaveURL(/\/#asistent$/);
});

test('commercial navigation, FAQ and product links remain usable on small screens', async ({
  page,
}, info) => {
  await page.goto('/');
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Meniul prezentării' }).click();
    await expect(page.getByRole('button', { name: 'Meniul prezentării' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  }
  await page
    .getByRole('navigation', { name: 'Prezentare comercială' })
    .getByRole('link', { name: 'Întrebări', exact: true })
    .click();
  const faq = page
    .locator('.pitch-faq details')
    .filter({ hasText: 'Este deja un sistem de producție?' });
  await faq.locator('summary').click();
  await expect(faq.locator('p')).toBeVisible();
  await expect(faq.locator('p')).toContainText('demonstrație frontend');
  await page.getByRole('link', { name: 'Website demo', exact: true }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.locator('.hero-copy h1')).toContainText('Mai mult soare.');
  await page.locator('.site-footer').getByRole('link', { name: 'Prezentarea platformei' }).click();
  await expect(page.locator('.pitch-hero')).toBeVisible();
  await page.getByRole('link', { name: 'Workspace', exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page
    .locator('.admin-footer')
    .getByRole('link', { name: /Prezentarea platformei/ })
    .click();
  await expect(page.locator('.pitch-hero')).toBeVisible();
});

test('commercial layout fits all supported viewports and respects reduced motion', async ({
  page,
}, info) => {
  await page.goto('/');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      `${width}px document overflow`,
    ).toBe(true);
    const hero = await page
      .getByRole('button', { name: 'Vezi cum funcționează', exact: true })
      .boundingBox();
    expect(hero!.x).toBeGreaterThanOrEqual(0);
    expect(hero!.x + hero!.width).toBeLessThanOrEqual(width);
    await page.getByRole('button', { name: '05 Actualizezi', exact: true }).click();
    await expect(page.locator('.pitch-cms-preview')).toBeVisible();
  }
  expect(
    await page.locator('.pitch-signal').evaluate((el) => getComputedStyle(el).animationName),
  ).toBe('none');
  await page.setViewportSize(
    info.project.name === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 1000 },
  );
  await page.goto('/');
  await page.screenshot({
    path: `reports/${info.project.name}-presentation-full.png`,
    fullPage: true,
  });
});
