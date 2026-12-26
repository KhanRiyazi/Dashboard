// Plain-language insights, CSV checker, file catalogue, save and share. Load LAST.
document.head.insertAdjacentHTML('beforeend', `<style>
#insights{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:12px;margin-top:16px}
#insights table{font-size:12px}#csvOut{overflow-x:auto}</style>`);
const panel = document.createElement('div');
panel.id = 'insights';
panel.innerHTML = `
  <section class="ws"><h2>1. Work (structured data)</h2><div id="work"></div></section>
  <section class="ws"><h2>2. Files (unstructured data)</h2><div id="filesInfo"></div>
    <button type="button" class="btn btn-sm btn-outline-primary" id="catalogue">Save file catalogue (CSV)</button></section>
  <section class="ws"><h2>3. Check any CSV file</h2><p>For example a Kaggle file. It stays on your device.</p>
    <input type="file" id="csvIn" class="form-control form-control-sm" accept=".csv"><div id="csvOut" class="mt-2"></div></section>
  <section class="ws"><h2>4. Save and share</h2><p>The summary has totals only: no titles, file names or links.</p>
    <button type="button" class="btn btn-sm btn-primary" id="shareSum">Share summary</button>
    <button type="button" class="btn btn-sm btn-outline-primary" id="saveSum">Save summary</button></section>`;
drive.append(panel);
const $p = id => panel.querySelector('#' + id);
let report = '', uploads = [];

const kindOf = t => t.startsWith('image/') ? 'Images' : t.startsWith('video/') ? 'Videos' : /csv|json|sheet|excel/.test(t) ? 'Data files' : 'Documents and other';

async function insight() {
  const all = [...data.blog, ...data.ai];
  const paid = all.filter(x => x.earned > 0);
  const earned = paid.reduce((s, x) => s + x.earned, 0);
  const done = all.filter(x => x.done).length;
  const next = !all.length ? 'Add one real piece of work.' : !paid.length ? 'Offer one finished item to 5 people.'
    : done < all.length / 2 ? 'Finish your nearest unfinished item before starting a new one.' : 'Ask a paying customer what they need next.';
  const work = [`Entries: ${all.length}`, `Finished: ${done}`, `Total earned: Rs ${earned}`,
    `Average per paid entry: Rs ${paid.length ? Math.round(earned / paid.length) : 0}`];
  uploads = (await store('getAll')).filter(x => x.kind === 'file' && !x.bin);
  const groups = {};
  uploads.forEach(x => groups[kindOf(x.blob.type)] = (groups[kindOf(x.blob.type)] || 0) + 1);
  const files = Object.entries(groups).map(([k, n]) => `${k}: ${n}`);
  files.push(`Total size: ${(uploads.reduce((s, x) => s + x.blob.size, 0) / 1048576).toFixed(1)} MB`);
  const lines = list => list.map(t => `<div>${t}</div>`).join('');
  $p('work').innerHTML = lines(work) + `<p class="mt-2"><b>Next step:</b> ${next}</p>`;
  $p('filesInfo').innerHTML = lines(files) + '<p class="mt-2">Name files like <code>2026-12-26_topic_01.jpg</code>. A catalogue turns files into a table you can analyse.</p>';
  report = ['My data summary', ...work, ...files, 'Next step: ' + next].join('\n');
}

const csvText = rows => '\ufeff' + rows.map(r => r.map(v => {
  const s = String(v);
  return '"' + (/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"';
}).join(',')).join('\r\n');
$p('catalogue').onclick = () => {
  if (!uploads.length) return alert('Upload or create a file first.');
  saveAs('file-catalogue.csv', new Blob([csvText([['name', 'kind', 'size_kb', 'topic', 'permission_to_share'],
    ...uploads.map(x => [x.name, kindOf(x.blob.type), Math.ceil(x.blob.size / 1024), '', ''])])], { type: 'text/csv' }));
};
$p('saveSum').onclick = () => saveAs('data-summary.txt', new Blob([report], { type: 'text/plain' }));
$p('shareSum').onclick = async () => {
  try {
    if (navigator.share) return await navigator.share({ text: report });
    await navigator.clipboard.writeText(report);
    alert('Summary copied. Paste it into WhatsApp or email.');
  } catch (e) { if (e.name !== 'AbortError') alert('Could not share. Use Save summary.'); }
};

// CSV checker: size, missing values and number ranges
$p('csvIn').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 10 * 1048576) return $p('csvOut').textContent = 'Use a file under 10 MB, or analyse it in Colab.';
  if (!window.Papa) return $p('csvOut').textContent = 'The CSV reader did not load. Check your internet and refresh.';
  const { data: rows, meta } = Papa.parse(await file.text(), { header: true, skipEmptyLines: true });
  const table = meta.fields.map(c => {
    const values = rows.map(r => String(r[c] ?? '').trim()).filter(Boolean);
    const nums = values.map(Number);
    const numeric = values.length && nums.every(Number.isFinite);
    const stats = numeric ? `${nums.reduce((a, b) => Math.min(a, b))} to ${nums.reduce((a, b) => Math.max(a, b))}, average ${(nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1)}`
      : `${new Set(values).size} different values`;
    return `<tr><td>${esc(c)}</td><td>${rows.length - values.length}</td><td>${esc(stats)}</td></tr>`;
  }).join('');
  $p('csvOut').innerHTML = `<p><b>${rows.length} rows, ${meta.fields.length} columns</b></p>
    <table class="table table-sm"><thead><tr><th>Column</th><th>Missing</th><th>What is inside</th></tr></thead><tbody>${table}</tbody></table>`;
};

new MutationObserver(insight).observe(find('#list'), { childList: true });
insight();
