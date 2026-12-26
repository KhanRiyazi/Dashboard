// "Workspaces" button replaces the name card in the side menu. Load after drive.js.
document.head.insertAdjacentHTML('beforeend', `<style>
#wsBtn{width:100%;border:0;border-radius:999px;background:var(--line);color:var(--ink);font-weight:600;padding:10px 18px;text-align:left;margin-bottom:12px;white-space:nowrap}
#spaces{width:min(1000px,96vw);height:90vh;color:var(--ink)}
.wsgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:16px}
.ws{background:var(--bg);border-radius:18px;padding:18px}
.wsrow{display:flex;align-items:center;gap:8px;padding:8px 0}
.wsrow>a,.wsrow>b{flex:1;min-width:0;overflow-wrap:anywhere;color:inherit;text-decoration:none}
.side{min-width:0}#wsBtn:hover{background:#1570ef;color:#fff}
.wslink{display:grid;gap:6px;margin:8px 0}
.media{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.media figure{margin:0;min-width:0;overflow-wrap:anywhere;font-size:12px}
.media img,.media video{width:100%;height:100px;object-fit:cover;border-radius:10px}</style>`);

let spaces = load('mi-workspaces', []);   // [{name, files: [[name, url]]}]
let only = null;                          // index of the workspace being viewed
const wsPage = document.createElement('dialog');
wsPage.id = 'spaces';
wsPage.className = 'box';
document.body.append(wsPage);

const icon = name => /\.(xlsx?|csv)$|sheet/i.test(name) ? '📊' : /\.pdf$/i.test(name) ? '📕' : /\.docx?$|doc/i.test(name) ? '📝' : '🔗';
const dots = buttons => `<details class="drop"><summary class="btn btn-sm" aria-label="More">⋮</summary><div>${buttons
  .map(([act, label]) => `<button type="button" data-ws="${act}">${label}</button>`).join('')}</div></details>`;

let top1 = load('mi-ws-priority', '');    // name of the priority workspace
let media = [], urls = [];

// Same-named workspaces are joined, and the priority one comes first
function tidy() {
  const byName = new Map();
  spaces.forEach(w => byName.has(w.name) ? byName.get(w.name).files.push(...w.files) : byName.set(w.name, w));
  spaces = [...byName.values()].sort((a, b) => (b.name === top1) - (a.name === top1));
  keep('mi-workspaces', spaces);
}

async function drawMedia() {
  media = (await store('getAll')).filter(x => String(x.parent).startsWith('ws:'));
  urls.forEach(u => URL.revokeObjectURL(u));
  urls = [];
  wsPage.querySelectorAll('.ws').forEach(card => {
    const mine_ = media.filter(x => x.parent === 'ws:' + spaces[card.dataset.i].name);
    card.querySelector('.media').innerHTML = mine_.map(x => {
      const url = URL.createObjectURL(x.blob);
      urls.push(url);
      const view = x.blob.type.startsWith('video/') ? `<video src="${url}" controls preload="metadata"></video>` : `<img src="${url}" alt="">`;
      return `<figure data-m="${x.id}">${view}<figcaption>${esc(x.name)}</figcaption>
        <button type="button" class="btn btn-sm btn-primary" data-ws="share">Share</button>
        <button type="button" class="btn btn-sm text-danger" data-ws="unmedia" aria-label="Remove">✕</button></figure>`;
    }).join('');
  });
}

async function shareMedia(item) {
  const file = new File([item.blob], item.name, { type: item.blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== 'AbortError') alert('Could not share this file.'); }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  alert('This browser cannot share files, so it was downloaded. Attach it in WhatsApp or email.');
}

