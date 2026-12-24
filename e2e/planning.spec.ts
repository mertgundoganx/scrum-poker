import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { card, createRoom, joinRoom, newPerson, randomIp } from './helpers';

async function loadStories(page: Page, stories: string) {
  const story = page.getByRole('region', { name: 'Story' });
  await story.getByRole('button', { name: /^Stories/ }).click();
  await page.getByRole('textbox', { name: 'Paste stories (one per line)' }).fill(stories);
  await page.getByRole('button', { name: 'Load Stories' }).click();
}

/** Vote on a waiting story ahead of its round, through the deck under its row. */
async function voteAhead(page: Page, story: string, value: string) {
  const toggle = page.getByRole('region', { name: 'Story' }).getByRole('button', { name: /^Stories/ });
  if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
  await page.getByRole('button', { name: new RegExp(`^Vote ahead on: ${story}`) }).click();
  await page.getByRole('group', { name: `Vote ahead on: ${story}` }).getByRole('button', { name: value, exact: true }).click();
}

function progress(page: Page) {
  return page.getByRole('progressbar', { name: 'vote' });
}

test('stories everyone agreed on ahead of the meeting are recorded without a round', async ({ browser }) => {
  const host = await newPerson(browser);
  const guest = await newPerson(browser);
  const code = await createRoom(host.page, { name: 'Lead', room: 'Ahead' });
  await joinRoom(guest.page, code, 'Dev');
  await loadStories(host.page, 'Login\nSearch\nCheckout');
  const queue = host.page.getByRole('region', { name: 'Story' }).locator('ol li');
  await expect(queue).toHaveCount(2);

  await voteAhead(guest.page, 'Search', '5');
  // The host sees that somebody voted, not what.
  const searchRow = queue.filter({ hasText: 'Search' });
  await expect(searchRow.locator('[data-early-count]')).toContainText('1');
  await expect(searchRow.locator('.pc-match')).toHaveCount(0);
  await expect(host.page.getByText(/agreed already/)).toHaveCount(0);

  await voteAhead(host.page, 'Search', '5');
  await expect(host.page.getByText('1 waiting story is agreed already')).toBeVisible();
  await host.page.getByRole('button', { name: 'Record them' }).click();
  await expect(queue).toHaveCount(1);
  await expect(queue.first()).toContainText('Checkout');

  await guest.page.getByRole('button', { name: /^History/ }).click();
  const round = guest.page.getByText('Search').locator('xpath=ancestor::div[contains(@class,"px-4")][1]');
  await expect(round.getByTitle('Final estimate')).toContainText('5');

  await host.context.close();
  await guest.context.close();
});

test('a card played ahead is on the table when its story comes up, and can be taken back', async ({ browser }) => {
  const host = await newPerson(browser);
  const guest = await newPerson(browser);
  const code = await createRoom(host.page, { name: 'Lead', room: 'Dealt' });
  await joinRoom(guest.page, code, 'Dev');
  await loadStories(host.page, 'Login\nSearch\nCheckout');

  await voteAhead(guest.page, 'Search', '8');
  await voteAhead(guest.page, 'Checkout', '3');
  const checkout = guest.page.getByRole('button', { name: /^Vote ahead on: Checkout/ });
  await expect(checkout).toHaveAccessibleName('Vote ahead on: Checkout 3');
  // The same card again takes the vote back.
  await guest.page.getByRole('group', { name: 'Vote ahead on: Checkout' }).getByRole('button', { name: '3', exact: true }).click();
  await expect(checkout).toHaveAccessibleName('Vote ahead on: Checkout');

  await card(host.page, '5').click();
  await expect(progress(host.page)).toHaveAttribute('aria-valuenow', '1');
  await host.page.getByRole('button', { name: /Reveal Votes/ }).click();
  await host.page.getByRole('button', { name: 'New Round' }).click({ timeout: 10_000 });

  // Search is up: the guest's 8 is down already, and theirs to change.
  await expect(host.page.getByRole('region', { name: 'Story' }).getByRole('heading', { level: 2 })).toHaveText('Search');
  await expect(progress(host.page)).toHaveAttribute('aria-valuenow', '1');
  await expect(card(guest.page, '8')).toHaveAttribute('aria-pressed', 'true');

  await host.context.close();
  await guest.context.close();
});

