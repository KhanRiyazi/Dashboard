// Keeps ALL dashboard data in Google Sheet
const API_URL = 'https://script.google.com/macros/s/AKfycbzbUxr2KmSqEw9wdMZdqAWew5S7sUN7LKKv2JRtMkh6jgep5NCuWLQra-OKQunmhHH7Uw/exec';

const status = document.createElement('small');
status.textContent = 'Not synced yet';
let busy = false;
const collect = () => ({ data, extra: { links: mine, library: extra, goal: GOAL, steps, workspaces: spaces } });
const snapshot = () => JSON.stringify(collect());
let saved = '';

async function callSheet(action, quiet) {
  if (busy) return;
  const empty = !data.blog.length && !data.ai.length;
  if (action === 'save' && empty && (quiet || !confirm('There are no entries here. Save an empty list to the Sheet?'))) return;
  const key = sessionStorage.getItem('mi-key') || (!quiet && prompt('Enter your API key'));
  if (!key) return;
  busy = true;
  status.textContent = 'Working...';
  try {
    const sent = snapshot();
    const body = { key, action, rev: Number(localStorage.getItem('mi-rev')) || 0, ...collect() };
    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify(body) });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    sessionStorage.setItem('mi-key', key);
    if (action === 'load') {
      const x = json.extra;
      if (!x) throw new Error('Deploy the new Code.gs first');
      if (!json.data.blog.length && !json.data.ai.length && !json.rev) throw new Error('The Sheet is empty. Save first.');
      data = json.data; save();
      if (json.rev) { // a Sheet saved by v5 also holds links, goal and roadmap
        mine = x.links; extra = x.library; steps = x.steps; GOAL = x.goal || GOAL;
        keep('mi-links', mine); keep('mi-library', extra); keep('mi-roadmap', steps); keep('mi-goal', GOAL);
      }
      if (x.workspaces) { spaces = x.workspaces; keep('mi-workspaces', spaces); }
      render();
      saved = snapshot();
    }
    if (action === 'save') {
      if (!json.rev) throw new Error('Deploy the new Code.gs first');
      saved = sent;
      if (spaces.length && json.workspaces === undefined) throw new Error('Workspaces were not saved. Deploy Code.gs v7');
    }
    if (json.rev !== undefined) localStorage.setItem('mi-rev', json.rev);
    status.textContent = `Synced ${new Date().toLocaleTimeString()}`;
    if (!quiet) alert(action === 'load' ? 'Loaded from Sheet' : `Saved ${json.count} rows to ${action === 'mysql' ? 'MySQL' : 'Sheet'}`);
  } catch (err) {
    sessionStorage.removeItem('mi-key'); // also stops auto-save
    status.textContent = 'Not saved: ' + err.message;
    if (!quiet) alert('Sync failed: ' + err.message);
  } finally {
    busy = false;
  }
}

[['Save to Sheet', 'save'], ['Load from Sheet', 'load']].forEach(([label, action]) => {
  const b = document.createElement('button');
  b.className = 'btn btn-success btn-sm';
  b.textContent = label;
  b.onclick = () => (action === 'save' || confirm('Replace the data in this browser?')) && callSheet(action);
  document.querySelector('header').append(b);
});
document.querySelector('header').append(status);

// Auto-save every 10 seconds, only after one successful Save or Load in this tab
addEventListener('load', () => {
  saved = snapshot();
  setInterval(() => {
    if (sessionStorage.getItem('mi-key') && snapshot() !== saved) callSheet('save', true);
  }, 10000);
});

// Keep your own copy of the data on your computer
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
function toCsv() {
  const cell = v => {
    const s = String(v);
    return '"' + (/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"';
  };
  const rows = Object.entries(data).flatMap(([type, list]) => list.map(x => {
    const [y, m] = x.month.split('-').map(Number);
    return [type, x.title, x.progress, x.earned, x.done, `${y}-${String(m + 1).padStart(2, '0')}`];
  }));
  return [['type', 'title', 'progress', 'earned', 'done', 'month'], ...rows].map(r => r.map(cell).join(',')).join('\r\n');
}
[['Export CSV', () => download('earnings.csv', '\ufeff' + toCsv(), 'text/csv')],
['Download backup', () => download('dashboard-backup.json', snapshot(), 'application/json')]].forEach(([label, run]) => {
  const b = document.createElement('button');
  b.className = 'btn btn-outline-success btn-sm';
  b.textContent = label;
  b.onclick = run;
  document.querySelector('header').append(b);
});
