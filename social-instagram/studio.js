(function () {
  'use strict';

  const { calendar, categories } = window.instagramPlan;
  const model = window.instagramTracker;
  const pageNames = ['overview', 'calendar', 'posts', 'research'];
  const samplePreview = new URLSearchParams(location.search).get('sample') === '1';
  const launchDate = calendar[0].date;
  const planByDate = new Map(calendar.map(day => [day.date, day]));
  const number = new Intl.NumberFormat('en-US');
  const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const longDate = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const monthDate = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  const byId = (id) => document.getElementById(id);
  const editor = byId('post-editor');
  const form = byId('post-form');
  const deleteDialog = byId('delete-dialog');
  const search = byId('search');
  const statusFilter = byId('status-filter');
  const categoryFilter = byId('category-filter');
  let selectedDate = launchDate;
  let editorId = null;
  let deleteId = null;
  let sequence = 0;
  let posts = samplePreview ? model.seedPosts(calendar) : loadPosts();

  byId('sample-preview').hidden = !samplePreview;
  byId('sample-entry').hidden = samplePreview;
  byId('sample-posts-link').hidden = samplePreview;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(label, action, value) {
    const node = element('button', 'button outline small', label);
    node.type = 'button';
    node.dataset[action] = value;
    return node;
  }

  function announce(message) {
    byId('announcement').textContent = message;
  }

  function showStorageWarning(message) {
    const node = byId('storage-alert');
    if (message) node.textContent = message;
    node.hidden = false;
  }

  function loadPosts() {
    try {
      const saved = localStorage.getItem(model.storageKey);
      if (saved === null) return model.seedPosts(calendar);
      const rows = JSON.parse(saved);
      if (!Array.isArray(rows)) throw new Error('Expected a saved post list.');
      const ids = new Set();
      return rows.map(row => {
        if (typeof row?.id !== 'string' || !row.id || ids.has(row.id)) throw new Error('Invalid saved post ID.');
        ids.add(row.id);
        return model.normalizePost(row, row.id, categories);
      });
    } catch {
      showStorageWarning('Saved posts could not be read. The demo is shown below. If browser storage is blocked, edits will last only for this session.');
      return model.seedPosts(calendar);
    }
  }

  function persist() {
    if (samplePreview) return;
    try {
      localStorage.setItem(model.storageKey, JSON.stringify(posts));
      byId('storage-alert').hidden = true;
    } catch {
      showStorageWarning('Browser storage is unavailable. Changes will last only until you close or reload this page.');
    }
  }

  function time(date) {
    const node = element('time', '', shortDate.format(parseDate(date)));
    node.dateTime = date;
    return node;
  }

  function parseDate(date) {
    return new Date(`${date}T12:00:00Z`);
  }

  function rate(value) {
    return value === null ? '—' : `${number.format(model.roundRate(value))}%`;
  }

  function measurement(value) {
    return value === null ? '—' : number.format(value);
  }

  function badge(status) {
    return element('span', `status status-${status.toLowerCase()}`, status);
  }

  function drawBars(container, entries, emptyMessage) {
    if (!entries.length) {
      container.replaceChildren(element('p', 'empty', emptyMessage));
      return;
    }
    const maxValue = Math.max(1, ...entries.map(([, value]) => value));
    const rows = entries.map(([name, value]) => {
      const row = element('div', 'bar-row');
      const bar = element('div', 'bar');
      bar.setAttribute('aria-hidden', 'true');
      const fill = element('span');
      fill.style.width = `${100 * value / maxValue}%`;
      bar.append(fill);
      row.append(element('span', '', name), bar, element('strong', '', number.format(value)));
      return row;
    });
    container.replaceChildren(...rows);
  }

  function renderEngagementRanking(ranking) {
    const list = byId('engagement-ranking');
    const tiedForTop = ranking[1]?.rank === 1;
    list.replaceChildren(...ranking.map(({ post, rate: engagementRate, rank }) => {
      const entry = element('li', rank === 1 ? 'ranked-post is-top' : 'ranked-post');
      const name = element('div', 'ranked-name');
      name.append(element('strong', '', post.title));
      if (rank === 1) name.append(element('span', 'ranked-tag', tiedForTop ? 'Tied for top' : 'Top post'));
      if (post.fictionalSample) name.append(element('small', '', 'Fictional sample'));
      entry.append(element('span', 'rank-number', `#${rank}`), name, element('strong', 'rank-rate', rate(engagementRate)));
      return entry;
    }));
    list.hidden = ranking.length === 0;
    byId('ranking-empty').hidden = ranking.length > 0;
  }

  function renderOverview() {
    const summary = model.summarize(posts);
    byId('sample-totals').hidden = !summary.publishedWithViews.some(post => post.fictionalSample);
    const cards = [
      ['Tracked posts', number.format(posts.length), `${summary.counts.Idea} ideas`],
      ['Published', number.format(summary.counts.Published), `${summary.counts.Ready} ready to post`],
      ['Published views', summary.publishedWithViews.length ? number.format(summary.views) : '—', 'From posts with views entered'],
      ['Overall engagement', rate(summary.rate), `${summary.ratedCount} published with a measurable rate`],
    ];
    byId('stats').replaceChildren(...cards.map(([name, value, note]) => {
      const card = element('div', 'stat');
      card.append(element('span', '', name), element('strong', '', value), element('small', '', note));
      return card;
    }));
    renderEngagementRanking(summary.engagementRanking);
    drawBars(byId('status-chart'), Object.entries(summary.counts));
    const top = [...summary.publishedWithViews].sort((a, b) => b.views - a.views || a.title.localeCompare(b.title)).slice(0, 5);
    drawBars(byId('views-chart'), top.map(post => [post.fictionalSample ? `${post.title} (sample)` : post.title, post.views]), 'Enter views for a published post to see it here.');

    const scheduled = model.sortByDate(posts.filter(post => post.date && ['Planned', 'Ready'].includes(post.status))).slice(0, 4);
    byId('schedule').replaceChildren(...scheduled.map(post => {
      const row = element('div', 'schedule-item');
      row.append(time(post.date), element('strong', '', post.title), badge(post.status), button('Edit', 'edit', post.id));
      return row;
    }));
    if (!scheduled.length) byId('schedule').append(element('p', 'empty', 'No planned or ready posts have a date yet.'));
  }

  function renderCalendar(restoreDayFocus = false) {
    const month = selectedDate.slice(0, 7);
    byId('month-label').textContent = monthDate.format(parseDate(selectedDate));
    byId('month-prev').disabled = model.moveMonth(month, -1) === month;
    byId('month-next').disabled = model.moveMonth(month, 1) === month;
    const counts = new Map();
    for (const post of posts) {
      if (post.date) counts.set(post.date, (counts.get(post.date) || 0) + 1);
    }

    const cells = model.monthDays(month).map(date => {
      if (!date) return element('span');
      const cell = element('button', 'day-cell');
      cell.type = 'button';
      cell.dataset.day = date;
      cell.setAttribute('aria-pressed', String(selectedDate === date));
      const plan = planByDate.get(date);
      const count = counts.get(date) || 0;
      cell.setAttribute('aria-label', [longDate.format(parseDate(date)), plan?.title, `${count} tracked ${count === 1 ? 'post' : 'posts'}`].filter(Boolean).join(', '));
      cell.append(element('strong', '', String(Number(date.slice(-2)))));
      if (plan) {
        const marker = element('span', 'marker');
        marker.setAttribute('aria-hidden', 'true');
        cell.append(marker);
      }
      if (count) cell.append(element('small', '', `${count} ${count === 1 ? 'post' : 'posts'}`));
      return cell;
    });
    byId('month-grid').replaceChildren(...cells);
    if (restoreDayFocus) cells.find(cell => cell.dataset.day === selectedDate)?.focus();
    renderDay();
  }

  function renderDay() {
    byId('day-label').textContent = longDate.format(parseDate(selectedDate));
    const plan = planByDate.get(selectedDate);
    const detail = byId('day-detail');
    const activity = element('div', 'day-plan');
    if (plan) {
      const metadata = plan.format === 'Workflow' ? 'Workflow · No post scheduled' : `${plan.format} · ${plan.category}`;
      activity.append(element('p', 'day-detail-meta', `Day ${plan.day} · ${metadata}`), element('h3', '', plan.title));
      const list = element('dl');
      for (const [label, value] of [['Hook', plan.hook], ['Message', plan.message], [plan.format === 'Workflow' ? 'Reserve caption' : 'Caption', plan.caption], ['Hashtags', plan.hashtags], ['Call to action', plan.cta]]) {
        list.append(element('dt', '', label), element('dd', '', value));
      }
      activity.append(list);
    } else {
      activity.append(element('p', 'empty', 'No reference activity for this date.'));
    }
    const tracked = element('div', 'day-posts');
    tracked.append(element('h3', '', 'Your tracked posts'));
    const dayPosts = model.sortByDate(posts.filter(post => post.date === selectedDate));
    if (dayPosts.length) {
      const list = element('ul');
      for (const post of dayPosts) {
        const item = element('li');
        item.append(element('span', '', `${post.title} · ${post.status}`), button('Edit', 'edit', post.id));
        list.append(item);
      }
      tracked.append(list);
    } else {
      tracked.append(element('p', 'empty', 'No tracked posts on this date.'));
    }
    tracked.append(button('Add post for this date', 'add', selectedDate));
    detail.replaceChildren(activity, tracked);
  }

  function renderPosts() {
    const results = model.filterPosts(posts, { query: search.value, status: statusFilter.value, category: categoryFilter.value });
    byId('post-count').textContent = `Showing ${results.length} of ${posts.length} posts`;
    const rows = results.map(post => {
      const row = element('tr');
      const title = element('td');
      title.append(element('strong', '', post.title), element('small', '', post.format));
      if (post.fictionalSample || samplePreview) title.append(element('small', '', 'Fictional sample'));
      if (post.description) title.append(element('small', '', post.description));
      if (post.url) {
        const link = element('a', '', 'Open post link');
        link.href = post.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        title.append(link);
      }
      const date = element('td');
      date.append(post.date ? time(post.date) : '—');
      const status = element('td');
      status.append(badge(post.status));
      const actions = element('td');
      const group = element('div', 'row-actions');
      group.append(button('Edit', 'edit', post.id), button('Delete', 'delete', post.id));
      actions.append(group);
      row.append(title, date, element('td', '', post.category), status);
      for (const key of model.metrics) row.append(element('td', 'number', measurement(post[key])));
      row.append(element('td', 'number', rate(model.engagement(post))), actions);
      return row;
    });
    if (!rows.length) {
      const row = element('tr');
      const cell = element('td', '', 'No posts match these filters.');
      cell.colSpan = 10;
      row.append(cell);
      rows.push(row);
    }
    byId('post-rows').replaceChildren(...rows);
  }

  function currentPage() {
    const page = location.hash.slice(1);
    return pageNames.includes(page) ? page : 'overview';
  }

  function renderPage() {
    const page = currentPage();
    if (samplePreview) byId('sample-exit').href = `index.html#${page}`;
    for (const section of pageNames) {
      byId(section).hidden = section !== page;
      const link = document.querySelector(`.studio-nav a[href="#${section}"]`);
      if (section === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (page === 'overview') renderOverview();
    if (page === 'calendar') renderCalendar();
    if (page === 'posts') renderPosts();
  }

  function setOptions(select, values) {
    select.append(...values.map(value => {
      const option = element('option', '', value);
      option.value = value;
      return option;
    }));
  }

  function formData() {
    return Object.fromEntries(new FormData(form));
  }

  function previewRate() {
    byId('editor-rate').value = rate(model.engagement(formData()));
  }

  function openEditor(post, date) {
    editorId = post?.id ?? null;
    form.reset();
    byId('form-error').hidden = true;
    byId('editor-title').textContent = post ? 'Edit post' : 'New post';
    for (const input of form.elements) {
      if (!input.name) continue;
      if (input.name === 'fictionalSample') {
        input.checked = Boolean(post?.fictionalSample) || samplePreview;
        input.disabled = samplePreview;
        continue;
      }
      if (post) input.value = post[input.name] ?? '';
      else if (input.name === 'date') input.value = date;
    }
    previewRate();
    editor.showModal();
  }

  setOptions(statusFilter, model.statuses);
  if (samplePreview) statusFilter.value = 'Published';
  setOptions(categoryFilter, categories);
  setOptions(form.elements.status, model.statuses);
  setOptions(form.elements.category, categories);

  document.addEventListener('click', (event) => {
    const action = event.target.closest('button');
    if (!action) return;
    const { add, edit, delete: remove, day } = action.dataset;
    if (add !== undefined) openEditor(null, add);
    if (edit !== undefined) {
      const post = posts.find(item => item.id === edit);
      if (post) openEditor(post);
    }
    if (remove !== undefined) {
      const post = posts.find(item => item.id === remove);
      if (!post) return;
      deleteId = post.id;
      deleteDialog.returnValue = '';
      byId('delete-name').textContent = `“${post.title}” will be removed from this browser.`;
      deleteDialog.showModal();
    }
    if (day !== undefined) {
      selectedDate = day;
      renderCalendar(true);
    }
  });

  form.addEventListener('input', previewRate);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let post;
    try {
      const id = editorId ?? `post-${Date.now()}-${++sequence}`;
      post = model.normalizePost({ ...formData(), fictionalSample: samplePreview || form.elements.fictionalSample.checked }, id, categories);
    } catch (error) {
      byId('form-error').textContent = error.message;
      byId('form-error').hidden = false;
      return;
    }
    posts = editorId ? posts.map(item => item.id === editorId ? post : item) : [...posts, post];
    if (currentPage() === 'calendar' && post.date) selectedDate = post.date;
    persist();
    editor.close();
    renderPage();
    const editButton = [...document.querySelectorAll('[data-edit]')].find(node => !node.closest('[hidden]') && node.dataset.edit === post.id);
    const fallback = currentPage() === 'calendar' ? byId('month-launch') : document.querySelector('.top [data-add]');
    (editButton || fallback).focus();
    announce(`${post.title} saved.`);
  });
  for (const id of ['close-editor', 'cancel-editor']) byId(id).addEventListener('click', () => editor.close());
  deleteDialog.addEventListener('close', () => {
    if (deleteDialog.returnValue === 'delete') {
      const post = posts.find(item => item.id === deleteId);
      posts = posts.filter(item => item.id !== deleteId);
      persist();
      renderPage();
      search.focus();
      announce(`${post.title} deleted.`);
    }
    deleteId = null;
  });
  for (const node of [search, statusFilter, categoryFilter]) node.addEventListener('input', renderPosts);
  byId('clear-filters').addEventListener('click', () => {
    search.value = statusFilter.value = categoryFilter.value = '';
    renderPosts();
    search.focus();
  });
  for (const [id, step] of [['month-prev', -1], ['month-next', 1]]) {
    byId(id).addEventListener('click', () => {
      selectedDate = `${model.moveMonth(selectedDate.slice(0, 7), step)}-01`;
      renderCalendar();
    });
  }
  byId('month-launch').addEventListener('click', () => {
    selectedDate = launchDate;
    renderCalendar();
  });
  window.initInstagramResearch({ byId, element, safeURL: model.safeURL, announce, samplePreview });
  window.addEventListener('hashchange', renderPage);
  renderPage();
})();
