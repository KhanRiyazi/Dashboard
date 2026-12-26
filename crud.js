// Edit button, Grid/List switch and no underlines for the work list. Load LAST.
document.head.insertAdjacentHTML('beforeend', `<style>
#data .btn-link,#pause,#spaces .btn-link,#drive .btn-link{text-decoration:none}
#data.grid thead{display:none}
#data.grid table,#data.grid table>tbody{display:block;width:100%}
#data.grid tbody{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:12px}
#data.grid tr{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;padding:12px;margin:0}
#data.grid td{display:block;width:100%;border:0;padding:4px 0;overflow-wrap:anywhere}
#data.grid td:nth-child(1){display:none}
#data.grid td:nth-child(5)::before{content:"Earned ₹ "}
#data.grid .progress{width:100%;flex:1}</style>`);

const viewBtn = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn-outline-secondary btn-sm mb-2' });
const setLayout = grid => {
  $('#data').classList.toggle('grid', grid);
  viewBtn.textContent = grid ? '☰ List view' : '▦ Grid view';
};
let gridView = load('mi-work-grid', false);
viewBtn.onclick = () => { gridView = !gridView; keep('mi-work-grid', gridView); setLayout(gridView); };
$('#tableTitle').after(viewBtn);
setLayout(gridView);

const renderBefore = render;
render = () => {
  renderBefore();
  document.querySelectorAll('#rows [data-del]').forEach(del => {
    del.insertAdjacentHTML('beforebegin',
      `<button type="button" class="btn btn-sm btn-outline-primary me-1" data-edit="${del.dataset.del}">Edit</button>`);
    del.className = 'btn btn-sm btn-outline-danger';
  });
};

let editing = null; // the entry being changed
document.addEventListener('click', e => {
  const b = e.target.closest('[data-edit]');
  if (!b) return;
  editing = data[tab][+b.dataset.edit];
  dlg.classList.remove('drive');
  dlg.innerHTML = `<h2>Edit entry</h2>
    <form id="editForm" class="tw-grid tw-gap-2">
      <label>Title<input class="form-control" name="title" value="${esc(editing.title)}" required></label>
      <label>Progress %<input class="form-control" name="progress" type="number" min="0" max="100" value="${editing.progress}" required></label>
      <label>Earned ₹<input class="form-control" name="earned" type="number" min="0" step="any" value="${editing.earned}" required></label>
      <label><input type="checkbox" class="form-check-input me-2" name="done" ${editing.done ? 'checked' : ''}>Done</label>
      <button class="btn btn-primary">Save changes</button></form>` + closeBtn;
  dlg.showModal();
});
dlg.addEventListener('submit', e => {
  if (e.target.id !== 'editForm') return;
  e.preventDefault();
  const f = new FormData(e.target);
  Object.assign(editing, { title: f.get('title'), progress: +f.get('progress'), earned: +f.get('earned'), done: f.has('done') });
  save();
  render();
  dlg.close();
});
render();
