import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { card, createRoom, joinRoom, newPerson } from './helpers';

/** Every page the sitemap lists, as a path. */
async function sitemapPaths(baseURL: string): Promise<string[]> {
  const xml = await (await fetch(new URL('/sitemap.xml', baseURL))).text();
  return [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname))];
}

/** Serious and critical WCAG 2.1 A/AA problems on the page, one line each. */
async function violations(page: Page, where: string): Promise<string[]> {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return result.violations
    .filter(v => v.impact === 'serious' || v.impact === 'critical')
    .map(v => `${where}: ${v.id} (${v.impact}) — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}`);
}

test.describe('accessibility', () => {
  // Every page in light; in dark only the English ones (the other languages use the same components and colors).
  test('every page, light and dark', async ({ page, baseURL }) => {
    test.setTimeout(900_000);
    const problems: string[] = [];
    const paths = await sitemapPaths(baseURL!);
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      for (const path of theme === 'light' ? paths : paths.filter(p => !/^\/(tr|de|fr|it|ar|zh)(\/|$)/.test(p))) {
        await page.goto(path);
        problems.push(...await violations(page, `${theme} ${path}`));
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  test('a room with two people, after the reveal', async ({ browser }) => {
    const host = await newPerson(browser);
    const guest = await newPerson(browser);
    const code = await createRoom(host.page, { name: 'Host', room: 'Access' });
    await joinRoom(guest.page, code, 'Guest');
    await host.page.emulateMedia({ reducedMotion: 'reduce' });
    const problems = await violations(host.page, 'room');
    await card(host.page, '5').click();
    await card(guest.page, '8').click();
    await expect(host.page.getByRole('progressbar', { name: 'vote' })).toHaveAttribute('aria-valuenow', '2');
    await host.page.getByRole('button', { name: /Reveal Votes/ }).click();
    await expect(host.page.getByRole('button', { name: 'New Round' })).toBeVisible({ timeout: 10_000 });
    problems.push(...await violations(host.page, 'room revealed'));
    expect(problems, problems.join('\n')).toEqual([]);
    await host.context.close();
    await guest.context.close();
  });
});

test('a room with votes cast ahead, a re-vote and its insights has no serious problems, light and dark, in Arabic too', async ({ browser }) => {
  test.setTimeout(90_000);
  const host = await newPerson(browser);
  const guest = await newPerson(browser);
  const page = host.page;
  const code = await createRoom(page, { name: 'Lead', room: 'Checked' });
  await joinRoom(guest.page, code, 'Dev');
  const story = page.getByRole('region', { name: 'Story' });
  await story.getByRole('button', { name: /^Stories/ }).click();
  await page.getByRole('textbox', { name: 'Paste stories (one per line)' }).fill('Login\nSearch\nCheckout');
  await page.getByRole('button', { name: 'Load Stories' }).click();

  // A re-voted round, so the comparison, the reference stories and the insights are all on the page.
  const progress = page.getByRole('progressbar', { name: 'vote' });
  for (const [mine, theirs] of [['3', '13'], ['5', '8']]) {
    await card(page, mine).click();
    await card(guest.page, theirs).click();
    await expect(progress).toHaveAttribute('aria-valuenow', '2');
    await page.getByRole('button', { name: /Reveal Votes/ }).click();
    if (mine === '3') await page.getByRole('button', { name: 'Re-vote' }).click({ timeout: 10_000 });
  }
  await expect(page.locator('[data-round-comparison]')).toBeVisible({ timeout: 10_000 });
  const found = await violations(page, 'comparison');
  await page.getByRole('button', { name: 'New Round' }).click();

  // Both voted ahead on the same card: the banner, the count and the open deck under the story.
  for (const p of [guest.page, page]) {
    const toggle = p.getByRole('region', { name: 'Story' }).getByRole('button', { name: /^Stories/ });
    if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
    await p.getByRole('button', { name: /^Vote ahead on: Checkout/ }).click();
    await p.getByRole('group', { name: 'Vote ahead on: Checkout' }).getByRole('button', { name: '5', exact: true }).click();
  }
  await expect(page.getByText(/agreed already/)).toBeVisible();
  await card(page, '5').click();
  await page.locator('[data-reference-stories]').getByRole('button', { name: 'Reference stories' }).click();
  await page.getByRole('button', { name: /^History/ }).click();
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    found.push(...await violations(page, `ahead (${scheme})`));
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await page.getByRole('button', { name: 'More' }).click();
  // Right to left: the same room in Arabic must not scroll sideways.
  await page.getByRole('menuitem', { name: 'العربية' }).or(page.getByRole('menuitemradio', { name: 'العربية' })).or(page.getByRole('button', { name: 'العربية' })).first().click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  found.push(...await violations(page, 'arabic'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(found, found.join('\n')).toEqual([]);

  await host.context.close();
  await guest.context.close();
});
