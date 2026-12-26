// Load LAST (after earn.js): 12-year month list, My data view, quick-add button, clean links.
document.head.insertAdjacentHTML('beforeend',
  '<style>#sources a{text-decoration:none}#sources a:hover{color:#1570ef}</style>');

// 1. Month list: 12 years, each with 12 months (replaces the function in app.js)
fillMonths = () => {
  const chosen = $('#month').value || thisMonth;
  const years = new Set(Array.from({ length: 12 }, (_, i) => today.getFullYear() - 5 + i));
  Object.values(data).flat().forEach(x => {
    x.month ||= thisMonth;
    years.add(Number(x.month.split('-')[0]));
  });
  $('#month').replaceChildren(...[...years].filter(Boolean).sort((a, b) => b - a).map(y => {
    const group = document.createElement('optgroup');
    group.label = y;
    for (let m = 0; m < 12; m++) {
      group.append(new Option(new Date(y, m, 1).toLocaleString('en', { month: 'long', year: 'numeric' }), `${y}-${m}`));
    }
    return group;
  }));
  $('#month').value = chosen;
};

const open_ = html => { dlg.classList.remove('drive'); dlg.innerHTML = html + closeBtn; if (!dlg.open) dlg.showModal(); };
const rupees = n => '₹' + n.toLocaleString('en-IN');

// 2. My data, laid out like a drive: folders, search, file list
const DRIVE_URL = 'https://drive.google.com';
document.head.insertAdjacentHTML('beforeend', `<style>
dialog.drive{width:min(900px,96vw)!important;max-height:90vh}
.folders{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
.folder,.file{background:none;color:inherit;border:1px solid var(--line);border-radius:12px;padding:12px;text-align:left}
.folder:hover,.folder.on{background:var(--line)}
.file{display:flex;flex-wrap:wrap;gap:4px 12px;border-width:0 0 1px;border-radius:0;padding:10px 4px}
.file b{flex:1 1 200px;overflow-wrap:anywhere}</style>`);

const entries = () => Object.entries(data).flatMap(([type, list]) => list.map(x => ({ type, ...x })));
const total = list => list.reduce((s, x) => s + x.earned, 0);
const typeName = { blog: 'Blog writing', ai: 'AI training' };
let folder = 'all';

function listFiles() {
  const q = dlg.querySelector('#find').value.toLowerCase();
  const list = entries().filter(x => (folder === 'all' || x.type === folder) && x.title.toLowerCase().includes(q));
  dlg.querySelector('#files').innerHTML = list.map(x => {
    const [y, m] = x.month.split('-').map(Number);
    return `<div class="file"><b>📄 ${esc(x.title)}</b><span>${typeName[x.type]}</span>
      <span>${new Date(y, m, 1).toLocaleString('en', { month: 'short', year: 'numeric' })}</span>
      <span>${x.progress}%</span><span>${rupees(x.earned)}</span></div>`;
  }).join('') || '<p class="mt-2">No files here yet.</p>';
  dlg.querySelectorAll('[data-folder]').forEach(b => b.classList.toggle('on', b.dataset.folder === folder));
}

