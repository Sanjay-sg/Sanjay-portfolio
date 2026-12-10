document.documentElement.classList.add('js-ready');

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav-links');
menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  menu?.classList.toggle('open', !expanded);
});
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menu.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation');
}));

const year = document.getElementById('current-year');
if (year) year.textContent = new Date().getFullYear();

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

const repositories = window.PORTFOLIO_REPOSITORIES || [];
const filters = document.getElementById('repo-filters');
const grid = document.getElementById('repo-grid');
const search = document.getElementById('repo-search');
const count = document.getElementById('repo-count');
const empty = document.getElementById('repo-empty');
const moreButton = document.getElementById('repo-more');

if (filters && grid && search && count && empty && moreButton) {
  const categories = ['All', ...new Set(repositories.map((repo) => repo.category))];
  const pageSize = 12;
  let activeCategory = 'All';
  let visibleCount = pageSize;

  function makeFilter(category) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter-chip';
    button.textContent = category;
    button.setAttribute('aria-pressed', String(category === activeCategory));
    button.addEventListener('click', () => {
      activeCategory = category;
      visibleCount = pageSize;
      filters.querySelectorAll('button').forEach((chip) => chip.setAttribute('aria-pressed', String(chip.textContent === activeCategory)));
      renderRepositories();
    });
    return button;
  }

  function repositoryMatches(repo, term) {
    const haystack = [repo.name, repo.description, repo.language, repo.category, repo.upstream].join(' ').toLowerCase();
    return (!term || haystack.includes(term)) && (activeCategory === 'All' || repo.category === activeCategory);
  }

  function makeRepositoryCard(repo) {
    const card = document.createElement('article');
    card.className = 'repo-card';
    const top = document.createElement('div');
    top.className = 'repo-card-top';
    const heading = document.createElement('h3');
    heading.textContent = repo.name;
    const arrow = document.createElement('span');
    arrow.className = 'repo-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    top.append(heading, arrow);
    const meta = document.createElement('div');
    meta.className = 'repo-meta';
    const category = document.createElement('span');
    category.className = 'repo-tag';
    category.textContent = repo.category;
    meta.append(category);
    if (repo.language) {
      const language = document.createElement('span');
      language.className = 'repo-tag';
      language.textContent = repo.language;
      meta.append(language);
    }
    if (repo.fork) {
      const fork = document.createElement('span');
      fork.className = 'repo-tag repo-tag-fork';
      fork.textContent = 'Fork';
      meta.append(fork);
    }
    const summary = document.createElement('p');
    summary.className = 'repo-desc';
    summary.textContent = repo.description || (repo.fork ? 'Forked repository' : 'Public repository');
    card.append(top, meta, summary);
    if (repo.upstream) {
      const upstream = document.createElement('div');
      upstream.className = 'repo-upstream';
      upstream.append(document.createTextNode('Upstream: '));
      const sourceLink = document.createElement('a');
      sourceLink.href = `https://github.com/${repo.upstream}`;
      sourceLink.target = '_blank';
      sourceLink.rel = 'noreferrer';
      sourceLink.textContent = repo.upstream;
      upstream.append(sourceLink);
      card.append(upstream);
    }
    card.tabIndex = 0;
    card.setAttribute('role', 'link');
    card.setAttribute('aria-label', `${repo.name}${repo.fork ? ', forked repository' : ''}. Open on GitHub`);
    card.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      window.open(repo.url, '_blank', 'noopener,noreferrer');
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        window.open(repo.url, '_blank', 'noopener,noreferrer');
      }
    });
    return card;
  }

  function renderRepositories() {
    const term = search.value.trim().toLowerCase();
    const matches = repositories.filter((repo) => repositoryMatches(repo, term));
    const visible = matches.slice(0, visibleCount);
    grid.replaceChildren(...visible.map(makeRepositoryCard));
    count.textContent = `${matches.length} ${matches.length === 1 ? 'repository' : 'repositories'}${activeCategory !== 'All' ? ` · ${activeCategory}` : ''}`;
    empty.hidden = matches.length > 0;
    moreButton.hidden = matches.length <= visible.length;
    moreButton.disabled = matches.length <= visible.length;
    moreButton.setAttribute('aria-label', `Show more repositories; ${matches.length - visible.length} remaining`);
  }

  filters.replaceChildren(...categories.map(makeFilter));
  search.addEventListener('input', () => {
    visibleCount = pageSize;
    renderRepositories();
  });
  moreButton.addEventListener('click', () => {
    visibleCount += pageSize;
    renderRepositories();
  });
  renderRepositories();
}


const roleText = document.getElementById('role-text');
const roleTitles = [
  'A Data Scientist',
  'A Data Analyst',
  'A Data Engineer',
  'A Machine Learning Engineer',
  'An NLP Developer',
  'A Possibilities Analyst',
  'A Data Visualization Enthusiast'
];
if (roleText && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let roleIndex = 0;
  window.setInterval(() => {
    roleText.classList.add('is-changing');
    window.setTimeout(() => {
      roleIndex = (roleIndex + 1) % roleTitles.length;
      roleText.textContent = roleTitles[roleIndex];
      roleText.classList.remove('is-changing');
    }, 220);
  }, 2600);
}
