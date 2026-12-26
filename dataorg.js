// Grid view and "New data project" folders for My Drive. Load after mobile.js.
document.head.insertAdjacentHTML('beforeend', `<style>
#list.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:10px}
#list.grid .drow{border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--bg)}
#list.grid .drow small{display:none}</style>`);

const gridBtn = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn-outline-secondary btn-sm' });
const setView = grid => {
  find('#list').classList.toggle('grid', grid);
  gridBtn.textContent = grid ? '☰ List' : '▦ Grid';
  keep('mi-grid', grid);
};
gridBtn.onclick = () => setView(!find('#list').classList.contains('grid'));
find('#seek').after(gridBtn);
setView(load('mi-grid', true));

const FOLDERS = ['01_raw', '02_clean', '03_notebooks', '04_outputs'];
const readme = name => `# ${name}

Question I want to answer:
Data source (link):
Downloaded on:

- 01_raw: original files. Never edit them.
- 02_clean: cleaned copies made by code.
- 03_notebooks: analysis code, named like 01_explore.ipynb
- 04_outputs: charts and results

## What I found

## What I will do next
`;
const projectBtn = Object.assign(document.createElement('button'), { type: 'button', textContent: '📊 New data project' });
projectBtn.onclick = async () => {
  const name = prompt('Project name, for example titanic-survival');
  if (!name) return;
  const parent = String(here).startsWith('v:') ? 0 : here; // dashboard folders are read-only
  const id = await store('add', { kind: 'folder', name, parent });
  for (const f of FOLDERS) await store('add', { kind: 'folder', name: f, parent: id });
  await store('add', { kind: 'file', name: 'README.md', parent: id, blob: new Blob([readme(name)], { type: 'text/markdown' }) });
  here = id;
  find('#view').value = 'mine';
  find('#new-menu').open = false;
  draw();
};
const newMenu = find('[data-act=folder]').closest('details');
newMenu.id = 'new-menu';
newMenu.lastElementChild.append(projectBtn);
