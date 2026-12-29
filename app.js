(() => {
  const { majors, labs } = window.STEM_TREE_DATA;
  const nodes = document.querySelector('#tree-nodes');
  const scene = document.querySelector('#tree-scene');
  const activeCable = document.querySelector('.active-cable');
  const cards = document.querySelector('#lab-grid');
  const search = document.querySelector('#search');
  const university = document.querySelector('#university');
  const sort = document.querySelector('#sort');
  const breadcrumb = document.querySelector('#breadcrumb');
  const resultCount = document.querySelector('#result-count');
  const activeFilter = document.querySelector('#active-filter');
  const chips = document.querySelector('#discipline-chips');
  const empty = document.querySelector('#empty-state');
  const chemE = majors.find((major) => major.id === 'chemical-engineering');
  const majorPositions = {
    'chemical-engineering': [39.4, 55.8],
    biology: [27.5, 36.7],
    'computer-science': [72.1, 35],
    'mechanical-engineering': [26.8, 60.4],
    physics: [72.8, 58.1]
  };
  const disciplinePositions = {
    catalysis: [21.7, 24.3],
    electrochemistry: [40.1, 19.9],
    polymers: [55.8, 21.6],
    separations: [70, 28.4],
    bioprocess: [83.5, 43.7]
  };
  let selectedMajor = chemE.id;
  let selectedDiscipline = null;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const disciplineName = (id) => chemE.children.find((item) => item.id === id)?.label || '';
  const selectedMajorName = () => majors.find((major) => major.id === selectedMajor)?.label || 'STEM';

  function majorNodeMarkup(major) {
    const position = majorPositions[major.id];
    const active = major.id === selectedMajor;
    const comingSoon = !major.active;
    const shortLabel = major.id === 'computer-science' ? 'Computer Science' : major.id === 'mechanical-engineering' ? 'Mechanical Engineering' : major.label;
    return '<button class="tree-node node-major ' + (active ? 'is-active' : '') + (comingSoon ? ' node-soon' : '') + '" type="button" data-major="' + major.id + '" aria-pressed="' + active + '" title="' + (comingSoon ? 'Growing soon' : 'Explore ' + escapeHtml(major.label)) + '" style="--x:' + position[0] + '%;--y:' + position[1] + '%"><span class="node-mark" aria-hidden="true"></span><span>' + escapeHtml(shortLabel) + '</span>' + (comingSoon ? '<span class="soon-tag">Soon</span>' : '') + '</button>';
  }

  function disciplineNodeMarkup(discipline) {
    const position = disciplinePositions[discipline.id];
    const selected = discipline.id === selectedDiscipline;
    return '<button class="tree-node node-discipline ' + (selected ? 'is-selected' : '') + '" type="button" data-discipline="' + discipline.id + '" aria-pressed="' + selected + '" style="--x:' + position[0] + '%;--y:' + position[1] + '%"><span class="node-mark" aria-hidden="true"></span><span>' + escapeHtml(discipline.label) + '</span></button>';
  }

  function renderTree() {
    const root = '<button class="tree-node node-root" type="button" data-root aria-label="Reset tree to all Chemical Engineering labs" style="--x:50%;--y:86.5%"><span class="node-mark" aria-hidden="true"></span>STEM</button>';
    const majorMarkup = majors.map(majorNodeMarkup).join('');
    const disciplineMarkup = selectedMajor === chemE.id ? chemE.children.map(disciplineNodeMarkup).join('') : '';
    nodes.innerHTML = root + majorMarkup + disciplineMarkup;
    activeCable.classList.toggle('is-muted', selectedMajor !== chemE.id);

    nodes.querySelector('[data-root]').addEventListener('click', resetTree);
    nodes.querySelectorAll('[data-major]').forEach((button) => button.addEventListener('click', () => {
      selectedMajor = button.dataset.major;
      selectedDiscipline = null;
      renderTree();
      renderAll();
    }));
    nodes.querySelectorAll('[data-discipline]').forEach((button) => button.addEventListener('click', () => {
      selectedMajor = chemE.id;
      selectedDiscipline = selectedDiscipline === button.dataset.discipline ? null : button.dataset.discipline;
      renderTree();
      renderAll();
    }));
  }

  function renderBreadcrumb() {
    const parts = ['STEM', selectedMajorName()];
    parts.push(selectedMajor === chemE.id ? selectedDiscipline ? disciplineName(selectedDiscipline) : 'All sub-disciplines' : 'Growing soon');
    breadcrumb.innerHTML = parts.map((part, index) => (index ? '<span class="crumb-separator" aria-hidden="true">/</span>' : '') + '<span class="' + (index === parts.length - 1 ? 'crumb-current' : '') + '">' + escapeHtml(part) + '</span>').join('');
    document.querySelector('#reset-tree').hidden = selectedMajor === chemE.id && !selectedDiscipline && university.value === 'all' && !search.value;
    chips.querySelectorAll('.filter-chip').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.discipline === (selectedDiscipline || 'all'))));
  }

  function paperMarkup(paper, index, labId) {
    const panelId = 'breakdown-' + labId + '-' + index;
    return '<article class="paper"><div class="paper-topline"><h4 class="paper-title" title="' + escapeHtml(paper.title) + '">' + escapeHtml(paper.title) + '</h4><span class="paper-year">' + escapeHtml(paper.year) + '</span></div>' +
      '<div class="paper-actions"><a class="paper-link" href="' + escapeHtml(paper.url) + '" target="_blank" rel="noopener noreferrer">Paper ↗</a><button class="breakdown-toggle" type="button" aria-expanded="false" aria-controls="' + panelId + '" data-panel="' + panelId + '">Breakdown</button></div>' +
      '<div class="breakdown" id="' + panelId + '"><div class="breakdown-inner"><div class="breakdown-content"><p><strong>Problem</strong> ' + escapeHtml(paper.problem) + '</p><p><strong>Method</strong> ' + escapeHtml(paper.method) + '</p><p><strong>Takeaway</strong> ' + escapeHtml(paper.why) + '</p><div class="breakdown-disclaimer">Simplified overview — verify technical claims against the linked paper.</div></div></div></div></article>';
  }

  function cardMarkup(lab) {
    const tags = lab.disciplines.map((id) => '<span class="discipline-tag">' + escapeHtml(disciplineName(id)) + '</span>').join('');
    const visiblePapers = selectedDiscipline && lab.id === 'supplied-paper-shelf' ? lab.papers.filter((paper) => paper.disciplines?.includes(selectedDiscipline)) : lab.papers;
    const papers = visiblePapers.map((paper, index) => paperMarkup(paper, index, lab.id)).join('');
    const date = lab.id === 'supplied-paper-shelf' ? 'SOURCE PAPERS' : lab.latestDate.slice(0, 7);
    const paperLabel = lab.id === 'supplied-paper-shelf' ? 'SUPPLIED PAPERS' : 'RECENT PAPERS';
    return '<article class="lab-card"><div class="card-meta"><span class="university-badge">' + escapeHtml(lab.university) + '</span><time class="lab-date" datetime="' + escapeHtml(lab.latestDate) + '">' + escapeHtml(date) + '</time></div>' +
      '<h3>' + escapeHtml(lab.name) + '</h3><p class="pi-name">' + escapeHtml(lab.professor) + ' · ' + escapeHtml(lab.universityName) + '</p>' +
      '<div class="tag-list">' + tags + '</div><p class="lab-description">' + escapeHtml(lab.description) + '</p>' +
      (lab.id === 'supplied-paper-shelf' ? '' : '<div class="card-meta"><span class="lab-date">SAMPLE GROUP</span><a class="official-link" href="' + escapeHtml(lab.site) + '" target="_blank" rel="noopener noreferrer">Lab site ↗</a></div>') +
      '<div class="papers-heading">' + paperLabel + '<span>' + visiblePapers.length + '</span></div>' + papers + '</article>';
  }

  function renderAll() {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = labs.filter((lab) => {
      const belongsToMajor = selectedMajor === chemE.id ? (!lab.major || lab.major === chemE.id) : lab.major === selectedMajor;
      const matchesDiscipline = !selectedDiscipline || lab.disciplines.includes(selectedDiscipline) || lab.papers.some((paper) => paper.disciplines?.includes(selectedDiscipline));
      const matchesUniversity = university.value === 'all' || lab.university === university.value;
      const searchText = [lab.name, lab.professor, lab.universityName, lab.keywords, ...lab.papers.map((paper) => paper.title)].join(' ').toLocaleLowerCase();
      return belongsToMajor && matchesDiscipline && matchesUniversity && (!query || searchText.includes(query));
    });
    if (sort.value === 'university') visible.sort((a, b) => a.universityName.localeCompare(b.universityName));
    else visible.sort((a, b) => new Date(b.latestDate) - new Date(a.latestDate));
    cards.innerHTML = visible.map(cardMarkup).join('');

    const paperTotal = visible.reduce((total, lab) => total + lab.papers.length, 0);
    resultCount.textContent = visible.length + ' GROUPS  /  ' + paperTotal + ' PAPERS';
    empty.hidden = visible.length > 0;
    activeFilter.hidden = !selectedDiscipline && selectedMajor === chemE.id && university.value === 'all' && !query;
    activeFilter.textContent = [selectedMajor !== chemE.id && selectedMajorName(), selectedDiscipline && disciplineName(selectedDiscipline), university.value !== 'all' && university.value, query && 'Search: ' + query].filter(Boolean).join('  /  ');
    renderBreadcrumb();
    cards.querySelectorAll('.breakdown-toggle').forEach((button) => button.addEventListener('click', () => {
      const panel = document.getElementById(button.dataset.panel);
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      panel.classList.toggle('open', !open);
    }));
  }

  function renderChips() {
    chips.innerHTML = '<button class="filter-chip" type="button" data-discipline="all" aria-pressed="true">All ChemE</button>' + chemE.children.map((item) => '<button class="filter-chip" type="button" data-discipline="' + item.id + '" aria-pressed="false">' + escapeHtml(item.label) + '</button>').join('');
    chips.querySelectorAll('.filter-chip').forEach((button) => button.addEventListener('click', () => {
      selectedMajor = chemE.id;
      selectedDiscipline = button.dataset.discipline === 'all' ? null : button.dataset.discipline;
      renderTree();
      renderAll();
    }));
  }

  function resetTree() {
    selectedMajor = chemE.id;
    selectedDiscipline = null;
    university.value = 'all';
    search.value = '';
    renderTree();
    renderAll();
  }

  document.querySelector('#reset-tree').addEventListener('click', resetTree);
  document.querySelector('#filters').addEventListener('submit', (event) => event.preventDefault());
  search.addEventListener('input', renderAll);
  university.addEventListener('change', renderAll);
  sort.addEventListener('change', renderAll);
  document.querySelector('#clear-filters').addEventListener('click', () => {
    resetTree();
    search.focus();
  });
  renderChips();
  renderTree();
  renderAll();
})();
