const LIB = [
  ['Blogger', 'https://www.blogger.com', 'Start a free blog'],
  ['Google Trends', 'https://trends.google.com', 'Find topics people search for'],
  ['Search Console', 'https://search.google.com/search-console', 'See how readers find your blog'],
  ['Google AdSense', 'https://adsense.google.com', 'Ad income, needs approval'],
  ['Amazon Associates', 'https://affiliate-program.amazon.in', 'Affiliate links, always disclose them'],
  ['Preply', 'https://preply.com', 'Online tutoring'],
  ['Wyzant', 'https://www.wyzant.com', 'Online tutoring'],
  ['Google Forms', 'https://forms.google.com', 'Workshop registration'],
  ['Canva', 'https://www.canva.com', 'Posters and slides'],
  ['Kaggle Learn', 'https://www.kaggle.com/learn', 'Lesson material'],
  ['My Website', 'https://khanriyazi.in/', 'Hello world']
];
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
let mine = load('mi-links', {}), extra = load('mi-library', []);

const link = (name, url) => `<a class="btn btn-outline-primary btn-sm me-1 mb-1" target="_blank" rel="noopener" href="${esc(url)}">${esc(name)}</a>`;
const closeBtn = '<form method="dialog"><button class="btn btn-secondary btn-sm mt-2">Close</button></form>';
const dlg = document.createElement('dialog');
dlg.className = 'box';
dlg.style.cssText = 'width:min(620px,94vw);color:var(--ink)';
document.body.append(dlg);

function addNav(label, show) {
  const a = document.createElement('a');
  a.href = '#';
  a.textContent = label;
  a.onclick = e => { e.preventDefault(); show(); if (!dlg.open) dlg.showModal(); };
  document.querySelector('.side nav').append(a);
}

function showLibrary() {
  dlg.innerHTML = '<h2>Library</h2>' + [...LIB, ...extra].map((x, i) =>
    `<div class="border-bottom py-2">${link(x[0], x[1])}<small class="text-secondary">${esc(x[2])}</small>
     ${i >= LIB.length ? `<button class="btn btn-link btn-sm text-danger" data-drop="${i - LIB.length}">Remove</button>` : ''}</div>`).join('') +
    `<form id="libForm" class="tw-grid tw-gap-2 mt-3"><b>Add an important link</b>
      <input class="form-control" name="n" placeholder="Name" required>
      <input class="form-control" name="u" type="url" pattern="https://.*" placeholder="https://..." required>
      <input class="form-control" name="c" placeholder="Note: why is it important?" required>
      <button class="btn btn-primary btn-sm">Add link</button></form>` + closeBtn;
}
function showMine() {
  const found = [['All my Sheets', 'https://sheets.google.com'], ['Apps Script projects', 'https://script.google.com'], ['Colab', 'https://colab.research.google.com'], ['Google-sheet', 'https://docs.google.com/spreadsheets/d/1nEzl7O7uJFwYFJX-oc8FLRic_hzhK6C8wkS-ns7aR4w/edit?gid=643385662#gid=643385662']];
  dlg.innerHTML = `<h2>My links</h2><div class="mb-2">${found.map(x => link(...x)).join('')}</div>
    <button class="btn btn-success btn-sm mb-2" data-mysql>Copy Sheet data to MySQL</button>` +
    Object.entries(mine).map(([n, u]) => `<div>${link(n, u)}<button class="btn btn-link btn-sm text-danger" data-remove="${esc(n)}">Remove</button></div>`).join('') +
    `<form id="linkForm" class="tw-grid tw-gap-2 mt-2"><input class="form-control" name="n" list="names" placeholder="Name" required>
     <datalist id="names"><option value="My Google Sheet"><option value="My Apps Script"><option value="My Colab notebook"><option value="My MySQL console"></datalist>
     <input class="form-control" name="u" type="url" pattern="https://.*" placeholder="https://... (never a password)" required>
     <button class="btn btn-primary btn-sm">Save link</button></form>` + closeBtn;
}
dlg.addEventListener('click', e => {
  const d = e.target.dataset;
  if (d.remove) { delete mine[d.remove]; keep('mi-links', mine); showMine(); }
  if (d.drop) { extra.splice(+d.drop, 1); keep('mi-library', extra); showLibrary(); }
  if ('mysql' in d) callSheet('mysql');
});
dlg.addEventListener('submit', e => {
  if (!['linkForm', 'libForm'].includes(e.target.id)) return;
  e.preventDefault();
  const f = new FormData(e.target);
  if (e.target.id === 'linkForm') { mine[f.get('n')] = f.get('u'); keep('mi-links', mine); showMine(); }
  else { extra.push([f.get('n'), f.get('u'), f.get('c')]); keep('mi-library', extra); showLibrary(); }
});
addNav('📚 Library', showLibrary);
addNav('🔗 My links', showMine);