test('a second vote says whether the team came closer', async ({ browser }) => {
  const host = await newPerson(browser);
  const guest = await newPerson(browser);
  const code = await createRoom(host.page, { name: 'Lead', room: 'Second vote' });
  await joinRoom(guest.page, code, 'Dev');

  await card(host.page, '3').click();
  await card(guest.page, '13').click();
  await expect(progress(host.page)).toHaveAttribute('aria-valuenow', '2');
  await host.page.getByRole('button', { name: /Reveal Votes/ }).click();
  await expect(host.page.locator('[data-round-comparison]')).toHaveCount(0);
  await host.page.getByRole('button', { name: 'Re-vote' }).click({ timeout: 10_000 });
  await expect(guest.page.locator('[data-vote-number]')).toHaveText('Vote 2');

  await card(host.page, '5').click();
  await card(guest.page, '8').click();
  await expect(progress(host.page)).toHaveAttribute('aria-valuenow', '2');
  await host.page.getByRole('button', { name: /Reveal Votes/ }).click();
  const comparison = guest.page.locator('[data-round-comparison]');
  await expect(comparison).toHaveAttribute('data-round-comparison', 'closer', { timeout: 10_000 });
  await expect(comparison).toContainText('Closer than the vote before');
  await expect(comparison).toContainText('3 – 13');
  await expect(comparison).toContainText('5 – 8');
  await expect(comparison).toContainText('2 people changed their card');

  // The round is recorded with its re-vote, and the dashboard names it as the debated one.
  await host.page.getByRole('button', { name: 'New Round' }).click();
  const insights = host.page.locator('[data-insights]');
  await expect(insights).toContainText('Most debated');
  await expect(insights).toContainText('1 re-vote');

  await host.context.close();
  await guest.context.close();
});

test('estimated stories are the reference for the next ones', async ({ browser }) => {
  const host = await newPerson(browser);
  const page = host.page;
  await createRoom(page, { name: 'PO', room: 'Reference' });
  await loadStories(page, 'Checkout\nSearch');
  await expect(page.locator('[data-reference-stories]')).toHaveCount(0);

  await card(page, '5').click();
  await expect(progress(page)).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: /Reveal Votes/ }).click();
  await page.getByRole('button', { name: 'New Round' }).click({ timeout: 10_000 });

  const references = page.locator('[data-reference-stories]');
  await expect(references).toBeVisible();
  await card(page, '5').click();
  await expect(references).toContainText('Estimated 5 before:');
  await expect(references).toContainText('Checkout');
  await card(page, '8').click();
  await expect(references).not.toContainText('Estimated');
  await references.getByRole('button', { name: 'Reference stories' }).click();
  await expect(references.locator('dl')).toContainText('Checkout');

  await host.context.close();
});

test('the dashboard turns the agreed points into sprints, and the session saves as an image', async ({ browser }) => {
  const host = await newPerson(browser);
  const page = host.page;
  await createRoom(page, { name: 'PO', room: 'Insights' });
  await loadStories(page, 'Checkout\nSearch');
  for (const value of ['5', '8']) {
    await card(page, value).click();
    await expect(progress(page)).toHaveAttribute('aria-valuenow', '1');
    await page.getByRole('button', { name: /Reveal Votes/ }).click();
    await page.getByRole('button', { name: 'New Round' }).click({ timeout: 10_000 });
  }

  const insights = page.locator('[data-insights]');
  await expect(insights).toContainText('Typical time per story');
  await insights.getByLabel('Velocity (points per sprint)').fill('10');
  await expect(insights).toContainText('About 2 sprints of work');
  // The velocity is this device's: it is there again after a reload.
  await page.reload();
  await expect(page.locator('[data-insights]').getByLabel('Velocity (points per sprint)')).toHaveValue('10');

  await page.getByRole('button', { name: /^History/ }).click();
  const download = page.waitForEvent('download');
  await page.locator('[data-share-image]').click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.png$/);
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const png = Buffer.concat(chunks);
  expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
  expect(png.length).toBeGreaterThan(5_000);

  await host.context.close();
});

