import { test, expect } from '@playwright/test';
test('public request flows into CRM, survives reload, and resets', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/demo');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Mai mult soare.');
  await page.screenshot({ path: `reports/${info.project.name}-website.png`, fullPage: true });
  await page.getByLabel('Nume', { exact: true }).fill('Client Prezentare');
  await page.getByLabel('Telefon', { exact: true }).fill('0700000000');
  await page.getByLabel('Localitate', { exact: true }).fill('Brașov');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Solicită o evaluare demo' }).click();
  await page.getByRole('link', { name: /Vezi cererea în CRM/ }).click();
  await page.getByRole('button', { name: /Client Prezentare/ }).click();
  await page.getByRole('combobox', { name: 'Stadiu', exact: true }).selectOption('Evaluare');
  await page.getByLabel('Adaugă o notiță').fill('Vizită tehnică marți.');
  await page.getByRole('button', { name: 'Salvează notița' }).click();
  await page.getByRole('button', { name: 'Închide', exact: true }).click();
  await page.reload();
  await page.getByLabel('Caută cereri').fill('Client Prezentare');
  await page.getByRole('button', { name: /Client Prezentare/ }).click();
  await expect(page.getByRole('combobox', { name: 'Stadiu', exact: true })).toHaveValue('Evaluare');
  await expect(page.getByText('Vizită tehnică marți.')).toBeVisible();
  await page.getByRole('button', { name: 'Închide', exact: true }).click();
  await page.goto('/admin');
  await page.screenshot({ path: `reports/${info.project.name}-dashboard.png`, fullPage: true });
  if (info.project.name === 'mobile')
    await page.getByRole('button', { name: 'Meniu administrare' }).click();
  await page.getByRole('button', { name: 'Resetează demo-ul' }).click();
  await page.getByRole('button', { name: 'Resetează toate datele' }).click();
  await page.goto('/admin/leads');
  await page.getByLabel('Caută cereri').fill('Client Prezentare');
  await expect(page.getByText(/Nicio cerere găsită/)).toBeVisible();
  expect(errors).toEqual([]);
});
test('quote to installation and CMS publication', async ({ page }, info) => {
  await page.goto('/admin/offers');
  await page.getByRole('button', { name: 'Ofertă nouă' }).click();
  await page.getByRole('combobox', { name: 'Client', exact: true }).selectOption('l1');
  await page.getByLabel('Soluție propusă').fill('Sistem demo 10 kWp');
  await page.getByRole('button', { name: 'Creează oferta' }).click();
  await page.getByRole('button', { name: 'Simulează trimiterea' }).click();
  await page.getByRole('button', { name: 'Simulează acceptarea' }).click();
  await expect(page.getByText('Lucrare creată în Instalări')).toBeVisible();
  await page.getByRole('button', { name: 'Închide', exact: true }).click();
  await page.goto('/admin/jobs');
  await page.getByRole('button', { name: /Andrei Popescu/ }).click();
  await page.getByLabel('Data instalării').fill('2027-01-15');
  await page
    .getByRole('combobox', { name: 'Echipă', exact: true })
    .selectOption('Echipa 01 · Alex & Vlad');
  await page
    .getByRole('combobox', { name: 'Stadiul lucrării', exact: true })
    .selectOption('Programată');
  await page.getByRole('button', { name: 'Închide', exact: true }).click();
  await expect(page.getByRole('button', { name: /Andrei Popescu/ })).toContainText('Programată');
  await page.goto('/admin/cms');
  await page.getByLabel('Titlu principal').fill('Energie pentru casa ta.');
  await page.getByRole('link', { name: 'Vezi site-ul', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).not.toContainText(
    'Energie pentru casa ta.',
  );
  await page.goto('/admin/cms');
  await page.getByRole('button', { name: 'Publică modificările' }).click();
  await page.getByRole('link', { name: 'Vezi site-ul', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Energie pentru casa ta.');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Energie pentru casa ta.');
  await page.goto('/admin/cms');
  await page.screenshot({ path: `reports/${info.project.name}-cms.png`, fullPage: true });
});
test('all routes are responsive and direct links load', async ({ page }, info) => {
  for (const route of [
    '/',
    '/demo',
    '/admin',
    '/admin/leads',
    '/admin/offers',
    '/admin/jobs',
    '/admin/calendar',
    '/admin/cms',
    '/admin/assistant',
  ]) {
    await page.goto(route);
    await expect(page.locator('h1')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1,
    );
    expect(overflow, `${route} has viewport overflow`).toBe(false);
  }
  if (info.project.name === 'mobile') {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const route of [
      '/',
      '/demo',
      '/admin',
      '/admin/leads',
      '/admin/offers',
      '/admin/jobs',
      '/admin/calendar',
      '/admin/cms',
      '/admin/assistant',
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
        `320px overflow ${route}`,
      ).toBe(false);
    }
  }
});
