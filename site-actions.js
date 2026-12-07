const publicationRows = [...document.querySelectorAll('.publications-table tr[data-tags]')];
const tagFilter = document.querySelector('#tagFilter');
const status = document.querySelector('#filter-status');

function matchesTopic(row, topic) {
  return topic === 'all' || row.dataset.tags.split(',').includes(topic);
}

function updateAuthorToggles() {
  for (const row of publicationRows) {
    if (row.hidden) continue;
    const shell = row.querySelector('.publication-authors-shell');
    const authors = shell.querySelector('.publication-authors');
    const toggle = shell.querySelector('.publication-authors-toggle');
    const wasExpanded = shell.classList.contains('expanded');
    shell.classList.remove('expanded');
    const hasOverflow = authors.scrollHeight > authors.clientHeight + 1;
    if (wasExpanded) shell.classList.add('expanded');
    toggle.hidden = !hasOverflow;
  }
}

publicationRows.forEach((row, index) => {
  const shell = row.querySelector('.publication-authors-shell');
  const authors = shell.querySelector('.publication-authors');
  authors.id = `publication-authors-${index + 1}`;
  const toggle = document.createElement('button');
  toggle.className = 'publication-authors-toggle';
  toggle.type = 'button';
  toggle.textContent = '▶';
  toggle.setAttribute('aria-controls', authors.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Expand author list');
  toggle.addEventListener('click', () => {
    const expanded = shell.classList.toggle('expanded');
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', expanded ? 'Collapse author list' : 'Expand author list');
    toggle.textContent = expanded ? '▼' : '▶';
  });
  shell.append(toggle);
});

for (const button of tagFilter.querySelectorAll('.tag-btn')) {
  const count = document.createElement('span');
  count.className = 'tag-count';
  count.textContent = publicationRows.filter(row => matchesTopic(row, button.dataset.tag)).length;
  count.setAttribute('aria-hidden', 'true');
  button.append(count);
}
tagFilter.hidden = false;

tagFilter.addEventListener('click', event => {
  const selected = event.target.closest('.tag-btn');
  if (!selected) return;
  for (const button of tagFilter.querySelectorAll('.tag-btn')) {
    button.classList.toggle('active', button === selected);
    button.setAttribute('aria-pressed', String(button === selected));
  }
  let count = 0;
  for (const row of publicationRows) {
    row.hidden = !matchesTopic(row, selected.dataset.tag);
    if (!row.hidden) count += 1;
  }
  updateAuthorToggles();
  status.textContent = `${count} publication${count === 1 ? '' : 's'} shown.`;
});

const publicationTable = document.querySelector('.publications-table');
const authorsObserver = new ResizeObserver(updateAuthorToggles);
authorsObserver.observe(publicationTable);
document.fonts.ready.then(updateAuthorToggles);

const toast = document.querySelector('#toast');
let toastTimer;

async function copyText(text, event) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.className = 'sr-only';
    document.body.append(field);
    field.select();
    copied = document.execCommand('copy');
    field.remove();
    event.currentTarget?.focus();
  }

  toast.textContent = copied ? 'Copied' : 'Copy unavailable';
  const x = event.clientX ? Math.min(Math.max(event.clientX, 70), innerWidth - 70) : innerWidth / 2;
  toast.style.setProperty('--toast-x', `${x}px`);
  toast.style.setProperty('--toast-y', `${Math.max(event.clientY, 82)}px`);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

document.querySelector('[data-copy="email"]').addEventListener('click', event => {
  const link = event.currentTarget;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  copyText(link.getAttribute('href').slice('mailto:'.length), event);
});

document.querySelector('[data-copy="wechat"]').addEventListener('click', event => {
  copyText(event.currentTarget.dataset.id, event);
});

const backToTop = document.querySelector('#backToTop');
function updateBackToTop() {
  backToTop.classList.toggle('visible', window.scrollY > 300);
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
backToTop.addEventListener('click', () => window.scrollTo({ top: 0 }));
updateBackToTop();
