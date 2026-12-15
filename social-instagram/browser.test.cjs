'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { resolve, extname } = require('node:path');
const { chromium } = require('playwright');

const origin = 'https://profitlane.test';
const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.csv': 'text/csv; charset=utf-8' };

test('Instagram Studio browser workflow', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  try {
    const page = await browser.newPage();
    const errors = [];
    const failed = [];
    const external = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
    page.setDefaultTimeout(5000);
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) external.push(url.href);
      if (url.origin !== origin || !/^\/(?:brand|social-instagram)\/[a-z0-9.-]+$/.test(url.pathname)) {
        await route.abort();
        return;
      }
      const overrideDir = process.env.PROFITLANE_TEST_BRAND_DIR;
      const path = overrideDir && url.pathname.startsWith('/brand/')
        ? resolve(overrideDir, url.pathname.slice('/brand/'.length))
        : resolve(__dirname, '..' + url.pathname);
      const contentType = contentTypes[extname(path)] || 'application/octet-stream';
      try {
        await route.fulfill({ status: 200, body: await readFile(path), contentType });
      } catch {
        await route.fulfill({ status: 404, body: 'Missing asset' });
      }
    });
    await page.goto(origin + '/social-instagram/index.html');
    await page.getByRole('heading', { name: 'Content overview' }).waitFor();
    assert.match(await page.locator('#stats').textContent(), /Tracked posts18/);
    assert.equal(await page.locator('.identity img').evaluate(img => img.complete && img.naturalWidth > 0), true);

    const nav = page.getByRole('navigation', { name: 'Studio' });
    await nav.getByRole('link', { name: 'Calendar' }).click();
    await page.getByRole('heading', { name: 'January 2027' }).waitFor();
    await page.getByRole('button', { name: 'Next month' }).click();
    await page.getByRole('heading', { name: 'February 2027' }).waitFor();
    await page.getByRole('button', { name: /Tue, February 2,/ }).click();
    await page.getByRole('heading', { name: 'Review and plan month two' }).waitFor();
    await page.getByRole('button', { name: 'Add post for this date' }).click();

    const editor = page.getByRole('dialog', { name: 'New post' });
    assert.equal(await editor.getByLabel('Planned posting date').inputValue(), '2027-02-02');
    await editor.getByLabel('Post title').fill('Browser test post');
    await editor.getByLabel('Description').fill('A draft about load review');
    await editor.getByLabel('Category').selectOption('Industry tips');
    await editor.getByLabel('Status').selectOption('Published');
    await editor.getByLabel('Post URL').fill('https://www.instagram.com/p/classroom-test/');
    await editor.getByLabel('Views').fill('0');
    await editor.getByLabel('Likes').fill('5');
    await editor.getByLabel('Comments').fill('0');
    assert.equal(await editor.locator('#editor-rate').textContent(), '—');
    await editor.getByLabel('Shares').fill('2');
    assert.equal(await editor.locator('#editor-rate').textContent(), '—');
    await editor.getByLabel('Views').fill('100');
    assert.equal(await editor.locator('#editor-rate').textContent(), '7%');
    await editor.getByLabel('Notes').fill('Seven-day check');
    await editor.getByLabel('Next steps').fill('Review similar topics');
    await editor.getByRole('button', { name: 'Save post' }).click();
    await page.getByText('Browser test post · Published').waitFor();

    await nav.getByRole('link', { name: 'Posts' }).click();
    await page.getByLabel('Search posts').fill('seven-day check');
    await page.locator('#category-filter').selectOption('Industry tips');
    await page.locator('#status-filter').selectOption('Published');
    const row = page.getByRole('row').filter({ hasText: 'Browser test post' });
    await row.waitFor();
    assert.match(await row.textContent(), /7%/);
    assert.equal(await row.getByRole('link', { name: 'Open post link' }).getAttribute('href'), 'https://www.instagram.com/p/classroom-test/');
    await page.locator('#status-filter').selectOption('Idea');
    await page.getByText('No posts match these filters.').waitFor();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await row.getByRole('button', { name: 'Edit' }).click();
    const editing = page.getByRole('dialog', { name: 'Edit post' });
    assert.equal(await editing.getByLabel('Next steps').inputValue(), 'Review similar topics');
    await editing.getByLabel('Post title').fill('Updated browser post');
    await editing.getByRole('button', { name: 'Save post' }).click();
    await page.reload();
    const updated = page.getByRole('row').filter({ hasText: 'Updated browser post' });
    await updated.waitFor();
    await updated.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog', { name: 'Delete post?' }).getByRole('button', { name: 'Cancel' }).click();
    assert.equal(await updated.count(), 1);
    await updated.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog', { name: 'Delete post?' }).getByRole('button', { name: 'Delete post' }).click();
    await updated.waitFor({ state: 'detached' });
    await page.reload();
    assert.equal(await updated.count(), 0);

    await nav.getByRole('link', { name: 'Research' }).click();
    await page.getByRole('heading', { name: 'Competitor research' }).waitFor();
    await page.getByText('No competitors recorded yet.').waitFor();
    await page.getByRole('button', { name: 'Add competitor' }).click();
    const researchEditor = page.getByRole('dialog', { name: 'Add competitor' });
    await researchEditor.getByLabel('Competitor name').fill('Dispatch test account');
    await researchEditor.getByLabel('Instagram handle').fill('dispatch.test');
    await researchEditor.getByLabel('Profile link').fill('javascript:alert(1)');
    await researchEditor.getByRole('button', { name: 'Save competitor' }).click();
    await researchEditor.getByRole('alert').getByText('Enter an HTTP or HTTPS profile link.').waitFor();
    await researchEditor.getByLabel('Profile link').fill('https://www.instagram.com/dispatch.test/');
    await researchEditor.getByLabel('Content themes').fill('Rate call walkthroughs');
    await researchEditor.getByLabel('Posting frequency').fill('2 Reels in 7 days');
    await researchEditor.getByLabel('Notes').fill('Followers ask about empty miles.');
    await researchEditor.getByLabel('ProfitLane content idea').fill('Make a Reel showing the miles to pickup.');
    await researchEditor.getByRole('button', { name: 'Save competitor' }).click();
    const card = page.locator('.competitor-card').filter({ hasText: 'Dispatch test account' });
    await card.waitFor();
    assert.equal(await card.getByRole('link', { name: 'Open profile' }).getAttribute('href'), 'https://www.instagram.com/dispatch.test/');
    assert.match(await card.textContent(), /@dispatch\.test/);
    assert.equal(await page.locator('#comparison-themes').textContent(), 'Rate call walkthroughs');
    assert.equal(await page.locator('#comparison-frequency').textContent(), '2 Reels in 7 days');
    assert.equal(await page.locator('#comparison-notes').textContent(), 'Followers ask about empty miles.');
    assert.equal(await page.locator('#comparison-idea').textContent(), 'Make a Reel showing the miles to pickup.');
    await page.getByRole('button', { name: 'Add competitor' }).click();
    await researchEditor.getByLabel('Competitor name').fill('Owner-operator test account');
    await researchEditor.getByRole('button', { name: 'Save competitor' }).click();
    assert.equal(await page.locator('#comparison-themes').textContent(), 'Not recorded.');
    await page.locator('#comparison-competitor').selectOption({ label: 'Dispatch test account · @dispatch.test' });
    assert.equal(await page.locator('#comparison-themes').textContent(), 'Rate call walkthroughs');
    await card.getByRole('button', { name: 'Edit' }).click();
    const researchEdit = page.getByRole('dialog', { name: 'Edit competitor' });
    await researchEdit.getByLabel('Posting frequency').fill('1 Reel and 2 Stories in a week');
    await researchEdit.getByLabel('ProfitLane content idea').fill('Compare two offers with different empty miles.');
    await researchEdit.getByRole('button', { name: 'Save competitor' }).click();
    await page.reload();
    assert.equal(await page.locator('#comparison-frequency').textContent(), '1 Reel and 2 Stories in a week');
    assert.equal(await page.locator('#comparison-idea').textContent(), 'Compare two offers with different empty miles.');
    await card.getByRole('button', { name: 'Delete' }).click();
    const researchDelete = page.getByRole('dialog', { name: 'Delete competitor?' });
    await researchDelete.getByRole('button', { name: 'Cancel' }).click();
    assert.equal(await card.count(), 1);
    await card.getByRole('button', { name: 'Delete' }).click();
    await researchDelete.getByRole('button', { name: 'Delete competitor' }).click();
    await card.waitFor({ state: 'detached' });
    await page.reload();
    assert.equal(await card.count(), 0);
    await page.getByRole('heading', { name: 'Owner-operator test account' }).waitFor();

    await page.setViewportSize({ width: 375, height: 820 });
    for (const tab of ['Overview', 'Calendar', 'Posts', 'Research']) {
      await nav.getByRole('link', { name: tab }).click();
      await page.locator('#' + tab.toLowerCase()).waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tab + ' overflows the page');
    }
    const savedResearch = await page.evaluate(() => localStorage.getItem('profitlane.instagram.competitors.v1'));
    assert.ok(savedResearch);
    await page.getByRole('link', { name: 'Try three fictional competitors' }).click();
    await page.getByText('Fictional sample preview.', { exact: true }).waitFor();
    const cards = page.locator('.competitor-card');
    assert.equal(await cards.count(), 3);
    assert.equal(await cards.getByText('Fictional sample', { exact: true }).count(), 3);
    assert.equal(await cards.getByRole('link', { name: 'Open profile' }).count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Fictional competitors overflow the page');
    const comparisonPicker = page.locator('#comparison-competitor');
    for (const [name, handle, theme, frequency, idea] of [
      ['Dock Window Desk', 'fictional_dock_desk', /Appointment checklists/, /2 carousels and 3 Stories/, /detention-time Story quiz/],
      ['Lane Notes Studio', 'fictional_lane_notes', /Lane breakdowns/, /4 Reels/, /two-offer Reel/],
      ['Rate Call Workshop', 'fictional_rate_calls', /Sample broker calls/, /3 Reels and 1 carousel/, /rate-call prep carousel/],
    ]) {
      await comparisonPicker.selectOption({ label: `${name} · @${handle}` });
      assert.match(await page.locator('#comparison-themes').textContent(), theme);
      assert.match(await page.locator('#comparison-frequency').textContent(), frequency);
      assert.match(await page.locator('#comparison-idea').textContent(), idea);
    }
    await page.getByRole('button', { name: 'Add competitor' }).click();
    await researchEditor.getByLabel('Competitor name').fill('Preview-only test competitor');
    await researchEditor.getByRole('button', { name: 'Save competitor' }).click();
    const previewCard = cards.filter({ hasText: 'Preview-only test competitor' });
    await previewCard.getByRole('button', { name: 'Edit' }).click();
    await researchEdit.getByLabel('ProfitLane content idea').fill('Preview-only checklist');
    await researchEdit.getByRole('button', { name: 'Save competitor' }).click();
    assert.equal(await page.locator('#comparison-idea').textContent(), 'Preview-only checklist');
    await previewCard.getByRole('button', { name: 'Delete' }).click();
    await researchDelete.getByRole('button', { name: 'Delete competitor' }).click();
    await previewCard.waitFor({ state: 'detached' });
    const dockSample = cards.filter({ hasText: 'Dock Window Desk' });
    await dockSample.getByRole('button', { name: 'Delete' }).click();
    await researchDelete.getByRole('button', { name: 'Delete competitor' }).click();
    await dockSample.waitFor({ state: 'detached' });
    assert.equal(await cards.count(), 2);
    assert.equal(await page.evaluate(() => localStorage.getItem('profitlane.instagram.competitors.v1')), savedResearch);
    await page.reload();
    await dockSample.waitFor();
    assert.equal(await cards.count(), 3);
    await page.getByRole('link', { name: 'Return to saved workspace' }).click();
    await cards.filter({ hasText: 'Owner-operator test account' }).waitFor();
    assert.equal(await cards.count(), 1);

    const savedPosts = await page.evaluate(() => localStorage.getItem('profitlane.instagram.posts.v1'));
    assert.ok(savedPosts);
    await nav.getByRole('link', { name: 'Posts' }).click();
    await page.getByRole('link', { name: 'Open the fictional sample preview' }).click();
    await page.getByText('Fictional sample preview.', { exact: true }).waitFor();
    assert.match(await page.locator('#post-count').textContent(), /Showing 6 of 18 posts/);
    await nav.getByRole('link', { name: 'Overview' }).click();
    const ranking = page.locator('#engagement-ranking');
    await ranking.waitFor();
    assert.equal(await ranking.getByRole('listitem').count(), 6);
    assert.match(await ranking.getByRole('listitem').first().textContent(), /#1Three notes before a rate callTop postFictional sample6\.68%/);
    assert.deepEqual(await ranking.locator('.rank-rate').allTextContents(), ['6.68%', '6.2%', '5.98%', '5.57%', '5.21%', '4.86%']);
    await nav.getByRole('link', { name: 'Posts' }).click();
    const sample = page.getByRole('row').filter({ hasText: 'A score concept on paper' });
    assert.match(await sample.textContent(), /Fictional sample.*4\.86%/);
    await sample.getByRole('button', { name: 'Edit' }).click();
    const sampleEditor = page.getByRole('dialog', { name: 'Edit post' });
    await sampleEditor.getByLabel('Views').fill('370');
    assert.equal(await sampleEditor.locator('#editor-rate').textContent(), '10%');
    await sampleEditor.getByRole('button', { name: 'Save post' }).click();
    assert.match(await sample.textContent(), /10%/);
    assert.equal(await page.evaluate(() => localStorage.getItem('profitlane.instagram.posts.v1')), savedPosts);
    await nav.getByRole('link', { name: 'Overview' }).click();
    await ranking.waitFor();
    assert.match(await ranking.getByRole('listitem').first().textContent(), /#1A score concept on paperTop postFictional sample10%/);
    await page.reload();
    await ranking.waitFor();
    assert.match(await ranking.getByRole('listitem').first().textContent(), /#1Three notes before a rate call/);
    await nav.getByRole('link', { name: 'Posts' }).click();
    assert.match(await sample.textContent(), /4\.86%/);
    await page.evaluate(() => localStorage.setItem('profitlane.instagram.posts.v1', '[]'));
    await page.goto(origin + '/social-instagram/index.html#overview');
    await page.getByText('Views must be above zero.', { exact: false }).waitFor();
    assert.equal(await ranking.isVisible(), false);
    assert.deepEqual(errors, []);
    assert.deepEqual(failed, []);
    assert.deepEqual(external, []);
  } finally {
    await browser.close();
  }
});
