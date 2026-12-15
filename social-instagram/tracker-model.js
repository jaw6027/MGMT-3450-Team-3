(function () {
  'use strict';

  const statuses = ['Idea', 'Planned', 'Ready', 'Published'];
  const formats = ['Reel', 'Carousel', 'Story', 'Photo'];
  const metrics = ['views', 'likes', 'comments', 'shares'];
  const storageKey = 'profitlane.instagram.posts.v1';
  const sampleNote = 'Fictional seven-day sample for the classroom demo.';

  function metric(value) {
    if (value === '' || value === null || value === undefined) return null;
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 && number <= 1e9 ? number : null;
  }

  function engagement(post) {
    const [views, likes, comments, shares] = metrics.map(key => metric(post[key]));
    if (!views || likes === null || comments === null || shares === null) return null;
    return (likes + comments + shares) / views * 100;
  }

  function roundRate(value) {
    return Math.round(value * 100) / 100;
  }

  function validDate(value) {
    if (typeof value !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
  }

  function safeURL(value) {
    if (!value) return '';
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  function normalizePost(data, id, categories) {
    const title = String(data.title ?? '').trim();
    if (!title || title.length > 120) throw new Error('Enter a post title of 1 to 120 characters.');
    if (data.date && !validDate(data.date)) throw new Error('Enter a valid planned posting date.');
    if (!categories.includes(data.category) || !statuses.includes(data.status) || !formats.includes(data.format)) {
      throw new Error('Choose a category, status, and format.');
    }
    const url = safeURL(data.url);
    if (data.url && !url) throw new Error('Enter an HTTP or HTTPS post URL.');
    const numbers = Object.fromEntries(metrics.map(key => {
      const number = metric(data[key]);
      if (number === null && data[key] !== '' && data[key] != null) {
        throw new Error('Metrics must be whole numbers between 0 and 1,000,000,000.');
      }
      return [key, number];
    }));
    const notes = String(data.notes ?? '').trim();
    return {
      id, title, category: data.category, status: data.status, format: data.format,
      description: String(data.description ?? '').trim(),
      date: data.date || '', url, ...numbers,
      fictionalSample: data.fictionalSample === true || (data.fictionalSample === undefined && notes === sampleNote),
      notes, next: String(data.next ?? '').trim(),
    };
  }

  function seedPosts(calendar) {
    // Fictional seven-day results in views, likes, comments, shares order.
    const sampleFeedMetrics = [
      [682, 28, 4, 6],
      [418, 19, 2, 4],
      [307, 12, 1, 3],
      [935, 39, 7, 12],
      [524, 23, 3, 9],
      [761, 31, 0, 6],
    ];
    const published = new Map(calendar.filter(day => ['Reel', 'Carousel'].includes(day.format))
      .slice(0, sampleFeedMetrics.length).map((day, index) => [day.day, sampleFeedMetrics[index]]));
    return calendar.filter(day => day.format === 'Reel' || day.format === 'Carousel' || day.format === 'Story')
      .map((day, index) => {
        const demoMetrics = published.get(day.day);
        const status = demoMetrics ? 'Published' : index < 8 ? 'Ready' : index < 15 ? 'Planned' : 'Idea';
        return {
          id: `launch-${day.day}`,
          title: day.title, description: day.message, date: day.date, category: day.category, format: day.format, status,
          url: '',
          ...Object.fromEntries(metrics.map((key, i) => [key, demoMetrics?.[i] ?? null])),
          fictionalSample: Boolean(demoMetrics),
          notes: demoMetrics ? sampleNote : '',
          next: demoMetrics ? 'Compare with the next post in this format.' : day.cta,
        };
      });
  }

  function sortByDate(posts) {
    return [...posts].sort((a, b) => (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99') || a.title.localeCompare(b.title));
  }

  function filterPosts(posts, { query = '', status = '', category = '' } = {}) {
    const term = query.trim().toLowerCase();
    return sortByDate(posts.filter(post => {
      const searchText = [post.title, post.description, post.notes, post.next, post.format, post.url].join(' ').toLowerCase();
      return (!status || post.status === status) && (!category || post.category === category) && searchText.includes(term);
    }));
  }

  function summarize(posts) {
    const counts = Object.fromEntries(statuses.map(status => [status, posts.filter(post => post.status === status).length]));
    const published = posts.filter(post => post.status === 'Published');
    const rated = published.map(post => ({ post, rate: engagement(post) })).filter(entry => entry.rate !== null);
    const publishedWithViews = published.filter(post => post.views !== null);
    const ratedViews = rated.reduce((sum, { post }) => sum + post.views, 0);
    const interactions = rated.reduce((sum, { post }) => sum + post.likes + post.comments + post.shares, 0);
    const ranking = rated.map(({ post, rate }) => ({ post, rate: roundRate(rate) }))
      .sort((a, b) => b.rate - a.rate || a.post.title.localeCompare(b.post.title));
    let rank = 0;
    const engagementRanking = ranking.map((entry, index) => {
      if (entry.rate !== ranking[index - 1]?.rate) rank = index + 1;
      return { ...entry, rank };
    });
    return {
      counts, publishedWithViews,
      views: publishedWithViews.reduce((sum, post) => sum + post.views, 0),
      rate: ratedViews ? interactions / ratedViews * 100 : null,
      ratedCount: rated.length,
      engagementRanking,
    };
  }

  function monthDays(month) {
    const first = new Date(`${month}-01T12:00:00Z`);
    const leading = (first.getUTCDay() + 6) % 7;
    const dates = Array(leading).fill('');
    const cursor = new Date(first);
    while (cursor.getUTCMonth() === first.getUTCMonth()) {
      dates.push(cursor.toISOString().slice(0, 10));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return dates;
  }

  function moveMonth(month, step) {
    const cursor = new Date(`${month}-01T12:00:00Z`);
    cursor.setUTCMonth(cursor.getUTCMonth() + step);
    const next = cursor.toISOString().slice(0, 7);
    return /^\d{4}-\d{2}$/.test(next) && !next.startsWith('0000') ? next : month;
  }

  const model = { statuses, formats, metrics, storageKey, safeURL, engagement, roundRate, normalizePost, seedPosts, sortByDate, filterPosts, summarize, monthDays, moveMonth };
  if (typeof module === 'object' && module.exports) module.exports = model;
  else window.instagramTracker = model;
})();
