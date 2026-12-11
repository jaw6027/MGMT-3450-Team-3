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
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
    page.setDefaultTimeout(5000);
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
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

    await page.setViewportSize({ width: 375, height: 820 });
    for (const tab of ['Overview', 'Calendar', 'Posts']) {
      await nav.getByRole('link', { name: tab }).click();
      await page.locator('#' + tab.toLowerCase()).waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tab + ' overflows the page');
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(failed, []);
  } finally {
    await browser.close();
  }
});
