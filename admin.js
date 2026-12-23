// The key is checked by Apps Script (server side) and is never stored here.
const adminBtn = document.createElement('a');
adminBtn.href = '#';
adminBtn.textContent = '🔒 Admin data';
document.querySelector('.side nav').append(adminBtn);

adminBtn.onclick = e => {
  e.preventDefault();
  dlg.innerHTML = `<h2>Admin data</h2>
    <form id="adminForm" class="tw-flex tw-gap-2 mb-2">
      <input class="form-control" type="password" name="key" placeholder="Admin key" autocomplete="off" required>
      <button class="btn btn-primary">Show</button></form>
    <div id="adminOut" class="table-responsive"></div>
    <form method="dialog"><button class="btn btn-secondary btn-sm">Close</button></form>`;
  dlg.showModal();
};

dlg.addEventListener('submit', async e => {
  if (e.target.id !== 'adminForm') return;
  e.preventDefault();
  const output = dlg.querySelector('#adminOut');
  const key = new FormData(e.target).get('key');
  e.target.reset();
  output.textContent = 'Loading...';
  try {
    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ key, action: 'load' }) });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    const rows = Object.entries(json.data).flatMap(([type, list]) => list.map(x => ({ type, ...x })));
    const total = rows.reduce((s, x) => s + x.earned, 0);
    output.innerHTML = `<p class="fw-bold">${rows.length} rows, total earned ₹${total.toLocaleString('en-IN')}</p>
      <table class="table table-sm"><thead><tr><th>Type</th><th>Title</th><th>Progress</th><th>Earned</th></tr></thead>
      <tbody>${rows.map(x => `<tr><td>${x.type}</td><td>${esc(x.title)}</td><td>${x.progress}%</td><td>${x.earned}</td></tr>`).join('')}</tbody></table>`;
  } catch (err) {
    output.textContent = 'Could not load: ' + err.message;
  }
});
// Remove the data from the page when the box closes
dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
