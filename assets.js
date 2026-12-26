// Drive-style columns and type filter, plus "My assets" for earning. Load LAST.
document.head.insertAdjacentHTML('beforeend', `<style>
main #drive:focus,main #drive:focus-visible{outline:none}
main.show-drive #drive{border:1px solid var(--line)}
#assets{grid-column:1/-1;min-width:0}
#list:not(.grid) .drow small{width:110px;text-align:right}
#list:not(.grid) .when{width:120px;font-size:12px;opacity:.7}
#list.grid .when,.drive-head.grid{display:none}
.drive-head{display:flex;gap:8px;font-size:12px;font-weight:600;border-bottom:1px solid var(--line);padding:6px 2px}
@media(max-width:600px){#list .when,#list .drow small,.drive-head{display:none!important}}</style>`);

// ---------- Name | Modified | Size, and a type filter ----------
const typeSel = document.createElement('select');
typeSel.className = 'form-select form-select-sm tw-w-36';
typeSel.setAttribute('aria-label', 'Type');
['All types', 'Folders', 'Images', 'Videos', 'Data files', 'Documents and other'].forEach(t => typeSel.add(new Option(t)));
find('#view').after(typeSel);
const head = document.createElement('div');
head.className = 'drive-head';
head.innerHTML = '<span class="tw-flex-1">Name</span><span style="width:120px">Modified</span><span style="width:110px;text-align:right">Size</span><span style="width:80px"></span>';
find('#list').before(head);
function columns() {
  head.classList.toggle('grid', find('#list').classList.contains('grid'));
  find('#list').querySelectorAll('.drow').forEach(row => {
    const x = items.find(i => String(i.id) === row.dataset.id);
    if (!x) return;
    const type = x.kind === 'folder' ? 'Folders' : kindOf(x.blob.type);
    row.hidden = typeSel.selectedIndex > 0 && type !== typeSel.value;
    if (row.querySelector('.when')) return;
    const date = x.blob?.lastModified;
    row.querySelector('small').insertAdjacentHTML('beforebegin', `<span class="when">${date ? new Date(date).toLocaleDateString('en-IN') : '—'}</span>`);
  });
}
typeSel.onchange = columns;
new MutationObserver(columns).observe(find('#list'), { childList: true });
new MutationObserver(columns).observe(find('#list'), { attributes: true, attributeFilter: ['class'] });

// ---------- My assets ----------
const TYPES = {
  'GitHub repo': ['Turn your best repo into a paid setup or lesson. Add a README and a demo.', 'https://github.com/KhanRiyazi'],
  'Canva template': ['Check Canva’s licence and creator rules before selling a design.', 'https://www.canva.com/creators/'],
  'YouTube': ['Teach one problem per video and link to your paid class.', 'https://support.google.com/youtube/answer/72851'],
  'Kaggle': ['Show skill with notebooks. Check each dataset’s licence; do not sell other people’s data.', 'https://www.kaggle.com/datasets'],
  'Other': ['Name the problem it solves and who would pay.', 'https://www.blogger.com']
};
const STAGES = ['Idea', 'Published', 'Selling'];
let assets = load('mi-assets', []);
const box = document.createElement('section');
box.id = 'assets';
box.className = 'ws';
const options = (list, chosen) => list.map(v => `<option ${v === chosen ? 'selected' : ''}>${v}</option>`).join('');
box.innerHTML = `<h2>5. My assets</h2>
  <form class="tw-grid md:tw-grid-cols-4 tw-gap-2 mb-2">
    <input class="form-control" name="name" placeholder="Asset name" required>
    <select class="form-select" name="type">${options(Object.keys(TYPES))}</select>
    <input class="form-control" name="url" type="url" pattern="https://.*" placeholder="https://..." required>
    <button class="btn btn-primary">Add asset</button></form>
  <button type="button" class="btn btn-sm btn-outline-primary" data-a="github">Import my GitHub repos</button>
  <button type="button" class="btn btn-sm btn-outline-primary" data-a="csv">Save assets (CSV)</button>
  <p class="mt-2 mb-1" id="assetSum"></p><div id="assetList" style="max-height:360px;overflow:auto"></div>
  <small class="text-secondary">Assets are saved in this browser only. Save the CSV as your copy.</small>`;
