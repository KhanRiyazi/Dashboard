// My Files (stored in this browser) and a Workspace button with your own links. Load after pro.js.
document.head.insertAdjacentHTML('beforeend', `<style>
#drive{width:min(960px,96vw);height:90vh;color:var(--ink)}
.drow{display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 2px}
.drow .name{flex:1;min-width:0;overflow-wrap:anywhere;background:none;border:0;color:inherit;text-align:left}
.drop{position:relative}.drop summary{list-style:none;cursor:pointer}
.drop>div{position:absolute;right:0;z-index:5;min-width:170px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:4px}
.drop.left>div{left:0;right:auto}
.drop button,.drop a{display:block;width:100%;text-align:left;background:none;border:0;color:inherit;padding:7px 10px;text-decoration:none}
.drop button:hover,.drop a:hover{background:var(--line)}
.side{min-width:0}#topbar{position:sticky;top:0;z-index:20;display:flex;justify-content:space-between;align-items:center;background:var(--bg);border-bottom:1px solid var(--line);padding:8px 0;margin-bottom:12px}
#topbar summary{border-radius:999px}
.apps{max-height:55vh;overflow:auto;display:grid;grid-template-columns:repeat(3,100px);gap:4px}.apps a{text-align:center}</style>`);

// ---------- Workspace button ----------
const APPS = { Drive: 'https://drive.google.com', Docs: 'https://docs.google.com', Sheets: 'https://sheets.google.com',
  Slides: 'https://slides.google.com', Gmail: 'https://mail.google.com', Calendar: 'https://calendar.google.com',
  Meet: 'https://meet.google.com', Forms: 'https://forms.google.com', 'Apps Script': 'https://script.google.com',
  Colab: 'https://colab.research.google.com' };
const space = document.createElement('details');
space.className = 'drop';
const bar = document.createElement('nav');
bar.id = 'topbar';
bar.innerHTML = '<b>Mind Ignite</b>';
bar.append(space);
document.querySelector('main').prepend(bar);
let hidden = load('mi-hidden', []);
function drawSpace() {
  const all = Object.entries({ ...APPS, ...mine }).filter(([n]) => !hidden.includes(n));
  space.innerHTML = `<summary class="btn btn-primary btn-sm">▦ Workspace</summary><div>
    <div class="apps">${all.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>
    <button type="button" data-space="add">＋ Add my link</button>
    <button type="button" data-space="remove">－ Remove a link</button>
    <button type="button" data-space="reset">↺ Show all Google links</button></div>`;
}
space.addEventListener('toggle', () => { if (!space.open) drawSpace(); });
space.addEventListener('click', e => {
  const act = e.target.dataset.space;
  if (!act) return;
  const name = act === 'reset' ? 'all' : prompt(act === 'add' ? 'Link name' :
    'Type the name of the link to remove:\n' + Object.keys({ ...APPS, ...mine }).filter(n => !hidden.includes(n)).join(', '));
  if (!name) return;
  if (act === 'reset') hidden = [];
  else if (act === 'remove') { if (mine[name]) delete mine[name]; else hidden.push(name); }
  else {
    hidden = hidden.filter(n => n !== name);
    const url = prompt('Address (starting with https://)');
    if (!url || !url.startsWith('https://')) return alert('The address must start with https://');
    mine[name] = url;
  }
  keep('mi-links', mine);
  keep('mi-hidden', hidden);
  space.open = false;
  drawSpace();
});
drawSpace();

