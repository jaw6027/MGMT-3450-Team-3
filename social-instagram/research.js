(function () {
  'use strict';

  window.initInstagramResearch = function ({ byId, element, safeURL, announce, samplePreview }) {
    const storageKey = 'profitlane.instagram.competitors.v1';
    const editor = byId('competitor-editor');
    const form = byId('competitor-form');
    const deleteDialog = byId('competitor-delete');
    const add = byId('add-competitor');
    const picker = byId('comparison-competitor');
    const storageWarning = byId('research-storage');
    const defaultIdea = byId('comparison-idea').textContent;
    let editingId = null;
    let deletingId = null;
    let sequence = 0;
    let storageReadable = true;
    let competitors = samplePreview ? [
      {
        id: 'sample-lane', name: 'Lane Notes Studio', handle: 'fictional_lane_notes', url: '',
        themes: 'Lane breakdowns and quick rate-per-mile Reels.',
        frequency: '4 Reels in the past 2 weeks.',
        notes: 'The examples show loaded miles. Miles from the truck to pickup are usually left out.',
        idea: 'Film a 25-second two-offer Reel. Show loaded miles and miles to pickup side by side, then ask which offer the dispatcher would look at first.',
      },
      {
        id: 'sample-dock', name: 'Dock Window Desk', handle: 'fictional_dock_desk', url: '',
        themes: 'Appointment checklists and Stories about delays at receivers.',
        frequency: '2 carousels and 3 Stories in the past 2 weeks.',
        notes: 'Several Story replies ask how to tell when the free-time window ends.',
        idea: 'Run a fictional detention-time Story quiz. Reveal the math on the next frame and remind viewers to check the written terms and required documentation.',
      },
      {
        id: 'sample-rate', name: 'Rate Call Workshop', handle: 'fictional_rate_calls', url: '',
        themes: 'Sample broker calls and short rate negotiation tips.',
        frequency: '3 Reels and 1 carousel in the past 2 weeks.',
        notes: 'The audience sees the opening ask but rarely sees how to prepare a response when the broker pushes back.',
        idea: 'Post a four-slide rate-call prep carousel with total miles, one schedule constraint, a sample rate ask, and one follow-up question.',
      },
    ].map(row => normalize(row, row.id)) : load();
    byId('research-sample-link').hidden = samplePreview;

    function normalize(row, id) {
      const fields = ['name', 'handle', 'url', 'themes', 'frequency', 'notes', 'idea'];
      const draft = Object.fromEntries(fields.map(key => [key, String(row[key] ?? '').trim()]));
      if (!draft.name || draft.name.length > 120) throw new Error('Enter a competitor name of 1 to 120 characters.');
      if (draft.handle && !/^@?[a-z0-9._]{1,30}$/i.test(draft.handle)) {
        throw new Error('Enter an Instagram handle using letters, numbers, periods, or underscores.');
      }
      const url = safeURL(draft.url);
      if (draft.url && !url) throw new Error('Enter an HTTP or HTTPS profile link.');
      return { id, ...draft, handle: draft.handle ? '@' + draft.handle.replace(/^@/, '') : '', url };
    }

    function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
        if (!Array.isArray(saved)) throw new Error('Expected saved competitors.');
        const ids = new Set();
        return saved.map(row => {
          if (typeof row?.id !== 'string' || !row.id || ids.has(row.id)) throw new Error('Invalid competitor ID.');
          ids.add(row.id);
          return normalize(row, row.id);
        });
      } catch {
        storageReadable = false;
        storageWarning.textContent = 'Saved competitor records could not be read. New entries will last only for this session.';
        storageWarning.hidden = false;
        return [];
      }
    }

    function save() {
      if (samplePreview || !storageReadable) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify(competitors));
        storageWarning.hidden = true;
      } catch {
        storageWarning.textContent = 'Browser storage is unavailable. Competitor changes will last only for this session.';
        storageWarning.hidden = false;
      }
    }

    function action(label, callback) {
      const node = element('button', 'button outline small', label);
      node.type = 'button';
      node.addEventListener('click', callback);
      return node;
    }

    function openEditor(competitor) {
      editingId = competitor?.id ?? null;
      form.reset();
      byId('competitor-error').hidden = true;
      byId('competitor-editor-title').textContent = competitor ? 'Edit competitor' : 'Add competitor';
      if (competitor) {
        for (const field of form.elements) {
          if (field.name) field.value = competitor[field.name];
        }
      }
      editor.showModal();
    }

    function confirmDelete(competitor) {
      deletingId = competitor.id;
      deleteDialog.returnValue = '';
      byId('competitor-delete-name').textContent = `“${competitor.name}” will be removed from this browser.`;
      deleteDialog.showModal();
    }

    function competitorCard(competitor) {
      const card = element('article', 'competitor-card');
      const title = element('h3', '', competitor.name);
      const identity = element('div', 'competitor-identity');
      if (competitor.handle) identity.append(element('span', '', competitor.handle));
      if (samplePreview) identity.append(element('span', '', 'Fictional sample'));
      if (competitor.url) {
        const link = element('a', '', 'Open profile');
        link.href = competitor.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        identity.append(link);
      }
      const observations = element('dl', 'competitor-observations');
      for (const [field, label] of [['themes', 'Content themes'], ['frequency', 'Posting frequency'], ['notes', 'Notes']]) {
        if (competitor[field]) observations.append(element('dt', '', label), element('dd', '', competitor[field]));
      }
      const actions = element('div', 'competitor-actions');
      actions.append(
        action('Edit', () => openEditor(competitor)),
        action('Delete', () => confirmDelete(competitor))
      );
      card.append(title, identity, observations, actions);
      return card;
    }

    function renderComparison() {
      const selected = competitors.find(competitor => competitor.id === picker.value);
      for (const field of ['themes', 'frequency', 'notes']) {
        byId(`comparison-${field}`).textContent = selected ? selected[field] || 'Not recorded.' : 'Add a competitor to compare.';
      }
      byId('comparison-idea').textContent = selected?.idea || defaultIdea;
    }

    function render(preferredId = picker.value) {
      const ordered = [...competitors].sort((a, b) => a.name.localeCompare(b.name));
      const list = byId('competitor-list');
      const count = ordered.length;
      byId('competitor-count').textContent = `${count} ${count === 1 ? 'account' : 'accounts'} recorded`;
      list.replaceChildren(...ordered.map(competitorCard));
      if (!count) list.append(element('p', 'empty', 'No competitors recorded yet. Add an account to start a comparison.'));
      picker.replaceChildren(...ordered.map(competitor => {
        const label = competitor.handle ? `${competitor.name} · ${competitor.handle}` : competitor.name;
        const option = element('option', '', label);
        option.value = competitor.id;
        return option;
      }));
      byId('comparison-picker').hidden = count === 0;
      if (preferredId && ordered.some(competitor => competitor.id === preferredId)) picker.value = preferredId;
      renderComparison();
    }

    add.addEventListener('click', () => openEditor());
    picker.addEventListener('change', renderComparison);
    for (const id of ['close-competitor', 'cancel-competitor']) {
      byId(id).addEventListener('click', () => editor.close());
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      let competitor;
      try {
        const id = editingId ?? globalThis.crypto?.randomUUID?.() ?? `competitor-${Date.now()}-${++sequence}`;
        competitor = normalize(Object.fromEntries(new FormData(form)), id);
      } catch (error) {
        byId('competitor-error').textContent = error.message;
        byId('competitor-error').hidden = false;
        return;
      }
      competitors = editingId ? competitors.map(row => row.id === editingId ? competitor : row) : [...competitors, competitor];
      save();
      editor.close();
      render(competitor.id);
      picker.focus();
      announce(`${competitor.name} saved.`);
    });

    deleteDialog.addEventListener('close', () => {
      if (deleteDialog.returnValue === 'delete') {
        const competitor = competitors.find(row => row.id === deletingId);
        competitors = competitors.filter(row => row.id !== deletingId);
        save();
        render();
        add.focus();
        announce(`${competitor.name} deleted.`);
      }
      deletingId = null;
    });

    render();
  };
})();