function showData() {
  const all = entries();
  const best = [...all].sort((a, b) => b.earned - a.earned)[0];
  const next = all.filter(x => !x.done).sort((a, b) => b.progress - a.progress)[0];
  const samples = ['Python basics for students', 'SQL in daily life', 'AI tools for teachers', 'Build a chatbot'];
  const card = (id, name, list) => `<button type="button" class="folder" data-folder="${id}">📁 <b>${name}</b><br><small>${list.length} files, ${rupees(total(list))}</small></button>`;
  folder = 'all';
  open_(`<div class="tw-flex tw-flex-wrap tw-items-center tw-gap-2 mb-3">
      <h2 class="mb-0">💎 My Drive</h2>
      <a class="btn btn-primary btn-sm tw-ml-auto" href="${DRIVE_URL}" target="_blank" rel="noopener">Open Google Drive ↗</a></div>
    <input id="find" class="form-control rounded-pill mb-3" type="search" placeholder="Search in my data" aria-label="Search">
    ${all.some(x => samples.includes(x.title)) ? '<p class="text-warning">Some entries look like sample data. Delete them so these numbers are true.</p>' : ''}
    <div class="folders mb-3">${card('all', 'All-time earned', all)}${card('blog', 'Blog writing', data.blog)}${card('ai', 'AI training', data.ai)}</div>
    <p class="box"><small>Best earner:</small> <b>${best && best.earned ? esc(best.title) : 'No money recorded yet'}</b><br>
      <small>Finish next:</small> <b>${next ? `${esc(next.title)} (${next.progress}%)` : 'Nothing pending'}</b><br>
      <small>Next step:</small> <b>${total(all) ? 'Sell your best earner to five more people.' : 'Get one paying customer.'}</b></p>
    <div id="files"></div>`);
  dlg.classList.add('drive');
  listFiles();
}
dlg.addEventListener('click', e => {
  const b = e.target.closest('[data-folder]');
  if (b) { folder = b.dataset.folder; listFiles(); }
});
dlg.addEventListener('input', e => { if (e.target.id === 'find') listFiles(); });
dlg.addEventListener('close', () => dlg.classList.remove('drive'));
const dataBtn = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn-outline-warning', textContent: '💎 My data', onclick: showData });
document.querySelector('[data-tab="ai"]').before(dataBtn);

// 3. The name card in the side menu becomes a pop-up button
const card = document.querySelector('.side > .border');
const who = document.createElement('button');
who.type = 'button';
who.className = 'btn btn-outline-primary w-100 text-start mb-3';
who.innerHTML = card.innerHTML + '<br><small>+ Add work or link</small>';
card.replaceWith(who);
who.onclick = () => open_(`<h2>Add to list</h2>
  <form id="quickAdd" class="tw-grid tw-gap-2 mb-3">
    <select class="form-select" name="type"><option value="blog">Blog writing</option><option value="ai">AI training</option></select>
    <input class="form-control" name="title" placeholder="Title" required>
    <input class="form-control" name="progress" type="number" min="0" max="100" placeholder="Progress %" required>
    <input class="form-control" name="earned" type="number" min="0" placeholder="Earned ₹" required>
    <button class="btn btn-primary btn-sm">Add to list</button></form>
  <h2>Add my link</h2>
  <form id="quickLink" class="tw-grid tw-gap-2">
    <input class="form-control" name="n" placeholder="Name" required>
    <input class="form-control" name="u" type="url" pattern="https://.*" placeholder="https://..." required>
    <button class="btn btn-primary btn-sm">Save link</button></form>`);
dlg.addEventListener('submit', e => {
  if (!['quickAdd', 'quickLink'].includes(e.target.id)) return;
  e.preventDefault();
  const f = new FormData(e.target);
  if (e.target.id === 'quickAdd') {
    data[f.get('type')].push({ title: f.get('title'), progress: +f.get('progress'), earned: +f.get('earned'),
      done: +f.get('progress') === 100, month: $('#month').value });
    save(); render();
  } else {
    mine[f.get('n')] = f.get('u'); keep('mi-links', mine);
  }
  dlg.close();
});

// 4. Journalism links
addNav('🗂️ Google Drive', () => { dlg.innerHTML = '<h2>Google Drive</h2>' + link('Open Google Drive', DRIVE_URL) + closeBtn; });
addNav('📰 Journalism', () => { dlg.innerHTML = '<h2>Become a journalist</h2>' +
  [['BBC London news', 'https://www.bbc.co.uk/london'], ['BBC News Hindi', 'https://www.bbc.com/hindi'],
    ['BBC contact page', 'https://www.bbc.co.uk/contact'], ['BBC careers', 'https://careers.bbc.co.uk'],
    ['Publish your samples', 'https://www.blogger.com']].map(x => link(...x)).join('') +
  '<p class="mt-2">Check facts with two sources, name them, and get permission before quoting or photographing people.</p>' + closeBtn; });
render();
