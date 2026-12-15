'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { calendar, categories, columns } = require('./calendar');
const { engagement, normalizePost, seedPosts, filterPosts, summarize, monthDays, moveMonth } = require('./tracker-model');
const calendarCSV = require('./build-calendar.cjs');

const draft = { title: '  Load review  ', category: 'Education', status: 'Ready', format: 'Reel', date: '2027-02-01' };

test('all 30 calendar rows are consecutive, populated, and in the current CSV', () => {
  assert.equal(calendar.length, 30);
  assert.deepEqual([calendar[0].date, calendar.at(-1).date], ['2027-01-04', '2027-02-02']);
  for (const [index, day] of calendar.entries()) {
    for (const field of columns) assert.ok(day[field], `${day.date}: ${field}`);
    if (index) assert.equal(Date.parse(day.date) - Date.parse(calendar[index - 1].date), 86_400_000);
  }
  assert.equal(calendar.filter(day => ['Reel', 'Carousel'].includes(day.format)).length, 13);
  assert.equal(calendar.filter(day => day.format === 'Story').length, 5);
  assert.equal(readFileSync(join(__dirname, 'content-calendar.csv'), 'utf8'), calendarCSV());
});

test('the first ten feed posts have matching titles and individual JPEG cover photos', () => {
  const scripts = readFileSync(join(__dirname, 'first-ten-posts.md'), 'utf8');
  const expected = calendar.filter(day => ['Reel', 'Carousel'].includes(day.format)).slice(0, 10);
  assert.equal((scripts.match(/^## /gm) || []).length, 10);
  for (const [index, day] of expected.entries()) {
    const id = String(index + 1).padStart(2, '0');
    assert.ok(scripts.includes(`## ${id} · ${day.title}`));
    assert.ok(scripts.includes(`(photos/${id}.jpg)`));
    const file = join(__dirname, 'photos', `${id}.jpg`);
    assert.ok(existsSync(file));
    assert.deepEqual([...readFileSync(file).subarray(0, 3)], [255, 216, 255]);
  }
});

test('engagement requires all counts and positive views, including form strings', () => {
  assert.equal(engagement({ views: '100', likes: '0', comments: '2', shares: '3' }), 5);
  assert.equal(engagement({ views: '0', likes: '0', comments: '0', shares: '1' }), null);
  assert.equal(engagement({ views: '100', likes: '', comments: '2', shares: '3' }), null);
  assert.equal(engagement({ views: 100, likes: 0, comments: 0, shares: 0 }), 0);
});

test('post validation distinguishes blanks and zero, rejects invalid dates, metrics and URLs', () => {
  const valid = normalizePost({ ...draft, views: '', likes: '0', url: 'https://www.instagram.com/p/test/' }, 'post-1', categories);
  assert.equal(valid.title, 'Load review');
  assert.equal(valid.views, null);
  assert.equal(valid.likes, 0);
  assert.equal(valid.url, 'https://www.instagram.com/p/test/');
  assert.throws(() => normalizePost({ ...draft, url: 'javascript:alert(1)' }, 'bad', categories), /HTTP/);
  assert.throws(() => normalizePost({ ...draft, title: '  ' }, 'bad', categories), /title/);
  assert.throws(() => normalizePost({ ...draft, date: '2027-02-30' }, 'bad', categories), /date/);
  assert.throws(() => normalizePost({ ...draft, views: '-1' }, 'bad', categories), /whole numbers/);
});

test('search and filters combine across descriptions, notes, format and status', () => {
  const seeded = seedPosts(calendar);
  const results = filterPosts(seeded, { query: 'fuel', category: 'Education', status: 'Planned' });
  assert.ok(results.some(post => post.title === 'Fuel is one line item'));
  assert.ok(results.every(post => post.category === 'Education' && post.status === 'Planned'));
  assert.deepEqual(filterPosts(seeded, { query: 'zzzzz' }), []);
  assert.equal(seeded.length, 18);
});

test('overview aggregates published views and pools rates without incomplete posts', () => {
  const posts = [
    { status: 'Published', views: 100, likes: 5, comments: 1, shares: 4 },
    { status: 'Published', views: 900, likes: 9, comments: 1, shares: 0 },
    { status: 'Published', views: 200, likes: null, comments: 0, shares: 0 },
    { status: 'Ready', views: 500, likes: 50, comments: 0, shares: 0 },
  ];
  const stats = summarize(posts);
  assert.equal(stats.views, 1200);
  assert.equal(stats.rate, 2);
  assert.equal(stats.ratedCount, 2);
  assert.equal(stats.counts.Published, 3);
});

test('six published samples are labeled and their totals use all four fictional counts', () => {
  const posts = seedPosts(calendar);
  const samples = posts.filter(post => post.status === 'Published');
  assert.equal(samples.length, 6);
  assert.ok(samples.every(post => post.fictionalSample && /^Fictional/.test(post.notes)));
  assert.deepEqual(samples.map(post => engagement(post).toFixed(2)), ['5.57', '5.98', '5.21', '6.20', '6.68', '4.86']);
  const summary = summarize(posts);
  assert.equal(summary.views, 3627);
  assert.equal(summary.ratedCount, 6);
  assert.equal(summary.rate.toFixed(2), '5.76');
  assert.equal(normalizePost({ ...draft, notes: samples[0].notes }, 'legacy', categories).fictionalSample, true);
});

test('published rankings share ranks at displayed precision and exclude unmeasurable posts', () => {
  const sample = { status: 'Published', views: 1000, likes: 50, comments: 0, shares: 0 };
  const posts = [
    { ...sample, title: 'Zero interactions', likes: 0 },
    { ...sample, title: 'B post', views: 1001 },
    { ...sample, title: 'A post' },
    { ...sample, title: 'No views', views: 0 },
    { ...sample, title: 'Missing likes', likes: null },
    { ...sample, title: 'Draft', status: 'Ready', likes: 1000 },
  ];
  const { engagementRanking } = summarize(posts);
  assert.deepEqual(engagementRanking.map(({ post, rate, rank }) => [post.title, rate, rank]), [
    ['A post', 5, 1],
    ['B post', 5, 1],
    ['Zero interactions', 0, 3],
  ]);
  assert.deepEqual(summarize(posts.slice(3)).engagementRanking, []);
});

test('calendar handles Monday starts, month boundaries, and leap days', () => {
  assert.deepEqual(monthDays('2027-02').slice(0, 2), ['2027-02-01', '2027-02-02']);
  assert.deepEqual(monthDays('2027-01').slice(0, 5), ['', '', '', '', '2027-01-01']);
  assert.equal(monthDays('2028-02').at(-1), '2028-02-29');
  assert.equal(moveMonth('2026-12', 1), '2027-01');
  assert.equal(moveMonth('2027-01', -1), '2026-12');
});
