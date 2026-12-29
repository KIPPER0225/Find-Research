(() => {
  const { majors, labs } = window.STEM_TREE_DATA;
  const tree = document.querySelector('#tree-map');
  const cards = document.querySelector('#lab-grid');
  const search = document.querySelector('#search');
  const university = document.querySelector('#university');
  const sort = document.querySelector('#sort');
  const breadcrumb = document.querySelector('#breadcrumb');
  const count = document.querySelector('#result-count');
  const activeFilter = document.querySelector('#active-filter');
  const empty = document.querySelector('#empty-state');
  let selectedDiscipline = null;
  let chemEOpen = true;

  const byId = (id) => majors.find((major) => major.id === id);
  const disciplineName = (id) => byId('chemical-engineering').children.find((item) => item.id === id)?.label;
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

  function renderTree() {
    const chemE = byId('chemical-engineering');
    tree.innerHTML = '<div class="tree-root-wrap"><button class="tree-root" type="button" aria-label="STEM root">STEM</button></div>' +
      '<div class="major-list" aria-label="STEM majors">' + majors.map((major) => {
        const upcoming = !major.active;
        return '<button class="tree-node ' + (major.active ? 'active' : 'upcoming') + '" type="button" data-major="' + major.id + '" ' + (upcoming ? 'aria-disabled="true" title="Coming soon"' : 'aria-expanded="' + chemEOpen + '"') + '><span class="node-dot"></span>' + escapeHtml(major.label) + (upcoming ? '<span class="coming-badge">SOON</span>' : '') + '</button>';
      }).join('') + '</div>' +
      (chemEOpen ? '<div class="discipline-list" aria-label="Chemical Engineering sub-disciplines">' + chemE.children.map((item) => '<button class="tree-node ' + (selectedDiscipline === item.id ? 'selected' : '') + '" type="button" data-discipline="' + item.id + '" aria-pressed="' + (selectedDiscipline === item.id) + '"><span class="node-dot"></span>' + escapeHtml(item.label) + '</button>').join('') + '</div>' : '');

    tree.querySelector('[data-major="chemical-engineering"]').addEventListener('click', () => {
      chemEOpen = !chemEOpen;
      if (!chemEOpen) selectedDiscipline = null;
      renderTree();
      renderAll();
    });
    tree.querySelectorAll('[data-discipline]').forEach((button) => button.addEventListener('click', () => {
      selectedDiscipline = selectedDiscipline === button.dataset.discipline ? null : button.dataset.discipline;
      renderTree();
      renderAll();
    }));
    tree.querySelectorAll('.upcoming').forEach((button) => button.addEventListener('click', () => {
      button.title = 'This STEM branch is coming soon.';
    }));
  }

  function renderBreadcrumb() {
    const pieces = ['STEM', 'Chemical Engineering'];
    if (selectedDiscipline) pieces.push(disciplineName(selectedDiscipline));
    breadcrumb.innerHTML = pieces.map((piece, index) => (index ? '<span aria-hidden="true">›</span>' : '') + '<span class="crumb' + (index === pieces.length - 1 ? ' current' : '') + '">' + escapeHtml(piece) + '</span>').join('');
    document.querySelector('#reset-tree').hidden = !selectedDiscipline;
  }

  function paperMarkup(paper, index, labId) {
    const panelId = 'breakdown-' + labId + '-' + index;
    return '<article class="paper"><h4 class="paper-title">' + escapeHtml(paper.title) + ' <span class="paper-year">(' + escapeHtml(paper.year) + ')</span></h4>' +
      '<div class="paper-actions"><a class="paper-link" href="' + escapeHtml(paper.url) + '" target="_blank" rel="noopener noreferrer">Read actual paper ↗</a>' +
      '<button class="breakdown-toggle" type="button" aria-expanded="false" aria-controls="' + panelId + '" data-panel="' + panelId + '">▼ Plain-English breakdown</button></div>' +
      '<div class="breakdown" id="' + panelId + '"><div class="breakdown-inner"><div class="breakdown-content"><p><strong>The Problem:</strong> ' + escapeHtml(paper.problem) + '</p><p><strong>How They Tested It:</strong> ' + escapeHtml(paper.method) + '</p><p><strong>Why It Matters:</strong> ' + escapeHtml(paper.why) + '</p><div class="breakdown-disclaimer">Simplified overview — always verify technical claims against the linked paper.</div></div></div></div></article>';
  }

  function cardMarkup(lab) {
    const tags = lab.disciplines.map((id) => '<span class="discipline-tag">' + escapeHtml(disciplineName(id)) + '</span>').join('');
    return '<article class="lab-card"><div class="card-top"><h3>' + escapeHtml(lab.name) + '</h3><span class="university-badge">' + escapeHtml(lab.university) + '</span></div>' +
      '<p class="pi-name">' + escapeHtml(lab.professor) + ' · ' + escapeHtml(lab.universityName) + '</p><div class="tag-list">' + tags + '</div>' +
      '<p class="lab-description">' + escapeHtml(lab.description) + '</p><div class="lab-meta"><span>LATEST SAMPLE PAPER · ' + escapeHtml(lab.latestDate) + '</span><a class="official-link" href="' + escapeHtml(lab.site) + '" target="_blank" rel="noopener noreferrer">Official lab site ↗</a></div>' +
      '<div class="papers-heading">' + (lab.id === 'supplied-paper-shelf' ? 'SUPPLIED PAPERS <span>(METADATA TO VERIFY)</span>' : 'RECENT PAPERS <span>(SAMPLE RECORDS)</span>') + '</div>' + lab.papers.map((paper, index) => paperMarkup(paper, index, lab.id)).join('') + '</article>';
  }

  function renderAll() {
    renderBreadcrumb();
    const query = search.value.trim().toLocaleLowerCase();
    let visible = labs.filter((lab) => {
      const matchesDiscipline = !selectedDiscipline || lab.disciplines.includes(selectedDiscipline);
      const matchesUniversity = university.value === 'all' || lab.university === university.value;
      const searchable = [lab.name, lab.professor, lab.universityName, lab.keywords, ...lab.papers.map((paper) => paper.title)].join(' ').toLocaleLowerCase();
      return matchesDiscipline && matchesUniversity && (!query || searchable.includes(query));
    });
    if (sort.value === 'university') visible.sort((a, b) => a.universityName.localeCompare(b.universityName));
    else visible.sort((a, b) => new Date(b.latestDate) - new Date(a.latestDate));
    cards.innerHTML = visible.map(cardMarkup).join('');
    count.textContent = visible.length + (visible.length === 1 ? ' GROUP' : ' GROUPS') + ' · SAMPLE DATA';
    empty.hidden = visible.length > 0;
    activeFilter.hidden = !selectedDiscipline && university.value === 'all' && !query;
    activeFilter.textContent = [selectedDiscipline && disciplineName(selectedDiscipline), university.value !== 'all' && university.value, query && 'Search: “' + query + '”'].filter(Boolean).join('  /  ');
    cards.querySelectorAll('.breakdown-toggle').forEach((button) => button.addEventListener('click', () => {
      const panel = document.getElementById(button.dataset.panel);
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      button.textContent = (open ? '▼' : '▲') + ' Plain-English breakdown';
      panel.classList.toggle('open', !open);
    }));
  }

  document.querySelector('#reset-tree').addEventListener('click', () => {
    selectedDiscipline = null;
    chemEOpen = true;
    renderTree();
    renderAll();
  });
  document.querySelector('#filters').addEventListener('submit', (event) => event.preventDefault());
  search.addEventListener('input', renderAll);
  university.addEventListener('change', renderAll);
  sort.addEventListener('change', renderAll);
  document.querySelector('#clear-filters').addEventListener('click', () => {
    search.value = '';
    university.value = 'all';
    selectedDiscipline = null;
    chemEOpen = true;
    renderTree();
    renderAll();
    search.focus();
  });
  renderTree();
  renderAll();
})();