panel.append(box);

function drawAssets() {
  keep('mi-assets', assets);
  const selling = assets.filter(a => a.stage === 'Selling').length;
  const earned = assets.reduce((s, a) => s + a.earned, 0);
  box.querySelector('#assetSum').innerHTML = `<b>${assets.length} assets, ${selling} selling, Rs ${earned} earned.</b> ${!assets.length ? 'Add your best three first.' : selling ? 'Improve what sells.' : 'Pick one asset and offer it to 5 people this week.'}`;
  box.querySelector('#assetList').innerHTML = assets.map((a, i) => `<div class="drow tw-flex-wrap" data-n="${i}">
    <a class="name tw-text-inherit tw-no-underline" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.name)} <small class="text-secondary">${a.type}</small></a>
    <select class="form-select form-select-sm tw-w-32" data-f="stage" aria-label="Stage">${options(STAGES, a.stage)}</select>
    <input class="form-control form-control-sm tw-w-24" type="number" min="0" data-f="earned" value="${a.earned}" aria-label="Earned rupees">
    <a class="btn btn-sm btn-outline-secondary" href="${TYPES[a.type][1]}" target="_blank" rel="noopener" title="${TYPES[a.type][0]}">Guide</a>
    <button type="button" class="btn btn-sm text-danger" data-a="del" aria-label="Delete">✕</button>
    <small class="tw-w-full text-secondary" style="width:100%;text-align:left">${TYPES[a.type][0]}</small></div>`).slice(0, 100).join('');
}
box.querySelector('form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  assets.unshift({ name: f.get('name'), type: f.get('type'), url: f.get('url'), stage: 'Idea', earned: 0 });
  e.target.reset();
  drawAssets();
};
box.addEventListener('change', e => {
  const a = assets[e.target.closest('[data-n]')?.dataset.n];
  if (!a || !e.target.dataset.f) return;
  a[e.target.dataset.f] = e.target.dataset.f === 'earned' ? Math.max(0, +e.target.value) : e.target.value;
  drawAssets();
});
box.addEventListener('click', async e => {
  const act = e.target.dataset.a;
  if (act === 'del' && confirm('Remove this asset from the list?')) { assets.splice(+e.target.closest('[data-n]').dataset.n, 1); drawAssets(); }
  if (act === 'csv') saveAs('my-assets.csv', new Blob([csvText([['name', 'type', 'url', 'stage', 'earned'],
    ...assets.map(a => [a.name, a.type, a.url, a.stage, a.earned])])], { type: 'text/csv' }));
  if (act !== 'github') return;
  e.target.disabled = true;
  try {
    let added = 0;
    for (let page = 1; page <= 5; page++) {
      const res = await fetch(`https://api.github.com/users/KhanRiyazi/repos?per_page=100&sort=updated&page=${page}`);
      if (!res.ok) throw new Error('GitHub replied ' + res.status + '. Try again in an hour.');
      const repos = await res.json();
      repos.filter(r => !r.fork && !assets.some(a => a.url === r.html_url)).forEach(r => {
        assets.push({ name: r.name, type: 'GitHub repo', url: r.html_url, stage: 'Published', earned: 0 }); added++;
      });
      if (repos.length < 100) break;
    }
    alert(`${added} repositories added. The list shows the first 100; the CSV has all.`);
  } catch (err) { alert(err.message); }
  e.target.disabled = false;
  drawAssets();
});
drawAssets();
addNav('My assets', () => {});
const assetLink = [...document.querySelectorAll('.side nav a')].pop();
document.querySelector('.side nav a.on').after(assetLink);
assetLink.onclick = e => { e.preventDefault(); showSection(true); draw(); setTimeout(() => box.scrollIntoView(), 150); };
// Dashboard folders can also be downloaded from their menu
new MutationObserver(() => find('#list').querySelectorAll('.drow').forEach(row => {
  const menu_ = row.querySelector('.drop>div');
  if (row.dataset.id.startsWith('v:') && menu_ && !menu_.querySelector('[data-act=save]')) menu_.insertAdjacentHTML('beforeend', '<button type="button" data-act="save">Download</button>');
})).observe(find('#list'), { childList: true });
draw();