function drawSpaces() {
  tidy();
  const list = spaces.map((s, i) => [s, i]).filter(([, i]) => only === null || i === only);
  wsPage.innerHTML = `<div class="tw-flex tw-justify-between tw-items-center mb-3"><h2 class="h4 mb-0">Workspaces</h2>
      <button type="button" class="btn btn-secondary btn-sm" data-ws="close">Close</button></div>
    <button type="button" class="btn btn-outline-primary rounded-pill mb-3" data-ws="${only === null ? 'create' : 'all'}">${only === null ? 'Create workspace' : '← All workspaces'}</button>
    <div class="wsgrid">${list.map(([s, i]) => `<section class="ws" data-i="${i}">
      <div class="wsrow"><b>${s.name === top1 ? '⭐ ' : ''}${esc(s.name)}</b>${dots([['pin', s.name === top1 ? 'Remove priority' : 'Set as priority'], ['rename', 'Rename'], ['remove', 'Delete workspace']])}</div>
      ${s.files.map(([n, u], j) => `<div class="wsrow" data-j="${j}"><a href="${esc(u)}" target="_blank" rel="noopener">${icon(n)} ${esc(n)}</a><button type="button" class="btn btn-sm" data-ws="edit" aria-label="Edit link">✎</button><button type="button" class="btn btn-sm text-danger" data-ws="drop" aria-label="Remove link">✕</button></div>`).join('')
        || '<p class="text-secondary">No links yet.</p>'}
      <div class="media"></div>
      <details class="my-2"><summary class="btn btn-sm btn-outline-primary">＋ Add link</summary>
      <form class="wslink"><input class="form-control form-control-sm" name="n" placeholder="Link name" aria-label="Link name" required>
        <input class="form-control form-control-sm" name="u" type="url" pattern="https://.*" placeholder="https://..." aria-label="Link address" required>
        <button class="btn btn-primary btn-sm">＋ Add link</button></form>
      </details>
      <label class="btn btn-sm btn-outline-primary">＋ Images or videos<input type="file" accept="image/*,video/*" multiple hidden></label><br>
      <button type="button" class="btn btn-link p-0 mt-2" data-ws="view">View workspace</button></section>`).join('')}</div>
    <p class="text-secondary mt-3"><small>Save to Sheet keeps workspace names and links. Images and videos stay in this browser only.</small></p>`;
  drawMedia();
}

function askFile(old = ['', '']) {
  const name = prompt('File name', old[0]);
  if (!name) return null;
  const url = prompt('Paste the file link (https://...)', old[1]);
  if (!url) return null;
  if (!url.startsWith('https://')) { alert('The link must start with https://'); return null; }
  return [name, url];
}

wsPage.addEventListener('click', async e => {
  const b = e.target.closest('[data-ws]');
  if (!b) return;
  const act = b.dataset.ws;
  if (act === 'close') return wsPage.close();
  const i = Number(b.closest('.ws')?.dataset.i), j = Number(b.closest('[data-j]')?.dataset.j), s = spaces[i];
  const m = media.find(x => x.id === Number(b.closest('[data-m]')?.dataset.m));
  if (act === 'share') return shareMedia(m);
  if (act === 'unmedia') { if (confirm(`Remove "${m.name}"?`)) { await store('delete', m.id); drawMedia(); } return; }
  if (act === 'pin') { top1 = s.name === top1 ? '' : s.name; keep('mi-ws-priority', top1); only = null; }
  else if (act === 'view') only = i;
  else if (act === 'all') only = null;
  else {
    if (act === 'create') { const n = prompt('Workspace name'); if (n) spaces.push({ name: n, files: [] }); }
    if (act === 'rename') {
      const n = prompt('New name', s.name);
      if (n && n !== s.name) {
        if (spaces.some(w => w.name === n)) return alert('That name is already used.');
        for (const x of media.filter(x => x.parent === 'ws:' + s.name)) await store('put', { ...x, parent: 'ws:' + n });
        if (top1 === s.name) { top1 = n; keep('mi-ws-priority', n); }
        s.name = n;
      }
    }
    if (act === 'remove' && confirm(`Delete workspace "${s.name}" with its images and videos here?`)) {
      for (const x of media.filter(x => x.parent === 'ws:' + s.name)) await store('delete', x.id);
      spaces.splice(i, 1); only = null;
    }
    if (act === 'edit') { const f = askFile(s.files[j]); if (f) s.files[j] = f; }
    if (act === 'drop' && confirm('Remove this link?')) s.files.splice(j, 1);
    keep('mi-workspaces', spaces);
  }
  drawSpaces();
});

// Put the button where the name card was; "Add work or link" moves into the menu
const wsBtn = Object.assign(document.createElement('button'), { type: 'button', id: 'wsBtn', textContent: '⛬  Workspaces' });
wsBtn.onclick = () => { only = null; drawSpaces(); wsPage.showModal(); };
const quickAdd = who.onclick;
who.replaceWith(wsBtn);
addNav('➕ Add work or link', () => {});
[...document.querySelectorAll('.side nav a')].pop().onclick = e => { e.preventDefault(); quickAdd(); };
document.querySelector('#topbar')?.remove(); // no top bar
wsPage.addEventListener('submit', e => {
  e.preventDefault();
  const form = new FormData(e.target);
  spaces[Number(e.target.closest('.ws').dataset.i)].files.push([form.get('n'), form.get('u')]);
  keep('mi-workspaces', spaces);
  drawSpaces();
});
wsPage.addEventListener('change', async e => {
  if (e.target.type !== 'file') return;
  const name = spaces[e.target.closest('.ws').dataset.i].name;
  try {
    for (const f of e.target.files) await store('add', { kind: 'file', name: f.name, parent: 'ws:' + name, blob: f });
  } catch (err) { alert('Could not save. The browser storage may be full.'); }
  drawMedia();
});