// ---------- My Files ----------
const opening = new Promise((ok, fail) => {
  const r = indexedDB.open('mi-drive', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id', autoIncrement: true });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => fail(r.error);
});
async function store(method, value) {
  const db = await opening;
  return new Promise((ok, fail) => {
    const t = db.transaction('items', method === 'getAll' ? 'readonly' : 'readwrite');
    const r = t.objectStore('items')[method](value);
    t.oncomplete = () => ok(r.result);
    t.onabort = () => fail(t.error);
  });
}
const drive = document.createElement('dialog');
drive.id = 'drive';
drive.className = 'box';
drive.innerHTML = `<div class="tw-flex tw-flex-wrap tw-items-center tw-gap-2 mb-2">
    <details class="drop left"><summary class="btn btn-primary btn-sm">＋ New</summary><div>
      <button type="button" data-act="folder">📁 New folder</button>
      <button type="button" data-act="upload">⬆ Upload files</button></div></details>
    <select id="view" class="form-select form-select-sm tw-w-40" aria-label="View"><option value="mine">My files</option><option value="star">Starred</option><option value="bin">Bin</option></select>
    <input id="seek" class="form-control form-control-sm tw-w-48" type="search" placeholder="Search files" aria-label="Search files">
    <button type="button" class="btn btn-secondary btn-sm tw-ml-auto" data-act="close">Close</button>
    <button type="button" class="btn btn-warning btn-sm" data-act="all">⬇ All my data (JSON)</button>
    <a class="btn btn-outline-primary btn-sm" href="https://drive.google.com" target="_blank" rel="noopener">Google Drive ↗</a></div>
  <input id="pick" type="file" multiple hidden>
  <div id="path" class="mb-2"></div><div id="list"></div>
  <small class="text-secondary">Files stay in this browser only. Keep another copy of anything important.</small>`;
document.body.append(drive);
let here = 0, items = [];
const find = q => drive.querySelector(q);
const toId = v => /^\d+$/.test(v) ? Number(v) : v;

// Dashboard entries as: type folder > month folder > file
function dashboardItems() {
  const list = [];
  [['blog', 'Blog writing'], ['ai', 'AI training']].forEach(([type, label]) => {
    const top = 'v:' + type;
    list.push({ id: top, kind: 'folder', name: label, parent: 0, auto: true });
    data[type].forEach((x, i) => {
      const [y, m] = x.month.split('-').map(Number);
      const month = `${top}:${x.month}`;
      if (!list.some(f => f.id === month)) {
        list.push({ id: month, kind: 'folder', parent: top, auto: true, name: new Date(y, m, 1).toLocaleString('en', { month: 'long', year: 'numeric' }) });
      }
      const record = { type, title: x.title, progress: x.progress, earned: x.earned, done: x.done, month: `${y}-${String(m + 1).padStart(2, '0')}` };
      list.push({ id: `${month}:${i}`, kind: 'file', parent: month, auto: true, name: `${x.title}.json`, record, blob: new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' }) });
    });
  });
  return list;
}

async function draw() {
  items = [...dashboardItems(), ...await store('getAll')].filter(x => !String(x.parent).startsWith('ws:'));
  const view = find('#view').value, q = find('#seek').value.toLowerCase();
  const shown = items.filter(x => {
    if (view === 'bin') return x.bin;
    if (x.bin) return false;
    if (q) return x.name.toLowerCase().includes(q);
    return view === 'star' ? x.star : x.parent === here;
  }).sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'folder' ? -1 : 1));
  const trail = [];
  for (let f = items.find(x => x.id === here); f; f = items.find(x => x.id === f.parent)) trail.unshift(f);
  find('#path').innerHTML = [{ id: 0, name: 'My files' }, ...trail]
    .map(f => `<button type="button" class="btn btn-link btn-sm p-0" data-go="${f.id}">${esc(f.name)}</button>`).join(' / ');
  const option = (act, label) => `<button type="button" data-act="${act}">${label}</button>`;
  find('#list').innerHTML = shown.map(x => `<div class="drow" data-id="${x.id}">
      <button type="button" class="name" data-act="open">${x.kind === 'folder' ? '📁' : '📄'} ${esc(x.name)} ${x.star ? '⭐' : ''}</button>
      <small>${x.kind === 'file' ? Math.ceil(x.blob.size / 1024) + ' KB' : ''}${x.auto ? ' · from dashboard' : ''}</small>
      ${x.bin ? '' : '<button type="button" class="btn btn-sm" data-act="save" aria-label="Download" title="Download">⬇</button>'}
      <details class="drop"><summary class="btn btn-sm" aria-label="More">⋮</summary><div>${x.auto ? option(x.kind === 'folder' ? 'open' : 'save', x.kind === 'folder' ? 'Open' : 'Download') : x.bin
        ? option('restore', 'Restore') + option('erase', 'Delete forever')
        : option(x.kind === 'folder' ? 'open' : 'save', x.kind === 'folder' ? 'Open' : 'Download') + option('rename', 'Rename') +
          option('star', x.star ? 'Remove star' : 'Add star') + option('bin', 'Move to bin')}</div></details></div>`).join('')
    || '<p>Nothing here yet. Use ＋ New.</p>';
}

function saveAs(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const saveJson = (name, value) => saveAs(name.replace(/[\\/:*?"<>|]/g, '-') + '.json',
  new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
const base64 = blob => new Promise((ok, fail) => {
  const r = new FileReader();
  r.onload = () => ok(r.result.split(',')[1]);
  r.onerror = () => fail(r.error);
  r.readAsDataURL(blob);
});
// Everything inside a folder, as plain data
async function pack(x) {
  if (x.kind === 'folder') {
    const inside = items.filter(i => i.parent === x.id && !i.bin);
    return { folder: x.name, items: await Promise.all(inside.map(pack)) };
  }
  return x.record || { file: x.name, type: x.blob.type, base64: await base64(x.blob) };
}

async function erase(id) {
  for (const child of items.filter(x => x.parent === id)) await erase(child.id);
  await store('delete', id);
}

drive.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.go !== undefined) { here = toId(b.dataset.go); find('#view').value = 'mine'; return draw(); }
  const act = b.dataset.act;
  if (!act) return;
  if (act === 'close') return drive.close();
  if (act === 'upload' && !String(here).startsWith('v:')) return find('#pick').click();
  const x = items.find(i => i.id === toId(b.closest('.drow')?.dataset.id || ''));
  if ((act === 'folder' || act === 'upload') && String(here).startsWith('v:')) return alert('Go to "My files" first. Dashboard folders fill themselves.');
  if (act === 'folder') {
    const name = prompt('Folder name');
    if (!name) return;
    await store('add', { kind: 'folder', name, parent: here });
  } else if (act === 'save') {
    if (x.kind === 'file') return saveAs(x.name, x.blob);
    return saveJson(x.name, await pack(x));
  } else if (act === 'all') {
    const roots = items.filter(i => i.parent === 0 && !i.bin);
    return saveJson('my-data', { exported: new Date().toISOString(), dashboard: data, links: mine,
      workspaces: load('mi-workspaces', []), library: extra, drive: await Promise.all(roots.map(pack)) });
  } else if (act === 'open') {
    if (x.kind === 'file') return saveAs(x.name, x.blob);
    here = x.id; find('#seek').value = ''; find('#view').value = 'mine'; return draw();
  } else if (act === 'erase') {
    if (!confirm(`Delete "${x.name}" forever?`)) return;
    await erase(x.id);
  } else {
    if (act === 'rename') x.name = prompt('New name', x.name) || x.name;
    if (act === 'star') x.star = !x.star;
    if (act === 'bin') x.bin = true;
    if (act === 'restore') { x.bin = false; x.parent = 0; }
    await store('put', x);
  }
  draw();
});
find('#view').onchange = draw;
find('#seek').oninput = draw;
find('#pick').onchange = async e => {
  try {
    for (const f of e.target.files) await store('add', { kind: 'file', name: f.name, parent: here, blob: f });
  } catch (err) { alert('Could not save the file. The browser storage may be full.'); }
  e.target.value = '';
  draw();
};
const openDrive = () => { here = 0; find('#view').value = 'mine'; find('#seek').value = ''; drive.showModal(); draw(); };
dataBtn.onclick = openDrive; // the "My data" button now opens the drive
addNav('🗄️ My files', () => {});
[...document.querySelectorAll('.side nav a')].pop().onclick = e => { e.preventDefault(); openDrive(); };
