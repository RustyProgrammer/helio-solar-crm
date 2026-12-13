import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('helio-demo-v1')!));
async function ask(page: Page, prompt: string) {
  const before = await page.locator('.assistant-answer').count();
  await page.getByLabel('Mesaj pentru asistent').fill(prompt);
  await page.getByRole('button', { name: 'Trimite mesajul' }).click();
  await expect(page.locator('.assistant-answer')).toHaveCount(before + 1);
  return page.locator('.assistant-message').nth(before);
}

test('assistant uses client sources, accepts free text and makes no AI requests', async ({
  page,
}) => {
  const apiRequests: string[] = [];
  page.on('request', (r) => {
    if (['fetch', 'xhr'].includes(r.resourceType())) apiRequests.push(r.url());
  });
  await page.goto('/admin/assistant');
  const before = await saved(page);
  const reply = await ask(page, 'Rezumă fișa lui Mihai Dobre');
  await expect(reply).toContainText('Fișa clientului · Mihai Dobre');
  await reply.locator('summary').click();
  await expect(reply.locator('.assistant-source-list')).toContainText('Ofertă · OF-001');
  await expect(reply.locator('.assistant-source-list')).not.toContainText('Elena Ionescu');
  const unsupported = await ask(page, 'Care va fi vremea mâine?');
  await expect(unsupported).toContainText('nu este conectat la un model AI');
  await expect(unsupported.locator('.assistant-action-preview')).toHaveCount(0);
  expect(await saved(page)).toEqual(before);
  expect(apiRequests).toEqual([]);
});

test('assistant action requires confirmation, supports cancellation and prevents duplicate tasks', async ({
  page,
}) => {
  await page.goto('/admin/assistant');
  const before = await saved(page);
  await page.getByLabel('Client pentru asistent').selectOption('l2');
  let reply = await ask(page, 'Pregătește un follow-up pentru clientul selectat.');
  await expect(reply).toContainText('Follow-up pentru Elena Ionescu');
  expect((await saved(page)).tasks).toHaveLength(before.tasks.length);
  await reply.getByRole('button', { name: 'Renunță la propunere' }).click();
  expect(await saved(page)).toEqual(before);
  reply = await ask(page, 'Pregătește un follow-up pentru clientul selectat.');
  await reply.getByRole('button', { name: 'Confirmă sarcina' }).click();
  await expect(reply).toContainText('Sarcină creată în calendar');
  expect((await saved(page)).tasks).toHaveLength(before.tasks.length + 1);
  const duplicate = await ask(page, 'Pregătește un follow-up pentru clientul selectat.');
  await duplicate.getByRole('button', { name: 'Confirmă sarcina' }).click();
  await expect(duplicate.getByRole('alert')).toContainText('Nu am creat un duplicat');
  expect((await saved(page)).tasks).toHaveLength(before.tasks.length + 1);
  await reply.getByRole('link', { name: 'Vezi sarcina în calendar' }).click();
  await expect(
    page.locator('.task-row').filter({ hasText: 'Follow-up · Elena Ionescu' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.locator('.task-row').filter({ hasText: 'Follow-up · Elena Ionescu' }),
  ).toBeVisible();
});

test('assistant CMS entry is contextual and applies a draft without publishing', async ({
  page,
}, info) => {
  await page.goto('/admin/cms');
  const before = await saved(page);
  await page.getByRole('link', { name: 'Deschide asistentul AI demo' }).click();
  await expect(page.getByLabel('Mesaj pentru asistent')).toHaveValue(
    'Propune un titlu și o descriere pentru site.',
  );
  await page.getByLabel('Ton pentru CMS').selectOption('warm');
  const reply = await ask(page, 'Propune un titlu și o descriere pentru site.');
  await expect(reply).toContainText('Soarele, mai aproape de casa ta.');
  expect(await saved(page)).toEqual(before);
  await reply.getByRole('button', { name: 'Aplică în ciorna CMS' }).click();
  await expect(reply).toContainText('Website-ul publicat nu s-a schimbat');
  expect((await saved(page)).content).toEqual(before.content);
  await page.screenshot({ path: `reports/${info.project.name}-assistant-cms.png`, fullPage: true });
  await reply.getByRole('link', { name: 'Revizuiește ciorna în CMS' }).click();
  await expect(page.getByLabel('Titlu principal')).toHaveValue('Soarele, mai aproape de casa ta.');
  await page.getByRole('link', { name: 'Vezi site-ul', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    before.content.headline.replaceAll('\n', ''),
  );
});

test('assistant report downloads its actual values and source evidence', async ({ page }, info) => {
  await page.goto('/admin/assistant');
  const reply = await ask(page, 'Pregătește un raport comercial.');
  await expect(reply.locator('.assistant-metrics')).toContainText('135.000');
  await expect(reply.locator('.assistant-metrics')).toContainText('51.000');
  const downloadEvent = page.waitForEvent('download');
  await reply.getByRole('button', { name: 'Descarcă raportul' }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('helio-raport-demo.txt');
  const text = await readFile((await download.path())!, 'utf8');
  expect(text).toContain('135.000');
  expect(text).toContain('SURSE LOCALE');
  expect(text).toContain('OF-001');
  expect(text).toContain('nu reprezintă încasări');
  await page.screenshot({
    path: `reports/${info.project.name}-assistant-report.png`,
    fullPage: true,
  });
});

test('assistant remains usable at 320px and clears pending responses when leaving', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/admin/assistant');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.locator('[data-assistant-case="summary"]').click();
  await expect(page.getByLabel('Mesaj pentru asistent')).toBeFocused();
  await expect(page.getByLabel('Mesaj pentru asistent')).toHaveValue(
    'Arată-mi rezumatul afacerii.',
  );
  await page.getByLabel('Mesaj pentru asistent').press('Enter');
  await expect(page.locator('.assistant-answer')).toContainText('Afacerea ta, pe scurt');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.clock.install();
  await page.getByLabel('Mesaj pentru asistent').fill('Pregătește follow-up');
  await page.getByRole('button', { name: 'Trimite mesajul' }).click();
  await page.goto('/admin');
  await page.clock.runFor(3000);
  await page.getByRole('link', { name: 'Deschide asistentul AI demo' }).click();
  await expect(page.locator('.assistant-answer')).toHaveCount(0);
  await expect(page.locator('.assistant-welcome')).toBeVisible();
});