test('the card back is the room\'s, and the presentation view shows the table alone', async ({ browser }) => {
  const host = await newPerson(browser);
  const guest = await newPerson(browser);
  const code = await createRoom(host.page, { name: 'Lead', room: 'Looks' });
  await joinRoom(guest.page, code, 'Dev');
  await expect(guest.page.locator('[data-card-back]').first()).toHaveAttribute('data-card-back', 'classic');

  await host.page.getByRole('button', { name: 'More' }).click();
  await host.page.getByRole('menuitemradio', { name: 'Navy' }).click();
  await expect(host.page.getByRole('menuitemradio', { name: 'Navy' })).toHaveAttribute('aria-checked', 'true');
  await expect(guest.page.locator('div[data-card-back]').first()).toHaveAttribute('data-card-back', 'navy');

  await host.page.getByRole('menuitem', { name: 'Presentation view' }).click();
  await expect(host.page.locator('[data-present]')).toHaveCount(1);
  await expect(card(host.page, '5')).toHaveCount(0);
  // The guest's own view is untouched.
  await expect(guest.page.locator('[data-present]')).toHaveCount(0);
  await host.page.getByRole('button', { name: 'Exit presentation view' }).click();
  await expect(host.page.locator('[data-present]')).toHaveCount(0);
  await expect(card(host.page, '5')).toBeVisible();

  await host.context.close();
  await guest.context.close();
});

test('a link sets a new room up and creates nothing', async ({ browser }) => {
  const visitor = await newPerson(browser);
  const page = visitor.page;
  await page.goto('/new?name=Sprint+42&deck=fibonacci');
  await expect(page).toHaveURL(/\/\?name=Sprint(\+|%20)42&deck=fibonacci$/);
  await expect(page.locator('#home-roomName')).toHaveValue('Sprint 42');
  await expect(page.getByRole('group', { name: 'Deck type' }).getByRole('button', { name: 'Fibonacci' })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/?deck=custom&cards=S,M,L');
  await expect(page.locator('#home-customCards')).toHaveValue('S, M, L');
  await visitor.context.close();
});

test('votes ahead are checked by the API', async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { 'X-Forwarded-For': randomIp() } });
  const creatorId = randomUUID();
  const created = await api.post('/api/rooms', { data: { name: 'API room', creatorId, creatorName: 'Host', deckType: 'fibonacci' } });
  expect(created.status()).toBe(201);
  const { id } = await created.json();
  const early = (data: unknown) => api.post(`/api/rooms/${id}/early`, { data });
  expect((await api.post(`/api/rooms/${id}/queue`, { data: { items: ['On the table', 'Waiting'] } })).ok()).toBe(true);

  expect((await early({})).status()).toBe(400);
  expect((await early({ item: 'Waiting', card: 5 })).status()).toBe(400);
  expect((await early({ settle: 'yes' })).status()).toBe(400);
  // A story that is not waiting, and a card that is not in the deck.
  expect((await early({ item: 'Nowhere', card: '5' })).ok()).toBe(false);
  expect((await early({ item: 'Waiting', card: '4' })).ok()).toBe(false);

  const voted = await early({ item: 'Waiting', card: '5' });
  expect(voted.status()).toBe(200);
  const room = await voted.json();
  expect(room.early.items).toEqual([{ item: 'Waiting', count: 1, mine: '5' }]);
  expect(room.earlyVotes).toBeUndefined();

  // Without the room's cookie there is no voting.
  const stranger = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { 'X-Forwarded-For': randomIp() } });
  expect((await stranger.post(`/api/rooms/${id}/early`, { data: { item: 'Waiting', card: '5' } })).ok()).toBe(false);
  await stranger.dispose();
  await api.dispose();
});
