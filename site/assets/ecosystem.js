// Hardware fit: the tier header over "Choosing a project" sticks while you read
// the rows below it. Pick a tier to light up that column on every row.
(() => {
  const guide = document.getElementById('which-to-pick');
  const bar = guide && guide.querySelector('.fit-bar');
  if (!bar) return;

  const toggle = bar.querySelector('.fit-toggle');
  const tierButtons = [...bar.querySelectorAll('[data-tier]')];
  const cells = [...guide.querySelectorAll('.fit li[data-tier]')];
  const status = bar.querySelector('#fit-status');

  function setOpen(open) {
    bar.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Hide specs' : 'Show specs';
  }
  const wide = window.matchMedia('(min-width: 700px)');
  toggle.hidden = false;
  setOpen(wide.matches);
  toggle.addEventListener('click', () => setOpen(!bar.classList.contains('open')));

  function pick(tier) {
    if (tier) guide.dataset.tier = tier;
    else delete guide.dataset.tier;
    for (const b of tierButtons) b.setAttribute('aria-pressed', String(b.dataset.tier === tier));
    for (const li of cells) li.classList.toggle('on', li.dataset.tier === tier);
    const name = tier && bar.querySelector(`[data-tier="${tier}"] b`).textContent;
    status.textContent = name ? `Showing fit for ${name}. Press again to clear.` : 'Showing all tiers.';
  }
  for (const b of tierButtons) {
    b.addEventListener('click', () => pick(guide.dataset.tier === b.dataset.tier ? null : b.dataset.tier));
  }

  // Shadow once the bar is pinned to the top of the viewport.
  if ('IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    bar.before(sentinel);
    new IntersectionObserver(([entry]) => {
      bar.classList.toggle('stuck', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(sentinel);
  }

  // Arriving from "Choose a project": open the specs and draw the eye to the bar.
  function arrive() {
    if (location.hash !== '#which-to-pick') return;
    if (wide.matches) setOpen(true);
    bar.classList.remove('flash');
    void bar.offsetWidth;
    bar.classList.add('flash');
  }
  window.addEventListener('hashchange', arrive);
  document.querySelectorAll('a[href="#which-to-pick"]').forEach(a => a.addEventListener('click', () => setTimeout(arrive)));
  arrive();
})();

(() => {
  const bar = document.querySelector('.dir-controls');
  if (!bar) return;
  bar.hidden = false;

  const searchInput = bar.querySelector('#dir-search');
  const catButtons = [...bar.querySelectorAll('[data-filter-cat]')];
  const osSelect = bar.querySelector('#dir-os');
  const weightsToggle = bar.querySelector('#dir-weights');
  const countEl = bar.querySelector('.dir-count');
  const emptyEl = document.querySelector('.dir-empty');
  const resetBtn = document.querySelector('.dir-reset');

  const itemSelector = 'article[data-cat], aside[data-resource]';
  const items = [...document.querySelector('.entries').querySelectorAll(itemSelector)];
  const shellRows = [...document.querySelectorAll('#shells-entry tbody tr[data-os]')];
  const sections = [...document.querySelectorAll('.entries > section[id]')].filter(s => s.id !== 'contribute');
  const groups = [...document.querySelectorAll('.entries .group-label')];

  const shellIntro = document.querySelector('.shell-intro');
  const links = [...document.querySelectorAll('.index a[href^="#"]')];

  // A project can mention another repository in its caveats. For an exact
  // owner/repo query, use the source links instead of those mentions.
  const repositories = new Map();
  for (const link of document.querySelectorAll('.entries a[href^="https://github.com/"]')) {
    const key = link.pathname.toLowerCase().split('/').slice(1, 3).join('/');
    const entry = link.closest(`tr[data-os], .shell-intro, ${itemSelector}`);
    if (!entry || !key.includes('/')) continue;
    if (!repositories.has(key)) repositories.set(key, new Set());
    repositories.get(key).add(entry);
  }

  function markSection() {
    for (const link of links) {
      if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  markSection();
  window.addEventListener('hashchange', markSection);

  let activeCat = 'all';

  function apply() {
    const q = (searchInput.value || '').trim().toLowerCase();
    const repo = repositories.get(q.replace(/^(https?:\/\/)?github\.com\//, '').replace(/\/$/, ''));
    const matchesSearch = el => repo ? repo.has(el) : !q || (el.dataset.search || el.textContent).toLowerCase().includes(q);
    const os = osSelect.value;
    const onlyWeights = weightsToggle.checked;

    let visibleCount = 0;
    let hasResources = false;

    for (const el of items) {
      const cat = el.dataset.cat || el.dataset.resource;
      const hasWeights = el.dataset.weights === 'true';
      const elOs = (el.dataset.os || '').toLowerCase();

      const matchCat = activeCat === 'all' || cat === activeCat;
      const matchWeights = !onlyWeights || hasWeights;
      const matchOs = os === 'all' || elOs.includes(os) || elOs === 'any';

      // Special handling for the shells container that holds the "More open shells" table
      if (el.id === 'shells-entry') {
        let matchedRows = 0;
        for (const row of shellRows) {
          const rOs = (row.dataset.os || '').toLowerCase();
          const ok = matchCat && !onlyWeights && (os === 'all' || rOs.includes(os)) && matchesSearch(row);
          row.hidden = !ok;
          if (ok) matchedRows++;
        }
        const leadMatches = matchCat && !onlyWeights && matchOs && matchesSearch(shellIntro);
        shellIntro.hidden = !leadMatches;
        const showEl = leadMatches || matchedRows > 0;
        el.hidden = !showEl;
        const tableWrap = el.querySelector('.dir-table-wrap');
        if (tableWrap) tableWrap.hidden = matchedRows === 0;
        // The feed groups the voice shells into one directory entry.
        if (showEl) visibleCount++;
        continue;
      }

      const ok = matchCat && matchWeights && matchOs && matchesSearch(el);
      el.hidden = !ok;
      if (ok && el.dataset.resource) hasResources = true;
      else if (ok) visibleCount++;
    }

    // Hide empty group labels
    for (const grp of groups) {
      let next = grp.nextElementSibling;
      let anyVisible = false;
      while (next && !next.classList.contains('group-label')) {
        if (next.tagName === 'ARTICLE' && !next.hidden) {
          anyVisible = true;
          break;
        }
        next = next.nextElementSibling;
      }
      grp.hidden = !anyVisible;
    }

    // Hide empty top-level sections
    for (const sec of sections) {
      const anyVisible = [...sec.querySelectorAll(itemSelector)].some(a => !a.hidden);
      sec.hidden = !anyVisible;
    }

    // Keep the index in sync with filtered sections, headings and projects.
    for (const link of links) {
      const target = document.getElementById(link.hash.slice(1));
      link.hidden = !target || !!target.closest('[hidden]');
    }

    if (countEl) {
      countEl.textContent = visibleCount === 1 ? '1 entry' : `${visibleCount} entries`;
      if (!visibleCount && hasResources) countEl.textContent = 'Community lists';
    }
    if (emptyEl) emptyEl.hidden = visibleCount > 0 || hasResources;
  }

  for (const btn of catButtons) {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.filterCat;
      for (const b of catButtons) b.setAttribute('aria-pressed', String(b === btn));
      apply();
    });
  }
  searchInput.addEventListener('input', apply);
  osSelect.addEventListener('change', apply);
  weightsToggle.addEventListener('change', apply);

  function reset() {
    activeCat = 'all';
    for (const b of catButtons) b.setAttribute('aria-pressed', String(b.dataset.filterCat === 'all'));
    searchInput.value = '';
    osSelect.value = 'all';
    weightsToggle.checked = false;
    apply();
  }
  resetBtn.addEventListener('click', () => {
    reset();
    searchInput.focus();
  });

  // Matrix links, citations and browser history can target filtered entries.
  function revealProject(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target?.closest('.entries [hidden]')) return;
    reset();
    target.scrollIntoView();
  }
  document.querySelector('.directory').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey) revealProject(link.hash);
  });
  window.addEventListener('hashchange', () => revealProject(location.hash));

  apply();
  revealProject(location.hash);
})();
